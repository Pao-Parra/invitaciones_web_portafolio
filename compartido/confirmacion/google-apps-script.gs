/* =====================================================================
   NUBPY · Recibe las confirmaciones y las guarda en Google Sheets
   ---------------------------------------------------------------------
   Cómo usarlo (una vez por cliente):
   1. Crea una Hoja de cálculo de Google nueva (ej. "Confirmaciones Boda Ana y Luis").
   2. Menú Extensiones → Apps Script. Borra lo que haya y pega TODO este archivo.
   3. Arriba elige la función "configurarHoja" y dale ▶ Ejecutar.
      (Te pedirá permisos la primera vez: Revisar permisos → tu cuenta →
       Configuración avanzada → Ir al proyecto → Permitir).
      Esto crea las pestañas "Confirmaciones" y "Resumen".
   4. Botón azul "Implementar" → Nueva implementación → tipo "Aplicación web".
        - Ejecutar como: Yo
        - Quién tiene acceso: Cualquier usuario
      → Implementar → copia la URL que termina en /exec
   5. Pega esa URL en el HTML de la invitación, en data-hoja="..."
   6. Comparte la hoja con el organizador (botón Compartir → su correo → Lector).
      Él verá en tiempo real quién confirmó y el total de personas.

   OJO: si después cambias este código, tienes que hacer
   Implementar → Gestionar implementaciones → editar (lápiz) → Versión: Nueva.
   ===================================================================== */

const HOJA_CONFIRMACIONES = 'Confirmaciones';
const HOJA_RESUMEN = 'Resumen';
const ENCABEZADOS = ['Fecha y hora', 'Nombre', '¿Asiste?', 'Personas', 'Pase (link)', 'Lugares asignados', 'Mensaje'];

/** Se ejecuta cada vez que alguien confirma desde la invitación. */
function doPost(e) {
  // El candado evita que dos confirmaciones al mismo tiempo se encimen.
  const candado = LockService.getScriptLock();
  candado.waitLock(10000);
  try {
    const hoja = obtenerHojaConfirmaciones_();
    const p = e.parameter;

    hoja.appendRow([
      new Date(),
      limpiar_(p.nombre),
      p.asistencia === 'si' ? 'Sí' : 'No',
      Number(p.personas) || 0,
      limpiar_(p.pase),
      p.pasesAsignados ? Number(p.pasesAsignados) : '',
      limpiar_(p.mensaje)
    ]);

    return respuesta_({ ok: true });
  } catch (error) {
    return respuesta_({ ok: false, error: String(error) });
  } finally {
    candado.releaseLock();
  }
}

/** Si abres la URL /exec en el navegador, ves esto: sirve para probar que está vivo. */
function doGet() {
  return ContentService.createTextOutput('Nubpy: confirmaciones activas ✔');
}

/** Ejecútala UNA vez a mano para preparar las pestañas. */
function configurarHoja() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  obtenerHojaConfirmaciones_();

  let resumen = libro.getSheetByName(HOJA_RESUMEN);
  if (!resumen) resumen = libro.insertSheet(HOJA_RESUMEN, 0);
  resumen.clear();

  const c = HOJA_CONFIRMACIONES;
  resumen.getRange('A1:B6').setValues([
    ['Resumen de confirmaciones', ''],
    ['Personas que SÍ asisten', `=SUMIF('${c}'!C:C,"Sí",'${c}'!D:D)`],
    ['Invitaciones que dijeron SÍ', `=COUNTIF('${c}'!C:C,"Sí")`],
    ['Invitaciones que dijeron NO', `=COUNTIF('${c}'!C:C,"No")`],
    ['Lugares asignados con pase', `=SUM('${c}'!F:F)`],
    ['Total de respuestas', `=COUNTA('${c}'!B:B)-1`]
  ]);
  resumen.getRange('A1').setFontWeight('bold').setFontSize(14);
  resumen.getRange('B2').setFontWeight('bold').setFontSize(14);
  resumen.setColumnWidth(1, 260);
}

/* ---------- ayudantes (el _ al final = funciones internas) ---------- */

function obtenerHojaConfirmaciones_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(HOJA_CONFIRMACIONES);
  if (!hoja) {
    hoja = libro.insertSheet(HOJA_CONFIRMACIONES);
    hoja.appendRow(ENCABEZADOS);
    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, ENCABEZADOS.length).setFontWeight('bold');
  }
  return hoja;
}

/** Evita que alguien escriba una fórmula (=, +, -, @) y "rompa" la hoja. */
function limpiar_(texto) {
  const t = String(texto || '').slice(0, 500);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function respuesta_(objeto) {
  return ContentService
    .createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}
