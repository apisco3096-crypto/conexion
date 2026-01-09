const API_URL = "http://localhost:3000";

// --- ESTADO GLOBAL ---
let usuariosLista = [];
let materiasLista = [];
let usuarioLogueado = null;

// --- ELEMENTOS DOM ---
// Aseguramos que los elementos existan antes de usarlos
const vistaLogin = document.getElementById("vistaLogin");
const vistaDashboard = document.getElementById("vistaDashboard");

// Instancias de Modales Bootstrap
const modalUsuarioBS = new bootstrap.Modal(document.getElementById('modalUsuario'));
const modalMateriaBS = new bootstrap.Modal(document.getElementById('modalMateria'));
const modalPerfilBS = new bootstrap.Modal(document.getElementById('modalPerfil'));

document.addEventListener("DOMContentLoaded", () => {
  const guardado = localStorage.getItem("usuario");
  if (guardado) iniciarSesion(JSON.parse(guardado));
});

// --- LOGIN ---
document.getElementById("formLogin").addEventListener("submit", async (e) => {
  e.preventDefault();
  const cedula = document.getElementById("loginCedula").value;
  const clave = document.getElementById("loginClave").value;

  try {
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cedula, clave })
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("usuario", JSON.stringify(data.usuario));
      iniciarSesion(data.usuario);
    } else {
      document.getElementById("loginError").textContent = data.msg;
    }
  } catch (err) { alert("Error de conexión al servidor"); }
});

function iniciarSesion(usuario) {
  usuarioLogueado = usuario;
  document.getElementById("userNombreDisplay").textContent = usuario.nombre;
  vistaLogin.classList.add("d-none");
  vistaDashboard.classList.remove("d-none");
  window.mostrarSeccion('usuarios'); // Función global
}

// --- NAVEGACIÓN (IMPORTANTE: Se asigna a window para que funcione el onclick) ---
window.mostrarSeccion = (seccion) => {
  // Cambiar visibilidad de secciones
  document.getElementById("seccionUsuarios").classList.toggle("d-none", seccion !== 'usuarios');
  document.getElementById("seccionMaterias").classList.toggle("d-none", seccion !== 'materias');
  
  // Cambiar estado activo en el menú lateral
  document.getElementById("linkUsuarios").classList.toggle("active", seccion === 'usuarios');
  document.getElementById("linkMaterias").classList.toggle("active", seccion === 'materias');

  if (seccion === 'usuarios') cargarUsuarios();
  if (seccion === 'materias') cargarMaterias();
};

// --- CRUD USUARIOS ---
async function cargarUsuarios() {
  const res = await fetch(`${API_URL}/usuarios`);
  usuariosLista = await res.json();
  renderizarUsuarios(usuariosLista);
}

function renderizarUsuarios(lista) {
  const tabla = document.getElementById("tablaUsuarios");
  tabla.innerHTML = lista.map(user => `
    <tr>
      <td>${user.id}</td>
      <td>${user.cedula}</td>
      <td>${user.nombre}</td>
      <td>
        <button class="btn btn-sm btn-warning text-white" onclick="prepararEditar(${user.id})"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-danger" onclick="eliminarUsuario(${user.id})"><i class="bi bi-trash"></i></button>
      </td>
    </tr>
  `).join('');
}

window.prepararCrear = () => {
  document.getElementById("formUsuario").reset();
  document.getElementById("userId").value = "";
  document.getElementById("modalTitulo").textContent = "Nuevo Usuario";
};

window.prepararEditar = (id) => {
  const user = usuariosLista.find(u => u.id === id);
  document.getElementById("userId").value = user.id;
  document.getElementById("userCedula").value = user.cedula;
  document.getElementById("userNombre").value = user.nombre;
  document.getElementById("userClave").value = user.clave || "";
  modalUsuarioBS.show();
};

document.getElementById("formUsuario").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("userId").value;
  const datos = {
    cedula: document.getElementById("userCedula").value,
    nombre: document.getElementById("userNombre").value,
    clave: document.getElementById("userClave").value
  };
  const metodo = id ? "PUT" : "POST";
  const url = id ? `${API_URL}/usuarios/${id}` : `${API_URL}/usuarios`;
  
  await fetch(url, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos)
  });
  modalUsuarioBS.hide();
  cargarUsuarios();
});

window.eliminarUsuario = async (id) => {
  if (confirm("¿Eliminar usuario?")) {
    await fetch(`${API_URL}/usuarios/${id}`, { method: "DELETE" });
    cargarUsuarios();
  }
};

// --- CRUD MATERIAS ---
async function cargarMaterias() {
  const res = await fetch(`${API_URL}/materias`);
  materiasLista = await res.json();
  renderizarMaterias(materiasLista);
}

function renderizarMaterias(lista) {
  const tabla = document.getElementById("tablaMaterias");
  tabla.innerHTML = lista.map(m => `
    <tr>
      <td>${m.id_materia}</td>
      <td>${m.nombre_materia}</td>
      <td>
        <button class="btn btn-sm btn-warning text-white" onclick="prepararEditarMateria(${m.id_materia})"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-danger" onclick="eliminarMateria(${m.id_materia})"><i class="bi bi-trash"></i></button>
      </td>
    </tr>
  `).join('');
}

window.prepararCrearMateria = () => {
  document.getElementById("formMateria").reset();
  document.getElementById("materiaId").value = "";
  document.getElementById("modalMateriaTitulo").textContent = "Nueva Materia";
};

window.prepararEditarMateria = (id) => {
  const mat = materiasLista.find(m => m.id_materia === id);
  document.getElementById("materiaId").value = mat.id_materia;
  document.getElementById("materiaNombre").value = mat.nombre_materia;
  modalMateriaBS.show();
};

document.getElementById("formMateria").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("materiaId").value;
  const datos = { nombre_materia: document.getElementById("materiaNombre").value };
  const url = id ? `${API_URL}/materias/${id}` : `${API_URL}/materias`;

  await fetch(url, {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos)
  });
  modalMateriaBS.hide();
  cargarMaterias();
});

window.eliminarMateria = async (id) => {
  if (confirm("¿Eliminar materia?")) {
    await fetch(`${API_URL}/materias/${id}`, { method: "DELETE" });
    cargarMaterias();
  }
};

// --- BUSCADORES ---
document.getElementById("inputBuscar").addEventListener("input", (e) => {
  const term = e.target.value.toLowerCase();
  renderizarUsuarios(usuariosLista.filter(u => u.nombre.toLowerCase().includes(term) || u.cedula.includes(term)));
});

document.getElementById("inputBuscarMateria").addEventListener("input", (e) => {
  const term = e.target.value.toLowerCase();
  renderizarMaterias(materiasLista.filter(m => m.nombre_materia.toLowerCase().includes(term)));
});

// --- CONFIGURACIÓN Y PERFIL ---
document.getElementById("btnSalir").onclick = () => { localStorage.clear(); location.reload(); };

document.getElementById("btnPerfil").onclick = () => {
  document.getElementById("perfilNombre").textContent = usuarioLogueado.nombre;
  document.getElementById("perfilCedula").textContent = usuarioLogueado.cedula;
  modalPerfilBS.show();
};

// Botón de Configuración arreglado
document.getElementById("btnConfig").addEventListener("click", () => {
  document.body.classList.toggle("bg-dark");
  document.body.classList.toggle("text-white");
  alert("Cambiando tema visual...");
});