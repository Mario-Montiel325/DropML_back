const API = 'http://localhost:3000';
// El usuario de prueba de bd/ejemplos.sql (cámbialo por el tuyo):
const USUARIO = { correo: 'prueba@dropml.mx', contrasena: 'Prueba1234' };

// Por si el POST de César todavía no está: resultados de ejemplo para probar el guardado.
const RESULTADOS_EJEMPLO = [
    { anios: 0, viviendas: 0, coef: 0.65, qLlegada: 1.2345, qCapacidad: 2.5, R: 0.494, riesgo: 'bajo' },
    { anios: 5, viviendas: 250, coef: 0.7, qLlegada: 1.3295, qCapacidad: 2.5, R: 0.532, riesgo: 'bajo' },
    { anios: 10, viviendas: 500, coef: 0.75, qLlegada: 1.4245, qCapacidad: 2.5, R: 0.57, riesgo: 'bajo' },
];

const CAMPOS_SIMULACION = [
    'diametroM', 'materialId', 'pendientePct', 'estadoTuberia', 'areaHa',
    'superficieId', 'periodoRetorno', 'intensidadMmh', 'viviendasNuevas', 'densidadHabHa',
];

let pasaron = 0;
let fallaron = 0;

function revisar(nombre, condicion, detalle = '') {
    if (condicion) {
        pasaron++;
        console.log(`  ✔ ${nombre}`);
    } else {
        fallaron++;
        console.log(`  ✘ ${nombre} ${detalle}`);
    }
}

async function pedir(ruta, { metodo = 'GET', datos, token } = {}) {
    const headers = {};
    if (datos !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    const respuesta = await fetch(`${API}${ruta}`, {
        method: metodo,
        headers,
        body: datos !== undefined ? JSON.stringify(datos) : undefined,
    });
    const cuerpo = await respuesta.json().catch(() => ({}));
    return { estado: respuesta.status, cuerpo };
}

// Las respuestas pueden venir directas o dentro de una clave ({ alcaldias: [...] }).
function sacar(cuerpo, clave) {
    if (cuerpo && typeof cuerpo === 'object' && clave in cuerpo) return cuerpo[clave];
    return cuerpo;
}

async function main() {
    console.log(`Probando ${API}\n`);

    console.log('Alcaldías');
    const alcaldias = await pedir('/api/alcaldias');
    const listaAlcaldias = sacar(alcaldias.cuerpo, 'alcaldias');
    revisar('GET /api/alcaldias → 200', alcaldias.estado === 200, `(dio ${alcaldias.estado})`);
    revisar('regresa al menos una alcaldía', Array.isArray(listaAlcaldias) && listaAlcaldias.length > 0);
    const alcaldia = listaAlcaldias?.[0];
    if (!alcaldia) return;

    console.log('\nColonias');
    const colonias = await pedir(`/api/alcaldias/${alcaldia.id}/colonias`);
    const listaColonias = sacar(colonias.cuerpo, 'colonias');
    revisar('GET /api/alcaldias/[id]/colonias → 200', colonias.estado === 200, `(dio ${colonias.estado})`);
    revisar('id de alcaldía con letras → 400', (await pedir('/api/alcaldias/abc/colonias')).estado === 400);
    revisar('alcaldía que no existe → 404', (await pedir('/api/alcaldias/32000/colonias')).estado === 404);
    const coloniaResumen = listaColonias?.[0];
    if (!coloniaResumen) return;

    const colonia = await pedir(`/api/colonias/${coloniaResumen.id}`);
    const datosColonia = sacar(colonia.cuerpo, 'colonia');
    revisar('GET /api/colonias/[id] → 200', colonia.estado === 200, `(dio ${colonia.estado})`);
    revisar('trae los datos precargados', Number.isFinite(datosColonia?.diametroM));
    revisar('colonia que no existe → 404', (await pedir('/api/colonias/999999999')).estado === 404);
    revisar('id de colonia con letras → 400', (await pedir('/api/colonias/abc')).estado === 400);

    console.log('\nCatálogos');
    const catalogos = await pedir('/api/catalogos');
    revisar('GET /api/catalogos → 200', catalogos.estado === 200, `(dio ${catalogos.estado})`);
    revisar(
        'trae materiales, superficies y estados',
        ['materiales', 'superficies', 'estados'].every((c) => Array.isArray(catalogos.cuerpo[c]))
    );

    // Datos de simulación armados con la colonia precargada.
    const datos = { coloniaId: coloniaResumen.id };
    for (const campo of CAMPOS_SIMULACION) datos[campo] = datosColonia[campo];

    console.log('\nSimular como invitado');
    const simulacion = await pedir('/api/simulaciones', { metodo: 'POST', datos });
    let resultados = simulacion.cuerpo.resultados;
    if (simulacion.estado === 405) {
        console.log('  - El POST de César todavía no está; uso resultados de ejemplo');
        resultados = RESULTADOS_EJEMPLO;
    } else {
        revisar('POST /api/simulaciones → 200', simulacion.estado === 200, `(dio ${simulacion.estado})`);
        revisar('regresa 3 escenarios', Array.isArray(resultados) && resultados.length === 3);
        if (!Array.isArray(resultados) || resultados.length !== 3) resultados = RESULTADOS_EJEMPLO;
    }

    console.log('\nSesión');
    revisar('historial sin token → 401', (await pedir('/api/simulaciones')).estado === 401);
    const login = await pedir('/api/auth/login', { metodo: 'POST', datos: USUARIO });
    const token = login.cuerpo.token;
    revisar('login del usuario de prueba', login.estado === 200 && Boolean(token), `(dio ${login.estado})`);
    if (!token) return;

    console.log('\nGuardar y consultar con sesión');
    const guardada = await pedir('/api/simulaciones/guardar', {
        metodo: 'POST',
        datos: { datos, resultados },
        token,
    });
    revisar(
        'POST /api/simulaciones/guardar → 201',
        guardada.estado === 201,
        `(dio ${guardada.estado}: ${JSON.stringify(guardada.cuerpo)})`
    );

    const malos = await pedir('/api/simulaciones/guardar', {
        metodo: 'POST',
        datos: { datos: { ...datos, diametroM: '0.5' }, resultados },
        token,
    });
    revisar('número mandado como texto → 400', malos.estado === 400, `(dio ${malos.estado})`);

    const historial = await pedir('/api/simulaciones', { token });
    revisar(
        'GET /api/simulaciones → 200 con lista',
        historial.estado === 200 && Array.isArray(sacar(historial.cuerpo, 'simulaciones'))
    );

    const id = guardada.cuerpo.id;
    if (id) {
        const detalle = await pedir(`/api/simulaciones/${id}`, { token });
        revisar('GET /api/simulaciones/[id] → 200 con 3 resultados', detalle.estado === 200 && detalle.cuerpo.resultados?.length === 3);
        const reporte = await pedir(`/api/simulaciones/${id}/reporte`, { token });
        revisar('GET /api/simulaciones/[id]/reporte → 200', reporte.estado === 200, `(dio ${reporte.estado})`);
    }
    revisar('detalle con id con letras → 400', (await pedir('/api/simulaciones/abc', { token })).estado === 400);
    revisar('detalle que no existe o es de otro → 404', (await pedir('/api/simulaciones/999999999', { token })).estado === 404);
}

main()
    .catch((e) => {
        fallaron++;
        console.error('\nNo se pudo correr la prueba. ¿Está prendido el back?', e.message);
    })
    .finally(() => {
        console.log(`\n${pasaron} pasaron, ${fallaron} fallaron`);
        process.exitCode = fallaron ? 1 : 0;
    });