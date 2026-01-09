import pkg from 'pg';
const { Pool } = pkg;

// Support a DATABASE_URL (e.g. Supabase) or local config from env vars.
const connectionString = process.env.DATABASE_URL || null;

export const pool = connectionString
  ? new Pool({ connectionString, ssl: { rejectUnauthorized: false } })
  : new Pool({
      user: process.env.PGUSER || 'postgres',
      host: process.env.PGHOST || 'localhost',
      database: process.env.PGDATABASE || 'pruebita',
      password: process.env.PGPASSWORD || '12345',
      port: parseInt(process.env.PGPORT || '5432', 10),
    });
