/* =====================================================================
   NUBPY · Plantillas Deluxe de la familia "Anillos" · EFECTOS PREMIUM
   En palabras: calcula cuánto has bajado y se lo pasa al CSS.
     - [data-escena]: --p de 0 a 1 mientras la escena está fija.
     - .nb-wr-aura: con mouse sigue al cursor fuera de la tarjeta; en cel
       se mueve al bajar.
     - .itinerario.linea-viva: la línea se llena y cada momento se enciende.
   ===================================================================== */
(() => {
  'use strict';
  const $$ = (s) => [...document.querySelectorAll(s)];
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  const tactil = matchMedia('(hover: none)').matches;
  const escenas = $$('[data-escena]'), auras = $$('.nb-wr-aura'), lineas = $$('.itinerario.linea-viva');
  function pintar() {
    const h = innerHeight;
    escenas.forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.bottom < -50 || r.top > h + 50) return;
      e.style.setProperty('--p', limitar(-r.top / Math.max(1, r.height - h), 0, 1).toFixed(4));
    });
    if (tactil) auras.forEach((a) => {
      if (a.parentElement.classList.contains('nb-wr-jugando')) return;
      const r = a.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      const p = limitar((h - r.top) / (h + r.height), 0, 1);
      a.style.setProperty('--ax', (20 + p * 60).toFixed(1) + '%');
      a.style.setProperty('--ay', (80 - p * 60).toFixed(1) + '%');
      a.style.setProperty('--giro', (p * 140).toFixed(1) + 'deg');
    });
    lineas.forEach((l) => {
      const r = l.getBoundingClientRect();
      if (r.bottom < -100 || r.top > h + 100) return;
      const punta = h * .62;
      l.style.setProperty('--llenado', limitar((punta - r.top) / r.height, 0, 1).toFixed(4));
      [...l.children].forEach((li) => li.classList.toggle('pasado', li.getBoundingClientRect().top + 10 < punta));
    });
  }
  let pend = false;
  const pedir = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; pintar(); }); };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); pintar();
  if (!tactil) auras.forEach((a) => {
    const sec = a.parentElement, tarjeta = sec.querySelector('.nb-wrapped');
    sec.addEventListener('pointermove', (ev) => {
      if (tarjeta && tarjeta.contains(ev.target)) { a.classList.add('quieta'); return; }
      a.classList.remove('quieta');
      const r = sec.getBoundingClientRect();
      a.style.setProperty('--ax', ((ev.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      a.style.setProperty('--ay', ((ev.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  });
})();

/* =====================================================================
   LUZ DEL WRAPPED CON EL DEDO (celular y tablet) · Pao, 17-dic (v2)
   En compu la luz sigue al mouse. En pantallas táctiles la luz sigue al
   dedo SOLA, sin botones ni instrucciones: al apoyar o deslizar el dedo por
   el Wrapped la luz va a ese punto, y el scroll sigue funcionando normal
   (los eventos son "passive", no frenan el desplazamiento).
   Mientras tocas, el movimiento automático por scroll se pausa; 1.5 s
   después de soltar, vuelve.
   ===================================================================== */
(function () {
  if (!matchMedia('(hover: none)').matches) return;            // solo táctil
  document.querySelectorAll('.nb-wr-aura').forEach((aura) => {
    const sec = aura.parentElement;
    let reloj = 0;
    const mover = (t) => {
      const r = sec.getBoundingClientRect();
      aura.classList.remove('quieta');
      sec.classList.add('nb-wr-jugando');                       // pausa el movimiento por scroll
      aura.style.setProperty('--ax', ((t.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      aura.style.setProperty('--ay', ((t.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      aura.style.setProperty('--giro', ((t.clientX + t.clientY) / 4 % 360).toFixed(1) + 'deg');
      clearTimeout(reloj);
    };
    const soltar = () => { clearTimeout(reloj); reloj = setTimeout(() => sec.classList.remove('nb-wr-jugando'), 1500); };
    sec.addEventListener('touchstart', (ev) => mover(ev.touches[0]), { passive: true });
    sec.addEventListener('touchmove', (ev) => mover(ev.touches[0]), { passive: true });
    sec.addEventListener('touchend', soltar, { passive: true });
    sec.addEventListener('touchcancel', soltar, { passive: true });
  });
})();
