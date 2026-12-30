// Sun/moon toggle. Until the visitor picks a theme, the site follows the device theme
// (light when the device doesn't say). A pick is remembered.
(() => {
  const root = document.documentElement;
  const btns = [...document.querySelectorAll('.theme-toggle')];   // header + side menu
  if (!btns.length) return;
  const sync = () => {
    const light = root.dataset.theme === 'light';
    btns.forEach(btn => {
      btn.setAttribute('aria-pressed', String(light));
      btn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = light ? '#f4f4f2' : '#1a1b1e';
  };
  sync();
  // follow the device while no choice is saved
  const mq = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem('theme'); } catch (e) { return null; } };
  if (mq && mq.addEventListener) mq.addEventListener('change', e => {
    if (saved()) return;
    root.dataset.theme = e.matches ? 'dark' : 'light';
    sync();
  });
  let t = 0;
  btns.forEach(btn => btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.classList.add('theme-anim');
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    sync();
    clearTimeout(t);
    t = setTimeout(() => root.classList.remove('theme-anim'), 450);
  }));
})();
