export function validarId(valor) {
  const texto = String(valor ?? "").trim();
  if (!/^[1-9]\d*$/.test(texto)) {
    return { ok: false, mensaje: "El id debe ser un entero positivo" };
  }
  return { ok: true, id: Number(texto) };
}