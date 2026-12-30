// Page-load intro. Home: a small galloping horse (assets/gallop.gif) on the panel.
// Other pages: just the page name, briefly. Then the panel slides up with a curved
// bottom edge and the page fades in. Each page shows it only the first time it loads
// in a visit (see the inline <head> script that sets html.has-intro).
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
  if (mode === 'gallop') {             // Home: a small galloping horse as the loading sign
    requestAnimationFrame(() => el.classList.add('is-on'));
    setTimeout(() => {
      root.classList.add('intro-out');
      window.scrollTo(0, 0);
      document.dispatchEvent(new Event('intro:leaving'));
      setTimeout(done, 1000);
    }, 1700);
    return;
  }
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
})();
