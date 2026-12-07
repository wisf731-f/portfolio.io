document.documentElement.classList.add('js-enabled');
const dailyMenu = document.getElementById('daily-menu');
const shopStatus = document.getElementById('shop-status');

// 曜日ごとのおすすめは商品IDだけを指定。名前・風味・価格などの情報は beans.js を参照する。
// 日曜始まり: 0 = Sunday、1 = Monday ... 6 = Saturday
const dailyBeanIds = [
  'mandheling',   // 日曜日
  'house-blend',  // 月曜日
  'guatemala',    // 火曜日
  'ethiopia',     // 水曜日
  'brazil',       // 木曜日
  'kenya',        // 金曜日
  'colombia'      // 土曜日
];
const weekdayLabels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const todayIndex = new Date().getDay();
const todayBean = typeof beans !== 'undefined'
  ? beans.find((bean) => bean.id === dailyBeanIds[todayIndex])
  : null;

if (dailyMenu && todayBean) {
  const weekday = document.createElement('p');
  weekday.className = 'daily-label';
  weekday.textContent = weekdayLabels[todayIndex];

  const name = document.createElement('h3');
  name.className = 'daily-name';
  name.textContent = todayBean.name;

  const description = document.createElement('p');
  description.className = 'daily-description';
  description.textContent = todayBean.tagline;

  const notes = document.createElement('p');
  notes.className = 'daily-notes';
  notes.textContent = todayBean.flavors.join(' / ');

  const detail = document.createElement('button');
  detail.type = 'button';
  detail.className = 'daily-detail-link';
  detail.dataset.openBean = todayBean.id;
  detail.textContent = 'この豆の詳細を見る';

  dailyMenu.replaceChildren(weekday, name, description, notes, detail);
} else if (dailyMenu) {
  dailyMenu.textContent = '本日のおすすめは準備中です。';
}

const currentHour = new Date().getHours();
const currentMinute = new Date().getMinutes();
const currentTime = currentHour * 60 + currentMinute;
const openTime = 10 * 60;
const closeTime = 18 * 60;

// 架空店舗の営業時間デモ。端末の時刻を使い、実際の営業状況は示しません。
if (currentTime < openTime) {
  shopStatus.textContent = '開店前 — 10:00から営業（デモ表示）';
} else if (currentTime < closeTime) {
  shopStatus.textContent = '営業時間帯 — 18:00まで（デモ表示）';
} else {
  shopStatus.textContent = '営業時間外 — 本日の営業は終了（デモ表示）';
}

const revealItems = document.querySelectorAll('.reveal');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.2
  }
);

revealItems.forEach((item) => observer.observe(item));

const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

const menuToggle = document.querySelector('.menu-toggle');
const gNav = document.querySelector('.g-nav');

if (menuToggle && gNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.classList.toggle('is-open');
    gNav.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開く');
  });

  gNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 860) {
        menuToggle.classList.remove('is-open');
        gNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'メニューを開く');
      }
    });
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 860) {
      menuToggle.classList.remove('is-open');
      gNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'メニューを開く');
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.classList.contains('is-open')) {
      menuToggle.classList.remove('is-open');
      gNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'メニューを開く');
      menuToggle.focus();
    }
  });
}
