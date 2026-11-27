/* =========================================================
   Espacio Actúa — Aviso legal, privacidad y cookies
   - Abre los textos legales en ventanas (también con #aviso-legal,
     #privacidad o #cookies en la dirección).
   - Aviso de cookies: el mapa de Google solo se carga si se acepta.
   - Los formularios exigen aceptar la política de privacidad.
   ========================================================= */
(function () {
  const KEY = 'ea-cookies';
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const IDS = ['aviso-legal', 'privacidad', 'cookies'];

  /* ---- Ventanas legales ---- */
  function openLegal(id) {
    const d = document.getElementById(id);
    if (!d || !d.showModal) return;
    $$('dialog.legal[open]').forEach((x) => x !== d && x.close());
    if (!d.open) d.showModal();
    d.querySelector('.legal__text').scrollTop = 0;
    document.body.classList.add('dialog-open');
    const cur = document.querySelector('.cursor'); if (cur) d.appendChild(cur); // el puntero también se ve dentro
    if (window.EA_lenis) window.EA_lenis.stop();
  }
  $$('dialog.legal').forEach((d) => {
    d.querySelector('.legal__close').addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => {
      if (document.querySelector('dialog.legal[open]')) return;
      document.body.classList.remove('dialog-open');
      const cur = document.querySelector('.cursor'); if (cur) document.body.appendChild(cur);
      if (window.EA_lenis) window.EA_lenis.start();
      if (IDS.includes(location.hash.slice(1))) history.replaceState(null, '', location.pathname + location.search);
    });
  });
  // en fase de captura para adelantarse al scroll suave de los enlaces internos
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-legal]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    openLegal(a.dataset.legal);
  }, true);
  const fromHash = () => { const id = location.hash.slice(1); if (IDS.includes(id)) openLegal(id); };
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('load', fromHash);

  /* ---- Cookies ---- */
  const bar = document.querySelector('.cookie-bar');
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* modo privado */ } };

  function loadMap() {
    $$('.where__map iframe[data-src]').forEach((f) => {
      f.src = f.dataset.src; f.removeAttribute('data-src');
      f.closest('.where__map').classList.add('is-loaded');
    });
  }
  function apply(v) {
    if (v === 'si') loadMap();
    if (bar) bar.hidden = !!v;
  }
  $$('[data-cookies]').forEach((b) => b.addEventListener('click', () => {
    const v = b.dataset.cookies; save(v); apply(v);
  }));
  $$('[data-cookie-settings]').forEach((b) => b.addEventListener('click', () => {
    $$('dialog.legal[open]').forEach((d) => d.close());
    if (bar) { bar.hidden = false; const btn = bar.querySelector('[data-cookies="si"]'); btn && btn.focus(); }
  }));
  // si ya había aceptado, el mapa carga; si no ha elegido, se muestra el aviso tras la carga
  const saved = read();
  if (saved) apply(saved); else setTimeout(() => { if (bar && !read()) bar.hidden = false; }, 1800);

  /* ---- Casilla de privacidad obligatoria ---- */
  document.addEventListener('submit', (e) => {
    const chk = e.target.querySelector && e.target.querySelector('input[name="privacidad"]');
    if (!chk) return;
    const label = chk.closest('.consent');
    if (chk.checked) { label.classList.remove('is-error'); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    label.classList.add('is-error');
    chk.focus();
  }, true);
  $$('input[name="privacidad"]').forEach((c) => {
    c.addEventListener('change', () => c.closest('.consent').classList.toggle('is-error', !c.checked));
    c.addEventListener('invalid', () => c.closest('.consent').classList.add('is-error'));
  });
})();
