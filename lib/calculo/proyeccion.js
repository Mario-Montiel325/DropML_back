const { C_MAX } = require('./constantes');
const { caudalLlegada } = require('./racional');

// Cada vivienda nueva ocupa 0.01 ha y esa área se vuelve superficie impermeable.
// C' = C + (C_MAX − C) · mín(1, áreaNueva / A)
function coefFuturo(C, viviendasPorAnio, anios, A) {
  const areaNueva = viviendasPorAnio * anios * 0.01; // ha
  return C + (C_MAX - C) * Math.min(1, areaNueva / A);
}

const ANIOS_ESCENARIO = [0, 5, 10];

// datos: { C, i, A, viviendasPorAnio }
function escenarios({ C, i, A, viviendasPorAnio }) {
  return ANIOS_ESCENARIO.map((anios) => {
    const coef = coefFuturo(C, viviendasPorAnio, anios, A);
    return {
      anios,
      viviendas: viviendasPorAnio * anios, // viviendas acumuladas
      coef,
      qLlegada: caudalLlegada(coef, i, A),
    };
  });
}

module.exports = { coefFuturo, escenarios };