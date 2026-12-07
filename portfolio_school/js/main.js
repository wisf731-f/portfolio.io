(() => {
  const root = document.documentElement;
  const themeButtons = document.querySelectorAll('[data-theme-choice]');
  const nav = document.querySelector('.primary-nav');
  const menuButton = document.querySelector('.menu-button');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, persist = true) {
    const selected = theme === 'pop' ? 'pop' : 'classic';
    root.dataset.theme = selected;
    themeButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === selected));
    });
    if (themeMeta) themeMeta.content = selected === 'pop' ? '#b8e7ff' : '#0a1019';
    if (persist) {
      try { localStorage.setItem('portfolio-theme', selected); }
      catch (error) { /* 保存できない環境でも切り替えを優先 */ }
    }
  }

  themeButtons.forEach(button => {
    // 2分割スイッチ全体を「トグル」として扱う。
    // 選択中の側を押しても反対テーマへ切替。ボタン2個はキーボード操作のため維持し、
    // applyTheme() で保存値・aria-pressed・ブラウザのテーマ色をまとめて更新する。
    button.addEventListener('click', () => {
      const nextTheme = root.dataset.theme === 'classic' ? 'pop' : 'classic';
      applyTheme(nextTheme);
    });
  });
  applyTheme(root.dataset.theme, false);

  function closeMenu() {
    nav?.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'メニューを開く');
  }
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    nav?.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  window.addEventListener('resize', () => { if (window.innerWidth > 1020) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
