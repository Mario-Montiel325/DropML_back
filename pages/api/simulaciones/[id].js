import { conSesion } from '@/lib/middleware';
import { ok, error, metodoNoPermitido } from '@/lib/respuesta';
import { validarId } from '@/lib/validacion/id';
import { obtenerSimulacion } from '@/lib/simulaciones';

// GET /api/simulaciones/[id] (con sesión)
export default conSesion(async (req, res) => {
    if (req.method !== 'GET') return metodoNoPermitido(res, ['GET']);

    const id = validarId(req.query.id);
    if (id === null) return error(res, 400, 'Id inválido');

    const simulacion = await obtenerSimulacion(req.usuario.id, id);
    if (!simulacion) return error(res, 404, 'Simulación no encontrada');

    return ok(res, simulacion);
});