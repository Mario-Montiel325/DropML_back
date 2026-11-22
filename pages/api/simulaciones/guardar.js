import { conSesion } from '@/lib/middleware';
import { ok, error, metodoNoPermitido } from '@/lib/respuesta';
import { validarSimulacion } from '@/lib/validacion/simulacion';
import { validarResultados } from '@/lib/validacion/resultados';
import { guardarSimulacion } from '@/lib/simulaciones';

// POST /api/simulaciones/guardar (con sesión)
// El invitado simuló sin cuenta, inició sesión y el front manda lo que ya vio: { datos, resultados }.
export default conSesion(async (req, res) => {
    if (req.method !== 'POST') return metodoNoPermitido(res, ['POST']);

    const cuerpo = req.body && typeof req.body === 'object' ? req.body : {};

    const validacion = await validarSimulacion(cuerpo.datos);
    if (!validacion.valido) return error(res, 400, 'Revisa los datos', validacion.errores);

    const revision = validarResultados(cuerpo.resultados);
    if (!revision.valido) return error(res, 400, revision.mensaje);

    // Usuario del token y datos/resultados ya limpios: nada va directo de req.body a la base.
    const guardada = await guardarSimulacion(req.usuario.id, validacion.datos, revision.resultados);
    return ok(res, guardada, 201);
});