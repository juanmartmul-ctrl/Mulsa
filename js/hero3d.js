/* =========================================================
   Espacio Actúa — Cerebro 3D (Three.js)
   Un cerebro humano generado en tiempo real: dos hemisferios
   con circunvoluciones, cisura central, lóbulos temporales,
   cerebelo y tronco. Tonos turquesa de la marca con impulsos
   de luz que lo recorren. Gira con el ratón y con el scroll.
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

  // uPart: 0 = cerebro (hemisferios), 1 = cerebelo, 2 = tronco
  const VERT = NOISE + /* glsl */`
    uniform float uTime; uniform float uPart; uniform float uBreath;
    varying vec3 vNormal; varying vec3 vView; varying float vFold; varying vec3 vPos;

    // Forma base de cada parte a partir de un punto de la esfera unidad
    vec3 base(vec3 s){
      vec3 p = s;
      if (uPart < .5) {
        p *= vec3(.95, .80, 1.20);                       // ancho, alto, largo
        if (p.y < 0.0) p.y *= .62;                       // base más plana
        p.x *= 1.0 - .10 * smoothstep(.2, 1.2, p.z);     // frontal más estrecho
        float tl = exp(-pow((p.y + .22) / .20, 2.0)) * exp(-pow((p.z - .10) / .50, 2.0));
        p.x *= 1.0 + .12 * tl;                           // lóbulos temporales
        p.y -= .10 * tl * step(p.y, 0.0);
        p.z *= 1.0 + .05 * smoothstep(.0, -.6, p.y) * step(p.z, 0.0); // occipital
      } else if (uPart < 1.5) {
        p *= vec3(.62, .30, .40);
      } else {
        p *= vec3(.12, .34, .12);
      }
      return p;
    }
    // Pliegues (circunvoluciones y surcos) + cisura entre hemisferios
    float folds(vec3 s, out float sulcus){
      if (uPart < .5) {
        // surcos estrechos donde el ruido cruza cero; circunvoluciones redondeadas entre ellos
        vec3 q = s * vec3(1.0, 1.15, .9);
        // deformación del dominio: hace que los surcos serpenteen como en un cerebro real
        q += vec3(snoise(q * 1.3 + 3.1), snoise(q * 1.3 + 7.7), snoise(q * 1.3 + 11.3)) * .22;
        float a = abs(snoise(q * 2.7 + vec3(1.7, 0.0, 4.2)));
        float b = abs(snoise(q * 4.2 + vec3(9.1, 3.3, 0.5)));
        float s1 = 1.0 - smoothstep(0.0, .15, a);
        float s2 = (1.0 - smoothstep(0.0, .14, b)) * smoothstep(.15, .35, a);
        float g1 = sqrt(smoothstep(0.0, .42, a));
        // cisura interhemisférica
        float fis = exp(-pow(s.x / .06, 2.0)) * smoothstep(-.25, .35, s.y);
        // cisura lateral (de Silvio): separa el lóbulo temporal
        float side = smoothstep(.35, .75, abs(s.x));
        float wob = snoise(s * 3.0) * .03;
        float lat = exp(-pow((s.y - (-.12 - .25 * s.z) + wob) / .065, 2.0)) * side * smoothstep(-.55, -.25, s.z) * smoothstep(.85, .45, s.z);
        // surco central (de Rolando): baja desde lo alto hacia la cisura lateral
        float cen = exp(-pow((s.z - (.02 + .16 * s.y) + wob) / .042, 2.0)) * smoothstep(-.08, .25, s.y) * smoothstep(.02, .15, abs(s.x));
        cen *= smoothstep(-.12 - .25 * s.z + .05, -.12 - .25 * s.z + .18, s.y); // termina por encima de la cisura lateral
        sulcus = max(max(max(s1, s2 * .35), fis), max(lat, cen * .9));
        return g1 * .035 - s1 * .055 - s2 * .012 - fis * .20 - lat * .07 - cen * .05;
      } else if (uPart < 1.5) {
        float l = sin(s.y * 46.0 + snoise(s * 4.0) * 1.5);
        sulcus = smoothstep(.55, 1.0, l);
        float fis = exp(-pow(s.x / .06, 2.0)) * .5;
        return -sulcus * .022 - fis * .05;
      }
      sulcus = 0.0;
      return 0.0;
    }
    vec3 shape(vec3 s, out float sulcus){
      vec3 p = base(s);
      float d = folds(s, sulcus);
      return p + normalize(p) * d;
    }
    void main(){
      vec3 s = normalize(position);
      float sul;
      vec3 p = shape(s, sul);
      vec3 t = normalize(cross(s, abs(s.y) < .99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
      vec3 b = normalize(cross(s, t));
      float e = .012, tmp;
      vec3 pt = shape(normalize(s + t * e), tmp);
      vec3 pb = shape(normalize(s + b * e), tmp);
      vec3 n = normalize(cross(pt - p, pb - p));
      if (dot(n, p) < 0.0) n = -n;
      p *= 1.0 + uBreath * .012 * sin(uTime * 1.2);
      vNormal = normalize(normalMatrix * n);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vView = normalize(-mv.xyz);
      vFold = sul;
      vPos = p;
      gl_Position = projectionMatrix * mv;
    }`;

  const FRAG = /* glsl */`
    uniform float uTime; uniform float uDark; uniform float uPart;
    uniform vec3 cDeep; uniform vec3 cBase; uniform vec3 cLight; uniform vec3 cGlow;
    varying vec3 vNormal; varying vec3 vView; varying float vFold; varying vec3 vPos;
    void main(){
      vec3 n = normalize(vNormal);
      vec3 v = normalize(vView);
      vec3 L1 = normalize(vec3(.5, .9, .7));
      vec3 L2 = normalize(vec3(-.7, -.2, .4));
      // iluminación "envolvente": el tejido deja pasar algo de luz, sin sombras duras
      float wrap = clamp((dot(n, L1) + .35) / 1.35, 0.0, 1.0);
      float fill = max(dot(n, L2), 0.0);
      float fres = pow(1.0 - max(dot(n, v), 0.0), 2.2);
      float spec = pow(max(dot(reflect(-L1, n), v), 0.0), 38.0);
      float fold = clamp(vFold, 0.0, 1.0);

      vec3 col = mix(cBase, cLight, smoothstep(.35, 1.0, wrap) * .5);
      col = mix(col, cDeep, fold * .85);                 // fondo de los surcos más oscuro
      col *= .55 + .55 * wrap + .12 * fill;
      col += cGlow * fres * (.30 + .20 * uDark);          // luz que atraviesa los bordes
      col += vec3(1.0, .93, .92) * spec * .22 * (1.0 - fold); // brillo húmedo suave
      // ligera variación de tono, como el tejido real
      col *= 1.0 + .05 * sin(vPos.x * 13.0 + vPos.y * 9.0) * sin(vPos.z * 11.0);

      gl_FragColor = vec4(col, 1.0);
    }`;

  function hex(h) { return new THREE.Color(h); }

  function createBlob(canvas, opts) {
    opts = Object.assign({ radius: 1.35, dark: 0, offsetX: .55, offsetY: .05, mobileX: 0, scale: 1, mobileY: 1.25, mobileScale: .62, particles: true }, opts);
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
    camera.position.z = 6;

    const shared = {
      uTime: { value: 0 }, uDark: { value: opts.dark }, uBreath: { value: 1 },
      cDeep: { value: hex(opts.dark ? '#6E2E38' : '#8E3F48') },
      cBase: { value: hex('#E3A09E') },
      cLight: { value: hex('#F8D6D1') },
      cGlow: { value: hex('#E07A80') }
    };
    const mkMat = (part) => new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG,
      uniforms: Object.assign({}, shared, { uPart: { value: part } })
    });
    const hi = window.innerWidth < 700 ? 150 : 220;
    const brain = new THREE.Group();

    const cerebrum = new THREE.Mesh(new THREE.SphereGeometry(1, hi, hi), mkMat(0));
    const cerebellum = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 96), mkMat(1));
    cerebellum.position.set(0, -.46, -.78);
    cerebellum.rotation.x = .25;
    const stem = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), mkMat(2));
    stem.position.set(0, -.62, -.40);
    stem.rotation.x = -.35;
    brain.add(cerebrum, cerebellum, stem);
    brain.scale.setScalar(opts.radius);

    // Orientación: vista de tres cuartos, frente mirando hacia el texto
    const pivot = new THREE.Group();
    pivot.add(brain);
    const group = new THREE.Group();
    group.add(pivot);
    scene.add(group);

    // Partículas: pequeñas "sinapsis" alrededor, en dos tonos de la marca
    let points;
    if (opts.particles) {
      const N = 260, pos = new Float32Array(N * 3), cols = new Float32Array(N * 3);
      const pal = [hex('#E8A3A3'), hex('#14A49C'), hex('#F3C9C4')];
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
      points = new THREE.Points(pg, new THREE.PointsMaterial({ size: .03, vertexColors: true, transparent: true, opacity: .75, depthWrite: false }));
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
      // giro suave continuo + ratón + scroll
      pivot.rotation.y = -1.15 + Math.sin(t * .25) * .35 + state.mx * .6 + state.scroll * 1.6;
      pivot.rotation.x = .32 - state.my * .25 + state.scroll * .3;
      pivot.rotation.z = Math.sin(t * .3) * .04;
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
