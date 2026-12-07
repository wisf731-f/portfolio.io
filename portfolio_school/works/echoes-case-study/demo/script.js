// 各セクションを見ているとき、下部ナビの現在位置を示す。
const navLinks = [...document.querySelectorAll('.quick-nav a')];
const targets = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach(link => {
      if(link.getAttribute('href') === '#' + visible.target.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }, {rootMargin: '-15% 0px -50% 0px',threshold: [0,0.15,0.5]});
  targets.forEach(t => observer.observe(t));
}


// タイムテーブルから出演者へ移動した際は、説明を開いておく。
// ハッシュで直接アクセスした場合にも同じ表示になる。
function openArtistFromHash() {
  const hash = window.location.hash;
  if (!hash.startsWith('#artist-')) return;
  const artist = document.getElementById(hash.slice(1));
  if (!artist || !artist.classList.contains('artist')) return;
  const details = artist.querySelector('details');
  if (details) details.open = true;
}
window.addEventListener('hashchange', openArtistFromHash);
openArtistFromHash();

// クリック時は描画前に開いておき、移動先で説明が見える状態にする。
document.querySelectorAll('.schedule-artist-link').forEach(link => {
  link.addEventListener('click', () => {
    const target = document.querySelector(link.getAttribute('href'));
    const details = target?.querySelector('details');
    if (details) details.open = true;
  });
});


// v4: MOREを開閉するときだけ高さをアニメーションする。
// <details>を維持するので、JS無効時もキーボード・タッチ操作が可能。
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
for (const details of document.querySelectorAll('.artist details')) {
  const summary = details.querySelector('summary');
  let animation = null;
  let pendingOpen = null;

  summary.addEventListener('click', event => {
    // 動きの軽減設定時はブラウザ標準の開閉に任せる。
    if (reducedMotion.matches || !details.animate) return;
    event.preventDefault();

    // 連打中は前のアニメーションの行き先を反転する。
    const shouldOpen = pendingOpen === null ? !details.open : !pendingOpen;
    const from = details.getBoundingClientRect().height;
    if (animation) animation.cancel();
    pendingOpen = shouldOpen;
    if (shouldOpen) details.open = true;
    details.style.height = `${from}px`;
    const to = shouldOpen ? details.scrollHeight + details.clientTop : summary.offsetHeight + details.clientTop;
    animation = details.animate(
      [{ height: `${from}px` }, { height: `${to}px` }],
      { duration: 290, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    animation.onfinish = () => {
      if (!shouldOpen) details.open = false;
      details.style.height = '';
      pendingOpen = null;
      animation = null;
    };
  });
}


// v5: play only the visible background and honor reduced-motion preferences.
// The poster remains available if autoplay is blocked, the media fails or JS is off.
const stageBrandVideo = document.querySelector('.brand-video');
const stageAmbientVideo = document.querySelector('.ambient-video');
const desktopStage = window.matchMedia('(min-width: 901px)');
const tabletStage = window.matchMedia('(min-width: 461px) and (max-width: 900px)');
const stageMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
function updateStagePlayback() {
  const enableMotion = !stageMotionPreference.matches;
  for (const [video, shouldPlay] of [
    [stageBrandVideo, enableMotion && desktopStage.matches],
    [stageAmbientVideo, enableMotion && tabletStage.matches]
  ]) {
    if (!video) continue;
    if (!shouldPlay || document.hidden) { video.pause(); continue; }
    // Autoplay remains best-effort; the still poster is the fallback.
    const attempt = video.play();
    if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
  }
}
for (const media of [desktopStage, tabletStage, stageMotionPreference]) {
  if (media.addEventListener) media.addEventListener('change', updateStagePlayback);
  else media.addListener(updateStagePlayback);
}
document.addEventListener('visibilitychange', updateStagePlayback);
updateStagePlayback();
