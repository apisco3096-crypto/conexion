import bcrypt from "bcrypt";
const saltRounds = 10; 
import express from "express";
import path from 'path';
import { fileURLToPath } from 'url';
import cors from "cors";
import { pool } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

// Logging simple de solicitudes
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.url);
  next();
});

// Servir frontend estático (carpeta frontend/ en la raíz del proyecto)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendDir));

app.get('/', (req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

// =====================
// RUTAS DE USUARIOS
// =====================

app.post("/login", async (req, res) => {
  try {
    const { cedula, clave } = req.body;
    
    // 1. Buscar al usuario solo por cédula
    const query = "SELECT * FROM usuarios WHERE cedula = $1";
    const result = await pool.query(query, [cedula]);

    if (result.rows.length === 0) {
      return res.status(401).json({ msg: "Cédula o contraseña incorrecta" });
    }

    const usuario = result.rows[0];

    // 2. --- NUEVO: Comparar la clave enviada con el hash de la BD ---
    const match = await bcrypt.compare(clave, usuario.clave);

    if (!match) {
      return res.status(401).json({ msg: "Cédula o contraseña incorrecta" });
    }

    delete usuario.clave; 
    res.json({ msg: "Bienvenido", usuario });
  } catch (error) {
    // Manejar violación de unicidad de Postgres (p. ej. cedula duplicada)
    if (error && error.code === '23505') {
      return res.status(409).json({ msg: 'Cédula ya registrada' });
    }
    res.status(500).json({ error: error.message });
  }
});

// --- DOCENTES (antes 'usuarios') ---
app.post("/docentes", async (req, res) => {
  try {
    const { cedula, nombre, clave } = req.body;
    if (!cedula || !nombre || !clave) return res.status(400).json({ msg: "Todos los campos son obligatorios" });

    const ced = String(cedula).trim();
    const nom = String(nombre).trim();
    const pass = String(clave);
    if (!/^[0-9]{6,12}$/.test(ced)) return res.status(400).json({ msg: "Cédula inválida (solo dígitos, 6-12 caracteres)" });
    if (nom.length < 2) return res.status(400).json({ msg: "Nombre demasiado corto" });
    if (pass.length < 8) return res.status(400).json({ msg: "La clave debe tener al menos 8 caracteres" });

    const exists = await pool.query("SELECT id FROM docentes WHERE cedula = $1", [ced]);
    if (exists.rows.length > 0) return res.status(409).json({ msg: "Cédula ya registrada" });

    const hashedClave = await bcrypt.hash(pass, saltRounds);
    const query = "INSERT INTO docentes (cedula, nombre, clave) VALUES ($1, $2, $3) RETURNING id, cedula, nombre";
    const result = await pool.query(query, [ced, nom, hashedClave]);
    res.status(201).json({ msg: "Docente registrado", data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Docentes: get by id, list, update, delete
app.get("/docentes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT id, cedula, nombre FROM docentes WHERE id = $1", [id]);
    if (result.rows.length === 0) return res.status(404).json({ msg: "Docente no encontrado" });
    res.json(result.rows[0]);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get("/docentes", async (req, res) => {
  try { const result = await pool.query("SELECT id, cedula, nombre FROM docentes ORDER BY id ASC"); res.json(result.rows); }
  catch (error) { res.status(500).json({ error: error.message }); }
});

app.put("/docentes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { cedula, nombre, clave } = req.body;
    const hashedClave = await bcrypt.hash(String(clave || ''), saltRounds);
    const query = "UPDATE docentes SET cedula=$1, nombre=$2, clave=$3 WHERE id=$4 RETURNING id, cedula, nombre";
    const result = await pool.query(query, [cedula, nombre, hashedClave, id]);
    if (result.rows.length === 0) return res.status(404).json({ msg: "Docente no encontrado" });
    res.json({ msg: "Docente actualizado", docente: result.rows[0] });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete("/docentes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM docentes WHERE id = $1", [id]);
    if (result.rowCount === 0) return res.status(404).json({ msg: "No encontrado" });
    res.json({ msg: "Docente eliminado" });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// --- ALUMNOS CRUD ---
app.post('/alumnos', async (req, res) => {
  try {
    const { cedula, nombre } = req.body; if (!cedula || !nombre) return res.status(400).json({ msg: 'Campos obligatorios' });
    const result = await pool.query('INSERT INTO alumnos (cedula, nombre) VALUES ($1,$2) RETURNING *', [cedula, nombre]);
    res.status(201).json({ msg: 'Alumno creado', data: result.rows[0] });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/alumnos', async (req, res) => { try { const r = await pool.query('SELECT * FROM alumnos ORDER BY id ASC'); res.json(r.rows); } catch (e) { res.status(500).json({ error: e.message }); } });

app.get('/alumnos/:id', async (req, res) => { try { const { id } = req.params; const r = await pool.query('SELECT * FROM alumnos WHERE id=$1', [id]); if (r.rows.length===0) return res.status(404).json({ msg: 'Alumno no encontrado' }); res.json(r.rows[0]); } catch (e) { res.status(500).json({ error: e.message }); } });

app.delete('/alumnos/:id', async (req, res) => { try { const { id } = req.params; const r = await pool.query('DELETE FROM alumnos WHERE id=$1', [id]); if (r.rowCount===0) return res.status(404).json({ msg: 'Alumno no encontrado' }); res.json({ msg: 'Alumno eliminado' }); } catch (e) { res.status(500).json({ error: e.message }); } });

// --- NOTAS CRUD ---
app.post('/notas', async (req, res) => { try { const { alumno_id, id_materia, nota } = req.body; if (!alumno_id||!id_materia||nota==null) return res.status(400).json({ msg: 'Campos obligatorios' }); const r = await pool.query('INSERT INTO notas (alumno_id,id_materia,nota) VALUES ($1,$2,$3) RETURNING *',[alumno_id,id_materia,nota]); res.status(201).json({ msg:'Nota registrada', data: r.rows[0] }); } catch (e) { res.status(500).json({ error: e.message }); } });

app.get('/notas', async (req, res) => { try { const r = await pool.query('SELECT n.*, a.nombre as alumno, m.nombre_materia FROM notas n JOIN alumnos a ON a.id=n.alumno_id JOIN materia m ON m.id_materia=n.id_materia'); res.json(r.rows); } catch (e) { res.status(500).json({ error: e.message }); } });

// =====================
// RUTAS DE MATERIA
// =====================

// 1. REGISTRAR MATERIA
app.post("/materias", async (req, res) => {
  try {
    const { nombre_materia } = req.body;
    if (!nombre_materia) {
      return res.status(400).json({ msg: "El nombre de la materia es obligatorio" });
    }
    const query = "INSERT INTO materia (nombre_materia) VALUES ($1) RETURNING *";
    const result = await pool.query(query, [nombre_materia]);
    res.json({ msg: "Materia registrada", data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. OBTENER TODAS LAS MATERIAS
app.get("/materias", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM materia ORDER BY id_materia ASC");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. CONSULTAR MATERIA POR ID
app.get("/materias/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM materia WHERE id_materia = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ msg: "Materia no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. EDITAR MATERIA
app.put("/materias/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_materia } = req.body;
    const query = "UPDATE materia SET nombre_materia = $1 WHERE id_materia = $2 RETURNING *";
    const result = await pool.query(query, [nombre_materia, id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ msg: "Materia no encontrada" });
    }
    res.json({ msg: "Materia actualizada", materia: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. ELIMINAR MATERIA
app.delete("/materias/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM materia WHERE id_materia = $1", [id]);
    
    if (result.rowCount === 0) {
      return res.status(404).json({ msg: "Materia no encontrada" });
    }
    res.json({ msg: "Materia eliminada" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// SERVIDOR
// Manejador de errores express (captura errores no manejados en rutas)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err && (err.stack || err.message || err));
  res.status(500).json({ error: err && err.message ? err.message : 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
