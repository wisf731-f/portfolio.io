/* Shared navigation for the four case studies. Kept separate from each demo. */
(() => {
  const root = document.querySelector('.case-nav');
  if (!root) return;
  const toggle = root.querySelector('.case-nav-toggle');
  const links = root.querySelector('.case-nav-links');
  const close = (restoreFocus = false) => {
    root.dataset.open = 'false';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'ケーススタディメニューを開く');
    if (restoreFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => {
    const opening = root.dataset.open !== 'true';
    root.dataset.open = opening ? 'true' : 'false';
    toggle.setAttribute('aria-expanded', String(opening));
    toggle.setAttribute('aria-label', opening ? 'ケーススタディメニューを閉じる' : 'ケーススタディメニューを開く');
  });
  links.addEventListener('click', event => {
    if (event.target.closest('a')) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && root.dataset.open === 'true') close(true);
  });
  document.addEventListener('click', event => {
    if (root.dataset.open === 'true' && !root.contains(event.target)) close();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 930 && root.dataset.open === 'true') close();
  }, {passive: true});
})();
