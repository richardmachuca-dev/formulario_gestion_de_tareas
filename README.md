# EVA2 Formulario para gestión de tareas

## Uso de IA en el desarrollo
Este proyecto fue desarrollado con asistencia de Antigravity (Google DeepMind) como herramienta de IA para:

- Arquitectura de la lógica de negocio en Vanilla JavaScript.
- Implementación de algoritmos de ordenamiento inteligente y gestión de tiempo.
- Diseño de interfaz gráfica con temática "Dark Neon" (Glassmorphism).
- Resolución de errores, debugging y refactorización de código.
- Implementación de buenas prácticas de seguridad (prevención XSS).

## Tecnologías
- HTML5
- CSS3 (Variables nativas, Flexbox, Glassmorphism)
- Vanilla JavaScript (Manipulación del DOM, localStorage)

## Descripción
Una aplicación web avanzada de gestión de tareas que permite a los usuarios organizar, priorizar y auditar sus actividades diarias. Destaca por su diseño moderno, oscuro y llamativo, enfocado en una experiencia de usuario (UX) fluida sin recargar la página.

## Funcionalidades Principales
- **Ordenamiento Inteligente:** Las tareas se organizan automáticamente dando prioridad a las incompletas, luego por urgencia (fecha/hora de vencimiento) y finalmente por su nivel de prioridad (Alta, Media, Baja).
- **Auditoría de Tiempos:** Al completar una tarea, el sistema solicita fecha y hora de finalización para calcular e indicar visualmente si fue entregada a tiempo o con retraso.
- **Papelera de Reciclaje:** Sistema de *soft-delete* que traslada las tareas eliminadas a una papelera de reciclaje, permitiendo su posterior restauración o destrucción definitiva.
- **Gestión Avanzada de Fechas:** Validación en tiempo real para evitar la creación de tareas en el pasado. Soporte para tareas "Todo el día".
- **Persistencia de Datos:** Todos los datos y estados se guardan de forma local en el navegador mediante `localStorage`.

## Accesibilidad y buenas prácticas
- **Seguridad (Prevención XSS):** Sanitización estricta de entradas y uso de `textContent` en lugar de `innerHTML` para renderizar datos provenientes del usuario.
- **Interfaz Intuitiva:** Sistema de confirmaciones *inline* (en la misma tarjeta) para acciones importantes (Borrar, Deshacer, Destruir), evitando el uso de molestos *pop-ups* bloqueantes del navegador.
- **Jerarquía Visual:** Uso de variables CSS para consistencia visual y *feedback* de estado mediante una paleta de colores semántica e iconografía basada en texto.
- **Tipografía y Rendimiento:** Uso de tipografía nativa del sistema (`Segoe UI`, `system-ui`) para garantizar la máxima legibilidad, accesibilidad y velocidad de carga.

## Demo
https://richardmachuca-dev.github.io/formulario_gestion_de_tareas/

## Autor
Richard Machuca A.
Curso Programación Front End con IA — INACAP 2026

