// Every button and link leans a little towards the cursor (mouse only) and springs back.
// How far it may go is measured from its neighbours, so two of them never touch.
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  const PULL = .3;       // share of the distance from the centre to the cursor
  const MAX = 9;         // pixels, at most
  const SAFE = 6;        // pixels that always stay free between two neighbours
  const REACH = 8;       // the pull starts a little before the cursor touches the element
  const SELECTOR = 'a[href], button, .chip span';
  const state = new Map();                                   // element -> { x, y: now, tx, ty: goal }
  let raf = 0, last = 0, active = null, rects = [], stamp = 0, scope = null;

  // only what lies on top reacts: an open panel hides the page below it
  const top = () => root.classList.contains('case-open') ? '.case' : root.classList.contains('ov-open') ? '.ov.is-open' : root.classList.contains('menu-open') ? '.side-menu, .menu-btn' : 'body';
  function measure() {
    const where = [...document.querySelectorAll(top())], base = where.includes(document.body);
    rects = [];
    where.forEach(w => (w.matches('button') ? [w] : w.querySelectorAll(SELECTOR)).forEach(el => {
      if (el.closest('.works__list') || base && el.closest('.ov, .case, .side-menu')) return;
      const s = getComputedStyle(el);
      if (s.visibility === 'hidden' || s.display === 'none' || s.opacity === '0') return;
      // the words themselves, not the empty box around them; a button with its own surface counts whole
      let r = el.getBoundingClientRect();
      if (!r.width || r.width > 420) return;
      const plain = s.backgroundColor === 'rgba(0, 0, 0, 0)' && s.borderTopWidth === '0px' && el.textContent.trim();
      const box = r;
      if (plain) { const g = document.createRange(); g.selectNodeContents(el); r = g.getBoundingClientRect(); }
      const o = state.get(el) || { x: 0, y: 0 };
      rects.push({ el, l: r.left - o.x, r: r.right - o.x, t: r.top - o.y, b: r.bottom - o.y, bl: box.left - o.x, br: box.right - o.x, bt: box.top - o.y, bb: box.bottom - o.y });
    }));
    // half of the free space to the nearest neighbour on each side (the other half is the neighbour's)
    rects.forEach(a => {
      let gx = 1e4, gy = 1e4;
      rects.forEach(b => {
        if (a === b || a.el.contains(b.el) || b.el.contains(a.el)) return;
        const dx = Math.max(b.l - a.r, a.l - b.r), dy = Math.max(b.t - a.b, a.t - b.b);
        if (dy < SAFE) gx = Math.min(gx, dx);                // side by side
        if (dx < SAFE) gy = Math.min(gy, dy);                // one above the other
      });
      a.mx = Math.max(0, Math.min(MAX, (gx - SAFE) / 2, a.l - 4, innerWidth - a.r - 4));
      a.my = Math.max(0, Math.min(MAX, (gy - SAFE) / 2, a.t - 4, innerHeight - a.b - 4));
    });
  }
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  function step(now) {
    raf = 0;
    const k = 1 - Math.pow(.84, Math.min(4, (now - last) / 16.7)); last = now;
    state.forEach((s, el) => {
      s.x += (s.tx - s.x) * k; s.y += (s.ty - s.y) * k;
      if (!s.tx && !s.ty && Math.abs(s.x) + Math.abs(s.y) < .05) { el.style.translate = ''; el.style.transition = s.css; state.delete(el); return; }
      el.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
    });
    if (state.size) raf = requestAnimationFrame(step);
  }
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const release = () => { if (active) { const s = state.get(active.el); if (s) s.tx = s.ty = 0; active = null; run(); } };

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (e.timeStamp - stamp > 200 || scope !== top()) { stamp = e.timeStamp; scope = top(); measure(); }
    let hit = null, best = 1e9;
    for (const a of rects) {
      if (e.clientX < a.bl - REACH || e.clientX > a.br + REACH || e.clientY < a.bt - REACH || e.clientY > a.bb + REACH) continue;
      const d = Math.hypot(Math.max(a.bl - e.clientX, e.clientX - a.br, 0), Math.max(a.bt - e.clientY, e.clientY - a.bb, 0)) + Math.hypot(e.clientX - (a.l + a.r) / 2, e.clientY - (a.t + a.b) / 2) * .01;
      if (d < best) { best = d; hit = a; }
    }
    if (!hit) return release();
    if (active && active.el !== hit.el) release();
    active = hit;
    let s = state.get(hit.el);
    if (!s) {
      s = { x: 0, y: 0, css: hit.el.style.transition };
      const c = getComputedStyle(hit.el);
      if (c.display === 'inline') hit.el.style.display = 'inline-block';                // a plain inline link cannot be moved
      hit.el.style.transition = c.transition === 'none' || /^all 0s/.test(c.transition) ? 'none' : c.transition + ', translate 0s';
      state.set(hit.el, s);
    }
    s.tx = clamp((e.clientX - (hit.l + hit.r) / 2) * PULL, hit.mx);
    s.ty = clamp((e.clientY - (hit.t + hit.b) / 2) * PULL, hit.my);
    run();
  }, { passive: true });
  root.addEventListener('pointerleave', release);
  addEventListener('blur', release);
  addEventListener('scroll', () => { stamp = 0; }, { passive: true, capture: true });
})();
