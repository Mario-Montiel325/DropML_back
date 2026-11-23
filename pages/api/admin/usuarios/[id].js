import { supabase } from '@/lib/supabase';
import { soloAdmin } from '@/lib/middleware';
import { validarId } from '@/lib/validacion/id';
import { ok, error, metodoNoPermitido } from '@/lib/respuesta';

export default soloAdmin(async (req, res) => {
    if (req.method !== 'PATCH') return metodoNoPermitido(res, ['PATCH']);

    // El [id] de la URL llega como texto en req.query.id. validarId (de Yair) revisa que sea entero positivo.
    const resultadoId = validarId(req.query.id);
    if (!resultadoId.ok) return error(res, 400, resultadoId.mensaje);

    // Solo se acepta un booleano de verdad: "false" como texto o 0 no cuentan.
    const activo = req.body?.activo;
    if (typeof activo !== 'boolean') return error(res, 400, 'El campo activo debe ser true o false');

    // Si el admin se desactiva a sí mismo, nadie podría volver a entrar al panel.
    if (resultadoId.id === req.usuario.id) {
        return error(res, 400, 'No puedes desactivar tu propia cuenta');
    }

    // Solo se toca "activo"; nada más del body llega al update.
    const { data: usuario, error: errorBd } = await supabase
        .from('usuarios')
        .update({ activo })
        .eq('id', resultadoId.id)
        .select('id, nombre, correo, rol, activo')
        .maybeSingle();

    if (errorBd) throw errorBd;
    if (!usuario) return error(res, 404, 'No existe ese usuario');

    return ok(res, { usuario });
});