// Contact form (in the Contact panel, overlay.js): sends to Formspree without leaving the page, then shows a thank-you note.
// ?service=branding|website|campaign|other preselects the "What do you need?" chip.
(() => {
  const form = document.querySelector('.ct-form');
  if (!form) return;
  const btn = form.querySelector('.ct-send__btn');
  const err = form.querySelector('.ct-error');
  const done = form.querySelector('.ct-done');
  const pre = new URLSearchParams(location.search).get('service');
  const r = pre && form.querySelector(`input[name="service"][value="${CSS.escape(pre)}"]`);
  if (r) r.checked = true;

  // the message box grows with its text
  const ta = form.querySelector('textarea');
  ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; });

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
      done.hidden = false;
    } catch {
      err.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });
})();
