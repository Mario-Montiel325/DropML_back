import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const RONDAS = 10;

export function hashContraseña(texto) {
    return bcrypt.hashSync(texto, RONDAS);
}

export function compararContraseña(texto, hash) {
    return bcrypt.compareSync(texto, hash);
}

// Lee el secreto Si falta o es corto, truena a propósito
// mejor un error claro que tokens fáciles de falsificar
function secreto() {
    const valor = process.env.JWT_SECRET;
    if (!valor || valor.length < 32) {
        throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
    }
    return valor;
}

//Solo id y rol, no la contraseña ni otros datos sensibles
export function crearToken(usuario) {
    return jwt.sign({ id: usuario.id, rol: usuario.rol }, secreto(), {
        algorithm: 'HS256',
        expiresIn: '2h',
    });
}

// Regresa { id, rol, iat, exp } si el token es válido, o null si es falso
export function verificarToken(token) {
    try {
        return jwt.verify(token, secreto(), { algorithms: ['HS256'] });
    } catch {
        return null;
    }
}