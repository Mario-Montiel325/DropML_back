const { capacidadTubo } = require('./manning');
const { escenarios } = require('./proyeccion');
const { relacionR, clasificar } = require('./riesgo');

// datos: { diametro, n, pendiente, estado, C, i, A, viviendasPorAnio }
// n y C ya vienen resueltos (del material y de la superficie elegidos)
function simular({ diametro, n, pendiente, estado, C, i, A, viviendasPorAnio }) {
  // La capacidad de la tubería no cambia con los años
  const qCapacidad = capacidadTubo(diametro, n, pendiente, estado);

  // Lo que sí cambia con los años es el caudal de llegada
  const resultados = escenarios({ C, i, A, viviendasPorAnio }).map((e) => {
    const R = relacionR(e.qLlegada, qCapacidad);
    return {
      anios: e.anios,
      viviendas: e.viviendas,
      coef: e.coef,
      qLlegada: e.qLlegada,
      qCapacidad,
      R,
      riesgo: clasificar(R),
    };
  });

  return { resultados };
}

module.exports = { simular };