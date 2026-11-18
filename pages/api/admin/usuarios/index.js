import { supabase } from '@/lib/supabase';
import { soloAdmin } from '@/lib/middleware';
import { ok, metodoNoPermitido } from '@/lib/respuesta';

// Solo admin: sin token -> 401, con token de ciudadano -> 403.
export default soloAdmin(async (req, res) => {
    if (req.method !== 'GET') return metodoNoPermitido(res, ['GET']);

    // Sin contrasena_hash en el select (RF-33: sin mostrar contraseñas).
    const { data: usuarios, error: errorBd } = await supabase
        .from('usuarios')
        .select('id, nombre, correo, rol, activo, creado_en')
        .order('creado_en', { ascending: false });

    if (errorBd) throw errorBd;

    return ok(res, { usuarios });
});