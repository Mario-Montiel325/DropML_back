import { supabase } from '@/lib/supabase';
import { aBase, aFront } from '@/lib/mapeo';
import { ESTADOS_TUBERIA } from '@/lib/catalogos';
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

function filaAResultado(f) {
    return {
        anios: f.anios,
        viviendas: f.viviendas_nuevas,
        coef: Number(f.coef_escurrimiento),
        qLlegada: Number(f.q_llegada),
        qCapacidad: Number(f.q_capacidad),
        R: Number(f.relacion_r),
        riesgo: f.riesgo,
    };
}

// Una simulación con sus datos de entrada y sus 3 resultados.
// Busca por id Y por usuario: si es de otro, regresa null (la ruta responde 404).
// Regresa { id, fecha, alcaldia, colonia, datos, resultados } o null.
export async function obtenerSimulacion(usuarioId, id) {
    const { data, error } = await supabase
        .from('simulaciones')
        .select('*, colonias(nombre, alcaldias(nombre)), resultados_simulacion(*)')
        .eq('id', id)
        .eq('usuario_id', usuarioId)
        .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    const { colonias, resultados_simulacion: filas, ...simulacion } = data;

    // aFront solo deja los campos conocidos (usuario_id se queda fuera).
    const datos = aFront(simulacion);
    delete datos.id;
    delete datos.fecha;

    return {
        id: data.id,
        fecha: data.fecha,
        alcaldia: colonias?.alcaldias?.nombre ?? null,
        colonia: colonias?.nombre ?? null,
        datos,
        resultados: filas.map(filaAResultado).sort((a, b) => a.anios - b.anios),
    };
}

const CAMPOS_REPORTE = [
    { clave: 'diametroM', etiqueta: 'Diámetro de la tubería', unidad: 'm' },
    { clave: 'materialId', etiqueta: 'Material' },
    { clave: 'pendientePct', etiqueta: 'Pendiente', unidad: '%' },
    { clave: 'estadoTuberia', etiqueta: 'Estado de la tubería' },
    { clave: 'areaHa', etiqueta: 'Área de la zona', unidad: 'ha' },
    { clave: 'superficieId', etiqueta: 'Tipo de superficie' },
    { clave: 'periodoRetorno', etiqueta: 'Periodo de retorno', unidad: 'años' },
    { clave: 'intensidadMmh', etiqueta: 'Intensidad de lluvia', unidad: 'mm/h' },
    { clave: 'viviendasNuevas', etiqueta: 'Viviendas nuevas por año' },
    { clave: 'densidadHabHa', etiqueta: 'Densidad de población', unidad: 'hab/ha' },
];

async function nombreDe(tabla, id) {
    const { data, error } = await supabase.from(tabla).select('nombre').eq('id', id).maybeSingle();
    if (error) throw error;
    return data?.nombre ?? null;
}

// Todo lo que lleva el reporte/PDF de una simulación, ya con nombres en vez de ids.
// Regresa null si no existe o no es del usuario.
export async function armarReporte(usuarioId, id) {
    const simulacion = await obtenerSimulacion(usuarioId, id);
    if (!simulacion) return null;

    const { datos } = simulacion;
    const [material, superficie] = await Promise.all([
        nombreDe('materiales', datos.materialId),
        nombreDe('tipos_superficie', datos.superficieId),
    ]);
    const estado = ESTADOS_TUBERIA.find((e) => e.clave === datos.estadoTuberia)?.nombre;
    const nombres = { materialId: material, superficieId: superficie, estadoTuberia: estado };

    return {
        titulo: 'Reporte de simulación DropML',
        id: simulacion.id,
        fecha: simulacion.fecha,
        alcaldia: simulacion.alcaldia,
        colonia: simulacion.colonia,
        datos: CAMPOS_REPORTE.map(({ clave, etiqueta, unidad }) => ({
            etiqueta,
            valor: nombres[clave] ?? datos[clave],
            unidad: unidad ?? null,
        })),
        resultados: simulacion.resultados,
        riesgoFinal: simulacion.resultados.find((r) => r.anios === 10)?.riesgo ?? null,
    };
}