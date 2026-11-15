// Tubo circular lleno. D en metros.
function areaTubo(D) {
  return (Math.PI * D * D) / 4;
}

function radioHidraulico(D) {
  return D / 4;
}

module.exports = { areaTubo, radioHidraulico };