// lógica paquete esencial
gsap.registerPlugin(ScrollTrigger);

/* ---------- Animación única: aparecer al hacer scroll ---------- */
gsap.utils.toArray('.revelar').forEach((elemento) => {
  gsap.from(elemento, {
    opacity: 0,
    y: 40,
    duration: 1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: elemento,
      start: 'top 85%',
      once: true
    }
  });
});


/* ---------- Carrusel ---------- */
new Swiper('.carrusel', {
  slidesPerView: 'auto',   // el ancho de cada foto lo decide el CSS
  spaceBetween: 20,        // espacio entre fotos (en px)
  rewind: true,            // al llegar a la última, regresa a la primera
  grabCursor: true,
  speed: 700,              // qué tan rápido se desliza (en milisegundos)
  autoplay: { delay: 3500, disableOnInteraction: false },
  pagination: { el: '.swiper-pagination', clickable: true },
  on: {
    init: dejarLlegarALaUltima,
    resize: dejarLlegarALaUltima
  }
});

// Swiper se detiene cuando la última foto ya se ve en pantalla, aunque no esté al frente.
// Por eso agregamos espacio vacío al final: así TODAS las fotos pueden pasar al frente.
function dejarLlegarALaUltima(carrusel) {
  const foto = carrusel.slides[0];
  if (!foto) return;
  const espacioFinal = Math.max(0, carrusel.width - foto.offsetWidth);
  // Si el espacio cambió (por ejemplo, giraron el celular), entonces lo actualizamos.
  if (carrusel.params.slidesOffsetAfter !== espacioFinal) {
    carrusel.params.slidesOffsetAfter = espacioFinal;
    carrusel.update();
  }
}

/* ---------- Cuenta regresiva ---------- */
// La fecha se lee del HTML (data-fecha), así solo se cambia en un lugar.
const fechaEvento = new Date(document.querySelector('.cuenta-regresiva').dataset.fecha);

function actualizarCuentaRegresiva() {
  const diferencia = fechaEvento - new Date();

  if (diferencia <= 0) {
    ['dias', 'horas', 'minutos', 'segundos'].forEach((id) => {
      document.getElementById(id).textContent = '00';
    });
    return;
  }

  const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
  const horas = Math.floor((diferencia / (1000 * 60 * 60)) % 24);
  const minutos = Math.floor((diferencia / (1000 * 60)) % 60);
  const segundos = Math.floor((diferencia / 1000) % 60);

  document.getElementById('dias').textContent = String(dias).padStart(2, '0');
  document.getElementById('horas').textContent = String(horas).padStart(2, '0');
  document.getElementById('minutos').textContent = String(minutos).padStart(2, '0');
  document.getElementById('segundos').textContent = String(segundos).padStart(2, '0');
}

actualizarCuentaRegresiva();
setInterval(actualizarCuentaRegresiva, 1000);

/* ---------- Música ---------- */
const audioFondo = document.getElementById('audioFondo');
const botonMusica = document.getElementById('botonMusica');

botonMusica.addEventListener('click', () => {
  if (audioFondo.paused) {
    audioFondo.play();
    botonMusica.textContent = '❚❚';
  } else {
    audioFondo.pause();
    botonMusica.textContent = '♪';
  }
});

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

/* ---------- Agendar en el calendario ----------
   Lee los data-* de la caja .calendario y arma los links */
(function activarCalendario() {
  const caja = document.querySelector('.calendario');
  if (!caja) return;

  const { titulo, inicio, fin, lugar } = caja.dataset;
  // "2026-11-15T17:00:00" → "20261115T170000" (el formato que piden los calendarios)
  const formato = (texto) => texto.replace(/[-:]/g, '').slice(0, 15);

  // Google Calendar: es un link que abre el evento ya lleno
  caja.querySelector('[data-calendario="google"]').href =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    '&text=' + encodeURIComponent(titulo) +
    '&dates=' + formato(inicio) + '/' + formato(fin) +
    '&ctz=America/Mexico_City' +
    '&location=' + encodeURIComponent(lugar);

  // iPhone y Outlook: creamos un archivo .ics y se descarga
  const botonIcs = caja.querySelector('[data-calendario="ics"]');
  if (botonIcs) botonIcs.addEventListener('click', () => {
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
})();
