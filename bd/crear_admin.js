import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { supabase } from '../lib/supabase.js';
import { hashContraseña } from '../lib/auth.js';
import { validarUsuario } from '../lib/validacion/usuarios.js';

// Se corre una sola vez con: node --env-file=.env.local bd/crear_admin.js
const consola = readline.createInterface({ input: stdin, output: stdout });

const nombre = await consola.question('Nombre: ');
const correo = await consola.question('Correo: ');
const contrasena = await consola.question('Contraseña: ');
consola.close();

// Mismas reglas que el registro normal.
const { datos, errores, valido } = validarUsuario({ nombre, correo, contrasena });
if (!valido) {
    console.error('Datos inválidos:', errores);
    process.exit(1);
}

const { data: existente, error: errorBusqueda } = await supabase
    .from('usuarios')
    .select('id')
    .eq('correo', datos.correo)
    .maybeSingle();

if (errorBusqueda) {
    console.error('No se pudo consultar la base:', errorBusqueda.message);
    process.exit(1);
}
if (existente) {
    console.error('Ese correo ya tiene una cuenta');
    process.exit(1);
}

const { data: admin, error: errorAlta } = await supabase
    .from('usuarios')
    .insert({
        nombre: datos.nombre,
        correo: datos.correo,
        contrasena_hash: await hashContraseña(datos.contrasena),
        rol: 'admin',
    })
    .select('id, nombre, correo, rol')
    .single();

if (errorAlta) {
    console.error('No se pudo crear el admin:', errorAlta.message);
    process.exit(1);
}

console.log('Admin creado:', admin)