import { conSesion } from '@/lib/middleware';
import { ok, error, metodoNoPermitido } from '@/lib/respuesta';
import { validarId } from '@/lib/validacion/id';
import { armarReporte } from '@/lib/simulaciones';

// GET /api/simulaciones/[id]/reporte (con sesión)
export default conSesion(async (req, res) => {
    if (req.method !== 'GET') return metodoNoPermitido(res, ['GET']);

    const id = validarId(req.query.id);
    if (id === null) return error(res, 400, 'Id inválido');

    const reporte = await armarReporte(req.usuario.id, id);
    if (!reporte) return error(res, 404, 'Simulación no encontrada');

    return ok(res, reporte);
});