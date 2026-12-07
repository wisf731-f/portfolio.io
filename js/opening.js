(() => {
  const root = document.documentElement;
  const overlay = document.getElementById('opening-screen');
  const animation = document.getElementById('opening-animation');
  const skip = document.getElementById('opening-skip');
  if (!overlay || !animation || !skip || root.dataset.intro !== 'show') return;

  // 96フレーム×100ms（約9.6秒）。ループへ戻る直前の9.4秒で終了する。
  const animationDuration = 9400;
  const storageKey = 'portfolio-intro-last-shown-v1';
  let playTimer, fallbackTimer;
  let isClosing = false;
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const previousFocus = document.activeElement;
  const backgroundNodes = [document.querySelector('.site-header'), document.querySelector('main'), document.querySelector('.site-footer'), document.querySelector('.skip-link')].filter(Boolean);
  // 操作対象の現在の inert 状態を記録し、終了時にそのまま復元する。
  const initialInert = backgroundNodes.map(node => node.inert);
  backgroundNodes.forEach(node => { node.inert = true; });
  overlay.setAttribute('aria-hidden', 'false');

  function releaseBackground() {
    delete root.dataset.intro;
    // 元から inert だった要素を誤って有効化しないよう、開始前の状態に戻す。
    backgroundNodes.forEach((node, index) => { node.inert = initialInert[index]; });
    const returnTarget = previousFocus instanceof HTMLElement
      && previousFocus !== document.body
      && document.contains(previousFocus)
      ? previousFocus
      : document.querySelector('.brand');
    returnTarget?.focus({ preventScroll: true });
  }

  // 終了処理は SKIP / Esc / 再生完了 / エラー / 設定変更で共通にする。
  // OSの「動きを減らす」が有効になった場合はCSSが即座に画面を隠すため、
  // フェード待ちを挟まず同時に inert を解除して操作不能の時間を作らない。
  function finish({ immediate = false } = {}) {
    if (isClosing) return;
    isClosing = true;
    clearTimeout(playTimer);
    clearTimeout(fallbackTimer);
    motionPreference.removeEventListener('change', onMotionChange);
    root.dataset.intro = 'closing';
    skip.blur();
    overlay.setAttribute('aria-hidden', 'true');
    if (immediate) releaseBackground();
    else setTimeout(releaseBackground, 310); // 通常終了時だけフェードアウトを維持
  }

  function onMotionChange(event) {
    if (event.matches) finish({ immediate: true });
  }
  motionPreference.addEventListener('change', onMotionChange);
  if (motionPreference.matches) { finish({ immediate: true }); return; }
  skip.addEventListener('click', finish);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !isClosing) { event.preventDefault(); finish(); }
  });
  // 再生開始時刻を保存。リロードやSKIP直後にオープニングが再表示されない。
  try { localStorage.setItem(storageKey, String(Date.now())); } catch (_) {}

  animation.addEventListener('load', () => {
    clearTimeout(fallbackTimer);
    if (!isClosing) playTimer = setTimeout(finish, animationDuration);
  }, { once: true });
  animation.addEventListener('error', finish, { once: true });
  // 読み込み失敗・低速回線でも操作不能のままにしないため、18秒で強制終了。
  fallbackTimer = setTimeout(finish, 18000);
  skip.focus({ preventScroll: true });
  animation.src = animation.dataset.src;
})();
