/* =========================================================
   Espacio Actúa — Cerebro 3D realista (Three.js)
   Cerebro humano generado en tiempo real:
   - Forma: hemisferios, lóbulos temporales, cerebelo y tronco.
   - Pliegues calculados por píxel (relieve nítido), con sombra
     en el fondo de los surcos y vasos sanguíneos finos.
   - Vista de perfil, gira suavemente con el ratón y el scroll.
   ========================================================= */
(function () {
  const NOISE = /* glsl */`
    vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
    vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
    float snoise(vec3 v){
      const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
      vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
      vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
      vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
      i=mod289(i);
      vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
      float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
      vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
      vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
      vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
      vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
      vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
      vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
      vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
      p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
      vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
      return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
    }`;

  // Relieve de la superficie. uPart: 0 = cerebro, 1 = cerebelo, 2 = tronco
  const FIELD = /* glsl */`
    uniform float uPart;
    float field(vec3 s, out float sulcus, out float vein){
      vein = 0.0;
      if (uPart < .5) {
        vec3 q = s * vec3(1.0, 1.15, .9);
        q += vec3(snoise(q * 1.3 + 3.1), snoise(q * 1.3 + 7.7), snoise(q * 1.3 + 11.3)) * .22;
        float a = abs(snoise(q * 2.7 + vec3(1.7, 0.0, 4.2)));
        float b = abs(snoise(q * 4.2 + vec3(9.1, 3.3, 0.5)));
        float s1 = 1.0 - smoothstep(0.0, .15, a);
        float s2 = (1.0 - smoothstep(0.0, .12, b)) * smoothstep(.15, .35, a);
        float g1 = sqrt(smoothstep(0.0, .42, a));
        // cisura entre hemisferios
        float fis = exp(-pow(s.x / .06, 2.0)) * smoothstep(-.25, .35, s.y);
        // cisura lateral (Silvio) y surco central (Rolando)
        float side = smoothstep(.35, .75, abs(s.x));
        float wob = snoise(s * 3.0) * .03;
        float latY = -.12 - .25 * s.z;
        float lat = exp(-pow((s.y - latY + wob) / .065, 2.0)) * side * smoothstep(-.55, -.25, s.z) * smoothstep(.85, .45, s.z);
        float cen = exp(-pow((s.z - (.02 + .16 * s.y) + wob) / .042, 2.0)) * smoothstep(-.08, .25, s.y) * smoothstep(.02, .15, abs(s.x));
        cen *= smoothstep(latY + .05, latY + .18, s.y);
        sulcus = max(max(max(s1, s2 * .45), fis), max(lat, cen * .9));
        // vasos sanguíneos finos, sobre todo cerca de los surcos
        float vn = abs(snoise(q * 1.9 + vec3(20.0, 5.0, 8.0)));
        float vn2 = abs(snoise(q * 3.4 + vec3(2.0, 15.0, 1.0)));
        vein = (1.0 - smoothstep(0.0, .05, vn)) * smoothstep(.15, .7, s1 + lat) + vn2 * 0.0;
        vein = clamp(vein, 0.0, 1.0);
        return g1 * .035 - s1 * .058 - s2 * .016 - fis * .20 - lat * .075 - cen * .05;
      } else if (uPart < 1.5) {
        float l = sin(s.y * 52.0 + snoise(s * 4.0) * 1.6);
        sulcus = smoothstep(.45, 1.0, l);
        float fis = exp(-pow(s.x / .06, 2.0)) * .6;
        sulcus = max(sulcus, fis);
        return -smoothstep(.45, 1.0, l) * .02 - fis * .05;
      }
      sulcus = 0.0;
      return 0.0;
    }`;

  const VERT = NOISE + FIELD + /* glsl */`
    uniform float uTime; uniform float uBreath;
    varying vec3 vNormal; varying vec3 vViewPos; varying vec3 vS;

    vec3 base(vec3 s){
      vec3 p = s;
      if (uPart < .5) {
        p *= vec3(.95, .80, 1.20);
        if (p.y < 0.0) p.y *= .62;
        p.x *= 1.0 - .10 * smoothstep(.2, 1.2, p.z);
        float tl = exp(-pow((p.y + .22) / .20, 2.0)) * exp(-pow((p.z - .10) / .50, 2.0));
        p.x *= 1.0 + .12 * tl;
        p.y -= .10 * tl * step(p.y, 0.0);
        p.z *= 1.0 + .05 * smoothstep(.0, -.6, p.y) * step(p.z, 0.0);
      } else if (uPart < 1.5) {
        p *= vec3(.62, .30, .40);
      } else {
        p *= vec3(.11, .40, .11);
      }
      return p;
    }
    void main(){
      vec3 s = normalize(position);
      vec3 p0 = base(s);
      vec3 t = normalize(cross(s, abs(s.y) < .99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
      vec3 b = normalize(cross(s, t));
      float e = .01;
      vec3 n0 = normalize(cross(base(normalize(s + t * e)) - p0, base(normalize(s + b * e)) - p0));
      if (dot(n0, p0) < 0.0) n0 = -n0;
      float sul, vein;
      float h = field(s, sul, vein);
      vec3 p = p0 + n0 * h * .85;
      p *= 1.0 + uBreath * .008 * sin(uTime * 1.1);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vViewPos = mv.xyz;
      vNormal = normalize(normalMatrix * n0);
      vS = s;
      gl_Position = projectionMatrix * mv;
    }`;

  const FRAG = NOISE + FIELD + /* glsl */`
    uniform float uDark; uniform float uBump;
    uniform vec3 cDeep; uniform vec3 cBase; uniform vec3 cLight; uniform vec3 cSSS; uniform vec3 cVein; uniform vec3 cRim;
    varying vec3 vNormal; varying vec3 vViewPos; varying vec3 vS;
    void main(){
      vec3 s = normalize(vS);
      float sul, vein;
      float h = field(s, sul, vein) * uBump;
      // relieve por píxel (bump mapping sin UV)
      vec3 n = normalize(vNormal);
      vec3 dpdx = dFdx(vViewPos), dpdy = dFdy(vViewPos);
      float dhdx = dFdx(h), dhdy = dFdy(h);
      vec3 r1 = cross(dpdy, n), r2 = cross(n, dpdx);
      float det = dot(dpdx, r1);
      vec3 grad = sign(det) * (dhdx * r1 + dhdy * r2);
      n = normalize(abs(det) * n - grad);
      if (!gl_FrontFacing) n = -n;

      vec3 v = normalize(-vViewPos);
      vec3 L1 = normalize(vec3(.45, .8, .55));
      vec3 L2 = normalize(vec3(-.8, -.1, .3));
      float wrap = clamp((dot(n, L1) + .4) / 1.4, 0.0, 1.0);
      float fill = max(dot(n, L2), 0.0);
      float fres = pow(1.0 - max(dot(n, v), 0.0), 2.0);
      float spec = pow(max(dot(reflect(-L1, n), v), 0.0), 45.0);
      float fold = clamp(sul, 0.0, 1.0);

      vec3 col = mix(cBase, cLight, smoothstep(.4, 1.0, wrap) * .55);
      col = mix(col, cDeep, fold * .75);
      col = mix(col, cVein, vein * .32);
      col *= 1.0 - fold * .30;                                  // sombra dentro de los surcos
      col *= .52 + .58 * wrap + .12 * fill;
      col += cSSS * fres * (.28 + .18 * uDark) * (1.0 - fold * .6); // luz que atraviesa el tejido
      col += vec3(1.0, .95, .93) * spec * .20 * (1.0 - fold);   // brillo húmedo
      col *= 1.0 + .04 * snoise(s * 9.0);                       // variación de tono
      col += cRim * pow(fres, 1.5) * .55;                       // borde azul, como en una radiografía
      col += cSSS * .12;                                        // brillo propio (emisivo)
      gl_FragColor = vec4(col, 1.0);
    }`;

  function hex(h) { return new THREE.Color(h); }

  // ---------- Cabeza: se construye una vez a partir de una función de distancia (SDF) ----------
  function sdEll(px, py, pz, cx, cy, cz, rx, ry, rz) {
    const x = (px - cx) / rx, y = (py - cy) / ry, z = (pz - cz) / rz;
    const k0 = Math.hypot(x, y, z);
    const k1 = Math.hypot(x / rx, y / ry, z / rz);
    return k1 === 0 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
  }
  function smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }
  function smax(a, b, k) { return -smin(-a, -b, k); }
  function headSDF(x, y, z) {
    let d = sdEll(x, y, z, 0, .12, -.08, 1.13, 1.08, 1.36);          // cráneo
    d = smin(d, sdEll(x, y, z, 0, -.55, .55, .80, .78, .86), .30);    // cara
    d = smin(d, sdEll(x, y, z, 0, -1.02, .55, .62, .46, .66), .30);   // mandíbula
    d = smin(d, sdEll(x, y, z, 0, -1.26, .98, .30, .22, .26), .18);   // barbilla
    d = smin(d, sdEll(x, y, z, 0, .02, 1.10, .70, .22, .32), .20);    // frente / cejas
    d = smin(d, sdEll(x, y, z, 0, -.44, 1.34, .13, .30, .26), .10);   // nariz
    d = smin(d, sdEll(x, y, z, 0, -.93, 1.15, .32, .13, .16), .08);   // labios
    d = smin(d, sdEll(x, y, z, 1.0, -.35, -.12, .13, .34, .22), .08); // orejas
    d = smin(d, sdEll(x, y, z, -1.0, -.35, -.12, .13, .34, .22), .08);
    const neck = Math.max(Math.hypot(x, (z + .2) * 1.1) - .62, Math.max(y - (-.6), -2.9 - y));
    d = smin(d, neck, .35);                                            // cuello
    d = smax(d, -sdEll(x, y, z, .38, -.2, 1.12, .16, .12, .12), .08); // cuencas de los ojos
    d = smax(d, -sdEll(x, y, z, -.38, -.2, 1.12, .16, .12, .12), .08);
    return d;
  }
  function buildHead(seg) {
    const g = new THREE.SphereGeometry(1, seg, seg);
    const pos = g.attributes.position;
    const cy = -.6; // centro de proyección (dentro de la cabeza)
    for (let i = 0; i < pos.count; i++) {
      let dx = pos.getX(i), dy = pos.getY(i), dz = pos.getZ(i);
      const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
      // desde fuera hacia dentro: la primera superficie que encontramos
      let r = 4.2, prev = headSDF(dx * r, cy + dy * r, dz * r);
      while (r > .05) {
        const nr = r - .03, d = headSDF(dx * nr, cy + dy * nr, dz * nr);
        if (d < 0) { let a = nr, b = r; for (let k = 0; k < 8; k++) { const m = (a + b) / 2; if (headSDF(dx * m, cy + dy * m, dz * m) < 0) a = m; else b = m; } r = (a + b) / 2; break; }
        r = nr; prev = d;
      }
      pos.setXYZ(i, dx * r, cy + dy * r, dz * r);
    }
    g.computeVertexNormals();
    return g;
  }
  const HEAD_VERT = /* glsl */`
    varying vec3 vN; varying vec3 vV; varying float vY;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = position.y;
      gl_Position = projectionMatrix * mv;
    }`;
  const HEAD_FRAG = /* glsl */`
    uniform vec3 cHead; uniform vec3 cEdge; uniform float uTime;
    varying vec3 vN; varying vec3 vV; varying float vY;
    void main(){
      float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
      float rim = pow(f, 2.6);
      float a = rim * .95 + .05;
      a *= smoothstep(-2.85, -1.7, vY);                  // el cuello se desvanece
      float scan = .9 + .1 * sin(vY * 60.0 - uTime * 2.0); // líneas de escáner muy sutiles
      vec3 col = mix(cHead, cEdge, rim) * scan;
      gl_FragColor = vec4(col * a, a);
    }`;

  function createBlob(canvas, opts) {
    opts = Object.assign({ radius: 1.35, dark: 0, offsetX: .55, offsetY: .05, mobileX: 0, scale: 1, mobileY: 1.25, mobileScale: .62, particles: true, head: true }, opts);
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
    camera.position.z = 6;

    const shared = {
      uTime: { value: 0 }, uDark: { value: opts.dark }, uBreath: { value: 1 }, uBump: { value: .95 },
      cDeep: { value: hex('#4A0F08') },
      cBase: { value: hex('#D9622F') },
      cLight: { value: hex('#FFC489') },
      cSSS: { value: hex('#FF6A2B') },
      cVein: { value: hex('#7A1608') },
      cRim: { value: hex('#5FB4FF') }
    };
    const mkMat = (part) => new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG,
      uniforms: Object.assign({}, shared, { uPart: { value: part } }),
      extensions: { derivatives: true }
    });
    const hi = window.innerWidth < 700 ? 140 : 200;
    const brain = new THREE.Group();
    const cerebrum = new THREE.Mesh(new THREE.SphereGeometry(1, hi, hi), mkMat(0));
    const cerebellum = new THREE.Mesh(new THREE.SphereGeometry(1, 90, 90), mkMat(1));
    cerebellum.position.set(0, -.44, -.74);
    cerebellum.rotation.x = .3;
    const stem = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 40), mkMat(2));
    stem.position.set(0, -.66, -.30);
    stem.rotation.x = -.22;
    // el cerebro va un poco más pequeño y retrasado para quedar dentro del cráneo
    const inner = new THREE.Group();
    inner.add(cerebrum, cerebellum, stem);
    inner.scale.setScalar(.84);
    inner.position.set(0, .08, -.14);
    brain.add(inner);
    // cabeza transparente alrededor del cerebro
    const headMat = new THREE.ShaderMaterial({
      vertexShader: HEAD_VERT, fragmentShader: HEAD_FRAG, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uTime: shared.uTime, cHead: { value: hex('#1E6FD9') }, cEdge: { value: hex('#9FD8FF') } }
    });
    if (opts.head) {
      const head = new THREE.Mesh(buildHead(window.innerWidth < 700 ? 110 : 150), headMat);
      head.renderOrder = 2;
      brain.add(head);
    }
    brain.scale.setScalar(opts.radius);
    if (opts.head) brain.position.y = .75 * opts.radius;   // centra el conjunto cabeza + cuello

    const pivot = new THREE.Group();
    pivot.add(brain);
    const group = new THREE.Group();
    group.add(pivot);
    scene.add(group);

    let points;
    if (opts.particles) {
      const N = 220, pos = new Float32Array(N * 3), cols = new Float32Array(N * 3);
      const pal = [hex('#5FB4FF'), hex('#9FD8FF'), hex('#FF9A5C')];
      for (let i = 0; i < N; i++) {
        const r = 1.9 + Math.random() * 2.2, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * .8;
        pos[i * 3 + 2] = r * Math.cos(ph);
        const c = pal[i % pal.length];
        cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
      }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      pg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      points = new THREE.Points(pg, new THREE.PointsMaterial({ size: .028, vertexColors: true, transparent: true, opacity: .7, depthWrite: false }));
      group.add(points);
    }

    const state = { mx: 0, my: 0, tx: 0, ty: 0, scroll: 0, visible: true, intro: 0 };

    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const mobile = w < 760;
      group.position.x = mobile ? opts.mobileX : opts.offsetX * (camera.aspect * 2.2);
      group.position.y = mobile ? opts.mobileY : opts.offsetY;
    }
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('pointermove', (e) => {
      state.tx = (e.clientX / window.innerWidth) * 2 - 1;
      state.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    });
    new IntersectionObserver(([en]) => { state.visible = en.isIntersecting; }, { threshold: 0 }).observe(canvas);

    const clock = new THREE.Clock();
    (function tick() {
      requestAnimationFrame(tick);
      if (!state.visible) return;
      const t = clock.getElapsedTime();
      state.mx += (state.tx - state.mx) * .045;
      state.my += (state.ty - state.my) * .045;
      shared.uTime.value = t;
      // vista de perfil (frente hacia el texto), con balanceo suave
      pivot.rotation.y = 1.42 + Math.sin(t * .25) * .2 + state.mx * .45 + state.scroll * 1.2;
      pivot.rotation.x = .04 - state.my * .15 + state.scroll * .2;
      pivot.rotation.z = Math.sin(t * .3) * .03;
      if (points) { points.rotation.y = -t * .03 + state.mx * .2; points.rotation.x = state.my * .1; }
      const s = (canvas.clientWidth < 760 ? opts.mobileScale : opts.scale) * (.6 + .4 * state.intro) * (1 - state.scroll * .2);
      group.scale.setScalar(s);
      renderer.render(scene, camera);
    })();

    return {
      setScroll(v) { state.scroll = v; },
      setIntro(v) { state.intro = v; },
      setAmp() {},
      state
    };
  }

  function supportsWebGL() {
    try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); }
    catch (e) { return false; }
  }

  window.EA3D = { createBlob, supportsWebGL };
})();
