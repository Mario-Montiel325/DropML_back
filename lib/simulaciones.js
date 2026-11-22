import { supabase } from '@/lib/supabase';
import { aBase } from '@/lib/mapeo';
function resultadoAFila(simulacionId, r) {
    return {
        simulacion_id: simulacionId,
        anios: r.anios,
        viviendas_nuevas: r.viviendas,
        coef_escurrimiento: r.coef,
        q_llegada: r.qLlegada,
        q_capacidad: r.qCapacidad,
        relacion_r: r.R,
        riesgo: r.riesgo,
    };
}

// Guarda una simulación con sus 3 resultados (actual, 5 y 10 años).
// - usuarioId: SIEMPRE req.usuario.id (del token), nunca uno del body.
// - datos: los datos YA validados con validarSimulacion.
// - resultados: los 3 resultados ya revisados.
// Regresa { id, fecha }. Si Supabase falla, lanza el error.
export async function guardarSimulacion(usuarioId, datos, resultados) {
    const { data: simulacion, error: errorSimulacion } = await supabase
        .from('simulaciones')
        // usuario_id va al final para que nada de `datos` lo pueda sobreescribir.
        .insert({ ...aBase(datos), usuario_id: usuarioId })
        .select('id, fecha')
        .single();

    if (errorSimulacion) throw errorSimulacion;

    const filas = resultados.map((r) => resultadoAFila(simulacion.id, r));
    const { error: errorResultados } = await supabase.from('resultados_simulacion').insert(filas);

    if (errorResultados) {
        // Desde supabase-js no hay transacciones: si fallan los resultados, se borra la
        // simulación (el "on delete cascade" limpia lo que sí alcanzó a entrar).
        await supabase.from('simulaciones').delete().eq('id', simulacion.id);
        throw errorResultados;
    }

    return { id: simulacion.id, fecha: simulacion.fecha };
}

export async function listarSimulaciones(usuarioId) {
    const { data, error } = await supabase
        .from('simulaciones')
        .select('id, fecha, colonias(nombre, alcaldias(nombre)), resultados_simulacion(anios, riesgo)')
        .eq('usuario_id', usuarioId)
        .order('fecha', { ascending: false });

    if (error) throw error;

    return data.map((s) => ({
        id: s.id,
        fecha: s.fecha,
        alcaldia: s.colonias?.alcaldias?.nombre ?? null,
        colonia: s.colonias?.nombre ?? null,
        riesgo10: s.resultados_simulacion?.find((r) => r.anios === 10)?.riesgo ?? null,
    }));
}