/* =========================================================
   Espacio Actúa — Escena 3D (Three.js)
   Una "mente" orgánica que respira con los colores del logo.
   Reacciona al ratón, al scroll y se calma con el tiempo.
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

  const VERT = NOISE + /* glsl */`
    uniform float uTime; uniform float uAmp; uniform float uFreq; uniform vec2 uMouse;
    varying vec3 vNormal; varying vec3 vView; varying float vNoise; varying vec3 vPos;
    float displace(vec3 p){
      float n = snoise(p*uFreq + vec3(uTime*.18, uTime*.12, 0.0));
      n += .5*snoise(p*uFreq*2.1 - vec3(0.0, uTime*.2, uTime*.1));
      return n;
    }
    void main(){
      vec3 p = position;
      float n = displace(normalize(p) + vec3(uMouse*.35, 0.0));
      vNoise = n;
      vec3 displaced = p + normal * n * uAmp;
      // normal aproximada por diferencias finitas
      vec3 t = normalize(cross(normal, vec3(0.0,1.0,0.0)) + 1e-4);
      vec3 b = normalize(cross(normal, t));
      float e = .015;
      vec3 pt = p + t*e; vec3 pb = p + b*e;
      vec3 dt = pt + normalize(pt) * displace(normalize(pt)+vec3(uMouse*.35,0.0)) * uAmp;
      vec3 db = pb + normalize(pb) * displace(normalize(pb)+vec3(uMouse*.35,0.0)) * uAmp;
      vec3 nn = normalize(cross(dt - displaced, db - displaced));
      if (dot(nn, normal) < 0.0) nn = -nn;
      vNormal = normalize(normalMatrix * nn);
      vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
      vView = normalize(-mv.xyz);
      vPos = displaced;
      gl_Position = projectionMatrix * mv;
    }`;

  const FRAG = /* glsl */`
    uniform float uTime; uniform vec3 cTeal; uniform vec3 cLime; uniform vec3 cYellow; uniform vec3 cOrange; uniform vec3 cMagenta; uniform float uDark;
    varying vec3 vNormal; varying vec3 vView; varying float vNoise; varying vec3 vPos;
    vec3 palette(float t){
      t = fract(t);
      if (t < .25) return mix(cTeal, cLime, t*4.0);
      if (t < .45) return mix(cLime, cYellow, (t-.25)*5.0);
      if (t < .6)  return mix(cYellow, cOrange, (t-.45)/.15);
      if (t < .8)  return mix(cOrange, cMagenta, (t-.6)*5.0);
      return mix(cMagenta, cTeal, (t-.8)*5.0);
    }
    void main(){
      vec3 n = normalize(vNormal);
      float fres = pow(1.0 - max(dot(n, vView), 0.0), 2.2);
      float t = vNoise*.3 + vPos.y*.2 + vPos.x*.1 + uTime*.035;
      vec3 base = palette(t);
      vec3 light = normalize(vec3(.4,.8,.6));
      float diff = max(dot(n, light), 0.0);
      float spec = pow(max(dot(reflect(-light, n), vView), 0.0), 40.0);
      vec3 col = base*(.55 + .55*diff);
      col = mix(col, palette(t+.35), fres*.75);
      col += spec*.45;
      col = mix(col, vec3(1.0), (1.0-uDark)*fres*.25);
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

    const uniforms = {
      uTime: { value: 0 }, uAmp: { value: .26 }, uFreq: { value: .95 }, uMouse: { value: new THREE.Vector2() },
      uDark: { value: opts.dark },
      cTeal: { value: hex('#12A19A') }, cLime: { value: hex('#94C11F') }, cYellow: { value: hex('#FDCE17') },
      cOrange: { value: hex('#EC800B') }, cMagenta: { value: hex('#E0074B') }
    };
    const detail = window.innerWidth < 700 ? 96 : 160;
    const geo = new THREE.SphereGeometry(opts.radius, detail, detail);
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
    const mesh = new THREE.Mesh(geo, mat);
    const group = new THREE.Group();
    group.add(mesh);
    scene.add(group);

    // Partículas: ideas flotando alrededor
    let points;
    if (opts.particles) {
      const N = 380, pos = new Float32Array(N * 3), cols = new Float32Array(N * 3);
      const palette = ['#12A19A', '#94C11F', '#FDCE17', '#EC800B', '#E0074B'].map(hex);
      for (let i = 0; i < N; i++) {
        const r = 2.1 + Math.random() * 2.4, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
        pos[i * 3 + 2] = r * Math.cos(ph);
        const c = palette[i % palette.length];
        cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
      }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      pg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      const pm = new THREE.PointsMaterial({ size: .035, vertexColors: true, transparent: true, opacity: .8, depthWrite: false });
      points = new THREE.Points(pg, pm);
      group.add(points);
    }

    const state = { mx: 0, my: 0, tx: 0, ty: 0, scroll: 0, ampTarget: .26, visible: true, intro: 0 };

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

    const io = new IntersectionObserver(([en]) => { state.visible = en.isIntersecting; }, { threshold: 0 });
    io.observe(canvas);

    const clock = new THREE.Clock();
    function tick() {
      requestAnimationFrame(tick);
      if (!state.visible) return;
      const t = clock.getElapsedTime();
      state.mx += (state.tx - state.mx) * .045;
      state.my += (state.ty - state.my) * .045;
      uniforms.uTime.value = t;
      uniforms.uMouse.value.set(state.mx, state.my);
      const speed = Math.min(Math.hypot(state.tx - state.mx, state.ty - state.my), 1);
      uniforms.uAmp.value += ((state.ampTarget + speed * .25) - uniforms.uAmp.value) * .05;
      mesh.rotation.y = t * .08 + state.mx * .5;
      mesh.rotation.x = state.my * .35 + state.scroll * .8;
      if (points) { points.rotation.y = -t * .03 + state.mx * .2; points.rotation.x = state.my * .1; }
      group.scale.setScalar((canvas.clientWidth < 760 ? opts.mobileScale : opts.scale) * (.6 + .4 * state.intro) * (1 - state.scroll * .25));
      renderer.render(scene, camera);
    }
    tick();

    return {
      setScroll(v) { state.scroll = v; },
      setIntro(v) { state.intro = v; },
      setAmp(v) { state.ampTarget = v; },
      state
    };
  }

  function supportsWebGL() {
    try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); }
    catch (e) { return false; }
  }

  window.EA3D = { createBlob, supportsWebGL };
})();
