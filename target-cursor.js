// Target cursor: a dot with four spinning corners. Over anything clickable (links, buttons, photos)
// the corners stop spinning and lock onto the element's edges. Desktop only, off with reduced motion.
(() => {
  const mq = q => window.matchMedia(q).matches;
  if (!mq('(hover: hover) and (pointer: fine)')) return;
  const reduce = mq('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const TARGETS = 'a, button, [role="button"], label.chip, select, summary, .avatar, .ab-me__photo, .work__media, img';
  const CS = 12, PAD = 6, SPIN = 360 / 2000;   // corner size, gap around targets, deg per ms

  const el = document.createElement('div');
  el.className = 'tc is-hidden';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="tc__dot"></div>' + ['tl', 'tr', 'br', 'bl'].map(k => `<div class="tc__c tc__c--${k}"></div>`).join('');
  document.body.appendChild(el);
  root.classList.add('has-tc');
  const corners = [...el.querySelectorAll('.tc__c')];

  const idle = [[-1.5 * CS, -1.5 * CS], [0.5 * CS, -1.5 * CS], [0.5 * CS, 0.5 * CS], [-1.5 * CS, 0.5 * CS]];
  const cur = idle.map(p => p.slice());
  let mx = -100, my = -100, x = -100, y = -100, rot = 0, target = null, last = performance.now(), seen = false;

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (!seen) { x = mx; y = my; seen = true; el.classList.remove('is-hidden'); }
  }, { passive: true });
  document.addEventListener('pointerover', e => {
    const t = e.target.closest && e.target.closest(TARGETS);
    if (t === target) return;
    if (t && !target) rot = ((rot % 90) + 135) % 90 - 45;   // the square looks the same every 90°, so unwind from the nearest one
    target = t;
  });
  document.addEventListener('mouseleave', () => { el.classList.add('is-hidden'); seen = false; target = null; });
  addEventListener('pointerdown', () => el.classList.add('is-down'));
  addEventListener('pointerup', () => el.classList.remove('is-down'));

  const frame = now => {
    const dt = Math.min(now - last, 50); last = now;
    // the native top-layer dialog (contact popup) sits above everything: hand back the normal cursor there
    root.classList.toggle('tc-off', !!document.querySelector('dialog[open]'));

    const k = 1 - Math.pow(1 - 0.35, dt / 16.67);
    x += (mx - x) * k; y += (my - y) * k;

    let goal;
    if (target && target.isConnected) {
      const r = target.getBoundingClientRect();
      const l = r.left - PAD - x, t = r.top - PAD - y, rr = r.right + PAD - CS - x, b = r.bottom + PAD - CS - y;
      goal = [[l, t], [rr, t], [rr, b], [l, b]];
      rot += (0 - rot) * Math.min(1, k * 1.2);
    } else {
      target = null;
      goal = idle;
      if (!reduce) rot = (rot + SPIN * dt) % 360;
    }
    const ck = 1 - Math.pow(1 - 0.25, dt / 16.67);
    corners.forEach((c, i) => {
      cur[i][0] += (goal[i][0] - cur[i][0]) * ck;
      cur[i][1] += (goal[i][1] - cur[i][1]) * ck;
      c.style.transform = `translate(${cur[i][0].toFixed(1)}px, ${cur[i][1].toFixed(1)}px)`;
    });
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
