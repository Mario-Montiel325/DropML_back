import { supabase } from '@/lib/supabase';
import { ok, metodoNoPermitido } from '@/lib/respuesta';
import { conErrores } from '@/lib/conerrores';
import { ESTADOS_TUBERIA } from '@/lib/catalogos';

// GET /api/catalogos (público)
// Lo que necesitan los <select> del formulario:
// materiales (con su rugosidad n), tipos de superficie (con su C) y estados de tubería.
export default conErrores(async (req, res) => {
    if (req.method !== 'GET') return metodoNoPermitido(res, ['GET']);

    // "coefEscurrimiento:coef_escurrimiento" renombra la columna a camelCase en la respuesta.
    const [materiales, superficies] = await Promise.all([
        supabase.from('materiales').select('id, nombre, rugosidad').order('nombre'),
        supabase
            .from('tipos_superficie')
            .select('id, nombre, coefEscurrimiento:coef_escurrimiento')
            .order('nombre'),
    ]);

    if (materiales.error) throw materiales.error;
    if (superficies.error) throw superficies.error;

    return ok(res, {
        materiales: materiales.data,
        superficies: superficies.data,
        estados: ESTADOS_TUBERIA,
    });
});