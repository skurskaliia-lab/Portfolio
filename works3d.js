// Home: a 3D spiral of case cards around Liah's photo. Wheel, swipe or arrow keys spin it, endlessly;
// plus the case popup (window that grows out of the centre, images that bend while scrolling).
//
// Cases live in index.html as <li class="work">. To use real pictures add
//   data-images="assets/case-1/cover.webp, assets/case-1/2.webp"
// for the popup. The card in the spiral is always drawn from data-art, so all cards have one size.
(() => {
  const section = document.querySelector('.works');
  const canvas = document.querySelector('.works__canvas');
  if (!section || !canvas) return;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = n => String(n).padStart(2, '0');

  /* ---------- Cases ---------- */
  const cases = [...section.querySelectorAll('.work')].map((el, i) => ({
    el, i,
    btn: el.querySelector('button'),
    title: el.querySelector('button').textContent.trim(),
    cat: el.dataset.cat,
    catName: el.dataset.catName,
    text: (el.querySelector('p') || {}).textContent || '',
    label: (el.dataset.art || '').split('|'),
    images: (el.dataset.images || '').split(',').map(s => s.trim()).filter(Boolean),
  }));
  let list = cases;

  /* ---------- Placeholder pictures (drawn, no files) ---------- */
  const ART = [
    ['#f1efe9', '#d3cec1', '#141414'], ['#ff5a36', '#b3200b', '#fff3ec'],
    ['#2b48ff', '#0e1a7a', '#e6eaff'], ['#4a4b52', '#101013', '#f2f2f2'],
    ['#ffd23f', '#f29f05', '#231a00'], ['#18b67b', '#0a5c3d', '#e8fff5'],
    ['#f5b8d0', '#d76a9b', '#2a0a18'], ['#c9b8ff', '#6b4fd8', '#140a33'],
    ['#35302a', '#0c0a08', '#e9e4d8'], ['#9fe0ff', '#2c8fd1', '#04243a'],
    ['#ff8f1f', '#c94f00', '#2a1000'], ['#d8f26e', '#93b81c', '#182000'], ['#7a1f3d', '#3a0a1b', '#ffe3ec'],
    ['#12b5c9', '#066172', '#e4fbff'], ['#ffc9ad', '#f0876a', '#35110a'], ['#1f3b73', '#0a1735', '#e3ebff'],
    ['#b9c4b4', '#74856e', '#141a12'],
  ];
  const RATIOS = [85 / 55, 16 / 10, 1, 85 / 55, 4 / 5];
  function placeholder(c, v, ratio) {
    const [a, b, ink] = ART[c.i % ART.length];
    const w = ratio >= 1 ? 1100 : 800, h = Math.round(w / ratio);
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const x = cv.getContext('2d');
    const flip = v % 2 === 1;
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, flip ? b : a); g.addColorStop(1, flip ? a : b);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const m = w * .06;
    x.fillStyle = x.strokeStyle = ink;
    const text = (s, px, py, size, align = 'left', weight = 700) => {
      x.font = `${weight} ultra-expanded ${size}px "Roboto Flex", Roboto, system-ui, sans-serif`;
      x.textAlign = align; x.textBaseline = 'alphabetic'; x.fillText(s, px, py);
    };
    const big = (lines, size, cx, cy) => {
      x.save(); if ('letterSpacing' in x) x.letterSpacing = -size * .035 + 'px';
      lines.forEach((l, i) => text(l.toUpperCase(), cx, cy + (i - (lines.length - 1) / 2) * size * .94 + size * .36, size, 'center'));
      x.restore();
    };
    x.lineWidth = 3;
    if (v === 0) {
      big(c.label, Math.min(w, h * 1.5) * .118, w / 2, h / 2);
      text(pad(c.i + 1), m, h - m, w * .026, 'left', 500);
      text(c.catName, w - m, h - m, w * .026, 'right', 500);
    } else if (v === 1 && c.cat === 'ads') {    // one ad in three formats
      const box = (px, py, bw, bh) => {
        x.globalAlpha = .16; x.beginPath(); x.roundRect(px, py, bw, bh, 16); x.fill();
        x.globalAlpha = .9; x.beginPath(); x.roundRect(px + bw * .1, py + bh - 64, Math.min(bw * .5, 150), 36, 18); x.fill();
        x.globalAlpha = .5; x.beginPath(); x.arc(px + bw * .5, py + bh * .38, Math.min(bw, bh) * .2, 0, 7); x.fill();
      };
      const H0 = h - m * 2; box(m, m, H0 * .5625, H0);
      const rx = m * 1.6 + H0 * .5625, rw = w - rx - m; box(rx, m, rw, H0 * .52); box(rx, m * 1.6 + H0 * .52, rw, H0 * .48 - m * .6);
    } else if (v === 1 && c.cat === 'social') { // a feed on a phone
      const pw = h * .62, px = (w - pw) / 2, g = 10, s = (pw - 60 - g * 2) / 3;
      x.globalAlpha = .9; x.beginPath(); x.roundRect(px, m, pw, h, 46); x.stroke();
      x.beginPath(); x.arc(px + 72, m + 76, 34, 0, 7); x.fill();
      x.globalAlpha = .3; x.beginPath(); x.roundRect(px + 126, m + 56, pw * .4, 16, 8); x.roundRect(px + 126, m + 84, pw * .26, 16, 8); x.fill();
      for (let i = 0; i < 12; i++) { x.globalAlpha = i % 4 ? .18 : .8; x.beginPath(); x.roundRect(px + 30 + (i % 3) * (s + g), m + 140 + Math.floor(i / 3) * (s + g), s, s, 10); x.fill(); }
    } else if (v === 1 && c.cat === 'branding') { // a mark with its colours
      x.globalAlpha = .95; x.beginPath(); x.arc(w * .29, h * .36, h * .2, Math.PI / 2, Math.PI * 1.5); x.fill();
      x.beginPath(); x.arc(w * .29, h * .44, h * .2, Math.PI * 1.5, Math.PI / 2); x.fill();
      [.9, .55, .3, .14].forEach((o, i) => { x.globalAlpha = o; x.beginPath(); x.roundRect(w * .58 + (i % 2) * w * .17, h * .2 + Math.floor(i / 2) * w * .17, w * .155, w * .155, 14); x.fill(); });
      x.globalAlpha = 1; text('Aa', m, h - m, h * .17);
    } else if (v === 1) {                       // a page wireframe
      x.globalAlpha = .9; x.beginPath(); x.roundRect(m * 1.6, m * 1.6, w - m * 3.2, h, 22); x.stroke();
      x.globalAlpha = .22;
      x.beginPath(); x.roundRect(m * 2.4, m * 4.2, w * .42, h * .1, 10); x.roundRect(m * 2.4, m * 6.6, w * .3, h * .1, 10);
      x.roundRect(m * 2.4, h * .82, w - m * 4.8, h, 14); x.fill();
      x.beginPath(); x.roundRect(w * .58, m * 4.2, w * .42 - m * 2.4, h * .42, 14); x.fill();
      x.globalAlpha = .9; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(m * 2.6 + i * 26, m * 2.6, 7, 0, 7); x.fill(); }
    } else if (v === 2) {                       // rings
      x.globalAlpha = .85; for (let i = 1; i < 9; i++) { x.beginPath(); x.arc(w * .5, h * .5, i * w * .075, 0, 7); x.stroke(); }
      x.globalAlpha = 1; x.beginPath(); x.arc(w * .5, h * .5, w * .15, 0, 7); x.fill();
    } else if (v === 3) {                       // big number
      big([pad(c.i + 1)], h * .8, w / 2, h / 2);
    } else {                                    // tiles
      const n = 4, s = (w - m * 2) / n;
      for (let r = 0; r * s < h; r++) for (let k = 0; k < n; k++) {
        x.globalAlpha = (r + k + c.i) % 3 === 0 ? .9 : .14;
        x.beginPath();
        (r + k) % 2 ? x.arc(m + (k + .5) * s, m + (r + .5) * s, s * .44, 0, 7) : x.roundRect(m + k * s + s * .06, m + r * s + s * .06, s * .88, s * .88, 14);
        x.fill();
      }
    }
    return cv;
  }
  const loadImage = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });

  /* ---------- Tiny WebGL helper ---------- */
  const SEG = 40;
  function createGL(cv, vert, frag) {
    const gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return null;
    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const api = { gl, u: {} };
    api.init = () => {
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, vert)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
      gl.bindAttribLocation(prog, 0, 'uv');
      gl.linkProgram(prog); gl.useProgram(prog);
      api.u = {};
      const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(prog, i).name; api.u[nm] = gl.getUniformLocation(prog, nm); }
      const v = [], ix = [];
      for (let y = 0; y <= SEG; y++) for (let x = 0; x <= SEG; x++) v.push(x / SEG, y / SEG);
      for (let y = 0; y < SEG; y++) for (let x = 0; x < SEG; x++) { const a = y * (SEG + 1) + x, b = a + SEG + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    };
    api.texture = src => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const an = gl.getExtension('EXT_texture_filter_anisotropic');
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      return { t, ratio: src.width / src.height };
    };
    api.size = () => {
      const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
    };
    api.clear = () => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
    api.quad = tex => { gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, tex.t); gl.drawElements(gl.TRIANGLES, SEG * SEG * 6, gl.UNSIGNED_SHORT, 0); };
    api.init();
    return api;
  }
  // rounded corners + "object-fit: cover", shared by both scenes
  const FRAG_LIB = `
    uniform sampler2D map; uniform vec2 size; uniform float ratio; uniform float radius;
    vec2 cover(vec2 p){ float r = size.x / size.y; vec2 s = r > ratio ? vec2(1., ratio / r) : vec2(r / ratio, 1.); return (p - .5) * s + .5; }
    float corners(vec2 p){ vec2 q = abs(p - .5) * size - size * .5 + radius; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - radius; float w = max(fwidth(d), 1e-5); return 1. - smoothstep(-w, w * .5, d); }
  `;

  /* =====================================================================
     1. Spiral
     ===================================================================== */
  const SLOTS = 18;                    // cards drawn at once (even); the outer ones are just off screen
  const STEP = 80 * Math.PI / 180;     // angle between neighbours
  const VSTEP = .19;                   // height between neighbours (half the screen = 1)
  const CAM = 4;                       // camera distance
  const FOLD = 1;                      // the short fold at the top and bottom edge of the screen (0 = off)
  const spiral = createGL(canvas, `
    in vec2 uv; out vec2 v; out float bend; out float depth; out float facing;
    uniform vec2 size; uniform float R, ang, y, aspect, flat_, bulge;
    void main(){
      v = vec2(uv.x, 1. - uv.y);
      vec2 q = uv * 2. - 1., p = (uv - .5) * size;
      if (flat_ < .5) p *= 1. + bulge * .16 * (1. - q.yx * q.yx);         // convex: the sides bow out; concave: they bow in
      float Y = y + p.y;
      // the cards stand on a sphere around the photo: a card near the poles is closer to the axis.
      // The whole card moves in (y), so it keeps its shape; it is only half as curved as the ring.
      float r = R * (1.05 - .2 * min(y * y, 1.3)) + bulge * .16 * min(1., R) * (1. - q.x * q.x) * (1. - q.y * q.y);
      float a = ang + p.x / R;
      vec2 ring = r * vec2(sin(a), cos(a)), plane = r * vec2(sin(ang), cos(ang)) + p.x * vec2(cos(ang), -sin(ang)), xz = mix(plane, ring, .5);
      a = mix(ang, a, .5);
      vec3 P = flat_ > .5 ? vec3(p.x, Y, 0.) : vec3(xz.x, Y, xz.y);
      depth = flat_ > .5 ? 1. : cos(a);
      vec3 N = vec3(sin(a), 0., cos(a));
      facing = dot(N, vec3(0., 0., ${CAM}.) - P);
      float w = ${CAM}. - P.z;
      // a card keeps its shape until the last strip of the screen; there the surface curls outwards like the mouth of a horn
      float t = flat_ > .5 ? 0. : clamp((abs(P.y) * ${CAM}. / w - .87) / .16, 0., 1.);
      bend = t * float(${FOLD});
      P.x *= 1. + .4 * (1. - sqrt(1. - .96 * bend * bend));
      gl_Position = vec4(P.x * ${CAM}. / aspect, P.y * ${CAM}., (w - 3.) * .2 * w, w);
    }`, FRAG_LIB + `
    in vec2 v; in float bend; in float depth; in float facing; out vec4 o;
    uniform vec3 bg; uniform float alpha, flat_;
    void main(){
      float cut = corners(v);
      vec2 p = v; if (flat_ < .5 && facing < 0.) p.x = 1. - p.x;     // the back of a card reads normally too
      p = cover(p);
      if (flat_ > .5) { o = texture(map, p) * alpha; return; }
      vec3 c = texture(map, p).rgb; float b = smoothstep(.2, 1., bend);     // read before the branch, or a hairline shows where it starts
      if (b > 0.) {                                          // out of focus in the curl, with a slight colour split
        float l = b * 4.2; vec2 s = vec2(.035, .08) * b, k = vec2(0., .02 * b); vec3 f = vec3(0.);
        for (int i = 0; i < 20; i++) { float t = float(i) * 2.4; vec2 q = p + vec2(cos(t), sin(t)) * s * sqrt(float(i + 1) / 20.);
          f += vec3(textureLod(map, q + k, l).r, textureLod(map, q, l).g, textureLod(map, q - k, l).b); }
        c = mix(c, f / 20., smoothstep(0., .15, b));
      }
      c = mix(c, bg, .5 * smoothstep(.25, -.7, depth));     // cards at the back sink into the page
      float k = cut * alpha;                                // cards stay solid right to the edge of the screen
      if (k < .004) discard;
      o = vec4(c * k, k);
    }`);

  if (!spiral) { root.classList.add('no-webgl'); }     // the plain list of cases stays visible (styles.css)

  const covers = new Map(); let figure = null;
  let W = 1, H = 1, aspect = 1, R = 1, cw = .6, ch = .39, portrait = false;
  const REST = -.5;                                          // at rest two cards stand on both sides of Liah
  let target = REST, pos = REST, ease = .09, fade = 1, fadeTo = 1;
  let tx = 0, ty = 0, mx = 0, my = 0, hover = null, raf = 0, bg = [0, 0, 0];
  const REST_BULGE = .04; let bulge = 0;

  const makeFigure = () => loadImage(canvas.dataset.figure).then(im => { figure = spiral.texture(im); kick(); }, () => {});
  const setCover = (c, src) => { const old = covers.get(c); if (old) spiral.gl.deleteTexture(old.t); covers.set(c, spiral.texture(src)); };
  const makeCover = c => setCover(c, placeholder(c, 0, 85 / 55));
  const readTheme = () => {
    const s = getComputedStyle(root), m = s.getPropertyValue('--bg').trim().replace('#', '');
    bg = [0, 2, 4].map(i => parseInt(m.slice(i, i + 2), 16) / 255);
  };
  const small = matchMedia('(max-width: 640px), (max-width: 1100px) and (orientation: portrait)');     // same as in styles.css
  const measure = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; aspect = W / H;
    portrait = small.matches;                                // phones and upright tablets: smaller cards, a wider ring that runs off the sides
    if (portrait) { cw = clamp(aspect * .74, .32, .52); ch = cw * 55 / 85; R = clamp(aspect * 1.2, .5, .95); }
    else { cw = Math.min(.54, aspect * .35); ch = cw * 55 / 85; R = clamp(aspect * .62, .5, 1.12); }
  };

  // The page itself does not scroll: wheel, swipe and keys turn the spiral, so it never ends.
  const PX = 190;                                            // scroll pixels per card
  const busy = () => popup.isOpen || root.classList.contains('menu-open') || root.classList.contains('ov-open') || root.classList.contains('has-intro') && !root.classList.contains('intro-out');
  const spin = d => { if (busy() || whirl && !settle()) return; target += d / PX; ease = .09; if (d) dir = Math.sign(d); drift = 0; lastSpin = performance.now(); root.classList.add('has-spun'); kick(); };
  function kick() { if (!raf && spiral) raf = requestAnimationFrame(draw); }
  // Left alone, the scene keeps turning slowly the way it was last scrolled.
  // The cursor never changes that: only the grid follows it. It waits while a case is focused from the keyboard.
  const DRIFT = .07;                                         // cards per second
  let last = 0, drift = 0, dir = 1, lastSpin = -1e4, px = null, py = 0;
  // While About or Contact slides over the scene it goes on turning; it rests once it is covered.
  let panel = false, panelAt = -1e4;
  const sliding = () => panel && performance.now() - panelAt < 1100;
  const drifting = () => !reduce && (!busy() || sliding());

  // A slot is a place on the endless spiral. Its case comes from the current list,
  // except while a new category whirls in: slots passed on the way keep their old cards.
  let base = 0, whirl = null;
  const held = new Map();
  const cardAt = i => held.get(i) || list[mod(i - base, list.length)];
  // New category: speed up like on a fast scroll, let the new cards come in from
  // off screen at full speed, then slow down until the first one stands in front.
  const T1 = .8, T2 = 1.8;                                   // seconds to speed up and to slow down
  function whirlTo(next) {
    const half = SLOTS / 2, from = pos, v0 = whirl ? whirl.v : 0;
    const edge = dir > 0 ? Math.ceil(from + half) + 4 : Math.floor(from - half) - 4;       // first slot with a new card
    const keep = [];
    for (let i = dir > 0 ? Math.ceil(from - half) : Math.floor(from + half); i !== edge; i += dir) keep.push([i, cardAt(i)]);
    held.clear(); keep.forEach(([i, c]) => held.set(i, c));
    list = next; base = edge + dir * (half + 1);
    const to = base + REST, D = to - from, d2 = (D - T1 * v0 / 2) / (1 + 1.5 * T1 / T2);
    whirl = { from, to, edge, dir, v0, v: v0, d1: D - d2, d2, vm: 3 * d2 / T2, t: 0 };
    hover = null; canvas.style.cursor = ''; fadeTo = 1; kick();
  }
  function whirlStep(dt) {
    const w = whirl, t = w.t += dt, was = pos;
    if (t < T1) {                                            // both halves meet at the same speed
      const s = t / T1, s2 = s * s, s3 = s2 * s;
      pos = w.from + (s3 - 2 * s2 + s) * T1 * w.v0 + (3 * s2 - 2 * s3) * w.d1 + (s3 - s2) * T1 * w.vm;
    } else pos = w.to - w.d2 * Math.pow(1 - Math.min(1, (t - T1) / T2), 3);
    if (dt) w.v = (pos - was) / dt;
    target = pos;
    if (t >= T1 + T2) { target = w.next ?? w.to; ease = .09; held.clear(); whirl = null; drift = 0; }
  }
  // The visitor scrolls before the whirl is over: hand over once the old cards are gone
  function settle() {
    const w = whirl;
    if (w.dir > 0 ? pos - SLOTS / 2 < w.edge : pos + SLOTS / 2 > w.edge) return false;
    target = w.next ?? w.to; held.clear(); whirl = null;
    return true;
  }
  function draw(now) {
    raf = 0;
    const f = clamp((now - last) / 16.7, .2, 4); last = now;     // same speed on 60 and 120 Hz screens
    if (popup.isOpen) return;
    const was = pos;
    if (whirl) whirlStep(f * 16.7 / 1000);
    else if (px !== null) hoverAt();
    if (!whirl && drifting()) {
      const wait = now - lastSpin < 500 || section.querySelector('.work button:focus-visible');
      drift += ((wait ? 0 : 1) - drift) * (1 - Math.pow(.96, f));
      const step = DRIFT * dir * drift * f * 16.7 / 1000;
      target += step; pos += step;
    }
    const at = v => 1 - Math.pow(1 - v, f), k = reduce ? 1 : at(ease);
    pos += (target - pos) * k; mx += (tx - mx) * at(.06); my += (ty - my) * at(.06); fade += (fadeTo - fade) * at(.2);
    // scrolling down makes the cards convex, scrolling up concave; at rest they are slightly convex
    const speed = (pos - was) / (f * 16.7 / 1000), want = reduce ? 0 : clamp(speed / 5, -1, 1) * (speed > 0 ? .13 : .2);
    bulge += (want - bulge) * at(Math.abs(want) > Math.abs(bulge) ? .16 : .07);
    const { gl, u } = spiral;
    spiral.size(); spiral.clear();
    gl.uniform1f(u.R, R); gl.uniform1f(u.aspect, aspect); gl.uniform1f(u.bulge, REST_BULGE + bulge); gl.uniform3fv(u.bg, bg);
    const items = [];
    for (let i = Math.ceil(pos - SLOTS / 2); i < pos + SLOTS / 2; i++) { const d = i - pos; items.push({ i, d, z: Math.cos(d * STEP), c: cardAt(i) }); }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);            // depth only sorts the folds inside one card
    items.sort((a, b) => a.z - b.z);
    let moving = !!whirl || Math.abs(want - bulge) > .001 || Math.abs(target - pos) > .0008 || Math.abs(tx - mx) + Math.abs(ty - my) > .002 || Math.abs(fadeTo - fade) > .004;
    let figureDone = false;
    const drawFigure = () => {
      figureDone = true;
      if (!figure) return;
      const { w, h, y } = figureBox();
      gl.uniform1f(u.flat_, 1); gl.uniform2f(u.size, w, h); gl.uniform1f(u.ratio, w / h); gl.uniform1f(u.y, y); gl.uniform1f(u.alpha, 1); gl.uniform1f(u.radius, 0);
      spiral.quad(figure);
    };
    gl.uniform1f(u.radius, 0);
    for (const it of items) {
      if (!figureDone && it.z >= 0) drawFigure();
      const tex = covers.get(it.c);
      gl.uniform1f(u.flat_, 0); gl.uniform2f(u.size, cw, ch); gl.uniform1f(u.ratio, tex.ratio); gl.uniform1f(u.radius, .024);
      gl.uniform1f(u.ang, it.d * STEP); gl.uniform1f(u.y, -it.d * VSTEP); gl.uniform1f(u.alpha, fade);
      spiral.quad(tex);
    }
    if (!figureDone) drawFigure();
    drawGrid();
    if (moving || drifting()) kick();
  }

  // Liah stands on the bottom edge of the canvas
  const figureBox = () => { const h = Math.min(1.72, aspect < 1 ? .55 + aspect * 1.55 : aspect * 1.7), w = h * (figure ? figure.ratio : .45); return { w, h, y: -1.02 + h / 2 }; };

  // Faint grid behind the cards, drawn on a very large globe: square cells in the middle, lines that
  // bow and close up a little towards the edges of the screen. It rolls with the cards, much slower.
  // The cursor slides the whole grid, unchanged in shape, a little the other way.
  const gridSvg = section.querySelector('.works__grid'), gridPath = gridSvg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
  function drawGrid() {
    const S = Math.max(W * .115, H * .145), G = Math.hypot(W, H) * .95, step = S / G;        // cell in pixels, globe radius, cell as an angle
    const X = W / 2, Y = H / 2, ea = Math.min(1.3, X / G * 1.75 + step), eb = Math.min(1.3, Y / G * 1.75 + step), N = 28;
    const oa = mod(pos * .4 * step, step), ob = mod(-pos * .17 * step, step);
    const at = (a, b) => { const x = Math.tan(a), y = Math.tan(b), k = G / Math.sqrt(x * x + y * y + 1); return `${(X + x * k).toFixed(1)} ${(Y + y * k).toFixed(1)}`; };
    let d = '';
    const line = f => { for (let k = 0; k <= N; k++) d += (k ? 'L' : 'M') + f(k / N * 2 - 1); };
    for (let a = oa - Math.ceil(ea / step) * step; a < ea; a += step) line(k => at(a, k * eb));
    for (let b = ob - Math.ceil(eb / step) * step; b < eb; b += step) line(k => at(k * ea, b));
    gridSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    gridPath.setAttribute('d', d);
    gridPath.setAttribute('transform', `translate(${(-mx * .3 * S).toFixed(2)} ${(-my * .3 * S).toFixed(2)})`);
  }

  // Which card is under the pointer: shoot a ray at each card's own ring of the sphere, nearest side first
  function pick(cx, cy) {
    const r = canvas.getBoundingClientRect();
    const X = ((cx - r.left) / r.width * 2 - 1) * aspect, Y = 1 - (cy - r.top) / r.height * 2;
    const o = [0, 0, CAM], d = [X, Y, -CAM];
    const A = d[0] ** 2 + d[2] ** 2, B = o[0] * d[0] + o[2] * d[2], C0 = o[0] ** 2 + o[2] ** 2;
    for (const s of [-1, 1]) {
      if (s === 1 && figure) { const b = figureBox(); if (Math.abs(X) < b.w * .42 && Math.abs(Y - b.y) < b.h / 2) return 'figure'; }
      let best = null, bt = 1e9;
      for (let i = Math.ceil(pos - SLOTS / 2); i < pos + SLOTS / 2; i++) {
        const u = i - pos, y = -u * VSTEP, rr = R * (1.05 - .2 * Math.min(y * y, 1.3)), q = B * B - A * (C0 - rr * rr);      // same sphere as in the shader
        if (q < 0) continue;
        const t = (-B + s * Math.sqrt(q)) / A, th = Math.atan2(o[0] + d[0] * t, o[2] + d[2] * t), h = o[1] + d[1] * t;
        const da = mod(th - u * STEP + Math.PI, 2 * Math.PI) - Math.PI;
        if (t < bt && Math.abs(da * R) < cw / 2 && Math.abs(h - y) < ch / 2) { best = i; bt = t; }
      }
      if (best !== null) return best;
    }
    return null;
  }

  /* ---------- Filters ---------- */
  const filters = [...section.querySelectorAll('.filter')];
  // phones: one button at the bottom opens the list of categories
  const cats = section.querySelector('.home__cats'), catsBtn = cats.querySelector('.cats-btn');
  const openCats = on => { cats.classList.toggle('is-open', on); catsBtn.setAttribute('aria-expanded', String(on)); };
  const nameCats = b => { catsBtn.querySelector('.cats-btn__text').textContent = b.firstChild.textContent; catsBtn.querySelector('sup').textContent = b.querySelector('sup').textContent; };
  catsBtn.addEventListener('click', () => openCats(!cats.classList.contains('is-open')));
  cats.querySelector('.cats-close').addEventListener('click', () => { openCats(false); catsBtn.focus({ preventScroll: true }); });
  document.addEventListener('pointerdown', e => { if (!cats.contains(e.target)) openCats(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cats.classList.contains('is-open')) { openCats(false); catsBtn.focus(); } });
  filters.forEach(b => {
    const pickList = () => b.dataset.filter === 'all' ? cases : cases.filter(c => c.cat === b.dataset.filter);
    b.querySelector('sup').textContent = pickList().length;
    b.setAttribute('aria-pressed', String(b.classList.contains('is-active')));
    if (b.classList.contains('is-active')) nameCats(b);
    b.addEventListener('click', () => {
      if (cats.classList.contains('is-open')) { openCats(false); catsBtn.focus({ preventScroll: true }); }
      if (b.classList.contains('is-active')) return;
      nameCats(b);
      filters.forEach(o => { o.classList.toggle('is-active', o === b); o.setAttribute('aria-pressed', String(o === b)); });
      const next = pickList();
      cases.forEach(c => { c.el.hidden = !next.includes(c); });
      if (spiral && !reduce) return whirlTo(next);
      list = next; base = 0; if (spiral) { target = pos = REST; kick(); }
    });
  });

  /* =====================================================================
     2. Case popup
     ===================================================================== */
  const popup = (() => {
    const el = document.createElement('div');
    el.className = 'case';
    el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'case-title'); el.setAttribute('aria-describedby', 'case-text');
    el.innerHTML = `
      <div class="case__shade"></div>
      <div class="case__panel" tabindex="-1">
        <button class="case__close" type="button" aria-label="Close case"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l4 4M18 6l-4 4M6 18l4-4M18 18l-4-4"/></svg></button>
        <h2 class="case__title" id="case-title"></h2>
        <div class="case__stage"><canvas class="case__canvas" role="img"></canvas></div>
        <div class="case__text" id="case-text"></div>
        <div class="case__nav"><button type="button" data-go="-1"><span aria-hidden="true">←</span> Previous</button><button type="button" data-go="1">Next <span aria-hidden="true">→</span></button></div>
      </div>`;
    document.body.appendChild(el);
    const $ = s => el.querySelector(s);
    const shade = $('.case__shade'), panel = $('.case__panel'), stage = $('.case__stage'), cv = $('.case__canvas'), title = $('.case__title'), text = $('.case__text'), closeBtn = $('.case__close'), nav = $('.case__nav');
    const api = { isOpen: false };
    let scene = null, items = [], cur = null, opener = null, frame = 0, y = 0, to = 0, bend = 0, busy = false, token = 0;
    let shift = 0, slide = null, parked = false;               // the slide between two cases: offset in pixels, running move, column out of sight

    const setup = () => scene || (scene = createGL(cv, `
      in vec2 uv; out vec2 v; uniform vec2 size, view; uniform float top, bend;
      void main(){
        v = vec2(uv.x, 1. - uv.y);
        vec2 p = vec2((uv.x - .5) * size.x, view.y * .5 - top - (1. - uv.y) * size.y);
        float n = p.y / (view.y * .5);                 // -1 bottom .. 1 top
        p.x *= 1. + bend * (min(n * n, 1.6) - .45);    // the whole column bulges or pinches with speed
        gl_Position = vec4(p / (view * .5), 0., 1.);
      }`, FRAG_LIB + `
      in vec2 v; out vec4 o;
      void main(){ o = vec4(texture(map, cover(v)).rgb, 1.) * corners(v); }`));

    const sizes = () => {
      // the canvas is wider than the column so the bulge is never cut off
      const w = cv.clientWidth, h = cv.clientHeight, gap = Math.max(12, w * .03);
      const col = w / 1.16;
      let t = 0; items.forEach(it => { it.h = col / it.tex.ratio; it.top = t; t += it.h + gap; });
      return { w, h, col, total: t, gap };
    };
    const render = () => {
      frame = 0;
      if (!api.isOpen || !scene) return;
      const prev = y;
      y += (to - y) * (reduce ? 1 : .1);
      const want = reduce ? 0 : clamp((y - prev) / 55, -1, 1) * -.16;     // down = barrel, up = hourglass
      bend += (want - bend) * .16;
      const { w, h, col, total } = sizes(), { gl, u } = scene;
      scene.size(); scene.clear();
      const rad = parseFloat(getComputedStyle(cv).getPropertyValue('--case-r')) || 12;
      gl.uniform2f(u.view, w, h); gl.uniform1f(u.bend, bend); gl.uniform1f(u.radius, rad);
      const seen = [];                                        // what is on the stage at this scroll position, as whole images
      if (items.length && !parked) for (let base = Math.floor(y / total) * total; base < y + h; base += total) items.forEach(it => {
        const t = base + it.top - y;
        if (t < h - 1 && t + it.h > 1) seen.push([it, t]);
      });
      if (slide) {
        // how far the images have to travel to be fully out below (1) or above (-1) the stage
        const away = d => seen.length ? (d > 0 ? h - Math.min(...seen.map(p => p[1])) : -Math.max(...seen.map(p => p[1] + p[0].h))) : d * h;
        const now = performance.now(); slide.t0 ??= now;
        const k = Math.min(1, (now - slide.t0) / slide.ms);
        if (slide.out) shift = slide.from + (away(slide.d) - slide.from) * k * k * k;
        else shift = away(-slide.d) * Math.pow(1 - k, 4);
        if (k === 1) { const done = slide.done; parked = slide.out; slide = null; if (!parked) shift = 0; done(); }
      }
      seen.forEach(([it, t]) => {
        if (parked || t + shift > h || t + shift + it.h < 0) return;
        gl.uniform2f(u.size, col, it.h); gl.uniform1f(u.ratio, it.tex.ratio); gl.uniform1f(u.top, t + shift);
        scene.quad(it.tex);
      });
      if (slide || Math.abs(to - y) > .1 || Math.abs(bend) > .0004) run();
    };
    const run = () => { if (!frame) frame = requestAnimationFrame(render); };
    // d = 1 moves down, -1 up. Out leaves from where the column is now, in comes from the opposite side.
    const move = (d, out) => new Promise(done => {
      if (!scene) return done();
      if (!out) parked = false;
      slide = { d, out, from: shift, ms: reduce ? 1 : out ? 340 : 900, done }; run();
    });
    const push = d => { if (!busy) { to += d; run(); } };

    const drop = () => { items.forEach(it => scene.gl.deleteTexture(it.tex.t)); items = []; };
    const fill = c => {
      cur = c; const my = ++token;
      title.innerHTML = ''; title.setAttribute('aria-label', c.title);
      c.title.split(' ').forEach((wd, i) => { if (i) title.append(' '); const m = document.createElement('span'), s = document.createElement('span'); m.className = 'case__mask'; m.setAttribute('aria-hidden', 'true'); s.textContent = wd; m.append(s); title.append(m); });
      text.innerHTML = ''; const para = document.createElement('p'); para.textContent = c.text; text.append(para);
      cv.setAttribute('aria-label', `Images of ${c.title}`);
      if (!scene) return Promise.resolve();
      drop(); y = to = -Math.max(12, cv.clientWidth * .03); bend = 0;   // start one gap below the top edge
      if (!c.images.length) items = RATIOS.map((r, v) => ({ tex: scene.texture(placeholder(c, v, r)) }));
      const all = c.images.map((src, i) => loadImage(src).then(im => {
        if (my !== token) return;
        items[i] = { tex: scene.texture(im) }; run();
      }, () => {}));
      run();
      return Promise.all(all);
    };
    // fetch the neighbours early, so Previous and Next can start at once
    const near = () => [1, -1].forEach(d => list[mod(list.indexOf(cur) + d, list.length)].images.forEach(src => loadImage(src).catch(() => {})));

    /* ----- motion ----- */
    const OUT = 'cubic-bezier(.16, 1, .3, 1)', INOUT = 'cubic-bezier(.65, 0, .25, 1)';
    const anim = (n, kf, o) => { const a = n.animate(reduce ? [{ opacity: kf[0].opacity ?? 0 }, { opacity: 1 }].slice(o.out ? 0 : undefined) : kf, { fill: 'both', ...o, out: undefined, ...(reduce ? { duration: 1, delay: 0 } : {}) }); return a; };
    const veil = on => [title, text].forEach(n => { n.style.visibility = on ? 'hidden' : ''; });
    const parts = () => [...title.querySelectorAll('.case__mask > span'), ...text.querySelectorAll('p')];
    const textIn = delay => {
      parts().forEach((s, i) => anim(s, [{ transform: 'translateY(100%)', clipPath: 'inset(0 0 100% 0)' }, { transform: 'translateY(0%)', clipPath: 'inset(0 0 0% 0)' }], { duration: 650, delay: delay + i * 35, easing: OUT }));
    };
    const imageIn = (delay, dur) => {
      anim(stage, [
        { clipPath: 'inset(42% 74% 42% 7% round 80px)', opacity: 0, offset: 0 },
        { opacity: 1, offset: .08 },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', opacity: 1, offset: 1 },
      ], { duration: dur, delay, easing: OUT });
      anim(cv, [{ filter: 'blur(26px)' }, { filter: 'blur(14px)', offset: .4 }, { filter: 'blur(0px)' }], { duration: dur + 250, delay, easing: 'ease-out' });
    };
    const live = () => el.getAnimations({ subtree: true });
    const PANEL_SMALL = 'inset(24% 26% 24% 26% round 50%)', PANEL_WIDE = 'inset(2% 0% 2% 0% round 34%)', PANEL_FULL = 'inset(0% 0% 0% 0% round 14px)';

    api.open = (c, from) => {
      if (api.isOpen) return;
      setup();
      opener = from || document.activeElement;
      live().forEach(a => a.cancel());
      el.hidden = false; api.isOpen = true; busy = false;
      root.classList.add('case-open');
      shift = 0; slide = null; parked = false;
      fill(c).then(near);
      anim(shade, [{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
      anim(panel, [
        { clipPath: PANEL_SMALL, opacity: 0, filter: 'blur(10px)', offset: 0, easing: 'cubic-bezier(.3, .6, .4, 1)' },
        { clipPath: PANEL_WIDE, opacity: 1, filter: 'blur(3px)', offset: .42, easing: 'cubic-bezier(.3, 0, .2, 1)' },
        { clipPath: PANEL_FULL, opacity: 1, filter: 'blur(0px)', offset: 1 },
      ], { duration: 720 });
      imageIn(60, 760);
      textIn(560);
      [closeBtn, nav].forEach(n => anim(n, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 520, easing: OUT }));
      (from ? closeBtn : panel).focus({ preventScroll: true });
    };
    api.close = () => {
      if (!api.isOpen || busy) return;
      busy = true;
      const o = { duration: reduce ? 1 : 180, fill: 'both', easing: 'ease-out' };
      [title, text, closeBtn, nav].forEach(n => n.animate([{ opacity: 1 }, { opacity: 0 }], o));
      if (!reduce) {
        cv.animate([{ filter: 'blur(0px)' }, { filter: 'blur(18px)' }], { duration: 300, fill: 'both' });
        stage.animate([{ clipPath: 'inset(0% 0% 0% 0% round 0px)', opacity: 1 }, { clipPath: 'inset(34% 45% 34% 7% round 90px)', opacity: 1, offset: .8 }, { clipPath: 'inset(45% 70% 45% 7% round 90px)', opacity: 0 }], { duration: 380, fill: 'both', easing: INOUT });
        panel.animate([{ clipPath: PANEL_FULL, opacity: 1, filter: 'blur(0px)' }, { clipPath: PANEL_WIDE, opacity: 1, filter: 'blur(1px)', offset: .5 }, { clipPath: PANEL_SMALL, opacity: 0, filter: 'blur(10px)' }], { duration: 520, fill: 'both', easing: INOUT });
      }
      shade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 1 : 520, fill: 'both', easing: 'ease-in' }).finished.then(() => {
        el.hidden = true; api.isOpen = false; busy = false; token++;
        root.classList.remove('case-open');
        live().forEach(a => a.cancel());
        [title, text, closeBtn, nav, cv, stage, panel, shade].forEach(n => n.getAnimations().forEach(a => a.cancel()));
        if (scene) drop();
        shift = 0; slide = null; parked = false;
        if (opener && opener.focus) opener.focus({ preventScroll: true });
        kick();
      }, () => {});
    };
    const go = d => {
      if (busy || !api.isOpen) return;
      busy = true;
      const next = list[mod(list.indexOf(cur) + d, list.length)];
      const dir = -d;                                          // Previous: everything slides down; Next: up
      const ms = reduce ? 1 : 300, outs = parts().map(n => n.animate([{ transform: 'translateY(0%)', clipPath: 'inset(0 0 0% 0)' }, { transform: 'translateY(-100%)', clipPath: 'inset(100% 0 0% 0)' }], { duration: ms, fill: 'both', easing: 'cubic-bezier(.5, 0, .9, .5)' }));
      Promise.all([move(dir, true), ...outs.map(a => a.finished)]).then(() => {
        cv.getAnimations().forEach(a => a.cancel());
        const ready = fill(next), my = token; veil(true);       // the new text waits for its pictures
        // all pictures first, so nothing jumps on the way in; a slow network does not hold it for long
        return Promise.race([ready, new Promise(r => setTimeout(r, 1500))]).then(() => {
          if (my !== token) return;
          busy = false; veil(false); move(dir, false); textIn(reduce ? 0 : 120); ready.then(near);
          if (!reduce) anim(cv, [{ filter: 'blur(14px)' }, { filter: 'blur(12px)', offset: .45 }, { filter: 'blur(0px)' }], { duration: 1050, easing: 'ease-out' });
        });
      }).catch(() => { busy = false; veil(false); });
    };

    /* ----- input ----- */
    closeBtn.addEventListener('click', api.close);
    shade.addEventListener('click', api.close);
    nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
    el.addEventListener('wheel', e => { e.preventDefault(); push(e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1)); }, { passive: false });
    let ly = 0, lt = 0, vy = 0;
    el.addEventListener('touchstart', e => { ly = e.touches[0].clientY; lt = e.timeStamp; vy = 0; }, { passive: true });
    el.addEventListener('touchmove', e => {
      if (e.cancelable) e.preventDefault();
      const c = e.touches[0].clientY, d = ly - c, dt = Math.max(1, e.timeStamp - lt);
      vy = vy * .6 + d / dt * .4; ly = c; lt = e.timeStamp; push(d * 1.25);
    }, { passive: false });
    el.addEventListener('touchend', e => { if (e.timeStamp - lt < 60) push(vy * 260); }, { passive: true });
    document.addEventListener('keydown', e => {
      if (!api.isOpen) return;
      const step = cv.clientHeight * .5;
      const keys = { Escape: api.close, ArrowRight: () => go(1), ArrowLeft: () => go(-1), ArrowDown: () => push(step), ArrowUp: () => push(-step), PageDown: () => push(step * 1.6), PageUp: () => push(-step * 1.6) };
      if (keys[e.key]) { e.preventDefault(); keys[e.key](); return; }
      if (e.key === ' ' && e.target.tagName !== 'BUTTON') e.preventDefault();
      if (e.key === 'Tab') {
        const f = [...el.querySelectorAll('button')], i = f.indexOf(document.activeElement);
        e.preventDefault(); f[mod(i + (e.shiftKey ? -1 : 1), f.length)].focus();
      }
    });
    addEventListener('resize', run);
    cv.addEventListener('webglcontextlost', e => e.preventDefault());
    cv.addEventListener('webglcontextrestored', () => { scene.init(); items = []; if (api.isOpen) fill(cur); });
    return api;
  })();

  cases.forEach(c => {
    c.btn.addEventListener('click', () => popup.open(c, c.btn));
    // keyboard: the focused case turns to the front
    c.btn.addEventListener('focus', () => {
      if (!spiral || !c.btn.matches(':focus-visible')) return;
      const j = list.indexOf(c), n = list.length, now = Math.round(whirl ? whirl.to : target);
      let d = mod(j + base - now, n); if (d > n / 2) d -= n;
      if (whirl) { whirl.next = now + d; return; }
      target = now + d; ease = .09; kick();
    });
  });
  if (!spiral) return;

  /* ---------- Start ---------- */
  const boot = () => { readTheme(); measure(); cases.forEach(c => covers.has(c) || makeCover(c)); makeFigure(); kick(); };
  boot();
  new MutationObserver(() => { const p = root.classList.contains('ov-open'); if (p !== panel) { panel = p; panelAt = performance.now(); } kick(); }).observe(root, { attributes: true, attributeFilter: ['class'] });   // go on once the menu or About closes
  // redraw the placeholder lettering once the web font has arrived
  if (document.fonts && document.fonts.load) Promise.all(['700 ultra-expanded 40px "Roboto Flex"', '500 ultra-expanded 40px "Roboto Flex"'].map(f => document.fonts.load(f))).then(() => { cases.forEach(makeCover); kick(); }, () => {});
  addEventListener('resize', () => { measure(); kick(); });

  // the cards whirl in when the page appears
  if (!reduce) {
    pos = -5; fade = 0; ease = .035;
    if (root.classList.contains('has-intro')) { target = -5; fadeTo = 0; document.addEventListener('intro:leaving', () => { target = REST; fadeTo = 1; kick(); }, { once: true }); }
  }

  /* ---------- Input ---------- */
  addEventListener('wheel', e => {
    if (busy() || e.ctrlKey) return;
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    spin(d * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1));
  }, { passive: true });
  let lx = 0, ly = 0, lt = 0, v = 0;
  canvas.addEventListener('touchstart', e => { lx = e.touches[0].clientX; ly = e.touches[0].clientY; lt = e.timeStamp; v = 0; }, { passive: true });
  canvas.addEventListener('touchmove', e => {                // up or left = forward
    if (e.cancelable) e.preventDefault();
    const x = e.touches[0].clientX, y = e.touches[0].clientY, dx = lx - x, dy = ly - y, d = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
    v = v * .6 + d / Math.max(1, e.timeStamp - lt) * .4; lx = x; ly = y; lt = e.timeStamp;
    spin(d * 1.5);
  }, { passive: false });
  canvas.addEventListener('touchend', e => { if (e.timeStamp - lt < 60) spin(v * 420); }, { passive: true });
  addEventListener('keydown', e => {
    if (busy() || e.defaultPrevented) return;
    const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 3, ArrowUp: -1, ArrowLeft: -1, PageUp: -3 }[e.key];
    if (d) { e.preventDefault(); spin(d * PX); }
  });

  // "View work" pops up beside the cursor while it rests on a card (mouse only)
  const tag = document.createElement('div');
  tag.className = 'view-tag'; tag.setAttribute('aria-hidden', 'true');
  tag.innerHTML = '<span class="view-tag__icon"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 9l1.5 1.5M15 9l-1.5 1.5M9 15l1.5-1.5M15 15l-1.5-1.5"/></svg></span><span class="view-tag__text">View work</span>';
  document.body.append(tag);
  let tagX = 0, tagY = 0, tagOn = false, tagRaf = 0, tagLast = 0;
  const TAG_W = 172, TAG_H = 36;
  function tagStep(now) {
    tagRaf = 0;
    const on = px !== null && typeof hover === 'number' && !whirl && !busy();
    if (px !== null) {
      const x = px + 18 + TAG_W > innerWidth ? px - 18 - TAG_W : px + 18, y = Math.min(py + 14, innerHeight - TAG_H - 8);
      const k = reduce || !tagOn && on ? 1 : 1 - Math.pow(.78, clamp((now - tagLast) / 16.7, .2, 4));     // starts at the cursor, then follows it softly
      tagX += (x - tagX) * k; tagY += (y - tagY) * k;
      tag.style.transform = `translate3d(${tagX.toFixed(1)}px, ${tagY.toFixed(1)}px, 0)`;
    }
    tagLast = now;
    if (on !== tagOn) { tagOn = on; tag.classList.toggle('is-on', on); }
    if (on) tagRaf = requestAnimationFrame(tagStep);
  }
  const showTag = () => { if (!tagRaf) tagRaf = requestAnimationFrame(tagStep); };

  function hoverAt() {
    const h = pick(px, py);
    if (h !== hover) { hover = h; canvas.style.cursor = h === null ? '' : 'pointer'; showTag(); }
  }
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX; py = e.clientY; if (!whirl) hoverAt(); kick();
  });
  // the grid follows the cursor over the whole page, links and texts included
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !reduce && !busy()) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; kick(); } });
  root.addEventListener('pointerleave', () => { tx = ty = 0; kick(); });
  canvas.addEventListener('pointerleave', () => { px = null; hover = null; canvas.style.cursor = ''; kick(); });
  canvas.addEventListener('click', e => {
    const i = pick(e.clientX, e.clientY);
    if (i === null) return;
    hover = null; canvas.style.cursor = '';
    if (i === 'figure') { const a = document.querySelector('a[href="#about"]'); if (a) a.click(); return; }   // the photo opens About
    popup.open(cardAt(i));
  });
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { spiral.init(); covers.clear(); figure = null; boot(); });
})();
