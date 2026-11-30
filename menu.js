// Header + side menu.
// The header shows the links on the right; once the page scrolls, the header slides away
// and a round menu button pops in. The button opens a side panel with the same links,
// the socials and the theme toggle. On phones the button is always there.
(() => {
  const root = document.documentElement;
  const header = document.querySelector('.topbar');
  if (!header) return;

  const page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  const LINKS = [
    ['Home', 'index.html', 'index'],
    ['Works', 'index.html#works', ''],
    ['About', 'about.html', 'about'],
    ['Contact', 'contact.html', 'contact'],
  ];
  const SOCIALS = [
    ['LinkedIn', 'https://www.linkedin.com/in/liia-skurska-82a101236'],
    ['Dribbble', 'https://dribbble.com/LiiaSkurska'],
    ['Instagram', '#'],
    ['Signal', 'https://signal.me/#p/+420601350440'],
  ];

  // current page in the header
  header.querySelectorAll('.hnav__link').forEach(a => {
    if (a.getAttribute('href') === page + '.html') { a.classList.add('is-active'); a.setAttribute('aria-current', 'page'); }
  });

  // round button
  const btn = document.createElement('button');
  btn.className = 'menu-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Open menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'side-menu');
  btn.innerHTML = '<span class="menu-btn__lines" aria-hidden="true"><i></i><i></i></span>';

  // side panel
  const menu = document.createElement('div');
  menu.className = 'side-menu';
  menu.id = 'side-menu';
  menu.setAttribute('aria-hidden', 'true');
  menu.innerHTML = `
    <div class="side-menu__shade"></div>
    <nav class="side-menu__panel" aria-label="Menu">
      <p class="side-menu__label">Navigation</p>
      <ul class="side-menu__links">
        ${LINKS.map(([t, h, p], i) => `<li style="--i:${i}"><a href="${h}" class="side-menu__link${p === page ? ' is-active' : ''}"${p === page ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}
      </ul>
      <div class="side-menu__foot">
        <div>
          <p class="side-menu__label">Socials</p>
          <ul class="side-menu__socials">
            ${SOCIALS.map(([t, h]) => `<li><a href="${h}"${h === '#' ? ' data-placeholder' : ' target="_blank" rel="noopener noreferrer"'}>${t}</a></li>`).join('')}
          </ul>
        </div>
      </div>
    </nav>`;
  // a copy of the theme toggle lives in the panel foot, so the theme can be switched from the menu too
  const tt = header.querySelector('.theme-toggle');
  if (tt) {
    const copy = tt.cloneNode(true);
    copy.classList.add('side-menu__theme');
    const wrap = document.createElement('div');
    wrap.innerHTML = '<p class="side-menu__label">Theme</p>';
    wrap.appendChild(copy);
    menu.querySelector('.side-menu__foot').appendChild(wrap);
  }
  document.body.append(menu, btn);

  const panel = menu.querySelector('.side-menu__panel');
  const setOpen = open => {
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    if ('inert' in menu) menu.inert = !open;
    if (open) setTimeout(() => menu.querySelector('.side-menu__link')?.focus({ preventScroll: true }), 350);
  };
  if ('inert' in menu) menu.inert = true;
  btn.addEventListener('click', () => setOpen(!root.classList.contains('menu-open')));
  menu.querySelector('.side-menu__shade').addEventListener('click', () => setOpen(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setOpen(false); btn.focus(); } });
  panel.addEventListener('click', e => { if (e.target.closest('.side-menu__link')) setOpen(false); });

  // collapse the header into the button once the page has scrolled a little
  let collapsed = null;
  const check = () => {
    const c = scrollY > 80;
    if (c === collapsed) return;
    collapsed = c;
    root.classList.toggle('nav-collapsed', c);
    if (!c && root.classList.contains('menu-open') && matchMedia('(min-width: 769px)').matches) setOpen(false);
  };
  addEventListener('scroll', check, { passive: true });
  check();

  // header links lean toward the cursor a little (mouse only)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const magnet = (el, pull) => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${((e.clientX - r.left - r.width / 2) * pull).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * pull).toFixed(1)}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    };
    header.querySelectorAll('.hnav__link').forEach(a => magnet(a, .3));
    magnet(btn, .25);
  }
})();
