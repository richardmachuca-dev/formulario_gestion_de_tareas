# Registro de Uso de IA (Google Antigravity)

Este documento resume la colaboración entre el desarrollador y el asistente de inteligencia artificial Google Antigravity para la iteración, diseño y desarrollo de nuevas funcionalidades avanzadas del Neon Task Manager.

## Resumen de la Metodología
Se utilizó un enfoque de "Pair Programming" (Programación en Pareja), donde el desarrollador proporcionaba requerimientos en forma de *prompts* naturales y directos, y la IA analizaba la base de código existente para inyectar soluciones, refactorizar funciones y proponer decisiones de diseño de Interfaz de Usuario (UI) y Experiencia de Usuario (UX).

---

## 1. Diseño y Estilización Consistente
**Prompts destacados:**
- *"Haz que el texto que está dentro de las opciones de hora se vea con la misma fuente, tamaño y diseño que el texto que aparece en fecha límite."*
- *"Haz que las tareas completas mantengan el color de la prioridad a la izquierda pero un poco más opaco."*

**Mejoras Realizadas:**
- **Sincronización tipográfica:** Se forzó el uso de fuentes nativas (`Segoe UI`) a través de variables CSS para inputs complejos de tipo `date` y `time`, logrando una apariencia consistente en diferentes navegadores.
- **Glassmorphism Inteligente:** Se ajustó el motor de renderizado de la lista para mantener la barra lateral de colores (indicador de prioridad: Alta, Media, Baja) incluso cuando las tareas pasan a estado completado, reduciendo simplemente su opacidad al `0.5` para dar jerarquía visual sin perder información.

## 2. Sistema Avanzado de Ordenamiento y Prioridad
**Prompts destacados:**
- *"Haz que cuando se apriete el botón Todas, muestre las tareas ordenadas, primero las tareas sin completar y de las sin completar primero las que están por vencer."*
- *"Relacionado a lo mismo, si hay tareas que tengan misma fecha y hora de límite ponga primero las de mayor prioridad."*

**Mejoras Realizadas:**
- **Algoritmo Multi-nivel (`sort`):** Se reescribió la función de filtrado y dibujado para inyectar una lógica de ordenamiento de 3 niveles de profundidad:
  1. Estado de la tarea (Incompletas primero).
  2. Urgencia (Fecha de vencimiento más próxima).
  3. Importancia (Prioridad Alta > Media > Baja).

## 3. Feedback Visual Contextual (Iconos y Textos Dinámicos)
**Prompts destacados:**
- *"Haz que las tareas pendientes muestren un símbolo de advertencia (amarillo), las vencidas otra advertencia (roja) y las completas un símbolo (verde)."*
- *"Cambia el icono amarillo por un reloj amarillo."*
- *"Para las tareas en proceso agrega texto '(En proceso)' en amarillo, para completas '(Realizada)' en verde y fuera de fecha '(Vencida)' en rojo."*

**Mejoras Realizadas:**
- **Motor de Estado en Tiempo Real:** En cada renderizado, el sistema compara milimétricamente la fecha de la computadora contra la fecha de la tarea.
- **UI Responsiva y Segura:** Se inyectaron iconos universales (Unicode renderizados como texto) coloreados vía CSS (`#ffaa00`, `#ff3333`, `#00ff44`) acompañados de textos semánticos claros, logrando una interfaz mucho más comprensible de un solo vistazo. Todo esto utilizando métodos seguros de manipulación del DOM (`textContent`) para prevenir ataques de inyección.

## 4. Auditoría de Realización de Tareas
**Prompts destacados:**
- *"Cuando aprietes el botón para marcar como terminada una tarea se debe solicitar fecha y hora de realización para saber si se cumplió dentro o fuera de la fecha límite."*

**Mejoras Realizadas:**
- **Formularios Inline Dinámicos:** Se modificó el comportamiento instantáneo del botón completar para desplegar un sub-formulario dentro de la tarjeta de la tarea, solicitando datos de entrada.
- **Auto-completado Inteligente:** La IA programó los inputs para pre-llenarse con el timestamp exacto del momento en que se pulsó el botón.
- **Evaluación Lógica Posterior:** Al guardar, el sistema evalúa los datos ingresados contra la meta original y emite los veredictos contextuales: `(Realizada a tiempo)` o `(Realizada con retraso)`, inyectando además un sello de tiempo en los detalles de la tarea.

## 5. Prevención de Errores y Soft-Deletes
**Prompts destacados:**
- *"Haz que al apretar el botón eliminar te pregunte con otro botón si estás seguro y luego de aceptarlo se haga la eliminación."*
- *"Al apretar el botón deshacer haz que pida confirmación con otro botón."*
- *"Crea un botón de papelera que almacene todas las tareas que han sido borradas y permita recuperarlas."*

**Mejoras Realizadas:**
- **Confirmaciones Inline (Anti-Popups):** Se eliminó la dependencia de alertas nativas intrusivas (`confirm()`), creando menús de confirmación elegantes dentro del mismo contenedor de acciones de cada tarea.
- **Arquitectura de Papelera de Reciclaje:** Transición de un modelo de "Eliminación Directa" a un "Borrado Suave" (*Soft Delete*). Se introdujo un nuevo filtro/vista (Papelera) que aísla las tareas con el atributo oculto `borrada: true`. 
- **Controles Mutables:** Dentro de la papelera, la IA orquestó que los controles cambien dinámicamente de "Completar/Borrar" a "Restaurar/Destruir Definitivamente". Todo integrado sin dañar los contadores estadísticos de tareas activas.
