/* =====================================================================
   NUBPY · CONFIRMACIÓN DE ASISTENCIA
   ---------------------------------------------------------------------
   Este archivo es igual en las 3 plantillas. No hay que tocarlo:
   todo se configura en el HTML, en la etiqueta <form id="formConfirmacion">

     data-whatsapp="525512345678"
         → número del organizador: 52 (México) + 10 dígitos, sin "+" ni espacios.
           Si lo dejas vacío, no se usa WhatsApp.

     data-hoja="https://script.google.com/macros/s/XXXX/exec"
         → URL del Google Apps Script que guarda las respuestas en Google Sheets.
           Si lo dejas vacío, no se guarda en la hoja.

     data-evento="la boda de Mia y Luis"
         → cómo se llama el evento dentro del mensaje.

   Pases personalizados (opcional):
     Si el link trae ?invitado=Familia%20Pérez&pases=4
     la invitación saluda a "Familia Pérez", llena su nombre
     y no deja elegir más de 4 personas.
   ===================================================================== */

(function () {
  const formulario = document.getElementById('formConfirmacion');
  // Si esta página no tiene formulario, entonces no hacemos nada.
  if (!formulario) return;

  let numeroWhats = (formulario.dataset.whatsapp || '').replace(/\D/g, '');
  // OJO México: algunos celulares están registrados en WhatsApp como 52 + 10 dígitos
  // y otros como 521 + 10 dígitos. Se respeta tal cual lo escribas.
  // Si escribieron solo los 10 dígitos, entonces le ponemos el 52 de México.
  if (/^\d{10}$/.test(numeroWhats)) numeroWhats = '52' + numeroWhats;
  const urlHoja = (formulario.dataset.hoja || '').trim();
  const nombreEvento = formulario.dataset.evento || 'el evento';
  // ¿Lo están abriendo desde un celular o tablet?
  const esCelular = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)); // iPad nuevo

  const campoNombre = formulario.elements.nombre;
  const campoPersonas = formulario.elements.personas;
  const grupoPersonas = document.getElementById('grupoPersonas');
  const avisoPase = document.getElementById('avisoPase');
  const cajaGracias = document.getElementById('rsvpGracias');
  const botonEnviar = formulario.querySelector('[type="submit"]');

  /* ---------- 1. Leer el pase personalizado del link ---------- */
  const parametros = new URLSearchParams(window.location.search);
  const invitado = (parametros.get('invitado') || '').trim();
  const pases = parseInt(parametros.get('pases'), 10) || 0;

  // Si el link trae nombre, entonces lo escribimos en el campo.
  if (invitado) campoNombre.value = invitado;

  // El máximo de personas: los pases del link, o si no hay, el data-max del select.
  const maximo = pases > 0 ? pases : parseInt(campoPersonas.dataset.max || '6', 10);
  campoPersonas.innerHTML = '';
  for (let i = 1; i <= maximo; i++) {
    campoPersonas.add(new Option(i === 1 ? '1 persona' : i + ' personas', i));
  }
  if (pases > 0) campoPersonas.value = String(pases);

  // Si hay pase, entonces mostramos el aviso "Hemos reservado X lugares".
  if (avisoPase && (invitado || pases > 0)) {
    avisoPase.textContent = '';
    if (invitado) {
      const nombre = document.createElement('strong');
      nombre.textContent = invitado;
      avisoPase.append(nombre, document.createElement('br'));
    }
    if (pases > 0) {
      avisoPase.append(pases === 1
        ? 'Hemos reservado 1 lugar para ti.'
        : 'Hemos reservado ' + pases + ' lugares para ustedes.');
    }
    avisoPase.hidden = false;
  }

  /* ---------- 2. Si dice que no va, escondemos "¿cuántas personas?" ---------- */
  function actualizarPersonas() {
    const va = formulario.elements.asistencia.value !== 'no';
    if (grupoPersonas) grupoPersonas.hidden = !va;
  }
  formulario.addEventListener('change', actualizarPersonas);
  actualizarPersonas();

  /* ---------- 3. Si ya confirmó desde este celular, se lo recordamos ---------- */
  const claveGuardado = 'nubpy-rsvp-' + location.pathname + '-' + invitado;
  try {
    const previo = JSON.parse(localStorage.getItem(claveGuardado) || 'null');
    if (previo) mostrarGracias(previo, armarLinkWhats(previo), true);
  } catch (e) { /* si el navegador no deja guardar, no pasa nada */ }

  /* ---------- 4. Armar el mensaje de WhatsApp ---------- */
  function armarMensaje(d) {
    if (d.asistencia === 'si') {
      return '¡Hola! Soy *' + d.nombre + '* 👋\n' +
        'Confirmo mi asistencia a ' + nombreEvento + ' ✅\n' +
        'Asistiremos: *' + d.personas + (d.personas === '1' ? ' persona*' : ' personas*') +
        (d.mensaje ? '\n\n💌 ' + d.mensaje : '');
    }
    return '¡Hola! Soy *' + d.nombre + '*.\n' +
      'Lamentablemente no podré asistir a ' + nombreEvento + ' ❌' +
      (d.mensaje ? '\n\n💌 ' + d.mensaje : '');
  }

  function armarLinkWhats(d) {
    if (!numeroWhats) return '';
    const texto = encodeURIComponent(armarMensaje(d));
    // Si es celular, entonces usamos wa.me (abre la app de WhatsApp).
    // Si es computadora, entonces abrimos WhatsApp Web en el navegador,
    // porque la app de escritorio a veces dice que el número "no está en WhatsApp".
    if (esCelular) return 'https://wa.me/' + numeroWhats + '?text=' + texto;
    return 'https://web.whatsapp.com/send?phone=' + numeroWhats + '&text=' + texto;
  }

  /* ---------- 5. Enviar ---------- */
  formulario.addEventListener('submit', async function (evento) {
    evento.preventDefault();

    const datos = {
      nombre: campoNombre.value.trim(),
      asistencia: formulario.elements.asistencia.value,
      personas: formulario.elements.asistencia.value === 'si' ? campoPersonas.value : '0',
      mensaje: (formulario.elements.mensaje.value || '').trim(),
      pase: invitado,
      pasesAsignados: pases ? String(pases) : ''
    };
    const linkWhats = armarLinkWhats(datos);

    // Modo demostración: sin hoja ni WhatsApp, solo mostramos el agradecimiento (no se envía nada).
    if (!urlHoja && !linkWhats) {
      guardarYMostrar(datos, '');
      if (cajaGracias) {
        const nota = document.createElement('p');
        nota.className = 'rsvp-nota-demo';
        nota.textContent = 'Esto es un demo: tu respuesta no se envía a nadie.';
        nota.style.cssText = 'font-size:0.85em;opacity:0.7;margin-top:0.5em;';
        cajaGracias.insertBefore(nota, cajaGracias.children[2] || null);
      }
      return;
    }

    // Solo WhatsApp: abrimos el chat de una vez (tiene que ser inmediato o el celular lo bloquea).
    if (!urlHoja) {
      window.open(linkWhats, '_blank');
      guardarYMostrar(datos, linkWhats);
      return;
    }

    // Con hoja de Google: mandamos los datos y esperamos.
    botonEnviar.disabled = true;
    const textoOriginal = botonEnviar.textContent;
    botonEnviar.textContent = 'Enviando…';
    try {
      await fetch(urlHoja, {
        method: 'POST',
        mode: 'no-cors', // Google no deja leer la respuesta, pero sí recibe los datos
        body: new URLSearchParams(datos)
      });
      guardarYMostrar(datos, linkWhats);
    } catch (e) {
      botonEnviar.disabled = false;
      botonEnviar.textContent = textoOriginal;
      mostrarError(linkWhats
        ? 'No se pudo enviar. Revisa tu conexión o confirma por WhatsApp.'
        : 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.', linkWhats);
    }
  });

  function guardarYMostrar(datos, linkWhats) {
    try { localStorage.setItem(claveGuardado, JSON.stringify(datos)); } catch (e) {}
    mostrarGracias(datos, linkWhats, false);
  }

  /* ---------- 6. Pantalla de "gracias" ---------- */
  function mostrarGracias(datos, linkWhats, yaConfirmado) {
    if (!cajaGracias) return;
    formulario.hidden = true;
    if (avisoPase) avisoPase.hidden = true;

    const titulo = datos.asistencia === 'si' ? '¡Gracias, nos vemos ahí!' : 'Gracias por avisarnos';
    const detalle = datos.asistencia === 'si'
      ? 'Registramos ' + datos.personas + (datos.personas === '1' ? ' lugar' : ' lugares') + ' a nombre de ' + datos.nombre + '.'
      : 'Te vamos a extrañar, ' + datos.nombre + '.';

    cajaGracias.innerHTML = '';
    const h = document.createElement('p');
    h.className = 'rsvp-gracias-titulo';
    h.textContent = yaConfirmado ? 'Ya confirmaste' : titulo;
    const p = document.createElement('p');
    p.textContent = detalle;
    cajaGracias.append(h, p);

    // Si hay hoja Y WhatsApp, damos la opción de avisar también por WhatsApp.
    if (linkWhats && urlHoja) {
      cajaGracias.append(crearBotonWhats(linkWhats, 'Avisar también por WhatsApp'));
    }

    const cambiar = document.createElement('button');
    cambiar.type = 'button';
    cambiar.className = 'rsvp-cambiar';
    cambiar.textContent = 'Cambiar mi respuesta';
    cambiar.addEventListener('click', function () {
      try { localStorage.removeItem(claveGuardado); } catch (e) {}
      cajaGracias.hidden = true;
      formulario.hidden = false;
      botonEnviar.disabled = false;
      botonEnviar.textContent = 'Enviar confirmación';
      campoNombre.focus();
    });
    cajaGracias.append(cambiar);

    cajaGracias.hidden = false;
    if (!yaConfirmado) cajaGracias.focus();
  }

  function crearBotonWhats(link, texto) {
    const a = document.createElement('a');
    a.className = 'boton boton-whats';
    a.href = link;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = texto;
    return a;
  }

  function mostrarError(texto, linkWhats) {
    let caja = formulario.querySelector('.rsvp-error');
    if (!caja) {
      caja = document.createElement('p');
      caja.className = 'rsvp-error';
      caja.setAttribute('role', 'alert');
      formulario.append(caja);
    }
    caja.textContent = texto + ' ';
    if (linkWhats) caja.append(crearBotonWhats(linkWhats, 'Confirmar por WhatsApp'));
  }
})();
