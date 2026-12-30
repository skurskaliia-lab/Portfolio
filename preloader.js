// Page-load intro. Home ("name"): a dot grows into the round photo, the name
// bounces in, then both fly into the header. Other pages: just the page name on a
// panel that slides up with a curved edge. Each page shows it only the first time it
// loads in a visit (see the inline <head> script that sets html.has-intro).
(() => {
  const root = document.documentElement;
  const el = document.querySelector('.preloader');
  const done = () => {
    root.classList.remove('has-intro', 'intro-out');
    if (el) el.remove();
    document.dispatchEvent(new Event('intro:done'));
  };
  if (!el || !root.classList.contains('has-intro')) { if (el) el.remove(); return; }

  const mode = el.dataset.intro || 'greetings';
  if (mode === 'name') return nameIntro();
  const WORDS = mode === 'greetings'
    ? ['Hello', 'Вітаю', 'Ahoj', 'Bonjour', 'Ciao', 'Hola', 'Hallo', 'Cześć', 'Olá']
    : [mode];
  const word = el.querySelector('.preloader__word');
  const FIRST = WORDS.length > 1 ? 900 : 650, NEXT = 170;
  let i = 0;
  word.textContent = WORDS[0];
  requestAnimationFrame(() => el.classList.add('is-on'));

  const step = () => {
    i++;
    if (i < WORDS.length) {
      word.textContent = WORDS[i];
      setTimeout(step, i === WORDS.length - 1 ? 420 : NEXT);
      return;
    }
    // slide away
    root.classList.add('intro-out');
    window.scrollTo(0, 0);
    document.dispatchEvent(new Event('intro:leaving'));   // page content starts fading in under the panel
    setTimeout(done, 1000);
  };
  setTimeout(step, FIRST);

  // Home: a dot grows into the round photo, the name bounces in letter by letter
  // underneath, then both fly to their places in the header (photo right, name left).
  function nameIntro() {
    const NAME = 'Lia Skurska';
    const img = el.querySelector('.pl-avatar');
    const name = el.querySelector('.pl-name');
    name.innerHTML = [...NAME].map((c, i) =>
      `<span class="pl-ch" style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    const go = () => requestAnimationFrame(() => el.classList.add('is-on'));
    if (img.complete) go(); else { img.addEventListener('load', go, { once: true }); img.addEventListener('error', go, { once: true }); }

    const fly = (from, to, origin) => {
      const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      if (!b.width) { from.style.opacity = 0; return; }          // target hidden: just fade
      const s = origin === 'name'
        ? parseFloat(getComputedStyle(to).fontSize) / parseFloat(getComputedStyle(from).fontSize)
        : b.width / a.width;
      // photo scales from its centre, the name from its left-centre (see transform-origin)
      const dx = origin === 'name' ? b.left - a.left : (b.left + b.width / 2) - (a.left + a.width / 2);
      const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
      from.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
    };
    setTimeout(() => {
      window.scrollTo(0, 0);
      el.classList.add('is-flying');
      fly(img, document.querySelector('.topbar .head-avatar img') || img, 'img');
      fly(name, document.querySelector('.topbar .brand-name a') || name, 'name');
      setTimeout(() => {
        root.classList.add('intro-out');
        document.dispatchEvent(new Event('intro:leaving'));
        setTimeout(done, 600);
      }, 950);
    }, 2000);
  }
})();
