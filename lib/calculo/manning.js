const { FACTOR_ESTADO } = require('./constantes');

function areaTubo(D) {
  return (Math.PI * D * D) / 4;
}

function radioHidraulico(D) {
  return D / 4;
}

// Q = (1/n)·A·R^(2/3)·S^(1/2)
function capacidadTubo(D, n, pendientePct, estado) {
  const nAjustada = n * FACTOR_ESTADO[estado]; // el estado empeora la rugosidad
  const S = pendientePct / 100;                // de % a m/m
  return (1 / nAjustada) * areaTubo(D) * Math.pow(radioHidraulico(D), 2 / 3) * Math.sqrt(S);
}

module.exports = { areaTubo, radioHidraulico, capacidadTubo };