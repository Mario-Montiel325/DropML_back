// Q = C·i·A/360  ->  Q en m³/s, i en mm/h, A en ha
function caudalLlegada(C, i, A) {
  return (C * i * A) / 360;
}

module.exports = { caudalLlegada };