/** PRODUCTS — 商品データの表示と操作 */
(() => {
  'use strict';

  const track = document.getElementById('featured-track');
  const grid = document.getElementById('products-grid');
  const dialog = document.getElementById('bean-dialog');
  if (!track || !grid || !dialog || typeof beans === 'undefined') return;

  const roastClass = {
    light: 'light',
    medium: 'medium',
    'medium-dark': 'medium-dark',
    dark: 'dark',
  };
  const featured = beans.filter((bean) => bean.featured);
  const byId = new Map(beans.map((bean) => [bean.id, bean]));
  const formatPrice = new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    maximumFractionDigits: 0,
  });

  function makeCard(bean, compact = false) {
    const article = document.createElement('article');
    article.className = `bean-card ${compact ? 'bean-card--featured' : 'bean-card--catalog'}`;
    article.dataset.bean = bean.id;
    article.innerHTML = `
      <button type="button" class="bean-photo-button" data-open-bean="${bean.id}"
              aria-label="${bean.name}の詳細を見る">
        <img src="${bean.image}" alt="ASTER ROASTERYのコーヒー豆パッケージイメージ"
             loading="lazy" width="750" height="960" />
        <span class="bean-photo-callout" aria-hidden="true">VIEW DETAILS</span>
      </button>
      <div class="bean-card-info">
        <div class="bean-card-tags">
          <span class="roast-chip roast-chip--${roastClass[bean.roast]}">${bean.roastLabel}</span>
          ${bean.featured && !compact ? '<span class="bean-featured-label">RECOMMENDED</span>' : ''}
        </div>
        <h4 class="bean-name">${bean.name}</h4>
        <p class="bean-tagline">${bean.tagline}</p>
        <p class="bean-flavors">${bean.flavors.join(' / ')}</p>
        <div class="bean-card-bottom">
          <p class="bean-price">${formatPrice.format(bean.price)} <small>/ ${bean.weight}</small></p>
          <button type="button" class="bean-detail-link" data-open-bean="${bean.id}">
            詳細を見る
          </button>
        </div>
      </div>
    `;
    return article;
  }

  featured.forEach((bean) => track.append(makeCard(bean, true)));

  function renderGrid(filter = 'all') {
    const matched = beans.filter(
      (bean) => filter === 'all' || bean.roast === filter,
    );
    grid.replaceChildren(...matched.map((bean) => makeCard(bean)));
    document.getElementById('products-count').textContent =
      `${matched.length}種類の商品`;
  }
  renderGrid();

  document.querySelectorAll('.filter-button').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.filter-button').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      renderGrid(button.dataset.filter);
    });
  });

  const dialogFields = {
    name: document.getElementById('dialog-name'),
    tagline: document.getElementById('dialog-tagline'),
    description: document.getElementById('dialog-description'),
    origin: document.getElementById('dialog-origin'),
    roast: document.getElementById('dialog-roast'),
    roastText: document.getElementById('dialog-roast-text'),
    flavor: document.getElementById('dialog-flavor'),
    brew: document.getElementById('dialog-brew'),
    weight: document.getElementById('dialog-weight'),
    price: document.getElementById('dialog-price'),
    image: document.getElementById('dialog-image'),
  };

  function openBean(id) {
    const bean = byId.get(id);
    if (!bean) return;
    dialogFields.name.textContent = bean.name;
    dialogFields.tagline.textContent = bean.tagline;
    dialogFields.description.textContent = bean.description;
    dialogFields.origin.textContent = bean.origin;
    dialogFields.roast.textContent = bean.roastLabel;
    dialogFields.roast.className = `roast-chip dialog-roast roast-chip--${roastClass[bean.roast]}`;
    dialogFields.roastText.textContent = bean.roastLabel;
    dialogFields.flavor.textContent = bean.flavors.join(' / ');
    dialogFields.brew.textContent = bean.brew;
    dialogFields.weight.textContent = bean.weight;
    dialogFields.price.textContent = formatPrice.format(bean.price);
    dialogFields.image.src = bean.image;
    dialogFields.image.alt = `${bean.name}のパッケージイメージ`;

    for (const [key, value] of Object.entries(bean.taste)) {
      const progress = document.getElementById(`taste-${key}`);
      progress.value = value;
      progress.setAttribute(
        'aria-label',
        `${{ acidity: '酸味', bitterness: '苦味', body: 'コク' }[key]} 5段階中${value}`,
      );
      document.getElementById(`taste-${key}-value`).textContent =
        `${value} / 5`;
    }
    dialog.showModal();
    document.body.classList.add('dialog-open');
  }

  // 商品画像または「詳細を見る」から同じモーダルを開く
  // PRODUCTS内の商品カードとTODAY'Sのおすすめボタンから同じダイアログを開ける。
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-open-bean]');
    if (button) openBean(button.dataset.openBean);
  });

  document
    .getElementById('dialog-close')
    .addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close(); // 背景クリック
  });
  dialog.addEventListener('close', () =>
    document.body.classList.remove('dialog-open'),
  );
  // Escキーは <dialog> の標準動作で閉じられます。

  // マウスでのドラッグスクロール。タッチはネイティブスクロールに任せる。
  // スナップをドラッグ中だけ解除し、離したら最寄りのカードへ戻す。
  let drag = null;
  let suppressClick = false;
  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      scroll: track.scrollLeft,
      moved: false,
    };
    suppressClick = false;
  });
  track.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    // 判定前に領域外で離した場合はpointerupを見逃し得るため、押下状態も調べる。
    if (event.pointerType === 'mouse' && !(event.buttons & 1)) {
      stopDrag(event);
      return;
    }
    const dx = event.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      track.classList.add('is-dragging');
      track.setPointerCapture(event.pointerId);
    }
    track.scrollLeft = drag.scroll - dx;
  });
  const stopDrag = (event) => {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const releasedId = drag.id;
    suppressClick = drag.moved;
    drag = null;
    track.classList.remove('is-dragging');
    if (track.hasPointerCapture(releasedId))
      track.releasePointerCapture(releasedId);
    if (suppressClick) {
      // Snapping can be re-enabled after the final scrollLeft is applied.
      requestAnimationFrame(() => {
        const cards = [...track.children];
        const nearest = cards.reduce(
          (winner, card) =>
            Math.abs(card.offsetLeft - cards[0].offsetLeft - track.scrollLeft) <
            Math.abs(winner.offsetLeft - cards[0].offsetLeft - track.scrollLeft)
              ? card
              : winner,
          cards[0],
        );
        if (nearest)
          track.scrollTo({
            left: nearest.offsetLeft - cards[0].offsetLeft,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          });
      });
    }
  };
  // capture開始前の領域外解放・キャンセル・失焦点でもドラッグ状態を終了する。
  window.addEventListener('pointerup', stopDrag);
  window.addEventListener('pointercancel', stopDrag);
  window.addEventListener('blur', () => stopDrag());
  track.addEventListener('pointerup', stopDrag);
  track.addEventListener('pointercancel', stopDrag);
  track.addEventListener(
    'click',
    (event) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    },
    true,
  );

  // カルーセルの矢印: 画面サイズに応じてカード1枚分スクロール
  const prev = document.getElementById('featured-prev');
  const next = document.getElementById('featured-next');
  const position = document.getElementById('featured-position');
  function updateCarouselControls() {
    const cards = [...track.children];
    if (!cards.length) return;
    const first = cards[0];
    const step =
      first.getBoundingClientRect().width +
      parseFloat(getComputedStyle(track).columnGap || 0);
    const current = step
      ? Math.min(
          cards.length,
          Math.max(1, Math.round(track.scrollLeft / step) + 1),
        )
      : 1;
    position.textContent = `${String(current).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    prev.disabled = track.scrollLeft < 3;
    next.disabled =
      track.scrollLeft >= track.scrollWidth - track.clientWidth - 3;
  }
  function scrollCards(direction) {
    const first = track.firstElementChild;
    if (!first) return;
    const step =
      first.getBoundingClientRect().width +
      parseFloat(getComputedStyle(track).columnGap || 0);
    track.scrollBy({
      left: step * direction,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  }
  prev.addEventListener('click', () => scrollCards(-1));
  next.addEventListener('click', () => scrollCards(1));
  track.addEventListener('scroll', updateCarouselControls, { passive: true });
  window.addEventListener('resize', updateCarouselControls);
  updateCarouselControls();
})();
