import { supabase } from '@/lib/supabase';
import { soloAdmin } from '@/lib/middleware';
import { aFront } from '@/lib/mapeo';
import { ok, error, metodoNoPermitido } from '@/lib/respuesta';

// Letras, espacios y puntos (para nombres como "Gustavo A. Madero").
const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ.]+( [A-Za-zÁÉÍÓÚÜÑáéíóúüñ.]+)*$/;
const NOMBRE_REPETIDO = 'Ya existe una alcaldía con ese nombre';

function validarAlcaldia(body) {
    const entrada = body && typeof body === 'object' ? body : {};
    const errores = {};

    const nombre = typeof entrada.nombre === 'string' ? entrada.nombre.trim().replace(/\s+/g, ' ') : '';
    if (nombre.length < 2 || nombre.length > 60 || !REGEX_NOMBRE.test(nombre)) {
        errores.nombre = 'El nombre debe tener de 2 a 60 letras';
    }

    // Number.isFinite: tiene que ser número de verdad ("19.4" como texto no pasa).
    // Los límites son un rectángulo que encierra la CDMX: un pin fuera no tiene sentido.
    const { latitud, longitud } = entrada;
    if (!Number.isFinite(latitud) || latitud < 19.04 || latitud > 19.6) {
        errores.latitud = 'La latitud debe estar dentro de la CDMX (19.04 a 19.60)';
    }
    if (!Number.isFinite(longitud) || longitud < -99.37 || longitud > -98.94) {
        errores.longitud = 'La longitud debe estar dentro de la CDMX (-99.37 a -98.94)';
    }

    // Si no la mandan, queda activa.
    const activa = entrada.activa ?? true;
    if (typeof activa !== 'boolean') errores.activa = 'El campo activa debe ser true o false';

    return {
        datos: { nombre, latitud, longitud, activa },
        errores,
        valido: Object.keys(errores).length === 0,
    };
}

export default soloAdmin(async (req, res) => {
    if (req.method !== 'POST') return metodoNoPermitido(res, ['POST']);

    const { datos, errores, valido } = validarAlcaldia(req.body);
    if (!valido) return error(res, 400, 'Revisa los datos', errores);

    const { data: existente, error: errorBusqueda } = await supabase
        .from('alcaldias')
        .select('id')
        .eq('nombre', datos.nombre)
        .maybeSingle();

    if (errorBusqueda) throw errorBusqueda;
    if (existente) return error(res, 409, NOMBRE_REPETIDO);

    // "datos" solo trae los 4 campos validados, nunca req.body.
    const { data: alcaldia, error: errorAlta } = await supabase
        .from('alcaldias')
        .insert(datos)
        .select('id, nombre, latitud, longitud, activa')
        .single();

    if (errorAlta) {
        if (errorAlta.code === '23505') return error(res, 409, NOMBRE_REPETIDO);
        throw errorAlta;
    }

    return ok(res, { alcaldia: aFront(alcaldia) }, 201);
});