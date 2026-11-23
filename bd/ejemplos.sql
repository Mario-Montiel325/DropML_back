insert into usuarios (nombre, correo, contrasena_hash, rol)
values (
  'Usuario Prueba',
  'prueba@dropml.com',
  extensions.crypt('Prueba12345', extensions.gen_salt('bf', 10)),
  'ciudadano'
)
on conflict (correo) do nothing;

-- Simulación 1: Polanco, riesgo bajo
with s as (
  insert into simulaciones (
    usuario_id, colonia_id, diametro_m, material_id, pendiente_pct,
    estado_tuberia, area_ha, superficie_id, periodo_retorno,
    intensidad_mmh, viviendas_nuevas, densidad_hab_ha
  )
  select
    (select id from usuarios where correo = 'prueba@dropml.com'),
    (select c.id from colonias c join alcaldias a on a.id = c.alcaldia_id
      where c.nombre = 'Polanco' and a.nombre = 'Miguel Hidalgo'),
    0.76,
    (select id from materiales where nombre = 'Concreto'),
    0.50,
    'antigua',
    2.50,
    (select id from tipos_superficie where nombre = 'Mixta'),
    10, 80, 12, 180
  returning id
)
insert into resultados_simulacion (
  simulacion_id, anios, viviendas_nuevas, coef_escurrimiento,
  q_llegada, q_capacidad, relacion_r, riesgo
)
select s.id, v.anios, v.viv, v.coef, v.q_llegada, v.q_cap, v.r, v.riesgo
from s,
(values
  (0,   0, 0.600, 0.3333, 0.7091, 0.470, 'bajo'),
  (5,  60, 0.672, 0.3733, 0.7091, 0.526, 'bajo'),
  (10,120, 0.744, 0.4133, 0.7091, 0.583, 'bajo')
) as v(anios, viv, coef, q_llegada, q_cap, r, riesgo);

-- Simulación 2: Anzures, de un día antes, riesgo alto a 10 años
with s as (
  insert into simulaciones (
    usuario_id, colonia_id, fecha, diametro_m, material_id, pendiente_pct,
    estado_tuberia, area_ha, superficie_id, periodo_retorno,
    intensidad_mmh, viviendas_nuevas, densidad_hab_ha
  )
  select
    (select id from usuarios where correo = 'prueba@dropml.com'),
    (select c.id from colonias c join alcaldias a on a.id = c.alcaldia_id
      where c.nombre = 'Anzures' and a.nombre = 'Miguel Hidalgo'),
    now() - interval '1 day',
    0.61,
    (select id from materiales where nombre = 'Concreto'),
    0.40,
    'antigua',
    1.80,
    (select id from tipos_superficie where nombre = 'Mixta'),
    10, 105, 6, 160
  returning id
)
insert into resultados_simulacion (
  simulacion_id, anios, viviendas_nuevas, coef_escurrimiento,
  q_llegada, q_capacidad, relacion_r, riesgo
)
select s.id, v.anios, v.viv, v.coef, v.q_llegada, v.q_cap, v.r, v.riesgo
from s,
(values
  (0,   0, 0.600, 0.3150, 0.3529, 0.893, 'moderado'),
  (5,  30, 0.650, 0.3413, 0.3529, 0.967, 'moderado'),
  (10, 60, 0.700, 0.3675, 0.3529, 1.041, 'alto')
) as v(anios, viv, coef, q_llegada, q_cap, r, riesgo);