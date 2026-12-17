/* =====================================================================
   NUBPY · PLAYLIST DE INVITADOS (plantillas hechas a mano)
   ---------------------------------------------------------------------
   Los invitados sugieren canciones; se ven en una lista con vinilo que
   gira y botón "Escuchar" (búsqueda en Spotify). Misma lógica que la
   sección 11 de _motor/nubpy-motor.js, separada para boda-anillos-web
   y xv-brillo-web (que no cargan el motor).
   Configura en <form id="nbPlaylist">:
     data-hoja="URL de Apps Script"  → guarda en la Google Sheet (tipo: cancion)
     data-whatsapp="52..."           → si no hay hoja, se manda por WhatsApp
     data-evento-id="..."            → para guardar en este celular
     data-ejemplos='[...]'           → canciones de muestra (demo)
     data-demo="si"                  → quítalo en la invitación real
   ===================================================================== */
(function () {
  const form = document.getElementById('nbPlaylist');
  if (!form) return;
  function enviarHoja(url, datos) {
    if (!url) return Promise.resolve();
    return fetch(url, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(datos) }).catch(() => {});
  }
  function linkWhats(numero, texto) {
    numero = (numero || '').replace(/\D/g, '');
    if (/^\d{10}$/.test(numero)) numero = '52' + numero;
    if (!numero) return '';
    return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(texto);
  }
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const leer = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lista = document.getElementById('nbCanciones');
  const clave = 'nb-playlist-' + (form.dataset.eventoId || location.pathname);
  const ejemplo = JSON.parse(form.dataset.ejemplos || '[]');
  const pintar = (c, nueva) => {
    const fila = document.createElement('div');
    fila.className = 'nb-cancion' + (nueva ? ' nuevo' : '');
    const disco = document.createElement('span'); disco.className = 'nb-vinilo';
    const t = document.createElement('div');
    const n = document.createElement('b'); n.textContent = c.cancion;
    const s = document.createElement('small'); s.textContent = c.artista + (c.nombre ? ' · la pidió ' + c.nombre : '');
    t.append(n, s);
    const a = document.createElement('a');
    a.href = 'https://open.spotify.com/search/' + encodeURIComponent(c.cancion + ' ' + c.artista);
    a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Escuchar';
    fila.append(disco, t, a);
    nueva ? lista.prepend(fila) : lista.append(fila);
  };
  (leer(clave) || []).forEach((c) => pintar(c));
  ejemplo.forEach((c) => pintar(c));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const c = { cancion: form.elements.cancion.value.trim(), artista: form.elements.artista.value.trim(), nombre: (form.elements.nombre || {}).value || '' };
    if (!c.cancion) return;
    enviarHoja(form.dataset.hoja, { tipo: 'cancion', cancion: c.cancion, artista: c.artista, nombre: c.nombre });
    const l = leer(clave) || []; l.unshift(c); guardar(clave, l);
    pintar(c, true);
    const wa = !form.dataset.hoja && form.dataset.demo !== 'si' ? linkWhats(form.dataset.whatsapp, '🎶 Te sugiero esta canción para la fiesta: ' + c.cancion + ' — ' + c.artista + (c.nombre ? '\n(' + c.nombre + ')' : '')) : '';
    if (wa) window.open(wa, '_blank');
    form.reset();
  });
})();
