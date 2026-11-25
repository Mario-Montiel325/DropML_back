import { supabase } from "../../../lib/supabase";
import { ok, error, metodoNoPermitido, preflight } from "../../../lib/respuesta";
import { aFront } from "../../../lib/mapeo";

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== "GET") return metodoNoPermitido(res, ["GET"]);

  const { data, error: err } = await supabase
    .from("alcaldias")
    .select("id, nombre, latitud, longitud")
    .eq("activa", true)
    .order("nombre");

  if (err) {
    console.error(err);
    return error(res, 500, "No se pudieron cargar las alcaldías");
  }
  return ok(res, aFront(data));
}