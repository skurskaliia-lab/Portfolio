// Sun/moon toggle: switches between the dark (default) and light theme and remembers the choice.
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
    if (meta) meta.content = light ? '#f4f4f2' : '#0b0b0b';
  };
  sync();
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
