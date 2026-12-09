/* =====================================================================
   NUBPY · Plantilla "Jardín" — LAS FLORES DE LA PORTADA (estilo acuarela)

   ✏️ LO ÚNICO QUE NORMALMENTE VAS A EDITAR ES ESTA TABLA.
   Cada renglón es una flor o un botón (flor cerrada):

     tipo        → 'flor' (abierta) o 'boton' (cerrada)
     x           → dónde termina la flor, de izquierda a derecha (0 a 1000)
     alto        → qué tan alto llega el tallo (0 a 500)
     inclinacion → cuánto se inclina el tallo: positivo = la raíz se va a la derecha,
                   negativo = a la izquierda, 0 = derechito
     color       → 'rosa', 'amarillo', 'durazno', 'lila' o 'azul'
                   (los tonos exactos se cambian en css/estilos.css, en :root)
     tamano      → 1 = normal, 1.3 = más grande, 0.8 = más chica
     espera      → segundos antes de empezar a crecer (para que no salgan todas juntas)

   El dibujo mide 1000 de ancho y 520 de alto. En el CELULAR solo se ve
   la parte del centro (más o menos de x = 300 a x = 700), así que las flores
   más bonitas ponlas ahí.
   ===================================================================== */
const FLORES = [
  // ---- Ramo del centro (se ve en celular y en computadora) ----
  { tipo: 'flor',  x: 430, alto: 330, inclinacion: 60,   color: 'rosa',     tamano: 1.3,  espera: 0.2 },
  { tipo: 'flor',  x: 565, alto: 290, inclinacion: -45,  color: 'amarillo', tamano: 1.25, espera: 0.45 },
  { tipo: 'flor',  x: 470, alto: 205, inclinacion: 25,   color: 'durazno',  tamano: 1.1,  espera: 0.7 },
  { tipo: 'flor',  x: 612, alto: 345, inclinacion: -100, color: 'lila',     tamano: 1.0,  espera: 0.9 },
  { tipo: 'boton', x: 350, alto: 215, inclinacion: 130,  color: 'rosa',     tamano: 1.0,  espera: 0.55 },
  { tipo: 'boton', x: 625, alto: 235, inclinacion: -100, color: 'rosa',     tamano: 0.9,  espera: 1.0 },
  { tipo: 'boton', x: 520, alto: 140, inclinacion: -15,  color: 'lila',     tamano: 0.8,  espera: 1.1 },

  // ---- Ramito izquierdo (solo se ve en computadora) ----
  { tipo: 'flor',  x: 150, alto: 250, inclinacion: 35,   color: 'azul',     tamano: 1.0,  espera: 0.35 },
  { tipo: 'flor',  x: 85,  alto: 165, inclinacion: 25,   color: 'amarillo', tamano: 0.85, espera: 0.75 },
  { tipo: 'boton', x: 215, alto: 185, inclinacion: -20,  color: 'durazno',  tamano: 0.9,  espera: 0.95 },

  // ---- Ramito derecho (solo se ve en computadora) ----
  { tipo: 'flor',  x: 860, alto: 265, inclinacion: -35,  color: 'rosa',     tamano: 1.05, espera: 0.3 },
  { tipo: 'flor',  x: 935, alto: 175, inclinacion: -15,  color: 'lila',     tamano: 0.85, espera: 0.65 },
  { tipo: 'boton', x: 795, alto: 195, inclinacion: 25,   color: 'amarillo', tamano: 0.9,  espera: 0.85 }
];


/* =====================================================================
   DE AQUÍ PARA ABAJO ES EL CÓDIGO QUE DIBUJA. No necesitas tocarlo.
   ===================================================================== */
(function dibujarJardin() {
  const svg = document.getElementById('jardin');
  const NS = 'http://www.w3.org/2000/svg';
  const SUELO = 520;
  const COLORES = ['rosa', 'amarillo', 'durazno', 'lila', 'azul'];

  // Ayudante: crea un elemento del dibujo con sus atributos
  function crear(etiqueta, atributos = {}) {
    const el = document.createElementNS(NS, etiqueta);
    for (const nombre in atributos) el.setAttribute(nombre, atributos[nombre]);
    return el;
  }

  // Un punto sobre la curva del tallo (t = 0 abajo, t = 1 arriba)
  function puntoEnCurva(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
    };
  }

  /* ---------- Pinturas de acuarela (una por color) ----------
     Cada pétalo es más clarito en el centro y más intenso en la orilla. */
  const defs = crear('defs');
  COLORES.forEach((color) => {
    const degradado = crear('radialGradient', {
      id: 'petalo-' + color, gradientUnits: 'userSpaceOnUse', cx: 0, cy: 0, r: 52
    });
    [['0', 'var(--centro-petalo)', 1], ['0.35', `var(--flor-${color})`, 0.85], ['1', `var(--flor-${color}-orilla)`, 0.95]]
      .forEach(([offset, tono, opacidad]) => {
        const parada = crear('stop', { offset });
        parada.style.stopColor = tono;
        parada.style.stopOpacity = opacidad;
        degradado.append(parada);
      });
    defs.append(degradado);
  });
  // Filtro que "despeina" un poquito las orillas, como pincel de acuarela
  const filtro = crear('filter', { id: 'acuarela', x: '-20%', y: '-20%', width: '140%', height: '140%' });
  filtro.append(crear('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.035', numOctaves: '2', seed: '7' }));
  filtro.append(crear('feDisplacementMap', { in: 'SourceGraphic', scale: '4' }));
  defs.append(filtro);
  svg.append(defs);

  /* ---------- Formas ---------- */
  // Pétalo: ancho, redondo y con una muesca suave arriba (como flor silvestre)
  const PETALO = 'M0 0 C-17 -9 -25 -33 -14 -46 C-8 -52 -3 -49 0 -45 C3 -49 8 -52 14 -46 C25 -33 17 -9 0 0 Z';
  const VENA = 'M0 -4 Q1 -24 0 -40';
  const HOJA = 'M0 0 Q7 -18 2 -52 Q-6 -20 0 0 Z';          // hoja delgada y larga
  const BOTON = 'M0 0 C-7 -6 -8 -16 0 -26 C8 -16 7 -6 0 0 Z';  // flor cerrada
  const SEPALO = 'M0 0 Q-6 -6 -4 -16 Q-1 -8 0 0 Z';

  FLORES.forEach((flor, i) => {
    const { tipo, x, alto, inclinacion, color, tamano, espera } = flor;
    const p0 = { x: x + inclinacion, y: SUELO };
    const p1 = { x: x + inclinacion, y: SUELO - alto * 0.45 };
    const p2 = { x: x + inclinacion * 0.15, y: SUELO - alto * 0.7 };
    const p3 = { x, y: SUELO - alto };

    const grupo = crear('g', { class: 'flor' });
    grupo.style.setProperty('--espera', espera + 's');
    grupo.style.setProperty('--meceo', (3.6 + (i % 4) * 0.7) + 's');

    const mecer = crear('g', { class: 'mecer' });
    mecer.style.transformOrigin = `${p0.x}px ${p0.y}px`;   // se mece desde la raíz

    // TALLO
    mecer.append(crear('path', {
      class: 'tallo',
      d: `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`,
      pathLength: 1
    }));

    // HOJAS: una o dos, alternando lados
    const hojas = tipo === 'flor' ? [[0.3, 1], [0.52, -1]] : [[0.4, i % 2 ? 1 : -1]];
    hojas.forEach(([t, lado], h) => {
      const punto = puntoEnCurva(p0, p1, p2, p3, t);
      const g = crear('g', { transform: `translate(${punto.x} ${punto.y}) rotate(${lado * 32})` });
      const hoja = crear('path', { class: 'hoja', d: HOJA });
      hoja.style.setProperty('--h', h);
      g.append(hoja);
      mecer.append(g);
    });

    // CABEZA (flor abierta o botón), inclinada un poquito hacia donde va el tallo
    const giro = -inclinacion * 0.12;
    const cabeza = crear('g', { transform: `translate(${p3.x} ${p3.y}) rotate(${giro}) scale(${tamano})` });

    if (tipo === 'flor') {
      const abrir = crear('g', { class: 'abrir', filter: 'url(#acuarela)' });
      for (let p = 0; p < 5; p++) {
        // cada pétalo un poquito diferente para que se vea natural
        const variacion = [1, 0.92, 1.05, 0.96, 1.02][p];
        const angulo = p * 72 + [0, 6, -4, 3, -5][p];
        const g = crear('g', { transform: `rotate(${angulo}) scale(${variacion})` });
        const petalo = crear('g', { class: 'petalo' });
        petalo.style.setProperty('--p', p);
        petalo.append(crear('path', { d: PETALO, fill: `url(#petalo-${color})` }));
        petalo.append(crear('path', { class: 'vena', d: VENA }));
        g.append(petalo);
        abrir.append(g);
      }
      cabeza.append(abrir);

      // Centro con estambres
      const centro = crear('g', { class: 'centro' });
      for (let e = 0; e < 9; e++) {
        const a = (e * 40) * Math.PI / 180;
        const largo = 9 + (e % 3) * 2;
        const fx = Math.cos(a) * largo, fy = Math.sin(a) * largo;
        centro.append(crear('line', { class: 'estambre', x1: 0, y1: 0, x2: fx.toFixed(1), y2: fy.toFixed(1) }));
        centro.append(crear('circle', { class: 'polen', cx: fx.toFixed(1), cy: fy.toFixed(1), r: 1.6 }));
      }
      centro.append(crear('circle', { class: 'corazon', r: 4.5 }));
      cabeza.append(centro);
    } else {
      // Botón: flor cerrada con dos hojitas verdes abajo
      const boton = crear('g', { class: 'boton-flor' });
      boton.append(crear('path', { class: 'boton-petalo', d: BOTON, fill: `url(#petalo-${color})` }));
      boton.append(crear('path', { class: 'sepalo', d: SEPALO }));
      boton.append(crear('path', { class: 'sepalo', d: SEPALO, transform: 'scale(-1 1)' }));
      cabeza.append(boton);
    }

    mecer.append(cabeza);
    grupo.append(mecer);
    svg.append(grupo);
  });

  // En pantallas anchas (computadora), el jardín se muestra COMPLETO ("meet").
  // En pantallas altas (celular), se acerca al centro y recorta los lados ("slice").
  const pantallaAncha = matchMedia('(min-aspect-ratio: 1/1)');
  function acomodar() {
    svg.setAttribute('preserveAspectRatio', pantallaAncha.matches ? 'xMidYMax meet' : 'xMidYMax slice');
  }
  acomodar();
  pantallaAncha.addEventListener('change', acomodar);

  // Ya dibujadas: le ponemos "florecer" al <body> y el CSS hace la animación
  requestAnimationFrame(() => document.body.classList.add('florecer'));
})();
