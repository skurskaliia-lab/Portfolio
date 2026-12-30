// Fade-in content: elements start blurred and transparent, then sharpen into view
// on load (in order) and as they scroll into the viewport. Off with reduced motion.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('js-fade')) return;
  if (!('IntersectionObserver' in window)) { root.classList.remove('js-fade'); return; }
  root.classList.add('fade-ready');
  const SEL = [
    '.nav', '.hero__main', '.socials', '.works__viewport', '.home__intro', '.home__cats', '.home__foot',
    '.ab-label', '.footer', '.ct-head', '.ct-grid',
  ].join(',');
  const els = [...document.querySelectorAll(SEL)];
  if (!els.length) { root.classList.remove('js-fade'); return; }
  els.forEach(el => el.classList.add('fade-content'));

  let queue = 0, flush = 0;
  const reveal = el => {
    // things that appear together (e.g. on first load) come in one after another
    el.style.transitionDelay = (queue++ * 0.12).toFixed(2) + 's';
    if (!flush) flush = requestAnimationFrame(() => { queue = 0; flush = 0; });
    el.classList.add('is-in');
    el.addEventListener('transitionend', function done(e) {
      if (e.target !== el || e.propertyName !== 'opacity') return;
      el.removeEventListener('transitionend', done);
      el.classList.add('fade-done');            // drop the filter once it is sharp
      el.style.transitionDelay = '';
    });
  };
  let started = false;
  const start = () => { if (started) return; started = true; els.forEach(el => io.observe(el)); };
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { io.unobserve(e.target); reveal(e.target); }
  }), { threshold: 0.1 });
  // with the page-load intro, wait until its panel starts sliding away
  if (root.classList.contains('has-intro')) { document.addEventListener('intro:leaving', () => setTimeout(start, 350), { once: true }); setTimeout(start, 7500); }
  else start();
})();
