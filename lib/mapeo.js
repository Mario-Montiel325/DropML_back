const CAMPOS = {
  id: "id",
  nombre: "nombre", 
  codigo_postal: "codigoPostal",
  alcaldia_id: "alcaldiaId",
  colonia_id: "coloniaId",
  latitud: "latitud",
  longitud: "longitud",
  activa: "activa",
  diametro_m: "diametroM",
  material_id: "materialId",
  pendiente_pct: "pendientePct",
  estado_tuberia: "estadoTuberia",
  area_ha: "areaHa",
  superficie_id: "superficieId",
  periodo_retorno: "periodoRetorno",
  intensidad_mmh: "intensidadMmh",
  viviendas_nuevas: "viviendasNuevas",
  densidad_hab_ha: "densidadHabHa",
  actualizado_en: "actualizadoEn",
  rugosidad: "rugosidad",
  coef_escurrimiento: "coefEscurrimiento",
  fecha: "fecha",
  simulacion_id: "simulacionId",
  anios: "anios",
  q_llegada: "qLlegada",
  q_capacidad: "qCapacidad",
  relacion_r: "relacionR",
  riesgo: "riesgo",
};

const INVERSO = Object.fromEntries(
  Object.entries(CAMPOS).map(([base, front]) => [front, base])
);

function convertir(valor, tabla) {
  if (Array.isArray(valor)) return valor.map((v) => convertir(v, tabla));
  if (!valor || typeof valor !== "object") return valor;
  const salida = {};
  for (const [clave, v] of Object.entries(valor)) {
    if (Object.hasOwn(tabla, clave)) salida[tabla[clave]] = v; // lo desconocido se ignora
  }
  return salida;
}

export const aFront = (x) => convertir(x, CAMPOS); // base -> camelCase
export const aBase = (x) => convertir(x, INVERSO); // camelCase -> base