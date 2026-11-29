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

  // Glow follows the cursor on service rows
  document.querySelectorAll('.ab-do__row').forEach(row => {
    row.addEventListener('pointermove', e => {
      const b = row.getBoundingClientRect();
      row.style.setProperty('--mx', `${((e.clientX - b.left) / b.width) * 100}%`);
    });
  });
})();
