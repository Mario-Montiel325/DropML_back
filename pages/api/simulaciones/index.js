import { supabase } from '@/lib/supabase';
import { conSesion } from '@/lib/middleware';
import { verificarToken } from '@/lib/auth';
import { ok, error, metodoNoPermitido, preflight } from '@/lib/respuesta';
import { listarSimulaciones, guardarSimulacion } from '@/lib/simulaciones';
import { validarSimulacion } from '@/lib/validacion/simulacion';
import { simular } from '@/lib/calculo/simular';

// GET: historial (con sesión). Siempre filtra por el id del TOKEN, nunca por uno del front.
const historial = conSesion(async (req, res) => {
    const simulaciones = await listarSimulaciones(req.usuario.id);
    return ok(res, simulaciones);
});

// El token es opcional: sin token o con un token malo, se trata como invitado
function usuarioDelToken(req) {
    const cabecera = req.headers.authorization || '';
    if (!cabecera.startsWith('Bearer ')) return null;
    return verificarToken(cabecera.slice(7)); // regresa null si no es válido
}

// POST: calcula una simulación. Funciona sin sesión (invitado); con sesión también la guarda.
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

        // 4. Con sesión válida se guarda; si el guardado falla, no se pierde el resultado
        const usuario = usuarioDelToken(req);
        let id = null;
        if (usuario) {
            try {
                const guardada = await guardarSimulacion(usuario.id, datos, resultados);
                id = guardada.id;
            } catch (e) {
                console.error('No se pudo guardar la simulación:', e);
            }
        }

        return ok(res, { resultados, detalle, id });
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