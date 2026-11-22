import { error, preflight } from '@/lib/respuesta';

// Para rutas PÚBLICAS (sin sesión). conSesion y soloAdmin ya hacen lo mismo.
// - Responde el preflight de CORS.
// - Si algo truena (por ejemplo Supabase), responde 500 genérico y el detalle va a la consola,
//   así el cliente nunca ve nombres de tablas ni mensajes de la base.
export function conErrores(handler) {
    return async (req, res) => {
        if (preflight(req, res)) return;
        try {
            return await handler(req, res);
        } catch (e) {
            console.error(`Error en ${req.method} ${req.url}:`, e);
            return error(res, 500, 'Error del servidor');
        }
    };
}