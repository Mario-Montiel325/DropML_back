import { supabase } from '@/lib/supabase';
import { hashContraseña, crearToken } from '@/lib/auth';
import { validarUsuario } from '@/lib/validacion/usuarios';
import { ok, error, metodoNoPermitido, preflight } from '@/lib/respuesta';

const CORREO_REPETIDO = 'Ese correo ya tiene una cuenta';

export default async function handler(req, res) {
    if (preflight(req, res)) return;
    if (req.method !== 'POST') return metodoNoPermitido(res, ['POST']);

    // Se valida ANTES de tocar la base. De aquí en adelante solo se usa "datos".
    const { datos, errores, valido } = validarUsuario(req.body);
    if (!valido) return error(res, 400, 'Revisa los datos', errores);

    try {
        const { data: existente, error: errorBusqueda } = await supabase
            .from('usuarios')
            .select('id')
            .eq('correo', datos.correo)
            .maybeSingle();

        if (errorBusqueda) throw errorBusqueda;
        if (existente) return error(res, 409, CORREO_REPETIDO);

        const contrasena_hash = await hashContraseña(datos.contrasena);

        // El rol se pone fijo aquí, nunca viene del body.
        const { data: usuario, error: errorAlta } = await supabase
            .from('usuarios')
            .insert({ nombre: datos.nombre, correo: datos.correo, contrasena_hash, rol: 'ciudadano' })
            .select('id, nombre, correo, rol')
            .single();

        // 23505 = el "unique" de la base rechazó el correo (si dos se registran al mismo tiempo).
        if (errorAlta) {
            if (errorAlta.code === '23505') return error(res, 409, CORREO_REPETIDO);
            throw errorAlta;
        }

        return ok(res, { token: crearToken(usuario), usuario }, 201);
    } catch (e) {
        console.error(e);
        return error(res, 500, 'Error del servidor');
    }
}