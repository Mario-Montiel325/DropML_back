# Revisión de seguridad: simulación (Back)

Rutas revisadas: POST /api/simulaciones y el cálculo de lib/calculo/.

| Punto de la hoja Seguridad | Qué se revisó | Resultado |
|---|---|---|
| Inyección SQL | Todas las consultas usan .eq() con valores; no se arma texto con datos del usuario | OK |
| Validar en el back | validarSimulacion corre antes de usar cualquier dato: tipos, rangos y que colonia, material y superficie existan | OK |
| Campos permitidos | Solo se usan los campos que regresa la validación; el resto del body se ignora | OK |
| Usuario de la simulación | El usuario_id sale del token (verificarToken), nunca del body | OK |
| Token malo o vencido | Se trata como invitado: calcula pero no guarda | OK |
| 401 / 403 | El POST es público a propósito (modo invitado); el GET del historial usa conSesion | OK |
| Errores | El cliente recibe mensajes genéricos ("Error del servidor"); el detalle va a console.error | OK |
| Datos sensibles en la respuesta | Solo resultados, detalle e id | OK |
| Llaves y secretos | Nada escrito en el código: vienen de .env.local (process.env) | OK |
| Cuenta desactivada | El POST solo verifica la firma del token (vigencia de 2 h) | Pendiente: confirmar con Mario si conSesion revisa la cuenta en la base |
| Límite de uso | La ruta pública no tiene límite de peticiones | Limitación conocida, no está en el plan |