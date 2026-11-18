import bcrypt from "bcryptjs";

const RONDAS = 10;

export function hashContraseña(texto) {
    return bcrypt.hashSync(texto, RONDAS);
}

export function compararContraseña(texto, hash) {
    return bcrypt.compareSync(texto, hash);
}