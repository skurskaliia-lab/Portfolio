// "One brand, everywhere" cards: staggered rise-in on scroll, 3D tilt toward the cursor,
// and the icon floats above the card and follows the pointer.
(() => {
  const cards = [...document.querySelectorAll('.pillar')];
  if (!cards.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal: each row rises in, cards in a row one after another
  if (!reduce && 'IntersectionObserver' in window) {
    cards.forEach(c => c.classList.add('is-hidden'));
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const i = cards.indexOf(e.target);
        const cols = getComputedStyle(e.target.parentElement).gridTemplateColumns.split(' ').length;
        e.target.style.transitionDelay = `${(i % cols) * 110}ms`;
        e.target.classList.remove('is-hidden');
        io.unobserve(e.target);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    cards.forEach(c => io.observe(c));
  }

  if (reduce || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  cards.forEach(host => {
    const card = host.querySelector('.pillar__card');
    const icon = host.querySelector('.pillar__icon');
    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, on = false;

    const tick = () => {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      card.style.transform = `rotateX(${(-cy * 7).toFixed(2)}deg) rotateY(${(cx * 9).toFixed(2)}deg)`;
      card.style.setProperty('--gx', `${(50 + cx * 50).toFixed(1)}%`);
      card.style.setProperty('--gy', `${(50 + cy * 50).toFixed(1)}%`);
      icon.style.transform = `translate3d(${(cx * 14).toFixed(2)}px, ${(cy * 10).toFixed(2)}px, ${on ? 40 : 0}px) rotate(${(cx * 8).toFixed(2)}deg)`;
      if (on || Math.abs(cx) + Math.abs(cy) > 0.002) raf = requestAnimationFrame(tick);
      else { raf = 0; card.style.transform = ''; icon.style.transform = ''; }
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };

    host.addEventListener('pointerenter', () => { on = true; host.classList.add('is-hover'); start(); });
    host.addEventListener('pointermove', e => {
      const r = host.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      start();
    });
    host.addEventListener('pointerleave', () => { on = false; tx = ty = 0; host.classList.remove('is-hover'); start(); });
  });
})();
