import { supabase } from '@/lib/supabase';
import { conSesion } from '@/lib/middleware';
import { ok, error, metodoNoPermitido, preflight } from '@/lib/respuesta';
import { listarSimulaciones } from '@/lib/simulaciones';
import { validarSimulacion } from '@/lib/validacion/simulacion';
import { simular } from '@/lib/calculo/simular';

// GET: historial (con sesión). Siempre filtra por el id del TOKEN, nunca por uno del front.
const historial = conSesion(async (req, res) => {
    const simulaciones = await listarSimulaciones(req.usuario.id);
    return ok(res, simulaciones);
});

// POST: calcula una simulación. Funciona sin sesión (invitado).
async function crear(req, res) {
    try {
        // 1. Validar en el back (tipos, rangos y que colonia, material y superficie existan)
        const { valido, datos, errores } = await validarSimulacion(req.body);
        if (!valido) return error(res, 400, 'Revisa los datos', errores);

        // 2. Rugosidad del material y coeficiente de la superficie, buscados por id
        const [material, superficie] = await Promise.all([
            supabase.from('materiales').select('rugosidad').eq('id', datos.materialId).single(),
            supabase.from('tipos_superficie').select('coef_escurrimiento').eq('id', datos.superficieId).single(),
        ]);
        if (material.error || superficie.error) {
            console.error('Catálogos:', material.error || superficie.error);
            return error(res, 500, 'Error del servidor');
        }

        // 3. Calcular
        const { resultados, detalle } = simular({
            diametro: datos.diametroM,
            n: Number(material.data.rugosidad),
            pendiente: datos.pendientePct,
            estado: datos.estadoTuberia,
            C: Number(superficie.data.coef_escurrimiento),
            i: datos.intensidadMmh,
            A: datos.areaHa,
            viviendasPorAnio: datos.viviendasNuevas,
        });

        // Si algo salió NaN (catálogo mal capturado), no se manda un resultado inválido
        const invalido = resultados.some(
            (r) => !Number.isFinite(r.qCapacidad) || !Number.isFinite(r.qLlegada) || !Number.isFinite(r.R)
        );
        if (invalido) {
            console.error('Cálculo inválido: revisar rugosidad y coeficiente del catálogo');
            return error(res, 500, 'Error del servidor');
        }

        return ok(res, { resultados, detalle });
    } catch (e) {
        console.error(e);
        return error(res, 500, 'Error del servidor');
    }
}

// No se envuelve todo con conSesion porque el POST funciona sin sesión.
export default async function handler(req, res) {
    if (preflight(req, res)) return;
    if (req.method === 'GET') return historial(req, res);
    if (req.method === 'POST') return crear(req, res);
    return metodoNoPermitido(res, ['GET', 'POST']);
}