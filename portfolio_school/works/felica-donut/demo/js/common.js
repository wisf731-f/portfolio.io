'use strict';

(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 980px)');
  const button = document.getElementById('ham-btn');
  const menu = document.getElementById('sp-nav');
  const background = [...document.body.children].filter(element =>
    !['HEADER', 'SCRIPT', 'STYLE'].includes(element.tagName) && element !== menu
  );
  let savedInert = new Map();

  // Visibility, keyboard access and the animation all follow this single state.
  function setMenu(open, restoreFocus = false) {
    open = open && mobile.matches;
    button.classList.toggle('is-active', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    menu.classList.toggle('is-active', open);
    menu.inert = !open;
    document.body.classList.toggle('menu-open', open);
    if (open && savedInert.size === 0) {
      background.forEach(element => {
        savedInert.set(element, element.inert);
        element.inert = true;
      });
    } else if (!open) {
      savedInert.forEach((value, element) => { element.inert = value; });
      savedInert.clear();
    }
    if (open) menu.querySelector('a')?.focus({ preventScroll: true });
    else if (restoreFocus) button.focus({ preventScroll: true });
  }

  button.addEventListener('click', () => {
    setMenu(button.getAttribute('aria-expanded') !== 'true', true);
  });
  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    setMenu(false);
    // Move keyboard focus to the destination after closing an in-page menu.
    const destination = new URL(link.href, location.href);
    if (destination.pathname === location.pathname && destination.hash) {
      const target = document.getElementById(decodeURIComponent(destination.hash.slice(1)));
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    }
  });
  document.addEventListener('keydown', event => {
    if (button.getAttribute('aria-expanded') !== 'true') return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setMenu(false, true);
    } else if (event.key === 'Tab') {
      const links = [...menu.querySelectorAll('a[href]')];
      const first = links[0];
      const last = links.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); button.focus();
      } else if (event.shiftKey && document.activeElement === button) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); button.focus();
      } else if (!event.shiftKey && document.activeElement === button) {
        event.preventDefault(); first?.focus();
      }
    }
  });
  mobile.addEventListener('change', () => setMenu(false));
  setMenu(false);

  const year = new Date().getFullYear();
  document.querySelectorAll('.this-year').forEach(element => {
    element.textContent = year > 2026 ? `2026 - ${year}` : '2026';
  });

  // The embedded news remains visible if fetching the editable file fails.
  if (document.getElementById('news-list')) {
    fetch('news.txt').then(response => {
      if (!response.ok) throw new Error('News unavailable');
      return response.text();
    }).then(html => { document.getElementById('news-list').innerHTML = html; })
      .catch(() => { /* Keep the static fallback. */ });
  }

  const $ = window.jQuery;
  const toggle = document.querySelector('.slideshow-toggle');
  let slider;
  let paused = reduceMotion.matches;
  function updateSlideshow() {
    if (!slider || !toggle) return;
    if (paused) slider.stopAuto();
    else slider.startAuto();
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'スライドを再生' : 'スライドを一時停止';
  }
  if ($?.fn.bxSlider && document.querySelector('.bxslider')) {
    slider = $('.bxslider').bxSlider({
      mode: 'fade', auto: !paused, controls: false, pager: false,
      speed: reduceMotion.matches ? 0 : 1000, pause: 4000, touchEnabled: false,
    });
    toggle.hidden = false;
    toggle.addEventListener('click', () => { paused = !paused; updateSlideshow(); });
    updateSlideshow();
  } else if (toggle) toggle.hidden = true;

  if (window.AOS && !reduceMotion.matches) {
    document.documentElement.classList.add('animations-enabled');
    window.AOS.init({ once: true });
  }
  reduceMotion.addEventListener('change', () => {
    document.documentElement.classList.toggle('animations-enabled', !reduceMotion.matches && Boolean(window.AOS));
    if (reduceMotion.matches) { paused = true; updateSlideshow(); }
    if (!reduceMotion.matches && window.AOS) window.AOS.init({ once: true });
  });

  if (window.lightbox) {
    window.lightbox.option({
      disableScrolling: true,
      alwaysShowNavOnTouchDevices: true,
      albumLabel: '%2枚中 %1枚目',
      fadeDuration: reduceMotion.matches ? 0 : 600,
      imageFadeDuration: reduceMotion.matches ? 0 : 600,
      resizeDuration: reduceMotion.matches ? 0 : 700,
    });
    // Lightbox creates its controls in a jQuery ready callback.
    $(() => {
      const dialog = document.getElementById('lightbox');
      dialog?.setAttribute('aria-label', '商品写真の拡大表示');
      dialog?.querySelector('.lb-close')?.setAttribute('aria-label', '拡大表示を閉じる');
      dialog?.querySelector('.lb-cancel')?.setAttribute('aria-label', '読み込みを中止');
      dialog?.querySelector('.lb-prev')?.setAttribute('aria-label', '前の写真');
      dialog?.querySelector('.lb-next')?.setAttribute('aria-label', '次の写真');
      let lightboxInert = new Map();
      $(document).on('lightbox:open', () => {
        if (lightboxInert.size) return;
        [...document.body.children].filter(element =>
          !['lightbox', 'lightboxOverlay'].includes(element.id) && element.tagName !== 'SCRIPT'
        ).forEach(element => {
          lightboxInert.set(element, element.inert);
          element.inert = true;
        });
      });
      // Restore inert before Lightbox returns focus to the original thumbnail.
      const originalEnd = window.lightbox.end.bind(window.lightbox);
      window.lightbox.end = function () {
        lightboxInert.forEach((value, element) => { element.inert = value; });
        lightboxInert.clear();
        return originalEnd();
      };
    });
  }
})();
