/* =========================================================
   Espacio Actúa — Recorrido guiado
   Un pequeño cerebro (el objeto protagonista) acompaña al
   visitante por un camino que se dibuja al hacer scroll, en
   zigzag por los márgenes de cada sección. Al final del camino
   se convierte en el botón «Reserva tu cita» y lleva de vuelta
   a la reserva. Solo en pantallas grandes.
   ========================================================= */
(function () {
  const root = document.querySelector('.journey');
  const orb = document.querySelector('.journey__orb');
  if (!root || !orb) return;
  const svg = root.querySelector('svg');
  const track = root.querySelector('.journey__track');
  const line = root.querySelector('.journey__line');
  const mq = window.matchMedia('(min-width: 901px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Secciones por las que pasa el recorrido (en orden)
  const STOPS = ['.manifesto', '.services', '.stats', '.ac', '.team', '.booking', '.keys', '.why', '.reviews', '.where', '.faq', '.contact'];

  let samples = [];   // puntos del camino: {x, y, len}
  let total = 0, startY = 0, endY = 0;
  const cur = { x: 0, y: 0, len: 0, a: 0 };
  let target = { x: 0, y: 0, len: 0 };
  let active = false, built = false;

  const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;

  function build() {
    active = mq.matches;
    root.style.display = active ? '' : 'none';
    orb.style.display = active ? '' : 'none';
    if (!active) return;

    const W = document.documentElement.clientWidth;
    const H = document.documentElement.scrollHeight;
    root.style.height = H + 'px';
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

    const gutter = Math.min(Math.max(W * .04, 16), 56);
    const left = Math.max(gutter * .55, 26), right = W - left;

    // Puntos: en cada sección baja por un margen; entre secciones cruza al otro lado
    const pts = [];
    const sections = STOPS.map((s) => document.querySelector(s)).filter(Boolean);
    sections.forEach((sec, i) => {
      const top = docTop(sec), h = sec.offsetHeight;
      const x = i % 2 === 0 ? right : left;
      pts.push([x, top + Math.min(90, h * .2)]);
      if (i < sections.length - 1) pts.push([x, top + h - Math.min(90, h * .2)]);
    });
    // final: dentro de la sección de contacto, a la derecha del título
    const contact = document.querySelector('.contact');
    const endPt = [W * .76, docTop(contact) + contact.offsetHeight - Math.min(220, contact.offsetHeight * .25)];
    pts.push(endPt);

    // Curva suave: tramos verticales rectos y cruces en forma de S
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const dy = (y1 - y0) * .5;
      d += ` C ${x0} ${y0 + dy}, ${x1} ${y1 - dy}, ${x1} ${y1}`;
    }
    track.setAttribute('d', d);
    line.setAttribute('d', d);
    total = line.getTotalLength();
    line.style.strokeDasharray = `${total} ${total}`;

    samples = [];
    const step = 6;
    for (let l = 0; l <= total; l += step) {
      const p = line.getPointAtLength(l);
      samples.push({ x: p.x, y: p.y, len: l });
    }
    const last = line.getPointAtLength(total);
    samples.push({ x: last.x, y: last.y, len: total });
    startY = pts[0][1]; endY = endPt[1];
    built = true;
    onScroll(true);
  }

  // Punto del camino a la altura del centro de la pantalla
  function pointForY(y) {
    if (y <= samples[0].y) return samples[0];
    // el camino siempre baja o va en horizontal: el primer punto que alcanza esa altura
    let maxY = -Infinity, idx = 0;
    for (let i = 0; i < samples.length; i++) { // lineal: pocas miles de muestras, barato
      if (samples[i].y > maxY) maxY = samples[i].y;
      if (maxY >= y) { idx = i; break; }
      idx = i;
    }
    return samples[idx];
  }

  function onScroll(jump) {
    if (!active || !built) return;
    const y = window.scrollY + window.innerHeight * .55;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    target = atBottom ? samples[samples.length - 1] : pointForY(Math.min(y, endY + 1));
    const visible = window.scrollY + window.innerHeight * .8 > startY;
    orb.classList.toggle('is-visible', visible);
    root.classList.toggle('is-visible', visible);
    orb.classList.toggle('is-end', target.len >= total - 2);
    if (jump === true) { cur.x = target.x; cur.y = target.y; cur.len = target.len; }
  }

  let lastT = 0;
  function tick(t) {
    requestAnimationFrame(tick);
    const dt = Math.min((t - lastT) / 1000 || .016, .1); lastT = t;
    if (!active || !built) return;
    // si el visitante salta muy lejos (menú, enlaces), el cerebro se adelanta para no quedarse atrás
    const far = window.innerHeight * 1.2;
    if (Math.abs(target.y - cur.y) > far) {
      const dir = Math.sign(target.y - cur.y);
      const p = pointForY(target.y - dir * far);
      cur.x = p.x; cur.y = p.y; cur.len = p.len;
    }
    const k = reduced ? 1 : 1 - Math.pow(1 - .12, dt * 60); // suavizado independiente de los fps
    cur.x += (target.x - cur.x) * k;
    cur.y += (target.y - cur.y) * k;
    cur.len += (target.len - cur.len) * k;
    const bob = reduced ? 0 : Math.sin(t / 600) * 4;
    orb.style.transform = `translate3d(${cur.x}px, ${cur.y + bob}px, 0) translate(-50%, -50%)`;
    orb.classList.toggle('on-left', cur.x < window.innerWidth / 2);
    line.style.strokeDashoffset = total - cur.len;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { clearTimeout(build.t); build.t = setTimeout(build, 200); });
  window.addEventListener('load', () => setTimeout(build, 300));
  if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', () => setTimeout(build, 50));
  mq.addEventListener ? mq.addEventListener('change', build) : mq.addListener(build);
  setTimeout(build, 800);
  requestAnimationFrame(tick);
})();
