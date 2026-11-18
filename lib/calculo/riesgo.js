// R = caudal de llegada / capacidad de la tubería
// R menor a 1 significa que la tubería alcanza; mayor a 1, que se desborda
function relacionSaturacion(qLlegada, capacidad) {
  return qLlegada / capacidad;
}

module.exports = { relacionSaturacion };