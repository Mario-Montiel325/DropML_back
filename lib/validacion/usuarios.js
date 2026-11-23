// Bloquea los numeros y simbolos el gorro y pesos ayudan a que TODO se cumpla y que REGEX (expresion regular) es como debe de verse el texto
const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+( [A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/;
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function limpiar(valor) {
    return typeof valor === 'string' ? valor.trim().replace(/\s+/g, ' ') : '';
}

export function validarUsuario(body, { parcial = false } = {}) {
    const entrada = body && typeof body === 'object' ? body : {};
    const datos = {};
    const errores = {};

    if (!parcial || entrada.nombre !== undefined) {
        const nombre = limpiar(entrada.nombre);
        if (nombre.length < 2 || nombre.length > 100) {
            errores.nombre = 'El nombre debe tener de 2 a 100 caracteres';
        } else if (!REGEX_NOMBRE.test(nombre)) {
            errores.nombre = 'El nombre solo puede tener letras y espacios';
        } else {
            datos.nombre = nombre;
        }
    }

    if (!parcial || entrada.correo !== undefined) {
        const correo = limpiar(entrada.correo).toLowerCase();
        if (correo.length > 150 || !REGEX_CORREO.test(correo)) {
            errores.correo = 'Escribe un correo válido';
        } else {
            datos.correo = correo;
        }
    }

    if (!parcial || entrada.contrasena !== undefined) {
        const contrasena = typeof entrada.contrasena === 'string' ? entrada.contrasena : '';
        if (contrasena.length < 8 || Buffer.byteLength(contrasena, 'utf8') > 72) {
            errores.contrasena = 'La contraseña debe tener de 8 a 72 caracteres';
        } else {
            datos.contrasena = contrasena;
        }
    }

    return { datos, errores, valido: Object.keys(errores).length === 0 };
}