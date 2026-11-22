import { conSesion } from '@/lib/middleware';
import { ok, metodoNoPermitido, preflight } from '@/lib/respuesta';
import { listarSimulaciones } from '@/lib/simulaciones';

// GET: historial (con sesión). Siempre filtra por el id del TOKEN, nunca por uno del front.
const historial = conSesion(async (req, res) => {
    const simulaciones = await listarSimulaciones(req.usuario.id);
    return ok(res, simulaciones);
});

// No se envuelve todo con conSesion porque el POST de César (simular) funciona sin sesión.
export default async function handler(req, res) {
    if (preflight(req, res)) return;
    if (req.method === 'GET') return historial(req, res);
    // César: aquí va su POST, por ejemplo  if (req.method === 'POST') return simular(req, res);
    return metodoNoPermitido(res, ['GET', 'POST']);
}