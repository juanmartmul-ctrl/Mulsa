/* =========================================================
   Espacio Actúa — Logo en partículas 3D (Three.js)
   El icono del logo (la cabeza de colores) se reconstruye con
   miles de puntos. Cada color vive en una capa de profundidad
   distinta, así que al girar con el ratón se ve en 3D.
   ========================================================= */
(function () {
  // Icono del logo embebido: así funciona también abriendo el archivo sin servidor
  const LOGO_SRC = 'data:image/png;base64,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';

  const VERT = /* glsl */`
    uniform float uTime; uniform float uForm; uniform float uSize; uniform float uPR;
    uniform vec3 uMouse; uniform float uMouseOn;
    attribute vec3 aScatter; attribute vec3 aColor; attribute float aRand;
    varying vec3 vColor; varying float vAlpha;
    void main(){
      float e = clamp(uForm * 1.25 - aRand * .25, 0.0, 1.0);
      e = e < .5 ? 4.0*e*e*e : 1.0 - pow(-2.0*e + 2.0, 3.0) / 2.0;
      vec3 p = mix(aScatter, position, e);
      // respiración suave
      p.x += sin(uTime * .8 + aRand * 40.0) * .012;
      p.y += cos(uTime * .7 + aRand * 30.0) * .012;
      p.z += sin(uTime * .5 + aRand * 20.0) * .03;
      // el ratón aparta las partículas
      vec2 d = p.xy - uMouse.xy;
      float dist = length(d);
      float f = smoothstep(.17, 0.0, dist) * uMouseOn;
      p.xy += normalize(d + 1e-4) * f * .07;
      p.z  += f * .25;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = uSize * uPR * (.55 + aRand * .9) * (1.0 / -mv.z);
      vColor = aColor;
      vAlpha = .55 + .45 * e;
    }`;
  const FRAG = /* glsl */`
    varying vec3 vColor; varying float vAlpha;
    void main(){
      vec2 c = gl_PointCoord - .5;
      float r = length(c);
      if (r > .5) discard;
      float a = smoothstep(.5, .32, r) * vAlpha;
      gl_FragColor = vec4(vColor, a);
    }`;

  function loadImage(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  }

  // Capa de profundidad para cada color del logo
  function depthFor(r, g, b) {
    if (g > 140 && r < 120 && b > 120) return -.42;   // aro turquesa (detrás)
    if (r > 200 && g < 60) return -.18;               // magenta
    if (r > 200 && g > 170 && b < 80) return .02;     // amarillo
    if (r > 200 && g > 90 && g < 170) return .14;     // naranja
    if (g > 160 && r > 110 && b < 90) return .34;     // cabeza verde (delante)
    return 0;
  }

  async function sample(count) {
    const img = await loadImage(LOGO_SRC);
    const S = 220;
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    const ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0, S, S);
    const data = ctx.getImageData(0, 0, S, S).data;
    const pix = [];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      if (data[i + 3] > 150) pix.push([x, y, data[i], data[i + 1], data[i + 2]]);
    }
    const out = [];
    for (let k = 0; k < count; k++) {
      const p = pix[(Math.random() * pix.length) | 0];
      out.push(p);
    }
    return { pts: out, S };
  }

  async function create(canvas, opts) {
    opts = Object.assign({ count: 14000, size: 22, scale: 2.6, x: .5, y: 0, mobileX: 0, mobileY: 1.1, mobileScale: 1.5, interactive: true, form: 0 }, opts);
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
    catch (e) { return null; }
    const PR = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(PR);

    const mobileCount = window.innerWidth < 760 ? Math.round(opts.count * .55) : opts.count;
    let sampled;
    try { sampled = await sample(mobileCount); } catch (e) { return null; }
    const { pts, S } = sampled;
    const N = pts.length;
    const pos = new Float32Array(N * 3), sc = new Float32Array(N * 3), col = new Float32Array(N * 3), rnd = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const [x, y, r, g, b] = pts[i];
      pos[i * 3] = (x / S - .5) + (Math.random() - .5) * .006;
      pos[i * 3 + 1] = -(y / S - .5) + (Math.random() - .5) * .006;
      pos[i * 3 + 2] = depthFor(r, g, b) * .5 + (Math.random() - .5) * .05;
      // posición dispersa: una nube amplia
      const R = 1.2 + Math.random() * 2.2, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      sc[i * 3] = R * Math.sin(ph) * Math.cos(th);
      sc[i * 3 + 1] = R * Math.sin(ph) * Math.sin(th);
      sc[i * 3 + 2] = R * Math.cos(ph) - .5;
      const c = new THREE.Color(`rgb(${r},${g},${b})`);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      rnd[i] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aScatter', new THREE.BufferAttribute(sc, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
    const uniforms = {
      uTime: { value: 0 }, uForm: { value: opts.form }, uSize: { value: opts.size }, uPR: { value: PR },
      uMouse: { value: new THREE.Vector3(9, 9, 0) }, uMouseOn: { value: 0 }
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false });
    const points = new THREE.Points(geo, mat);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 50);
    camera.position.z = 5;
    const group = new THREE.Group();
    group.add(points);
    scene.add(group);

    let mobile = false;
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      mobile = w < 760;
      const halfH = Math.tan(THREE.MathUtils.degToRad(16)) * 5, halfW = halfH * camera.aspect;
      group.position.set(mobile ? opts.mobileX * halfW : opts.x * halfW, mobile ? opts.mobileY : opts.y, 0);
      group.scale.setScalar(mobile ? opts.mobileScale : opts.scale);
    }
    resize();
    window.addEventListener('resize', resize);

    // ratón → plano z=0 del grupo
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
    const st = { tx: 0, ty: 0, mx: 0, my: 0, on: 0, onT: 0, visible: true, extraRot: 0 };
    if (opts.interactive) {
      window.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        st.tx = Math.max(-1, Math.min(1, ndc.x)); st.ty = Math.max(-1, Math.min(1, ndc.y));
        ray.setFromCamera(ndc, camera);
        if (ray.ray.intersectPlane(plane, hit)) {
          group.worldToLocal(hit);
          uniforms.uMouse.value.copy(hit);
          st.onT = Math.abs(ndc.x) < 1.1 && Math.abs(ndc.y) < 1.1 ? 1 : 0;
        }
      });
      canvas.parentElement.addEventListener('pointerleave', () => { st.onT = 0; });
    }
    new IntersectionObserver(([en]) => { st.visible = en.isIntersecting; }).observe(canvas);

    const clock = new THREE.Clock();
    (function tick() {
      requestAnimationFrame(tick);
      if (!st.visible) return;
      const t = clock.getElapsedTime();
      uniforms.uTime.value = t;
      st.mx += (st.tx - st.mx) * .05; st.my += (st.ty - st.my) * .05;
      st.on += (st.onT - st.on) * .06; uniforms.uMouseOn.value = st.on;
      group.rotation.y = Math.sin(t * .35) * .22 + st.mx * .55 + st.extraRot;
      group.rotation.x = Math.cos(t * .3) * .08 - st.my * .35;
      renderer.render(scene, camera);
    })();

    return {
      set form(v) { uniforms.uForm.value = v; },
      get form() { return uniforms.uForm.value; },
      set rot(v) { st.extraRot = v; },
      uniforms
    };
  }

  function supportsWebGL() {
    try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); }
    catch (e) { return false; }
  }

  window.Logo3D = { create, supportsWebGL };
})();
