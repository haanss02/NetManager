const readline = require('node:readline/promises');
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

function readHidden(prompt) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
      reject(new Error('Ejecute este comando desde una terminal interactiva.'));
      return;
    }

    let value = '';
    process.stdout.write(prompt);
    process.stdin.setEncoding('utf8');
    process.stdin.setRawMode(true);
    process.stdin.resume();

    const onData = (chunk) => {
      for (const char of chunk) {
        if (char === '\u0003') {
          cleanup();
          reject(new Error('Operación cancelada.'));
          return;
        }
        if (char === '\r' || char === '\n') {
          cleanup();
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (char === '\u007f' || char === '\b') {
          value = value.slice(0, -1);
          continue;
        }
        if (char >= ' ' && char !== '\u007f') value += char;
      }
    };

    function cleanup() {
      process.stdin.removeListener('data', onData);
      process.stdin.setRawMode(false);
      process.stdin.pause();
    }
    process.stdin.on('data', onData);
  });
}

(async () => {
  const username = process.argv[2]?.trim().toLowerCase();
  if (!username || !/^[a-z0-9._-]{3,40}$/.test(username)) {
    throw new Error('Indique un usuario válido. Ejemplo: npm run user:set-password -- admin');
  }

  const password = await readHidden('Nueva contraseña (mínimo 12 caracteres): ');
  if (password.length < 12) throw new Error('La contraseña debe tener al menos 12 caracteres.');
  const confirmation = await readHidden('Repita la contraseña: ');
  if (password !== confirmation) throw new Error('Las contraseñas no coinciden.');

  const hash = await bcrypt.hash(password, 12);
  const result = await pool.query(
    `UPDATE usuario
       SET password_hash = $1, intentos_fallidos = 0, bloqueado_hasta = NULL
     WHERE nombre_usuario = $2
     RETURNING id, nombre_usuario`,
    [hash, username]
  );
  if (!result.rowCount) throw new Error(`No existe el usuario "${username}".`);
  process.stdout.write(`Contraseña actualizada para ${result.rows[0].nombre_usuario}.\n`);
})()
  .catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
