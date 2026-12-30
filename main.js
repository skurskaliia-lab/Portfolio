(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Social pills lean toward the cursor ---------- */
  const pills = [...document.querySelectorAll('.socials a')];
  const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;  // phones/tablets: no cursor effects
  if (!reduce && hasMouse) {
    const RANGE = 90, PULL = 0.32;     // vertical lean only, so the gap between pills never changes
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      pills.forEach(a => {
        const r = a.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        const k = d < RANGE ? (1 - d / RANGE) * PULL : 0;
        a.style.translate = `0px ${(dy * k).toFixed(1)}px`;
      });
    }, { passive: true });
  }
  /* ---------- Hero reacts to the cursor: layers drift with depth, photo tilts ---------- */
  const heroEl = document.querySelector('.hero');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (heroEl && fine && !reduce) {
    // depth = how far (px) each layer drifts when the cursor reaches the edge of the screen
    const layers = [
      ['.avatar-wrap', 44], ['.hero__title', 34], ['.hero__bio', 22],
      ['.hero__status', 16], ['.socials', 28],
    ].map(([sel, d]) => [heroEl.querySelector(sel), d]).filter(([el]) => el);
    const avatar = heroEl.querySelector('.avatar');
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const inView = () => heroEl.getBoundingClientRect().bottom > 0;
    const frame = () => {
      x += (tx - x) * 0.09; y += (ty - y) * 0.09;
      const done = Math.abs(tx - x) < 0.0015 && Math.abs(ty - y) < 0.0015;
      if (done) { x = tx; y = ty; }
      // vertical drift is halved so the stacked rows never bump into each other
      layers.forEach(([el, d]) => { el.style.translate = `${(-x * d).toFixed(2)}px ${(-y * d * 0.5).toFixed(2)}px`; });
      raf = done ? 0 : requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !inView()) return;
      tx = e.clientX / window.innerWidth * 2 - 1;
      ty = e.clientY / window.innerHeight * 2 - 1;
      kick();
      if (avatar) {
        const r = avatar.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const k = Math.max(0, 1 - Math.hypot(dx, dy) / 700);
        avatar.style.transform = `perspective(320px) rotateY(${(dx / 40 * k).toFixed(2)}deg) rotateX(${(-dy / 40 * k).toFixed(2)}deg)`;
      }
    }, { passive: true });
    // cursor left the window: everything drifts back home
    document.addEventListener('mouseout', e => {
      if (e.relatedTarget) return;
      tx = ty = 0; kick();
      if (avatar) avatar.style.transform = '';
    });
  }

  /* ---------- Name tooltip over the avatar: pops up with a spring and sways with the cursor ---------- */
  const tipWrap = document.querySelector('.avatar-wrap');
  if (tipWrap) {
    const av = tipWrap.querySelector('.avatar');
    const inner = tipWrap.querySelector('.avatar-tip__inner');
    let target = 0, x = 0, v = 0, raf = 0;
    const tick = () => {
      // damped spring: a little overshoot, then settles
      v = (v + (target - x) * 0.12) * 0.72;
      x += v;
      inner.style.setProperty('--tip-x', (x * 0.5).toFixed(2) + 'px');
      inner.style.setProperty('--tip-r', (x * 0.45).toFixed(2) + 'deg');
      raf = Math.abs(target - x) < 0.05 && Math.abs(v) < 0.05 ? 0 : requestAnimationFrame(tick);
    };
    const kickTip = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const show = () => tipWrap.classList.add('is-tip');
    const hide = () => { tipWrap.classList.remove('is-tip'); target = 0; kickTip(); };
    av.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(); });
    av.addEventListener('pointerleave', hide);
    av.addEventListener('focus', show);
    av.addEventListener('blur', hide);
    if (!reduce && hasMouse) av.addEventListener('pointermove', e => {
      const r = av.getBoundingClientRect();
      target = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2))) * 28;
      kickTip();
    });
  }

  if (!window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('is-gsap');

  /* ---------- Hero: slide up with progressive blur ---------- */
  // Slide runs over the whole hero; blur and fade stay off for the first half,
  // then ramp up steeply (power3.in) so the hero stays sharp longer.
  if (!reduce) {
    const heroTl = gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
    });
    // blur zone starts 5rem (80px) of scroll earlier than the 35% mark, ending at the same point
    const extra = (5 * parseFloat(getComputedStyle(document.documentElement).fontSize)) / document.querySelector('.hero').offsetHeight;
    heroTl
      .fromTo('.hero__inner', { yPercent: 0 }, { yPercent: -22, ease: 'none', duration: 1 }, 0)
      .fromTo('.hero__inner', { filter: 'blur(0px)' }, { filter: 'blur(18px)', ease: 'power2.in', duration: 0.62 + extra }, 0.35 - extra)
      .fromTo('.hero__inner', { opacity: 1 }, { opacity: 0, ease: 'power2.in', duration: 0.55 }, 0.42);
  }

  /* ---------- Nav: highlight the section in view ---------- */
  const links = [...document.querySelectorAll('.nav__link')];
  const setActive = hash => links.forEach(l => {
    const on = l.getAttribute('href') === hash;
    l.classList.toggle('is-active', on);
    on ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current');
  });
  const sections = ['#top', '#works'].map(id => document.querySelector(id)).filter(Boolean);
  const pickActive = () => {
    let current = '#top';
    sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.5) current = '#' + s.id; });
    setActive(current);
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: pickActive });
  pickActive();

})();
