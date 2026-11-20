import {supabarse} from '../../lib/supabaseClient';
import { ok, error, metodoNoPermitido, preflight } from '@/lib/respuesta';
import { ESTADOS_TUBERIA } from '../../lib/catalogos';

export default async function handler(req, res) {
    if (preflight(req, res)) return;
  if (req.method !== 'GET') return metodoNoPermitido(res);

  const [materiales, superficies] = await Promise.all([
    supabarse.from('materiales').select('id, nombre, rugosidad').order('nombre'),
    supabarse.from('tipos_superficie').select('id, nombre').order('nombre'),
  ]);

  if (materiales.error || superficies.error) {
    console.error('Error al cargar los catálogos:', materiales.error || superficies.error);
    return error(res, 500, 'No se pudieron cargar los catálogos');
  }
return ok(res, {
    materiales: materiales.data,
    superficies: superficies.data,
    estadosTuberia: ESTADOS_TUBERIA
});
}