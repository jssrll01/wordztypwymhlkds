export function installRestrictions() {
  const block = (e) => e.preventDefault();
  const onKey = (e) => {
    const mod = e.ctrlKey || e.metaKey;
    const dev =
      e.key === 'F12' ||
      (mod && e.shiftKey && ['KeyI', 'KeyJ', 'KeyC'].includes(e.code)) ||
      (mod && !e.shiftKey && e.code === 'KeyU') ||
      (e.metaKey && e.altKey && ['KeyI', 'KeyJ', 'KeyC', 'KeyU'].includes(e.code));
    if (dev) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  const onTouch = (e) => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  };
  const d = document;
  const noPassive = { passive: false };
  d.addEventListener('contextmenu', block);
  d.addEventListener('dragstart', block);
  d.addEventListener('keydown', onKey, true);
  d.addEventListener('touchmove', onTouch, noPassive);
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => d.addEventListener(n, block));
  return () => {
    d.removeEventListener('contextmenu', block);
    d.removeEventListener('dragstart', block);
    d.removeEventListener('keydown', onKey, true);
    d.removeEventListener('touchmove', onTouch, noPassive);
    ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => d.removeEventListener(n, block));
  };
}
