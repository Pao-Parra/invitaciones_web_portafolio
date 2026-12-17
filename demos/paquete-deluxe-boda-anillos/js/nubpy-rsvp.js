/* =====================================================================
   NUBPY · CONFIRMACIÓN DE ASISTENCIA (Esencial y Deluxe) + PASE QR
   ---------------------------------------------------------------------
   ⚠️ COPIA MAESTRA en plantillas/_motor/. No hay que tocarlo: todo se
   configura en el HTML, en <form id="nbRsvp" ...>:

   data-modo = cómo confirma el invitado
       "whatsapp"  → se abre WhatsApp con el mensaje listo para el organizador
       "hoja"      → se guarda en la Google Sheet del organizador (lista de invitados)
       "ambas"     → se guarda en la hoja Y se abre WhatsApp
                     (en Esencial es un extra de $50; en Deluxe va incluido)
       "qr"        → (Deluxe) se guarda y el invitado DESBLOQUEA su pase QR
       "elegir"    → (Deluxe) el invitado escoge: WhatsApp o pase QR
   data-whatsapp="5255…"    número del organizador (52 + 10 dígitos)
   data-hoja="https://script.google.com/macros/s/…/exec"   (ver apps-script/confirmaciones)
   data-evento="la boda de Andrea y Miguel"    cómo se nombra el evento en el mensaje
   data-evento-id="boda-andrea-miguel"         identificador corto (va dentro del QR)
   data-desbloqueo = cómo se desbloquea el pase QR (Deluxe):
       "mantener" (mantener presionado el sello) · "deslizar" (como iPhone)
       "regalo" (tocar el regalo) · "nube" (apartar las nubes con 3 toques)
   data-demo="si"   modo demostración: no abre WhatsApp, solo muestra cómo llegaría

   PASES PERSONALES (los arma sitio/herramientas/pases-qr.html):
     ?invitado=Familia%20Pérez&pases=4&id=G001&firma=ab12cd34ef56
     → saluda a la familia, limita a 4 lugares y el QR va firmado
       (el escáner de la entrada detecta pases inventados).
   ===================================================================== */
(function () {
  'use strict';
  const form = document.getElementById('nbRsvp');
  if (!form) return;
  const d = form.dataset;
  const modo = d.modo || 'whatsapp';
  const demo = d.demo === 'si';
  const urlHoja = (d.hoja || '').trim();
  const eventoId = d.eventoId || 'evento';
  let numero = (d.whatsapp || '').replace(/\D/g, '');
  if (/^\d{10}$/.test(numero)) numero = '52' + numero;
  const esCelular = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

  const params = new URLSearchParams(location.search);
  const invitado = (params.get('invitado') || '').trim();
  const pases = parseInt(params.get('pases'), 10) || 0;
  const idPase = (params.get('id') || '').trim();
  const firma = (params.get('firma') || '').trim();

  const campoNombre = form.elements.nombre;
  const campoPersonas = form.elements.personas;
  const grupoPersonas = document.getElementById('nbGrupoPersonas');
  const grupoVia = document.getElementById('nbGrupoVia');
  const aviso = document.getElementById('nbAvisoPase');
  const gracias = document.getElementById('nbGracias');
  const clave = 'nb-rsvp-' + eventoId + '-' + (idPase || invitado || 'general');

  /* ---------- 1. Pase personal que viene en el link ---------- */
  if (invitado) campoNombre.value = invitado;
  const maximo = pases > 0 ? pases : parseInt((campoPersonas && campoPersonas.dataset.max) || '6', 10);
  if (campoPersonas) {
    campoPersonas.innerHTML = '';
    for (let i = 1; i <= maximo; i++) campoPersonas.add(new Option(i === 1 ? '1 persona' : i + ' personas', i));
    campoPersonas.value = String(pases || 1);
  }
  function pintarAviso() {
    if (!aviso || !(invitado || pases)) return;
    aviso.textContent = '';
    if (invitado) { const b = document.createElement('strong'); b.textContent = invitado; aviso.append(b, document.createElement('br')); }
    if (pases) aviso.append(pases === 1 ? 'Hemos reservado 1 lugar para ti.' : 'Hemos reservado ' + pases + ' lugares para ustedes.');
    aviso.hidden = false;
  }
  pintarAviso();
  if (grupoVia && modo !== 'elegir') grupoVia.hidden = true;
  function actualizar() {
    const va = form.elements.asistencia.value !== 'no';
    if (grupoPersonas) grupoPersonas.hidden = !va;
    if (grupoVia && modo === 'elegir') grupoVia.hidden = !va;
  }
  form.addEventListener('change', actualizar);
  actualizar();

  /* ---------- 2. El mensaje de WhatsApp ---------- */
  const nombreEvento = d.evento || 'el evento';
  function mensaje(x) {
    if (x.asistencia === 'si') {
      return '¡Hola! Soy *' + x.nombre + '* 👋\nConfirmo mi asistencia a ' + nombreEvento + ' ✅\nAsistiremos: *' + x.personas + (x.personas === '1' ? ' persona*' : ' personas*') +
        (x.codigo ? '\n🎟️ Mi pase: ' + x.codigo : '') + (x.mensaje ? '\n\n💌 ' + x.mensaje : '');
    }
    return '¡Hola! Soy *' + x.nombre + '*.\nLamentablemente no podré asistir a ' + nombreEvento + ' ❌' + (x.mensaje ? '\n\n💌 ' + x.mensaje : '');
  }
  function linkWhats(x) {
    if (!numero) return '';
    const txt = encodeURIComponent(mensaje(x));
    return esCelular ? 'https://wa.me/' + numero + '?text=' + txt : 'https://web.whatsapp.com/send?phone=' + numero + '&text=' + txt;
  }

  /* ---------- 3. El QR (mismo formato que lee herramientas/escaner-qr.html) ---------- */
  // NUBPY1|evento|id|invitado|personas|pases|firma  (cada parte codificada)
  function contenidoQR(x) {
    return ['NUBPY1', eventoId, x.id, x.nombreQR, x.personas, x.pases, x.firma].map((v) => encodeURIComponent(String(v || ''))).join('|');
  }
  function crearQR(texto) {
    if (typeof window.qrcode !== 'function') return null;
    const qr = window.qrcode(0, 'M');
    qr.addData(texto, 'Byte');
    qr.make();
    return qr;
  }

  /* ---------- 4. Enviar ---------- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const va = form.elements.asistencia.value === 'si';
    let via = modo;
    if (modo === 'elegir') via = form.elements.via ? form.elements.via.value : 'qr';
    const x = {
      nombre: campoNombre.value.trim(),
      asistencia: va ? 'si' : 'no',
      personas: va && campoPersonas ? campoPersonas.value : '0',
      mensaje: (form.elements.mensaje ? form.elements.mensaje.value : '').trim(),
      via: va ? via : (modo === 'hoja' ? 'hoja' : 'whatsapp'),
      pase: invitado,
      pasesAsignados: pases ? String(pases) : ''
    };
    if (!x.nombre) { campoNombre.focus(); return; }
    if (va && x.via === 'qr') {
      x.id = idPase || ('L-' + Math.random().toString(36).slice(2, 8).toUpperCase());
      x.nombreQR = invitado || x.nombre;
      x.pases = pases || x.personas;
      x.firma = idPase && firma ? firma : '';
      x.codigo = x.id;
      x.qr = contenidoQR(x);
      x.bloqueado = !!d.desbloqueo;
    }
    const usaHoja = urlHoja && ['hoja', 'ambas', 'qr', 'elegir'].includes(modo);
    const usaWhats = ['whatsapp', 'ambas'].includes(x.via) || (modo === 'elegir' && x.via === 'whatsapp');
    const wa = usaWhats ? linkWhats(x) : '';
    const boton = form.querySelector('[type="submit"]');
    if (usaHoja) {
      boton.disabled = true;
      try {
        await fetch(urlHoja, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({
          tipo: 'confirmacion', nombre: x.nombre, asistencia: x.asistencia, personas: x.personas, mensaje: x.mensaje,
          pase: x.pase, pasesAsignados: x.pasesAsignados, codigo: x.codigo || '', via: x.via }) });
      } catch (err) { /* sin internet: seguimos */ }
      boton.disabled = false;
    }
    // WhatsApp se abre de inmediato (si se tarda, el celular lo bloquea)
    if (wa && !demo) window.open(wa, '_blank');
    guardar(x);
    mostrar(x, false);
  });

  function guardar(x) { try { localStorage.setItem(clave, JSON.stringify(x)); } catch (e) {} }
  function leer() { try { return JSON.parse(localStorage.getItem(clave) || 'null'); } catch (e) { return null; } }
  const el = (tag, clase, texto) => { const n = document.createElement(tag); if (clase) n.className = clase; if (texto != null) n.textContent = texto; return n; };

  /* ---------- 5. Pantalla final ---------- */
  function mostrar(x, yaEstaba) {
    form.hidden = true;
    if (aviso) aviso.hidden = true;
    gracias.innerHTML = '';
    if (x.asistencia === 'si' && x.qr) {
      gracias.append(el('p', 'nb-gracias-titulo', x.bloqueado ? '¡Confirmado!' : 'Tu pase'));
      if (x.bloqueado) {
        gracias.append(el('p', null, 'Tu pase de entrada está guardado. Desbloquéalo para verlo:'));
        gracias.append(candado(x));
      } else {
        gracias.append(el('p', null, 'Muéstralo en la entrada desde tu celular.'), tarjetaPase(x, false), botonesPase(x));
      }
    } else {
      gracias.append(el('p', 'nb-gracias-titulo', x.asistencia === 'si' ? (yaEstaba ? 'Ya confirmaste' : '¡Gracias!') : 'Gracias por avisarnos'));
      gracias.append(el('p', null, x.asistencia === 'si'
        ? 'Registramos ' + x.personas + (x.personas === '1' ? ' lugar' : ' lugares') + ' a nombre de ' + x.nombre + '. ¡Nos vemos ahí!'
        : 'Te vamos a extrañar, ' + x.nombre + '.'));
      const wa = ['whatsapp', 'ambas'].includes(x.via) ? linkWhats(x) : '';
      if (demo && (['whatsapp', 'ambas'].includes(x.via))) {
        gracias.append(el('p', 'nb-chico', 'Demo: este mensaje le llegaría al organizador'), el('div', 'nb-vista-whats', mensaje(x).replace(/\*/g, '')));
      } else if (wa) {
        const a = el('a', 'nb-boton whats', 'Abrir WhatsApp otra vez'); a.href = wa; a.target = '_blank'; a.rel = 'noopener';
        const caja = el('div', 'nb-botones'); caja.append(a); gracias.append(caja);
      }
      if (x.via === 'hoja' || (urlHoja && x.via !== 'whatsapp')) gracias.append(el('p', 'nb-chico', 'Tu respuesta ya está en la lista de invitados del organizador.'));
    }
    const cambiar = el('button', 'nb-cambiar', 'Cambiar mi respuesta');
    cambiar.type = 'button';
    cambiar.addEventListener('click', () => {
      try { localStorage.removeItem(clave); } catch (e) {}
      gracias.hidden = true; form.hidden = false; pintarAviso(); campoNombre.focus();
    });
    gracias.append(cambiar);
    gracias.hidden = false;
    if (!yaEstaba) gracias.focus({ preventScroll: true });
  }

  /* ---------- 6. Desbloqueos creativos del pase (Deluxe) ---------- */
  function desbloquear(x, caja) {
    x.bloqueado = false;
    guardar(x);
    const pase = tarjetaPase(x, true);
    caja.replaceWith(pase);
    pase.after(botonesPase(x));
    const titulo = gracias.querySelector('.nb-gracias-titulo');
    if (titulo) titulo.textContent = '¡Tu pase!';
    const sub = titulo && titulo.nextElementSibling;
    if (sub && sub.tagName === 'P') sub.textContent = 'Muéstralo en la entrada desde tu celular. También puedes descargarlo.';
    if (window.Nubpy && window.Nubpy.chispas) window.Nubpy.chispas(pase, 90);
    if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
  }

  function candado(x) {
    const tipo = d.desbloqueo;
    const caja = el('div', 'nb-candado');
    const inicial = (document.body.dataset.inicial || (x.nombreQR || 'N').charAt(0)).trim();

    if (tipo === 'mantener') {
      caja.append(el('p', 'nb-candado-texto', 'Mantén presionado el sello'));
      const b = el('button', 'nb-mantener');
      b.type = 'button';
      b.setAttribute('aria-label', 'Mantén presionado para desbloquear tu pase');
      b.innerHTML = '<svg class="anillo" viewBox="0 0 100 100"><circle class="pista-anillo" cx="50" cy="50" r="46"/><circle class="lleno" cx="50" cy="50" r="46"/></svg><span class="centro"></span>';
      b.querySelector('.centro').textContent = inicial;
      let t0 = 0, raf, listo = false;
      const DUR = 1500;
      const paso = (t) => {
        const p = Math.min(1, (t - t0) / DUR);
        b.style.setProperty('--carga', p.toFixed(3));
        if (p >= 1 && !listo) { listo = true; desbloquear(x, caja); return; }
        raf = requestAnimationFrame(paso);
      };
      const bajar = (e) => { e.preventDefault(); t0 = performance.now(); raf = requestAnimationFrame(paso); };
      const subir = () => { cancelAnimationFrame(raf); if (!listo) b.style.setProperty('--carga', 0); };
      b.addEventListener('pointerdown', bajar);
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, subir));
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') desbloquear(x, caja); });
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      caja.append(b);
    } else if (tipo === 'deslizar') {
      const riel = el('div', 'nb-deslizar');
      riel.innerHTML = '<span class="nb-deslizar-texto">desliza para ver tu pase</span><span class="nb-deslizar-perilla" role="slider" tabindex="0" aria-label="Desliza para desbloquear" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">→</span>';
      const perilla = riel.querySelector('.nb-deslizar-perilla');
      let abajo = false, x0 = 0, max = 0, pos = 0;
      perilla.addEventListener('pointerdown', (e) => { abajo = true; x0 = e.clientX - pos; max = riel.clientWidth - perilla.offsetWidth - 8; perilla.setPointerCapture(e.pointerId); perilla.style.transition = 'none'; });
      perilla.addEventListener('pointermove', (e) => { if (!abajo) return; pos = Math.max(0, Math.min(max, e.clientX - x0)); perilla.style.transform = 'translateX(' + pos + 'px)'; riel.querySelector('.nb-deslizar-texto').style.opacity = 1 - pos / max; });
      perilla.addEventListener('pointerup', () => {
        abajo = false;
        if (pos > max * .86) { perilla.style.transform = 'translateX(' + max + 'px)'; setTimeout(() => desbloquear(x, caja), 180); }
        else { perilla.style.transition = 'transform .45s cubic-bezier(.3,1.4,.5,1)'; pos = 0; perilla.style.transform = 'translateX(0)'; riel.querySelector('.nb-deslizar-texto').style.opacity = 1; }
      });
      perilla.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'Enter') desbloquear(x, caja); });
      caja.append(riel);
    } else if (tipo === 'regalo') {
      caja.append(el('p', 'nb-candado-texto', 'Toca el regalo 3 veces'));
      const b = el('button', 'nb-regalo');
      b.type = 'button';
      b.setAttribute('aria-label', 'Abrir el regalo');
      b.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="18" y="52" width="84" height="60" rx="6" fill="var(--c-acento)"/><rect x="54" y="52" width="12" height="60" fill="var(--c-detalle)"/>' +
        '<g class="tapa"><rect x="12" y="38" width="96" height="18" rx="5" fill="var(--c-acento)" style="filter:brightness(1.08)"/><rect x="54" y="38" width="12" height="18" fill="var(--c-detalle)"/>' +
        '<path d="M60 38c-10-16-30-14-26-4 3 7 18 5 26 4zM60 38c10-16 30-14 26-4-3 7-18 5-26 4z" fill="var(--c-detalle)"/></g></svg>';
      let toques = 0;
      b.addEventListener('click', () => {
        toques++;
        b.classList.remove('agitar'); void b.offsetWidth; b.classList.add('agitar');
        if (toques >= 3) { b.classList.add('abierto'); setTimeout(() => desbloquear(x, caja), 650); }
      });
      caja.append(b);
    } else if (tipo === 'nube') {
      caja.append(el('p', 'nb-candado-texto', 'Toca 3 veces para apartar las nubes'));
      const b = el('button', 'nb-nubes-candado');
      b.type = 'button';
      b.setAttribute('aria-label', 'Apartar las nubes');
      const nube = '<svg viewBox="0 0 200 110" aria-hidden="true"><path d="M40 100h120c22 0 36-14 36-32s-15-31-33-31c-4-20-21-33-41-33-17 0-31 9-38 23-5-3-11-5-17-5-18 0-32 14-32 32-14 2-31 12-31 25 0 12 14 21 36 21z" fill="#fff"/></svg>';
      b.innerHTML = '<span class="mensaje"></span><span class="nube n1">' + nube + '</span><span class="nube n2">' + nube + '</span><span class="nube n3">' + nube + '</span>';
      b.querySelector('.mensaje').textContent = 'Tu pase';
      let toques = 0;
      b.addEventListener('click', () => { toques++; b.classList.add('toque' + Math.min(3, toques)); if (toques >= 3) setTimeout(() => desbloquear(x, caja), 1000); });
      caja.append(b);
    } else {
      setTimeout(() => desbloquear(x, caja), 0);
    }
    return caja;
  }

  function tarjetaPase(x, nace) {
    const caja = el('div', 'nb-pase' + (nace ? ' nb-nace' : ''));
    caja.id = 'nbPase';
    const qr = crearQR(x.qr);
    const arriba = el('div', 'nb-pase-arriba');
    arriba.append(el('p', 'nb-antetitulo', 'Pase de acceso'), el('p', 'nb-pase-evento', document.body.dataset.titulo || nombreEvento));
    arriba.querySelector('.nb-antetitulo').style.color = 'inherit';
    const zona = el('div', 'nb-pase-qr');
    if (qr) zona.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    else zona.append(el('p', null, 'No se pudo crear el QR.'));
    zona.append(el('p', 'nb-pase-nombre', x.nombreQR), el('p', 'nb-pase-dato', x.personas + (x.personas === '1' ? ' persona' : ' personas') + ' · ' + x.id));
    if (!x.firma) zona.append(el('p', 'nb-pase-dato', 'Pase general: el organizador te buscará en su lista.'));
    caja.append(arriba, el('div', 'nb-pase-corte'), zona);
    return caja;
  }

  function botonesPase(x) {
    const caja = el('div', 'nb-botones');
    const bajar = el('button', 'nb-boton', 'Descargar pase');
    bajar.type = 'button';
    bajar.addEventListener('click', () => descargarPase(x));
    caja.append(bajar);
    const wa = linkWhats(x);
    if (wa && !demo && ['elegir', 'ambas'].includes(modo)) { const a = el('a', 'nb-boton nb-linea', 'Avisar por WhatsApp'); a.href = wa; a.target = '_blank'; a.rel = 'noopener'; caja.append(a); }
    return caja;
  }

  /* Descarga el pase como imagen (para guardarlo en la galería del celular) */
  function descargarPase(x) {
    const qr = crearQR(x.qr);
    if (!qr) return;
    const css = getComputedStyle(document.body);
    const c = (v, def) => (css.getPropertyValue(v) || def).trim() || def;
    const W = 720, H = 1080, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.fillStyle = c('--c-acento', '#6e1423'); g.fillRect(0, 0, W, 230);
    g.textAlign = 'center';
    g.fillStyle = c('--c-superficie', '#fff');
    g.font = '500 22px ' + c('--f-titulo', 'serif');
    g.fillText('PASE DE ACCESO', W / 2, 90);
    g.font = '62px ' + c('--f-nombres', 'cursive');
    g.fillText(document.body.dataset.titulo || '', W / 2, 175);
    const n = qr.getModuleCount(), tam = 440, cel = tam / n, x0 = (W - tam) / 2, y0 = 300;
    g.fillStyle = '#111';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qr.isDark(r, k)) g.fillRect(x0 + k * cel, y0 + r * cel, cel + .5, cel + .5);
    g.fillStyle = '#222'; g.font = '600 34px ' + c('--f-titulo', 'serif');
    g.fillText(x.nombreQR.toUpperCase(), W / 2, 820);
    g.fillStyle = '#666'; g.font = '28px ' + c('--f-texto', 'serif');
    g.fillText(x.personas + (x.personas === '1' ? ' persona' : ' personas') + '  ·  ' + x.id, W / 2, 870);
    g.font = '22px ' + c('--f-texto', 'serif');
    g.fillText('Muestra este código en la entrada', W / 2, 960);
    g.fillText('nubpy', W / 2, 1012);
    const a = document.createElement('a');
    a.download = 'pase-' + x.nombreQR.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').toLowerCase() + '.png';
    a.href = cv.toDataURL('image/png');
    a.click();
  }

  /* ---------- 7. Si ya había confirmado en este celular ---------- */
  const previo = leer();
  if (previo) mostrar(previo, true);
})();
