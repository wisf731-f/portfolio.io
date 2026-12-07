(() => {
  'use strict';
  const root = document.querySelector('[data-works-carousel]');
  const track = root?.querySelector('[data-carousel-track]');
  const controls = root?.querySelector('[data-carousel-controls]');
  const page = root?.querySelector('[data-carousel-page]');
  const dots = root?.querySelector('[data-carousel-dots]');
  if (!root || !track || !controls || !page || !dots) return;
  const originals = Array.from(track.querySelectorAll(':scope > .work-card'));
  const size = originals.length;
  if (size < 2) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const makeClone = original => {
    const clone = original.cloneNode(true);
    clone.dataset.clone = 'true';
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('a,button,[tabindex]').forEach(el => el.tabIndex = -1);
    return clone;
  };
  track.prepend(...originals.map(makeClone));
  track.append(...originals.map(makeClone));
  const cards = Array.from(track.children);
  let current = size;
  let correcting = false;
  let dragging = false;
  let suppressClick = false;
  let startX = 0;
  let startLeft = 0;
  let pointerID = null;
  let settledTimer;
  let stableDuringResize = false;

  function offset(index) { return cards[index].offsetLeft - track.offsetLeft; }
  function nearestIndex() {
    const x = track.scrollLeft;
    let closest = 0, smallest = Infinity;
    cards.forEach((card, i) => {
      const d = Math.abs(offset(i) - x);
      if (d < smallest) { closest = i; smallest = d; }
    });
    return closest;
  }
  function instant(index) {
    const previousSnap = track.style.scrollSnapType;
    const previousBehavior = track.style.scrollBehavior;
    correcting = true;
    track.style.scrollSnapType = 'none';
    track.style.scrollBehavior = 'auto';
    track.scrollLeft = offset(index);
    requestAnimationFrame(() => {
      track.style.scrollSnapType = previousSnap;
      track.style.scrollBehavior = previousBehavior;
      requestAnimationFrame(() => { correcting = false; });
    });
  }
  function update() {
    const active = ((current - size) % size + size) % size;
    page.textContent = String(active + 1).padStart(2, '0') + ' / ' + String(size).padStart(2, '0');
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === active)));
  }
  function settle() {
    if (correcting || dragging) return;
    let closest = nearestIndex();
    const target = ((closest - size) % size + size) % size + size;
    if (closest !== target) {
      current = target;
      instant(target);
    } else {
      current = closest;
    }
    update();
  }
  function scheduleSettle() {
    clearTimeout(settledTimer);
    settledTimer = window.setTimeout(settle, 150);
  }
  function moveTo(index, animated = true) {
    clearTimeout(settledTimer);
    const behavior = animated && !reduceMotion.matches ? 'smooth' : 'auto';
    track.scrollTo({ left: offset(index), behavior });
    if (behavior === 'auto') scheduleSettle();
  }
  function turn(direction) {
    if (correcting || dragging) return;
    // Prefer the slide nearest the current position for repeated button presses.
    const nearest = nearestIndex();
    let target = Math.max(0, Math.min(cards.length - 1, nearest + direction));
    moveTo(target);
  }
  controls.hidden = false;
  root.querySelector('[data-carousel-previous]')?.addEventListener('click', () => turn(-1));
  root.querySelector('[data-carousel-next]')?.addEventListener('click', () => turn(1));
  originals.forEach((card, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'works-dot';
    btn.setAttribute('aria-label', `${i + 1}番目の作品「${card.querySelector('h3')?.textContent || ''}」を表示`);
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => moveTo(size + i));
    dots.appendChild(btn);
  });
  track.addEventListener('scroll', scheduleSettle, { passive: true });
  // scrollend is supplementary; a debounce supports browsers without it.
  track.addEventListener('scrollend', settle);
  track.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); turn(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); turn(-1); }
  });
  // マウス・ペンだけドラッグ処理し、タッチはブラウザ標準スクロールに任せる。
  // 画像・リンクのネイティブドラッグを無効化し、ポインター操作をカルーセルへ届ける。
  track.addEventListener('dragstart', event => {
    if (event.target.closest('.work-media')) event.preventDefault();
  });
  track.querySelectorAll('.work-media, .work-media img').forEach(el => el.setAttribute('draggable', 'false'));
  track.addEventListener('pointerdown', event => {
    if ((event.pointerType !== 'mouse' && event.pointerType !== 'pen') || event.button !== 0) return;
    dragging = true;
    pointerID = event.pointerId;
    startX = event.clientX;
    startLeft = track.scrollLeft;
    suppressClick = false;
  });
  track.addEventListener('pointermove', event => {
    if (!dragging || event.pointerId !== pointerID) return;
    // 8pxのドラッグ判定前はpointer captureを開始しない。
    // 領域外でボタンを離すとpointerupが届かない場合があるため、
    // buttonsが0なら押下が終わっているとみなして状態を戻す。
    if (event.pointerType === 'mouse' && !(event.buttons & 1)) {
      finishPointer(event);
      return;
    }
    const distance = event.clientX - startX;
    if (!track.classList.contains('is-dragging') && Math.abs(distance) > 8) {
      track.classList.add('is-dragging');
      track.style.scrollSnapType = 'none';
      track.setPointerCapture(pointerID);
    }
    if (!track.classList.contains('is-dragging')) return;
    event.preventDefault();
    track.scrollLeft = startLeft - distance;
  });
  function finishPointer(event) {
    if (!dragging || (event && event.pointerId !== pointerID)) return;
    const wasDragging = track.classList.contains('is-dragging');
    dragging = false;
    pointerID = null;
    track.classList.remove('is-dragging');
    track.style.scrollSnapType = '';
    // captureは8pxを超えてから取得。終了時は存在する場合だけ解放する。
    if (event && track.hasPointerCapture?.(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }
    if (wasDragging) {
      suppressClick = true;
      // Snap to the closest card after mouse drag.
      moveTo(nearestIndex());
      window.setTimeout(() => { suppressClick = false; }, 180);
    }
  }
  // capture前の領域外解放、OSによるキャンセル、ウィンドウ失焦点も終了条件に含める。
  window.addEventListener('pointerup', finishPointer);
  window.addEventListener('pointercancel', finishPointer);
  window.addEventListener('blur', () => finishPointer());
  track.addEventListener('pointerup', finishPointer);
  track.addEventListener('pointercancel', finishPointer);
  track.addEventListener('lostpointercapture', finishPointer);
  track.addEventListener('click', event => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    suppressClick = false;
  }, true);
  const ro = new ResizeObserver(() => {
    if (stableDuringResize) return;
    stableDuringResize = true;
    requestAnimationFrame(() => { instant(current); stableDuringResize = false; });
  });
  ro.observe(track);
  // Direct calculation bypasses snap animation on startup.
  instant(current);
  update();
})();