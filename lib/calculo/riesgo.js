const { RIESGO_BAJO, RIESGO_MODERADO } = require('./constantes');

// R = caudal de llegada / capacidad de la tubería
// R menor a 1 significa que la tubería alcanza; mayor a 1, que se desborda
function relacionSaturacion(qLlegada, capacidad) {
  return qLlegada / capacidad;
}

// bajo si R <= 0.70, moderado si R <= 1.00, alto si R > 1.00
function clasificarRiesgo(R) {
  if (R <= RIESGO_BAJO) return 'bajo';
  if (R <= RIESGO_MODERADO) return 'moderado';
  return 'alto';
}

module.exports = { relacionSaturacion, clasificarRiesgo };