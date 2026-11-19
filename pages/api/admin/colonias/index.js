import { supabase } from '@/lib/supabase';
import { soloAdmin } from '@/lib/middleware';
import { aFront } from '@/lib/mapeo';
import { ok, metodoNoPermitido } from '@/lib/respuesta';

export default soloAdmin(async (req, res) => {
    if (req.method !== 'GET') return metodoNoPermitido(res, ['GET']);

    // alcaldias(nombre) = "trae el nombre de la alcaldía a la que apunta alcaldia_id" (como un JOIN).
    const { data, error: errorBd } = await supabase
        .from('colonias')
        .select('*, alcaldias(nombre), materiales(nombre), tipos_superficie(nombre)')
        .order('alcaldia_id')
        .order('nombre');

    if (errorBd) throw errorBd;

    // aFront (de Yair) pasa los campos a camelCase; los nombres del JOIN se agregan a mano.
    const colonias = data.map((colonia) => ({
        ...aFront(colonia),
        alcaldia: colonia.alcaldias?.nombre ?? null,
        material: colonia.materiales?.nombre ?? null,
        superficie: colonia.tipos_superficie?.nombre ?? null,
    }));

    return ok(res, { colonias });
});