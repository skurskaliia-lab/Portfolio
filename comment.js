// Works cards: on hover a small comment with Lia's photo pops up at the card's
// bottom-left corner and the text types itself in. Mouse/trackpad only.
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.work[data-comment]').forEach(card => {
    const media = card.querySelector('.work__media');
    if (!media) return;
    const text = card.dataset.comment;
    const tip = document.createElement('div');
    tip.className = 'work-note';
    tip.setAttribute('aria-hidden', 'true');
    tip.innerHTML = '<img src="assets/avatar.webp" alt="" width="48" height="48" decoding="async"><p class="work-note__text"><span class="work-note__typed"></span><span class="work-note__rest"></span></p>';
    card.appendChild(tip);
    const typed = tip.querySelector('.work-note__typed');
    const rest = tip.querySelector('.work-note__rest');
    let timer = 0, i = 0;

    const stop = () => { clearTimeout(timer); timer = 0; };
    const tick = () => {
      i++;
      typed.textContent = text.slice(0, i);
      rest.textContent = text.slice(i);        // invisible rest keeps the bubble its final size
      if (i < text.length) timer = setTimeout(tick, text[i - 1] === ' ' ? 34 : 22);
    };
    media.addEventListener('mouseenter', () => {
      tip.style.top = (media.offsetTop + media.offsetHeight - 36) + 'px';
      stop();
      card.classList.add('has-note');
      if (reduce) { typed.textContent = text; rest.textContent = ''; return; }
      i = 0; typed.textContent = ''; rest.textContent = text;
      timer = setTimeout(tick, 260);
    });
    media.addEventListener('mouseleave', () => { stop(); card.classList.remove('has-note'); });
  });
})();
