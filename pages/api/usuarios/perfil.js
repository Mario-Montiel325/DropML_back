import { supabase } from '@/lib/supabase';
import { hashContraseña } from '@/lib/auth';
import { conSesion } from '@/lib/middleware';
import { validarUsuario } from '@/lib/validacion/usuarios';
import { ok, error, metodoNoPermitido } from '@/lib/respuesta';

const CORREO_REPETIDO = 'Ese correo ya tiene una cuenta';

export default conSesion(async (req, res) => {
    if (req.method !== 'PUT') return metodoNoPermitido(res, ['PUT']);

    // parcial: true -> solo valida los campos que vengan.
    const { datos, errores, valido } = validarUsuario(req.body, { parcial: true });
    if (!valido) return error(res, 400, 'Revisa los datos', errores);
    if (Object.keys(datos).length === 0) return error(res, 400, 'No hay datos para actualizar');

    // Se arma a mano qué se cambia. rol y activo NUNCA pueden entrar aquí.
    const cambios = {};
    if (datos.nombre) cambios.nombre = datos.nombre;

    if (datos.correo) {
        // .neq: que no lo tenga OTRO usuario (si es su mismo correo, no pasa nada).
        const { data: otro, error: errorBusqueda } = await supabase
            .from('usuarios')
            .select('id')
            .eq('correo', datos.correo)
            .neq('id', req.usuario.id)
            .maybeSingle();

        if (errorBusqueda) throw errorBusqueda;
        if (otro) return error(res, 409, CORREO_REPETIDO);
        cambios.correo = datos.correo;
    }

    if (datos.contrasena) {
        cambios.contrasena_hash = await hashContraseña(datos.contrasena);
    }

    // Siempre sobre el id del token: nadie puede editar el perfil de otro.
    const { data: usuario, error: errorBd } = await supabase
        .from('usuarios')
        .update(cambios)
        .eq('id', req.usuario.id)
        .select('id, nombre, correo, rol, creado_en')
        .single();

    if (errorBd) {
        if (errorBd.code === '23505') return error(res, 409, CORREO_REPETIDO);
        throw errorBd;
    }

    return ok(res, { usuario });
});