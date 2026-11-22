const { capacidadTubo, areaTubo, radioHidraulico } = require('./manning');
const { FACTOR_ESTADO } = require('./constantes');
const { escenarios } = require('./proyeccion');
const { relacionR, clasificar } = require('./riesgo');

// Arma el detalle como lo lee DetalleCalculo: [{ anios, pasos: [...] }], un grupo por escenario
function armarDetalle(datos, qCapacidad, resultados) {
  const { diametro, n, pendiente, estado, C, i, A, viviendasPorAnio } = datos;

  // Este paso es igual en los 3 escenarios: la tubería no cambia con los años
  const pasoCapacidad = {
    nombre: 'Capacidad de la tubería (Manning)',
    formula: 'Q = (1/n) · A · Rh^(2/3) · S^(1/2)',
    valores: {
      D: diametro,
      n,
      factorEstado: FACTOR_ESTADO[estado],
      nAjustada: n * FACTOR_ESTADO[estado],
      S: pendiente / 100,
      A: areaTubo(diametro),
      Rh: radioHidraulico(diametro),
    },
    resultado: qCapacidad,
    unidad: 'm³/s',
  };

  return resultados.map((r) => ({
    anios: r.anios,
    pasos: [
      pasoCapacidad,
      {
        nombre: 'Coeficiente de escurrimiento',
        formula: "C' = C + (0.90 - C) · mín(1, áreaNueva / A)",
        valores: { C, viviendasPorAnio, anios: r.anios, A, areaNueva: viviendasPorAnio * r.anios * 0.01 },
        resultado: r.coef,
        unidad: '',
      },
      {
        nombre: 'Caudal de llegada (Método Racional)',
        formula: 'Q = C · i · A / 360',
        valores: { C: r.coef, i, A },
        resultado: r.qLlegada,
        unidad: 'm³/s',
      },
      {
        nombre: 'Relación de saturación',
        formula: 'R = Q llegada / Q capacidad',
        valores: { qLlegada: r.qLlegada, qCapacidad },
        resultado: r.R,
        unidad: '',
      },
      {
        nombre: 'Nivel de riesgo',
        formula: 'bajo si R ≤ 0.70, moderado si R ≤ 1.00, alto si R > 1.00',
        valores: { R: r.R },
        resultado: r.riesgo,
        unidad: '',
      },
    ],
  }));
}

// datos: { diametro, n, pendiente, estado, C, i, A, viviendasPorAnio }
function simular(datos) {
  const { diametro, n, pendiente, estado, C, i, A, viviendasPorAnio } = datos;

  const qCapacidad = capacidadTubo(diametro, n, pendiente, estado);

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

  return { resultados, detalle: armarDetalle(datos, qCapacidad, resultados) };
}

module.exports = { simular };