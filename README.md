# Invitaciones web · Paquete Esencial

Prototipo de invitaciones digitales para eventos, diseñadas y programadas por mí con **HTML, CSS y JavaScript**, sin frameworks y con apoyo de herramientas de IA.

La idea es que una invitación se sienta como un detalle especial y no como una página web cualquiera: animaciones suaves, música, cuenta regresiva y una forma fácil de confirmar asistencia desde el celular.

> Este repositorio es una muestra de mi trabajo con algunos demos del paquete Esencial. Los nombres, fechas y fotos son de ejemplo.

## Demos

| Demo | Qué tiene de especial |
|---|---|
| [Boda](https://pao-parra.github.io/invitaciones_web_portafolio/demos/paquete-esencial-boda/) | Galería de fotos, música de fondo y ubicación en Google Maps. |
| [Boda con sobre](https://pao-parra.github.io/invitaciones_web_portafolio/demos/paquete-esencial-boda-sobre/) | Animación de apertura de sobre antes de mostrar la invitación. |
| [XV años](https://pao-parra.github.io/invitaciones_web_portafolio/demos/paquete-esencial-xva%C3%B1os/) | Tarjeta de "raspa y descubre" para revelar la fecha. |
| [Evento empresarial](https://pao-parra.github.io/invitaciones_web_portafolio/demos/paquete-esencial-eventoempresarial/) | Estilo formal con video y cuenta regresiva. |

Los demos están pensados primero para celular, que es donde la mayoría de los invitados los abre.

## Funcionalidades

- **Cuenta regresiva** hasta el día del evento.
- **Música de fondo** con botón para pausar.
- **Confirmación de asistencia (RSVP)** de tres formas: por WhatsApp con el mensaje ya escrito, guardando las respuestas en Google Sheets, o ambas.
- **Pases personalizados:** desde el mismo enlace la invitación saluda al invitado por su nombre y le dice cuántos lugares tiene.
- **Ubicación** con acceso directo a Google Maps.
- **Personalización rápida:** colores y tipografías en variables CSS, para adaptar cada diseño sin tocar la lógica.

## Tecnologías

HTML5 · CSS3 (variables, animaciones, diseño responsivo) · JavaScript · Google Apps Script

## Estructura

```
demos/          Invitaciones de ejemplo, listas para ver
plantillas/     Bases del paquete Esencial para crear nuevas invitaciones
compartido/     Formulario de confirmación que usan todas las plantillas
herramientas/   Catálogo de tipografías y generador de pases personalizados
```

## Lo que aprendí

- A diseñar pensando en la persona que va a usar la página, no solo en que se vea bonita.
- A separar estilos, contenido y lógica para que una plantilla se pueda reutilizar.
- A conectar una página estática con Google Sheets sin necesidad de un servidor.

## Autora

**Paola Parra** · [LinkedIn](https://www.linkedin.com/in/paola-parra-canche-ba5851324) · [GitHub](https://github.com/Pao-Parra)
