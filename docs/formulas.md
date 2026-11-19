# Fórmulas del cálculo de DropML

Todo el cálculo está en `lib/calculo/`. Las unidades son: caudales en m³/s, intensidad en mm/h, áreas en ha y longitudes en m.

## 1. Método Racional (caudal de llegada) - racional.js

Q = C · i · A / 360

| Símbolo | Significado | Unidad | De dónde sale |
|---|---|---|---|
| Q | Caudal de llegada | m³/s | Resultado |
| C | Coeficiente de escurrimiento | sin unidad (0 a 0.90) | Catálogo de superficies, según el tipo de superficie elegido |
| i | Intensidad de lluvia | mm/h | La captura el usuario |
| A | Área de captación | ha | La captura el usuario |
| 360 | Factor que convierte mm/h y ha a m³/s | - | Constante del método |

## 2. Sección de la tubería - manning.js

Se supone un tubo circular lleno de diámetro D (en m).

- Área: A = π · D² / 4
- Radio hidráulico: R = D / 4

## 3. Ecuación de Manning (capacidad de la tubería) - manning.js

Q = (1 / n) · A · R^(2/3) · S^(1/2)

| Símbolo | Significado | De dónde sale |
|---|---|---|
| n | Rugosidad ajustada | n del material (catálogo de materiales) x factor del estado |
| S | Pendiente en m/m | La pendiente en % dividida entre 100 |
| A, R | Área y radio hidráulico | Fórmulas de la sección 2 |

Factor por estado de la tubería (constantes.js): nueva 1.00, antigua 1.15, dañada 1.30. Una tubería en peor estado tiene más fricción, así que n sube y la capacidad baja.

## 4. Proyección del coeficiente - proyeccion.js

- Área nueva = viviendas por año x años x 0.01 ha (supuesto del modelo: cada vivienda ocupa 0.01 ha, o sea 100 m²)
- C' = C + (0.90 - C) · mín(1, áreaNueva / A)

0.90 es el coeficiente máximo (terreno totalmente impermeable). El mín(1, ...) evita que C' pase de ese valor.

## 5. Escenarios

Se calculan 3: hoy (0 años), a 5 años y a 10 años. La capacidad de la tubería es la misma en los tres; solo cambia el caudal de llegada porque C' crece con las viviendas nuevas.

## 6. Relación de saturación y riesgo - riesgo.js

R = Q llegada / Q capacidad

| R | Riesgo |
|---|---|
| R ≤ 0.70 | bajo |
| 0.70 < R ≤ 1.00 | moderado |
| R > 1.00 | alto |

## 7. Redondeo - redondeo.js

Caudales y coeficiente a 4 decimales, R a 3. Se calcula con los valores exactos y se redondea al final; el riesgo se clasifica con la R ya redondeada. Así los mismos datos dan siempre el mismo resultado.

## 8. Ejemplo resuelto

Datos: D = 1 m, n = 0.013, pendiente 1 %, estado nueva, C = 0.7, i = 100 mm/h, A = 10 ha, 100 viviendas nuevas por año.

Capacidad (igual en los 3 escenarios):
- A = π · 1² / 4 = 0.7854 m²
- R = 1 / 4 = 0.25 m, y R^(2/3) = 0.3969
- S = 1 / 100 = 0.01, y S^(1/2) = 0.1
- Q capacidad = (1 / 0.013) · 0.7854 · 0.3969 · 0.1 = 2.3976 m³/s

Escenario a 5 años:
- Área nueva = 100 x 5 x 0.01 = 5 ha
- C' = 0.7 + (0.90 - 0.7) · mín(1, 5 / 10) = 0.7 + 0.2 · 0.5 = 0.8
- Q llegada = 0.8 · 100 · 10 / 360 = 2.2222 m³/s
- R = 2.2222 / 2.3976 = 0.927, que es riesgo moderado

| Años | Viviendas | C' | Q llegada | Q capacidad | R | Riesgo |
|---|---|---|---|---|---|---|
| 0 | 0 | 0.7 | 1.9444 | 2.3976 | 0.811 | moderado |
| 5 | 500 | 0.8 | 2.2222 | 2.3976 | 0.927 | moderado |
| 10 | 1000 | 0.9 | 2.5 | 2.3976 | 1.043 | alto |

Hoy la tubería alcanza, pero en 10 años se desborda: por eso se simula a futuro.