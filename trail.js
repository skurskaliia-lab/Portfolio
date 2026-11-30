/* Cursor dot trail: a soft white dot that springs after the pointer and leaves a tapering tail.
   The system cursor stays. The dot fades out over links and buttons. Off on touch and reduced motion. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cv = document.createElement('canvas');
  cv.className = 'dot-trail';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');

  let w = 0, h = 0, dpr = 1;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  addEventListener('resize', size);

  const R = 6;            // dot radius
  const LEN = 22;         // points kept in the tail
  const STIFF = 0.16, DAMP = 0.72;
  const target = { x: -100, y: -100 };
  const dot = { x: -100, y: -100, vx: 0, vy: 0 };
  const tail = [];
  let seen = false, show = 0, showTarget = 0, over = false, running = false;

  const HOT = 'a, button, [role="button"], input, textarea, select, label, summary, [data-contact], .avatar';

  addEventListener('pointermove', e => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    target.x = e.clientX; target.y = e.clientY;
    if (!seen) { dot.x = target.x; dot.y = target.y; seen = true; }
    over = !!(e.target.closest && e.target.closest(HOT));
    showTarget = over ? 0 : 1;
    start();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { showTarget = 0; start(); });
  addEventListener('blur', () => { showTarget = 0; start(); });

  function start() { if (!running) { running = true; requestAnimationFrame(tick); } }

  function tick() {
    dot.vx = (dot.vx + (target.x - dot.x) * STIFF) * DAMP;
    dot.vy = (dot.vy + (target.y - dot.y) * STIFF) * DAMP;
    dot.x += dot.vx; dot.y += dot.vy;
    show += (showTarget - show) * 0.18;

    tail.unshift({ x: dot.x, y: dot.y });
    if (tail.length > LEN) tail.pop();

    ctx.clearRect(0, 0, w, h);
    const light = document.documentElement.dataset.theme === 'light';
    const ink = light ? '20,20,20' : '235,235,235', fill = light ? '18,18,18' : '240,240,240', ring = light ? '120,120,120' : '140,140,140';
    if (show > 0.01) {
      ctx.lineCap = 'round';
      for (let i = 1; i < tail.length; i++) {
        const t = 1 - i / tail.length;            // 1 near the dot, 0 at the end
        ctx.beginPath();
        ctx.moveTo(tail[i - 1].x, tail[i - 1].y);
        ctx.lineTo(tail[i].x, tail[i].y);
        ctx.lineWidth = Math.max(0.5, 3 * t);
        ctx.strokeStyle = `rgba(${ink},${0.55 * t * show})`;
        ctx.stroke();
      }
      const r = R * (0.4 + 0.6 * show);
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${fill},${show})`;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = `rgba(${ring},${0.8 * show})`;
      ctx.stroke();
    }

    const still = Math.abs(target.x - dot.x) < 0.1 && Math.abs(target.y - dot.y) < 0.1 &&
      Math.abs(showTarget - show) < 0.005 &&
      tail.every(p => Math.abs(p.x - dot.x) < 0.1 && Math.abs(p.y - dot.y) < 0.1);
    if (still) { running = false; return; }
    requestAnimationFrame(tick);
  }
})();
