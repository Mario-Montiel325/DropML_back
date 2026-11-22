create table codigos_postales (
  codigo_postal char(5) not null check (codigo_postal ~ '^[0-9]{5}$'),
  colonia_id bigint not null references colonias(id) on delete cascade,
  primary key (codigo_postal, colonia_id)
);

alter table codigos_postales enable row level security;

insert into codigos_postales (codigo_postal, colonia_id)
select v.codigo_postal, c.id
from (values
  ('11510', 'Polanco'),
  ('11530', 'Polanco'),
  ('11540', 'Polanco'),
  ('11550', 'Polanco'),
  ('11560', 'Polanco'),
  ('11590', 'Anzures'),
  ('11870', 'Tacubaya'),
  ('11000', 'Lomas de Chapultepec'),
  ('11800', 'Escandon'),
  ('11520', 'Granada'),
  ('11410', 'Tacuba'),
  ('02000', 'Azcapotzalco Centro'),
  ('02080', 'Claveria')
) as v(codigo_postal, colonia)
join colonias c on c.nombre = v.colonia;