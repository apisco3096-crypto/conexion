-- Migration: Add docentes, alumnos and notas tables
CREATE TABLE IF NOT EXISTS docentes (
  id SERIAL PRIMARY KEY,
  cedula VARCHAR(20) UNIQUE NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  clave VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS alumnos (
  id SERIAL PRIMARY KEY,
  cedula VARCHAR(20) UNIQUE NOT NULL,
  nombre VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS notas (
  id SERIAL PRIMARY KEY,
  alumno_id INTEGER NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE,
  id_materia INTEGER NOT NULL REFERENCES materia(id_materia) ON DELETE CASCADE,
  nota NUMERIC(5,2) NOT NULL,
  UNIQUE(alumno_id, id_materia)
);
