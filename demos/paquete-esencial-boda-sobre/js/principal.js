/* =====================================================================
   NUBPY · Plantilla Esencial "Sobre" — lógica
   ===================================================================== */

/* ---------- 1. Abrir el sobre ---------- */
const intro = document.getElementById('intro');
const botonAbrir = document.getElementById('botonAbrir');
const audioFondo = document.getElementById('audioFondo');
const botonMusica = document.getElementById('botonMusica');

document.body.classList.add('bloqueado');

botonAbrir.addEventListener('click', () => {
  // Le ponemos la clase .abierto y el CSS hace toda la animación.
  intro.classList.add('abierto');

  // La música SOLO puede empezar después de un toque del usuario:
  // por eso el sobre es el momento perfecto para darle play.
  reproducirMusica();

  // Cuando termina la animación (2.6 s), quitamos el sobre y dejamos hacer scroll.
  const espera = matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 2600;
  setTimeout(() => {
    intro.hidden = true;
    document.body.classList.remove('bloqueado');
    document.querySelector('.nombres').focus({ preventScroll: true });
  }, espera);
});

/* ---------- 2. Música ---------- */
function reproducirMusica() {
  audioFondo.play()
    .then(() => {
      botonMusica.hidden = false;   // si hay canción, aparece el botón para pausarla
    })
    .catch(() => {
      // Si no hay canción en assets/audio, entonces no mostramos el botón.
    });
}

botonMusica.addEventListener('click', () => {
  if (audioFondo.paused) {
    audioFondo.play();
    botonMusica.textContent = '❚❚';
    botonMusica.setAttribute('aria-label', 'Pausar música');
  } else {
    audioFondo.pause();
    botonMusica.textContent = '♪';
    botonMusica.setAttribute('aria-label', 'Reproducir música');
  }
});

/* ---------- 3. Cuenta regresiva en palabras ---------- */
const cuenta = document.getElementById('cuenta');
const fechaEvento = new Date(cuenta.dataset.fecha);

function actualizarCuenta() {
  const diferencia = fechaEvento - new Date();

  // Si ya pasó la fecha, entonces cambiamos el texto.
  if (diferencia <= 0) {
    cuenta.textContent = '¡Llegó el gran día!';
    return;
  }

  const minutosTotales = Math.floor(diferencia / 60000);
  document.getElementById('cuentaDias').textContent = Math.floor(minutosTotales / 1440);
  document.getElementById('cuentaHoras').textContent = Math.floor((minutosTotales % 1440) / 60);
  document.getElementById('cuentaMinutos').textContent = minutosTotales % 60;
}
actualizarCuenta();
setInterval(actualizarCuenta, 30000); // cada 30 s es suficiente: no mostramos segundos

/* ---------- 4. Fotos: tocar la de enfrente la manda al fondo ---------- */
const fotos = document.getElementById('fotos');
fotos.addEventListener('click', (evento) => {
  const foto = evento.target.closest('.foto');
  // Solo se mueve la de hasta arriba (la última en el HTML).
  if (!foto || foto !== fotos.lastElementChild || foto.classList.contains('saliendo')) return;

  foto.classList.add('saliendo');
  setTimeout(() => {
    foto.classList.remove('saliendo');
    fotos.prepend(foto);           // la pasamos al principio = queda hasta atrás
    fotos.lastElementChild.focus({ preventScroll: true });
  }, 450);
});

/* ---------- 5. Agregar al calendario ---------- */
activarCalendario();

function activarCalendario() {
  const caja = document.querySelector('.calendario');
  if (!caja) return;

  const { titulo, inicio, fin, lugar } = caja.dataset;
  // "2026-11-15T17:00:00" → "20261115T170000" (el formato que piden los calendarios)
  const formato = (texto) => texto.replace(/[-:]/g, '').slice(0, 15);

  const google = caja.querySelector('[data-calendario="google"]');
  google.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    '&text=' + encodeURIComponent(titulo) +
    '&dates=' + formato(inicio) + '/' + formato(fin) +
    '&ctz=America/Mexico_City' +
    '&location=' + encodeURIComponent(lugar);

  // iPhone y Outlook usan un archivo .ics: lo creamos y se descarga.
  caja.querySelector('[data-calendario="ics"]').addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nubpy//Invitaciones//ES',
      'BEGIN:VEVENT',
      'UID:' + Date.now() + '@nubpy',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
      'DTSTART;TZID=America/Mexico_City:' + formato(inicio),
      'DTEND;TZID=America/Mexico_City:' + formato(fin),
      'SUMMARY:' + titulo,
      'LOCATION:' + lugar.replace(/,/g, '\\,'),
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');

    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    enlace.download = 'evento.ics';
    enlace.click();
  });
}

/* ---------- Botones "Copiar" (mesa de regalos) ----------
   Cualquier botón con data-copiar="..." copia ese texto al tocarlo. */
document.querySelectorAll('[data-copiar]').forEach((boton) => {
  const textoOriginal = boton.textContent;
  boton.addEventListener('click', async () => {
    const texto = boton.dataset.copiar;
    try {
      // La forma moderna (funciona cuando la invitación ya está publicada en internet)
      await navigator.clipboard.writeText(texto);
    } catch (e) {
      // Si el navegador no deja, entonces usamos la forma antigua
      const campo = document.createElement('textarea');
      campo.value = texto;
      document.body.append(campo);
      campo.select();
      document.execCommand('copy');
      campo.remove();
    }
    boton.textContent = '¡Copiado!';
    setTimeout(() => (boton.textContent = textoOriginal), 1800);
  });
});

/* ---------- Sello con foto ----------
   Si en css/estilos.css pusiste una foto en --sello-foto, se usa esa
   en lugar del sello dibujado. Si dice none, se queda el dibujado. */
(function usarFotoDeSello() {
  const sello = document.querySelector('.sello');
  const foto = getComputedStyle(document.documentElement).getPropertyValue('--sello-foto').trim();
  if (sello && foto && foto !== 'none') sello.classList.add('sello-foto');
})();
