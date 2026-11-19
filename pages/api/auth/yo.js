import { supabase } from '@/lib/supabase';
import { conSesion } from '@/lib/middleware';
import { ok, error, metodoNoPermitido } from '@/lib/respuesta';

// Solo con sesión. El id SIEMPRE sale del token (req.usuario), nunca de la URL ni del body:
// así nadie puede ver el perfil de otro.
export default conSesion(async (req, res) => {
    if (req.method !== 'GET') return metodoNoPermitido(res, ['GET']);

    // Se piden solo campos públicos: contrasena_hash nunca entra al select.
    const { data: usuario, error: errorBd } = await supabase
        .from('usuarios')
        .select('id, nombre, correo, rol, creado_en')
        .eq('id', req.usuario.id)
        .single();

    if (errorBd) throw errorBd;

    return ok(res, { usuario });
});