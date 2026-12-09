/* =====================================================================
   NUBPY · Plantilla Esencial "Noche" — lógica
   ===================================================================== */

const pocoMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Cielo estrellado en la portada ---------- */
(function cieloEstrellado() {
  const canvas = document.getElementById('estrellas');
  const ctx = canvas.getContext('2d');
  let estrellas = [];
  let fugaz = null;           // la estrella fugaz (cuando hay una)
  let visible = true;

  function preparar() {
    const escala = window.devicePixelRatio || 1;
    canvas.width = canvas.offsetWidth * escala;
    canvas.height = canvas.offsetHeight * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);

    // Más pantalla = más estrellas (1 por cada 2,500 px² aprox.)
    const cantidad = Math.round((canvas.offsetWidth * canvas.offsetHeight) / 2500);
    estrellas = Array.from({ length: cantidad }, () => ({
      x: Math.random() * canvas.offsetWidth,
      y: Math.random() * canvas.offsetHeight,
      radio: Math.random() * 1.2 + 0.2,
      fase: Math.random() * Math.PI * 2,     // para que no parpadeen todas igual
      velocidad: Math.random() * 0.002 + 0.0006
    }));
    if (pocoMovimiento) dibujar(0);
  }

  function dibujar(tiempo) {
    ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

    for (const e of estrellas) {
      // El brillo sube y baja con una onda (seno): eso hace el parpadeo.
      const brillo = pocoMovimiento ? 0.7 : 0.45 + 0.55 * Math.sin(e.fase + tiempo * e.velocidad);
      ctx.globalAlpha = Math.max(0.1, brillo);
      ctx.fillStyle = e.radio > 1.1 ? '#f6e3a8' : '#ffffff';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radio, 0, Math.PI * 2);
      ctx.fill();
    }

    // De vez en cuando, una estrella fugaz.
    if (!pocoMovimiento) {
      if (!fugaz && Math.random() < 0.004) {
        fugaz = { x: Math.random() * canvas.offsetWidth * 0.7, y: Math.random() * canvas.offsetHeight * 0.4, vida: 0 };
      }
      if (fugaz) {
        fugaz.vida += 1;
        const largo = 80;
        const x = fugaz.x + fugaz.vida * 7;
        const y = fugaz.y + fugaz.vida * 3;
        const degradado = ctx.createLinearGradient(x, y, x - largo, y - largo * 0.43);
        degradado.addColorStop(0, 'rgba(255,255,255,0.9)');
        degradado.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = 1 - fugaz.vida / 40;
        ctx.strokeStyle = degradado;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - largo, y - largo * 0.43);
        ctx.stroke();
        if (fugaz.vida > 40) fugaz = null;
      }
    }
    ctx.globalAlpha = 1;
  }

  function animar(tiempo) {
    if (visible) dibujar(tiempo);
    requestAnimationFrame(animar);
  }

  // Si la portada no se ve, no gastamos batería dibujando.
  new IntersectionObserver(([entrada]) => { visible = entrada.isIntersecting; }).observe(canvas);

  preparar();
  window.addEventListener('resize', preparar);
  if (!pocoMovimiento) requestAnimationFrame(animar);
})();

/* ---------- 2. Raspa y descubre ---------- */
(function raspaYDescubre() {
  const caja = document.getElementById('raspa');
  const canvas = document.getElementById('raspaCapa');
  const botonDestapar = document.getElementById('botonDestapar');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let raspando = false;
  let trazos = 0;
  let ultimo = null;

  function pintarCapaDorada() {
    const escala = window.devicePixelRatio || 1;
    const ancho = canvas.offsetWidth;
    const alto = canvas.offsetHeight;
    canvas.width = ancho * escala;
    canvas.height = alto * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);

    // Fondo dorado tipo "lámina metálica"
    const oro = ctx.createLinearGradient(0, 0, ancho, alto);
    oro.addColorStop(0, '#b8913f');
    oro.addColorStop(0.35, '#f1d78c');
    oro.addColorStop(0.55, '#c9a24f');
    oro.addColorStop(0.8, '#f4e1a4');
    oro.addColorStop(1, '#a8823a');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = oro;
    ctx.fillRect(0, 0, ancho, alto);

    // Brillitos
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.5})`;
      ctx.fillRect(Math.random() * ancho, Math.random() * alto, 1.2, 1.2);
    }

    // Texto encima
    ctx.fillStyle = 'rgba(70, 50, 15, 0.75)';
    ctx.textAlign = 'center';
    ctx.font = 'italic 500 24px "Bodoni Moda", Georgia, serif';
    ctx.fillText('✦ Raspa aquí ✦', ancho / 2, alto / 2 + 8);
  }

  function posicion(evento) {
    const r = canvas.getBoundingClientRect();
    return { x: evento.clientX - r.left, y: evento.clientY - r.top };
  }

  function raspar(punto) {
    // "destination-out" = lo que dibujamos BORRA en vez de pintar.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 42;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo((ultimo || punto).x, (ultimo || punto).y);
    ctx.lineTo(punto.x, punto.y);
    ctx.stroke();
    ultimo = punto;

    // Cada 15 movimientos revisamos cuánto se ha raspado.
    if (++trazos % 15 === 0) revisar();
  }

  function porcentajeRaspado() {
    // Revisamos 1 de cada 40 píxeles (suficiente y rápido).
    const datos = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparentes = 0;
    let total = 0;
    for (let i = 3; i < datos.length; i += 4 * 40) {
      total++;
      if (datos[i] === 0) transparentes++;
    }
    return transparentes / total;
  }

  function revisar() {
    // Si ya raspó más de la mitad, entonces quitamos toda la capa.
    if (porcentajeRaspado() > 0.5) destapar();
  }

  function destapar() {
    if (caja.classList.contains('descubierta')) return;
    caja.classList.add('descubierta');
    botonDestapar.hidden = true;
  }

  canvas.addEventListener('pointerdown', (e) => {
    raspando = true;
    ultimo = null;
    canvas.setPointerCapture(e.pointerId);
    raspar(posicion(e));
  });
  canvas.addEventListener('pointermove', (e) => { if (raspando) raspar(posicion(e)); });
  canvas.addEventListener('pointerup', () => { raspando = false; revisar(); });
  canvas.addEventListener('pointercancel', () => { raspando = false; });

  botonDestapar.addEventListener('click', destapar);

  // Esperamos a que cargue la tipografía para que "Raspa aquí" se vea bonito.
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(pintarCapaDorada);
})();

/* ---------- 3. Cuenta regresiva ---------- */
const fechaEvento = new Date(document.getElementById('cuenta').dataset.fecha);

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

/* ---------- 4. Música ---------- */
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

/* ---------- 5. Agregar al calendario ---------- */
(function activarCalendario() {
  const caja = document.querySelector('.calendario');
  if (!caja) return;

  const { titulo, inicio, fin, lugar } = caja.dataset;
  // "2026-11-21T18:00:00" → "20261121T180000" (el formato que piden los calendarios)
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
