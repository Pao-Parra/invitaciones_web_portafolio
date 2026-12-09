/* =====================================================================
   NUBPY · Plantilla Esencial "Clásica" — PORTADA: los nombres se escriben solos
   No necesitas tocar este archivo: los nombres se cambian en el <h1> del index.html.

   Cómo funciona, en palabras:
   1. Lee los nombres que escribiste en el <h1>.
   2. Los vuelve a dibujar como un dibujo SVG, letra por letra.
   3. Cada letra empieza "sin tinta" y el CSS la va trazando con una línea dorada,
      una después de otra, como si alguien la escribiera con pluma.
   4. Al final se rellenan, se dibuja el marco y aparecen "Nos casamos" y la fecha.
   ===================================================================== */
(function escribirNombres() {
  const titulo = document.querySelector('.portada-nombres');
  if (!titulo) return;

  const nombres = titulo.textContent.trim();
  const NS = 'http://www.w3.org/2000/svg';

  // El dibujo: un SVG con un <text>, y cada letra en su propio <tspan>
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'firma');
  svg.setAttribute('aria-hidden', 'true');      // los lectores de pantalla leen el texto normal
  const texto = document.createElementNS(NS, 'text');
  texto.setAttribute('x', 0);
  texto.setAttribute('y', 0);

  [...nombres].forEach((letra, i) => {
    const tspan = document.createElementNS(NS, 'tspan');
    tspan.textContent = letra;
    tspan.style.setProperty('--i', i);          // su turno: 0, 1, 2, 3...
    if (letra === '&') tspan.setAttribute('class', 'firma-y');
    texto.append(tspan);
  });
  svg.append(texto);

  // El texto original se queda (invisible) para Google y para lectores de pantalla
  titulo.innerHTML = '<span class="solo-lectores"></span>';
  titulo.firstChild.textContent = nombres;
  titulo.append(svg);

  // Ajusta el tamaño del dibujo al largo de los nombres (así caben nombres cortos o largos)
  function medir() {
    const caja = texto.getBBox();
    const margen = 24;
    svg.setAttribute('viewBox', `${caja.x - margen} ${caja.y - margen} ${caja.width + margen * 2} ${caja.height + margen * 2}`);
  }

  // Esperamos a que cargue la tipografía (si no, mediría otra letra)
  function empezar() {
    if (document.body.classList.contains('escribir')) return;
    medir();
    document.body.style.setProperty('--letras', nombres.length);
    requestAnimationFrame(() => document.body.classList.add('escribir'));
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(empezar);
    setTimeout(empezar, 2500);                  // por si la tipografía tarda mucho
  } else {
    empezar();
  }
})();
