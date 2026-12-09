/* =====================================================================
   NUBPY · Paquete DELUXE · Plantilla "Clásica" — lógica
   Sin librerías externas: todo es JavaScript normal.
   ===================================================================== */

const pocoMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Animación de la portada (los anillos) ----------
   En palabras:
   - Al abrir, se ven los nombres al centro sobre la foto.
   - Después de 1.8 segundos, le ponemos la clase "animada" al <body>
     y el CSS hace todo: el texto del centro se va, la foto se oscurece,
     los anillos suben girando y el texto final aparece a la izquierda.
   - Cuando los anillos llegan (2.4 s después), les ponemos "anillos-listos"
     para que se queden flotando suavecito. */
const ESPERA_ANTES_DE_ANIMAR = 1800;   // ← en milisegundos (1800 = 1.8 s)

function animarPortada() {
  if (document.body.classList.contains('animada')) return;
  document.body.classList.add('animada');
  setTimeout(() => document.body.classList.add('anillos-listos'), 2400);
}

if (pocoMovimiento) {
  // Si la persona pidió menos movimiento, entonces mostramos el final de una vez.
  animarPortada();
} else {
  setTimeout(animarPortada, ESPERA_ANTES_DE_ANIMAR);
  // Si tocan la pantalla o bajan antes de tiempo, entonces la animación empieza ya.
  ['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach((evento) =>
    window.addEventListener(evento, animarPortada, { once: true, passive: true })
  );
}

/* ---------- 2. El fondo se mueve al bajar ----------
   Mientras más bajas, la foto sube un poquito y se acerca.
   Eso da la sensación de profundidad (efecto "parallax"). */
const fotoFondo = document.querySelector('.fondo-fijo img');
let pendiente = false;

function moverFondo() {
  const recorrido = document.documentElement.scrollHeight - innerHeight;
  const avance = recorrido > 0 ? scrollY / recorrido : 0;       // de 0 (arriba) a 1 (abajo)
  const subir = avance * 8;                                      // ← cuánto sube (en %)
  const acercar = 1.08 + avance * 0.12;                          // ← cuánto se acerca
  fotoFondo.style.transform = `translateY(-${subir}%) scale(${acercar})`;
  pendiente = false;
}

if (!pocoMovimiento && fotoFondo) {
  window.addEventListener('scroll', () => {
    // requestAnimationFrame = "muévelo en el siguiente cuadro", así no se traba
    if (!pendiente) { pendiente = true; requestAnimationFrame(moverFondo); }
  }, { passive: true });
  moverFondo();
}

/* ---------- 3. Aparecer suave al bajar ----------
   Cuando un elemento con class="revelar" entra a la pantalla,
   entonces le ponemos "visible" y el CSS lo hace aparecer. */
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((entrada) => {
    if (entrada.isIntersecting) {
      entrada.target.classList.add('visible');
      observador.unobserve(entrada.target);   // solo una vez
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.revelar').forEach((el) => observador.observe(el));

/* ---------- 4. Cuenta regresiva ---------- */
const cajaCuenta = document.querySelector('.cuenta');
const fechaEvento = new Date(cajaCuenta.dataset.fecha);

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

/* ---------- 5. Galería que se desliza sola ---------- */
(function galeria() {
  const pista = document.getElementById('galeria');
  const fotos = [...pista.querySelectorAll('figure')];
  const puntos = document.getElementById('galeriaPuntos');
  let actual = 0;

  // Un puntito por foto
  fotos.forEach((foto, i) => {
    const punto = document.createElement('button');
    punto.type = 'button';
    punto.setAttribute('aria-label', 'Ver foto ' + (i + 1));
    punto.addEventListener('click', () => irA(i));
    puntos.append(punto);
  });

  function irA(i) {
    const foto = fotos[i];
    // Centramos la foto dentro de la galería
    pista.scrollTo({ left: foto.offsetLeft - (pista.clientWidth - foto.clientWidth) / 2 });
  }

  // ¿Cuál foto está más al centro? Esa es la "activa".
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
  // Si la persona la está tocando, entonces no avanza.
  let tocando = false;
  pista.addEventListener('pointerenter', () => (tocando = true));
  pista.addEventListener('pointerleave', () => (tocando = false));
  if (!pocoMovimiento) {
    setInterval(() => { if (!tocando) irA((actual + 1) % fotos.length); }, 3500);   // ← cada cuánto
  }
})();

/* ---------- 6. Agendar en el calendario ---------- */
(function activarCalendario() {
  const caja = document.querySelector('.calendario');
  if (!caja) return;
  const { titulo, inicio, fin, lugar } = caja.dataset;
  // "2026-11-15T17:00:00" → "20261115T170000" (el formato que piden los calendarios)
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

/* ---------- 7. Botones "Copiar" (mesa de regalos) ---------- */
document.querySelectorAll('[data-copiar]').forEach((boton) => {
  const textoOriginal = boton.textContent;
  boton.addEventListener('click', async () => {
    const texto = boton.dataset.copiar;
    try {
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

/* ---------- 8. Música ---------- */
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
