// Trailing modern-arrow cursor (cursor-effects by Tim Holman). Desktop only, off with reduced motion.
(() => {
  const mq = q => window.matchMedia(q).matches;
  if (!window.cursoreffects || mq('(prefers-reduced-motion: reduce)') || !mq('(hover: hover) and (pointer: fine)')) return;
  new window.cursoreffects.trailingCursor({
    particles: 12,
    rate: 0.4,
    baseImageSrc: new URL('assets/cursor-modern.svg', document.baseURI).href,
  });
})();
