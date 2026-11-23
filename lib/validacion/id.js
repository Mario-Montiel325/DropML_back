export function validarId(valor, max = Number.MAX_SAFE_INTEGER) {
    if (typeof valor !== 'string' && typeof valor !== 'number') return null;
    const texto = String(valor);
    if (!/^[1-9]\d{0,15}$/.test(texto)) return null;
    const id = Number(texto);
    return Number.isSafeInteger(id) && id <= max ? id : null;
}