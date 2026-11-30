// Contact form in a "liquid glass" popup. Opened by any element with [data-contact]
// (optionally [data-service="landing|ecommerce|portfolio|marketing"] to preselect a chip).
(() => {
  const EMAIL = 'skurskaliia@gmail.com';
  const ACTION = 'https://formspree.io/f/myewvleo';

  const dlg = document.createElement('dialog');
  dlg.className = 'modal';
  dlg.setAttribute('aria-labelledby', 'modal-title');
  dlg.innerHTML = `
    <div class="modal__glass">
      <button class="modal__close" type="button" aria-label="Close">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
      <header class="modal__head">
        <h2 class="modal__title" id="modal-title">Let's talk</h2>
        <p class="modal__lead">Tell me about your brand or product by filling in the form, or write to me directly at <a href="mailto:${EMAIL}" class="cta">${EMAIL}</a></p>
      </header>
      <form class="form modal__form" action="${ACTION}" method="post" novalidate>
        <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
        <input type="hidden" name="_subject" value="New enquiry from the portfolio site">
        <fieldset class="chips">
          <legend>What do you need?</legend>
          <label class="chip"><input type="radio" name="service" value="branding" checked><span>Branding</span></label>
          <label class="chip"><input type="radio" name="service" value="website"><span>Website</span></label>
          <label class="chip"><input type="radio" name="service" value="campaign"><span>Marketing campaign</span></label>
          <label class="chip"><input type="radio" name="service" value="other"><span>Something different</span></label>
        </fieldset>
        <div class="form__row">
          <div class="field"><label for="m-name">Your name</label><input id="m-name" name="name" type="text" autocomplete="name" placeholder="Jane Doe" required></div>
          <div class="field"><label for="m-email">Email</label><input id="m-email" name="email" type="email" autocomplete="email" placeholder="jane@company.com" required></div>
        </div>
        <div class="field">
          <label for="m-budget">Budget</label>
          <select id="m-budget" name="budget">
            <option value="">Not sure yet</option><option>Under $1,000</option><option>$1,000 – $3,000</option><option>$3,000 – $6,000</option><option>$6,000+</option>
          </select>
        </div>
        <div class="field"><label for="m-msg">About the project</label><textarea id="m-msg" name="message" placeholder="What are you launching, who is it for, and when do you need it?" required></textarea></div>
        <button class="form__submit" type="submit">Send message <span aria-hidden="true">→</span></button>
        <p class="form__error" role="alert" hidden>Something went wrong. Please try again or email me directly.</p>
        <div class="form__done" role="status" aria-live="polite">
          <h2>Thanks!</h2>
          <p>Your message just flew into my inbox. I'll get back to you as soon as possible.</p>
        </div>
      </form>
    </div>`;
  document.body.appendChild(dlg);

  // Watery distortion for the entrance: noise ripples the glass, then settles to zero.
  const svgNS = 'http://www.w3.org/2000/svg';
  const fx = document.createElementNS(svgNS, 'svg');
  fx.setAttribute('width', '0'); fx.setAttribute('height', '0'); fx.setAttribute('aria-hidden', 'true');
  fx.style.position = 'absolute';
  fx.innerHTML = `<filter id="modal-liquid" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.005 0.009" numOctaves="1" seed="3" result="n">
        <animate attributeName="baseFrequency" dur="0.9s" values="0.005 0.009;0.003 0.006" fill="freeze" begin="indefinite"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G">
        <animate attributeName="scale" dur="0.9s" values="60;10;0;0" keyTimes="0;0.4;0.65;1" fill="freeze" begin="indefinite"/>
      </feDisplacementMap>
    </filter>`;
  document.body.appendChild(fx);
  const ripple = (from) => fx.querySelectorAll('animate').forEach(a => {
    if (from === 'out' && a.getAttribute('attributeName') === 'scale') { a.setAttribute('values', '0;40'); a.setAttribute('keyTimes', '0;1'); a.setAttribute('dur', '0.38s'); }
    if (from === 'in'  && a.getAttribute('attributeName') === 'scale') { a.setAttribute('values', '60;10;0;0'); a.setAttribute('keyTimes', '0;0.4;0.65;1'); a.setAttribute('dur', '0.9s'); }
    try { a.beginElement(); } catch {}
  });

  const form = dlg.querySelector('form');
  const btn = form.querySelector('.form__submit');
  const err = form.querySelector('.form__error');
  const root = document.documentElement;

  const open = service => {
    form.classList.remove('is-sent');
    dlg.classList.remove('is-sent');
    err.hidden = true;
    const r = service && form.querySelector(`input[name="service"][value="${CSS.escape(service)}"]`);
    if (r) r.checked = true;
    dlg.classList.remove('is-closing');
    root.classList.add('modal-open');
    dlg.showModal();
    ripple('in');
  };
  const close = () => {
    if (!dlg.open || dlg.classList.contains('is-closing')) return;
    dlg.classList.add('is-closing');
    ripple('out');
    const done = () => { dlg.classList.remove('is-closing'); dlg.close(); root.classList.remove('modal-open'); };
    matchMedia('(prefers-reduced-motion: reduce)').matches ? done() : setTimeout(done, 380);
  };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-contact]');
    if (!t) return;
    e.preventDefault();
    open(t.dataset.service);
  });
  dlg.querySelector('.modal__close').addEventListener('click', close);
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });          // Esc
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });         // click outside the glass
  if (location.hash === '#contact') open(new URLSearchParams(location.search).get('service'));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = [...form.querySelectorAll('[required]')].find(f => !f.checkValidity());
    if (bad) { bad.reportValidity(); bad.focus(); return; }
    err.hidden = true;
    btn.disabled = true;
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      form.classList.add('is-sent');
      dlg.classList.add('is-sent');
    } catch {
      err.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });
})();
