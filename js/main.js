/* =========================================================
   Espacio Actúa — Interacciones y animaciones
   GSAP + ScrollTrigger + Lenis (scroll suave)
   ========================================================= */
(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  $('[data-year]').textContent = new Date().getFullYear();

  /* ---------- Bios del equipo ---------- */
  const BIOS = {
    pilar: {
      name: 'Pilar Giménez', img: 'assets/img/pilar.jpg',
      body: [
        'Mi especialidad es la psicología clínica, en especial la terapia con adultos y de pareja. También realizo talleres sobre maternidad, crianza y bebés: inteligencia y educación emocional, rabietas o sueño. Realicé el Máster de experto en psicopatología y salud en la UNED, además de diferentes cursos de especialización.',
        'En los últimos años me he especializado en la evaluación de las altas capacidades intelectuales y en el tratamiento de las dificultades asociadas, principalmente en niños y niñas. También trabajo con niños, niñas y adultos con alta sensibilidad (PAS), y colaboro con la Asociación Aragonesa de Altas Capacidades Intelectuales Sin Límites.',
        'En mí encontrarás una profesional dialogante y empática, que te escuchará, apoyará y guiará para conseguir tu objetivo, nuestro objetivo.'
      ]
    },
    zulema: {
      name: 'Zulema Camarena', img: 'assets/img/zulema.jpg',
      body: [
        'Soy psicóloga con una trayectoria en contextos muy variados: apoyo a personas con Asperger, trabajo con jóvenes en riesgo de exclusión social en un centro YMCA, orientación laboral y colaboración en una residencia de la tercera edad.',
        'Mi enfoque invita a cada persona a cuestionar y desmitificar sus creencias, explorando las emociones y pensamientos que nos guían. Adapto mi estilo a cada persona, porque cada historia es única.',
        'Ofrezco un espacio seguro y de confianza. Si buscas apoyo emocional o simplemente alguien con quien hablar, estaré encantada de acompañarte.'
      ]
    },
    carlota: {
      name: 'Carlota Flores', img: 'assets/img/carlota.jpg',
      body: [
        'Graduada en Psicología por la UNED, con Máster en Psicología General Sanitaria (Universidad Alfonso X el Sabio) y Máster en Atención Temprana (Universidad Internacional de Valencia). Formación especializada en trastornos psicológicos en niños y adolescentes, ansiedad y depresión, duelo, mindfulness y autismo.',
        'Trabajo con niños, adolescentes y sus familias desde una perspectiva cognitivo-conductual, con herramientas de terapia humanista y sistémica, para comprender sus emociones, fortalecer sus habilidades de afrontamiento y mejorar su calidad de vida.',
        'Creo en la psicoeducación y la prevención: también participo en formación para familias, docentes y otros profesionales.'
      ]
    },
    estefania: {
      name: 'Estefanía Celdrán', img: 'assets/img/estefania.jpg',
      body: [
        'Estudié en la UNED y mi objetivo siempre ha sido ayudar a los más pequeños y a los adolescentes. También he trabajado con personas diagnosticadas de Alzheimer, acompañando a la vez al cuidador principal.',
        'Últimamente me centro en una terapia más conductual dirigida a jóvenes con gran carga familiar y emocional. Creo en el peso de la comunicación al relacionarnos con los demás y con nosotros mismos.',
        'Estoy aquí para ayudarte a ti y a las personas que viven contigo. Juntos conseguiremos herramientas para superar lo que te hace daño o no te deja avanzar.'
      ]
    }
  };
  const dialog = $('#bio');
  $$('[data-member]').forEach((btn) => btn.addEventListener('click', () => {
    const d = BIOS[btn.dataset.member];
    dialog.dataset.member = btn.dataset.member;
    $('.bio__img img', dialog).src = d.img;
    $('.bio__img img', dialog).alt = d.name;
    $('h3', dialog).textContent = d.name;
    $('.bio__body', dialog).innerHTML = d.body.map((p) => `<p>${p}</p>`).join('');
    dialog.showModal();
    document.body.classList.add('dialog-open');
    // la ficha se pinta por encima de todo: el puntero se mete dentro para seguir viéndose
    const cur = $('.cursor'); if (cur) dialog.appendChild(cur);
    lenis && lenis.stop();
  }));
  $('.bio__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    const cur = $('.cursor'); if (cur) document.body.appendChild(cur);
    lenis && lenis.start();
  });
  $('.bio__cta').addEventListener('click', () => { dialog.close(); window.EA_selectPro && window.EA_selectPro(dialog.dataset.member); });

  /* ---------- Formulario → email preparado ---------- */
  // Las solicitudes de cita llegan por email a esta dirección (servicio gratuito FormSubmit)
  const CITA_EMAIL = 'juanmartmul@gmail.com';
  window.EA_CITA_EMAIL = CITA_EMAIL;
  const form = $('#cita-form');
  const formNote = $('.form__legal', form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const btn = $('button[type="submit"]', form);
    const label = $('span', btn);
    const original = label.textContent;
    const subject = 'Solicitud de primera cita · ' + f.get('servicio');
    const body = `Nombre: ${f.get('nombre')}\nTeléfono: ${f.get('telefono')}\nServicio: ${f.get('servicio')}\n\n${f.get('mensaje') || ''}`;
    btn.disabled = true;
    label.textContent = 'Enviando…';
    try {
      // 1) Se apunta en la hoja de reservas (Google Sheets), que además avisa por email
      let sheetOk = false;
      if (window.EA_SHEET_URL) {
        try {
          const now = new Date();
          const pad = (n) => String(n).padStart(2, '0');
          const res = await fetch(window.EA_SHEET_URL, {
            method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              pro: 'Sin elegir (formulario de contacto)',
              fecha: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
              dia: 'Pide que le llamen',
              hora: `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`,
              nombre: f.get('nombre'), telefono: f.get('telefono'), email: '',
              modalidad: '—', motivo: f.get('servicio') + (f.get('mensaje') ? ' — ' + f.get('mensaje') : '')
            })
          });
          const data = await res.json();
          sheetOk = !!(data && data.ok);
        } catch (e) { console.warn('La hoja no respondió; se envía por email.', e); }
      }
      // 2) Si no hay hoja o falla, se envía por email
      if (!sheetOk) {
        const res = await fetch(`https://formsubmit.co/ajax/${CITA_EMAIL}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            _subject: subject, _template: 'table', _captcha: 'false',
            Nombre: f.get('nombre'), Teléfono: f.get('telefono'), Servicio: f.get('servicio'), Mensaje: f.get('mensaje') || '—'
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || 'Error al enviar');
      }
      form.reset();
      label.textContent = '¡Solicitud enviada!';
      formNote.textContent = 'Gracias. Hemos recibido tu solicitud y te llamaremos lo antes posible.';
      formNote.classList.add('is-ok');
      setTimeout(() => { label.textContent = original; btn.disabled = false; }, 5000);
    } catch (err) {
      // Si el envío directo falla (sin conexión, o abriendo el archivo sin servidor), se abre el correo preparado
      label.textContent = original;
      btn.disabled = false;
      window.location.href = `mailto:${CITA_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  });

  /* ---------- Menú móvil ---------- */
  const burger = $('.burger');
  const toggleMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    $('.menu').setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  burger.addEventListener('click', () => toggleMenu(!document.body.classList.contains('menu-open')));

  /* ---------- FAQ con altura animada ---------- */
  $$('.faq__item').forEach((d) => {
    const s = $('summary', d), body = $('.faq__body', d);
    s.addEventListener('click', (e) => {
      if (!hasGSAP || reduced) return;
      e.preventDefault();
      if (d.open) {
        gsap.to(body, { height: 0, duration: .5, ease: 'power3.inOut', onComplete: () => { d.open = false; body.style.height = ''; ScrollTrigger.refresh(); } });
      } else {
        d.open = true;
        gsap.fromTo(body, { height: 0 }, { height: body.scrollHeight, duration: .6, ease: 'power3.out', onComplete: () => { body.style.height = ''; ScrollTrigger.refresh(); } });
      }
    });
  });

  /* ---------- 3D ---------- */
  let hero3d = null;
  // En móvil el lienzo 3D ocupa solo el hueco libre encima del texto,
  // así la forma nunca tapa el titular, sea cual sea la altura de la pantalla.
  const fitHeroCanvas = () => {
    const hero = $('.hero'), eb = $('.hero__eyebrow');
    if (!hero || !eb) return;
    // offsetTop no incluye las transformaciones de las animaciones
    const free = eb.offsetParent.offsetTop + eb.offsetTop - 12;
    hero.style.setProperty('--free', Math.max(free, 120) + 'px');
  };
  fitHeroCanvas();
  window.addEventListener('resize', fitHeroCanvas);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitHeroCanvas(); window.dispatchEvent(new Event('resize')); });
  const webgl = window.THREE && window.EA3D && EA3D.supportsWebGL();
  if (webgl) {
    hero3d = EA3D.createBlob($('.hero__canvas'), { offsetX: .5, radius: 1.25, scale: .62, mobileX: 0, mobileY: -.02, mobileScale: .5 });
    EA3D.createBlob($('.contact__canvas'), { dark: 1, offsetX: .58, offsetY: .55, radius: 1.25, scale: .42, mobileY: -.02, mobileScale: .6 });
  }
  if (!hero3d) document.documentElement.classList.add('no-webgl');
  // cabecera y cursor en claro mientras se ve la portada oscura
  new IntersectionObserver(([en]) => document.body.classList.toggle('on-hero', en.isIntersecting), { rootMargin: '-70px 0px -90% 0px' }).observe($('.hero'));

  /* ---------- Sin GSAP: mostrar todo y salir ---------- */
  let lenis = null;
  if (!hasGSAP) {
    $('.loader') && $('.loader').remove();
    document.body.classList.remove('is-loading');
    $$('.reveal-img').forEach((el) => { el.style.clipPath = 'none'; });
    hero3d && hero3d.setIntro(1);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Scroll suave ---------- */
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ lerp: .09, wheelMultiplier: 1 });
    window.EA_lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = $(id);
    if (!target) return;
    e.preventDefault();
    if (document.body.classList.contains('menu-open')) toggleMenu(false);
    if (lenis) lenis.scrollTo(target, { offset: -40, duration: 1.6 });
    else target.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- Split de palabras ---------- */
  $$('.split-words').forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
  });

  /* ---------- Loader + intro ---------- */
  const intro = () => {
    const tl = gsap.timeline();
    tl.set('.hero__title .line > span', { yPercent: 110 })
      .set(['.hero__eyebrow', '.hero__lead', '.hero__ctas', '.header', '.hero__scroll'], { autoAlpha: 0, y: 20 });

    const counter = { v: 0 };
    tl.to(counter, {
      v: 100, duration: reduced ? .1 : 1.6, ease: 'power2.inOut',
      onUpdate: () => { const c = $('[data-count]'); if (c) c.textContent = Math.round(counter.v); }
    })
      .to('.loader__inner', { autoAlpha: 0, y: -30, duration: .5, ease: 'power3.in' })
      .to('.loader__curtain', { scaleY: 1, duration: .7, ease: 'power4.inOut' }, '<.1')
      .set('.loader', { backgroundColor: 'transparent' })
      .to('.loader__curtain', { scaleY: 0, transformOrigin: 'top', duration: .8, ease: 'power4.inOut' })
      .add(() => { document.body.classList.remove('is-loading'); $('.loader') && $('.loader').remove(); })
      .to('.hero__title .line > span', { yPercent: 0, duration: 1.3, stagger: .1, ease: 'expo.out' }, '-=.45')
      .to(['.header', '.hero__eyebrow', '.hero__lead', '.hero__ctas', '.hero__scroll'], { autoAlpha: 1, y: 0, duration: 1, stagger: .08, ease: 'power3.out' }, '<.3');
    if (hero3d) {
      const o = { v: 0 };
      tl.to(o, { v: 1, duration: 2.2, ease: 'expo.out', onUpdate: () => hero3d.setIntro(o.v) }, '-=2');
    }
  };
  if (document.readyState === 'complete') intro(); else window.addEventListener('load', intro);

  /* ---------- Hero: parallax de salida ---------- */
  ScrollTrigger.create({
    trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true,
    onUpdate: (s) => hero3d && hero3d.setScroll(s.progress)
  });
  gsap.to('.hero__content', { yPercent: 25, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- Header que se esconde ---------- */
  const header = $('.header'), mcta = $('.mobile-cta');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (s) => {
      const y = s.scroll();
      header.classList.toggle('is-scrolled', y > 40);
      header.classList.toggle('is-hidden', s.direction === 1 && y > 600 && !document.body.classList.contains('menu-open'));
      mcta.classList.toggle('is-visible', y > window.innerHeight * .8);
    }
  });

  /* ---------- Marquee infinito que reacciona a la velocidad ---------- */
  const track = $('.marquee__track');
  track.innerHTML += track.innerHTML;
  const mq = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (s) => {
      const v = gsap.utils.clamp(-6, 6, s.getVelocity() / 300);
      gsap.to(mq, { timeScale: s.direction === 1 ? 1 + Math.abs(v) : -1 - Math.abs(v), duration: .2, overwrite: true });
      gsap.to(mq, { timeScale: s.direction === 1 ? 1 : -1, duration: 1.2, delay: .2 });
    }
  });

  /* ---------- Manifiesto palabra a palabra ---------- */
  gsap.to('.manifesto__text .w', {
    opacity: 1, stagger: .05, ease: 'none',
    scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 45%', scrub: true }
  });

  /* ---------- Imagen que se abre ---------- */
  gsap.to('.reveal-img', { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '.reveal-img', start: 'top 90%', end: 'center 55%', scrub: true } });
  gsap.fromTo('.reveal-img img', { scale: 1.3, yPercent: -8 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.reveal-img', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- Títulos y bloques que aparecen ---------- */
  $$('.h2, .lead, .eyebrow:not(.hero__eyebrow), .ac__list li, .why__item, .faq__item, .contact__card, .stat, .ac__note, .reviews__score, .reviews__actions, .where address, .where__info .btn, .where__map').forEach((el) => {
    gsap.from(el, { y: 50, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.from('.contact__title .line > span', { yPercent: 110, duration: 1.3, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.contact__title', start: 'top 80%' } });

  /* ---------- Contadores ---------- */
  $$('.stat__num[data-to]').forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.to, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => { el.textContent = Math.round(o.v); } });
  });

  /* ---------- Altas capacidades ---------- */
  gsap.fromTo('.ac__img', { rotate: -12, scale: .85 }, { rotate: 6, scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.ac', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- Equipo: entrada en cascada ---------- */
  gsap.from('.member', { y: 120, autoAlpha: 0, rotateX: -18, duration: 1.4, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.team__grid', start: 'top 85%' } });

  /* ---------- Parallax de imagen + cita ---------- */
  gsap.fromTo('.parallax__img', { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.parallax', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.parallax__quote p', { y: 80, autoAlpha: 0, scale: .95, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.parallax', start: 'top 55%' } });

  /* ---------- Cartas apiladas (4 claves) ---------- */
  const keys = $$('.key');
  keys.forEach((k, i) => {
    k.style.setProperty('--i', i);
    if (i === keys.length - 1) return;
    gsap.to(k, {
      scale: 1 - (keys.length - i) * .03, filter: 'brightness(.85)', ease: 'none',
      scrollTrigger: { trigger: keys[i + 1], start: 'top bottom', end: 'top 30%', scrub: true }
    });
  });

  /* ---------- Servicios: scroll horizontal (escritorio) ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const tr = $('.services__track');
    const dist = () => tr.scrollWidth + tr.offsetLeft - window.innerWidth;
    const tween = gsap.to(tr, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.services__pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    $$('.card', tr).forEach((c) => {
      gsap.fromTo(c, { rotateY: -14, z: -80 }, {
        rotateY: 0, z: 0, ease: 'none',
        scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left right', end: 'center center', scrub: true }
      });
    });
    gsap.to('.services__head', { xPercent: -30, autoAlpha: .15, ease: 'none', scrollTrigger: { trigger: '.services__pin', start: 'top top', end: () => '+=' + dist() * .6, scrub: true } });
  });
  mm.add('(max-width: 900px)', () => {
    $$('.card').forEach((c) => gsap.from(c, { y: 80, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 90%' } }));
  });

  /* ---------- Interacciones de puntero (solo escritorio) ---------- */
  if (finePointer && !reduced) {
    // Cursor
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__label');
    const dx = gsap.quickTo(dot, 'x', { duration: .1 }), dy = gsap.quickTo(dot, 'y', { duration: .1 });
    const rx = gsap.quickTo(ring, 'x', { duration: .5, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .5, ease: 'power3' });
    window.addEventListener('pointermove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    $$('[data-cursor]').forEach((el) => {
      el.addEventListener('pointerenter', () => { label.textContent = el.dataset.cursor; cur.classList.add('is-hover'); });
      el.addEventListener('pointerleave', () => cur.classList.remove('is-hover'));
    });
    $$('a:not([data-cursor]), button:not([data-cursor]), summary').forEach((el) => {
      el.addEventListener('pointerenter', () => gsap.to(ring, { scale: 1.5, duration: .3 }));
      el.addEventListener('pointerleave', () => gsap.to(ring, { scale: 1, duration: .3 }));
    });

    // Botones magnéticos
    $$('.magnetic').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1, .4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .3);
        yTo((e.clientY - r.top - r.height / 2) * .4);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

    // Inclinación 3D
    $$('.tilt').forEach((el) => {
      const max = el.classList.contains('member') ? 8 : 10;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        gsap.to(el, { rotateY: px * max * 2, rotateX: -py * max * 2, transformPerspective: 1000, duration: .6, ease: 'power3.out' });
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 1, ease: 'elastic.out(1, .5)' }));
    });
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
