import { supabase } from "../../../lib/supabase";
import { ok, error, metodoNoPermitido, preflight } from "../../../lib/respuesta";
import { aFront } from "../../../lib/mapeo";
import { validarId } from "../../../lib/validacion/id";

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== "GET") return metodoNoPermitido(res, ["GET"]);

  const id = validarId(req.query.id);
  if (id === null) return error(res, 400, 'El id debe ser un entero positivo');

  const { data, error: err } = await supabase
    .from("colonias")
    .select("*, alcaldias(nombre), materiales(nombre), tipos_superficie(nombre)")
    .eq("id", id)
    .maybeSingle();

  if (err) {
    console.error(err);
    return error(res, 500, "No se pudo cargar la colonia");
  }
  if (!data) return error(res, 404, "Colonia no encontrada");

  // aFront ignora los objetos anidados, por eso agrego los nombres a mano
  return ok(res, {
    ...aFront(data),
    alcaldia: data.alcaldias?.nombre ?? null,
    material: data.materiales?.nombre ?? null,
    superficie: data.tipos_superficie?.nombre ?? null,
  });
}