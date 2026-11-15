--Esta es la base de datos de DropML. Contiene las tablas y relaciones necesarias para el funcionamiento del sistema.
--Chiki y cesar les mando el archivo de la base de datos para que lo importen en su supabase y puedan trabajar con el backend.

create table usuarios (
  id bigint generated always as identity primary key,
  nombre varchar(100) not null,
  correo varchar(150) not null unique,
  contrasena_hash text not null,
  rol varchar(15) not null default 'ciudadano' check (rol in ('ciudadano', 'admin')),
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table materiales (
  id smallint generated always as identity primary key,
  nombre varchar(30) not null unique,
  rugosidad numeric(5,4) not null check (rugosidad > 0)
);

create table tipos_superficie (
  id smallint generated always as identity primary key,
  nombre varchar(30) not null unique,
  coef_escurrimiento numeric(3,2) not null check (coef_escurrimiento between 0 and 1)
);

create table alcaldias (
  id smallint generated always as identity primary key,
  nombre varchar(60) not null unique,
  latitud numeric(9,6) not null,
  longitud numeric(9,6) not null,
  activa boolean not null default true
);

create table colonias (
  id bigint generated always as identity primary key,
  alcaldia_id smallint not null references alcaldias(id),
  nombre varchar(100) not null,
  diametro_m numeric(4,2) not null check (diametro_m > 0),
  material_id smallint not null references materiales(id),
  pendiente_pct numeric(5,2) not null check (pendiente_pct > 0),
  estado_tuberia varchar(10) not null check (estado_tuberia in ('nueva', 'danada', 'antigua')),
  area_ha numeric(7,2) not null check (area_ha > 0),
  superficie_id smallint not null references tipos_superficie(id),
  periodo_retorno smallint not null check (periodo_retorno > 0),
  intensidad_mmh numeric(6,2) not null check (intensidad_mmh > 0),
  viviendas_nuevas integer not null default 0 check (viviendas_nuevas >= 0),
  densidad_hab_ha numeric(8,2) not null default 0 check (densidad_hab_ha >= 0),
  actualizado_en timestamptz not null default now(),
  unique (alcaldia_id, nombre)
);

create table simulaciones (
  id bigint generated always as identity primary key,
  usuario_id bigint not null references usuarios(id),
  colonia_id bigint not null references colonias(id),
  fecha timestamptz not null default now(),
  diametro_m numeric(4,2) not null check (diametro_m > 0),
  material_id smallint not null references materiales(id),
  pendiente_pct numeric(5,2) not null check (pendiente_pct > 0),
  estado_tuberia varchar(10) not null check (estado_tuberia in ('nueva', 'danada', 'antigua')),
  area_ha numeric(7,2) not null check (area_ha > 0),
  superficie_id smallint not null references tipos_superficie(id),
  periodo_retorno smallint not null check (periodo_retorno > 0),
  intensidad_mmh numeric(6,2) not null check (intensidad_mmh > 0),
  viviendas_nuevas integer not null check (viviendas_nuevas >= 0),
  densidad_hab_ha numeric(8,2) not null check (densidad_hab_ha >= 0)
);

create table resultados_simulacion (
  id bigint generated always as identity primary key,
  simulacion_id bigint not null references simulaciones(id) on delete cascade,
  anios smallint not null check (anios in (0, 5, 10)),
  viviendas_nuevas integer not null,
  coef_escurrimiento numeric(4,3) not null,
  q_llegada numeric(10,4) not null,
  q_capacidad numeric(10,4) not null,
  relacion_r numeric(8,4) not null,
  riesgo varchar(10) not null check (riesgo in ('bajo', 'moderado', 'alto')),
  unique (simulacion_id, anios)
);

create index idx_colonias_alcaldia on colonias(alcaldia_id);
create index idx_simulaciones_usuario on simulaciones(usuario_id, fecha desc);

alter table usuarios enable row level security;
alter table materiales enable row level security;
alter table tipos_superficie enable row level security;
alter table alcaldias enable row level security;
alter table colonias enable row level security;
alter table simulaciones enable row level security;
alter table resultados_simulacion enable row level security;

insert into materiales (nombre, rugosidad) values
  ('Concreto', 0.013),
  ('PVC', 0.009),
  ('Polietileno', 0.010);

insert into tipos_superficie (nombre, coef_escurrimiento) values
  ('Jardin', 0.30),
  ('Mixta', 0.60),
  ('Pavimento', 0.90);

insert into alcaldias (nombre, latitud, longitud, activa) values
  ('Miguel Hidalgo', 19.428000, -99.200000, true),
  ('Azcapotzalco', 19.484400, -99.185000, false);

-- Valores de referencia aproximados; el administrador los actualiza con datos de SACMEX / INEGI
insert into colonias (alcaldia_id, nombre, diametro_m, material_id, pendiente_pct, estado_tuberia, area_ha, superficie_id, periodo_retorno, intensidad_mmh, viviendas_nuevas, densidad_hab_ha) values
  (1, 'Polanco',              0.76, 1, 0.50, 'antigua', 2.50, 3, 10, 80, 12, 180),
  (1, 'Anzures',              0.61, 1, 0.40, 'antigua', 1.80, 3, 10, 80,  6, 160),
  (1, 'Tacubaya',             0.61, 1, 0.30, 'danada',  1.50, 3, 10, 85,  9, 220),
  (1, 'Lomas de Chapultepec', 0.61, 1, 1.20, 'nueva',   3.00, 1, 10, 75,  2,  40),
  (1, 'Escandon',             0.61, 1, 0.40, 'antigua', 1.60, 2, 10, 80,  7, 200),
  (1, 'Granada',              0.61, 2, 0.60, 'nueva',   2.80, 2, 10, 80, 25, 210),
  (1, 'Tacuba',               0.61, 1, 0.30, 'danada',  1.40, 3, 10, 85,  5, 230),
  (2, 'Azcapotzalco Centro',  0.61, 1, 0.40, 'antigua', 2.00, 3, 10, 80,  8, 190),
  (2, 'Claveria',             0.61, 1, 0.50, 'antigua', 1.80, 2, 10, 80,  6, 170);
