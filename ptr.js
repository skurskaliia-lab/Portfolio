// Pull to refresh (touch screens only). Pulling down while the page is at the very top
// fades out the frame and the navbar and slides in "Drag down to refresh"; releasing past
// the threshold reloads the page. Anything else (scrolling, side swipes, the popup, the
// page-load intro) is left untouched.
(() => {
  if (!matchMedia('(pointer: coarse)').matches) return;
  const root = document.documentElement;
  const tip = document.createElement('div');
  tip.className = 'ptr';
  tip.setAttribute('aria-hidden', 'true');
  tip.innerHTML = '<span class="ptr__text">Drag down to refresh</span>';
  document.body.appendChild(tip);
  const text = tip.firstChild;

  const MAX = 140, THRESHOLD = 90;           // px of finger travel (after resistance)
  let y0 = 0, x0 = 0, pull = 0, state = 'idle'; // idle | maybe | pulling | done

  const blocked = () =>
    root.classList.contains('modal-open') || root.classList.contains('ov-open') || root.classList.contains('menu-open') || root.classList.contains('has-intro') || window.scrollY > 0;

  const set = d => {
    pull = d;
    const p = Math.min(1, d / THRESHOLD);
    root.style.setProperty('--pull', p.toFixed(3));
    root.style.setProperty('--pull-px', d.toFixed(1) + 'px');
    const ready = d >= THRESHOLD;
    if (tip.classList.contains('is-ready') !== ready) {
      tip.classList.toggle('is-ready', ready);
      text.textContent = ready ? 'Release to refresh' : 'Drag down to refresh';
    }
  };
  const reset = () => {
    root.classList.add('ptr-back');
    root.classList.remove('ptr-on');
    set(0);
    setTimeout(() => root.classList.remove('ptr-back'), 350);
    state = 'idle';
  };

  addEventListener('touchstart', e => {
    if (state === 'done' || e.touches.length !== 1 || blocked()) { state = 'idle'; return; }
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; state = 'maybe';
  }, { passive: true });

  addEventListener('touchmove', e => {
    if (state === 'idle' || state === 'done') return;
    const dy = e.touches[0].clientY - y0, dx = e.touches[0].clientX - x0;
    if (state === 'maybe') {
      if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return;
      // only a clear downward drag at the top starts a pull; anything else is normal scrolling
      if (dy <= 0 || Math.abs(dx) > Math.abs(dy) || window.scrollY > 0) { state = 'idle'; return; }
      state = 'pulling';
      root.classList.add('ptr-on');
    }
    if (dy <= 8) { set(0); root.classList.remove('ptr-on'); state = 'maybe'; return; }  // dragged back up: hand scrolling back
    if (e.cancelable) e.preventDefault();          // stop the page itself from moving
    set(Math.min(MAX, (dy - 8) * 0.5));            // resistance: the indicator moves at half speed
  }, { passive: false });

  const end = () => {
    if (state !== 'pulling') { state = 'idle'; return; }
    if (pull >= THRESHOLD) {
      state = 'done';
      text.textContent = 'Refreshing…';
      tip.classList.add('is-loading');
      setTimeout(() => location.reload(), 250);
    } else reset();
  };
  addEventListener('touchend', end, { passive: true });
  addEventListener('touchcancel', () => { if (state === 'pulling') reset(); }, { passive: true });
})();
