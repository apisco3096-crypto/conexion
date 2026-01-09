import bcrypt from 'bcrypt';
import { pool } from './db.js';

const saltRounds = 10;

async function main() {
  try {
    const cedula = '12345678';
    const nombre = 'Usuario Prueba';
    const clave = 'secret123';

    const hashed = await bcrypt.hash(clave, saltRounds);

    const query = 'INSERT INTO usuarios (cedula, nombre, clave) VALUES ($1, $2, $3) RETURNING *';
    const result = await pool.query(query, [cedula, nombre, hashed]);

    console.log('Inserted user:', result.rows[0]);
  } catch (err) {
    console.error('Insert error:', err && (err.stack || err.message || err));
    process.exitCode = 2;
  } finally {
    try { await pool.end(); } catch (_) {}
  }
}

main();
