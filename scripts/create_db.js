import pkg from 'pg';
const { Client } = pkg;

async function main() {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: '12345',
    port: 5432,
  });

  try {
    await client.connect();
    await client.query('CREATE DATABASE pruebita');
    console.log('Database pruebita created');
  } catch (err) {
    if (err && err.code === '42P04') {
      console.log('Database pruebita already exists');
    } else {
      console.error('Error creating database:', err && (err.stack || err.message || err));
      process.exitCode = 2;
    }
  } finally {
    try { await client.end(); } catch (_) {}
  }
}

main();
