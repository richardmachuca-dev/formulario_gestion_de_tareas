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

// Obtener fecha actual en formato local YYYY-MM-DD
const obtenerFechaLocalStr = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Validación de Email con Expresión Regular
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Validación General del Formulario
function validarEntrada(titulo, email, prioridad, fecha, hora, todoElDia) {
    let esValido = true;

    // Resetear mensajes de error
    document.querySelectorAll('.error-msg').forEach(el => el.style.display = 'none');
    document.getElementById('error-fecha').textContent = "Seleccione fecha."; // Reset al valor default
    document.getElementById('error-hora').textContent = "Seleccione hora."; // Reset al valor default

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
    }

    if (!todoElDia && !hora) {
        document.getElementById('error-hora').style.display = 'block';
        esValido = false;
    }

    if (fecha) {
        // Validar que no sea fecha pasada usando nuestra función local segura
        const hoyStr = obtenerFechaLocalStr();
        
        if (fecha < hoyStr) {
            const errorFecha = document.getElementById('error-fecha');
            errorFecha.textContent = "La fecha no puede ser en el pasado.";
            errorFecha.style.display = 'block';
            esValido = false;
        } else if (fecha === hoyStr && !todoElDia && hora) {
            // Validar que la hora no sea pasada si es el mismo día
            const [horas, minutos] = hora.split(':');
            const ahora = new Date();
            
            if (parseInt(horas) < ahora.getHours() || (parseInt(horas) === ahora.getHours() && parseInt(minutos) <= ahora.getMinutes())) {
                const errorHora = document.getElementById('error-hora');
                errorHora.textContent = "La hora no puede estar en el pasado.";
                errorHora.style.display = 'block';
                esValido = false;
            }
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
    
    let todoElDia = document.getElementById("todoElDia").checked;

    let hVal = document.getElementById("horaSelect").value;
    let mVal = document.getElementById("minutoSelect").value;
    let ampmVal = document.getElementById("ampmSelect").value;
    
    let horaInput = "";
    if (!todoElDia && hVal !== "" && mVal !== "" && ampmVal !== "") {
        let h24 = parseInt(hVal);
        if (ampmVal === "PM" && h24 !== 12) h24 += 12;
        if (ampmVal === "AM" && h24 === 12) h24 = 0;
        horaInput = `${String(h24).padStart(2, '0')}:${mVal}`;
    }

    if (!validarEntrada(tituloInput, emailInput, prioridad, fechaInput, horaInput, todoElDia)) return;

    let titulo = sanitizar(tituloInput.trim());
    let email = sanitizar(emailInput.trim());
    let fecha = sanitizar(fechaInput.trim());
    let hora = sanitizar(horaInput.trim());

    const nuevaTarea = {
        id: Date.now(),
        titulo,
        email,
        prioridad,
        fecha,
        hora: todoElDia ? "" : hora,
        todoElDia,
        completada: false
    };

    tareas.push(nuevaTarea);
    guardar();
    form.reset();
    renderizarLista();
}

// Actualizar contadores de estadísticas
function actualizarEstadisticas() {
    const activas = tareas.filter(t => !t.borrada);
    const total = activas.length;
    const completadas = activas.filter(t => t.completada).length;
    const pendientes = total - completadas;
    const borradas = tareas.filter(t => t.borrada).length;

    document.getElementById('stat-todas').textContent = total;
    document.getElementById('stat-pendientes').textContent = pendientes;
    document.getElementById('stat-completadas').textContent = completadas;
    
    const badgePapelera = document.getElementById('stat-papelera');
    if (badgePapelera) badgePapelera.textContent = borradas;
}

// Actualizar resumen de vencimientos
function actualizarResumenVencimientos(listaTareas) {
    let vencenHoy = 0;
    let vencenSemana = 0;
    let vencenMes = 0;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const diaSemana = hoy.getDay() === 0 ? 6 : hoy.getDay() - 1; // Lunes = 0, Domingo = 6
    const inicioSemana = new Date(hoy);
    inicioSemana.setDate(hoy.getDate() - diaSemana);
    
    const finSemana = new Date(inicioSemana);
    finSemana.setDate(inicioSemana.getDate() + 6);

    const mesActual = hoy.getMonth();
    const añoActual = hoy.getFullYear();

    listaTareas.forEach(t => {
        if (!t.fecha) return;
        const [year, month, day] = t.fecha.split('-');
        const fechaTarea = new Date(year, month - 1, day);
        fechaTarea.setHours(0,0,0,0);

        if (fechaTarea.getTime() === hoy.getTime()) vencenHoy++;
        if (fechaTarea >= inicioSemana && fechaTarea <= finSemana) vencenSemana++;
        if (fechaTarea.getFullYear() === añoActual && fechaTarea.getMonth() === mesActual) vencenMes++;
    });

    document.getElementById('vence-hoy').textContent = vencenHoy;
    document.getElementById('vence-semana').textContent = vencenSemana;
    document.getElementById('vence-mes').textContent = vencenMes;

    // Mostrar rango de fechas
    const formatearFecha = (d) => {
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        return `${dia}/${mes}/${d.getFullYear()}`;
    };
    const meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

    document.getElementById('rango-hoy').textContent = `(${formatearFecha(hoy)})`;
    document.getElementById('rango-semana').textContent = `(${formatearFecha(inicioSemana)} - ${formatearFecha(finSemana)})`;
    document.getElementById('rango-mes').textContent = `(${meses[hoy.getMonth()]} ${hoy.getFullYear()})`;
}

// Renderizar lista de tareas modificado
function renderizarLista() {
    lista.innerHTML = "";

    actualizarEstadisticas();

    let tareasFiltradas = tareas.filter(t => {
        if (filtroActual === "papelera") return t.borrada;
        
        if (t.borrada) return false;
        
        if (filtroActual === "pendientes") return !t.completada;
        if (filtroActual === "completadas") return t.completada;
        return true;
    });

    // Ordenar tareas: primero incompletas, y dentro de ellas, por fecha de vencimiento más próxima
    tareasFiltradas.sort((a, b) => {
        if (a.completada !== b.completada) {
            return a.completada ? 1 : -1;
        }
        
        let dateA = a.fecha + "T" + (a.todoElDia || !a.hora ? "23:59" : a.hora);
        let dateB = b.fecha + "T" + (b.todoElDia || !b.hora ? "23:59" : b.hora);
        
        if (dateA < dateB) return -1;
        if (dateA > dateB) return 1;

        // Si tienen misma fecha y hora, priorizar por nivel de prioridad
        const pesoPrioridad = { "Alta": 1, "Media": 2, "Baja": 3 };
        const prioA = pesoPrioridad[a.prioridad] || 4;
        const prioB = pesoPrioridad[b.prioridad] || 4;
        
        return prioA - prioB;
    });

    // No mostrar tareas borradas en el resumen de vencimientos
    actualizarResumenVencimientos(filtroActual === "papelera" ? [] : tareasFiltradas);

    tareasFiltradas.forEach(tarea => {
        const li = document.createElement("li");
        
        // Uso seguro del DOM mediante classList y style
        if (tarea.completada) {
            li.classList.add("completada");
        }
        
        // Colores dinámicos según prioridad usando las variables CSS
        if(tarea.prioridad === 'Alta') li.style.borderLeftColor = "var(--accent-danger)";
        else if(tarea.prioridad === 'Media') li.style.borderLeftColor = "var(--accent-warning)";
        else li.style.borderLeftColor = "var(--accent-primary)";

        const info = document.createElement("div");
        info.className = "task-info";

        const tituloContenedor = document.createElement("div");
        tituloContenedor.style.display = "flex";
        tituloContenedor.style.alignItems = "center";

        const iconoSpan = document.createElement("span");
        iconoSpan.className = "status-icon";

        const estadoTexto = document.createElement("span");
        estadoTexto.style.marginLeft = "10px";
        estadoTexto.style.fontSize = "0.85rem";
        estadoTexto.style.fontWeight = "bold";
        
        if (tarea.completada) {
            iconoSpan.classList.add("completed");
            iconoSpan.innerHTML = "&#10004;"; // Check
            
            // Evaluar si se entregó a tiempo o con retraso
            let aTiempo = true;
            if (tarea.fecha && tarea.fechaRealizacion) {
                const fechaLimiteStr = tarea.fecha + "T" + (tarea.todoElDia || !tarea.hora ? "23:59:59" : (tarea.hora.length === 5 ? tarea.hora + ":00" : tarea.hora));
                const fechaRealStr = tarea.fechaRealizacion + "T" + (tarea.horaRealizacion ? (tarea.horaRealizacion.length === 5 ? tarea.horaRealizacion + ":00" : tarea.horaRealizacion) : "00:00:00");
                
                if (fechaRealStr > fechaLimiteStr) {
                    aTiempo = false;
                }
            }

            if (aTiempo) {
                estadoTexto.style.color = "#00ff44"; // Verde
                estadoTexto.textContent = "(Realizada a tiempo)";
            } else {
                estadoTexto.style.color = "var(--accent-warning)"; // Amarillo oscuro/naranja
                estadoTexto.textContent = "(Realizada con retraso)";
            }
        } else {
            const hoyStr = obtenerFechaLocalStr();
            const ahora = new Date();
            let estaVencida = false;
            
            if (tarea.fecha < hoyStr) {
                estaVencida = true;
            } else if (tarea.fecha === hoyStr && !tarea.todoElDia && tarea.hora) {
                const [horas, minutos] = tarea.hora.split(':');
                if (parseInt(horas) < ahora.getHours() || (parseInt(horas) === ahora.getHours() && parseInt(minutos) <= ahora.getMinutes())) {
                    estaVencida = true;
                }
            }
            
            if (estaVencida) {
                iconoSpan.classList.add("expired");
                iconoSpan.innerHTML = "&#9888;"; // Advertencia
                estadoTexto.style.color = "#ff3333";
                estadoTexto.textContent = "(Vencida)";
            } else {
                iconoSpan.classList.add("pending");
                iconoSpan.innerHTML = "&#128338;&#xFE0E;"; // Reloj
                estadoTexto.style.color = "#ffaa00";
                estadoTexto.textContent = "(En proceso)";
            }
        }

        const tituloSpan = document.createElement("span");
        tituloSpan.className = "task-title";
        tituloSpan.textContent = tarea.titulo; // Uso seguro de textContent

        tituloContenedor.appendChild(iconoSpan);
        tituloContenedor.appendChild(tituloSpan);
        tituloContenedor.appendChild(estadoTexto);

        const metaSpan = document.createElement("span");
        metaSpan.className = "task-meta";
        
        // Incorporamos la hora en formato AM/PM si existe
        let horaStr = '';
        if (tarea.todoElDia) {
            horaStr = ' (Todo el día)';
        } else if (tarea.hora) {
            let [horas, minutos] = tarea.hora.split(':');
            let ampm = horas >= 12 ? 'PM' : 'AM';
            horas = horas % 12;
            horas = horas ? horas : 12; // Si es 0 (medianoche), lo convertimos a 12
            let horasStrFormateada = String(horas).padStart(2, '0');
            horaStr = ` a las ${horasStrFormateada}:${minutos} ${ampm}`;
        }
        
        let metaBase = `Responsable: ${tarea.email} | Prioridad: ${tarea.prioridad} | Vence: ${tarea.fecha}${horaStr}`;
        if (tarea.completada && tarea.fechaRealizacion) {
            let horaRealStr = '';
            if (tarea.horaRealizacion) {
                let [hR, mR] = tarea.horaRealizacion.split(':');
                let ampmR = hR >= 12 ? 'PM' : 'AM';
                hR = hR % 12;
                hR = hR ? hR : 12;
                horaRealStr = ` a las ${String(hR).padStart(2, '0')}:${mR} ${ampmR}`;
            }
            metaBase += ` | Completada el: ${tarea.fechaRealizacion}${horaRealStr}`;
        }
        metaSpan.textContent = metaBase;

        info.appendChild(tituloContenedor);
        info.appendChild(metaSpan);

        const acciones = document.createElement("div");
        acciones.className = "task-actions";

        if (filtroActual === "papelera") {
            li.style.opacity = "0.5"; // Indicador visual de que está borrada

            const btnRestaurar = document.createElement("button");
            btnRestaurar.className = "btn-icon check";
            btnRestaurar.textContent = "♻";
            btnRestaurar.title = "Restaurar tarea";
            btnRestaurar.onclick = () => restaurarTarea(tarea.id);

            const btnEliminarDef = document.createElement("button");
            btnEliminarDef.className = "btn-icon delete";
            btnEliminarDef.textContent = "🗑";
            btnEliminarDef.title = "Eliminar permanentemente";
            
            btnEliminarDef.onclick = () => {
                acciones.innerHTML = "";
                const spanSeguro = document.createElement("span");
                spanSeguro.textContent = "¿Destruir?";
                spanSeguro.style.fontSize = "0.85rem";
                spanSeguro.style.color = "var(--accent-warning)";
                spanSeguro.style.marginRight = "5px";
                spanSeguro.style.display = "flex";
                spanSeguro.style.alignItems = "center";

                const btnConfirmar = document.createElement("button");
                btnConfirmar.className = "btn-icon delete"; 
                btnConfirmar.textContent = "✔";
                btnConfirmar.title = "Sí, destruir";
                btnConfirmar.onclick = () => eliminarDefinitivo(tarea.id);

                const btnCancelar = document.createElement("button");
                btnCancelar.className = "btn-icon";
                btnCancelar.style.color = "var(--text-muted)";
                btnCancelar.textContent = "✖";
                btnCancelar.title = "Cancelar";
                btnCancelar.onclick = () => renderizarLista();

                acciones.appendChild(spanSeguro);
                acciones.appendChild(btnConfirmar);
                acciones.appendChild(btnCancelar);
            };

            acciones.appendChild(btnRestaurar);
            acciones.appendChild(btnEliminarDef);
        } else {
            const btnCompletar = document.createElement("button");
            btnCompletar.className = "btn-icon check";
            btnCompletar.textContent = tarea.completada ? "↺" : "✔"; 
            btnCompletar.title = tarea.completada ? "Deshacer" : "Completar tarea";
            
            btnCompletar.onclick = () => {
                if (tarea.completada) {
                    acciones.innerHTML = "";
                    
                    const spanSeguro = document.createElement("span");
                    spanSeguro.textContent = "¿Deshacer?";
                    spanSeguro.style.fontSize = "0.85rem";
                    spanSeguro.style.color = "var(--accent-warning)";
                    spanSeguro.style.marginRight = "5px";
                    spanSeguro.style.display = "flex";
                    spanSeguro.style.alignItems = "center";

                    const btnConfirmar = document.createElement("button");
                    btnConfirmar.className = "btn-icon check"; 
                    btnConfirmar.textContent = "✔";
                    btnConfirmar.title = "Sí, deshacer";
                    btnConfirmar.onclick = () => toggleCompletada(tarea.id, null, null);

                    const btnCancelar = document.createElement("button");
                    btnCancelar.className = "btn-icon";
                    btnCancelar.style.color = "var(--text-muted)";
                    btnCancelar.textContent = "✖";
                    btnCancelar.title = "Cancelar";
                    btnCancelar.onclick = () => renderizarLista();

                    acciones.appendChild(spanSeguro);
                    acciones.appendChild(btnConfirmar);
                    acciones.appendChild(btnCancelar);
                } else {
                    acciones.innerHTML = "";
                    
                    const contenedorForm = document.createElement("div");
                    contenedorForm.style.display = "flex";
                    contenedorForm.style.alignItems = "center";
                    contenedorForm.style.gap = "5px";

                    const spanInfo = document.createElement("span");
                    spanInfo.textContent = "¿Cuándo se completó?";
                    spanInfo.style.fontSize = "0.75rem";
                    spanInfo.style.color = "var(--accent-primary)";
                    spanInfo.style.marginRight = "5px";

                    const d = new Date();
                    const nowFecha = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                    const nowHora = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

                    const inputFecha = document.createElement("input");
                    inputFecha.type = "date";
                    inputFecha.className = "inline-input";
                    inputFecha.value = nowFecha;

                    const inputHora = document.createElement("input");
                    inputHora.type = "time";
                    inputHora.className = "inline-input";
                    inputHora.value = nowHora;

                    const btnGuardar = document.createElement("button");
                    btnGuardar.className = "btn-icon check";
                    btnGuardar.textContent = "✔";
                    btnGuardar.title = "Guardar";
                    btnGuardar.onclick = () => toggleCompletada(tarea.id, inputFecha.value, inputHora.value);

                    const btnCancelar = document.createElement("button");
                    btnCancelar.className = "btn-icon";
                    btnCancelar.style.color = "var(--text-muted)";
                    btnCancelar.textContent = "✖";
                    btnCancelar.title = "Cancelar";
                    btnCancelar.onclick = () => renderizarLista();

                    contenedorForm.appendChild(spanInfo);
                    contenedorForm.appendChild(inputFecha);
                    contenedorForm.appendChild(inputHora);
                    contenedorForm.appendChild(btnGuardar);
                    contenedorForm.appendChild(btnCancelar);

                    acciones.appendChild(contenedorForm);
                }
            };

            const btnEliminar = document.createElement("button");
            btnEliminar.className = "btn-icon delete";
            btnEliminar.textContent = "🗑";
            btnEliminar.title = "Enviar a la papelera";
            
            btnEliminar.onclick = () => {
                acciones.innerHTML = "";
                
                const spanSeguro = document.createElement("span");
                spanSeguro.textContent = "¿Seguro?";
                spanSeguro.style.fontSize = "0.85rem";
                spanSeguro.style.color = "var(--accent-warning)";
                spanSeguro.style.marginRight = "5px";
                spanSeguro.style.display = "flex";
                spanSeguro.style.alignItems = "center";

                const btnConfirmar = document.createElement("button");
                btnConfirmar.className = "btn-icon delete"; 
                btnConfirmar.textContent = "✔";
                btnConfirmar.title = "Sí, enviar a papelera";
                btnConfirmar.onclick = () => eliminarTarea(tarea.id);

                const btnCancelar = document.createElement("button");
                btnCancelar.className = "btn-icon";
                btnCancelar.style.color = "var(--text-muted)";
                btnCancelar.textContent = "✖";
                btnCancelar.title = "Cancelar";
                btnCancelar.onclick = () => renderizarLista();

                acciones.appendChild(spanSeguro);
                acciones.appendChild(btnConfirmar);
                acciones.appendChild(btnCancelar);
            };

            acciones.appendChild(btnCompletar);
            acciones.appendChild(btnEliminar);
        }

        li.appendChild(info);
        li.appendChild(acciones);

        lista.appendChild(li);
    });
}

// Marcar completada o pendiente
function toggleCompletada(id, fechaRealizacion = null, horaRealizacion = null) {
    tareas = tareas.map(t => {
        if (t.id === id) {
            const nuevaCompletada = !t.completada;
            return {
                ...t,
                completada: nuevaCompletada,
                fechaRealizacion: nuevaCompletada ? fechaRealizacion : null,
                horaRealizacion: nuevaCompletada ? horaRealizacion : null
            };
        }
        return t;
    });
    guardar();
    renderizarLista();
}

// Enviar a la papelera (Soft delete)
function eliminarTarea(id) {
    tareas = tareas.map(t => t.id === id ? { ...t, borrada: true } : t);
    guardar();
    renderizarLista();
}

// Eliminar definitivamente del sistema
function eliminarDefinitivo(id) {
    tareas = tareas.filter(t => t.id !== id);
    guardar();
    renderizarLista();
}

// Restaurar desde la papelera
function restaurarTarea(id) {
    tareas = tareas.map(t => t.id === id ? { ...t, borrada: false } : t);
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
document.getElementById("fechaVencimiento").min = obtenerFechaLocalStr();

// Inicializar selectores de hora personalizados
const horaSelect = document.getElementById("horaSelect");
horaSelect.innerHTML = `<option value="">hh</option>`;
for (let i = 1; i <= 12; i++) {
    let option = document.createElement("option");
    let val = String(i).padStart(2, '0');
    option.value = val;
    option.textContent = val;
    horaSelect.appendChild(option);
}

const minutoSelect = document.getElementById("minutoSelect");
minutoSelect.innerHTML = `<option value="">mm</option>`;
for (let i = 0; i < 60; i += 5) {
    let option = document.createElement("option");
    let val = String(i).padStart(2, '0');
    option.value = val;
    option.textContent = val;
    minutoSelect.appendChild(option);
}

// Lógica para checkbox de Todo el día
document.getElementById('todoElDia').addEventListener('change', function(e) {
    const timePicker = document.getElementById('timePickerContainer');
    const horaSelect = document.getElementById('horaSelect');
    const minutoSelect = document.getElementById('minutoSelect');
    const ampmSelect = document.getElementById('ampmSelect');

    if (e.target.checked) {
        timePicker.classList.add('disabled');
        horaSelect.required = false;
        minutoSelect.required = false;
        ampmSelect.required = false;
        // Limpiar mensaje de error si existe
        document.getElementById('error-hora').style.display = 'none';
    } else {
        timePicker.classList.remove('disabled');
        horaSelect.required = true;
        minutoSelect.required = true;
        ampmSelect.required = true;
    }
});

renderizarLista();