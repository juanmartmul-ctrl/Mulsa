/**
 * Espacio Actúa — Reservas en Google Sheets
 * ------------------------------------------------------------
 * Pega este código en la hoja de cálculo: Extensiones → Apps Script.
 * Después: Implementar → Nueva implementación → Aplicación web
 *   · Ejecutar como: Yo
 *   · Quién tiene acceso: Cualquier usuario
 * Copia la URL que termina en /exec y ponla en js/booking.js (SHEET_URL).
 *
 * Qué hace:
 *  - Cada reserva de la web se guarda como una fila en la pestaña «Reservas».
 *  - Envía un email con la reserva a EMAIL.
 *  - Devuelve a la web las horas ocupadas de cada psicóloga para bloquearlas.
 *  - Si en la columna «Estado» escribes «Cancelada», esa hora vuelve a quedar libre.
 */

const EMAIL = 'juanmartmul@gmail.com';
const SHEET_NAME = 'Reservas';
const HEADERS = ['Recibida', 'Profesional', 'Fecha', 'Día', 'Hora', 'Nombre', 'Teléfono', 'Email', 'Modalidad', 'Motivo', 'Estado'];
const COL = { pro: 1, fecha: 2, hora: 4, estado: 10 }; // índices (empezando en 0)

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#12A19A').setFontColor('#FFFFFF');
    sh.setColumnWidths(1, HEADERS.length, 150);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function text_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return String(v).trim();
}

function time_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'HH:mm');
  return String(v).trim();
}

/** Horas ocupadas («2026-12-01 16:00») de una psicóloga, o de todas. */
function taken_(pro) {
  const rows = sheet_().getDataRange().getValues().slice(1);
  return rows
    .filter((r) => (!pro || r[COL.pro] === pro) && String(r[COL.estado]).toLowerCase() !== 'cancelada')
    .map((r) => text_(r[COL.fecha]) + ' ' + time_(r[COL.hora]));
}

/** GET ?action=ocupadas&pro=Nombre → { ok, taken: [...] } */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'ocupadas') return json_({ ok: true, taken: taken_(p.pro || '') });
  return json_({ ok: true, msg: 'Reservas Espacio Actúa' });
}

/** POST (texto JSON) con la reserva → la guarda, avisa por email y responde { ok } */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const need = ['pro', 'fecha', 'hora', 'nombre', 'telefono'];
    for (const k of need) if (!d[k]) return json_({ ok: false, error: 'Falta ' + k });

    if (taken_(d.pro).indexOf(d.fecha + ' ' + d.hora) !== -1) {
      return json_({ ok: false, taken: true });
    }

    // El apóstrofo evita que la hoja convierta fecha y hora a otro formato
    sheet_().appendRow([
      new Date(), d.pro, "'" + d.fecha, d.dia || '', "'" + d.hora,
      d.nombre, "'" + d.telefono, d.email || '', d.modalidad || '', d.motivo || '', 'Pendiente'
    ]);

    const rows = [['Profesional', d.pro], ['Día', d.dia || d.fecha], ['Hora', d.hora], ['Modalidad', d.modalidad || ''],
      ['Nombre', d.nombre], ['Teléfono', d.telefono], ['Email', d.email || '—'], ['Motivo', d.motivo || '—']];
    const html = '<h2 style="font-family:sans-serif">Nueva reserva</h2><table style="font-family:sans-serif;border-collapse:collapse">' +
      rows.map((r) => '<tr><td style="padding:6px 12px;border:1px solid #ddd;font-weight:bold">' + r[0] +
        '</td><td style="padding:6px 12px;border:1px solid #ddd">' + String(r[1]).replace(/</g, '&lt;') + '</td></tr>').join('') +
      '</table><p style="font-family:sans-serif">Está apuntada en la hoja «' + SHEET_NAME + '» como Pendiente.</p>';
    const opts = { to: EMAIL, subject: 'Reserva · ' + d.pro + ' · ' + (d.dia || d.fecha) + ' ' + d.hora, htmlBody: html };
    if (d.email) opts.replyTo = d.email;
    MailApp.sendEmail(opts);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
