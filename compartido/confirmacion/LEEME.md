# Confirmación de asistencia (RSVP) — cómo se usa

Las 3 plantillas del paquete Esencial traen el mismo formulario. Se configura en el HTML,
en la etiqueta `<form id="formConfirmacion" ...>`:

| Atributo        | Qué poner                                                                 |
|-----------------|---------------------------------------------------------------------------|
| `data-whatsapp` | Número del organizador: `52` + 10 dígitos, sin `+` ni espacios. Ej. `523312345678` |
| `data-hoja`     | URL del Apps Script (termina en `/exec`). Vacío = no se usa la hoja.     |
| `data-evento`   | Cómo se nombra el evento en el mensaje. Ej. `la boda de Mia y Luis`       |

## Tres formas de trabajar

1. **Solo WhatsApp** (`data-hoja=""`): al enviar, se abre WhatsApp con el mensaje ya escrito
   para el organizador. Cero configuración, pero el organizador cuenta a mano.
2. **Solo Google Sheets** (`data-whatsapp=""`): las respuestas caen en una hoja que el
   organizador ve en tiempo real, con una pestaña **Resumen** que suma las personas.
3. **Las dos**: se guarda en la hoja y además aparece un botón "Avisar también por WhatsApp".

## Configurar Google Sheets (5 minutos por cliente)

Las instrucciones paso a paso están arriba de `google-apps-script.gs`. En resumen:
Hoja nueva → Extensiones → Apps Script → pegar el código → ejecutar `configurarHoja`
→ Implementar como Aplicación web (acceso: Cualquier usuario) → copiar la URL `/exec`
a `data-hoja` → compartir la hoja con el organizador.

## Pases personalizados

Si el link de la invitación termina en `?invitado=Familia%20Pérez&pases=4`, la invitación:
- saluda a "Familia Pérez" y le dice cuántos lugares tiene,
- escribe su nombre en el formulario,
- no deja confirmar más de 4 personas.

Para no armar los links a mano, usa `herramientas/generador-pases.html`: pegas la lista
de invitados y te da cada link con su botón para mandarlo por WhatsApp, y un CSV para el organizador.

## Si cambias algo del formulario

`confirmacion.js` y `confirmacion.css` son iguales en las 3 plantillas. La copia "maestra"
está en esta carpeta: si la mejoras, cópiala a `js/` y `css/` de cada plantilla.
