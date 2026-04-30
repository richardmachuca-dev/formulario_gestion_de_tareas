// ====== DATOS ======
let tareas = JSON.parse(localStorage.getItem("tareas")) || [];
let filtroActual = "todas";

// ====== ELEMENTOS ======
const form = document.getElementById("taskForm");
const lista = document.getElementById("listaTareas");

/* 
 * EVIDENCIA DE APOYO CON IA:
 * Prompt utilizado: "Necesito una función robusta en JavaScript para sanitizar entradas de usuario y otra para validar un correo electrónico usando expresiones regulares para evitar inyección de código y datos inválidos."
 * Mejora aplicada: Implementación de la función sanitizar() que reemplaza caracteres problemáticos por entidades HTML para evitar XSS (cross-site scripting), y validarEmail() con Regex para validar formato de correo electrónico.
 */

// ====== FUNCIONES ======

// Sanitización avanzada para prevenir XSS
function sanitizar(texto) {
    const mapa = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        "/": '&#x2F;',
    };
    const reg = /[&<>"'/]/ig;
    return texto.replace(reg, (match) => (mapa[match]));
}

// Validación de Email con Expresión Regular
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Validación General del Formulario
function validarEntrada(titulo, email, prioridad, fecha) {
    let esValido = true;

    // Resetear mensajes de error
    document.querySelectorAll('.error-msg').forEach(el => el.style.display = 'none');
    document.getElementById('error-fecha').textContent = "Seleccione una fecha válida."; // Reset al valor default

    if (!titulo || titulo.trim() === "") {
        document.getElementById('error-titulo').style.display = 'block';
        esValido = false;
    }

    if (!email || !validarEmail(email)) {
        document.getElementById('error-email').style.display = 'block';
        esValido = false;
    }

    if (!prioridad) {
        document.getElementById('error-prioridad').style.display = 'block';
        esValido = false;
    }

    if (!fecha) {
        document.getElementById('error-fecha').style.display = 'block';
        esValido = false;
    } else {
        // Validar que no sea fecha pasada
        const [year, month, day] = fecha.split('-');
        const fechaIngresada = new Date(year, month - 1, day);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        if (fechaIngresada < hoy) {
            const errorFecha = document.getElementById('error-fecha');
            errorFecha.textContent = "La fecha no puede ser en el pasado.";
            errorFecha.style.display = 'block';
            esValido = false;
        }
    }

    return esValido;
}

// Guardar en localStorage
function guardar() {
    localStorage.setItem("tareas", JSON.stringify(tareas));
}

// Agregar tarea
function agregarTarea(e) {
    e.preventDefault();

    let tituloInput = document.getElementById("titulo").value;
    let emailInput = document.getElementById("emailResponsable").value;
    let prioridad = document.getElementById("prioridad").value;
    let fechaInput = document.getElementById("fechaVencimiento").value;

    if (!validarEntrada(tituloInput, emailInput, prioridad, fechaInput)) return;

    let titulo = sanitizar(tituloInput.trim());
    let email = sanitizar(emailInput.trim());
    let fecha = sanitizar(fechaInput.trim());

    const nuevaTarea = {
        id: Date.now(),
        titulo,
        email,
        prioridad,
        fecha,
        completada: false
    };

    tareas.push(nuevaTarea);
    guardar();
    form.reset();
    renderizarLista();
}

// Actualizar contadores de estadísticas
function actualizarEstadisticas() {
    const total = tareas.length;
    const completadas = tareas.filter(t => t.completada).length;
    const pendientes = total - completadas;

    document.getElementById('stat-todas').textContent = total;
    document.getElementById('stat-pendientes').textContent = pendientes;
    document.getElementById('stat-completadas').textContent = completadas;
}

// Renderizar lista de tareas modificado
function renderizarLista() {
    lista.innerHTML = "";

    actualizarEstadisticas();

    let tareasFiltradas = tareas.filter(t => {
        if (filtroActual === "pendientes") return !t.completada;
        if (filtroActual === "completadas") return t.completada;
        return true;
    });

    tareasFiltradas.forEach(tarea => {
        const li = document.createElement("li");
        
        // Uso seguro del DOM mediante classList y style
        if (tarea.completada) {
            li.classList.add("completada");
        } else {
            // Colores dinámicos según prioridad usando las variables CSS
            if(tarea.prioridad === 'Alta') li.style.borderLeftColor = "var(--accent-danger)";
            else if(tarea.prioridad === 'Media') li.style.borderLeftColor = "var(--accent-warning)";
            else li.style.borderLeftColor = "var(--accent-primary)";
        }

        const info = document.createElement("div");
        info.className = "task-info";

        const tituloSpan = document.createElement("span");
        tituloSpan.className = "task-title";
        tituloSpan.textContent = tarea.titulo; // Uso seguro de textContent (Evita XSS y innerHTML)

        const metaSpan = document.createElement("span");
        metaSpan.className = "task-meta";
        metaSpan.textContent = `Responsable: ${tarea.email} | Prioridad: ${tarea.prioridad} | Vence: ${tarea.fecha}`;

        info.appendChild(tituloSpan);
        info.appendChild(metaSpan);

        const acciones = document.createElement("div");
        acciones.className = "task-actions";

        const btnCompletar = document.createElement("button");
        btnCompletar.className = "btn-icon check";
        // Aquí usamos emojis que son seguros
        btnCompletar.textContent = tarea.completada ? "↺" : "✔"; 
        btnCompletar.onclick = () => toggleCompletada(tarea.id);

        const btnEliminar = document.createElement("button");
        btnEliminar.className = "btn-icon delete";
        btnEliminar.textContent = "🗑";
        btnEliminar.onclick = () => eliminarTarea(tarea.id);

        acciones.appendChild(btnCompletar);
        acciones.appendChild(btnEliminar);

        li.appendChild(info);
        li.appendChild(acciones);

        lista.appendChild(li);
    });
}

// Marcar completada
function toggleCompletada(id) {
    tareas = tareas.map(t =>
        t.id === id ? { ...t, completada: !t.completada } : t
    );
    guardar();
    renderizarLista();
}

// Eliminar tarea
function eliminarTarea(id) {
    tareas = tareas.filter(t => t.id !== id);
    guardar();
    renderizarLista();
}

// Filtrar
function filtrar(tipo) {
    filtroActual = tipo;
    
    // Actualizar botones UI
    document.querySelectorAll('.btn-filter').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${tipo}`).classList.add('active');

    renderizarLista();
}

// ====== EVENTOS ======
form.addEventListener("submit", agregarTarea);

// ====== INICIO ======
// Restringir el calendario HTML para no permitir seleccionar fechas pasadas
const hoyFormato = new Date().toISOString().split("T")[0];
document.getElementById("fechaVencimiento").min = hoyFormato;

renderizarLista();