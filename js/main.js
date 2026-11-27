/* =========================================================
   Espacio Actúa — interacciones y animaciones
   GSAP + ScrollTrigger + Lenis
   ========================================================= */
(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  let lenis = null;

  $('[data-year]').textContent = new Date().getFullYear();

  /* ---------- Equipo: biografías ---------- */
  const BIOS = {
    pilar: { name: 'Pilar Giménez', img: 'assets/img/pilar.jpg', body: [
      'Mi especialidad es la psicología clínica, sobre todo la terapia con adultos y de pareja. También imparto talleres de maternidad, crianza y bebés: educación emocional, rabietas o sueño. Hice el Máster de experto en psicopatología y salud en la UNED y varios cursos de especialización.',
      'En los últimos años me he centrado en la evaluación de las altas capacidades intelectuales y en tratar las dificultades que las acompañan, principalmente en niños y niñas. También trabajo con niños y adultos con alta sensibilidad (PAS) y colaboro con la Asociación Aragonesa de Altas Capacidades Intelectuales Sin Límites.',
      'Soy dialogante y empática: te escucharé, te apoyaré y te guiaré para conseguir tu objetivo, que también será el mío.'] },
    zulema: { name: 'Zulema Camarena', img: 'assets/img/zulema.jpg', body: [
      'He trabajado en contextos muy distintos: apoyo a personas con Asperger, jóvenes en riesgo de exclusión social en un centro YMCA, orientación laboral y una residencia de mayores.',
      'Mi forma de trabajar invita a cuestionar las creencias que nos frenan y a explorar las emociones y pensamientos que nos guían. Adapto mi estilo a cada persona, porque cada historia es única.',
      'Si buscas apoyo emocional o simplemente alguien con quien hablar, aquí tienes un espacio seguro y de confianza.'] },
    carlota: { name: 'Carlota Flores', img: 'assets/img/carlota.jpg', body: [
      'Graduada en Psicología por la UNED, con Máster en Psicología General Sanitaria (Universidad Alfonso X el Sabio) y Máster en Atención Temprana (Universidad Internacional de Valencia). Formación en trastornos en niños y adolescentes, ansiedad y depresión, duelo, mindfulness y autismo.',
      'Trabajo con niños, adolescentes y sus familias desde un enfoque cognitivo-conductual, con herramientas de la terapia humanista y sistémica.',
      'Creo mucho en la prevención, así que también doy formación a familias, docentes y otros profesionales.'] },
    estefania: { name: 'Estefanía Celdrán', img: 'assets/img/estefania.jpg', body: [
      'Estudié en la UNED y siempre he querido ayudar a los más pequeños y a los adolescentes. También he trabajado con personas con Alzheimer, acompañando a la vez a quien las cuida.',
      'Ahora me centro en una terapia más conductual con jóvenes que cargan con mucho a nivel familiar y emocional. Para mí la comunicación es clave, con los demás y con uno mismo.',
      'Estoy aquí para ayudarte a ti y a quienes viven contigo.'] }
  };
  const dlg = $('#bio');
  $$('[data-member]').forEach((b) => b.addEventListener('click', () => {
    const d = BIOS[b.dataset.member];
    const im = $('.bio__img img', dlg); im.src = d.img; im.alt = d.name;
    $('h3', dlg).textContent = d.name;
    $('.bio__body', dlg).innerHTML = d.body.map((p) => `<p>${p}</p>`).join('');
    dlg.showModal(); lenis && lenis.stop();
  }));
  $('.bio__close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => lenis && lenis.start());
  $('.bio__cta').addEventListener('click', () => dlg.close());

  /* ---------- Formulario → email ---------- */
  $('#cita-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const body = `Nombre: ${f.get('nombre')}\nTeléfono: ${f.get('telefono')}\nMotivo: ${f.get('servicio')}\n\n${f.get('mensaje') || ''}`;
    location.href = `mailto:info@espacioactua.com?subject=${encodeURIComponent('Primera cita · ' + f.get('servicio'))}&body=${encodeURIComponent(body)}`;
  });

  /* ---------- Menú ---------- */
  const burger = $('.burger');
  const menu = (open) => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    $('.menu').setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  burger.addEventListener('click', () => menu(!document.body.classList.contains('menu-open')));

  /* ---------- Terapias (acordeón) ---------- */
  $$('.t-item').forEach((it) => {
    const row = $('.t-row', it), body = $('.t-body', it);
    row.addEventListener('click', () => {
      const open = !it.classList.contains('is-open');
      it.classList.toggle('is-open', open);
      row.setAttribute('aria-expanded', open);
      if (hasGSAP) gsap.to(body, { height: open ? 'auto' : 0, duration: .6, ease: 'power3.inOut', onComplete: () => ScrollTrigger.refresh() });
      else body.style.height = open ? 'auto' : '0';
    });
  });

  /* ---------- 3D ---------- */
  let hero3d = null, contact3d = null;
  const webgl = window.THREE && window.Logo3D && Logo3D.supportsWebGL();
  const ready3d = webgl ? Promise.all([
    Logo3D.create($('.hero__canvas'), { x: .5, y: .02, scale: 2.05, mobileX: 0, mobileY: .74, mobileScale: 1.0 }).then((o) => { hero3d = o; }),
    Logo3D.create($('.contact__canvas'), { x: .62, y: .72, scale: 1.1, mobileX: 0, mobileY: -.02, mobileScale: 2.0, count: 8000, size: 16 }).then((o) => { contact3d = o; })
  ]).catch(() => {}) : Promise.resolve();
  ready3d.then(() => { if (!hero3d) document.documentElement.classList.add('no-webgl'); });

  /* ---------- Sin GSAP: todo visible ---------- */
  if (!hasGSAP) {
    $('.intro') && $('.intro').remove();
    ready3d.then(() => { if (hero3d) hero3d.form = 1; if (contact3d) contact3d.form = 1; });
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Scroll suave ---------- */
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ lerp: .1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault();
    if (document.body.classList.contains('menu-open')) menu(false);
    lenis ? lenis.scrollTo(t, { offset: -70, duration: 1.4 }) : t.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- Entrada ---------- */
  gsap.set('.hero__title .ln > span', { yPercent: 105 });
  gsap.set(['.hero__sub', '.hero__actions', '.hero__facts', '.header'], { autoAlpha: 0, y: 16 });
  const start = () => {
    const tl = gsap.timeline();
    tl.to('.intro__bar', { scaleX: 1, duration: reduced ? .1 : .9, ease: 'power2.inOut' })
      .to('.intro', { yPercent: -100, duration: .9, ease: 'power4.inOut' })
      .add(() => $('.intro') && $('.intro').remove())
      .to('.hero__title .ln > span', { yPercent: 0, duration: 1.1, stagger: .09, ease: 'power4.out' }, '-=.45')
      .to(['.header', '.hero__sub', '.hero__actions', '.hero__facts'], { autoAlpha: 1, y: 0, duration: .9, stagger: .07, ease: 'power3.out' }, '<.25');
    ready3d.then(() => {
      if (hero3d) gsap.to(hero3d, { form: 1, duration: reduced ? .1 : 2.6, ease: 'power2.out', delay: .9 });
    });
  };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);

  /* ---------- Hero: al bajar, el logo se deshace ---------- */
  ready3d.then(() => {
    if (hero3d) {
      ScrollTrigger.create({
        trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true,
        onUpdate: (s) => { if (s.progress > 0.001) { hero3d.form = 1 - s.progress * .85; hero3d.rot = s.progress * 1.4; } }
      });
    }
    if (contact3d) {
      ScrollTrigger.create({
        trigger: '.contact', start: 'top 85%', end: 'top 15%', scrub: true,
        onUpdate: (s) => { contact3d.form = s.progress; contact3d.rot = (1 - s.progress) * -1.2; }
      });
    }
  });
  gsap.to('.hero__text', { y: -80, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- Cabecera ---------- */
  const header = $('.header'), call = $('.call');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (s) => {
      const y = s.scroll();
      header.classList.toggle('is-solid', y > 30);
      header.classList.toggle('is-hidden', s.direction === 1 && y > 500 && !document.body.classList.contains('menu-open'));
      call.classList.toggle('is-visible', y > innerHeight * .7);
    }
  });

  /* ---------- Texto que entra por líneas ---------- */
  function splitLines(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
    const lines = [];
    let top = null;
    $$('.w', el).forEach((w) => {
      if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.textContent);
    });
    el.innerHTML = lines.map((l) => `<span class="rl"><span>${l.join(' ')}</span></span>`).join('');
  }
  const doSplit = () => $$('.reveal-lines').forEach((el) => {
    splitLines(el);
    gsap.from($$('.rl > span', el), { yPercent: 105, duration: 1.1, stagger: .08, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 82%' } });
  });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(doSplit);

  /* ---------- Entradas al hacer scroll ---------- */
  $$('.sec-head').forEach((h) => {
    gsap.from($('h2', h), { yPercent: 40, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  const up = (sel, trig, opts = {}) => gsap.from(sel, Object.assign({ y: 40, autoAlpha: 0, duration: 1, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: trig, start: 'top 85%' } }, opts));
  up('.t-item', '.t-list');
  up('.member', '.team__grid', { y: 70, stagger: .1 });
  up('.how__item', '.how__grid');
  up('.faq__list details', '.faq__list', { y: 20, stagger: .05 });
  up(['.ac__big', '.ac__col', '.ac__img'], '.ac__grid');
  up('.about__side', '.about__side');
  up(['.contact__data', '.form'], '.contact__cols');
  up(['.where__info', '.where__map'], '.where__grid');
  gsap.from('.contact__title', { yPercent: 25, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.contact', start: 'top 70%' } });

  /* ---------- Parallax de fotos ---------- */
  gsap.fromTo('.about__img img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about__img', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.about__img', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'power4.inOut', scrollTrigger: { trigger: '.about__img', start: 'top 85%' } });
  gsap.fromTo('.band__img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.band__cap', { y: 40, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.band', start: 'top 40%' } });
  gsap.fromTo('.ac__img', { rotate: -8 }, { rotate: 8, ease: 'none', scrollTrigger: { trigger: '.ac', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- Cursor ---------- */
  if (fine && !reduced) {
    const c = $('.cursor');
    const xTo = gsap.quickTo(c, 'x', { duration: .25, ease: 'power3' }), yTo = gsap.quickTo(c, 'y', { duration: .25, ease: 'power3' });
    addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); });
    $$('a, button, summary, .t-row').forEach((el) => {
      el.addEventListener('pointerenter', () => c.classList.add('is-big'));
      el.addEventListener('pointerleave', () => c.classList.remove('is-big'));
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
