const { C_MAX } = require('./constantes');

// Cada vivienda nueva ocupa 0.01 ha y esa área se vuelve superficie impermeable.
// C' = C + (C_MAX − C) · mín(1, áreaNueva / A)
function coefFuturo(C, viviendasPorAnio, anios, A) {
  const areaNueva = viviendasPorAnio * anios * 0.01; // ha
  return C + (C_MAX - C) * Math.min(1, areaNueva / A);
}

module.exports = { coefFuturo };