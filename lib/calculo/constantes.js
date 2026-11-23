const RIESGO_BAJO = 0.70;      // R <= 0.70 -> bajo
const RIESGO_MODERADO = 1.00;  // R <= 1.00 -> moderado, mayor -> alto
const C_MAX = 0.90;            // coeficiente de escurrimiento máximo

// Factor que multiplica la rugosidad n según el estado de la tubería
const FACTOR_ESTADO = {
  nueva: 1.00,
  antigua: 1.15,
  danada: 1.30,
};

module.exports = { RIESGO_BAJO, RIESGO_MODERADO, C_MAX, FACTOR_ESTADO };