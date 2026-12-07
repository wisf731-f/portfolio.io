// Native touch scrolling plus mouse/pen dragging; no wheel remapping or autoplay.
export function createCatalogScroller(viewport, controls) {
  const previous = controls.querySelector('[data-page="previous"]');
  const next = controls.querySelector('[data-page="next"]');
  const position = controls.querySelector('[data-position]');
  const range = controls.querySelector('input');
  const compact = matchMedia('(max-width:800px)');
  const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)');
  let cards = [],
    pages = [],
    current = 0,
    requestedPage = null,
    pageSize = compact.matches ? 2 : 4,
    frame;
  let drag = null,
    suppressClickUntil = 0;
  const pad = (n) => String(n).padStart(2, '0');
  const pageLeft = (page) =>
    page.offsetLeft - parseFloat(getComputedStyle(viewport).paddingLeft);
  function update() {
    if (pages.length) {
      current = pages.reduce(
        (best, page, index) =>
          Math.abs(pageLeft(page) - viewport.scrollLeft) <
          Math.abs(pageLeft(pages[best]) - viewport.scrollLeft)
            ? index
            : best,
        0,
      );
    } else current = 0;
    controls.hidden = pages.length < 2;
    previous.disabled = current === 0;
    next.disabled = current >= pages.length - 1;
    previous.setAttribute('aria-label', `前の${pageSize}商品を表示`);
    next.setAttribute('aria-label', `次の${pageSize}商品を表示`);
    const pageText = `${pad(current + 1)} / ${pad(Math.max(1, pages.length))}`;
    if (position.textContent !== pageText) {
      position.textContent = pageText;
      position.setAttribute(
        'aria-label',
        `${Math.max(1, pages.length)}ページ中${current + 1}ページ`,
      );
    }
    range.max = String(Math.max(1, pages.length));
    range.value = String(current + 1);
    range.setAttribute(
      'aria-valuetext',
      cards.length
        ? `${current + 1}ページ目、商品${current * pageSize + 1}〜${Math.min((current + 1) * pageSize, cards.length)}、全${cards.length}件`
        : '商品はありません',
    );
  }
  function go(index, smooth = true) {
    if (!pages.length) return;
    const target = Math.max(0, Math.min(index, pages.length - 1));
    requestedPage = smooth && !reduceMotion.matches ? target : null;
    viewport.scrollTo({
      left: pageLeft(pages[target]),
      behavior: smooth && !reduceMotion.matches ? 'smooth' : 'auto',
    });
    if (!smooth) update();
  }
  function layout(startIndex = 0) {
    finishDrag(null, false);
    const active = document.activeElement;
    const restoreFocus = viewport.contains(active);
    const fragment = document.createDocumentFragment();
    pages = [];
    for (let offset = 0; offset < cards.length; offset += pageSize) {
      const page = document.createElement('div');
      page.className = 'product-page';
      page.setAttribute('role', 'group');
      page.setAttribute(
        'aria-label',
        `商品${offset + 1}〜${Math.min(offset + pageSize, cards.length)}、全${cards.length}件`,
      );
      cards
        .slice(offset, offset + pageSize)
        .forEach((card) => page.append(card));
      pages.push(page);
      fragment.append(page);
    }
    viewport.replaceChildren(fragment);
    requestedPage = null;
    current = Math.min(
      Math.floor(startIndex / pageSize),
      Math.max(0, pages.length - 1),
    );
    if (pages.length) go(current, false);
    else update();
    if (restoreFocus && active.isConnected)
      active.focus({ preventScroll: true });
  }
  previous.addEventListener('click', () => go((requestedPage ?? current) - 1));
  next.addEventListener('click', () => go((requestedPage ?? current) + 1));
  range.addEventListener('change', () => go(Number(range.value) - 1));
  viewport.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    },
    { passive: true },
  );
  viewport.addEventListener('scrollend', () => {
    requestedPage = null;
    update();
  });
  for (const event of ['wheel', 'pointerdown'])
    viewport.addEventListener(
      event,
      () => {
        requestedPage = null;
      },
      { passive: true },
    );
  viewport.addEventListener('pointerdown', (event) => {
    suppressClickUntil = 0;
    // Touch remains native so vertical page scrolling and taps keep their behavior.
    if (
      !['mouse', 'pen'].includes(event.pointerType) ||
      !event.isPrimary ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      pages.length < 2
    )
      return;
    const control = event.target.closest('button,a,input,select,textarea');
    if (control && !control.matches('.product-photo')) return;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: viewport.scrollLeft,
      page: current,
      active: false,
      delta: 0,
    };
  });
  viewport.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x,
      dy = event.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      drag.active = true;
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    drag.delta = dx;
    viewport.scrollLeft = drag.left - dx;
  });
  function finishDrag(event, settle = true) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const gesture = drag;
    drag = null;
    viewport.classList.remove('is-dragging');
    if (viewport.hasPointerCapture(gesture.id))
      viewport.releasePointerCapture(gesture.id);
    if (!gesture.active) return;
    suppressClickUntil = performance.now() + 500;
    if (!settle || !pages.length) return;
    let target = pages.reduce(
      (best, page, index) =>
        Math.abs(pageLeft(page) - viewport.scrollLeft) <
        Math.abs(pageLeft(pages[best]) - viewport.scrollLeft)
          ? index
          : best,
      0,
    );
    if (
      target === gesture.page &&
      Math.abs(gesture.delta) > Math.min(80, viewport.clientWidth * 0.2)
    )
      target += gesture.delta < 0 ? 1 : -1;
    go(target);
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    viewport.addEventListener(event, finishDrag);
  window.addEventListener('blur', () => finishDrag(null));
  viewport.addEventListener(
    'click',
    (event) => {
      if (event.detail !== 0 && performance.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true,
  );
  viewport.addEventListener('keydown', (event) => {
    if (event.target !== viewport) return;
    const base = requestedPage ?? current;
    const targets = {
      ArrowRight: base + 1,
      ArrowLeft: base - 1,
      PageDown: base + 1,
      PageUp: base - 1,
      Home: 0,
      End: pages.length - 1,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    go(targets[event.key]);
  });
  compact.addEventListener('change', () => {
    const startIndex = current * pageSize;
    pageSize = compact.matches ? 2 : 4;
    layout(startIndex);
  });
  new ResizeObserver(() => {
    if (pages.length && !drag?.active) go(requestedPage ?? current, false);
  }).observe(viewport);
  return {
    render(htmlCards, emptyHtml, { preservePage = false } = {}) {
      const startIndex = preservePage ? current * pageSize : 0;
      cards = htmlCards.map((html) => {
        const template = document.createElement('template');
        template.innerHTML = html;
        return template.content.firstElementChild;
      });
      layout(startIndex);
      if (!cards.length) viewport.innerHTML = emptyHtml;
    },
  };
}
