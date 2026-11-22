const ESCENARIOS = [0, 5, 10];
const RIESGOS = ['bajo', 'moderado', 'alto'];

// Máximos para no pasarnos de lo que aguantan las columnas numeric de la base.
const MAXIMOS = { viviendas: 1000000, coef: 1, qLlegada: 999999, qCapacidad: 999999, R: 9999 };

// Revisa los resultados que manda el front (los que el invitado ya vio) antes de guardarlos.
// Formato de simular (César): [{ anios, viviendas, coef, qLlegada, qCapacidad, R, riesgo }] x3
// Regresa { valido: true, resultados } (solo con campos conocidos) o { valido: false, mensaje }.
export function validarResultados(resultados) {
    if (!Array.isArray(resultados) || resultados.length !== 3) {
        return { valido: false, mensaje: 'Se esperaban 3 escenarios (actual, 5 y 10 años)' };
    }

    const limpios = [];
    for (const anios of ESCENARIOS) {
        const r = resultados.find((x) => x && x.anios === anios);
        if (!r) return { valido: false, mensaje: `Falta el escenario de ${anios} años` };

        for (const [campo, maximo] of Object.entries(MAXIMOS)) {
            const valor = r[campo];
            if (!Number.isFinite(valor) || valor < 0 || valor > maximo) {
                return { valido: false, mensaje: `El valor ${campo} del escenario de ${anios} años no es válido` };
            }
        }
        if (!Number.isInteger(r.viviendas)) {
            return { valido: false, mensaje: `Las viviendas del escenario de ${anios} años deben ser enteras` };
        }
        if (!RIESGOS.includes(r.riesgo)) {
            return { valido: false, mensaje: `El riesgo del escenario de ${anios} años no es válido` };
        }

        limpios.push({
            anios,
            viviendas: r.viviendas,
            coef: r.coef,
            qLlegada: r.qLlegada,
            qCapacidad: r.qCapacidad,
            R: r.R,
            riesgo: r.riesgo,
        });
    }

    return { valido: true, resultados: limpios };
}