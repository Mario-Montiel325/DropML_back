import { supabase } from '@/lib/supabase';
import { ok, error, metodoNoPermitido, preflight } from '@/lib/respuesta';

const REGEX_CP = /^\d{5}$/;

export default async function handler(req, res) {
    if (preflight(req, res)) return;
    if (req.method !== 'GET') return metodoNoPermitido(res, ['GET']);

    const cp = typeof req.query.cp === 'string' ? req.query.cp.trim() : '';
    if (!REGEX_CP.test(cp)) return error(res, 400, 'El código postal debe tener 5 dígitos');

    try {
        const { data: codigos, error: errorCodigos } = await supabase
            .from('codigos_postales')
            .select('colonia_id')
            .eq('codigo_postal', cp);

        if (errorCodigos) throw errorCodigos;
        if (codigos.length === 0) return ok(res, []);

        const ids = codigos.map((codigo) => codigo.colonia_id);

        const { data: colonias, error: errorColonias } = await supabase
            .from('colonias')
            .select('id, nombre, alcaldia_id, alcaldias!inner(nombre, activa)')
            .in('id', ids)
            .eq('alcaldias.activa', true)
            .order('nombre');

        if (errorColonias) throw errorColonias;

        return ok(
            res,
            colonias.map((colonia) => ({
                id: colonia.id,
                nombre: colonia.nombre,
                alcaldiaId: colonia.alcaldia_id,
                alcaldia: colonia.alcaldias.nombre,
            }))
        );
    } catch (e) {
        console.error(e);
        return error(res, 500, 'Error del servidor');
    }
}