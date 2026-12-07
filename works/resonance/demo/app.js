import {
  products,
  yen,
  selectProducts,
  sanitizeCart,
  cartTotal,
} from './store.js';
import { createCatalogScroller } from './catalog-scroll.js';
import { photoSources } from './photo-sources.js';
const $ = (s) => document.querySelector(s);
const catalogScroller = createCatalogScroller(
  $('#product-grid'),
  $('#catalog-controls'),
);
const heart =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3 14.6 3 8.8a4.8 4.8 0 0 1 9-2.3 4.8 4.8 0 0 1 9 2.3C21 14.6 12 20 12 20Z"/></svg>';
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save() {
  try {
    localStorage.setItem('resonance-cart', JSON.stringify(cart));
    localStorage.setItem('resonance-favorites', JSON.stringify([...favorites]));
  } catch {
    /* Browsing remains available when storage is disabled. */
  }
}
let cart = sanitizeCart(read('resonance-cart', []));
const storedFavorites = read('resonance-favorites', []);
let favorites = new Set(
  Array.isArray(storedFavorites)
    ? storedFavorites.filter((id) => products.some((p) => p.id === id))
    : [],
);
let category = 'all',
  favoritesOnly = false,
  toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 2600);
}
function renderProducts({ preservePage = false } = {}) {
  const list = selectProducts({
    category,
    query: $('#search').value,
    sort: $('#sort').value,
    favorites: favoritesOnly ? [...favorites] : null,
  });
  $('#result-count').textContent =
    `${list.length} items${favoritesOnly ? ' / お気に入り' : ''}`;
  $('#favorites-clear').hidden = !favoritesOnly;
  $('#favorites-open').setAttribute('aria-pressed', String(favoritesOnly));
  catalogScroller.render(
    list.map(
      (p, index) =>
        `<article class="product-card"><button class="product-photo" data-detail="${p.id}" aria-label="${p.name}の商品詳細を見る"><img src="assets/${p.image}.webp" alt="${p.name}の商品イメージ" width="${p.size[0]}" height="${p.size[1]}" loading="${index < (matchMedia('(max-width:800px)').matches ? 4 : 8) ? 'eager' : 'lazy'}" decoding="async" draggable="false"><span class="photo-label">CONCEPT SELECTION</span></button><button class="favorite icon-button" data-favorite="${p.id}" aria-label="${p.name}をお気に入り${favorites.has(p.id) ? 'から削除' : 'に追加'}" aria-pressed="${favorites.has(p.id)}">${heart}</button><p class="product-category">${p.label}</p><h3><button class="product-name" data-detail="${p.id}">${p.name}</button></h3><div class="product-bottom"><p class="price">${yen(p.price)}<small>税込・デモ</small></p><button class="quick-add" data-add="${p.id}" aria-label="${p.name}をカートに追加">＋</button></div></article>`,
    ),
    '<div class="empty-state"><p>条件に合う商品が見つかりませんでした。</p><button class="text-link" data-reset>すべての商品を見る</button></div>',
    { preservePage },
  );
}
function photoCredit(p) {
  const source = photoSources[p.image];
  return source
    ? `<p class="photo-credit">Photo: <a href="${source.url}" target="_blank" rel="noopener noreferrer">${source.author}</a> / <a href="${source.licenseUrl}" target="_blank" rel="noopener noreferrer">Unsplash License</a></p>`
    : '';
}
// Detail feedback reads the current cart rather than keeping a second quantity.
function syncDetailCart() {
  if (!$('#product-dialog').open) return;
  const qty =
    cart.find((row) => row.id === $('#product-detail').dataset.productId)
      ?.qty || 0;
  $('#detail-cart-count').textContent = `この商品はカートに${qty}点`;
  $('#detail-cart-open').textContent =
    `カートを見る（合計${cart.reduce((n, row) => n + row.qty, 0)}点）`;
}
function announceAdd(message) {
  if ($('#product-dialog').open)
    $('#detail-cart-feedback').textContent = message;
  else toast(message);
}
function updateCount() {
  $('#cart-count').textContent = cart.reduce((n, row) => n + row.qty, 0);
  $('#cart-open').setAttribute(
    'aria-label',
    `カートを開く（${$('#cart-count').textContent}点）`,
  );
  syncDetailCart();
}
function add(id) {
  const item = cart.find((row) => row.id === id);
  if (item?.qty === 9) {
    announceAdd('この商品は9点まで追加できます。現在カートに9点あります。');
    return;
  }
  if (item) item.qty++;
  else cart.push({ id, qty: 1 });
  save();
  updateCount();
  const qty = cart.find((row) => row.id === id).qty;
  announceAdd(
    $('#product-dialog').open
      ? `1点追加しました。この商品はカートに${qty}点です。`
      : 'カートに追加しました',
  );
}
function showDetail(id) {
  const p = products.find((p) => p.id === id);
  if (!p) return;
  clearTimeout(toastTimer);
  $('#toast').classList.remove('visible');
  $('#product-detail').dataset.productId = id;
  $('#product-detail').innerHTML =
    `<div class="detail-layout"><div class="detail-media ${p.size[0] >= p.size[1] ? 'detail-media--landscape' : 'detail-media--portrait'}"><img class="detail-photo" src="assets/${p.image}.webp" width="${p.size[0]}" height="${p.size[1]}" alt="${p.name}の商品イメージ"></div><div class="detail-copy"><p class="product-category">${p.label}</p><h2 id="product-title">${p.name}</h2><p class="price">${yen(p.price)}<small>税込・デモ価格</small></p><p class="detail-description">${p.description}</p><div class="detail-facts"><div><span>カラーイメージ</span><span>${p.color}</span></div><div><span>コレクション番号</span><span>${p.id.toUpperCase()}</span></div><div><span>商品区分</span><span>デモ用サンプル</span></div></div><button class="button button-dark" data-add="${p.id}">カートに追加する <span aria-hidden="true">＋</span></button><p class="detail-cart-feedback" id="detail-cart-feedback" role="status" aria-live="polite" aria-atomic="true"></p><div class="detail-cart-state"><p id="detail-cart-count"></p><button id="detail-cart-open" class="text-link" type="button">カートを見る</button></div><p class="demo-note">自主制作サイトのデモ商品です。写真に写る実在製品の型番・仕様・価格を示すものではありません。実際の購入・決済はできません。</p>${photoCredit(p)}</div></div>`;
  $('#product-dialog').showModal();
  $('#product-dialog').scrollTop = 0;
  syncDetailCart();
}
function renderCart(review = false) {
  const host = $('#cart-content');
  if (!cart.length) {
    host.innerHTML =
      '<div class="cart-empty"><p>カートにはまだ商品がありません。</p><button class="button button-dark" data-continue>コレクションを見る</button></div>';
    return;
  }
  host.innerHTML =
    cart
      .map((row) => {
        const p = products.find((p) => p.id === row.id);
        return `<article class="cart-item"><img src="assets/${p.image}.webp" width="82" height="104" alt="${p.name}"><div><h3>${p.name}</h3><p class="price">${yen(p.price * row.qty)}</p><div class="quantity"><button data-quantity="${p.id}" data-step="-1" aria-label="${p.name}の数量を減らす" ${row.qty === 1 ? 'disabled' : ''}>−</button><span aria-label="数量${row.qty}点">${row.qty}</span><button data-quantity="${p.id}" data-step="1" aria-label="${p.name}の数量を増やす" ${row.qty === 9 ? 'disabled' : ''}>＋</button></div><button class="remove-item" data-remove="${p.id}" aria-label="${p.name}をカートから削除">削除</button></div></article>`;
      })
      .join('') +
    `<div class="cart-summary"><p class="total-row"><span>商品合計（税込）</span><strong>${yen(cartTotal(cart))}</strong></p><button class="button button-dark" id="review-order">注文内容を確認する</button><p class="demo-note">購入体験のデモです。注文の送信・決済・配送は行いません。</p>${review ? '<div class="checkout-note" tabindex="-1" id="order-summary"><h3>注文内容の確認</h3><p>上記の商品・数量・合計をご確認ください。デモのため、この先の決済手続きはありません。個人情報の入力や送信も不要です。</p><button class="text-link" data-continue>商品選びに戻る</button></div>' : ''}</div>`;
}
function openCart() {
  renderCart();
  $('#cart-dialog').showModal();
}
function reset() {
  category = 'all';
  favoritesOnly = false;
  $('#search').value = '';
  $('#sort').value = 'curated';
  document.querySelectorAll('.filter').forEach((b) => {
    b.classList.toggle('active', b.dataset.category === 'all');
    b.setAttribute('aria-pressed', String(b.dataset.category === 'all'));
  });
  renderProducts();
}
const articles = {
  first: {
    tag: 'GUIDE / 01',
    title: '最初の一本は、「好き」から選んでいい。',
    body: '<p>憧れの曲を弾いてみたい。好きな色のギターを部屋に置きたい。楽器を選ぶきっかけは、そんな小さな気持ちでも十分です。</p><h3>まずは、どんな時間に弾きたいか。</h3><p>ひとりで歌いながら、バンドの仲間と、夜の部屋で静かに。使う場面を思い浮かべると、楽器だけでなく、アンプやヘッドホンなど確認したい道具も見えてきます。</p><h3>見た目と同じくらい、手にした感覚も。</h3><p>実際に購入する際は、重さや持ちやすさ、ネックの握り心地も確かめてみてください。写真だけではわからない部分は、お店に相談するのも選択肢です。</p><h3>比べながら、自分の好きを見つける。</h3><p>気になる楽器をお気に入りに保存し、あとで見返す。色やかたち、予算を並べて考えてみると、自分が惹かれるポイントが少しずつわかってきます。</p>',
  },
  room: {
    tag: 'LIFESTYLE / 02',
    title: 'いつもの部屋に、音楽の居場所をつくる。',
    body: '<p>音楽を楽しむために、特別な部屋が必要なわけではありません。椅子の横の小さなスペースから、始めてみませんか。</p><h3>手に取りやすい場所を選ぶ。</h3><p>弾きたいと思ったときに、すぐ手が届く。楽器に合った安定したスタンドや収納方法を選び、日常の動線の中に無理なく置いてみましょう。</p><h3>環境も、楽器に合わせて。</h3><p>直射日光や冷暖房の風、極端な温湿度変化を避けるなど、保管方法は楽器ごとの取扱説明書で確認を。大切に扱う時間も、楽器と暮らす楽しみの一部です。</p><h3>鳴らす時間を、少しだけ。</h3><p>一曲を完成させなくても、好きなフレーズだけでも。周囲への音量に配慮しながら、自分のペースで音に触れる時間をつくってみてください。</p>',
  },
};
document.addEventListener('click', (event) => {
  const b = event.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-detail')) showDetail(b.dataset.detail);
  if (b.hasAttribute('data-add')) add(b.dataset.add);
  if (b.id === 'detail-cart-open') {
    $('#product-dialog').close();
    openCart();
  }
  if (b.hasAttribute('data-favorite')) {
    const id = b.dataset.favorite;
    const active = document.activeElement;
    const index = [...document.querySelectorAll('[data-favorite]')].indexOf(b);
    favorites.has(id) ? favorites.delete(id) : favorites.add(id);
    save();
    renderProducts({ preservePage: true });
    const next =
      document.querySelector(`[data-favorite="${id}"]`) ||
      document.querySelectorAll('[data-favorite]')[Math.max(0, index - 1)] ||
      $('#favorites-clear');
    if (active === b) next?.focus({ preventScroll: true });
  }
  if (b.hasAttribute('data-reset')) {
    reset();
    $('#search').focus({ preventScroll: true });
  }
  if (b.hasAttribute('data-close')) b.closest('dialog').close();
  if (b.hasAttribute('data-quantity')) {
    const row = cart.find((r) => r.id === b.dataset.quantity);
    row.qty = Math.max(1, Math.min(9, row.qty + Number(b.dataset.step)));
    save();
    updateCount();
    renderCart();
    const next =
      document.querySelector(
        `[data-quantity="${row.id}"][data-step="${b.dataset.step}"]:not(:disabled)`,
      ) || document.querySelector(`[data-quantity="${row.id}"]:not(:disabled)`);
    next?.focus({ preventScroll: true });
  }
  if (b.hasAttribute('data-remove')) {
    cart = cart.filter((r) => r.id !== b.dataset.remove);
    save();
    updateCount();
    renderCart();
    ($('#cart-content button') || $('#cart-dialog [data-close]')).focus({
      preventScroll: true,
    });
  }
  if (b.hasAttribute('data-continue')) {
    $('#cart-dialog').close();
    $('#collection').scrollIntoView({ behavior: 'auto' });
    $('#search').focus({ preventScroll: true });
  }
  if (b.id === 'review-order') {
    renderCart(true);
    $('#order-summary').focus();
  }
  if (b.hasAttribute('data-article')) {
    const a = articles[b.dataset.article];
    $('#article-content').innerHTML =
      `<p class="eyebrow">${a.tag}</p><h2 id="article-title">${a.title}</h2>${a.body}<p class="demo-note">RESONANCE JOURNAL / コンセプトストアの読みもの</p>`;
    $('#article-dialog').showModal();
  }
});
document.querySelectorAll('.filter').forEach((b) =>
  b.addEventListener('click', () => {
    category = b.dataset.category;
    document.querySelectorAll('.filter').forEach((x) => {
      x.classList.toggle('active', x === b);
      x.setAttribute('aria-pressed', String(x === b));
    });
    renderProducts();
  }),
);
$('#search').addEventListener('input', renderProducts);
$('#sort').addEventListener('change', renderProducts);
$('#search-open').addEventListener('click', () => {
  $('#collection').scrollIntoView({ behavior: 'auto' });
  $('#search').focus({ preventScroll: true });
});
$('#cart-open').addEventListener('click', openCart);
$('#favorites-open').addEventListener('click', () => {
  favoritesOnly = !favoritesOnly;
  category = 'all';
  $('#search').value = '';
  document.querySelectorAll('.filter').forEach((b) => {
    b.classList.toggle('active', b.dataset.category === 'all');
    b.setAttribute('aria-pressed', String(b.dataset.category === 'all'));
  });
  renderProducts();
  $('#collection').scrollIntoView({ behavior: 'auto' });
});
$('#favorites-clear').addEventListener('click', () => {
  favoritesOnly = false;
  renderProducts();
  $('#favorites-open').focus({ preventScroll: true });
});
document.querySelectorAll('dialog').forEach((dialog) =>
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }),
);
document.querySelector('[data-category="all"] span').textContent = String(
  products.length,
).padStart(2, '0');
renderProducts();
updateCount();
