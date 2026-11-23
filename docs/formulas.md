# Fórmulas del cálculo de DropML

Todo el cálculo está en `lib/calculo/`. Unidades: caudales en m³/s, intensidad en mm/h, áreas en ha y longitudes en m.

## 1. Método Racional (caudal de llegada) - racional.js

Q = C · i · A / 360

| Símbolo | Significado | Unidad | De dónde sale |
|---|---|---|---|
| Q | Caudal de llegada | m³/s | Resultado |
| C | Coeficiente de escurrimiento | sin unidad (0 a 0.90) | Catálogo de tipos de superficie, según la superficie elegida |
| i | Intensidad de lluvia | mm/h | La captura el usuario |
| A | Área de captación | ha | La captura el usuario |
| 360 | Factor que convierte mm/h y ha a m³/s | - | Constante del método |

## 2. Sección de la tubería - manning.js

Se supone un tubo circular lleno de diámetro D (en m).

- Área: A = π · D² / 4
- Radio hidráulico: Rh = D / 4

## 3. Ecuación de Manning (capacidad de la tubería) - manning.js

Q = (1 / n) · A · Rh^(2/3) · S^(1/2)

| Símbolo | Significado | De dónde sale |
|---|---|---|
| n | Rugosidad ajustada | n del material (catálogo de materiales) multiplicada por el factor del estado |
| S | Pendiente en m/m | La pendiente en % dividida entre 100 |
| A, Rh | Área y radio hidráulico | Fórmulas de la sección 2 |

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

Datos: D = 1 m, n = 0.013, pendiente 1 %, estado nueva, C = 0.3, i = 100 mm/h, A = 10 ha, 100 viviendas nuevas por año.

Capacidad (igual en los 3 escenarios):
- A = π · 1² / 4 = 0.7854 m²
- Rh = 1 / 4 = 0.25 m, y Rh^(2/3) = 0.3969
- S = 1 / 100 = 0.01, y S^(1/2) = 0.1
- Q capacidad = (1 / 0.013) · 0.7854 · 0.3969 · 0.1 = 2.3976 m³/s

Escenario a 5 años:
- Área nueva = 100 x 5 x 0.01 = 5 ha
- C' = 0.3 + (0.90 - 0.3) · mín(1, 5 / 10) = 0.3 + 0.6 · 0.5 = 0.6
- Q llegada = 0.6 · 100 · 10 / 360 = 1.6667 m³/s
- R = 1.6667 / 2.3976 = 0.695, que es riesgo bajo

| Años | Viviendas | C' | Q llegada | Q capacidad | R | Riesgo |
|---|---|---|---|---|---|---|
| 0 | 0 | 0.3 | 0.8333 | 2.3976 | 0.348 | bajo |
| 5 | 500 | 0.6 | 1.6667 | 2.3976 | 0.695 | bajo |
| 10 | 1000 | 0.9 | 2.5 | 2.3976 | 1.043 | alto |

Hoy y a 5 años la tubería alcanza, pero a 10 años el agua que llega supera su capacidad: por eso se simula a futuro.