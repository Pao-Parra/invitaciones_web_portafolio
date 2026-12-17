/* =====================================================================
   NUBPY · Plantilla Deluxe "XV Brillo Rosa" · RESUMEN MUSICAL estilo "Wrapped"
   En palabras: cuando la tarjeta se ve en pantalla, las historias pasan
   solas cada 5 segundos. Tocar a la derecha avanza, a la izquierda
   regresa; mantener el dedo pausa. El botón ▶ pone la MISMA música de la
   invitación (#audioFondo) y se sincroniza con el botón flotante.
   Copia independiente del motor Nubpy (plantillas/_motor/nubpy-motor.js).
   ===================================================================== */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const audio = $('#audioFondo');
  // Usa el mismo botón de música de la invitación para que todo quede en sincronía
  const ponerMusica = (si) => { if (si === audio.paused) $('#botonMusica').click(); };
  $$('[data-wrapped]').forEach((w) => {
    const slides = $$('.nb-wr-slide', w), barras = $$('.nb-wr-barras i', w);
    const DURA = 5000;
    let actual = 0, reloj = null, visible = false;
    w.style.setProperty('--wr-dura', DURA + 'ms');
    function contar(slide) {
      $$('[data-contar]', slide).forEach((b) => {
        const fin = parseInt(b.dataset.contar, 10), t0 = performance.now(), dura = reducido ? 0 : 1400;
        (function paso(ahora) {
          const t = dura ? limitar((ahora - t0) / dura, 0, 1) : 1;
          b.textContent = Math.round(fin * (1 - Math.pow(1 - t, 3))).toLocaleString('es-MX');
          if (t < 1) requestAnimationFrame(paso);
        })(t0);
      });
    }
    function ir(i) {
      actual = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('activo', k === actual));
      barras.forEach((b, k) => { b.classList.toggle('hecha', k < actual); b.classList.remove('corre'); });
      void w.offsetWidth; // reinicia la animación de la barrita
      if (barras[actual]) barras[actual].classList.add('corre');
      w.dataset.actual = actual;
      contar(slides[actual]);
      programar();
    }
    function programar() {
      clearTimeout(reloj);
      if (visible && !w.classList.contains('pausa')) reloj = setTimeout(() => ir(actual + 1), DURA);
    }
    $('.nb-wr-toque.sig', w).addEventListener('click', () => ir(actual + 1));
    $('.nb-wr-toque.ant', w).addEventListener('click', () => ir(actual - 1));
    // Mantener presionado = pausa (como en las historias)
    w.addEventListener('pointerdown', (e) => { if (!e.target.closest('.nb-wr-play, .nb-wr-boton')) { w.classList.add('pausa'); clearTimeout(reloj); } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => w.addEventListener(ev, () => { if (w.classList.contains('pausa')) { w.classList.remove('pausa'); programar(); } }));
    // Solo corre cuando se ve
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) ir(actual); else clearTimeout(reloj); }, { threshold: .5 }).observe(w);
    }
    // Botón de play conectado con la música de la invitación
    const play = $('.nb-wr-play', w), avance = $('.nb-wr-avance', w);
    if (play && audio) {
      play.addEventListener('click', () => ponerMusica(audio.paused));
      const marcar = () => w.classList.toggle('sonando', !audio.paused);
      audio.addEventListener('play', marcar); audio.addEventListener('pause', marcar); marcar();
      audio.addEventListener('timeupdate', () => { if (audio.duration) avance.style.setProperty('--avance', (audio.currentTime / audio.duration * 100).toFixed(1) + '%'); });
    } else if (play) play.hidden = true;
  });

})();
