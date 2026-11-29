/* Cursor fluid trail inside the hero: a small velocity field follows the pointer
   and is drawn as an iridescent, glassy film. Desktop only, no dependencies. */
(() => {
  const mq = q => window.matchMedia(q).matches;
  const hero = document.querySelector('.hero');
  if (!hero || mq('(prefers-reduced-motion: reduce)') || mq('(hover: none)') || mq('(pointer: coarse)')) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'fluid-cursor';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return;
  gl.getExtension('OES_texture_float_linear');
  hero.prepend(canvas);

  const SIM = 256;           // velocity field resolution
  const STEP = 1000 / 120;   // fixed simulation step, ms
  const S = {
    ease: 0.2,               // pointer smoothing
    radius: 0.018,           // splat size (fraction of height)
    strength: 1.0,
    decay: 0.01,             // per-step damping
    advect: 0.009,
    blur: 0.15,              // how much the field melts into its blurred copy
    film: 0.8,               // opacity of the film
    hue: 14,                 // number of colour bands across the flow
    tint: 0.6,               // 0 = pure glass, 1 = full rainbow
  };

  const VS = `#version 300 es
  in vec2 p; out vec2 uv;
  void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

  const SPLAT = `#version 300 es
  precision highp float;
  in vec2 uv; out vec4 o;
  uniform sampler2D vel, soft;
  uniform vec2 mouse, force; uniform float aspect, radius, advect, blur, decay;
  void main(){
    vec2 a = vec2(aspect, 1.);
    vec2 v0 = texture(vel, uv).rg;
    vec2 back = uv - v0 * advect;
    vec2 v = mix(texture(vel, back).rg, texture(soft, back).rg, blur) * (1. - decay);
    float d = length((uv - mouse) * a);
    v += force * exp(-d / radius);
    o = vec4(clamp(v, -3., 3.), 0., 1.);
  }`;

  const BLUR = `#version 300 es
  precision highp float;
  in vec2 uv; out vec4 o;
  uniform sampler2D src; uniform vec2 px;
  void main(){
    vec2 s = vec2(0.);
    s += texture(src, uv + px*vec2(-1.,-1.)).rg; s += texture(src, uv + px*vec2(1.,-1.)).rg;
    s += texture(src, uv + px*vec2(-1., 1.)).rg; s += texture(src, uv + px*vec2(1., 1.)).rg;
    s += texture(src, uv).rg * 4.;
    o = vec4(s / 8., 0., 1.);
  }`;

  const DRAW = `#version 300 es
  precision highp float;
  in vec2 uv; out vec4 o;
  uniform sampler2D vel; uniform float film, hue, tint;
  void main(){
    vec2 v = texture(vel, uv).rg;
    float m = length(v);
    float ph = (v.x - v.y) * hue;
    vec3 rainbow = .5 + .5 * cos(ph + vec3(0., 2.1, 4.2));
    vec3 glass = vec3(.92, .93, .96);
    vec3 c = mix(glass, rainbow, tint);
    float a = clamp(m * film, 0., .85);
    a *= smoothstep(0., .08, m);
    o = vec4(c * a, a);
  }`;

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = fs => {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    return { p, u };
  };

  let pSplat, pBlur, pDraw;
  try { pSplat = prog(SPLAT); pBlur = prog(BLUR); pDraw = prog(DRAW); } catch { canvas.remove(); return; }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const target = size => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, size, size, 0, gl.RG, gl.HALF_FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, f, size };
  };
  let read = target(SIM), write = target(SIM);
  const soft = target(SIM / 2);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { canvas.remove(); return; }

  const bindTex = (unit, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); };
  const pass = (fb, size) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, size[0], size[1]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };

  let W = 0, H = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  };
  resize();
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(hero);

  // Pointer, eased towards the real cursor; velocity in screen-fractions per second.
  const target2 = { x: 0, y: 0 }, cur = { x: 0, y: 0 }, prev = { x: 0, y: 0 }, vel = { x: 0, y: 0 };
  let active = false, lastMove = 0, running = false, last = 0, acc = 0;

  window.addEventListener('pointermove', e => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (x < 0 || y < 0 || x > r.width || y > r.height) { active = false; return; }
    target2.x = x; target2.y = y;
    if (!active) { cur.x = prev.x = target2.x; cur.y = prev.y = target2.y; active = true; }
    lastMove = performance.now();
    start();
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { active = false; });

  const step = () => {
    gl.useProgram(pBlur.p);
    bindTex(0, read.t); gl.uniform1i(pBlur.u.src, 0);
    gl.uniform2f(pBlur.u.px, 1 / SIM, 1 / SIM);
    pass(soft.f, [soft.size, soft.size]);

    gl.useProgram(pSplat.p);
    bindTex(0, read.t); bindTex(1, soft.t);
    gl.uniform1i(pSplat.u.vel, 0); gl.uniform1i(pSplat.u.soft, 1);
    gl.uniform2f(pSplat.u.mouse, cur.x / W, 1 - cur.y / H);
    const k = active ? S.strength * 0.25 : 0;
    gl.uniform2f(pSplat.u.force, vel.x * k, -vel.y * k);
    gl.uniform1f(pSplat.u.aspect, W / H);
    gl.uniform1f(pSplat.u.radius, S.radius);
    gl.uniform1f(pSplat.u.advect, S.advect);
    gl.uniform1f(pSplat.u.blur, S.blur);
    gl.uniform1f(pSplat.u.decay, S.decay);
    pass(write.f, [SIM, SIM]);
    [read, write] = [write, read];
  };

  const frame = now => {
    const dt = Math.min(now - last, 100); last = now;
    // ease pointer (frame-rate independent) and measure its speed
    prev.x = cur.x; prev.y = cur.y;
    const t = 1 - Math.pow(1 - S.ease, dt / 16.67);
    cur.x += (target2.x - cur.x) * t; cur.y += (target2.y - cur.y) * t;
    const s = Math.max(dt / 1000, 1e-3);
    vel.x = (cur.x - prev.x) / s / W; vel.y = (cur.y - prev.y) / s / H;

    acc += dt; let n = 0;
    while (acc >= STEP && n < 4) { step(); acc -= STEP; n++; }
    if (n === 4) acc = 0;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pDraw.p);
    bindTex(0, read.t); gl.uniform1i(pDraw.u.vel, 0);
    gl.uniform1f(pDraw.u.film, S.film);
    gl.uniform1f(pDraw.u.hue, S.hue);
    gl.uniform1f(pDraw.u.tint, S.tint);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // sleep once the trail has faded, wake on the next move
    if (now - lastMove > 5000 || document.hidden) { running = false; return; }
    requestAnimationFrame(frame);
  };

  function start() {
    if (running) return;
    running = true; last = performance.now(); acc = 0;
    requestAnimationFrame(frame);
  }
})();
