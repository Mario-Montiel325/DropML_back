import { supabase } from "../../../../lib/supabase";
import { ok, error, metodoNoPermitido, preflight } from "../../../../lib/respuesta";
import { aFront } from "../../../../lib/mapeo";
import { validarId } from "../../../../lib/validacion/id";

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== "GET") return metodoNoPermitido(res, ["GET"]);

  const id = validarId(req.query.id);
  if (id === null) return error(res, 400, 'El id debe ser un entero positivo');

  const { data, error: err } = await supabase
    .from("colonias")
    .select("id, nombre")
    .eq("alcaldia_id", id)
    .order("nombre");

  if (err) {
    console.error(err);
    return error(res, 500, "No se pudieron cargar las colonias");
  }
  return ok(res, aFront(data));
}