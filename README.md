# Invitaciones web

Prototipo de invitaciones digitales para eventos hechas con **HTML, CSS y JavaScript**. Es un proyecto con el que he estado experimentando: yo pongo la idea, el diseño y las pruebas, y uso herramientas de IA para programarlas, revisando y ajustando el resultado.

La idea es que una invitación se sienta como un detalle especial y no como una página web cualquiera: animaciones suaves, música, cuenta regresiva y una forma fácil de confirmar asistencia desde el celular.

> Este repositorio es una muestra de mi trabajo con algunos demos de los paquetes Esencial y Deluxe. Los nombres, fechas y fotos son de ejemplo.

## Demos

### Paquete Deluxe

| Demo | Qué tiene de especial |
|---|---|
| [Boda Anillos de Oro](https://pao-parra.github.io/invitaciones_web_portafolio/demos/paquete-deluxe-boda-anillos/) | Anillos dibujados con código que se entrelazan al abrir, fondo con efecto parallax y resumen musical estilo "Wrapped". |
| [XV Brillo Rosa](https://pao-parra.github.io/invitaciones_web_portafolio/demos/paquete-deluxe-xv-brillo/) | Monograma "XV" en oro rosa que se arma al abrir, escena tipo iPhone al bajar y línea del tiempo de la fiesta. |

Además: itinerario, galería deslizable, código de vestimenta, sugerencias de canciones y confirmación con pase QR.

### Paquete Esencial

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
- **Pase con código QR** (Deluxe): al confirmar, el invitado puede elegir avisar por WhatsApp o desbloquear un pase con QR para la entrada.
- **Resumen musical estilo "Wrapped"** (Deluxe) y sugerencias de canciones de los invitados.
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

- A usar la IA como herramienta de trabajo: darle instrucciones claras, revisar lo que genera y corregirlo hasta que funcione como lo diseñé.
- A diseñar pensando en la persona que va a usar la página, no solo en que se vea bonita.
- A separar estilos, contenido y lógica para que una plantilla se pueda reutilizar.
- A conectar una página estática con Google Sheets sin necesidad de un servidor.

## Sobre Nubpy

Al final de cada invitación aparece "Hecha con Nubpy". **Nubpy es mi marca propia**: el nombre con el que planeo ofrecer invitaciones web como freelance, para que el producto tenga su propia identidad. Nubpy no es una empresa aparte: detrás de la marca estoy yo.

## Autora

**Paola Parra** · [LinkedIn](https://www.linkedin.com/in/paola-parra-canche-ba5851324) · [GitHub](https://github.com/Pao-Parra)
