/* Mobile menu is independent from the product catalog ES module. */
(() => {
  const button = document.getElementById('menu-toggle');
  const nav = document.getElementById('mobile-nav');
  if (!button || !nav) return;
  const icon = button.querySelector('svg path');
  const setOpen = open => {
    nav.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    if (icon) icon.setAttribute('d', open ? 'M5 5L19 19 M19 5L5 19' : 'M3 8h18 M3 16h18');
  };
  button.addEventListener('click', () => setOpen(nav.hidden));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !nav.hidden) { setOpen(false); button.focus(); }
  });
  document.addEventListener('click', event => {
    if (!nav.hidden && !nav.contains(event.target) && !button.contains(event.target)) setOpen(false);
  });
  // CSS と同じ境界幅。デスクトップナビに戻ったらメニューを閉じる。
  window.addEventListener('resize', () => {
    if (innerWidth > 1080 && !nav.hidden) setOpen(false);
  }, {passive:true});
})();
