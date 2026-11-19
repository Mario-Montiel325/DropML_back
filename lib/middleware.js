import { supabase } from './supabase';
import { verificarToken } from './auth';
import { error, preflight } from './respuesta';

// Saca el token del encabezado "Authorization: Bearer <token>".
function leerToken(req) {
    const [tipo, token] = (req.headers.authorization || '').split(' ');
    return tipo === 'Bearer' && token ? token : null;
}

// Regresa { id, rol } o null. Rol y activo se leen de la BASE, no del token:
// si el admin desactiva una cuenta, su token deja de servir al instante.
export async function obtenerSesion(req) {
    const token = leerToken(req);
    if (!token) return null;

    const datos = verificarToken(token);
    if (!datos) return null;

    const { data, error: errorBd } = await supabase
        .from('usuarios')
        .select('id, rol, activo')
        .eq('id', datos.id)
        .maybeSingle();

    if (errorBd) throw errorBd;
    if (!data || !data.activo) return null;

    return { id: data.id, rol: data.rol };
}

// Envuelve una ruta: 401 si no hay sesión válida. Si hay, deja al usuario en req.usuario.
export function conSesion(handler) {
    return async (req, res) => {
        if (preflight(req, res)) return;
        try {
            const sesion = await obtenerSesion(req);
            if (!sesion) return error(res, 401, 'Inicia sesión para continuar');
            req.usuario = sesion;
            return await handler(req, res);
        } catch (e) {
            console.error(e);
            return error(res, 500, 'Error del servidor');
        }
    };
}

// Igual que conSesion, pero además 403 si no es admin.
export function soloAdmin(handler) {
    return conSesion((req, res) => {
        if (req.usuario.rol !== 'admin') return error(res, 403, 'No tienes permiso para esto');
        return handler(req, res);
    });
}