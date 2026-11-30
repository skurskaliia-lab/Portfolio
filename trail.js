/* Cursor dot trail: a soft dot that springs after the pointer and leaves a smooth tapering tail.
   The tail is drawn as one filled ribbon along a smoothed curve, so it has no joints or beads,
   and the motion is time-based, so it looks the same on 60 Hz and 120 Hz screens.
   The system cursor stays. The dot fades out over links and buttons. Off on touch and reduced motion. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cv = document.createElement('canvas');
  cv.className = 'dot-trail';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');

  let w = 0, h = 0;
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  addEventListener('resize', size);

  const R = 6;              // dot radius
  const TAIL_MS = 260;      // how long a point stays in the tail
  const MAX_W = 3.2;        // tail width next to the dot
  const LAG = 55;           // ms: how far the dot trails the pointer (eased, never overshoots)
  const STEP = 2;           // px: a new tail point only after the dot has moved this far
  const target = { x: -100, y: -100 };
  const dot = { x: -100, y: -100 };
  let tail = [];            // newest first: { x, y, t }
  let seen = false, show = 0, showTarget = 0, running = false, last = 0;

  const HOT = 'a, button, [role="button"], input, textarea, select, label, summary, [data-contact], .avatar';

  addEventListener('pointermove', e => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    target.x = e.clientX; target.y = e.clientY;
    if (!seen) { dot.x = target.x; dot.y = target.y; seen = true; }
    showTarget = e.target.closest && e.target.closest(HOT) ? 0 : 1;
    start();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { showTarget = 0; start(); });
  addEventListener('blur', () => { showTarget = 0; start(); });

  function start() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }

  // Catmull-Rom through the tail points, a few samples per segment -> a smooth centre line
  function smooth(pts) {
    if (pts.length < 3) return pts;
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      for (let s = 0; s < 4; s++) {
        const t = s / 4, t2 = t * t, t3 = t2 * t;
        out.push({
          t: p1.t + (p2.t - p1.t) * t,
          x: .5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
          y: .5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
        });
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  function tick(now) {
    const k = Math.min(now - last, 50) / (1000 / 60);   // frames elapsed at 60 fps
    last = now;
    // critically damped easing: glides into the pointer and stops without any wobble
    const e = 1 - Math.exp(-(k * 1000 / 60) / LAG);
    dot.x += (target.x - dot.x) * e; dot.y += (target.y - dot.y) * e;
    show += (showTarget - show) * Math.min(1, 0.18 * k);

    // the head of the tail always sits on the dot; older points are kept only when the dot
    // has really moved, so a slow or stopping cursor never adds jittery micro-segments
    const head = { x: dot.x, y: dot.y, t: now };
    if (tail.length > 1 && Math.hypot(tail[1].x - dot.x, tail[1].y - dot.y) < STEP) tail[0] = head;
    else tail.unshift(head);
    // drop expired points, but cut the last one exactly at TAIL_MS so the tail end
    // retracts continuously instead of jumping one point at a time
    let cut = tail.findIndex((p, i) => i > 0 && now - p.t >= TAIL_MS);
    if (cut > 0) {
      const a = tail[cut - 1], b = tail[cut];
      const f = Math.min(1, Math.max(0, (now - TAIL_MS - a.t) / ((b.t - a.t) || -1)));
      const end = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, t: now - TAIL_MS };
      tail = tail.slice(0, cut); tail.push(end);
    }

    const light = document.documentElement.dataset.theme === 'light';
    const ink = light ? '18,18,18' : '240,240,240', ring = light ? '120,120,120' : '140,140,140';

    ctx.clearRect(0, 0, w, h);
    if (show > 0.01) {
      const line = smooth(tail);
      const n = line.length;
      if (n > 2) {
        // one filled ribbon: width tapers from the dot to nothing, normals from neighbours
        const L = [], Rt = [];
        let px = 0, py = 0;
        for (let i = 0; i < n; i++) {
          const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)];
          let nx = -(b.y - a.y), ny = b.x - a.x;
          const len = Math.hypot(nx, ny);
          // on near-zero segments keep the previous direction instead of a random one
          if (len < 0.5) { nx = px; ny = py; } else { nx /= len; ny /= len; px = nx; py = ny; }
          // width follows the point's age, not its index, so nothing re-scales when points expire
          const age = Math.min(1, Math.max(0, (now - line[i].t) / TAIL_MS));
          const half = MAX_W * Math.pow(1 - age, 1.2) / 2;
          L.push([line[i].x + nx * half, line[i].y + ny * half]);
          Rt.push([line[i].x - nx * half, line[i].y - ny * half]);
        }
        const head = line[0], end = line[n - 1];
        const g = ctx.createLinearGradient(head.x, head.y, end.x, end.y);
        g.addColorStop(0, `rgba(${ink},${0.6 * show})`);
        g.addColorStop(1, `rgba(${ink},${0.6 * show * Math.max(0, 1 - (now - end.t) / TAIL_MS)})`);
        ctx.beginPath();
        ctx.moveTo(L[0][0], L[0][1]);
        for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
        for (let i = n - 1; i >= 0; i--) ctx.lineTo(Rt[i][0], Rt[i][1]);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();
      }
      const r = R * (0.4 + 0.6 * show);
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ink},${show})`;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = `rgba(${ring},${0.8 * show})`;
      ctx.stroke();
    }

    const settled = Math.abs(target.x - dot.x) < 0.05 && Math.abs(target.y - dot.y) < 0.05 &&
      Math.abs(showTarget - show) < 0.005 && tail.length <= 1;
    if (settled) { running = false; ctx.clearRect(0, 0, w, h); if (show > 0.01) drawDotOnly(); return; }
    requestAnimationFrame(tick);
  }
  function drawDotOnly() {
    const light = document.documentElement.dataset.theme === 'light';
    const ink = light ? '18,18,18' : '240,240,240', ring = light ? '120,120,120' : '140,140,140';
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, R * (0.4 + 0.6 * show), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${ink},${show})`; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(${ring},${0.8 * show})`; ctx.stroke();
  }
  // redraw the resting dot in the new colours when the theme changes
  new MutationObserver(() => { if (!running && seen) { ctx.clearRect(0, 0, w, h); if (show > 0.01) drawDotOnly(); } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
