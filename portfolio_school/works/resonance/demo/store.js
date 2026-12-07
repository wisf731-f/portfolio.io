import { catalogAdditions } from './catalog-additions.js';
export const products = [
  {
    id: 'electric-01',
    name: 'Electric 01 / Deep Green',
    category: 'guitar',
    label: 'ELECTRIC GUITAR',
    price: 688000,
    image: 'hero',
    size: [1800, 1200],
    color: 'Deep green',
    description:
      '深いグリーンと木目の表情が印象的な一本。写真の質感を楽しみながら選ぶ、エレキギターのデモモデル。',
  },
  {
    id: 'electric-02',
    name: 'Electric 02 / Seafoam',
    category: 'guitar',
    label: 'ELECTRIC GUITAR',
    price: 174800,
    image: 'electric',
    size: [667, 1000],
    color: 'Seafoam blue',
    description:
      '柔らかなブルーと、すっきりした佇まい。部屋に置いた姿まで想像したくなる、エレキギターのデモモデル。',
  },
  {
    id: 'acoustic-01',
    name: 'Acoustic 01 / Ivory',
    category: 'guitar',
    label: 'ACOUSTIC GUITAR',
    price: 528000,
    image: 'acoustic',
    size: [667, 1000],
    color: 'Ivory',
    description:
      '明るいアイボリーのボディが印象的なアコースティックギター。音楽のある暮らしを想像するためのデモモデル。',
  },
  {
    id: 'electric-03',
    name: 'Electric 03 / Honey',
    category: 'guitar',
    label: 'ELECTRIC GUITAR',
    price: 196800,
    image: 'gold',
    size: [667, 1000],
    color: 'Honey gold',
    description:
      '温かなゴールドとクラシックな曲線。細部に目を向けて選ぶ楽しさを提案する、エレキギターのデモモデル。',
  },
  {
    id: 'keys-01',
    name: 'Keys 01 / Midnight',
    category: 'keys',
    label: 'KEYBOARD',
    price: 263800,
    image: 'keys',
    size: [1000, 667],
    color: 'Black',
    description:
      'モノトーンの鍵盤がつくる静かなリズム。鍵盤楽器の購入体験をイメージするためのデモモデル。',
  },
  {
    id: 'drums-01',
    name: 'Rhythm 01 / Session',
    category: 'drums',
    label: 'DRUMS',
    price: 118000,
    image: 'drums',
    size: [1000, 667],
    color: 'Natural / Black',
    description:
      '重なり合う円と、打面の表情。リズムを楽しむきっかけを提案する、ドラムのデモモデル。',
  },
  {
    id: 'gear-01',
    name: 'Tone 01 / Pedal',
    category: 'gear',
    label: 'EFFECTS & GEAR',
    price: 16500,
    image: 'pedals',
    size: [667, 1000],
    color: 'Pastel mix',
    description:
      '足元から音の世界を広げる。ギターとエフェクターの組み合わせをイメージした、ギア選びのデモ商品。',
  },
  {
    id: 'strings-01',
    name: 'Strings 01 / Amber',
    category: 'gear',
    label: 'STRINGS',
    price: 4620000,
    image: 'strings',
    size: [1000, 667],
    color: 'Amber',
    description:
      '木の色と、弦が描く繊細なライン。弦楽器のある風景を楽しむためのデモモデル。',
  },
  ...catalogAdditions,
];
export const yen = (amount) =>
  new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    maximumFractionDigits: 0,
  }).format(amount);
export function selectProducts({
  category = 'all',
  query = '',
  sort = 'curated',
  favorites = null,
} = {}) {
  const term = query.trim().toLocaleLowerCase('ja');
  const list = products.filter(
    (p) =>
      (category === 'all' || p.category === category) &&
      (!favorites || favorites.includes(p.id)) &&
      `${p.name} ${p.label} ${p.description} ${p.category === 'guitar' ? 'ギター' : p.category === 'keys' ? '鍵盤 キーボード' : p.category === 'drums' ? 'ドラム' : '弦楽器 ギア エフェクター'}`
        .toLocaleLowerCase('ja')
        .includes(term),
  );
  if (sort === 'low') list.sort((a, b) => a.price - b.price);
  if (sort === 'high') list.sort((a, b) => b.price - a.price);
  return list;
}
export function sanitizeCart(value) {
  if (!Array.isArray(value)) return [];
  const result = [];
  for (const row of value) {
    if (
      !row ||
      !products.some((p) => p.id === row.id) ||
      !Number.isInteger(row.qty) ||
      row.qty < 1
    )
      continue;
    const found = result.find((r) => r.id === row.id);
    if (found) found.qty = Math.min(9, found.qty + row.qty);
    else result.push({ id: row.id, qty: Math.min(9, row.qty) });
  }
  return result;
}
export const cartTotal = (cart) =>
  sanitizeCart(cart).reduce(
    (total, row) =>
      total + products.find((p) => p.id === row.id).price * row.qty,
    0,
  );
