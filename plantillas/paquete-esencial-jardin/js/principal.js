/* =====================================================================
   NUBPY · Plantilla Esencial "Jardín" (XV años) — lógica
   Sin librerías externas.
   ===================================================================== */

const pocoMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Las flores de la portada están en js/flores.js */


/* ---------- 1. Cuenta regresiva ---------- */
const fechaEvento = new Date(document.querySelector('.cuenta').dataset.fecha);
function actualizarCuenta() {
  const diferencia = Math.max(0, fechaEvento - new Date());
  const valores = {
    dias: Math.floor(diferencia / 86400000),
    horas: Math.floor((diferencia / 3600000) % 24),
    minutos: Math.floor((diferencia / 60000) % 60),
    segundos: Math.floor((diferencia / 1000) % 60)
  };
  for (const id in valores) {
    document.getElementById(id).textContent = String(valores[id]).padStart(2, '0');
  }
}
actualizarCuenta();
setInterval(actualizarCuenta, 1000);

/* ---------- 2. Aparecer suave al bajar ---------- */
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((entrada) => {
    if (entrada.isIntersecting) {
      entrada.target.classList.add('visible');
      observador.unobserve(entrada.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('main .seccion').forEach((el) => {
  el.classList.add('revelar');
  observador.observe(el);
});

/* ---------- 3. Carrusel sencillo ---------- */
(function galeria() {
  const pista = document.getElementById('galeria');
  const fotos = [...pista.querySelectorAll('figure')];
  const puntos = document.getElementById('galeriaPuntos');
  let actual = 0;

  fotos.forEach((foto, i) => {
    const punto = document.createElement('button');
    punto.type = 'button';
    punto.setAttribute('aria-label', 'Ver foto ' + (i + 1));
    punto.addEventListener('click', () => irA(i));
    puntos.append(punto);
  });

  function irA(i) {
    const foto = fotos[i];
    pista.scrollTo({ left: foto.offsetLeft - (pista.clientWidth - foto.clientWidth) / 2 });
  }

  // La foto más cerca del centro es la "activa"
  function marcarActiva() {
    const centro = pista.scrollLeft + pista.clientWidth / 2;
    let masCerca = 0;
    fotos.forEach((foto, i) => {
      const distancia = Math.abs(foto.offsetLeft + foto.clientWidth / 2 - centro);
      const mejor = Math.abs(fotos[masCerca].offsetLeft + fotos[masCerca].clientWidth / 2 - centro);
      if (distancia < mejor) masCerca = i;
    });
    actual = masCerca;
    fotos.forEach((foto, i) => foto.classList.toggle('activa', i === actual));
    [...puntos.children].forEach((p, i) => p.classList.toggle('activo', i === actual));
  }
  pista.addEventListener('scroll', () => requestAnimationFrame(marcarActiva), { passive: true });
  window.addEventListener('resize', () => irA(actual));
  marcarActiva();

  // Avanza sola cada 3.5 s; si llega a la última, entonces regresa a la primera.
  let tocando = false;
  pista.addEventListener('pointerenter', () => (tocando = true));
  pista.addEventListener('pointerleave', () => (tocando = false));
  if (!pocoMovimiento) {
    setInterval(() => { if (!tocando) irA((actual + 1) % fotos.length); }, 3500);
  }
})();

/* ---------- 4. Agendar en el calendario ---------- */
(function activarCalendario() {
  const caja = document.querySelector('.calendario');
  if (!caja) return;
  const { titulo, inicio, fin, lugar } = caja.dataset;
  const formato = (texto) => texto.replace(/[-:]/g, '').slice(0, 15);

  caja.querySelector('[data-calendario="google"]').href =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    '&text=' + encodeURIComponent(titulo) +
    '&dates=' + formato(inicio) + '/' + formato(fin) +
    '&ctz=America/Mexico_City' +
    '&location=' + encodeURIComponent(lugar);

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
})();

/* ---------- 5. Botones "Copiar" (mesa de regalos) ---------- */
document.querySelectorAll('[data-copiar]').forEach((boton) => {
  const textoOriginal = boton.textContent;
  boton.addEventListener('click', async () => {
    const texto = boton.dataset.copiar;
    try {
      await navigator.clipboard.writeText(texto);
    } catch (e) {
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

/* ---------- 6. Música ---------- */
const audioFondo = document.getElementById('audioFondo');
const botonMusica = document.getElementById('botonMusica');
botonMusica.addEventListener('click', () => {
  if (audioFondo.paused) {
    audioFondo.play().catch(() => {});
    botonMusica.textContent = '❚❚';
    botonMusica.setAttribute('aria-label', 'Pausar música');
  } else {
    audioFondo.pause();
    botonMusica.textContent = '♪';
    botonMusica.setAttribute('aria-label', 'Reproducir música');
  }
});
