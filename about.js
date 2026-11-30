// About page motion: the statement frame grows from a poster into a wide banner while its lines
// appear one by one; sections fade up; the hover glow on service rows follows the cursor.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const story = document.querySelector('.ab-story');
  const frame = document.querySelector('.ab-frame');
  const lines = [...document.querySelectorAll('.ab-story__lines span')];
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  function update() {
    if (!story) return;
    const r = story.getBoundingClientRect();
    const total = story.offsetHeight - innerHeight;
    const p = clamp(-r.top / total);
    lines.forEach((l, i) => l.classList.toggle('is-on', reduce || p > 0.04 + i * 0.12));
    const phone = innerWidth <= 640;
    const g = ease(clamp((p - 0.38) / 0.5));                    // poster -> banner
    const w0 = phone ? 82 : 38, w1 = phone ? 90 : 84;            // vw
    const h0 = phone ? 64 : 72, h1 = phone ? 40 : 46;            // vh
    frame.style.setProperty('--w', `${lerp(w0, w1, g)}vw`);
    frame.style.setProperty('--h', `${lerp(h0, h1, g)}vh`);
    frame.style.setProperty('--orb', (0.6 + g * 0.55).toFixed(3));
    frame.style.setProperty('--orb-o', (0.6 + g * 0.25).toFixed(3));
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  // Fade-up for the lower blocks
  const items = document.querySelectorAll('.ab-do__row, .ab-do__aside, .ab-me__grid, .ab-stats div');
  if (!reduce && 'IntersectionObserver' in window) {
    items.forEach(el => el.classList.add('ab-reveal'));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    items.forEach(el => io.observe(el));
  }

  // About photo: tilts slightly toward the cursor, the picture drifts inside its frame
  const photo = document.querySelector('.ab-me__photo');
  if (photo && !reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const img = photo.querySelector('img');
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const frame = () => {
      x += (tx - x) * 0.09; y += (ty - y) * 0.09;
      const done = Math.abs(tx - x) < 0.001 && Math.abs(ty - y) < 0.001;
      if (done) { x = tx; y = ty; }
      photo.style.transform = `perspective(1200px) rotateY(${(x * 4).toFixed(2)}deg) rotateX(${(-y * 3).toFixed(2)}deg)`;
      if (img) img.style.translate = `${(-x * 10).toFixed(2)}px ${(-y * 10).toFixed(2)}px`;
      raf = done ? 0 : requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = photo.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      // -1..1 from the photo's centre, scaled by the viewport so the whole screen steers it
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)));
      kick();
    }, { passive: true });
    document.addEventListener('mouseout', e => { if (!e.relatedTarget) { tx = ty = 0; kick(); } });
  }

  // Glow follows the cursor on service rows
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.querySelectorAll('.ab-do__row').forEach(row => {
    row.addEventListener('pointermove', e => {
      const b = row.getBoundingClientRect();
      row.style.setProperty('--mx', `${((e.clientX - b.left) / b.width) * 100}%`);
    });
  });
})();
