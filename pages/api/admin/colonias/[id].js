import { supabase } from '@/lib/supabase';
import { soloAdmin } from '@/lib/middleware';
import { aBase, aFront } from '@/lib/mapeo';
import { ok, error, metodoNoPermitido } from '@/lib/respuesta';
import { validarId } from '@/lib/validacion/id';
import { CAMPOS_DATOS, validarSimulacion } from '@/lib/validacion/simulacion';

export default soloAdmin(async (req, res) => {
    if (req.method !== 'PUT') return metodoNoPermitido(res, ['PUT']);

    const resultadoId = validarId(req.query.id);
    if (!resultadoId.ok) return error(res, 400, resultadoId.mensaje);

    const { datos, errores, valido } = await validarSimulacion(req.body, CAMPOS_DATOS);
    if (!valido) return error(res, 400, 'Revisa los datos', errores);

    const { data: colonia, error: errorBd } = await supabase
        .from('colonias')
        .update({ ...aBase(datos), actualizado_en: new Date().toISOString() })
        .eq('id', resultadoId.id)
        .select('*, alcaldias(nombre)')
        .maybeSingle();

    if (errorBd) throw errorBd;
    if (!colonia) return error(res, 404, 'No existe esa colonia');

    return ok(res, { colonia: { ...aFront(colonia), alcaldia: colonia.alcaldias?.nombre ?? null } });
});