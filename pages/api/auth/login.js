import { supabase } from '@/lib/supabase';
import { compararContraseña, crearToken } from '@/lib/auth';
import { ok, error, metodoNoPermitido, preflight } from '@/lib/respuesta';

// Mismo mensaje para todo: así nadie puede averiguar qué correos tienen cuenta.
const CREDENCIALES_INCORRECTAS = 'Correo o contraseña incorrectos';

export default async function handler(req, res) {
    if (preflight(req, res)) return;
    if (req.method !== 'POST') return metodoNoPermitido(res, ['POST']);

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const correo = typeof body.correo === 'string' ? body.correo.trim().toLowerCase() : '';
    const contrasena = typeof body.contrasena === 'string' ? body.contrasena : '';

    if (!correo || !contrasena) return error(res, 400, 'Escribe tu correo y contraseña');
    if (correo.length > 150 || Buffer.byteLength(contrasena, 'utf8') > 72) {
        return error(res, 401, CREDENCIALES_INCORRECTAS);
    }

    try {
        // Aquí SÍ se pide el hash, pero solo para comparar: nunca se manda en la respuesta.
        const { data: usuario, error: errorBd } = await supabase
            .from('usuarios')
            .select('id, nombre, correo, rol, activo, contrasena_hash')
            .eq('correo', correo)
            .maybeSingle();

        if (errorBd) throw errorBd;

        // Si no existe, está desactivado o la contraseña no coincide, la respuesta es la misma.
        const valido = usuario && usuario.activo
            && await compararContraseña(contrasena, usuario.contrasena_hash);

        if (!valido) return error(res, 401, CREDENCIALES_INCORRECTAS);

        const { id, nombre, rol } = usuario;
        return ok(res, {
            token: crearToken(usuario),
            usuario: { id, nombre, correo: usuario.correo, rol },
        });
    } catch (e) {
        console.error(e);
        return error(res, 500, 'Error del servidor');
    }
}