const assert = require('assert');
const { simular } = require('../lib/calculo/simular');

// Datos base: C = 0.7, i = 100 mm/h, A = 10 ha, 100 viviendas nuevas por año
const base = {
  diametro: 1, n: 0.013, pendiente: 1, estado: 'nueva',
  C: 0.7, i: 100, A: 10, viviendasPorAnio: 100,
};

// Cada caso cambia el diámetro y trae el resultado conocido (calculado a mano) de los 3 escenarios
const casos = [
  {
    nombre: 'Riesgo BAJO (tubería de 1.5 m)',
    datos: { ...base, diametro: 1.5 },
    qCapacidad: 7.0689,
    R: [0.275, 0.314, 0.354],
    riesgo: ['bajo', 'bajo', 'bajo'],
  },
  {
    nombre: 'Riesgo MODERADO (tubería de 1.05 m)',
    datos: { ...base, diametro: 1.05 },
    qCapacidad: 2.7307,
    R: [0.712, 0.814, 0.916],
    riesgo: ['moderado', 'moderado', 'moderado'],
  },
  {
    nombre: 'Riesgo ALTO (tubería de 0.8 m)',
    datos: { ...base, diametro: 0.8 },
    qCapacidad: 1.3224,
    R: [1.47, 1.681, 1.891],
    riesgo: ['alto', 'alto', 'alto'],
  },
];

let fallas = 0;

function probar(nombre, fn) {
  try {
    fn();
    console.log('OK     ' + nombre);
  } catch (e) {
    fallas++;
    console.log('FALLÓ  ' + nombre + '\n       ' + e.message);
  }
}

for (const caso of casos) {
  probar(caso.nombre, () => {
    const { resultados } = simular(caso.datos);
    assert.strictEqual(resultados.length, 3);
    assert.deepStrictEqual(resultados.map((r) => r.anios), [0, 5, 10]);
    assert.deepStrictEqual(resultados.map((r) => r.R), caso.R);
    assert.deepStrictEqual(resultados.map((r) => r.riesgo), caso.riesgo);
    assert.strictEqual(resultados[0].qCapacidad, caso.qCapacidad);
  });
}

// Los mismos datos deben dar siempre exactamente el mismo resultado
probar('Los mismos datos dan siempre el mismo resultado', () => {
  const primero = JSON.stringify(simular(base));
  for (let i = 0; i < 20; i++) {
    assert.strictEqual(JSON.stringify(simular(base)), primero);
  }
});

// Caso del ejemplo del Método Racional: Q = 0.7 · 100 · 10 / 360
probar('Caudal de llegada actual del ejemplo = 1.9444', () => {
  assert.strictEqual(simular(base).resultados[0].qLlegada, 1.9444);
});

console.log(fallas === 0 ? '\nTodas las pruebas pasaron' : '\n' + fallas + ' prueba(s) fallaron');
process.exit(fallas === 0 ? 0 : 1);