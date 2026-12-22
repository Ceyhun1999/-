// Страницы каталога «Полезные люди»: objects, object, newbuildings, complex, construction.
// Данные — window.PL_DATA (assets/js/data.js). Общие функции сайта — window.PL (main.js).
// Каждая страница — отдельный модуль на data-* атрибутах, как в main.js (совместимо с переносом в Alpine/Blade).
// Информационная архитектура object.html и complex.html — по макетам из ТЗ заказчика (стр. 7 и 17 PDF),
// оформление — компоненты этого сайта.
(function () {
  const D = window.PL_DATA;
  if (!D) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Форматирование ---------- */
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Number(n).toLocaleString('ru-RU');
  const rub = (n) => `${num(n)} ₽`;
  const m2 = (n) => `${String(n).replace('.', ',')} м²`;
  const sot = (n) => `${String(n).replace('.', ',')} сот.`;
  const plural = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return f[a > 10 && a < 20 ? 2 : b === 1 ? 0 : b >= 2 && b <= 4 ? 1 : 2]; };
  const digits = (v) => Number(String(v || '').replace(/\D/g, '')) || 0;

  const TYPE = {
    flat: { one: 'Квартира', many: 'Квартиры' }, new: { one: 'Новостройка', many: 'Новостройки' },
    room: { one: 'Комната', many: 'Комнаты' }, house: { one: 'Дом', many: 'Дома' }, land: { one: 'Участок', many: 'Участки' },
    banya: { one: 'Баня', many: 'Бани' }, commercial: { one: 'Коммерция', many: 'Коммерческая' }, garage: { one: 'Гараж', many: 'Гаражи' },
  };
  const isFlat = (o) => o.type === 'flat' || o.type === 'new';
  const roomsLong = (r) => (r === 0 ? 'Квартира-студия' : `${r}-комнатная квартира`);

  function titleOf(o) {
    if (isFlat(o)) return o.type === 'new' && o.rooms ? `${roomsLong(o.rooms)} в новом доме` : roomsLong(o.rooms);
    if (o.type === 'room') return o.roomsTotal ? `Комната в ${o.roomsTotal}-комнатной квартире` : 'Комната';
    if (o.type === 'house') return `${o.kind || 'Дом'}${o.land ? ' с участком' : ''}`;
    if (o.type === 'land') return o.land ? `Участок ${sot(o.land)}` : 'Участок';
    if (o.type === 'banya') return o.land ? 'Баня с участком' : 'Баня';
    if (o.type === 'commercial') return o.purpose || 'Коммерческое помещение';
    if (o.type === 'garage') return 'Гараж';
    return TYPE[o.type]?.one || 'Объект';
  }
  // Название страницы по ТЗ собирается из адреса и этажа
  const fullTitle = (o) => {
    const base = isFlat(o) ? roomsLong(o.rooms) : o.type === 'room' ? 'Комната' : o.type === 'house' ? (o.kind || 'Дом') : o.type === 'banya' ? 'Баня' : o.type === 'commercial' ? (o.purpose || 'Коммерческое помещение') : o.type === 'garage' ? 'Гараж' : 'Участок';
    const where = o.city && o.city !== 'Йошкар-Ола' && o.address !== o.city ? `${o.city}, ${o.address}` : o.address;
    return `${base}, ${where}${o.floor ? `, ${o.floor} этаж` : ''}`;
  };
  function paramsOf(o) {
    const p = [];
    if (isFlat(o)) { p.push(o.rooms === 0 ? 'студия' : `${o.rooms}-комн.`); if (o.area) p.push(m2(o.area)); if (o.floor) p.push(`${o.floor}/${o.floors} этаж`); }
    if (o.type === 'room') { p.push('комната'); if (o.area) p.push(m2(o.area)); if (o.floor) p.push(`${o.floor}/${o.floors} этаж`); }
    if (o.type === 'house') { if (o.area) p.push(m2(o.area)); if (o.land) p.push(`участок ${sot(o.land)}`); if (o.floors) p.push(`${o.floors} ${plural(o.floors, ['этаж', 'этажа', 'этажей'])}`); }
    if (o.type === 'land') { if (o.land) p.push(sot(o.land)); if (o.landUse) p.push(o.landUse); }
    if (o.type === 'banya') { if (o.area) p.push(m2(o.area)); if (o.land) p.push(`участок ${o.land} сот.`); if (o.material) p.push(o.material.toLowerCase()); }
    if (o.type === 'commercial') { if (o.area) p.push(m2(o.area)); if (o.floor) p.push(`${o.floor}/${o.floors} этаж`); }
    if (o.type === 'garage') { if (o.area) p.push(m2(o.area)); if (o.material) p.push(o.material.toLowerCase()); }
    return p;
  }
  const cityOf = (o) => o.city || 'Йошкар-Ола';
  const addressOf = (o) => (o.city && o.city !== 'Йошкар-Ола' && o.address === o.city ? o.city : `${cityOf(o)}, ${o.address}`);
  /* Страницы домов, участков, коммерции и гаражей открыты: поля приходят из CRM (импорт 2026-12-21).
     Карточки этих типов открывают форму заявки «Узнать подробнее» вместо перехода; разметка страницы ЖК
     сохранена в complex.html внутри <template>, логика — в initComplex. Чтобы вернуть страницу — поставить true. */
  const DETAIL = { flat: true, room: true, new: true, house: true, land: true, banya: false, commercial: true, garage: true, zhk: true, project: true };
  const objUrl = (o) => `object.html?id=${encodeURIComponent(o.id)}`;
  const objRef = (o) => `${fullTitle(o)}, ${rub(o.price)} (${o.id})`;
  // Карточка целиком — ссылка: на страницу объекта или, если страница пока скрыта, — на форму заявки
  const leadAttrs = (intent, title, ref) => `href="#consultation" data-intent="${intent}" data-intent-title="${title}" data-intent-object="${esc(ref)}"`;
  const cardAttrs = (o) => (DETAIL[o.type] ? `href="${objUrl(o)}"` : leadAttrs('Покупка', 'Узнать подробнее об объекте', objRef(o)));
  const agentOf = (o) => (o.agent && D.agents[o.agent]) || null;

  const ICON = {
    pin: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
    phone: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    photo: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
    expand: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
    check: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    arrow: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    prev: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    close: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    // Иконки характеристик (Lucide): площадь, этаж, дом, лифт, парковка, связь, календарь, ремонт, балкон, санузел, комнаты
    area: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M9 21V9"/></svg>',
    floor: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M4 20V4M4 14h6v6M10 9h6v11M16 4h4v16"/></svg>',
    building: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>',
    lift: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="20" x="3" y="2" rx="2"/><path d="M12 2v20M7 9l2-2 2 2M7 15l2 2 2-2M15 9l2-2 2 2M15 15l2 2 2-2"/></svg>',
    parking: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>',
    wifi: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h.01M2 8.82a15 15 0 0 1 20 0M5 12.859a10 10 0 0 1 14 0M8.5 16.429a5 5 0 0 1 7 0"/></svg>',
    calendar: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    brush: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/></svg>',
    balcony: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11h18v9H3zM7 11v9M12 11v9M17 11v9M5 11V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6"/></svg>',
    bath: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4 8 6M17 19v2M2 12h20M7 19v2M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/></svg>',
    rooms: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 3v18M3 12h9"/></svg>',
    land: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m3 7 9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10"/></svg>',
    fire: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    plug: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-5M9 8V2M15 8V2M18 8v5a6 6 0 0 1-12 0V8z"/></svg>',
    eye: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>',
    wall: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 9v6M16 15v6M16 3v6M3 15h18M3 9h18M8 15v6M8 3v6"/></svg>',
    map: '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0zM15 5.764v15M9 3.236v15"/></svg>',
  };

  /* ---------- Карточка объекта: та же разметка, что на главной (obj-card) ---------- */
  function cardHTML(o, opts = {}) {
    const imgs = o.images.slice(0, 4);
    const badge = esc(opts.badge || TYPE[o.type].one);
    const media = imgs.length
      ? `<div class="obj-media relative aspect-[4/3] overflow-hidden bg-line" data-gallery>
          ${imgs.map((im, i) => (i === 0
            ? `<img src="${im.s}"${im.s === im.l ? '' : ` srcset="${im.s} 640w, ${im.l} 1280w" sizes="(min-width:1280px) 300px, (min-width:768px) 45vw, 90vw"`} alt="${esc(im.alt || titleOf(o))}" data-g="0" class="h-full w-full object-cover is-on" loading="lazy" decoding="async" width="640" height="427">`
            : `<img data-g="${i}" data-src="${im.s}" alt="">`)).join('')}
          ${imgs.length > 1 ? `<span class="obj-segs" aria-hidden="true">${'<i></i>'.repeat(imgs.length)}</span>` : ''}
          <span class="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[12px] font-semibold text-ink">${badge}</span>
        </div>`
      : `<div class="obj-media obj-media--empty relative aspect-[4/3] overflow-hidden">
          ${ICON.photo}<span>Фото пока нет</span>
          <span class="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[12px] font-semibold text-ink">${badge}</span>
        </div>`;
    return `<a ${cardAttrs(o)} class="obj-card obj-link group relative flex flex-col overflow-hidden rounded-tile bg-white">
      ${media}
      <div class="obj-body flex flex-1 flex-col p-4 pb-5">
        <p class="price text-[21px] font-bold tracking-[-0.01em]">${rub(o.price)}</p>
        <h3 class="mt-1 text-[15px] font-medium leading-snug">${esc(titleOf(o))}</h3>
        <p class="mt-1 flex flex-wrap gap-x-3 text-[14px] text-muted">${paramsOf(o).map((x) => `<span>${esc(x)}</span>`).join('')}</p>
        <p class="mt-3 flex items-start gap-1.5 text-[14px] text-ink"><span class="obj-pin">${ICON.pin}</span><span>${esc(addressOf(o))}</span></p>
        ${opts.excerpt && o.text ? `<p class="obj-excerpt">${esc(o.text.split('\n')[0])}</p>` : ''}
        ${DETAIL[o.type] ? '' : `<p class="obj-zhk-go">${ICON.phone}Узнать подробнее</p>`}
      </div>
    </a>`;
  }

  /* ---------- Поля ввода: деньги и числа ---------- */
  function bindNumbers(root) {
    $$('[data-money]', root).forEach((i) => i.addEventListener('input', () => { const d = String(i.value).replace(/\D/g, '').slice(0, 10); i.value = d ? num(d) : ''; }));
    $$('[data-num]', root).forEach((i) => i.addEventListener('input', () => { i.value = String(i.value).replace(/\D/g, '').slice(0, 5); }));
  }

  /* ---------- Яндекс Карта (JS API 2.1): грузится сама после загрузки страницы; при ошибке — кнопка повтора ---------- */
  let ymapsPromise = null;
  function loadYmaps() {
    if (window.ymaps) return Promise.resolve(window.ymaps);
    if (ymapsPromise) return ymapsPromise;
    ymapsPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';
      s.async = true;
      s.onload = () => (window.ymaps ? window.ymaps.ready(() => resolve(window.ymaps)) : reject(new Error('ymaps')));
      s.onerror = () => { ymapsPromise = null; s.remove(); reject(new Error('ymaps')); };
      document.head.appendChild(s);
    });
    return ymapsPromise;
  }
  const PIN = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="58" viewBox="0 0 44 58"><path d="M22 57C22 57 42 35.5 42 21.5C42 10.2 33 1 22 1S2 10.2 2 21.5C2 35.5 22 57 22 57Z" fill="#e02020" stroke="#fff" stroke-width="2"/><circle cx="22" cy="21" r="7" fill="#fff"/></svg>')}`;
  const pinOpts = { iconLayout: 'default#image', iconImageHref: PIN, iconImageSize: [44, 58], iconImageOffset: [-22, -58] };
  const mapIds = { n: 0 };
  // points: [{ center, title, address, html? }]. onReady(map, ymaps) — для дополнительной настройки
  function mountMap(box, { points, address, zoom = 15, cluster = false, onReady }) {
    if (!box) return null;
    const pts = points.filter((p) => p.center);
    if (!pts.length) { box.remove(); return null; }
    const id = `map-${mapIds.n += 1}`;
    box.innerHTML = `<div class="map" id="${id}" hidden></div>
      <div class="od-map-ph" data-map-ph><p>${esc(address || '')}</p><button type="button" class="btn btn-outline" data-map-retry hidden>Повторить загрузку карты</button><p class="od-map-wait" data-map-wait>Загружаем карту…</p></div>`;
    const el = $('.map', box); const btn = $('[data-map-retry]', box); const wait = $('[data-map-wait]', box);
    const state = { map: null, ymaps: null, collection: null };
    const addPoints = (list) => {
      state.collection.removeAll();
      state.map.container.fitToViewport(); // контейнер мог изменить размер (фильтр инфраструктуры на странице ЖК)
      const marks = list.filter((p) => p.center).map((p) => new state.ymaps.Placemark(p.center, { balloonContentBody: p.html || `${esc(p.title)}<br>${esc(p.address)}`, clusterCaption: esc(p.title), hintContent: esc(p.title) }, p.preset ? { preset: p.preset } : pinOpts));
      if (cluster) state.collection.add(marks); else marks.forEach((m) => state.collection.add(m));
      if (list.length > 1) state.map.setBounds(state.collection.getBounds(), { checkZoomRange: true, zoomMargin: 40 });
      else if (list.length === 1) state.map.setCenter(list[0].center, zoom);
    };
    const init = (ymaps) => {
      $('[data-map-ph]', box)?.remove();
      el.hidden = false;
      state.ymaps = ymaps;
      state.map = new ymaps.Map(el, { center: pts[0].center, zoom });
      ['geolocationControl', 'searchControl', 'trafficControl', 'typeSelector', 'fullscreenControl', 'rulerControl'].forEach((c) => state.map.controls.remove(c));
      state.map.behaviors.disable('scrollZoom');
      // В каталоге меток много: близкие собираются в кружок с числом, по клику карта приближается
      state.collection = cluster
        ? new ymaps.Clusterer({ preset: 'islands#invertedDarkGreenClusterIcons', gridSize: 80, clusterDisableClickZoom: false })
        : new ymaps.GeoObjectCollection();
      state.map.geoObjects.add(state.collection);
      addPoints(pts);
      onReady?.(state);
    };
    const go = () => {
      btn.hidden = true; wait.hidden = false;
      loadYmaps().then(init).catch(() => { wait.hidden = true; btn.hidden = false; btn.disabled = false; });
    };
    btn.addEventListener('click', () => { btn.disabled = true; go(); });
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
    return { setPoints: (list) => { if (state.map) addPoints(list); else pts.splice(0, pts.length, ...list); }, state };
  }

  /* ---------- Галерея детальной страницы (макет ТЗ, стр. 7): большое фото со стрелками и счётчиком, лента миниатюр,
     крупный просмотр — Fancybox. Листается свайпом (scroll-snap), стрелками и клавишами ← → ---------- */
  function galleryHTML(images, label, badge, opts = {}) {
    if (!images.length) return `<div class="od-gallery od-gallery--empty">${ICON.photo}<p>Фото пока нет — специалист пришлёт их по запросу.</p></div>`;
    const n = images.length;
    return `<div class="od-gallery" data-g-root aria-roledescription="галерея" aria-label="${esc(label)}">
      <div class="od-g-stage">
        <div class="od-g-track" data-g-track>
          ${images.map((im, i) => `<button type="button" class="od-g-item${im.video ? ' od-g-item--video' : ''}" data-g-open="${i}" aria-label="${im.video ? `Смотреть видео: ${esc(im.alt || `${i + 1} из ${n}`)}` : `Открыть фото ${i + 1} из ${n} на весь экран`}">
            ${im.video ? `<span class="od-g-play"><svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.3A1 1 0 0 0 8 5.14Z"/></svg></span>` : ''}<img src="${im.l}" srcset="${im.s} 640w, ${im.l} 1280w" sizes="(min-width:1024px) 58vw, 100vw" alt="${esc(im.alt || '')}" width="1280" height="853" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
          </button>`).join('')}
        </div>
        ${badge ? `<span class="od-g-badge">${esc(badge)}</span>` : ''}
        ${n > 1 ? `<button type="button" class="od-g-nav od-g-nav--prev" data-g-prev aria-label="Предыдущее фото">${ICON.prev}</button>
        <button type="button" class="od-g-nav od-g-nav--next" data-g-next aria-label="Следующее фото">${ICON.next}</button>` : ''}
        <span class="od-g-counter" data-g-counter aria-live="polite">1 / ${n}</span>
        <button type="button" class="od-g-full" data-g-open="0" data-g-full aria-label="Открыть фото на весь экран">${ICON.expand}</button>
      </div>
      ${opts.captions ? `<p class="od-g-cap" data-g-cap>${esc(images[0].alt || '')}</p>` : ''}
      ${n > 1 ? `<div class="od-g-thumbs" data-g-thumbs role="tablist" aria-label="Миниатюры">
        ${images.map((im, i) => `<button type="button" role="tab" aria-selected="${i === 0}" class="od-g-thumb" data-g-to="${i}" aria-label="${im.video ? 'Видео' : 'Фото'} ${i + 1}">${im.video ? `<span class="od-g-play od-g-play--sm"><svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.3A1 1 0 0 0 8 5.14Z"/></svg></span>` : ''}<img src="${im.s}" alt="" width="640" height="427" loading="lazy" decoding="async"></button>`).join('')}
      </div>` : ''}
    </div>`;
  }
  function bindGallery(root, images) {
    const g = $('[data-g-root]', root);
    if (!g || images.length < 1) return;
    const track = $('[data-g-track]', g); const counter = $('[data-g-counter]', g);
    const thumbs = $$('[data-g-to]', g); const full = $('[data-g-full]', g);
    const n = images.length;
    let cur = 0;
    const sync = (i) => {
      cur = (i + n) % n;
      counter.textContent = `${cur + 1} / ${n}`;
      const cap = $('[data-g-cap]', g); if (cap) cap.textContent = images[cur].alt || '';
      if (full) full.dataset.gOpen = cur;
      thumbs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === cur)); if (k === cur) t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); });
    };
    const go = (i) => { const k = (i + n) % n; track.scrollTo({ left: k * track.clientWidth, behavior: reduced() ? 'auto' : 'smooth' }); sync(k); };
    track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / (track.clientWidth || 1)); if (i !== cur) sync(i); }, { passive: true });
    $('[data-g-prev]', g)?.addEventListener('click', () => go(cur - 1));
    $('[data-g-next]', g)?.addEventListener('click', () => go(cur + 1));
    thumbs.forEach((t) => t.addEventListener('click', () => go(Number(t.dataset.gTo))));
    g.addEventListener('keydown', (e) => {
      if (e.target.closest('[data-g-thumbs]') || e.target.closest('[data-g-track]')) {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); if (e.target.closest('[data-g-thumbs]')) thumbs[cur].focus(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); if (e.target.closest('[data-g-thumbs]')) thumbs[cur].focus(); }
      }
    });
    const items = images.map((im) => (im.video
      ? { src: im.video, type: /\.(mp4|webm)(\?|$)/i.test(im.video) ? 'html5video' : 'iframe', thumb: im.s, caption: im.alt || '' }
      : { src: im.l, thumb: im.s, caption: im.alt || '' }));
    $$('[data-g-open]', g).forEach((b) => b.addEventListener('click', () => {
      const start = Number(b.dataset.gOpen);
      if (window.Fancybox) {
        window.Fancybox.show(items, { startIndex: start, Hash: false,
          l10n: { CLOSE: 'Закрыть', NEXT: 'Следующее фото', PREV: 'Предыдущее фото', MODAL: 'Закройте окно клавишей ESC', ERROR: 'Не удалось загрузить фото', IMAGE_ERROR: 'Фото не найдено', TOGGLE_ZOOM: 'Увеличить', TOGGLE_THUMBS: 'Миниатюры', TOGGLE_SLIDESHOW: 'Слайд-шоу', TOGGLE_FULLSCREEN: 'На весь экран', DOWNLOAD: 'Скачать' } });
      } else window.open(items[start].src, '_blank', 'noopener');
    }));
    window.addEventListener('resize', () => { track.scrollTo({ left: cur * track.clientWidth }); });
  }

  // Список характеристик с иконками (как в макете): пустые значения не выводятся
  const specList = (rows) => {
    const r = rows.filter((x) => x && x[2] !== null && x[2] !== undefined && x[2] !== '' && x[2] !== false);
    return r.length ? `<ul class="od-spec">${r.map(([ic, k, v]) => `<li${String(v).length > 28 ? ' class="is-long"' : ''}><span class="od-spec-ic">${ICON[ic] || ICON.check}</span><span class="od-spec-k">${esc(k)}</span><span class="od-spec-v">${esc(v)}</span></li>`).join('')}</ul>` : '';
  };
  const featHTML = (features = [], nearby = [], title = 'Об объекте') => [
    features.length ? `<div><h3 class="od-h3">${esc(title)}</h3><ul class="od-list">${features.map((f) => `<li>${ICON.check}${esc(f)}</li>`).join('')}</ul></div>` : '',
    nearby.length ? `<div><h3 class="od-h3">Рядом</h3><ul class="od-list">${nearby.map((f) => `<li>${ICON.check}${esc(f)}</li>`).join('')}</ul></div>` : '',
  ].join('');
  const textHTML = (t) => (t || '').split('\n').filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
  const crumbsTail = (ol, items) => { ol.insertAdjacentHTML('beforeend', items.map(([t, h]) => (h ? `<li><a href="${h}">${esc(t)}</a></li>` : `<li><span aria-current="page">${esc(t)}</span></li>`)).join('')); };
  const setNav = (href) => {
    $$('.nav-link, #mobile-menu a').forEach((a) => a.removeAttribute('aria-current'));
    $$(`.nav-link[href="${href}"], #mobile-menu a[href="${href}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));
  };
  const setMeta = (title, desc) => {
    document.title = `${title} | «Полезные люди»`;
    const m = $('meta[name="description"]'); if (m && desc) m.setAttribute('content', desc);
  };
  const setSource = (text) => $$('input[name="source"]').forEach((i) => { i.value = i.value.replace(/^[^—]+—/, `${text} —`); });
  // Контакт офиса: для домов, участков и новостроек вместо карточки агента (ТЗ, п. 9 и 10)
  const officeCardHTML = (note) => `<div class="od-agent">
      <span class="od-agent-photo od-agent-photo--office" aria-hidden="true"><img src="assets/img/brand/favicon.png" alt="" width="32" height="32"></span>
      <div class="min-w-0"><p class="od-agent-name">${esc(D.office.name)}</p><p class="od-agent-role">${esc(note)}</p></div>
    </div>
    <a class="od-phone" href="tel:${D.office.tel}">${ICON.phone}${esc(D.office.phone)}</a>
    <a class="od-phone od-max" href="#" data-stub="Связь в MAX" data-stub-text="Написать или позвонить в MAX можно будет по номеру телефона офиса."><span class="ic-max" aria-hidden="true"></span>Написать в MAX</a>`;

  /* =================================================================
     1. «Наши объекты» — всё, что приходит из CRM BISHOP: комнаты, квартиры (вторичка и новостройки
        от частных продавцов), дома и дачи, участки, коммерческая недвижимость, гаражи. Фильтр по типу — только здесь.
        С 2026-12-11 (ответы заказчика на вопросы 1–4) «Новостройки» (ЖК) и «Строительство» (проекты домов и бань) —
        отдельные страницы со своими адресами: newbuildings.html и construction.html. Единый поиск ТЗ п. 4.1 заказчик снял.
     ================================================================= */
  const ZHK_ICON = '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4"/></svg>';
  function complexCardHTML(c, apts, opts = {}) {
    const imgs = c.images.slice(0, 4);
    const rooms = [...new Set(apts.map((a) => a.rooms))].sort((x, y) => x - y);
    const roomsTxt = rooms.length ? rooms.map((r) => (r === 0 ? 'студии' : r)).join(', ').replace(/, (\d)$/, ', $1') + (rooms.some((r) => r > 0) ? '-комн.' : '') : '';
    const areas = apts.map((a) => a.area);
    const freeN = apts.filter((a) => a.status === 'free').length;
    return `<a ${DETAIL.zhk ? `href="complex.html?id=${encodeURIComponent(c.id)}"` : leadAttrs('Покупка', 'Узнать о квартирах в ЖК', c.name)} class="obj-card obj-card--zhk obj-link group relative flex flex-col overflow-hidden rounded-tile bg-white">
      <div class="obj-media relative aspect-[4/3] overflow-hidden bg-line" data-gallery>
        ${imgs.map((im, i) => (i === 0
          ? `<img src="${im.s}" srcset="${im.s} 640w, ${im.l} 1280w" sizes="(min-width:1280px) 300px, (min-width:768px) 45vw, 90vw" alt="${esc(im.alt)}" data-g="0" class="h-full w-full object-cover is-on" loading="lazy" decoding="async" width="640" height="427">`
          : `<img data-g="${i}" src="${im.s}" alt="" loading="lazy" decoding="async">`)).join('')}
        ${imgs.length > 1 ? `<span class="obj-segs" aria-hidden="true">${'<i></i>'.repeat(imgs.length)}</span>` : ''}
        <span class="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[12px] font-semibold text-ink">Жилой комплекс</span>
      </div>
      <div class="obj-body flex flex-1 flex-col p-4 pb-5">
        <p class="price text-[21px] font-bold tracking-[-0.01em]">${apts.length ? `от ${rub(Math.min(...apts.map((a) => a.price)))}` : 'Свободных квартир нет'}</p>
        <h3 class="mt-1 text-[15px] font-medium leading-snug">${esc(c.name)}</h3>
        <p class="mt-1 flex flex-wrap gap-x-3 text-[14px] text-muted">${[roomsTxt, areas.length ? `${String(Math.min(...areas)).replace('.', ',')}–${m2(Math.max(...areas))}` : '', `${freeN} ${plural(freeN, ['свободная', 'свободные', 'свободных'])}`].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('')}</p>
        <p class="mt-3 flex items-start gap-1.5 text-[14px] text-ink"><span class="obj-pin">${ICON.pin}</span><span>Йошкар-Ола, ${esc(c.address)}</span></p>
        ${opts.excerpt ? `<p class="obj-excerpt">${esc(c.text.split('\n')[0])}</p>` : ''}
        <p class="obj-zhk-go">${DETAIL.zhk ? `${ZHK_ICON}Квартиры и схема дома` : `${ICON.phone}Узнать о свободных квартирах`}</p>
      </div>
    </a>`;
  }

  function initCatalog() {
    const root = $('[data-cat-list]');
    if (!root) return;
    const PER = 9;
    const form = $('[data-cat-form]');
    const panel = $('[data-cat-panel]');
    const openBtn = $('[data-cat-open]');
    // Старые адреса вкладок, которые стали отдельными страницами
    const moved = { new: 'newbuildings.html', banya: 'construction.html?type=banya' };
    const qType = new URLSearchParams(location.search).get('type');
    if (moved[qType]) { location.replace(moved[qType]); return; }
    const TABS = [['', 'Все'], ['flat', 'Квартиры'], ['room', 'Комнаты'], ['house', 'Дома и дачи'], ['land', 'Участки'], ['commercial', 'Коммерческая'], ['garage', 'Гаражи']];
    const HEAD = { '': 'Наши объекты', flat: 'Квартиры', room: 'Комнаты', house: 'Дома и дачи', land: 'Участки', commercial: 'Коммерческая недвижимость', garage: 'Гаражи' };
    const TITLE = { '': 'Наши объекты — квартиры, комнаты, дома, участки и коммерческая недвижимость в Йошкар-Оле', flat: 'Квартиры в Йошкар-Оле', room: 'Комнаты в Йошкар-Оле', house: 'Дома и дачи в Йошкар-Оле и пригороде', land: 'Участки в Йошкар-Оле и пригороде', commercial: 'Коммерческая недвижимость в Йошкар-Оле', garage: 'Гаражи в Йошкар-Оле' };
    // Элементы выдачи: объекты из CRM. Квартиры в новых домах (type 'new') — во вкладке «Квартиры»
    const items = D.objects.filter((o) => TYPE[o.type] && o.type !== 'banya').map((o) => ({ kind: 'obj', type: o.type, o, district: o.district, created: o.created, geo: o.geo }));
    const typeOk = (x, t) => !t || x.type === t || (t === 'flat' && x.type === 'new');
    const st = { type: '', sort: 'new', view: 'grid', page: 1 };

    const dSel = $('[data-cat-district]');
    [...new Set(items.map((x) => x.district))].sort((a, b) => a.localeCompare(b, 'ru')).forEach((d) => dSel.add(new Option(d, d)));

    // Состояние из адреса (в т.ч. из меню и поиска на главной)
    const q = new URLSearchParams(location.search);
    st.type = TABS.some(([v]) => v === q.get('type')) ? q.get('type') : '';
    if (q.get('district')) dSel.value = q.get('district');
    (q.get('rooms') || '').split(',').filter(Boolean).forEach((r) => { const c = $(`input[name="rooms"][value="${r}"]`, form); if (c) c.checked = true; });
    [['price_from', 'f-price-from', true], ['price_to', 'f-price-to', true], ['area_from', 'f-area-from'], ['area_to', 'f-area-to'], ['land_from', 'f-land-from'], ['land_to', 'f-land-to']]
      .forEach(([k, id, money]) => { const v = digits(q.get(k)); if (v) $(`#${id}`).value = money ? num(v) : v; });
    if (q.get('not_first')) form.elements.not_first.checked = true;
    if (q.get('not_last')) form.elements.not_last.checked = true;
    if (['price_asc', 'price_desc', 'area_desc', 'sqm_asc'].includes(q.get('sort'))) st.sort = q.get('sort');
    if (['list', 'map'].includes(q.get('view'))) st.view = q.get('view');
    st.page = Math.max(1, digits(q.get('page')) || 1);
    $('[data-cat-sort]').value = st.sort;
    bindNumbers(form);

    const read = () => ({
      district: dSel.value,
      rooms: $$('input[name="rooms"]:checked', form).map((c) => Number(c.value)),
      pf: digits(form.elements.price_from.value), pt: digits(form.elements.price_to.value),
      af: digits(form.elements.area_from.value), at: digits(form.elements.area_to.value),
      lf: digits(form.elements.land_from.value), lt: digits(form.elements.land_to.value),
      nf: form.elements.not_first.checked, nl: form.elements.not_last.checked,
    });
    const applies = {
      rooms: (t) => !t || t === 'flat',
      area: (t) => t !== 'land',
      land: (t) => !t || t === 'house' || t === 'land',
      floor: (t) => !t || t === 'flat' || t === 'room',
    };
    const roomOk = (r, f) => !f.rooms.length || f.rooms.some((x) => (x === 4 ? r >= 4 : r === x));
    // Квартира ЖК под фильтры (для выдачи ЖК)
    const aptOk = (a, f, c) => (!f.pf || a.price >= f.pf) && (!f.pt || a.price <= f.pt) && roomOk(a.rooms, f)
      && (!f.af || a.area >= f.af) && (!f.at || a.area <= f.at) && (!f.nf || a.floor > 1)
      && (!f.nl || a.floor < (c.buildings.find((b) => b.id === a.building)?.floors || 99));
    const zhkApts = (c, f) => onSale(c).filter((a) => aptOk(a, f, c));
    const match = (x, f, ignoreType) => {
      if (!ignoreType && !typeOk(x, st.type)) return false;
      if (f.district && x.district !== f.district) return false;
      if (x.kind === 'zhk') {
        if (f.lf || f.lt) return false;
        return zhkApts(x.c, f).length > 0;
      }
      const o = x.o;
      if (f.pf && o.price < f.pf) return false;
      if (f.pt && o.price > f.pt) return false;
      if (f.rooms.length && applies.rooms(st.type)) { if (!isFlat(o)) return false; if (!roomOk(o.rooms, f)) return false; }
      if ((f.af || f.at) && applies.area(st.type)) { if (!o.area) return false; if (f.af && o.area < f.af) return false; if (f.at && o.area > f.at) return false; }
      if ((f.lf || f.lt) && applies.land(st.type)) { if (!o.land) return false; if (f.lf && o.land < f.lf) return false; if (f.lt && o.land > f.lt) return false; }
      if (f.nf && applies.floor(st.type) && !(o.floor > 1)) return false;
      if (f.nl && applies.floor(st.type) && (!o.floor || o.floor === o.floors)) return false;
      return true;
    };
    // Цена/площадь элемента для сортировки (у ЖК — по подходящим квартирам)
    const priceOf = (x, f) => (x.kind === 'zhk' ? Math.min(...zhkApts(x.c, f).map((a) => a.price)) : x.o.price);
    const areaOf = (x, f) => (x.kind === 'zhk' ? Math.max(...zhkApts(x.c, f).map((a) => a.area)) : x.o.area || 0);
    const sqmOf = (x, f) => (x.kind === 'zhk' ? Math.min(...zhkApts(x.c, f).map((a) => a.price / a.area)) : x.o.price / (x.o.area || 1e9));
    const sorter = (f) => ({
      new: (a, b) => (a.kind === b.kind ? b.created.localeCompare(a.created) : a.kind === 'zhk' ? -1 : 1),
      price_asc: (a, b) => priceOf(a, f) - priceOf(b, f), price_desc: (a, b) => priceOf(b, f) - priceOf(a, f),
      area_desc: (a, b) => areaOf(b, f) - areaOf(a, f), sqm_asc: (a, b) => sqmOf(a, f) - sqmOf(b, f),
    }[st.sort]);
    const activeCount = (f) => [f.district, f.pf || f.pt, f.rooms.length && applies.rooms(st.type), (f.af || f.at) && applies.area(st.type), (f.lf || f.lt) && applies.land(st.type), (f.nf || f.nl) && applies.floor(st.type)].filter(Boolean).length;

    const syncUrl = (f) => {
      const p = new URLSearchParams();
      if (st.type) p.set('type', st.type);
      if (f.district) p.set('district', f.district);
      if (f.rooms.length) p.set('rooms', f.rooms.join(','));
      if (f.pf) p.set('price_from', f.pf); if (f.pt) p.set('price_to', f.pt);
      if (f.af) p.set('area_from', f.af); if (f.at) p.set('area_to', f.at);
      if (f.lf) p.set('land_from', f.lf); if (f.lt) p.set('land_to', f.lt);
      if (f.nf) p.set('not_first', 1); if (f.nl) p.set('not_last', 1);
      if (st.sort !== 'new') p.set('sort', st.sort);
      if (st.view !== 'grid') p.set('view', st.view);
      if (st.page > 1 && st.view !== 'map') p.set('page', st.page);
      history.replaceState(null, '', `${location.pathname}${p.toString() ? `?${p}` : ''}${location.hash}`);
    };

    const typesBox = $('[data-cat-types]');
    const renderTypes = (f) => {
      typesBox.innerHTML = TABS.map(([v, t]) => {
        const n = items.filter((x) => typeOk(x, v) && match(x, f, true)).length;
        return `<button type="button" class="cat-type" data-type="${v}" aria-pressed="${st.type === v}">${t}<span class="cat-type-n">${n}</span></button>`;
      }).join('');
    };
    typesBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-type]'); if (!b) return;
      st.type = b.dataset.type; st.page = 1; render();
      $(`[data-type="${st.type}"]`, typesBox)?.focus();
    });

    const pager = $('[data-cat-pager]');
    const renderPager = (pages) => {
      if (pages < 2 || st.view === 'map') { pager.innerHTML = ''; return; }
      const btn = (p, label, cur, dis, aria) => `<button type="button" class="cat-page${cur ? ' is-current' : ''}" data-page="${p}" ${cur ? 'aria-current="page"' : ''} ${dis ? 'disabled' : ''} aria-label="${aria || `Страница ${p}`}">${label}</button>`;
      let h = btn(st.page - 1, ICON.prev, false, st.page === 1, 'Предыдущая страница');
      // Много страниц: первая, последняя и соседние с текущей
      let last = 0;
      for (let p = 1; p <= pages; p += 1) {
        if (p !== 1 && p !== pages && Math.abs(p - st.page) > 1) continue;
        if (p - last > 1) h += '<span class="cat-page-gap" aria-hidden="true">…</span>';
        h += btn(p, p, p === st.page); last = p;
      }
      h += btn(st.page + 1, ICON.next, false, st.page === pages, 'Следующая страница');
      pager.innerHTML = h;
    };
    pager.addEventListener('click', (e) => {
      const b = e.target.closest('[data-page]'); if (!b || b.disabled) return;
      st.page = Number(b.dataset.page); render();
      $('.cat-results').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
      $('[data-cat-list] .obj-link')?.focus({ preventScroll: true });
    });

    // Карта всех найденных объектов и ЖК (ТЗ, п. 4.1)
    const mapBox = $('[data-cat-map]');
    let catMap = null;
    const pointOf = (x, f) => {
      if (x.kind === 'zhk') {
        const a = zhkApts(x.c, f);
        return { center: x.geo, title: x.c.name, address: `Йошкар-Ола, ${x.c.address}`,
          html: `<div class="map-card"><p class="map-card-price">от ${rub(Math.min(...a.map((y) => y.price)))}</p><p class="map-card-title">${esc(x.c.name)}</p><p class="map-card-meta">Жилой комплекс · ${a.length} ${plural(a.length, ['квартира', 'квартиры', 'квартир'])} в продаже</p>${DETAIL.zhk ? `<a class="map-card-link" href="complex.html?id=${x.c.id}">Открыть ЖК</a>` : `<a class="map-card-link" href="#consultation" data-intent="Покупка" data-intent-title="Узнать о квартирах в ЖК" data-intent-object="${esc(x.c.name)}">Узнать о квартирах</a>`}</div>` };
      }
      const o = x.o;
      return { center: o.geo, title: titleOf(o), address: addressOf(o),
        html: `<div class="map-card"><p class="map-card-price">${rub(o.price)}</p><p class="map-card-title">${esc(titleOf(o))}</p><p class="map-card-meta">${paramsOf(o).map(esc).join(' · ')}</p><p class="map-card-addr">${esc(addressOf(o))}</p>${DETAIL[o.type] ? `<a class="map-card-link" href="${objUrl(o)}">Открыть объект</a>` : `<a class="map-card-link" href="#consultation" data-intent="Покупка" data-intent-title="Узнать подробнее об объекте" data-intent-object="${esc(objRef(o))}">Узнать подробнее</a>`}</div>` };
    };
    const renderMap = (list, f) => {
      const pts = list.filter((x) => x.geo).map((x) => pointOf(x, f));
      const noGeo = list.length - pts.length;
      $('[data-cat-map-note]').textContent = `${pts.length ? `На карте ${pts.length} ${plural(pts.length, ['точка', 'точки', 'точек'])}.` : ''}${noGeo ? ` У ${noGeo} ${plural(noGeo, ['объекта', 'объектов', 'объектов'])} координаты не указаны.` : ''}`;
      if (!catMap) catMap = mountMap($('[data-map]', mapBox), { points: pts, address: 'Йошкар-Ола', zoom: 12, cluster: true });
      else catMap.setPoints(pts);
    };

    // Подсказки под заголовком выдачи для отдельных вкладок (data-cat-extra="house land")
    const extras = $$('[data-cat-extra]');
    const emptyTitle = $('[data-cat-empty-title]'); const emptyText = $('[data-cat-empty-text]');
    const errP = $('#f-price-err');
    function render() {
      const f = read();
      const bad = f.pf && f.pt && f.pf > f.pt;
      errP.hidden = !bad; errP.textContent = bad ? 'Цена «от» больше цены «до» — поменяйте значения местами.' : '';
      form.elements.price_to.setAttribute('aria-invalid', String(!!bad));
      Object.entries(applies).forEach(([k, fn]) => { const g = $(`[data-flt="${k}"]`, form); if (g) g.hidden = !fn(st.type); });

      const list = items.filter((x) => match(x, f)).sort(sorter(f));
      const pages = Math.max(1, Math.ceil(list.length / PER));
      st.page = Math.min(st.page, pages);
      const slice = list.slice((st.page - 1) * PER, st.page * PER);

      const isMap = st.view === 'map';
      root.hidden = isMap;
      mapBox.hidden = !isMap;
      root.classList.toggle('is-list', st.view === 'list');
      if (!isMap) {
        root.innerHTML = slice.map((x) => `<li>${x.kind === 'zhk' ? complexCardHTML(x.c, zhkApts(x.c, f), { excerpt: true }) : cardHTML(x.o, { excerpt: true })}</li>`).join('');
        window.PL?.initObjGallery(root);
      } else renderMap(list, f);

      const word = plural(list.length, ['предложение', 'предложения', 'предложений']);
      $('[data-cat-count]').textContent = list.length ? `${list.length} ${word}` : 'Нет предложений';
      $('[data-cat-live]').textContent = `Найдено ${list.length} ${word}`;
      $('.cat-apply').textContent = list.length ? `Показать ${list.length} ${word}` : 'Нет предложений';
      $('[data-cat-empty]').hidden = list.length > 0;
      emptyTitle.textContent = 'По этим условиям ничего нет';
      emptyText.textContent = 'Попробуйте расширить диапазон цены или убрать часть фильтров. Мы можем подобрать объект под ваш запрос — в том числе из тех, что ещё не опубликованы.';
      extras.forEach((el) => { el.hidden = !el.dataset.catExtra.split(' ').includes(st.type || 'all'); });

      renderPager(pages);
      renderTypes(f);
      const n = activeCount(f);
      const badge = $('[data-cat-active]'); badge.hidden = !n; badge.textContent = n;
      $$('[data-cat-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.catView === st.view)));
      $('#cat-title').textContent = HEAD[st.type];
      $('[data-cat-crumb]').textContent = HEAD[st.type];
      document.title = `${TITLE[st.type]} | «Полезные люди»`;
      setNav('objects.html');
      syncUrl(f);
    }

    let t;
    form.addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { st.page = 1; render(); }, e.target.matches('[data-money],[data-num]') ? 350 : 0); });
    form.addEventListener('change', () => { st.page = 1; render(); });
    $$('[data-cat-reset]').forEach((b) => b.addEventListener('click', () => {
      form.reset(); dSel.value = ''; st.page = 1; if (b.closest('[data-cat-empty]')) st.type = '';
      render();
    }));
    $('[data-cat-sort]').addEventListener('change', (e) => { st.sort = e.target.value; st.page = 1; render(); });
    $$('[data-cat-view]').forEach((b) => b.addEventListener('click', () => { st.view = b.dataset.catView; render(); }));
    // Ссылки внутри страницы на другие вкладки (меню при открытом каталоге, блоки ИЖС/бани)
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="objects.html?type="], a[href="objects.html"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      const u = new URL(a.href);
      if (u.pathname !== location.pathname) return;
      e.preventDefault();
      // переход из меню — как открытие раздела заново: фильтры сбрасываются
      form.reset(); dSel.value = '';
      st.type = u.searchParams.get('type') || ''; st.page = 1;
      const menuBtn = $('[data-menu-toggle]'); if (menuBtn?.getAttribute('aria-expanded') === 'true') menuBtn.click();
      render();
      if (u.hash) $(u.hash)?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
      else window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
    });

    // Фильтры на телефоне и планшете — выезжающая панель
    const mq = window.matchMedia('(min-width: 1024px)');
    const inertTargets = ['header', 'footer', '.cat-head', '.cat-results', '#consultation', '[data-fab]', '.topbar', '[data-cat-extra]'];
    const setPanel = (open) => {
      panel.classList.toggle('is-open', open);
      openBtn.setAttribute('aria-expanded', String(open));
      if (!mq.matches) {
        panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
        document.documentElement.style.overflow = open ? 'hidden' : '';
        inertTargets.forEach((s) => $$(s).forEach((el) => el.toggleAttribute('inert', open)));
      }
      if (open) $('select, input', panel)?.focus(); else openBtn.focus({ preventScroll: true });
    };
    openBtn.addEventListener('click', () => setPanel(true));
    $$('[data-cat-close]', panel).forEach((b) => b.addEventListener('click', () => setPanel(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('is-open')) setPanel(false); });
    mq.addEventListener('change', (e) => {
      if (e.matches) {
        panel.classList.remove('is-open'); panel.removeAttribute('role'); panel.removeAttribute('aria-modal');
        document.documentElement.style.overflow = '';
        inertTargets.forEach((s) => $$(s).forEach((el) => el.removeAttribute('inert')));
      }
    });

    render();
    if (location.hash) requestAnimationFrame(() => $(location.hash)?.scrollIntoView());
  }

  /* =================================================================
     2. Карточка объекта (структура — макет ТЗ, стр. 7)
     ================================================================= */
  function initObject() {
    const root = $('[data-obj-root]');
    if (!root) return;
    const id = new URLSearchParams(location.search).get('id') || D.objects[0].id;
    const o = D.objects.find((x) => x.id === id);
    if (!o) { root.hidden = true; $('[data-obj-missing]').hidden = false; document.title = 'Объект снят с публикации | «Полезные люди»'; return; }
    // Страница этого типа пока скрыта (см. DETAIL) — ведём в каталог на нужную вкладку
    if (!DETAIL[o.type]) { location.replace(`objects.html?type=${o.type}`); return; }

    const title = fullTitle(o);
    const isHouse = o.type === 'house' || o.type === 'land' || o.type === 'banya';
    const cx = o.complex && D.complexes.find((c) => c.id === o.complex);
    setMeta(`${title} — ${rub(o.price)}`, `${title}: ${addressOf(o)}. Цена ${rub(o.price)}. Фото, характеристики и контакты специалиста агентства «Полезные люди».`);
    setSource(`Объект ${o.id}`);
    setNav('objects.html');

    const ol = $('[data-obj-crumbs]');
    if (isHouse) crumbsTail(ol, [[TYPE[o.type].many, `objects.html?type=${o.type}`], [title]]);
    else crumbsTail(ol, [[TYPE[o.type].many, `objects.html?type=${o.type}`], [title]]);

    // Галерея
    $('[data-obj-gallery]').innerHTML = galleryHTML(o.images, `Фото: ${title}`, TYPE[o.type].one);
    bindGallery(root, o.images);

    // Сводка справа: название, адрес, цена, кнопки, агент
    const ag = agentOf(o);
    const per = o.type === 'land' ? `${rub(Math.round(o.price / o.land))} за сотку` : o.area ? `${rub(Math.round(o.price / o.area))} за м²` : '';
    const ref = `${title} (${o.id})`;
    $('[data-obj-title]').textContent = title;
    $('[data-obj-address]').innerHTML = `${ICON.pin}<span>${esc(addressOf(o))}</span>${o.geo ? '<a class="od-maplink" href="#od-map">Показать на карте</a>' : ''}`;
    if (cx) $('[data-obj-address]').insertAdjacentHTML('afterend', `<p class="od-cx">Квартира в жилом комплексе ${DETAIL.zhk ? `<a class="od-cx-link" href="complex.html?id=${cx.id}">${esc(cx.name)}</a>` : `«${esc(cx.name)}»`}</p>`);
    $('[data-obj-price]').innerHTML = `<p class="od-price price">${rub(o.price)}</p>${per ? `<p class="od-per">${per}</p>` : ''}`;
    $('[data-obj-actions]').innerHTML = `
      <a href="#consultation" class="btn btn-primary" data-intent="Консультация" data-intent-title="${ag ? `Написать: ${esc(ag.name)}` : 'Вопрос по объекту'}" data-intent-object="${esc(ref)}">${ag ? 'Связаться с агентом' : 'Связаться с офисом'}</a>
      <a href="#consultation" class="btn btn-dark" data-intent="Покупка" data-intent-title="Записаться на просмотр" data-intent-object="${esc(ref)}">Записаться на просмотр</a>`;
    if (isFlat(o) || o.type === 'room') {
      $('[data-obj-mortgage]').innerHTML = `<a href="#consultation" class="od-mortgage" data-intent="Консультация" data-intent-title="Рассчитаем ипотеку" data-intent-object="${esc(ref)}"><span>${ICON.building}</span><span class="min-w-0"><b>Возможна ипотека</b><span>Подберём условия кредитования под этот объект</span></span>${ICON.arrow}</a>`;
    } else $('[data-obj-mortgage]').remove();
    // Карточка агента кликабельна и ведёт на его страницу (ТЗ, п. 5); у домов и участков — контакт офиса (п. 10)
    $('[data-obj-agent]').innerHTML = ag
      ? `<div class="od-agent">
          <img class="od-agent-photo" src="${ag.photo}" alt="" width="64" height="64" loading="lazy" decoding="async">
          <div class="min-w-0"><p class="od-agent-name"><a href="${ag.url}" class="od-agent-link">${esc(ag.name)}</a></p><p class="od-agent-role">${esc(ag.role)}</p></div>
        </div>
        <a class="od-phone" href="tel:${ag.tel}">${ICON.phone}${esc(ag.phone)}</a>
        <a class="od-agent-more" href="${ag.url}">Страница специалиста${ICON.arrow}</a>`
      : officeCardHTML(isHouse ? 'Дома, участки и бани ведёт офис' : 'Объект ведёт офис');
    $('[data-obj-num]').textContent = `Номер объекта: ${o.id}`;

    // Основные характеристики и «О доме» — две группы, как в макете; пустые поля не выводятся
    const main = specList([
      isFlat(o) && ['rooms', 'Комнат', o.rooms === 0 ? 'Студия' : o.rooms],
      o.type === 'room' && o.roomsTotal && ['rooms', 'Комнат в квартире', o.roomsTotal],
      o.area && ['area', o.type === 'house' ? 'Площадь дома' : o.type === 'banya' ? 'Площадь бани' : 'Общая площадь', m2(o.area)],
      o.living && ['area', 'Жилая площадь', m2(o.living)],
      o.kitchen && ['area', 'Площадь кухни', m2(o.kitchen)],
      o.land && ['land', 'Участок', sot(o.land)],
      o.landUse && ['land', 'Назначение земли', o.landUse],
      o.floor && ['floor', 'Этаж', `${o.floor} из ${o.floors}`],
      o.type === 'house' && o.floors && ['floor', 'Этажей', o.floors],
      o.renovation && ['brush', 'Тип ремонта', o.renovation],
      o.ceiling && ['wall', 'Высота потолков', `${String(o.ceiling).replace('.', ',')} м`],
      o.balcony && ['balcony', 'Балкон', o.balcony],
      o.bathroom && ['bath', 'Санузел', o.bathroom],
      o.view && ['eye', 'Вид из окон', o.view],
    ]);
    const house = specList([
      o.building && ['building', 'Тип дома', o.building],
      o.material && ['wall', 'Материал стен', o.material],
      (isFlat(o) || o.type === 'room') && o.floors && ['floor', 'Этажей в доме', o.floors],
      o.lift && ['lift', 'Лифт', o.lift],
      o.parking && ['parking', 'Парковка', o.parking],
      o.connection && ['wifi', 'Связь', o.connection],
      o.heating && ['fire', 'Отопление', o.heating],
      o.utilities?.length && ['plug', 'Коммуникации', o.utilities.join(', ')],
      o.year && ['calendar', 'Год постройки', o.year],
    ]);
    $('[data-obj-main]').innerHTML = main;
    if (house) { $('[data-obj-house]').innerHTML = house; $('[data-obj-house-title]').textContent = o.type === 'banya' ? 'О бане и участке' : isHouse ? 'О доме и участке' : 'О доме'; } else $('[data-obj-house-sec]').remove();

    // Расположение: город, регион, район, адрес + карта
    $('[data-obj-loc]').innerHTML = specList([
      ['pin', /^(д|с|п|пос|пгт|СНТ|СТ|территория)\.?\s/i.test(cityOf(o)) ? 'Населённый пункт' : 'Город', cityOf(o)],
      o.region && ['pin', 'Регион', o.region],
      o.district && ['pin', 'Район', o.district],
      ['pin', 'Адрес', o.address],
    ]);
    const mapBox = $('[data-obj-map-sec] [data-map]');
    if (o.geo) mountMap(mapBox, { points: [{ center: o.geo, title, address: addressOf(o) }], address: addressOf(o) });
    else { mapBox.innerHTML = '<div class="od-map-ph"><p>Координаты объекта не указаны</p></div>'; $('.od-maplink')?.remove(); }
    $('[data-obj-map-note]').textContent = '';

    // Описание со сворачиванием длинного текста
    if (o.text) {
      const box = $('[data-obj-desc]');
      box.innerHTML = textHTML(o.text) + featHTML(o.features, o.nearby).replace('<div>', '<div class="od-desc-feat">');
      const btn = $('[data-obj-desc-more]');
      requestAnimationFrame(() => {
        if (box.scrollHeight > 320) {
          box.classList.add('is-clamped');
          btn.hidden = false;
          btn.addEventListener('click', () => { const open = box.classList.toggle('is-clamped'); btn.setAttribute('aria-expanded', String(!open)); btn.firstChild.textContent = open ? 'Показать полностью' : 'Свернуть'; });
        } else btn.remove();
      });
    } else $('[data-obj-desc-sec]').remove();

    // Похожие: тот же вид недвижимости, ближе по цене
    const group = (x) => (isFlat(x) ? 'flat' : x.type);
    const sim = D.objects.filter((x) => x.id !== o.id && group(x) === group(o)).sort((a, b) => Math.abs(a.price - o.price) - Math.abs(b.price - o.price)).slice(0, 8);
    if (sim.length) {
      const strip = $('[data-obj-similar]');
      strip.innerHTML = sim.map((x) => cardHTML(x)).join('');
      window.PL?.initObjGallery(strip);
      $('[data-obj-similar-link]').href = `objects.html?type=${o.type}`;
    } else $('[data-obj-similar-sec]').remove();
  }

  /* =================================================================
     3. Новостройки — список ЖК
     ================================================================= */
  // Планировки ЖК в продаже (отдельные квартиры и их статусы заказчик не ведёт — вопрос 8)
  const onSale = (c) => c.plans;
  const roomKey = (r) => (r >= 3 ? 3 : r);
  const roomGroupName = (r) => (r === 0 ? 'Студии' : r >= 3 ? '3 комнаты и больше' : `${r} ${plural(r, ['комната', 'комнаты', 'комнат'])}`);
  const min = (arr) => Math.min(...arr); const max = (arr) => Math.max(...arr);

  // «Новостройки» (newbuildings.html): ЖК из админки + квартиры в новых домах от частных продавцов из CRM (type 'new').
  // Один фильтр (район, комнаты, цена до) работает для обоих списков.
  function initNewbuildings() {
    const list = $('[data-nb-list]');
    if (!list) return;
    const form = $('[data-nb-form]');
    const dSel = $('[data-nb-district]');
    const priv = $('[data-nb-private]');
    const privates = D.objects.filter((o) => o.type === 'new');
    [...new Set([...D.complexes.map((c) => c.district), ...privates.map((o) => o.district)])]
      .sort((a, b) => a.localeCompare(b, 'ru')).forEach((d) => dSel.add(new Option(d, d)));
    bindNumbers(form);
    const q = new URLSearchParams(location.search);
    if (q.get('district')) dSel.value = q.get('district');
    if (q.get('rooms') !== null && q.get('rooms') !== '') form.elements.rooms.value = String(Math.min(3, digits(q.get('rooms'))));
    if (digits(q.get('price_to'))) form.elements.price_to.value = num(digits(q.get('price_to')));

    const card = (c, f) => {
      const apts = onSale(c);
      const groups = [0, 1, 2, 3].map((r) => {
        const g = apts.filter((a) => roomKey(a.rooms) === r);
        if (!g.length) return null;
        const hit = (f.rooms === '' || roomKey(Number(f.rooms)) === r);
        return `<tr${hit ? '' : ' class="is-dim"'}><th scope="row">${roomGroupName(r)}</th><td>от ${m2(min(g.map((a) => a.area)))}</td><td class="nb-from">от ${rub(min(g.map((a) => a.price)))}</td></tr>`;
      }).filter(Boolean).join('');
      const [a, b, d] = c.images;
      const meta = [c.developer && `Застройщик: ${esc(c.developer)}`, c.deadline && `Срок сдачи: ${esc(c.deadline)}`, c.houses.length > 1 ? `${c.houses.length} ${plural(c.houses.length, ['дом', 'дома', 'домов'])}` : '',
        [...new Set(c.houses.map((h) => h.deadline).filter(Boolean))].join(', ')].filter(Boolean).join(', ');
      return `<li><a class="nb-card" ${DETAIL.zhk ? `href="complex.html?id=${encodeURIComponent(c.id)}"` : leadAttrs('Покупка', 'Узнать о квартирах в ЖК', c.name)}>
        <div class="nb-card-media">
          <img class="nb-card-main" src="${a.s}" srcset="${a.s} 640w, ${a.l} 1280w" sizes="(min-width:1024px) 520px, 100vw" alt="${esc(a.alt)}" width="1280" height="853" loading="lazy" decoding="async">
          ${b ? `<img class="nb-card-side" src="${b.s}" alt="" width="640" height="427" loading="lazy" decoding="async">` : ''}
          ${d ? `<img class="nb-card-side" src="${d.s}" alt="" width="640" height="427" loading="lazy" decoding="async">` : ''}
        </div>
        <div class="nb-card-body">
          <h3 class="nb-card-title">${esc(c.name)}</h3>
          <p class="nb-card-addr">${ICON.pin}<span>Йошкар-Ола, ${esc(c.address)}</span></p>
          ${meta ? `<p class="nb-card-meta">${meta}</p>` : ''}
          ${groups ? `<table class="nb-table"><caption class="sr-only">Цены по количеству комнат</caption><tbody>${groups}</tbody></table>` : '<p class="nb-card-meta">Свободных квартир сейчас нет — узнайте о старте продаж в офисе.</p>'}
          <p class="nb-card-go" aria-hidden="true">${DETAIL.zhk ? 'Дома и планировки' : 'Узнать о квартирах'}${ICON.arrow}</p>
        </div>
      </a></li>`;
    };
    const render = () => {
      const f = { district: dSel.value, rooms: form.elements.rooms.value, pt: digits(form.elements.price_to.value) };
      const roomHit = (r) => f.rooms === '' || roomKey(r) === roomKey(Number(f.rooms));
      const res = D.complexes.filter((c) => (!f.district || c.district === f.district)
        && onSale(c).some((a) => roomHit(a.rooms) && (!f.pt || a.price <= f.pt)));
      list.innerHTML = res.map((c) => card(c, f)).join('');
      $('[data-nb-empty]').hidden = res.length > 0;
      const pr = privates.filter((o) => (!f.district || o.district === f.district) && roomHit(o.rooms) && (!f.pt || o.price <= f.pt))
        .sort((x, y) => y.created.localeCompare(x.created));
      priv.innerHTML = pr.map((o) => `<li>${cardHTML(o, { badge: 'От частного продавца' })}</li>`).join('');
      window.PL?.initObjGallery(priv);
      priv.hidden = !pr.length;
      $('[data-nb-private-empty]').hidden = pr.length > 0;
      $('[data-nb-count]').textContent = `${res.length} ${plural(res.length, ['жилой комплекс', 'жилых комплекса', 'жилых комплексов'])}, ${pr.length} ${plural(pr.length, ['квартира', 'квартиры', 'квартир'])} от частных продавцов`;
    };
    let t;
    form.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 250); });
    form.addEventListener('change', render);
    form.addEventListener('reset', () => setTimeout(render));
    $$('[data-nb-reset]').forEach((b) => b.addEventListener('click', () => form.reset()));
    render();
  }

  /* =================================================================
     4. Страница ЖК (ответы заказчика на вопросы 5–9, 2026-12-11): фото и сводка, акции и скидки,
        условия покупки, дома и планировки (окно планировки), о комплексе, карта с инфраструктурой рядом
     ================================================================= */
  // Условия покупки ЖК (заказчик, вопрос 5). Ссылки — на разделы страницы «Услуги» (services.html).
  const CI = (d) => `<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const CONDITIONS = [
    ['base', 'Базовая ипотека', 'ipoteka-base', CI('<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>')],
    ['family', 'Семейная ипотека', 'ipoteka-family', CI('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>')],
    ['it', 'IT-ипотека', 'ipoteka-it', CI('<rect width="18" height="12" x="3" y="4" rx="2"/><path d="M2 20h20"/>')],
    ['military', 'Военная ипотека', 'ipoteka-military', CI('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>')],
    ['tranche', 'Траншевая ипотека', 'ipoteka-tranche', CI('<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>')],
    ['installment', 'Рассрочка', 'installment', CI('<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>')],
    ['tradein', 'Трейд-ин', 'trade-in', CI('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>')],
  ];
  const condCardsHTML = (cond = {}, yes = 'Есть в этом комплексе', no = 'Нет в этом комплексе') => CONDITIONS.map(([k, name, anchor, icon]) => (cond[k]
    ? `<li><a class="cond-card is-on" href="services.html#${anchor}"><span class="cond-ic">${icon}</span><span class="cond-text"><b>${name}</b><span>${yes}</span></span>${ICON.arrow}</a></li>`
    : `<li><div class="cond-card is-off"><span class="cond-ic">${icon}</span><span class="cond-text"><b><s>${name}</s></b><span>${no}</span></span></div></li>`)).join('');
  // Категории инфраструктуры: [название, метка Яндекс Карт, иконка, подпись кнопки фильтра над картой]
  const POI = {
    school: ['Школа', 'islands#darkGreenEducationIcon', CI('<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>'), 'Школы'],
    kids: ['Детский сад', 'islands#darkGreenFamilyIcon', CI('<path d="M9 12h.01M15 12h.01M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/>'), 'Детские сады'],
    bus: ['Остановка', 'islands#darkGreenMassTransitIcon', CI('<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>'), 'Остановки'],
    shop: ['Магазин', 'islands#darkGreenShoppingIcon', CI('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'), 'Магазины'],
    park: ['Парк', 'islands#darkGreenParkIcon', CI('<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>'), 'Парки'],
    med: ['Поликлиника', 'islands#darkGreenMedicalIcon', CI('<path d="M11 2v2M5 2v2M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>'), 'Поликлиники'],
  };
  // «Без отделки» — как есть, остальное: «Отделка: чистовая».
  const finishText = (f) => /^без/i.test(f) ? f : `Отделка: ${f.toLowerCase()}`;
  const roomsName = (r) => (r === 0 ? 'Студия' : `${r}-комнатная`);
  const roomsTab = (r) => (r === 0 ? 'Студии' : r >= 3 ? '3 и больше' : `${r}-комнатные`);

  function initComplex() {
    const root = $('[data-cx-root]');
    if (!root) return;
    const id = new URLSearchParams(location.search).get('id') || D.complexes[0].id;
    const c = D.complexes.find((x) => x.id === id);
    if (!c) { root.hidden = true; $('[data-cx-missing]').hidden = false; document.title = 'Жилой комплекс не найден | «Полезные люди»'; return; }
    const city = c.city || 'Йошкар-Ола';
    const planImg = (p) => `assets/img/catalog/${p}.svg`;
    const plans = c.plans;
    setMeta(`${c.name} — новостройка, ${c.district}`, `${c.name}, ${city}, ${c.address}: дома, планировки и цены, условия покупки, акции и инфраструктура рядом.`);
    setSource(`ЖК ${c.name}`);
    setNav('newbuildings.html');
    crumbsTail($('[data-cx-crumbs]'), [[c.name]]);

    // Фото и сводка
    $('[data-cx-gallery]').innerHTML = galleryHTML(c.images, `Фото: ${c.name}`, '', { captions: true });
    bindGallery(root, c.images);
    $('[data-cx-title]').textContent = c.name;
    $('[data-cx-address]').innerHTML = `${ICON.pin}<span>${esc(city)}, ${esc(c.address)}</span>${c.geo ? '<a class="od-maplink" href="#od-map">Показать на карте</a>' : ''}`;
    if (c.developer) $('[data-cx-dev]').textContent = `Застройщик: ${c.developer}`; else $('[data-cx-dev]').remove();
    $('[data-cx-price]').innerHTML = plans.length
      ? `<p class="od-price price">от ${rub(min(plans.map((p) => p.price)))}</p><p class="od-per">Планировки от ${String(min(plans.map((p) => p.area))).replace('.', ',')} до ${m2(max(plans.map((p) => p.area)))}</p>`
      : '<p class="od-price">Цены уточняются</p><p class="od-per">Оставьте заявку — сообщим о старте продаж</p>';
    const uniq = (arr) => [...new Set(arr.filter(Boolean))];
    const floors = uniq(c.houses.map((h) => h.floors)).sort((x, y) => x - y);
    const facts = [
      ['building', 'Домов в комплексе', c.houses.length],
      ['calendar', 'Срок сдачи', uniq(c.houses.map((h) => h.deadline)).join(', ')],
      ['check', 'Класс жилья', uniq(c.houses.map((h) => h.cls)).join(', ')],
      floors.length && ['floor', 'Этажность', floors.length > 1 ? `${floors[0]}–${floors[floors.length - 1]} этажей` : `${floors[0]} ${plural(floors[0], ['этаж', 'этажа', 'этажей'])}`],
    ].filter((x) => x && x[2] !== '' && x[2] !== undefined);
    $('[data-cx-facts]').innerHTML = facts.map(([ic, k, v]) => `<li><span class="od-spec-ic">${ICON[ic]}</span><span><span class="od-spec-k">${esc(k)}</span><b>${esc(v)}</b></span></li>`).join('');
    $('[data-cx-actions]').innerHTML = `<a href="#cx-houses" class="btn btn-primary">Выбрать планировку</a><a href="#consultation" class="btn btn-outline" data-intent="Консультация" data-intent-title="Консультация по жилому комплексу" data-intent-object="${esc(c.name)}">Получить консультацию</a>`;
    $('[data-cx-contact]').innerHTML = `${officeCardHTML('Новостройки ведёт офис агентства')}<button type="button" class="link cx-callback" aria-haspopup="dialog" aria-controls="callback" data-open-callback>Перезвоните мне в удобное время</button>`;

    // Акции и скидки
    if (c.promo) $('[data-cx-promo]').innerHTML = textHTML(c.promo); else $('[data-cx-promo-sec]').remove();
    // Условия покупки
    $('[data-cx-cond]').innerHTML = condCardsHTML(c.conditions);

    // Дома и планировки: дом выбирается кнопкой (если дом один — кнопок нет), ниже — плитки планировок с фильтром по комнатам
    const tabsBox = $('[data-cx-house-tabs]'); const houseBox = $('[data-cx-house]');
    const roomsBox = $('[data-cx-rooms]'); const grid = $('[data-cx-plans]');
    const st = { house: c.houses[0]?.id, rooms: 'all' };
    const house = () => c.houses.find((h) => h.id === st.house);
    const rk = (r) => String(Math.min(r, 3));
    const renderHouse = () => {
      const h = house();
      if (c.houses.length > 1) {
        tabsBox.innerHTML = c.houses.map((x) => `<button type="button" class="cat-type" data-house="${x.id}" aria-pressed="${x.id === st.house}">${esc(x.name)}<span class="cat-type-n">${x.deadline ? esc(x.deadline) : ''}</span></button>`).join('');
      } else tabsBox.remove();
      const spec = [['Этажей', h.floors], ['Срок сдачи', h.deadline], ['Класс жилья', h.cls], ['Парковка', h.parking]].filter(([, v]) => v);
      houseBox.innerHTML = `<div class="cx-house-head"><h3 class="cx-house-name">${esc(h.name)}</h3>${h.text ? `<p class="cx-house-text">${esc(h.text)}</p>` : ''}</div>
        <dl class="cx-house-spec">${spec.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
      const groups = uniq(h.plans.map((p) => rk(p.rooms))).sort();
      if (!groups.includes(st.rooms)) st.rooms = 'all';
      roomsBox.innerHTML = groups.length > 1 ? [['all', 'Все'], ...groups.map((g) => [g, roomsTab(Number(g))])]
        .map(([v, t]) => `<button type="button" class="chip-btn" data-rooms="${v}" aria-pressed="${st.rooms === v}">${t}</button>`).join('') : '';
      const list = h.plans.filter((p) => st.rooms === 'all' || rk(p.rooms) === st.rooms);
      grid.innerHTML = list.map((p) => `<li><button type="button" class="plan-tile" data-plan="${p.id}" aria-haspopup="dialog">
          <span class="plan-tile-media"><img src="${planImg(p.plan)}" alt="" width="560" height="340" loading="lazy" decoding="async"></span>
          <span class="plan-tile-body">
            <span class="plan-tile-name">${roomsName(p.rooms)}, ${m2(p.area)}</span>
            <span class="plan-tile-finish">${esc(p.finish)}</span>
            <span class="plan-tile-price">от ${rub(p.price)}</span>
          </span>
        </button></li>`).join('');
      $('[data-cx-plans-empty]').hidden = list.length > 0;
    };
    tabsBox.addEventListener('click', (e) => { const b = e.target.closest('[data-house]'); if (!b) return; st.house = b.dataset.house; renderHouse(); $(`[data-house="${st.house}"]`, tabsBox)?.focus(); });
    roomsBox.addEventListener('click', (e) => { const b = e.target.closest('[data-rooms]'); if (!b) return; st.rooms = b.dataset.rooms; renderHouse(); $(`[data-rooms="${st.rooms}"]`, roomsBox)?.focus(); });
    if (c.houses.length) renderHouse(); else $('#cx-houses').remove();

    // Окно планировки
    const dlg = $('[data-apt-dialog]');
    grid.addEventListener('click', (e) => {
      const b = e.target.closest('[data-plan]'); if (!b) return;
      const h = house(); const p = h.plans.find((x) => x.id === b.dataset.plan);
      const title = `${p.rooms === 0 ? 'Квартира-студия' : `${p.rooms}-комнатная квартира`}, ${m2(p.area)}`;
      const ref = `${c.name}, ${h.name}: ${title.toLowerCase()}, ${finishText(p.finish).toLowerCase()}, от ${rub(p.price)}`;
      $('[data-apt-title]', dlg).textContent = title;
      $('[data-apt-sub]', dlg).textContent = `${c.name}, ${h.name}. ${finishText(p.finish)}${h.deadline ? `, сдача: ${h.deadline}` : ''}.`;
      $('[data-apt-plan]', dlg).innerHTML = `<img src="${planImg(p.plan)}" alt="Схема планировки: ${esc(title.toLowerCase())}" width="560" height="340">`;
      $('[data-apt-price]', dlg).textContent = `от ${rub(p.price)}`;
      $('[data-apt-per]', dlg).textContent = `от ${rub(Math.round(p.price / p.area))} за м²`;
      $('[data-apt-actions]', dlg).innerHTML = `<a href="#consultation" class="btn btn-primary" data-intent="Покупка" data-intent-title="Узнать о квартирах с этой планировкой" data-intent-object="${esc(ref)}">Узнать о свободных квартирах</a><a href="#consultation" class="btn btn-outline" data-intent="Ипотека" data-intent-title="Подобрать ипотеку" data-intent-object="${esc(ref)}">Подобрать ипотеку</a>`;
      $('[data-apt-note]', dlg).textContent = `Схема показывает расположение комнат. Точную планировку от застройщика пришлёт специалист офиса: ${D.office.phone}.`;
      window.PL.openDialog(dlg, b);
    });
    dlg.addEventListener('click', (e) => { if (e.target.closest('a[data-intent]')) dlg.close(); });

    // О комплексе и инфраструктура
    $('[data-cx-desc]').innerHTML = textHTML(c.text);
    $('[data-cx-feat]').innerHTML = featHTML(c.features, [], 'Особенности комплекса');

    // Квартиры этого ЖК от частных продавцов (CRM, поле complex). Идея заказчика из ответа 2 — «на подумать»
    const priv = D.objects.filter((o) => o.type === 'new' && o.complex === c.id);
    if (priv.length) {
      $('[data-cx-private]').innerHTML = priv.map((o) => `<li>${cardHTML(o, { badge: 'От частного продавца' })}</li>`).join('');
      window.PL?.initObjGallery($('[data-cx-private]'));
    } else $('[data-cx-private-sec]').remove();

    // Инфраструктура: кнопки категорий над списком (как на Этажах) — фильтруют список и метки на карте
    const poiBox = $('[data-cx-poi]'); const poiFilter = $('[data-cx-poi-filter]');
    const homePoint = c.geo && { center: c.geo, title: c.name, address: `${city}, ${c.address}` };
    const poiPoint = (p) => ({ center: p.geo, title: p.name, address: p.walk, preset: POI[p.type]?.[1] });
    const types = Object.keys(POI).filter((t) => c.poi.some((p) => p.type === t)); // постоянный порядок категорий
    let poiType = 'all'; let map = null;
    const renderPoi = () => {
      const list = c.poi.filter((p) => poiType === 'all' || p.type === poiType);
      poiBox.innerHTML = list.map((p) => `<li><span class="poi-ic">${POI[p.type]?.[2] || ICON.pin}</span><span><b>${esc(p.name)}</b><span>${esc(p.walk)}</span></span></li>`).join('');
      return list;
    };
    const visible = renderPoi();
    if (types.length > 1) {
      poiFilter.innerHTML = [['all', 'Всё рядом'], ...types.map((t) => [t, POI[t][3]])]
        .map(([v, t]) => `<button type="button" class="chip-btn" data-poi="${v}" aria-pressed="${v === poiType}">${t}</button>`).join('');
      poiFilter.addEventListener('click', (e) => {
        const b = e.target.closest('[data-poi]'); if (!b) return;
        poiType = b.dataset.poi;
        $$('[data-poi]', poiFilter).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        const list = renderPoi();
        map?.setPoints([homePoint, ...list.filter((p) => p.geo).map(poiPoint)]);
      });
    } else poiFilter.remove();
    const mapBox = $('[data-cx-map-sec] [data-map]');
    if (c.geo) {
      map = mountMap(mapBox, { points: [homePoint, ...visible.filter((p) => p.geo).map(poiPoint)], address: `${city}, ${c.address}`, zoom: 15 });
    } else mapBox.innerHTML = '<div class="od-map-ph"><p>Координаты не указаны</p></div>';
  }

  // «Строительство» (construction.html): проекты домов и бань из админки. Вкладки «Дома / Бани» (?type=banya).
  // Страница проекта — следующий этап (DETAIL.project), пока карточка открывает заявку по проекту.
  // Сроки строительства: «4 месяца», «от 4 месяцев» (дробные — «1,5 месяца»)
  const monthsText = (n) => `${String(n).replace('.', ',')} ${n % 1 ? 'месяца' : plural(n, ['месяц', 'месяца', 'месяцев'])}`;
  const monthsFrom = (n) => `от ${String(n).replace('.', ',')} ${n % 1 || (n % 10 === 1 && n % 100 !== 11) ? 'месяца' : 'месяцев'}`;
  const projectCardHTML = (p) => {
    const ref = `${p.name}, ${p.area} м², от ${rub(p.priceFrom)}`;
    const attrs = DETAIL.project ? `href="project.html?id=${encodeURIComponent(p.id)}"` : leadAttrs('Консультация', 'Узнать о проекте', ref);
    const im = p.images[0];
    const media = im
      ? `<div class="obj-media relative aspect-[4/3] overflow-hidden bg-line"><img src="${im.s}" srcset="${im.s} 640w, ${im.l} 1280w" sizes="(min-width:1280px) 300px, (min-width:768px) 45vw, 90vw" alt="${esc(im.alt)}" class="h-full w-full object-cover is-on" loading="lazy" decoding="async" width="640" height="427"></div>`
      : `<div class="obj-media obj-media--empty relative aspect-[4/3] overflow-hidden">${ICON.photo}<span>Фото проекта появится позже</span></div>`;
    const params = [m2(p.area), `${p.floors} ${plural(p.floors, ['этаж', 'этажа', 'этажей'])}`, p.material.toLowerCase(), p.garage ? 'с гаражом' : ''].filter(Boolean);
    return `<a ${attrs} class="obj-card cn-card obj-link group relative flex flex-col overflow-hidden rounded-tile bg-white">
      ${media}
      <div class="obj-body flex flex-1 flex-col p-4 pb-5">
        <p class="price text-[21px] font-bold tracking-[-0.01em]">от ${rub(p.priceFrom)}</p>
        <h3 class="mt-1 text-[15px] font-medium leading-snug">${esc(p.name)}</h3>
        <p class="mt-1 flex flex-wrap gap-x-3 text-[14px] text-muted">${params.map((x) => `<span>${esc(x)}</span>`).join('')}</p>
        <p class="cn-term">${ICON.check}Строительство ${monthsFrom(p.monthsFrom)}</p>
        ${DETAIL.project ? '' : `<p class="obj-zhk-go">${ICON.phone}Узнать о проекте</p>`}
      </div>
    </a>`;
  };

  /* =================================================================
     6. Страница проекта дома или бани (project.html; заказчик, «Строительство ИЖС» 11.12 и ответ 8 от 15.12.2026).
        Порядок: фото с планировкой и сводка → виды отделки → условия покупки → другие проекты.
        Видов отделки от одного до четырёх: показываем только те, что есть; один — без вкладок.
     ================================================================= */
  // name — вкладка, title — заголовок, acc — «цена за …», gen — «строится сразу с …»
  const FIN = {
    rough: { name: 'Черновая', title: 'Черновая отделка', acc: 'черновую отделку', gen: 'черновой отделкой' },
    prefinal: { name: 'Предчистовая', title: 'Предчистовая отделка', acc: 'предчистовую отделку', gen: 'предчистовой отделкой' },
    final: { name: 'Чистовая', title: 'Чистовая отделка', acc: 'чистовую отделку', gen: 'чистовой отделкой' },
    reno: { name: 'С ремонтом', title: 'Дом с ремонтом', acc: 'дом с ремонтом', gen: 'ремонтом' },
  };
  function initProject() {
    const root = $('[data-pr-root]');
    if (!root) return;
    const id = new URLSearchParams(location.search).get('id') || D.projects[0].id;
    const p = D.projects.find((x) => x.id === id);
    if (!p) { root.hidden = true; $('[data-pr-missing]').hidden = false; document.title = 'Проект не найден | «Полезные люди»'; return; }
    const banya = p.kind === 'banya';
    const fins = Object.keys(FIN).map((k) => p.finish.find((f) => f.type === k)).filter(Boolean); // всегда по порядку работ
    const cheapest = fins.find((f) => f.price === p.priceFrom);
    const ref = `${p.name}, ${m2(p.area)}`;
    setMeta(`${p.name}, ${m2(p.area)} — проект`, `${p.name}: ${m2(p.area)}, ${p.material.toLowerCase()}, строительство ${monthsFrom(p.monthsFrom)}, цена от ${rub(p.priceFrom)}. Виды отделки и условия покупки.`);
    setSource(`Проект «${p.name}»`);
    setNav('construction.html');
    crumbsTail($('[data-pr-crumbs]'), [[banya ? 'Бани' : 'Дома', `construction.html${banya ? '?type=banya' : ''}`], [p.name]]);

    // Фото: планировка — последний кадр галереи
    const images = [...p.images];
    if (p.plan) { const src = `assets/img/catalog/${p.plan[0]}.svg`; images.push({ s: src, l: src, alt: p.plan[1] }); }
    $('[data-pr-gallery]').innerHTML = galleryHTML(images, `Фото и планировка: ${p.name}`, '', { captions: true });
    bindGallery(root, images);
    $('[data-pr-title]').textContent = p.name;
    if (p.developer) $('[data-pr-dev]').textContent = `Подрядчик: ${p.developer}`; else $('[data-pr-dev]').remove();
    $('[data-pr-text]').textContent = p.text || '';
    $('[data-pr-price]').innerHTML = `<p class="od-price price">от ${rub(p.priceFrom)}</p><p class="od-per">Цена за ${FIN[cheapest.type].acc}, без стоимости земли</p>`;
    const facts = [
      ['area', banya ? 'Площадь бани' : 'Площадь дома', m2(p.area)],
      ['floor', 'Этажность', `${p.floors} ${plural(p.floors, ['этаж', 'этажа', 'этажей'])}`],
      ['wall', 'Материал стен', p.material],
      ['building', 'Фундамент', p.foundation],
      ['calendar', 'Срок строительства', monthsFrom(p.monthsFrom)],
      ['check', 'Гарантия на строительство', p.warranty],
      !banya && ['parking', 'Гараж', p.garage ? 'Есть' : 'Нет'],
    ].filter((x) => x && x[2]);
    $('[data-pr-facts]').innerHTML = facts.map(([ic, k, v]) => `<li><span class="od-spec-ic">${ICON[ic]}</span><span><span class="od-spec-k">${esc(k)}</span><b>${esc(v)}</b></span></li>`).join('');
    $('[data-pr-actions]').innerHTML = `<a href="#consultation" class="btn btn-primary" data-intent="Консультация" data-intent-title="Обсудим строительство" data-intent-object="${esc(ref)}">Обсудить проект</a><a href="#pr-finish" class="btn btn-outline">${fins.length > 1 ? 'Сравнить отделки' : 'Что входит в цену'}</a>`;
    $('[data-pr-contact]').innerHTML = `${officeCardHTML('Строительство ведёт офис агентства')}<button type="button" class="link cx-callback" aria-haspopup="dialog" aria-controls="callback" data-open-callback>Перезвоните мне в удобное время</button>`;

    // Виды отделки: у каждого своя цена и срок; в списке — что добавляется к предыдущему
    const tabs = $('[data-pr-fin-tabs]'); const panel = $('[data-pr-fin]');
    let cur = 0;
    const renderFin = () => {
      const f = fins[cur]; const prev = fins[cur - 1]; const n = FIN[f.type];
      panel.innerHTML = `<div class="fin-sum">
          <h3 class="fin-name">${n.title}</h3>
          <p class="fin-price price">от ${rub(f.price)}</p>
          ${f.months ? `<p class="fin-term">${ICON.calendar}Строительство: ${monthsText(f.months)}</p>` : ''}
          <a href="#consultation" class="btn btn-primary" data-intent="Консультация" data-intent-title="Рассчитаем стоимость строительства" data-intent-object="${esc(`${ref}, ${n.title.toLowerCase()}, от ${rub(f.price)}`)}">Рассчитать стоимость</a>
        </div>
        <div class="fin-works">
          <p class="fin-works-t">${prev ? `Всё, что входит в ${FIN[prev.type].acc}, и дополнительно:` : 'Что входит:'}</p>
          <ul class="od-list">${f.works.map((w) => `<li>${ICON.check}${esc(w)}</li>`).join('')}</ul>
        </div>
        ${f.image ? `<figure class="fin-img"><img src="${f.image.s}" srcset="${f.image.s} 640w, ${f.image.l} 1280w" sizes="(min-width:1024px) 360px, 100vw" alt="" width="640" height="427" loading="lazy" decoding="async"><figcaption>${esc(f.image.alt)}</figcaption></figure>` : ''}`;
      panel.classList.toggle('has-img', Boolean(f.image));
      $$('[data-fin]', tabs).forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.fin) === cur)));
    };
    if (fins.length > 1) {
      tabs.style.setProperty('--n', fins.length);
      tabs.innerHTML = fins.map((f, i) => `<button type="button" class="fin-tab" data-fin="${i}" aria-pressed="${i === 0}"><b>${FIN[f.type].name}</b><span>от ${rub(f.price)}</span></button>`).join('');
      tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-fin]'); if (b) { cur = Number(b.dataset.fin); renderFin(); } });
    } else {
      tabs.remove();
      $('[data-pr-fin-title]').textContent = 'Что входит в цену';
      $('[data-pr-fin-sub]').textContent = `Проект строится сразу с ${FIN[fins[0].type].gen}.`;
    }
    renderFin();

    $('[data-pr-cond]').innerHTML = condCardsHTML(p.conditions, 'Есть для этого проекта', 'Нет для этого проекта');
    const other = D.projects.filter((x) => x.kind === p.kind && x.id !== p.id).slice(0, 3);
    $('[data-pr-other-title]').textContent = banya ? 'Другие проекты бань' : 'Другие проекты домов';
    if (other.length) $('[data-pr-other]').innerHTML = other.map((x) => `<li>${projectCardHTML(x)}</li>`).join(''); else $('[data-pr-other-sec]').remove();
  }

  function initConstruction() {
    const list = $('[data-cn-list]');
    if (!list) return;
    const tabs = $('[data-cn-tabs]');
    const P = D.projects || [];
    const KIND = { house: { tab: 'Дома', one: 'Дом', title: 'Строительство домов', meta: 'Проекты домов под строительство в Йошкар-Оле и пригороде' },
      banya: { tab: 'Бани', one: 'Баня', title: 'Строительство бань', meta: 'Проекты бань под строительство в Йошкар-Оле и пригороде' } };
    let kind = new URLSearchParams(location.search).get('type') === 'banya' ? 'banya' : 'house';

    const render = (focus) => {
      tabs.innerHTML = Object.entries(KIND).map(([k, v]) => {
        const n = P.filter((p) => p.kind === k).length;
        return `<button type="button" class="cat-type" data-kind="${k}" aria-pressed="${k === kind}">${v.tab}<span class="cat-type-n">${n}</span></button>`;
      }).join('');
      const res = P.filter((p) => p.kind === kind);
      list.innerHTML = res.map((p) => `<li>${projectCardHTML(p)}</li>`).join('');
      $('[data-cn-count]').textContent = `${res.length} ${plural(res.length, ['проект', 'проекта', 'проектов'])}`;
      $('[data-cn-title]').textContent = KIND[kind].title;
      setMeta(KIND[kind].title, KIND[kind].meta);
      history.replaceState(null, '', `${location.pathname}${kind === 'banya' ? '?type=banya' : ''}${location.hash}`);
      if (focus) $(`[data-kind="${kind}"]`, tabs)?.focus();
    };
    tabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-kind]'); if (!b) return;
      kind = b.dataset.kind; render(true);
    });
    // Ссылки «construction.html?type=banya» внутри страницы (меню, подвал) переключают вкладку без перезагрузки
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="construction.html"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      kind = new URL(a.href).searchParams.get('type') === 'banya' ? 'banya' : 'house';
      const menuBtn = $('[data-menu-toggle]'); if (menuBtn?.getAttribute('aria-expanded') === 'true') menuBtn.click();
      render();
      window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
    });
    render();
  }

  function initHouses() {
    const list = $('[data-hs-list]');
    if (!list) return;
    const form = $('[data-hs-form]');
    const pool = D.objects.filter((o) => o.type === 'house' || o.type === 'land');
    const dSel = $('[data-hs-district]');
    [...new Set(pool.map((o) => o.address))].forEach((d) => dSel.add(new Option(d, d)));
    ['house', 'land'].forEach((k) => { const n = pool.filter((o) => o.type === k).length; const el = $(`[data-hs-count="${k}"]`); if (el) el.textContent = n ? `${n} в продаже` : 'пока нет в продаже'; });
    bindNumbers(form);
    const office = $('[data-hs-office]');
    if (office) office.innerHTML = `<a class="od-phone" href="tel:${D.office.tel}">${ICON.phone}${esc(D.office.phone)}</a>`;

    const render = () => {
      const kind = form.elements.kind.value;
      const f = { where: dSel.value, pt: digits(form.elements.price_to.value), af: digits(form.elements.area_from.value), lf: digits(form.elements.land_from.value) };
      $('[data-hs-area]').hidden = kind === 'land';
      const res = pool.filter((o) => (!kind || o.type === kind) && (!f.where || o.address === f.where) && (!f.pt || o.price <= f.pt)
        && (!f.af || kind === 'land' || (o.type === 'house' && o.area >= f.af)) && (!f.lf || (o.land || 0) >= f.lf))
        .sort((a, b) => a.price - b.price);
      list.innerHTML = res.map((o) => `<li>${cardHTML(o)}</li>`).join('');
      window.PL?.initObjGallery(list);
      $('[data-hs-empty]').hidden = res.length > 0;
      $('[data-hs-total]').textContent = `${res.length} ${plural(res.length, ['объект', 'объекта', 'объектов'])}`;
    };
    let t;
    form.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 250); });
    form.addEventListener('change', render);
    $('[data-hs-reset]').addEventListener('click', () => { form.reset(); render(); });
    $$('[data-hs-jump]').forEach((a) => a.addEventListener('click', () => {
      const r = $(`input[name="kind"][value="${a.dataset.hsJump}"]`, form); if (r) { r.checked = true; render(); }
    }));
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCatalog();
    initObject();
    initNewbuildings();
    initComplex();
    initHouses();
    initConstruction();
    initProject();
  });
})();
