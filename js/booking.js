/* =========================================================
   Espacio Actúa — Reservas con cada psicóloga
   El visitante elige profesional, día y hora; la solicitud llega
   por email (FormSubmit) y el centro llama para confirmarla.
   ========================================================= */
(function () {
  const form = document.getElementById('booking-form');
  if (!form) return;
  const EMAIL = window.EA_CITA_EMAIL || 'juanmartmul@gmail.com';

  /* Hoja de reservas (Google Sheets). Pega aquí la URL de la aplicación web de Apps Script
     (termina en /exec). Ver google-apps-script/reservas.gs y el README.
     Si está vacía, las reservas se envían solo por email (FormSubmit). */
  const SHEET_URL = 'https://script.google.com/macros/s/AKfycbwAMsyJncnP-SaUIZ9wA_8HHmaZSGzHMaaoLK6acSYwX877cHU4VAXLzWERlCoAguJN/exec';
  window.EA_SHEET_URL = SHEET_URL; // también lo usa el formulario de contacto
  const takenCache = {}; // nombre de la psicóloga → Set de «AAAA-MM-DD HH:MM» ocupadas

  /* Horario de cada psicóloga: CAMBIAR AQUÍ por el horario real.
     days: 1 = lunes … 5 = viernes, 6 = sábado.  hours: horas de inicio de sesión. */
  const DEFAULT = { days: [1, 2, 3, 4, 5], hours: ['10:00', '11:00', '12:00', '13:00', '16:00', '17:00', '18:00', '19:00'] };
  const PROS = {
    pilar: { name: 'Pilar Giménez', ...DEFAULT },
    zulema: { name: 'Zulema Camarena', ...DEFAULT },
    carlota: { name: 'Carlota Flores', ...DEFAULT },
    estefania: { name: 'Estefanía Celdrán', ...DEFAULT }
  };
  const DAYS_AHEAD = 21;

  const $ = (s, c = form) => c.querySelector(s);
  const $$ = (s, c = form) => Array.from(c.querySelectorAll(s));
  const stepDay = $('[data-step="day"]'), stepTime = $('[data-step="time"]'), stepData = $('[data-step="data"]');
  const daysBox = $('[data-days]'), timesBox = $('[data-times]');
  const summary = $('[data-summary]'), note = $('[data-note]');
  const submit = $('button[type="submit"]');
  const state = { pro: null, date: null, time: null };

  const fmtDay = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });
  const fmtNum = new Intl.DateTimeFormat('es-ES', { day: 'numeric' });
  const fmtMon = new Intl.DateTimeFormat('es-ES', { month: 'short' });
  const fmtLong = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  function renderDays() {
    const pro = PROS[state.pro];
    daysBox.innerHTML = '';
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (let i = 1; i <= DAYS_AHEAD; i++) {
      const d = new Date(today); d.setDate(today.getDate() + i);
      if (!pro.days.includes(d.getDay())) continue;
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'bk-day'; b.dataset.date = iso;
      b.innerHTML = `<small>${fmtDay.format(d).replace('.', '')}</small><strong>${fmtNum.format(d)}</strong><small>${fmtMon.format(d).replace('.', '')}</small>`;
      b.setAttribute('aria-label', fmtLong.format(d));
      b.addEventListener('click', () => pickDay(iso, b));
      daysBox.appendChild(b);
    }
  }
  function renderTimes() {
    const pro = PROS[state.pro];
    timesBox.innerHTML = '';
    const taken = takenCache[pro.name] || new Set();
    pro.hours.forEach((h) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'bk-time'; b.textContent = h;
      if (taken.has(`${state.date} ${h}`)) {
        b.disabled = true; b.classList.add('is-taken'); b.title = 'Ocupada';
        b.setAttribute('aria-label', `${h}, ocupada`);
      }
      b.addEventListener('click', () => {
        state.time = h;
        $$('.bk-time').forEach((x) => x.classList.toggle('is-on', x === b));
        stepData.disabled = false;
        update();
      });
      timesBox.appendChild(b);
    });
  }
  function pickDay(iso, btn) {
    state.date = iso; state.time = null;
    $$('.bk-day').forEach((x) => x.classList.toggle('is-on', x === btn));
    stepTime.disabled = false;
    renderTimes();
    update();
  }
  function pickPro(key) {
    state.pro = key; state.date = null; state.time = null;
    stepDay.disabled = false; stepTime.disabled = true;
    timesBox.innerHTML = '<p class="bk-hint">Primero elige un día.</p>';
    renderDays();
    update();
    loadTaken(key);
  }
  async function loadTaken(key) {
    if (!SHEET_URL) return;
    const pro = PROS[key];
    try {
      const res = await fetch(`${SHEET_URL}?action=ocupadas&pro=${encodeURIComponent(pro.name)}`);
      const data = await res.json();
      if (data && data.ok) {
        takenCache[pro.name] = new Set(data.taken || []);
        if (state.pro === key && state.date) {
          if (state.time && takenCache[pro.name].has(`${state.date} ${state.time}`)) state.time = null;
          renderTimes(); keepSelectedTime(); update();
        }
      }
    } catch (e) { /* sin conexión: se muestran todas las horas */ }
  }
  function keepSelectedTime() {
    if (!state.time) return;
    $$('.bk-time').forEach((x) => x.classList.toggle('is-on', x.textContent === state.time));
  }
  function dateText() {
    if (!state.date) return '';
    const [y, m, d] = state.date.split('-').map(Number);
    return fmtLong.format(new Date(y, m - 1, d));
  }
  function update() {
    const pro = state.pro && PROS[state.pro];
    if (!pro) { summary.textContent = 'Elige profesional, día y hora.'; submit.disabled = true; return; }
    let t = `Con <strong>${pro.name}</strong>`;
    if (state.date) t += `, el <strong>${dateText()}</strong>`;
    if (state.time) t += ` a las <strong>${state.time}</strong>`;
    summary.innerHTML = t + '.';
    submit.disabled = !(state.date && state.time);
  }

  $$('input[name="profesional"]').forEach((r) => r.addEventListener('change', () => pickPro(r.value)));

  // Desde el equipo: «Reservar con ella» deja elegida a esa psicóloga
  window.EA_selectPro = function (key) {
    const r = $(`input[name="profesional"][value="${key}"]`);
    if (r) { r.checked = true; pickPro(key); }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    if (!state.pro || !state.date || !state.time) return;
    if (!f.get('nombre') || !f.get('telefono')) {
      note.textContent = 'Escribe tu nombre y teléfono para que podamos llamarte.';
      note.classList.add('is-error');
      (f.get('nombre') ? $('input[name="telefono"]') : $('input[name="nombre"]')).focus();
      return;
    }
    note.classList.remove('is-error');
    const pro = PROS[state.pro];
    const subject = `Reserva · ${pro.name} · ${dateText()} ${state.time}`;
    const fields = {
      Profesional: pro.name, Día: dateText(), Hora: state.time, Modalidad: f.get('modalidad'),
      Nombre: f.get('nombre'), Teléfono: f.get('telefono'), Email: f.get('email') || '—', Motivo: f.get('motivo') || '—'
    };
    const label = $('span', submit), original = label.textContent;
    submit.disabled = true; label.textContent = 'Enviando…';
    const viaEmail = async () => {
      const payload = Object.assign({ _subject: subject, _template: 'table', _captcha: 'false' }, fields);
      if (f.get('email')) payload._replyto = f.get('email');
      const res = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || 'Error');
    };
    try {
      let sheetOk = false;
      if (SHEET_URL) {
        let data = null;
        try {
          // text/plain evita la petición previa CORS; Apps Script lee el JSON igualmente
          const res = await fetch(SHEET_URL, {
            method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              pro: pro.name, fecha: state.date, dia: dateText(), hora: state.time,
              nombre: f.get('nombre'), telefono: f.get('telefono'), email: f.get('email') || '',
              modalidad: f.get('modalidad'), motivo: f.get('motivo') || ''
            })
          });
          data = await res.json();
        } catch (e) {
          console.warn('La hoja de reservas no respondió bien; se envía por email.', e);
        }
        if (data && data.taken) {
          // otra persona la reservó justo antes
          (takenCache[pro.name] = takenCache[pro.name] || new Set()).add(`${state.date} ${state.time}`);
          state.time = null; renderTimes(); update();
          label.textContent = original;
          note.textContent = 'Esa hora se acaba de reservar. Elige otra, por favor.';
          note.classList.add('is-error');
          return;
        }
        if (data && data.ok) {
          sheetOk = true;
          (takenCache[pro.name] = takenCache[pro.name] || new Set()).add(`${state.date} ${state.time}`);
        }
      }
      // Sin hoja, o si la hoja falla, la reserva llega igualmente por email
      if (!sheetOk) await viaEmail();
      label.textContent = '¡Reserva solicitada!';
      note.textContent = `Gracias, ${f.get('nombre')}. Te llamaremos para confirmar tu cita con ${pro.name}.`;
      note.classList.add('is-ok');
      setTimeout(() => { label.textContent = original; update(); }, 6000);
    } catch (err) {
      label.textContent = original; submit.disabled = false;
      const body = Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join('\n');
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  });
})();
