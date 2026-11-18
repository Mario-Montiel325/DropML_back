const { capacidadTubo } = require('./manning');
const { escenarios } = require('./proyeccion');
const { relacionSaturacion, clasificarRiesgo } = require('./riesgo');

// datos: { diametro, n, pendiente, estado, C, i, A, viviendasPorAnio }
// n y C ya vienen resueltos (del material y de la superficie elegidos)
function simular({ diametro, n, pendiente, estado, C, i, A, viviendasPorAnio }) {
  // La capacidad de la tubería no cambia con los años
  const capacidad = capacidadTubo(diametro, n, pendiente, estado);

  // Lo que sí cambia con los años es el caudal de llegada
  const resultados = escenarios({ C, i, A, viviendasPorAnio }).map((e) => {
    const R = relacionSaturacion(e.qLlegada, capacidad);
    return { ...e, capacidad, R, riesgo: clasificarRiesgo(R) };
  });

  return { capacidad, escenarios: resultados };
}

module.exports = { simular };