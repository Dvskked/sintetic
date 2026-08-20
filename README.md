# Panel de Equipos

Aplicación web para la gestión de jugadores y control de pagos de cancha de fútbol. Organiza dos equipos, registra jugadores y lleva un seguimiento de quiénes han pagado.

## Características

- **Gestión de jugadores** — Agregar, editar y eliminar jugadores
- **Dos equipos** — Equipo A y Equipo P con identificación visual por colores
- **Control de pagos** — Marcar jugadores como pagados o pendientes
- **Filtrado** — Filtrar por equipo, estado de pago o ver todos
- **Búsqueda** — Buscar jugadores por nombre en tiempo real
- **Estadísticas** — Panel con conteo total, por equipo y pagados
- **Exportar/Importar** — Respaldar y restaurar datos en formato JSON
- **Persistencia local** — Los datos se guardan automáticamente en tu navegador (localStorage)
- **Diseño responsivo** — Se adapta a móviles, tablets y escritorio
- **Tema oscuro** — Interfaz visualmente cómoda con paleta de azules
- **Accesibilidad** — Navegación por teclado, lectores de pantalla, contraste WCAG AA

## Tecnologías

- **HTML5** — Semántica y accesibilidad
- **CSS3** — Custom Properties, Grid, Flexbox, animaciones
- **JavaScript (ES6+)** — Vanilla JS, sin dependencias externas
- **Google Fonts** — Rajdhani + Nunito

## Estructura del proyecto

```
sintetic/
├── index.html        # Página principal
├── css/
│   └── style.css     # Estilos y diseño responsivo
├── js/
│   └── script.js     # Lógica de la aplicación
└── README.md         # Este archivo
```

## Cómo usar

1. Abre `index.html` en tu navegador
2. Escribe el nombre del jugador y selecciona un equipo
3. Haz clic en **Agregar** o presiona **Enter**
4. Usa los filtros para ver jugadores por equipo o estado de pago
5. Marca la casilla de pago cuando un jugador haya pagado
6. Usa el botón de búsqueda para encontrar jugadores rápidamente
7. Exporta tus datos como respaldo con el botón **Exportar**

## Buenas prácticas aplicadas

- **SEO** — Meta tags, Open Graph, Twitter Cards, favicon
- **Accesibilidad** — ARIA labels, focus-visible, prefers-reduced-motion
- **Responsive** — Breakpoints progresivos (480px, 768px, 1024px)
- **Seguridad** — Sanitización de entrada, prevención de XSS
- **Código limpio** — Event listeners separados, DOM creation seguro, manejo de errores

## Licencia

Proyecto de uso personal.
