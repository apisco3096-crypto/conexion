import fs from 'fs';
import pkg from 'pg';
const { Client } = pkg;

async function main() {
  let sql;
  try {
    sql = fs.readFileSync('Script-6.sql', 'utf8');
  } catch (err) {
    console.error('Could not read Script-6.sql:', err && err.message);
    process.exit(2);
  }

  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'pruebita',
    password: '12345',
    port: 5432,
  });

  try {
    await client.connect();
    // First run the main SQL file (cleaned), then run any migrations in /migrations
    const cleaned = sql
      .split('\n')
      .filter(line => !/^\s*select\b/i.test(line))
      .join('\n');
    const parts = cleaned.split(';').map(s => s.trim()).filter(s => s.length > 0);
    for (const part of parts) {
      try { await client.query(part); } catch (errStmt) { console.warn('Skipped/failed statement:', errStmt && errStmt.message); }
    }

    // Run migration files if present
    try {
      const files = fs.readdirSync('migrations').filter(f => f.endsWith('.sql')).sort();
      for (const f of files) {
        const txt = fs.readFileSync(`migrations/${f}`, 'utf8');
        const stmts = txt.split(';').map(s => s.trim()).filter(Boolean);
        for (const s of stmts) {
          try { await client.query(s); } catch (errStmt) { console.warn(`Migration ${f} skipped statement:`, errStmt && errStmt.message); }
        }
      }
    } catch (merr) {
      // no migrations dir - ignore
    }

    console.log('Schema applied (best-effort) to pruebita');
  } catch (err) {
    console.error('Error applying schema:', err && (err.stack || err.message || err));
    process.exitCode = 2;
  } finally {
    try { await client.end(); } catch (_) {}
  }
}

main();
