export function ok(res, datos, codigo = 200) {
    return res.status(codigo).json(datos);
}

export function error(res, codigo, mensaje, errores) {
    return res.status(codigo).json(errores ? { error: mensaje, errores } : { error: mensaje });
}

export function metodoNoPermitido(res, permitidos) {
    res.setHeader('Allow', permitidos.join(', '));
    return error(res, 405, 'Método no permitido');
}

export function preflight(req, res) {
    if (req.method !== 'OPTIONS') return false;
    res.status(200).end();
    return true;
}