const { capacidadTubo } = require('./manning');
const { escenarios } = require('./proyeccion');
const { relacionSaturacion, clasificarRiesgo } = require('./riesgo');

// datos: { diametro, n, pendiente, estado, C, i, A, viviendasPorAnio }
// n y C ya vienen resueltos (del material y de la superficie elegidos)
function simular({ diametro, n, pendiente, estado, C, i, A, viviendasPorAnio }) {
  // La capacidad de la tubería no cambia con los años
  const qCapacidad = capacidadTubo(diametro, n, pendiente, estado);

  // Lo que sí cambia con los años es el caudal de llegada
  const resultados = escenarios({ C, i, A, viviendasPorAnio }).map((e) => {
    const relacionR = relacionSaturacion(e.qLlegada, qCapacidad);
    return {
      anios: e.anios,
      coefEscurrimiento: e.coef,
      qLlegada: e.qLlegada,
      qCapacidad,
      relacionR,
      riesgo: clasificarRiesgo(relacionR),
    };
  });

  return { qCapacidad, escenarios: resultados };
}

module.exports = { simular };