// Page-load intro: "Hello" in a few languages flashes on a light panel,
// then the panel slides up with a curved bottom edge and the page fades in.
// Shown once per browser session (see the inline <head> script that sets html.has-intro).
(() => {
  const root = document.documentElement;
  const el = document.querySelector('.preloader');
  const done = () => {
    root.classList.remove('has-intro', 'intro-out');
    if (el) el.remove();
    document.dispatchEvent(new Event('intro:done'));
  };
  if (!el || !root.classList.contains('has-intro')) { if (el) el.remove(); return; }

  const WORDS = ['Hello', 'Вітаю', 'Ahoj', 'Bonjour', 'Ciao', 'Hola', 'Hallo', 'Cześć', 'Olá'];
  const word = el.querySelector('.preloader__word');
  const FIRST = 900, NEXT = 170;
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
