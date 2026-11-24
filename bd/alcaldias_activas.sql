-- Deja activas solo Miguel Hidalgo, Azcapotzalco e Iztapalapa, cada una con sus colonias.
-- Se corre una vez en Supabase (SQL Editor). Se puede volver a correr sin duplicar nada.

update alcaldias set activa = false
where nombre not in ('Miguel Hidalgo', 'Azcapotzalco', 'Iztapalapa');

update alcaldias set activa = true
where nombre in ('Miguel Hidalgo', 'Azcapotzalco');

insert into alcaldias (nombre, latitud, longitud, activa)
values ('Iztapalapa', 19.355300, -99.062200, true)
on conflict (nombre) do update set activa = true;

insert into colonias (alcaldia_id, nombre, diametro_m, material_id, pendiente_pct, estado_tuberia, area_ha, superficie_id, periodo_retorno, intensidad_mmh, viviendas_nuevas, densidad_hab_ha)
select a.id, v.nombre, v.diametro_m, v.material_id, v.pendiente_pct, v.estado_tuberia, v.area_ha, v.superficie_id, v.periodo_retorno, v.intensidad_mmh, v.viviendas_nuevas, v.densidad_hab_ha
from (values
  ('Azcapotzalco', 'San Alvaro',                     0.61, 1, 0.50, 'antigua', 1.90, 2, 10, 80, 10, 190),
  ('Azcapotzalco', 'El Rosario',                     0.76, 1, 0.40, 'antigua', 3.50, 2, 10, 80, 28, 260),
  ('Azcapotzalco', 'Nueva Santa Maria',              0.61, 1, 0.55, 'antigua', 1.70, 2, 10, 80,  8, 200),
  ('Iztapalapa',   'Santa Martha Acatitla',          0.61, 1, 0.35, 'danada',  1.80, 3, 10, 90, 20, 320),
  ('Iztapalapa',   'San Lorenzo Tezonco',            0.61, 1, 0.35, 'danada',  2.40, 2, 10, 90, 35, 300),
  ('Iztapalapa',   'Desarrollo Urbano Quetzalcoatl', 0.61, 1, 0.30, 'antigua', 1.70, 3, 10, 90, 15, 340),
  ('Iztapalapa',   'Ejercito de Oriente',            0.76, 1, 0.30, 'danada',  2.60, 3, 10, 95, 18, 280),
  ('Iztapalapa',   'Santa Cruz Meyehualco',          0.61, 1, 0.35, 'antigua', 1.70, 2, 10, 90, 25, 310)
) as v(alcaldia, nombre, diametro_m, material_id, pendiente_pct, estado_tuberia, area_ha, superficie_id, periodo_retorno, intensidad_mmh, viviendas_nuevas, densidad_hab_ha)
join alcaldias a on a.nombre = v.alcaldia
on conflict (alcaldia_id, nombre) do nothing;

insert into codigos_postales (codigo_postal, colonia_id)
select v.codigo_postal, c.id
from (values
  ('02090', 'Azcapotzalco', 'San Alvaro'),
  ('02100', 'Azcapotzalco', 'El Rosario'),
  ('02800', 'Azcapotzalco', 'Nueva Santa Maria'),
  ('09510', 'Iztapalapa',   'Santa Martha Acatitla'),
  ('09790', 'Iztapalapa',   'San Lorenzo Tezonco'),
  ('09700', 'Iztapalapa',   'Desarrollo Urbano Quetzalcoatl'),
  ('09230', 'Iztapalapa',   'Ejercito de Oriente'),
  ('09290', 'Iztapalapa',   'Santa Cruz Meyehualco')
) as v(codigo_postal, alcaldia, colonia)
join alcaldias a on a.nombre = v.alcaldia
join colonias c on c.alcaldia_id = a.id and c.nombre = v.colonia
on conflict do nothing;

select a.nombre as alcaldia, a.activa, count(c.id) as colonias
from alcaldias a left join colonias c on c.alcaldia_id = a.id
group by a.id order by a.activa desc, a.nombre;
