/* =========================================================
   MULSA · Interacciones
   ========================================================= */
(() => {
  'use strict';

  /* ---------------------------------------------------------
     CONFIGURACIÓN: cambia aquí los datos de contacto y el envío
     del formulario. Ver README.md para activar el envío real.
     --------------------------------------------------------- */
  const CONFIG = {
    email: 'hola@mulsa.es',
    // Endpoint que recibe el formulario por POST (Formspree, Getform,
    // Netlify Forms, tu propio backend...). Si se deja vacío, el formulario
    // abre el programa de correo del visitante con el mensaje ya redactado.
    formEndpoint: ''
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  const body = document.body;

  root.classList.add('js');
  body.classList.add('is-loading');

  /* ---------- Datos de contacto desde CONFIG ---------- */
  $$('[data-config="email"]').forEach(a => { a.href = `mailto:${CONFIG.email}`; });
  $$('[data-config-text="email"]').forEach(el => { el.textContent = CONFIG.email; });
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Loader ---------- */
  const finishLoading = () => {
    if (body.classList.contains('is-loaded')) return;
    body.classList.remove('is-loading');
    body.classList.add('is-loaded');
  };
  window.addEventListener('load', () => setTimeout(finishLoading, reduceMotion ? 0 : 650));
  setTimeout(finishLoading, 2500); // seguridad si alguna imagen externa tarda

  /* ---------- Header: estado al hacer scroll + ocultar al bajar ---------- */
  const header = $('.header');
  const progress = $('.progress span');
  const stickyCta = $('.sticky-cta');
  const hero = $('.hero');
  const contact = $('#contacto');
  let lastY = window.scrollY;
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 40);
    if (!body.classList.contains('menu-open')) {
      header.classList.toggle('is-hidden', y > lastY && y > 500);
    }
    if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    // CTA fija en móvil: visible tras el hero y oculta en la sección de contacto
    if (stickyCta && hero && contact) {
      const pastHero = y > hero.offsetHeight * 0.8;
      const cRect = contact.getBoundingClientRect();
      const inContact = cRect.top < window.innerHeight && cRect.bottom > 0;
      stickyCta.classList.toggle('is-visible', pastHero && !inContact);
    }

    // Parallax sutil
    if (!reduceMotion) {
      $$('.parallax').forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const speed = parseFloat(el.dataset.speed) || 0.15;
        const offset = (r.top + r.height / 2 - window.innerHeight / 2) * speed;
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    }
    lastY = y;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  const toggle = $('.nav__toggle');
  const links = $('#nav-links');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    links.classList.toggle('is-open', open);
    body.classList.toggle('menu-open', open);
    if (open) header.classList.remove('is-hidden');
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('is-open')) setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 880 && links.classList.contains('is-open')) setMenu(false); });

  /* ---------- Enlace activo en la navegación ---------- */
  const navMap = new Map($$('.nav__links a[href^="#"]').map(a => [a.getAttribute('href').slice(1), a]));
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const link = navMap.get(entry.target.id);
      if (!link) return;
      if (entry.isIntersecting) {
        navMap.forEach(l => l.classList.remove('is-active'));
        link.classList.add('is-active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navMap.forEach((_, id) => { const s = document.getElementById(id); if (s) sectionObserver.observe(s); });

  /* ---------- Revelado progresivo ---------- */
  const revealEls = $$('.reveal');
  // Escalonado automático entre hermanos
  revealEls.forEach(el => {
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    const i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty('--rd', `${Math.min(i, 6) * 0.08}s`);
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
    const steps = $('.steps');
    if (steps) io.observe(steps);
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
    $('.steps')?.classList.add('is-visible');
  }

  /* ---------- Contadores ---------- */
  const counters = $$('[data-count]');
  const animateCount = el => {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target; return; }
    const dur = 1600;
    const start = performance.now();
    const step = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const countIO = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => { if (e.isIntersecting) { animateCount(e.target); obs.unobserve(e.target); } });
  }, { threshold: 0.6 });
  counters.forEach(c => countIO.observe(c));

  /* ---------- Efectos de puntero (solo escritorio) ---------- */
  if (finePointer && !reduceMotion) {
    // Halo que sigue al cursor
    const glow = $('.cursor-glow');
    let gx = 0, gy = 0, cx = 0, cy = 0, glowRaf = null;
    const glowLoop = () => {
      cx += (gx - cx) * 0.12; cy += (gy - cy) * 0.12;
      glow.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      glowRaf = (Math.abs(gx - cx) + Math.abs(gy - cy) > 0.5) ? requestAnimationFrame(glowLoop) : null;
    };
    window.addEventListener('pointermove', e => {
      gx = e.clientX; gy = e.clientY;
      if (!glowRaf) glowRaf = requestAnimationFrame(glowLoop);
    }, { passive: true });

    // Tarjetas con inclinación 3D y foco de luz
    $$('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });

    // Mockup del hero sigue al ratón
    const mock = $('.hero .tilt');
    if (mock) {
      hero.addEventListener('pointermove', e => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        mock.style.transform = `rotateY(${-12 + x * 10}deg) rotateX(${6 - y * 8}deg)`;
      });
      hero.addEventListener('pointerleave', () => { mock.style.transform = ''; });
    }

    // Botones magnéticos
    $$('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- Selector de precios ---------- */
  const switchBtns = $$('.switch__btn');
  const pill = $('.switch__pill');
  const movePill = btn => {
    if (!pill || !btn) return;
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.transform = `translateX(${btn.offsetLeft - 5}px)`;
  };
  const selectPlans = btn => {
    switchBtns.forEach(b => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
      b.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(b.getAttribute('aria-controls'));
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
      if (active) {
        panel.classList.remove('is-entering');
        void panel.offsetWidth; // reinicia la animación
        panel.classList.add('is-entering');
      }
    });
    movePill(btn);
  };
  switchBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => selectPlans(btn));
    btn.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = switchBtns[(i + (e.key === 'ArrowRight' ? 1 : -1) + switchBtns.length) % switchBtns.length];
      next.focus(); selectPlans(next);
    });
  });
  const initPill = () => movePill($('.switch__btn.is-active'));
  initPill();
  window.addEventListener('resize', initPill);
  document.fonts?.ready.then(initPill);

  /* ---------- Acordeón FAQ (uno abierto a la vez, con animación) ---------- */
  const accs = $$('.acc');
  accs.forEach(acc => {
    const summary = $('summary', acc);
    const content = $('.acc__body', acc);
    summary.addEventListener('click', e => {
      e.preventDefault();
      if (acc.dataset.animating) return;
      const opening = !acc.open;
      if (opening) accs.forEach(o => { if (o !== acc && o.open) closeAcc(o); });
      opening ? openAcc(acc) : closeAcc(acc);
    });
    function openAcc(el) {
      el.open = true;
      if (reduceMotion) return;
      const c = $('.acc__body', el);
      el.dataset.animating = '1';
      c.animate([{ height: '0px', opacity: 0 }, { height: `${c.scrollHeight}px`, opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' })
        .onfinish = () => delete el.dataset.animating;
    }
    function closeAcc(el) {
      const c = $('.acc__body', el);
      if (reduceMotion) { el.open = false; return; }
      el.dataset.animating = '1';
      c.animate([{ height: `${c.scrollHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.65,0,.35,1)' })
        .onfinish = () => { el.open = false; delete el.dataset.animating; };
    }
    void content;
  });

  /* ---------- Preselección del servicio/plan en el formulario ---------- */
  const form = $('#contact-form');
  const serviceSelect = $('#f-service');
  const toast = $('.toast');
  let toastTimer;
  const showToast = msg => {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
  };
  $$('[data-plan], [data-service]').forEach(el => {
    el.addEventListener('click', () => {
      const value = el.dataset.plan || el.dataset.service;
      const opt = [...serviceSelect.options].find(o => o.value === value || o.text === value);
      if (opt) {
        serviceSelect.value = opt.value;
        serviceSelect.closest('.field').classList.remove('is-invalid');
        $('.field__error', serviceSelect.closest('.field')).textContent = '';
        showToast(`Has elegido: ${opt.text}`);
      }
      // lleva el foco al primer campo tras el desplazamiento suave
      setTimeout(() => $('#f-name')?.focus({ preventScroll: true }), 700);
    });
  });

  /* ---------- Validación y envío del formulario ---------- */
  const messages = {
    nombre: 'Escribe tu nombre (mínimo 2 caracteres).',
    email: 'Introduce un email válido, p. ej. nombre@empresa.com.',
    telefono: 'Introduce un teléfono válido.',
    servicio: 'Elige qué necesitas.',
    mensaje: 'Cuéntanos un poco más (mínimo 10 caracteres).'
  };
  const validateField = input => {
    const field = input.closest('.field');
    if (!field) return true;
    const err = $('.field__error', field);
    if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) {
      input.setCustomValidity('email');
    } else {
      input.setCustomValidity('');
    }
    const ok = input.checkValidity();
    field.classList.toggle('is-invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    if (err) err.textContent = ok ? '' : (messages[input.name] || 'Revisa este campo.');
    return ok;
  };
  const inputs = $$('input:not([type=radio]):not([type=checkbox]):not([name=website]), textarea, select', form);
  inputs.forEach(input => {
    input.addEventListener('blur', () => { if (input.value || input.closest('.field').classList.contains('is-invalid')) validateField(input); });
    input.addEventListener('input', () => { if (input.closest('.field').classList.contains('is-invalid')) validateField(input); });
    input.addEventListener('change', () => validateField(input));
  });
  const privacy = $('#f-privacy');
  const privacyErr = $('.field__error--check');
  privacy.addEventListener('change', () => { if (privacy.checked) privacyErr.textContent = ''; });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    let valid = true;
    let firstInvalid = null;
    inputs.forEach(i => { if (!validateField(i)) { valid = false; firstInvalid ||= i; } });
    if (!privacy.checked) {
      valid = false;
      privacyErr.textContent = 'Necesitamos tu consentimiento para responderte.';
      firstInvalid ||= privacy;
    }
    if (!valid) { firstInvalid.focus(); return; }

    const data = new FormData(form);
    if (data.get('website')) return; // bot detectado (campo trampa)
    data.delete('website');

    form.classList.add('is-sending');
    const successText = $('.form__success-text');
    try {
      if (CONFIG.formEndpoint) {
        const res = await fetch(CONFIG.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        successText.textContent = 'Gracias. Te responderemos en menos de 24 horas laborables con los siguientes pasos.';
      } else {
        // Alternativa sin servidor: abre el correo del visitante con todo redactado
        const lines = [
          `Nombre: ${data.get('nombre')}`,
          `Email: ${data.get('email')}`,
          `Teléfono: ${data.get('telefono') || '-'}`,
          `Empresa / web: ${data.get('empresa') || '-'}`,
          `Servicio: ${data.get('servicio')}`,
          `Presupuesto: ${data.get('presupuesto') || 'Sin indicar'}`,
          '',
          `${data.get('mensaje')}`
        ];
        const subject = `Solicitud de propuesta · ${data.get('servicio')}`;
        window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
        await new Promise(r => setTimeout(r, 600));
        successText.textContent = 'Se ha abierto tu programa de correo con la solicitud ya redactada. Solo tienes que pulsar «Enviar» y te responderemos en menos de 24 horas laborables.';
      }
      $('.form__success', form).hidden = false;
      $('#form-reset').focus();
    } catch (err) {
      showToast('No se pudo enviar. Inténtalo de nuevo o escríbenos por email.');
      console.error(err);
    } finally {
      form.classList.remove('is-sending');
    }
  });

  $('#form-reset').addEventListener('click', () => {
    form.reset();
    $$('.is-invalid', form).forEach(f => f.classList.remove('is-invalid'));
    $('.form__success', form).hidden = true;
    $('#f-name').focus();
  });

  /* ---------- Modales legales ---------- */
  const modal = $('#modal');
  const modalContent = $('#modal-content');
  const legal = {
    legal: `<h2>Aviso legal</h2>
      <p>En cumplimiento de la Ley 34/2002 de Servicios de la Sociedad de la Información (LSSI-CE), se informa de los datos del titular de este sitio web:</p>
      <h3>Titular</h3><p>[Razón social] · NIF/CIF: [Número] · Domicilio: [Dirección completa] · Email: ${CONFIG.email}</p>
      <h3>Propiedad intelectual</h3><p>Los contenidos, diseño y código de este sitio son propiedad de Mulsa o de sus licenciantes. Queda prohibida su reproducción sin autorización.</p>
      <h3>Responsabilidad</h3><p>Mulsa no se responsabiliza del uso que terceros hagan de la información publicada ni de los contenidos de sitios enlazados.</p>`,
    privacy: `<h2>Política de privacidad</h2>
      <p>Tratamos tus datos conforme al Reglamento (UE) 2016/679 (RGPD) y la LOPDGDD.</p>
      <h3>Responsable</h3><p>[Razón social] · ${CONFIG.email}</p>
      <h3>Finalidad</h3><p>Responder a tu solicitud y enviarte la propuesta comercial que nos pides. No enviaremos publicidad sin tu consentimiento.</p>
      <h3>Legitimación</h3><p>Tu consentimiento al enviar el formulario.</p>
      <h3>Conservación</h3><p>Mientras dure la relación comercial o hasta que solicites su supresión.</p>
      <h3>Derechos</h3><p>Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a ${CONFIG.email}. También puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>`,
    cookies: `<h2>Política de cookies</h2>
      <p>Este sitio no instala cookies propias de seguimiento ni publicidad. Solo se cargan tipografías e imágenes de proveedores externos (Google Fonts y Unsplash) necesarias para mostrar la página.</p>
      <p>Si en el futuro se añaden herramientas de analítica, se solicitará tu consentimiento previamente mediante un aviso de cookies.</p>`
  };
  $$('[data-modal]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    modalContent.innerHTML = legal[a.dataset.modal] || '';
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
  }));
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('[data-close]')) modal.close();
  });
})();
