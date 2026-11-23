// Decimales fijos para todo el cálculo: así los mismos datos dan siempre el mismo resultado
const DEC_CAUDAL = 4; // caudales (m³/s)
const DEC_COEF = 4;   // coeficiente de escurrimiento
const DEC_R = 3;      // relación de saturación

function redondear(valor, decimales) {
  const factor = Math.pow(10, decimales);
  return Math.round((valor + Number.EPSILON) * factor) / factor;
}

module.exports = { redondear, DEC_CAUDAL, DEC_COEF, DEC_R };