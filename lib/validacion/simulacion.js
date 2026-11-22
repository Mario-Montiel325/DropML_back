import { supabase } from '@/lib/supabase';
import { ESTADOS_TUBERIA } from '@/lib/catalogos';
export const REGLAS = {
    coloniaId: { nombre: 'la colonia', tipo: 'id' },
    diametroM: { nombre: 'el diámetro', tipo: 'numero', min: 0.1, max: 3, unidad: 'm' },
    materialId: { nombre: 'el material', tipo: 'id' },
    pendientePct: { nombre: 'la pendiente', tipo: 'numero', min: 0.01, max: 20, unidad: '%' },
    estadoTuberia: { nombre: 'el estado de la tubería', tipo: 'estado' },
    areaHa: { nombre: 'el área', tipo: 'numero', min: 0.1, max: 500, unidad: 'ha' },
    superficieId: { nombre: 'el tipo de superficie', tipo: 'id' },
    periodoRetorno: { nombre: 'el periodo de retorno', tipo: 'entero', min: 1, max: 100, unidad: 'años' },
    intensidadMmh: { nombre: 'la intensidad', tipo: 'numero', min: 1, max: 300, unidad: 'mm/h' },
    viviendasNuevas: { nombre: 'el número de viviendas nuevas por año', tipo: 'entero', min: 0, max: 5000 },
    densidadHabHa: { nombre: 'la densidad', tipo: 'numero', min: 0, max: 2000, unidad: 'hab/ha' },
};

// Los mismos datos sin la colonia: Mario los usa para validar al editar o dar de alta colonias.
// Uso: validarRangos(req.body, CAMPOS_DATOS)
export const CAMPOS_DATOS = Object.keys(REGLAS).filter((campo) => campo !== 'coloniaId');

// En qué tabla se busca cada id para saber si existe.
const TABLAS_DE_IDS = {
    coloniaId: { tabla: 'colonias', mensaje: 'La colonia elegida no existe' },
    materialId: { tabla: 'materiales', mensaje: 'El material elegido no existe' },
    superficieId: { tabla: 'tipos_superficie', mensaje: 'El tipo de superficie elegido no existe' },
};

const CLAVES_ESTADO = ESTADOS_TUBERIA.map((e) => e.clave);

function mayuscula(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function textoRango(regla) {
    const unidad = regla.unidad ? ` ${regla.unidad}` : '';
    return `${mayuscula(regla.nombre)} debe estar entre ${regla.min} y ${regla.max}${unidad}`;
}

// Revisa UN campo. Regresa { valor } si está bien o { error } si no.
function revisarCampo(regla, valor) {
    if (regla.tipo === 'id') {
        if (!Number.isInteger(valor) || valor <= 0) return { error: `Selecciona ${regla.nombre}` };
        return { valor };
    }

    if (regla.tipo === 'estado') {
        if (!CLAVES_ESTADO.includes(valor)) return { error: `Selecciona ${regla.nombre}` };
        return { valor };
    }

    if (valor === undefined || valor === null || valor === '') return { error: `Falta ${regla.nombre}` };

    // Number.isFinite: tiene que ser número de verdad ("0.5" como texto no pasa).
    if (!Number.isFinite(valor)) return { error: `${mayuscula(regla.nombre)} debe ser un número` };
    if (regla.tipo === 'entero' && !Number.isInteger(valor)) {
        return { error: `${mayuscula(regla.nombre)} debe ser un número entero` };
    }
    if (valor < regla.min || valor > regla.max) return { error: textoRango(regla) };

    return { valor };
}

// Tipos y rangos (no toca la base).
// - Solo copia a `datos` los campos de REGLAS: cualquier otro campo del body se ignora.
// - `campos` permite validar solo algunos.
export function validarRangos(entrada, campos = Object.keys(REGLAS)) {
    const fuente = entrada && typeof entrada === 'object' ? entrada : {};
    const datos = {};
    const errores = {};

    for (const campo of campos) {
        const regla = REGLAS[campo];
        if (!regla) continue;
        const { valor, error } = revisarCampo(regla, fuente[campo]);
        if (error) errores[campo] = error;
        else datos[campo] = valor;
    }

    return { datos, errores, valido: Object.keys(errores).length === 0 };
}

async function existeEnTabla(tabla, id) {
    const { data, error } = await supabase.from(tabla).select('id').eq('id', id).maybeSingle();
    if (error) throw error;
    return data !== null;
}

// Revisa que la colonia, el material y la superficie existan (solo los que vengan en `datos`).
export async function validarEnCatalogos(datos) {
    const porRevisar = Object.keys(TABLAS_DE_IDS).filter((campo) => datos[campo] !== undefined);
    const existen = await Promise.all(
        porRevisar.map((campo) => existeEnTabla(TABLAS_DE_IDS[campo].tabla, datos[campo]))
    );

    const errores = {};
    porRevisar.forEach((campo, i) => {
        if (!existen[i]) errores[campo] = TABLAS_DE_IDS[campo].mensaje;
    });
    return errores;
}

// Validación completa: primero tipos y rangos, luego catálogos.
//   const { valido, datos, errores } = await validarSimulacion(req.body);
//   if (!valido) return error(res, 400, 'Revisa los datos', errores);
//   ...y de ahí en adelante usar SOLO `datos`.
// Si Supabase falla, lanza el error (conSesion lo convierte en 500).
export async function validarSimulacion(entrada, campos) {
    const rangos = validarRangos(entrada, campos);
    if (!rangos.valido) return rangos;

    const errores = await validarEnCatalogos(rangos.datos);
    return { datos: rangos.datos, errores, valido: Object.keys(errores).length === 0 };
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