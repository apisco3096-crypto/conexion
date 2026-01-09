import { pool } from "./db.js";

async function main() {
  try {
    const res = await pool.query("SELECT count(*) FROM usuarios");
    console.log("usuarios_count:", res.rows[0].count);
  } catch (err) {
    console.error("DB query error:", err.message || err);
    process.exitCode = 2;
  } finally {
    try { await pool.end(); } catch (_) {}
  }
}

main();
