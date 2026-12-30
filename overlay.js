// About overlay: the photo in the header (and the hero photo / side-menu About) opens a
// full-screen panel about Lia. Its colours are the opposite of the page theme.
(() => {
  const SOCIALS = "<li><a href=\"https://www.linkedin.com/in/liia-skurska-82a101236\" target=\"_blank\" rel=\"noopener noreferrer\">LinkedIn<svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z\"/></svg></a></li><li><a href=\"https://dribbble.com/LiiaSkurska\" target=\"_blank\" rel=\"noopener noreferrer\">Dribbble<svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 24C5.385 24 0 18.615 0 12S5.385 0 12 0s12 5.385 12 12-5.385 12-12 12zm10.12-10.358c-.35-.11-3.17-.953-6.384-.438 1.34 3.684 1.887 6.684 1.992 7.308 2.3-1.555 3.936-4.02 4.395-6.87zm-6.115 7.808c-.153-.9-.75-4.032-2.19-7.77l-.066.02c-5.79 2.015-7.86 6.025-8.04 6.4 1.73 1.358 3.92 2.166 6.29 2.166 1.42 0 2.77-.29 4-.814zm-11.62-2.58c.232-.4 3.045-5.055 8.332-6.765.135-.045.27-.084.405-.12-.26-.585-.54-1.167-.832-1.74C7.17 11.775 2.206 11.71 1.756 11.7l-.004.312c0 2.633.998 5.037 2.634 6.855zm-2.42-8.955c.46.008 4.683.026 9.477-1.248-1.698-3.018-3.53-5.558-3.8-5.928-2.868 1.35-5.01 3.99-5.676 7.17zM9.6 2.052c.282.38 2.145 2.914 3.822 6 3.645-1.365 5.19-3.44 5.373-3.702-1.81-1.61-4.19-2.586-6.795-2.586-.825 0-1.63.1-2.4.285zm10.335 3.483c-.218.29-1.935 2.493-5.724 4.04.24.49.47.985.68 1.486.08.18.15.36.22.53 3.41-.43 6.8.26 7.14.33-.02-2.42-.88-4.64-2.31-6.38z\"/></svg></a></li><li><a href=\"https://signal.me/#p/+420601350440\" target=\"_blank\" rel=\"noopener noreferrer\">Signal<svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 0q-.934 0-1.83.139l.17 1.111a11 11 0 0 1 3.32 0l.172-1.111A12 12 0 0 0 12 0M9.152.34A12 12 0 0 0 5.77 1.742l.584.961a10.8 10.8 0 0 1 3.066-1.27zm5.696 0-.268 1.094a10.8 10.8 0 0 1 3.066 1.27l.584-.962A12 12 0 0 0 14.848.34M12 2.25a9.75 9.75 0 0 0-8.539 14.459c.074.134.1.292.064.441l-1.013 4.338 4.338-1.013a.62.62 0 0 1 .441.064A9.7 9.7 0 0 0 12 21.75c5.385 0 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25m-7.092.068a12 12 0 0 0-2.59 2.59l.909.664a11 11 0 0 1 2.345-2.345zm14.184 0-.664.909a11 11 0 0 1 2.345 2.345l.909-.664a12 12 0 0 0-2.59-2.59M1.742 5.77A12 12 0 0 0 .34 9.152l1.094.268a10.8 10.8 0 0 1 1.269-3.066zm20.516 0-.961.584a10.8 10.8 0 0 1 1.27 3.066l1.093-.268a12 12 0 0 0-1.402-3.383M.138 10.168A12 12 0 0 0 0 12q0 .934.139 1.83l1.111-.17A11 11 0 0 1 1.125 12q0-.848.125-1.66zm23.723.002-1.111.17q.125.812.125 1.66c0 .848-.042 1.12-.125 1.66l1.111.172a12.1 12.1 0 0 0 0-3.662M1.434 14.58l-1.094.268a12 12 0 0 0 .96 2.591l-.265 1.14 1.096.255.36-1.539-.188-.365a10.8 10.8 0 0 1-.87-2.35m21.133 0a10.8 10.8 0 0 1-1.27 3.067l.962.584a12 12 0 0 0 1.402-3.383zm-1.793 3.848a11 11 0 0 1-2.345 2.345l.664.909a12 12 0 0 0 2.59-2.59zm-19.959 1.1L.357 21.48a1.8 1.8 0 0 0 2.162 2.161l1.954-.455-.256-1.095-1.953.455a.675.675 0 0 1-.81-.81l.454-1.954zm16.832 1.769a10.8 10.8 0 0 1-3.066 1.27l.268 1.093a12 12 0 0 0 3.382-1.402zm-10.94.213-1.54.36.256 1.095 1.139-.266c.814.415 1.683.74 2.591.961l.268-1.094a10.8 10.8 0 0 1-2.35-.869zm3.634 1.24-.172 1.111a12.1 12.1 0 0 0 3.662 0l-.17-1.111q-.812.125-1.66.125a11 11 0 0 1-1.66-.125\"/></svg></a></li>";
  const ov = document.createElement('div');
  ov.className = 'ov';
  ov.id = 'about-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-labelledby', 'ov-title');
  ov.hidden = true;
  ov.innerHTML = `
    <div class="ov__panel">
      <button class="ov__close" type="button" aria-label="Close"><span></span><span></span></button>
      <div class="ov__inner">
        <ul class="socials ov__socials">${SOCIALS}</ul>
        <div class="ov__intro">
          <img class="ov__photo" src="assets/avatar.webp" alt="Portrait of Lia Skurska" width="120" height="120" decoding="async">
          <div>
            <h2 class="ov__name" id="ov-title">Lia Skurska</h2>
            <p class="ov__role">Brand &amp; Web Designer</p>
          </div>
        </div>
        <p class="ov__big">I'm a brand &amp; web designer who helps small businesses and independent brands find their look, from the first logo sketch to a live website.</p>
        <p class="ov__text">Identity and website come from one person. I design the brand and build the site myself, so it feels the same everywhere, nothing gets lost in handoffs and your budget goes further.</p>
        <dl class="ov__stats">
          <div><dt>5+</dt><dd>years of experience</dd></div>
          <div><dt>50+</dt><dd>projects delivered</dd></div>
          <div><dt>10+</dt><dd>brands launched</dd></div>
        </dl>
        <section class="ov__do" aria-labelledby="ov-do">
          <p class="ov__label" id="ov-do">What I do</p>
          <ol class="ov__list">
            <li><h3>Branding</h3><p>Logo, colours, type and the rules that hold them together. An identity your team can actually use.</p></li>
            <li><h3>Websites</h3><p>Landing pages and online stores where structure and copy hierarchy do the selling.</p></li>
            <li><h3>Campaigns</h3><p>One idea, rolled out across social, ads, email and print, ready on launch day.</p></li>
          </ol>
        </section>
        <p class="ov__cta">Have a project in mind? <a href="contact.html" class="cta">Book a call →</a></p>
      </div>
    </div>`;
  document.body.appendChild(ov);

  const root = document.documentElement;
  const panel = ov.querySelector('.ov__panel');
  const closeBtn = ov.querySelector('.ov__close');
  let opener = null, hideT = 0;

  const open = from => {
    clearTimeout(hideT);
    opener = from || null;
    ov.hidden = false;
    panel.scrollTop = 0;
    root.classList.remove('menu-open');                 // close the side menu if it was open
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ov-open')));
    setTimeout(() => closeBtn.focus({ preventScroll: true }), 50);
  };
  const close = () => {
    if (!root.classList.contains('ov-open')) return;
    root.classList.remove('ov-open');
    hideT = setTimeout(() => { ov.hidden = true; }, 700);
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  };

  // open straight away for links like index.html#about
  if (location.hash === '#about') requestAnimationFrame(() => open());

  // any #about link opens the panel instead (photo, hero photo, side menu)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#about"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    open(a);
  });
  closeBtn.addEventListener('click', close);
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  document.addEventListener('keydown', e => {
    if (!root.classList.contains('ov-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {                                // keep focus inside the panel
      const f = [...ov.querySelectorAll('a, button')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
