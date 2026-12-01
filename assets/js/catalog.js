// Страницы каталога «Полезные люди»: objects, object, newbuildings, complex, houses.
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
  const plural = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return f[a > 10 && a < 20 ? 2 : b === 1 ? 0 : b >= 2 && b <= 4 ? 1 : 2]; };
  const digits = (v) => Number(String(v || '').replace(/\D/g, '')) || 0;

  const TYPE = {
    flat: { one: 'Квартира', many: 'Квартиры' }, new: { one: 'Новостройка', many: 'Новостройки' },
    room: { one: 'Комната', many: 'Комнаты' }, house: { one: 'Дом', many: 'Дома' }, land: { one: 'Участок', many: 'Участки' },
    banya: { one: 'Баня', many: 'Бани' },
  };
  const isFlat = (o) => o.type === 'flat' || o.type === 'new';
  const roomsLong = (r) => (r === 0 ? 'Квартира-студия' : `${r}-комнатная квартира`);

  function titleOf(o) {
    if (isFlat(o)) return o.type === 'new' && o.rooms ? `${roomsLong(o.rooms)} в новом доме` : roomsLong(o.rooms);
    if (o.type === 'room') return o.roomsTotal ? `Комната в ${o.roomsTotal}-комнатной квартире` : 'Комната';
    if (o.type === 'house') return o.land ? 'Дом с участком' : 'Дом';
    if (o.type === 'land') return `Участок ${o.land} сот.`;
    if (o.type === 'banya') return o.land ? 'Баня с участком' : 'Баня';
    return TYPE[o.type]?.one || 'Объект';
  }
  // Название страницы по ТЗ собирается из адреса и этажа
  const fullTitle = (o) => {
    const base = isFlat(o) ? roomsLong(o.rooms) : o.type === 'room' ? 'Комната' : o.type === 'house' ? 'Дом' : o.type === 'banya' ? 'Баня' : 'Участок';
    const where = (o.type === 'land' || o.type === 'house' || o.type === 'banya') && o.city && o.city !== 'Йошкар-Ола' && o.address === o.city ? o.city : o.address;
    return `${base}, ${where}${o.floor ? `, ${o.floor} этаж` : ''}`;
  };
  function paramsOf(o) {
    const p = [];
    if (isFlat(o)) { p.push(o.rooms === 0 ? 'студия' : `${o.rooms}-комн.`); if (o.area) p.push(m2(o.area)); if (o.floor) p.push(`${o.floor}/${o.floors} этаж`); }
    if (o.type === 'room') { p.push('комната'); if (o.area) p.push(m2(o.area)); if (o.floor) p.push(`${o.floor}/${o.floors} этаж`); }
    if (o.type === 'house') { if (o.area) p.push(m2(o.area)); if (o.land) p.push(`участок ${o.land} сот.`); if (o.floors) p.push(`${o.floors} ${plural(o.floors, ['этаж', 'этажа', 'этажей'])}`); }
    if (o.type === 'land') { p.push(`${o.land} сот.`); if (o.landUse) p.push(o.landUse); }
    if (o.type === 'banya') { if (o.area) p.push(m2(o.area)); if (o.land) p.push(`участок ${o.land} сот.`); if (o.material) p.push(o.material.toLowerCase()); }
    return p;
  }
  const cityOf = (o) => o.city || 'Йошкар-Ола';
  const addressOf = (o) => (o.city && o.city !== 'Йошкар-Ола' && o.address === o.city ? o.city : `${cityOf(o)}, ${o.address}`);
  /* ВРЕМЕННО (до уточнения у клиента): внутренние страницы домов, участков, бань и ЖК скрыты.
     Карточки этих типов открывают форму заявки «Узнать подробнее» вместо перехода; разметка страницы ЖК
     сохранена в complex.html внутри <template>, логика — в initComplex. Чтобы вернуть страницу — поставить true. */
  const DETAIL = { flat: true, room: true, new: true, house: false, land: false, banya: false, zhk: false };
  const objUrl = (o) => `object.html?id=${encodeURIComponent(o.id)}`;
  const objRef = (o) => `${fullTitle(o)}, ${rub(o.price)} (${o.id})`;
  // Ссылка-заголовок карточки: на страницу объекта или, если страница пока скрыта, — на форму заявки
  const cardLink = (o, text) => (DETAIL[o.type]
    ? `<a href="${objUrl(o)}" class="obj-link focus-visible:outline-none">${esc(text)}</a>`
    : `<a href="#consultation" class="obj-link focus-visible:outline-none" data-intent="Покупка" data-intent-title="Узнать подробнее об объекте" data-intent-object="${esc(objRef(o))}">${esc(text)}</a>`);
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
    const media = imgs.length
      ? `<div class="obj-media relative aspect-[4/3] overflow-hidden bg-line" data-gallery>
          ${imgs.map((im, i) => (i === 0
            ? `<img src="${im.s}" srcset="${im.s} 640w, ${im.l} 1280w" sizes="(min-width:1280px) 300px, (min-width:768px) 45vw, 90vw" alt="${esc(im.alt)}" data-g="0" class="h-full w-full object-cover is-on" loading="lazy" decoding="async" width="640" height="427">`
            : `<img data-g="${i}" src="${im.s}" alt="" loading="lazy" decoding="async">`)).join('')}
          ${imgs.length > 1 ? `<span class="obj-segs" aria-hidden="true">${'<i></i>'.repeat(imgs.length)}</span>` : ''}
          <span class="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[12px] font-semibold text-ink">${TYPE[o.type].one}</span>
        </div>`
      : `<div class="obj-media obj-media--empty relative aspect-[4/3] overflow-hidden">
          ${ICON.photo}<span>Фото пока нет</span>
          <span class="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[12px] font-semibold text-ink">${TYPE[o.type].one}</span>
        </div>`;
    const tag = opts.tag || 'article';
    return `<${tag} class="obj-card group relative flex flex-col overflow-hidden rounded-tile bg-white">
      ${media}
      <div class="obj-body flex flex-1 flex-col p-4 pb-5">
        <p class="price text-[21px] font-bold tracking-[-0.01em]">${rub(o.price)}</p>
        <h3 class="mt-1 text-[15px] font-medium leading-snug">${cardLink(o, titleOf(o))}</h3>
        <p class="mt-1 flex flex-wrap gap-x-3 text-[14px] text-muted">${paramsOf(o).map((x) => `<span>${esc(x)}</span>`).join('')}</p>
        <p class="mt-3 flex items-start gap-1.5 text-[14px] text-ink"><span class="obj-pin">${ICON.pin}</span><span>${esc(addressOf(o))}</span></p>
        ${opts.excerpt && o.text ? `<p class="obj-excerpt">${esc(o.text.split('\n')[0])}</p>` : ''}
        ${DETAIL[o.type] ? '' : `<p class="obj-zhk-go">${ICON.phone}Узнать подробнее</p>`}
      </div>
    </${tag}>`;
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
  function mountMap(box, { points, address, zoom = 15, onReady }) {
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
      list.filter((p) => p.center).forEach((p) => state.collection.add(new state.ymaps.Placemark(p.center, { balloonContent: p.html || `${esc(p.title)}<br>${esc(p.address)}`, hintContent: p.title }, pinOpts)));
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
      state.collection = new ymaps.GeoObjectCollection();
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
  function galleryHTML(images, label, badge) {
    if (!images.length) return `<div class="od-gallery od-gallery--empty">${ICON.photo}<p>Фото пока нет — специалист пришлёт их по запросу.</p></div>`;
    const n = images.length;
    return `<div class="od-gallery" data-g-root aria-roledescription="галерея" aria-label="${esc(label)}">
      <div class="od-g-stage">
        <div class="od-g-track" data-g-track>
          ${images.map((im, i) => `<button type="button" class="od-g-item" data-g-open="${i}" aria-label="Открыть фото ${i + 1} из ${n} на весь экран">
            <img src="${im.l}" srcset="${im.s} 640w, ${im.l} 1280w" sizes="(min-width:1024px) 58vw, 100vw" alt="${esc(im.alt || '')}" width="1280" height="853" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
          </button>`).join('')}
        </div>
        ${badge ? `<span class="od-g-badge">${esc(badge)}</span>` : ''}
        ${n > 1 ? `<button type="button" class="od-g-nav od-g-nav--prev" data-g-prev aria-label="Предыдущее фото">${ICON.prev}</button>
        <button type="button" class="od-g-nav od-g-nav--next" data-g-next aria-label="Следующее фото">${ICON.next}</button>` : ''}
        <span class="od-g-counter" data-g-counter aria-live="polite">1 / ${n}</span>
        <button type="button" class="od-g-full" data-g-open="0" data-g-full aria-label="Открыть фото на весь экран">${ICON.expand}</button>
      </div>
      ${n > 1 ? `<div class="od-g-thumbs" data-g-thumbs role="tablist" aria-label="Миниатюры">
        ${images.map((im, i) => `<button type="button" role="tab" aria-selected="${i === 0}" class="od-g-thumb" data-g-to="${i}" aria-label="Фото ${i + 1}"><img src="${im.s}" alt="" width="640" height="427" loading="lazy" decoding="async"></button>`).join('')}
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
    const items = images.map((im) => ({ src: im.l, thumb: im.s, caption: im.alt || '' }));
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
    return r.length ? `<ul class="od-spec">${r.map(([ic, k, v]) => `<li><span class="od-spec-ic">${ICON[ic] || ICON.check}</span><span class="od-spec-k">${esc(k)}</span><span class="od-spec-v">${esc(v)}</span></li>`).join('')}</ul>` : '';
  };
  const featHTML = (features = [], nearby = []) => [
    features.length ? `<div><h3 class="od-h3">Об объекте</h3><ul class="od-list">${features.map((f) => `<li>${ICON.check}${esc(f)}</li>`).join('')}</ul></div>` : '',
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
    <a class="od-phone" href="tel:${D.office.tel}">${ICON.phone}${esc(D.office.phone)}</a>`;

  /* =================================================================
     1. Единый каталог: «Наши объекты», «Новостройки», «Дома» — одна страница, пункты меню открывают её
        с выбранной вкладкой (objects.html?type=new / ?type=house). ТЗ п. 4.1: поиск идёт по всем объектам,
        хотя новостройки и дома выделены отдельно; п. 4.2: тип — вторичные / новостройки / дома / бани.
        Новостройки показываются карточками ЖК (п. 9: у ЖК своя страница со схемой дома); в выдаче «Все»
        ЖК находится по свободным квартирам, подходящим под фильтры.
     ================================================================= */
  const ZHK_ICON = '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4"/></svg>';
  function complexCardHTML(c, apts, opts = {}) {
    const imgs = c.images.slice(0, 4);
    const rooms = [...new Set(apts.map((a) => a.rooms))].sort((x, y) => x - y);
    const roomsTxt = rooms.length ? rooms.map((r) => (r === 0 ? 'студии' : r)).join(', ').replace(/, (\d)$/, ', $1') + (rooms.some((r) => r > 0) ? '-комн.' : '') : '';
    const areas = apts.map((a) => a.area);
    const freeN = apts.filter((a) => a.status === 'free').length;
    return `<article class="obj-card obj-card--zhk group relative flex flex-col overflow-hidden rounded-tile bg-white">
      <div class="obj-media relative aspect-[4/3] overflow-hidden bg-line" data-gallery>
        ${imgs.map((im, i) => (i === 0
          ? `<img src="${im.s}" srcset="${im.s} 640w, ${im.l} 1280w" sizes="(min-width:1280px) 300px, (min-width:768px) 45vw, 90vw" alt="${esc(im.alt)}" data-g="0" class="h-full w-full object-cover is-on" loading="lazy" decoding="async" width="640" height="427">`
          : `<img data-g="${i}" src="${im.s}" alt="" loading="lazy" decoding="async">`)).join('')}
        ${imgs.length > 1 ? `<span class="obj-segs" aria-hidden="true">${'<i></i>'.repeat(imgs.length)}</span>` : ''}
        <span class="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[12px] font-semibold text-ink">Жилой комплекс</span>
      </div>
      <div class="obj-body flex flex-1 flex-col p-4 pb-5">
        <p class="price text-[21px] font-bold tracking-[-0.01em]">${apts.length ? `от ${rub(Math.min(...apts.map((a) => a.price)))}` : 'Свободных квартир нет'}</p>
        <h3 class="mt-1 text-[15px] font-medium leading-snug">${DETAIL.zhk
          ? `<a href="complex.html?id=${encodeURIComponent(c.id)}" class="obj-link focus-visible:outline-none">${esc(c.name)}</a>`
          : `<a href="#consultation" class="obj-link focus-visible:outline-none" data-intent="Покупка" data-intent-title="Узнать о квартирах в ЖК" data-intent-object="${esc(c.name)}">${esc(c.name)}</a>`}</h3>
        <p class="mt-1 flex flex-wrap gap-x-3 text-[14px] text-muted">${[roomsTxt, areas.length ? `${String(Math.min(...areas)).replace('.', ',')}–${m2(Math.max(...areas))}` : '', `${freeN} ${plural(freeN, ['свободная', 'свободные', 'свободных'])}`].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('')}</p>
        <p class="mt-3 flex items-start gap-1.5 text-[14px] text-ink"><span class="obj-pin">${ICON.pin}</span><span>Йошкар-Ола, ${esc(c.address)}</span></p>
        ${opts.excerpt ? `<p class="obj-excerpt">${esc(c.text.split('\n')[0])}</p>` : ''}
        <p class="obj-zhk-go">${DETAIL.zhk ? `${ZHK_ICON}Квартиры и схема дома` : `${ICON.phone}Узнать о свободных квартирах`}</p>
      </div>
    </article>`;
  }

  function initCatalog() {
    const root = $('[data-cat-list]');
    if (!root) return;
    const PER = 9;
    const form = $('[data-cat-form]');
    const panel = $('[data-cat-panel]');
    const openBtn = $('[data-cat-open]');
    const TABS = [['', 'Все'], ['flat', 'Квартиры'], ['new', 'Новостройки'], ['room', 'Комнаты'], ['house', 'Дома'], ['land', 'Участки'], ['banya', 'Бани']];
    const HEAD = { '': 'Наши объекты', flat: 'Квартиры', new: 'Новостройки', room: 'Комнаты', house: 'Дома', land: 'Участки', banya: 'Бани' };
    const TITLE = { '': 'Наши объекты — квартиры, новостройки, дома и участки в Йошкар-Оле', flat: 'Квартиры в Йошкар-Оле', new: 'Новостройки Йошкар-Олы — жилые комплексы и квартиры', room: 'Комнаты в Йошкар-Оле', house: 'Дома в Йошкар-Оле и пригороде', land: 'Участки под ИЖС в Йошкар-Оле и пригороде', banya: 'Бани в Йошкар-Оле и пригороде' };
    const NAV = { new: 'objects.html?type=new', house: 'objects.html?type=house', land: 'objects.html?type=house', banya: 'objects.html?type=house' };
    // Элементы выдачи: объекты (BISHOP + ручные дома) и ЖК (ручные, из админки)
    const items = [
      ...D.objects.map((o) => ({ kind: 'obj', type: o.type, o, district: o.district, created: o.created, geo: o.geo })),
      ...D.complexes.map((c) => ({ kind: 'zhk', type: 'new', c, district: c.district, created: '2026-11-25', geo: c.geo })),
    ];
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
      rooms: (t) => !t || t === 'flat' || t === 'new',
      area: (t) => t !== 'land',
      land: (t) => !t || t === 'house' || t === 'land' || t === 'banya',
      floor: (t) => !t || t === 'flat' || t === 'new' || t === 'room',
    };
    const roomOk = (r, f) => !f.rooms.length || f.rooms.some((x) => (x === 4 ? r >= 4 : r === x));
    // Квартира ЖК под фильтры (для выдачи ЖК)
    const aptOk = (a, f, c) => (!f.pf || a.price >= f.pf) && (!f.pt || a.price <= f.pt) && roomOk(a.rooms, f)
      && (!f.af || a.area >= f.af) && (!f.at || a.area <= f.at) && (!f.nf || a.floor > 1)
      && (!f.nl || a.floor < (c.buildings.find((b) => b.id === a.building)?.floors || 99));
    const zhkApts = (c, f) => onSale(c).filter((a) => aptOk(a, f, c));
    const match = (x, f, ignoreType) => {
      if (!ignoreType && st.type && x.type !== st.type) return false;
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
      if (f.nf && applies.floor(st.type) && o.floor === 1) return false;
      if (f.nl && applies.floor(st.type) && o.floor && o.floor === o.floors) return false;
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
        const n = items.filter((x) => (!v || x.type === v) && match(x, f, true)).length;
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
      for (let p = 1; p <= pages; p += 1) h += btn(p, p, p === st.page);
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
      $('[data-cat-map-note]').textContent = `${pts.length ? `На карте ${pts.length} ${plural(pts.length, ['точка', 'точки', 'точек'])}: метка стоит в районе объекта, точный адрес сообщит специалист.` : ''}${noGeo ? ` У ${noGeo} ${plural(noGeo, ['объекта', 'объектов', 'объектов'])} координаты не указаны.` : ''}`;
      if (!catMap) catMap = mountMap($('[data-map]', mapBox), { points: pts, address: 'Йошкар-Ола', zoom: 12 });
      else catMap.setPoints(pts);
    };

    // Блоки под выдачей: на «Домах», «Участках», «Банях» — ИЖС и бани (не путать с готовыми объектами)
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
      if (st.type === 'banya' && !list.length) {
        emptyTitle.textContent = 'Готовых бань в продаже сейчас нет';
        emptyText.textContent = 'Отдельные предложения бань появятся здесь, как только специалисты их опубликуют. Можно оставить заявку на подбор или на строительство бани — ниже.';
      } else {
        emptyTitle.textContent = 'По этим условиям ничего нет';
        emptyText.textContent = 'Попробуйте расширить диапазон цены или убрать часть фильтров. Мы можем подобрать объект под ваш запрос — в том числе из тех, что ещё не опубликованы.';
      }
      extras.forEach((el) => { el.hidden = !el.dataset.catExtra.split(' ').includes(st.type || 'all'); });

      renderPager(pages);
      renderTypes(f);
      const n = activeCount(f);
      const badge = $('[data-cat-active]'); badge.hidden = !n; badge.textContent = n;
      $$('[data-cat-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.catView === st.view)));
      $('#cat-title').textContent = HEAD[st.type];
      $('[data-cat-crumb]').textContent = HEAD[st.type];
      document.title = `${TITLE[st.type]} | «Полезные люди»`;
      setNav(NAV[st.type] || 'objects.html');
      syncUrl(f);
    }

    let t;
    form.addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { st.page = 1; render(); }, e.target.matches('[data-money],[data-num]') ? 350 : 0); });
    form.addEventListener('change', () => { st.page = 1; render(); });
    $$('[data-cat-reset]').forEach((b) => b.addEventListener('click', () => {
      form.reset(); dSel.value = ''; st.page = 1; if (b.closest('[data-cat-empty]') && st.type !== 'banya') st.type = '';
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
    setNav(isHouse ? 'objects.html?type=house' : o.type === 'new' ? 'objects.html?type=new' : 'objects.html');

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
      o.land && ['land', 'Участок', `${o.land} сот.`],
      o.landUse && ['land', 'Назначение земли', o.landUse],
      o.floor && ['floor', 'Этаж', `${o.floor} из ${o.floors}`],
      o.type === 'house' && o.floors && ['floor', 'Этажей', o.floors],
      o.renovation && ['brush', 'Тип ремонта', o.renovation],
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
      ['pin', 'Город', cityOf(o)],
      o.region && ['pin', 'Регион', o.region],
      o.district && ['pin', 'Район', o.district],
      ['pin', 'Адрес', o.address],
    ]);
    const mapBox = $('[data-obj-map-sec] [data-map]');
    if (o.geo) mountMap(mapBox, { points: [{ center: o.geo, title, address: addressOf(o) }], address: addressOf(o) });
    else { mapBox.innerHTML = '<div class="od-map-ph"><p>Координаты объекта не указаны</p></div>'; $('.od-maplink')?.remove(); }
    $('[data-obj-map-note]').textContent = o.geo ? 'На карте показан район объекта. Точный адрес сообщит специалист.' : '';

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
    const group = (x) => (isFlat(x) ? 'flat' : x.type === 'room' ? 'room' : x.type === 'banya' ? 'banya' : 'house');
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
  const STATUS = { free: 'Свободна', reserved: 'Забронирована', sold: 'Продана', not_sale: 'Не в продаже' };
  const onSale = (c) => c.apartments.filter((a) => a.status === 'free' || a.status === 'reserved');
  const roomKey = (r) => (r >= 3 ? 3 : r);
  const roomGroupName = (r) => (r === 0 ? 'Студии' : r >= 3 ? '3 комнаты и больше' : `${r} ${plural(r, ['комната', 'комнаты', 'комнат'])}`);
  const aptName = (a) => (a.rooms === 0 ? 'Студия' : `${a.rooms}-комнатная квартира`);
  const min = (arr) => Math.min(...arr); const max = (arr) => Math.max(...arr);

  function initNewbuildings() {
    const list = $('[data-nb-list]');
    if (!list) return;
    const form = $('[data-nb-form]');
    const dSel = $('[data-nb-district]');
    [...new Set(D.complexes.map((c) => c.district))].forEach((d) => dSel.add(new Option(d, d)));
    bindNumbers(form);

    const card = (c, f) => {
      const apts = onSale(c);
      const groups = [0, 1, 2, 3].map((r) => {
        const g = apts.filter((a) => roomKey(a.rooms) === r);
        if (!g.length) return null;
        const hit = (!f.rooms || roomKey(Number(f.rooms)) === r);
        return `<tr${hit ? '' : ' class="is-dim"'}><th scope="row">${roomGroupName(r)}</th><td>от ${m2(min(g.map((a) => a.area)))}</td><td class="nb-from">от ${rub(min(g.map((a) => a.price)))}</td><td>${g.length} ${plural(g.length, ['квартира', 'квартиры', 'квартир'])}</td></tr>`;
      }).filter(Boolean).join('');
      const [a, b, d] = c.images;
      const floors = c.buildings.length ? [...new Set(c.buildings.map((x) => x.floors))].sort((x, y) => x - y) : [];
      return `<li class="nb-card">
        <div class="nb-card-media">
          <img class="nb-card-main" src="${a.s}" srcset="${a.s} 640w, ${a.l} 1280w" sizes="(min-width:1024px) 520px, 100vw" alt="${esc(a.alt)}" width="1280" height="853" loading="lazy" decoding="async">
          ${b ? `<img class="nb-card-side" src="${b.s}" alt="" width="640" height="427" loading="lazy" decoding="async">` : ''}
          ${d ? `<img class="nb-card-side" src="${d.s}" alt="" width="640" height="427" loading="lazy" decoding="async">` : ''}
        </div>
        <div class="nb-card-body">
          <h3 class="nb-card-title"><a href="complex.html?id=${c.id}" class="nb-card-link">${esc(c.name)}</a></h3>
          <p class="nb-card-addr">${ICON.pin}<span>Йошкар-Ола, ${esc(c.address)}</span></p>
          <p class="nb-card-meta">${[c.developer && `Застройщик: ${esc(c.developer)}`, c.deadline && `Срок сдачи: ${esc(c.deadline)}`, c.buildingType, floors.length ? `${floors.length > 1 ? `${floors[0]}–${floors[floors.length - 1]}` : floors[0]} ${plural(floors[floors.length - 1], ['этаж', 'этажа', 'этажей'])}` : '', c.buildings.length > 1 ? `${c.buildings.length} корпуса` : ''].filter(Boolean).join(' · ')}</p>
          ${groups ? `<table class="nb-table"><caption class="sr-only">Квартиры в продаже по комнатности</caption><tbody>${groups}</tbody></table>` : '<p class="nb-card-meta">Свободных квартир сейчас нет</p>'}
          <p class="nb-card-go">Квартиры, схема дома и планировки${ICON.arrow}</p>
        </div>
      </li>`;
    };
    const render = () => {
      const f = { district: form.elements.district.value, rooms: form.elements.rooms.value, pt: digits(form.elements.price_to.value) };
      const res = D.complexes.filter((c) => {
        if (f.district && c.district !== f.district) return false;
        return onSale(c).some((a) => (f.rooms === '' || roomKey(a.rooms) === roomKey(Number(f.rooms))) && (!f.pt || a.price <= f.pt));
      });
      list.innerHTML = res.map((c) => card(c, f)).join('');
      $('[data-nb-empty]').hidden = res.length > 0;
      $('[data-nb-count]').textContent = `${res.length} ${plural(res.length, ['жилой комплекс', 'жилых комплекса', 'жилых комплексов'])}`;
    };
    let t;
    form.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 250); });
    form.addEventListener('change', render);
    form.addEventListener('reset', () => setTimeout(render));
    $$('[data-nb-reset]').forEach((b) => { if (b.type !== 'reset') b.addEventListener('click', () => { form.reset(); }); });
    render();
  }

  /* =================================================================
     4. Страница ЖК (структура — макет ТЗ, стр. 17): галерея + сводка, о проекте, расположение,
        схема дома с подъездами и статусами квартир, карточки квартир с фильтрами
     ================================================================= */
  function initComplex() {
    const root = $('[data-cx-root]');
    if (!root) return;
    const id = new URLSearchParams(location.search).get('id') || D.complexes[0].id;
    const c = D.complexes.find((x) => x.id === id);
    if (!c) { root.hidden = true; $('[data-cx-missing]').hidden = false; document.title = 'Жилой комплекс не найден | «Полезные люди»'; return; }

    const apts = c.apartments;
    const sale = onSale(c);
    const free = apts.filter((a) => a.status === 'free');
    const planImg = (p) => `assets/img/catalog/${p}.svg`;
    setMeta(`${c.name} — новостройка, ${c.district}`, `${c.name}, Йошкар-Ола, ${c.address}: квартиры в продаже, схема дома, цены, планировки и расположение.`);
    setSource(`ЖК ${c.name}`);
    crumbsTail($('[data-cx-crumbs]'), [[c.name]]);

    // Галерея и сводка
    $('[data-cx-gallery]').innerHTML = galleryHTML(c.images, `Фото: ${c.name}`, c.cls || '');
    bindGallery(root, c.images);
    $('[data-cx-title]').textContent = c.name;
    $('[data-cx-dev]').innerHTML = c.developer ? `Застройщик: ${esc(c.developer)}${c.site ? ` · <a class="link" href="${c.site}" rel="noopener" target="_blank">Сайт застройщика</a>` : ''}` : '';
    if (!c.developer) $('[data-cx-dev]').remove();
    $('[data-cx-address]').innerHTML = `${ICON.pin}<span>Йошкар-Ола, ${esc(c.address)}</span>${c.geo ? '<a class="od-maplink" href="#od-map">Показать на карте</a>' : ''}`;
    $('[data-cx-price]').innerHTML = free.length
      ? `<p class="od-price price">от ${rub(min(free.map((a) => a.price)))}</p><p class="od-per">Квартиры от ${String(min(sale.map((a) => a.area))).replace('.', ',')} до ${m2(max(sale.map((a) => a.area)))}</p>`
      : '<p class="od-price">Свободных квартир нет</p><p class="od-per">Оставьте заявку — сообщим, когда появятся</p>';
    const floors = c.buildings.map((b) => b.floors).sort((x, y) => x - y);
    const facts = [
      c.deadline && ['calendar', 'Срок сдачи', c.deadline],
      c.cls && ['check', 'Класс', c.cls],
      floors.length && ['floor', 'Этажность', floors.length > 1 && floors[0] !== floors[floors.length - 1] ? `${floors[0]}–${floors[floors.length - 1]} этажей` : `${floors[0]} ${plural(floors[0], ['этаж', 'этажа', 'этажей'])}`],
      c.buildingType && ['building', 'Тип домов', c.buildingType],
      c.buildings.length && ['building', 'Корпусов', c.buildings.length],
      ['rooms', 'В продаже', `${sale.length} ${plural(sale.length, ['квартира', 'квартиры', 'квартир'])}`],
    ].filter(Boolean).slice(0, 4);
    $('[data-cx-facts]').innerHTML = facts.map(([ic, k, v]) => `<li><span class="od-spec-ic">${ICON[ic]}</span><span><span class="od-spec-k">${esc(k)}</span><b>${esc(v)}</b></span></li>`).join('');
    $('[data-cx-actions]').innerHTML = `<a href="#consultation" class="btn btn-primary" data-intent="Консультация" data-intent-title="Консультация по ЖК" data-intent-object="${esc(c.name)}">Получить консультацию</a><a href="#cx-scheme" class="btn btn-dark">Подобрать квартиру</a>`;
    $('[data-cx-contact]').innerHTML = officeCardHTML('Новостройки ведёт офис — позвоните или оставьте заявку');

    // О проекте и расположение
    $('[data-cx-desc]').innerHTML = textHTML(c.text);
    $('[data-cx-feat]').innerHTML = featHTML(c.features, c.nearby);
    $('[data-cx-loc]').innerHTML = specList([['pin', 'Город', 'Йошкар-Ола'], ['pin', 'Регион', 'Республика Марий Эл'], ['pin', 'Район', c.district], ['pin', 'Адрес', c.address]]);
    const mapBox = $('[data-cx-map-sec] [data-map]');
    if (c.geo) mountMap(mapBox, { points: [{ center: c.geo, title: c.name, address: `Йошкар-Ола, ${c.address}` }], address: `Йошкар-Ола, ${c.address}` });
    else mapBox.innerHTML = '<div class="od-map-ph"><p>Координаты не указаны</p></div>';

    /* ----- Окно квартиры: открывается из схемы и из карточек ----- */
    const dlg = $('[data-apt-dialog]');
    const bName = (a) => c.buildings.find((b) => b.id === a.building)?.name || '';
    function openApt(a, opener) {
      const ref = `${c.name}, ${bName(a)}, подъезд ${a.entrance}, кв. ${a.num} (${a.id})`;
      $('[data-apt-title]', dlg).textContent = `${aptName(a)}, ${m2(a.area)}`;
      $('[data-apt-sub]', dlg).textContent = `Квартира № ${a.num} · ${bName(a)} · подъезд ${a.entrance} · ${a.floor} этаж`;
      $('[data-apt-plan]', dlg).innerHTML = a.plan ? `<img src="${planImg(a.plan)}" alt="Схема планировки: ${esc(aptName(a).toLowerCase())}" width="560" height="340">` : '';
      $('[data-apt-status]', dlg).innerHTML = `<span class="cx-status cx-status--${a.status}">${STATUS[a.status]}</span>`;
      $('[data-apt-price]', dlg).textContent = a.status === 'sold' || a.status === 'not_sale' ? '' : rub(a.price);
      $('[data-apt-per]', dlg).textContent = a.status === 'sold' || a.status === 'not_sale' ? '' : `${rub(Math.round(a.price / a.area))} за м²`;
      $('[data-apt-actions]', dlg).innerHTML = a.status === 'free'
        ? `<a href="#consultation" class="btn btn-primary" data-intent="Покупка" data-intent-title="Записаться на просмотр" data-intent-object="${esc(ref)}">Записаться на просмотр</a><a href="#consultation" class="btn btn-outline" data-intent="Консультация" data-intent-title="Вопрос по квартире" data-intent-object="${esc(ref)}">Задать вопрос</a>`
        : a.status === 'reserved'
          ? `<a href="#consultation" class="btn btn-dark" data-intent="Консультация" data-intent-title="Сообщим, если бронь снимут" data-intent-object="${esc(ref)}">Сообщить, если освободится</a>`
          : `<p class="text-[15px] text-muted">${a.status === 'sold' ? 'Эта квартира уже продана.' : 'Эта квартира пока не выставлена на продажу.'} Посмотрите свободные квартиры в этом доме или оставьте заявку на подбор.</p><a href="#consultation" class="btn btn-dark" data-intent="Покупка" data-intent-title="Подберём похожую квартиру" data-intent-object="${esc(ref)}">Подобрать похожую</a>`;
      $('[data-apt-note]', dlg).textContent = `${c.name} · Йошкар-Ола, ${c.address} · общий телефон офиса ${D.office.phone}`;
      window.PL.openDialog(dlg, opener);
    }
    // Клик по кнопке заявки внутри окна: закрываем окно квартиры, затем main.js откроет форму
    dlg.addEventListener('click', (e) => { if (e.target.closest('a[data-intent]')) dlg.close(); });

    /* ----- Схема дома: корпуса → подъезды → этажи (сверху вниз) → квартиры ----- */
    const scheme = $('[data-cx-scheme]');
    const sel = { building: c.buildings[0]?.id, entrance: '' };
    const tabs = $('[data-cx-buildings]');
    const entSel = $('[data-cx-entrance]');
    const cell = (a) => `<button type="button" class="sch-cell is-${a.status}" data-apt="${a.id}" aria-label="Квартира ${a.num}, ${aptName(a).toLowerCase()}, ${m2(a.area)}, ${a.floor} этаж, ${STATUS[a.status].toLowerCase()}${a.status === 'free' || a.status === 'reserved' ? `, ${rub(a.price)}` : ''}" title="№ ${a.num} · ${aptName(a)} · ${m2(a.area)}${a.status === 'free' ? ` · ${rub(a.price)}` : ''}">${a.rooms === 0 ? 'С' : a.rooms}</button>`;
    const renderScheme = () => {
      const b = c.buildings.find((x) => x.id === sel.building);
      if (!b) { scheme.innerHTML = ''; return; }
      const ents = [...Array(b.entrances)].map((_, i) => i + 1).filter((e) => !sel.entrance || String(e) === sel.entrance);
      scheme.innerHTML = ents.map((e) => {
        const rows = [];
        for (let f = b.floors; f >= 1; f -= 1) {
          const line = apts.filter((a) => a.building === b.id && a.entrance === e && a.floor === f).sort((x, y) => x.pos - y.pos);
          rows.push(`<div class="sch-row" role="row"><span class="sch-floor" role="rowheader">${f}</span>${line.map(cell).join('')}</div>`);
        }
        const freeN = apts.filter((a) => a.building === b.id && a.entrance === e && a.status === 'free').length;
        return `<section class="sch-entrance" aria-labelledby="sch-e-${b.id}-${e}"><h3 id="sch-e-${b.id}-${e}" class="sch-entrance-title">Подъезд ${e}<span>${freeN ? `свободно ${freeN}` : 'свободных нет'}</span></h3><div class="sch-grid" role="table" aria-label="Подъезд ${e}: этажи и квартиры" style="--cols:${b.layout.length}">${rows.join('')}</div></section>`;
      }).join('');
      $$('[data-cx-b]', tabs).forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.cxB === sel.building)));
      const bf = apts.filter((a) => a.building === b.id);
      $('[data-cx-scheme-note]').textContent = `${b.name}: ${b.floors} ${plural(b.floors, ['этаж', 'этажа', 'этажей'])}, ${b.entrances} ${plural(b.entrances, ['подъезд', 'подъезда', 'подъездов'])}, свободно ${bf.filter((a) => a.status === 'free').length} из ${bf.length} квартир. В клетке — число комнат (С — студия). Нажмите на квартиру, чтобы увидеть цену и планировку.`;
    };
    if (c.buildings.length) {
      tabs.innerHTML = c.buildings.map((b) => `<button type="button" class="chip-btn" data-cx-b="${b.id}" aria-pressed="${b.id === sel.building}">${esc(b.name)}</button>`).join('');
      tabs.addEventListener('click', (e) => {
        const t = e.target.closest('[data-cx-b]'); if (!t) return;
        sel.building = t.dataset.cxB; sel.entrance = '';
        fillEntrances(); renderScheme();
      });
      const fillEntrances = () => {
        const b = c.buildings.find((x) => x.id === sel.building);
        entSel.innerHTML = `<option value="">Все подъезды</option>${[...Array(b.entrances)].map((_, i) => `<option value="${i + 1}">Подъезд ${i + 1}</option>`).join('')}`;
        entSel.value = sel.entrance;
      };
      entSel.addEventListener('change', () => { sel.entrance = entSel.value; renderScheme(); });
      scheme.addEventListener('click', (e) => {
        const b = e.target.closest('[data-apt]'); if (!b) return;
        openApt(apts.find((a) => a.id === b.dataset.apt), b);
      });
      // Фото дома рядом со схемой — первое фото ЖК
      const ph = c.images[1] || c.images[0];
      if (ph) $('[data-cx-scheme-photo]').innerHTML = `<img src="${ph.s}" srcset="${ph.s} 640w, ${ph.l} 1280w" sizes="(min-width:1280px) 280px, 100vw" alt="${esc(ph.alt)}" width="640" height="427" loading="lazy" decoding="async">`;
      fillEntrances(); renderScheme();
    } else $('[data-cx-scheme-sec]').remove();

    /* ----- Карточки квартир с фильтрами (комнатность, цена, площадь) ----- */
    const form = $('[data-cx-form]');
    bindNumbers(form);
    const allRooms = [...new Set(apts.map((a) => roomKey(a.rooms)))].sort();
    $('[data-cx-rooms]').innerHTML = `<label class="chip"><input type="radio" name="rooms" value="" checked><span>Все</span></label>` + allRooms.map((r) => `<label class="chip"><input type="radio" name="rooms" value="${r}"><span>${r === 0 ? 'Студия' : r >= 3 ? '3+' : r}</span></label>`).join('');
    const aptCard = (a) => `<li><article class="apt-card${a.status === 'reserved' ? ' is-reserved' : ''}">
        <button type="button" class="apt-card-btn" data-apt="${a.id}" aria-label="${esc(aptName(a))}, ${m2(a.area)}, ${a.floor} этаж, ${rub(a.price)}, ${STATUS[a.status].toLowerCase()}">
          <span class="apt-card-media"><img src="${planImg(a.plan)}" alt="" width="560" height="340" loading="lazy" decoding="async"><span class="apt-card-tag">${a.rooms === 0 ? 'Студия' : `${a.rooms} ${plural(a.rooms, ['комната', 'комнаты', 'комнат'])}`}</span></span>
          <span class="apt-card-body">
            <span class="apt-card-title">${esc(aptName(a))}</span>
            <span class="apt-card-meta">${m2(a.area)} · ${a.floor} этаж · ${bName(a)}${c.buildings.find((b) => b.id === a.building)?.entrances > 1 ? `, подъезд ${a.entrance}` : ''}</span>
            <span class="apt-card-price price">${rub(a.price)}</span>
            <span class="cx-status cx-status--${a.status}">${STATUS[a.status]}</span>
          </span>
        </button>
      </article></li>`;
    const SHOW = 8;
    let shown = SHOW;
    const listEl = $('[data-cx-list]');
    const renderApts = () => {
      const r = form.elements.rooms.value;
      const pf = digits(form.elements.price_from.value), pt = digits(form.elements.price_to.value);
      const af = digits(form.elements.area_from.value), at = digits(form.elements.area_to.value);
      const res = sale.filter((a) => (r === '' || roomKey(a.rooms) === Number(r)) && (!pf || a.price >= pf) && (!pt || a.price <= pt) && (!af || a.area >= af) && (!at || a.area <= at))
        .sort((a, b) => (a.status === b.status ? a.price - b.price : a.status === 'free' ? -1 : 1));
      // Без фильтра по комнатам показываем группы вперемешку (студия, 1, 2, 3…), чтобы первые карточки не были одного типа
      let order = res;
      if (r === '') {
        const groups = [0, 1, 2, 3].map((k) => res.filter((a) => roomKey(a.rooms) === k)).filter((g) => g.length);
        order = []; for (let i = 0; order.length < res.length; i += 1) groups.forEach((g) => { if (g[i]) order.push(g[i]); });
      }
      listEl.innerHTML = order.slice(0, shown).map(aptCard).join('');
      $('[data-cx-empty]').hidden = res.length > 0;
      $('[data-cx-count]').textContent = `${res.length} ${plural(res.length, ['квартира', 'квартиры', 'квартир'])} в продаже, свободно ${res.filter((a) => a.status === 'free').length}`;
      const more = $('[data-cx-more]');
      more.hidden = res.length <= shown;
      more.textContent = `Показать ещё ${Math.min(SHOW, res.length - shown)} из ${res.length - shown}`;
    };
    form.addEventListener('input', () => { shown = SHOW; renderApts(); });
    form.addEventListener('change', () => { shown = SHOW; renderApts(); });
    $('[data-cx-reset]').addEventListener('click', () => { form.reset(); shown = SHOW; renderApts(); });
    $('[data-cx-more]').addEventListener('click', () => { const was = shown; shown += SHOW; renderApts(); $$('.apt-card-btn', listEl)[was]?.focus(); });
    listEl.addEventListener('click', (e) => { const b = e.target.closest('[data-apt]'); if (b) openApt(apts.find((a) => a.id === b.dataset.apt), b); });
    renderApts();

    // Планировки: вкладки по комнатности (клавиши ← → по ARIA-паттерну вкладок)
    const plans = allRooms.map((r) => {
      const g = apts.filter((a) => roomKey(a.rooms) === r);
      return { r, plan: g.find((a) => a.plan)?.plan, g, free: g.filter((a) => a.status === 'free') };
    }).filter((p) => p.plan);
    if (!plans.length) $('[data-cx-plans-sec]').remove();
    else {
      const ptabs = $('[data-cx-plan-tabs]'); const panels = $('[data-cx-plan-panels]');
      ptabs.innerHTML = plans.map((p, i) => `<button type="button" role="tab" id="pt-${p.r}" aria-controls="pp-${p.r}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" class="cx-plan-tab">${roomGroupName(p.r)}</button>`).join('');
      panels.innerHTML = plans.map((p, i) => `<div role="tabpanel" id="pp-${p.r}" aria-labelledby="pt-${p.r}" class="cx-plan-panel" ${i ? 'hidden' : ''}>
          <figure class="cx-plan-fig"><img src="${planImg(p.plan)}" width="560" height="340" alt="Схема планировки: ${esc(roomGroupName(p.r).toLowerCase())}" loading="lazy"></figure>
          <div class="cx-plan-info">
            <dl class="cx-plan-dl">
              <div><dt>Площадь</dt><dd>${String(min(p.g.map((a) => a.area))).replace('.', ',')}–${m2(max(p.g.map((a) => a.area)))}</dd></div>
              <div><dt>Цена</dt><dd>${p.free.length ? `от ${rub(min(p.free.map((a) => a.price)))}` : 'свободных нет'}</dd></div>
              <div><dt>Свободно</dt><dd>${p.free.length} из ${p.g.length}</dd></div>
            </dl>
            <button type="button" class="btn btn-dark" data-plan-show="${p.r}">Показать эти квартиры</button>
          </div>
        </div>`).join('');
      const tabList = $$('[role="tab"]', ptabs);
      const select = (t) => { tabList.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; $(`#${x.getAttribute('aria-controls')}`).hidden = !on; }); t.focus(); };
      ptabs.addEventListener('click', (e) => { const t = e.target.closest('[role="tab"]'); if (t) select(t); });
      ptabs.addEventListener('keydown', (e) => {
        const i = tabList.indexOf(document.activeElement); if (i < 0) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); select(tabList[(i + 1) % tabList.length]); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); select(tabList[(i - 1 + tabList.length) % tabList.length]); }
      });
      panels.addEventListener('click', (e) => {
        const b = e.target.closest('[data-plan-show]'); if (!b) return;
        $$('input[name="rooms"]', form).forEach((i) => { i.checked = i.value === b.dataset.planShow; });
        shown = SHOW; renderApts();
        $('#cx-apts').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
        $('input[name="rooms"]:checked', form)?.focus({ preventScroll: true });
      });
    }
  }

  /* =================================================================
     5. Дома и участки
     ================================================================= */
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
  });
})();
