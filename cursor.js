// Following dot cursor (cursor-effects by Tim Holman). Desktop only, off with reduced motion.
(() => {
  const mq = q => window.matchMedia(q).matches;
  if (!window.cursoreffects || mq('(prefers-reduced-motion: reduce)') || !mq('(hover: hover) and (pointer: fine)')) return;
  new window.cursoreffects.followingDotCursor({ color: ['#d9d9d9b3'] });
})();
