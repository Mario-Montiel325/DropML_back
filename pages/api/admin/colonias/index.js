import { supabase } from '@/lib/supabase';
import { soloAdmin } from '@/lib/middleware';
import { aBase, aFront } from '@/lib/mapeo';
import { ok, error, metodoNoPermitido } from '@/lib/respuesta';
import { CAMPOS_DATOS, validarSimulacion } from '@/lib/validacion/simulacion';

const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ.]+( [A-Za-zÁÉÍÓÚÜÑáéíóúüñ.]+)*$/;
const NOMBRE_REPETIDO = 'Ya existe una colonia con ese nombre en esa alcaldía';

function validarColonia(body) {
    const entrada = body && typeof body === 'object' ? body : {};
    const errores = {};

    const nombre = typeof entrada.nombre === 'string' ? entrada.nombre.trim().replace(/\s+/g, ' ') : '';
    if (nombre.length < 2 || nombre.length > 100 || !REGEX_NOMBRE.test(nombre)) {
        errores.nombre = 'El nombre debe tener de 2 a 100 letras';
    }

    const { alcaldiaId } = entrada;
    if (!Number.isInteger(alcaldiaId) || alcaldiaId <= 0) errores.alcaldiaId = 'Selecciona la alcaldía';

    return { datos: { nombre, alcaldiaId }, errores };
}

async function listar(res) {
    // alcaldias(nombre) = "trae el nombre de la alcaldía a la que apunta alcaldia_id" (como un JOIN).
    const { data, error: errorBd } = await supabase
        .from('colonias')
        .select('*, alcaldias(nombre), materiales(nombre), tipos_superficie(nombre)')
        .order('alcaldia_id')
        .order('nombre');

    if (errorBd) throw errorBd;

    // aFront (de Yair) pasa los campos a camelCase; los nombres del JOIN se agregan a mano.
    const colonias = data.map((colonia) => ({
        ...aFront(colonia),
        alcaldia: colonia.alcaldias?.nombre ?? null,
        material: colonia.materiales?.nombre ?? null,
        superficie: colonia.tipos_superficie?.nombre ?? null,
    }));

    return ok(res, { colonias });
}

async function crear(req, res) {
    const colonia = validarColonia(req.body);
    const precargados = await validarSimulacion(req.body, CAMPOS_DATOS);

    const errores = { ...colonia.errores, ...precargados.errores };
    if (Object.keys(errores).length > 0) return error(res, 400, 'Revisa los datos', errores);

    const { nombre, alcaldiaId } = colonia.datos;

    const { data: alcaldia, error: errorAlcaldia } = await supabase
        .from('alcaldias')
        .select('id')
        .eq('id', alcaldiaId)
        .maybeSingle();

    if (errorAlcaldia) throw errorAlcaldia;
    if (!alcaldia) return error(res, 400, 'Revisa los datos', { alcaldiaId: 'La alcaldía elegida no existe' });

    const { data: existente, error: errorBusqueda } = await supabase
        .from('colonias')
        .select('id')
        .eq('alcaldia_id', alcaldiaId)
        .eq('nombre', nombre)
        .maybeSingle();

    if (errorBusqueda) throw errorBusqueda;
    if (existente) return error(res, 409, NOMBRE_REPETIDO);

    const { data: nueva, error: errorAlta } = await supabase
        .from('colonias')
        .insert({ alcaldia_id: alcaldiaId, nombre, ...aBase(precargados.datos) })
        .select('*, alcaldias(nombre)')
        .single();

    if (errorAlta) {
        if (errorAlta.code === '23505') return error(res, 409, NOMBRE_REPETIDO);
        throw errorAlta;
    }

    return ok(res, { colonia: { ...aFront(nueva), alcaldia: nueva.alcaldias?.nombre ?? null } }, 201);
}

export default soloAdmin(async (req, res) => {
    if (req.method === 'GET') return listar(res);
    if (req.method === 'POST') return crear(req, res);
    return metodoNoPermitido(res, ['GET', 'POST']);
});
