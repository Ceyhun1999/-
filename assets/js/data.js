/* Единый слой данных каталога «Полезные люди».
   PLACEHOLDER: все записи ниже — демонстрационные, не реальные предложения агентства.
   В рабочей версии:
   - objects   — импорт из XML-фида BISHOP (offer/@internal-id → id), фото по внешним URL;
                 поля названы по смыслу тегов фида (area/living-space/kitchen-space, floor/floors-total,
                 building-type, renovation, balcony, bathroom-unit, window-view, location/*, sales-agent/*).
                 Спорные значения фида (lift=0, bathroom-unit=2) не трактуются, пока BISHOP не даст спецификацию.
   - complexes — ручной ввод через админку (ЖК не приходят из CRM), квартиры и статусы обновляют вручную.
   - agents    — локальные профили; привязка к объекту по sales-agent (ФИО/телефон/email), иначе — общий телефон офиса.
   Laravel/Blade: этот объект заменяется JSON, который отдаёт контроллер (@json($catalog)), разметка карточек — Blade-партиал. */
(function () {
  const ph = (n, alt) => ({ s: `assets/img/photos/${n}-640.webp`, l: `assets/img/photos/${n}.webp`, alt });
  const ct = (n, alt) => ({ s: `assets/img/catalog/${n}-640.webp`, l: `assets/img/catalog/${n}.webp`, alt });
  const im = (s, l, alt) => ({ s, l, alt });

  const IMG = {
    kitchen: ph('obj-1', 'Светлая кухня с белыми шкафами и барной стойкой'),
    bedroom: ph('obj-2', 'Спальня с большим окном и утренним светом'),
    living: ph('obj-3', 'Гостиная с панорамными окнами и обеденным столом'),
    tower: ph('obj-4', 'Многоэтажный жилой дом на фоне неба'),
    forestHouse: ph('obj-5', 'Двухэтажный частный дом среди деревьев'),
    smallRoom: ph('obj-6', 'Небольшая спальня с кроватью у окна'),
    blueKitchen: ph('obj-7', 'Кухня в бело-голубых тонах'),
    whiteBlock: ph('obj-8', 'Белый современный жилой дом с балконами'),
    livingBrown: ct('interior-living', 'Гостиная с диваном и выходом на балкон'),
    balconies: ct('block-balconies', 'Фасад жилого дома с белыми балконами'),
    houseWhite: ct('house-white', 'Небольшой белый дом на участке с газоном и деревьями'),
    houseLilac: ct('house-lilac', 'Белый деревянный дом за цветущей сиренью'),
    houseWood: im('assets/img/photos/cat-houses-640.webp', 'assets/img/photos/cat-houses.webp', 'Дом с деревянной отделкой фасада'),
    newbuild: im('assets/img/photos/cat-newbuild-640.webp', 'assets/img/photos/cat-newbuild.webp', 'Современный многоэтажный дом с выступающими балконами'),
    nbSunset: im('assets/img/catalog/nb-hero-900.webp', 'assets/img/catalog/nb-hero-2172.webp', 'Жилой квартал на закате: дома, дорожки и озеленение'),
    nbGreen: im('assets/img/team/cons-800.webp', 'assets/img/team/cons-1448.webp', 'Кирпичные жилые дома среди деревьев'),
    nbGlass: im('assets/img/photos/cta-building-900.webp', 'assets/img/photos/cta-building-900.webp', 'Балконы со стеклянным ограждением и зеленью'),
  };


  // Дополнительные фото — прямые ссылки на images.unsplash.com (Unsplash License: бесплатно, встраивание по ссылке разрешено,
  // файлы в проект не скачиваются). PLACEHOLDER: в рабочей версии фото объектов приходят из CRM BISHOP (внешние URL)
  // и из админки (ЖК, дома, бани). Первые фото объектов — локальные, те же, что в карточках на главной и у агентов.
  const un = (id, alt) => ({ s: `https://images.unsplash.com/${id}?w=640&q=70&auto=format&fit=crop`, l: `https://images.unsplash.com/${id}?w=1600&q=80&auto=format&fit=crop`, alt });
  const U = {
    livingBlue: un('photo-1493809842364-78817add7ffb', 'Гостиная с синим диваном и светлыми стенами'),
    livingPlants: un('photo-1502672260266-1c1ef2d93688', 'Гостиная с растениями и книжными полками'),
    livingWhite: un('photo-1505691938895-1758d7feb511', 'Светлая гостиная с диваном и двумя окнами'),
    kitchenLiving: un('photo-1522708323590-d24dbb6b0267', 'Кухня-гостиная с обеденным столом у окна'),
    livingSofa: un('photo-1554995207-c18c203602cb', 'Гостиная с кожаным диваном и растениями'),
    dining: un('photo-1560185007-cde436f6a4d0', 'Обеденная зона у эркерного окна'),
    livingBright: un('photo-1560448204-e02f11c3d0e2', 'Светлая гостиная с панорамными окнами'),
    chair: un('photo-1586023492125-27b2c045efd7', 'Угол комнаты с жёлтым креслом и торшером'),
    livingGallery: un('photo-1600210492486-724fe5c67fb0', 'Гостиная с креслами и картинами на стене'),
    livingModern: un('photo-1600607687939-ce8a6c25118c', 'Современная гостиная с кухней'),
    bedroom: un('photo-1616594039964-ae9021a400a0', 'Спальня с двуспальной кроватью и люстрой'),
    lounge: un('photo-1618221195710-dd6b41faaea6', 'Гостиная с деревянной отделкой и большим окном'),
    fireplace: un('photo-1501183638710-841dd1904471', 'Гостиная с камином в частном доме'),
    cabin: un('photo-1545158535-c3f7168c28b6', 'Гостиная загородного дома с деревянной отделкой'),
    bathroom: un('photo-1781344334947-60c704bafd51', 'Санузел с ванной и двумя раковинами'),
    brickHouse: un('photo-1430285561322-7808604715df', 'Кирпичный двухэтажный дом'),
    treeHouse: un('photo-1449844908441-8829872d2607', 'Дом среди деревьев у дороги'),
    modernHouse: un('photo-1494526585095-c41746248156', 'Современный дом с подсветкой фасада'),
    woodHouseField: un('photo-1558036117-15d82a90b9b1', 'Деревянный дом на участке с газоном'),
    woodHouseEvening: un('photo-1568605114967-8130f3a36994', 'Деревянный дом вечером, свет в окнах'),
    smallHouse: un('photo-1572120360610-d971b9d7767c', 'Небольшой дом с верандой и садом'),
    houseLawn: un('photo-1592595896551-12b371d546d5', 'Дома с газоном и дорожкой'),
    brickGarage: un('photo-1605276374104-dee2a0ed3cd6', 'Кирпичный дом с гаражом'),
    housePorch: un('photo-1570129477492-45c003edd2be', 'Белый дом с крыльцом и газоном'),
    fieldGreen: un('photo-1724093117553-a7a8051f9d82', 'Ровный участок с зелёной травой и забором'),
    fieldFence: un('photo-1648417827652-1bba0ae6a9f3', 'Деревянный забор вдоль участка'),
    fieldDry: un('photo-1727764182347-6553abb8bc57', 'Участок в поле, вдали лесополоса'),
    fieldCloud: un('photo-1693967027873-2f3de8142eaf', 'Участок с забором на краю леса'),
    fieldSunset: un('photo-1500382017468-9049fed747ef', 'Поле на закате'),
    saunaWindow: un('photo-1655194911251-282aa226f730', 'Парная из светлого дерева с окном'),
    saunaHeater: un('photo-1701875282708-80a56bf3a429', 'Печь-каменка в парной'),
    saunaCabin: un('photo-1757937176646-d943553b5f09', 'Отдельно стоящая баня со стеклянным фасадом'),
    saunaLake: un('photo-1604609165742-58e1b9cf0457', 'Деревянная баня у воды'),
    saunaBarrel: un('photo-1745794524727-5a6b4a8cc4a7', 'Баня-бочка на участке'),
    brickBlock: un('photo-1574362848149-11496d93a7c7', 'Кирпичный жилой дом с балконами'),
    balconyBlock: un('photo-1460317442991-0ec209397118', 'Фасад жилого дома с балконами'),
    modernBlock: un('photo-1515263487990-61b07816b324', 'Современный жилой дом'),
    ruBrick: un('photo-1755735340764-3b077cab0c5c', 'Пятиэтажный кирпичный дом во дворе'),
    ruPanel: un('photo-1740856214018-34efeb83fb2c', 'Панельный многоэтажный дом'),
    ruHighrise: un('photo-1681830766080-837633e21218', 'Многоэтажный дом с балконами'),
    ruBlocks: un('photo-1751183034836-223800e6e31d', 'Жилые кварталы у воды'),
    darkTower: un('photo-1545324418-cc1a3fa10c00', 'Новый многоэтажный дом с тёмным фасадом'),
  };
  const EXTRA = {
    'demo-101': [U.livingPlants, U.bedroom, U.bathroom, U.ruBrick],
    'demo-102': [U.livingModern, U.bedroom, U.bathroom, U.modernBlock],
    'demo-103': [U.fireplace, U.cabin, U.bedroom, U.bathroom],
    'demo-104': [U.chair, U.bathroom, U.ruPanel],
    'demo-105': [U.dining, U.livingWhite, U.bathroom, U.ruBrick],
    'demo-106': [U.livingBright, U.bathroom, U.darkTower],
    'demo-107': [U.chair, U.ruPanel],
    'demo-108': [U.livingBlue, U.ruBrick],
    'demo-109': [U.livingSofa, U.bathroom, U.ruPanel],
    'demo-110': [U.houseLawn, U.fireplace, U.bedroom, U.bathroom],
    'demo-111': [U.livingPlants, U.bathroom, U.ruHighrise],
    'demo-112': [U.kitchenLiving, U.bedroom, U.bathroom, U.balconyBlock],
    'demo-113': [U.livingBlue, U.chair, U.ruBrick],
    'demo-114': [U.livingGallery, U.lounge, U.bedroom, U.bathroom],
    'demo-115': [U.livingBright, U.ruPanel],
    'demo-116': [U.chair, U.ruBrick],
    'demo-117': [U.livingGallery, U.dining, U.bedroom, U.bathroom],
    'demo-118': [U.kitchenLiving, U.bathroom, U.brickBlock],
    'demo-119': [U.woodHouseField, U.cabin, U.fireplace, U.bathroom],
    'demo-120': [U.fieldGreen, U.fieldFence, U.fieldSunset],
    'demo-121': [U.fieldCloud, U.fieldDry, U.fieldFence],
    'demo-122': [U.livingWhite, U.bathroom, U.ruHighrise],
    'demo-123': [U.brickGarage, U.livingGallery, U.fireplace, U.bedroom, U.bathroom],
    'demo-124': [U.livingSofa, U.kitchenLiving, U.bathroom, U.ruPanel],
    'demo-125': [U.saunaCabin, U.saunaWindow, U.saunaHeater],
    'demo-126': [U.saunaLake, U.saunaWindow, U.saunaHeater],
    'demo-127': [U.saunaBarrel, U.saunaHeater],
  };

  const agents = {
    sokolova: { id: 'sokolova', name: 'Мария Соколова', role: 'Специалист по недвижимости', photo: 'assets/img/team/agent-sokolova.webp', phone: '+7 (9XX) XXX-XX-XX', tel: '+79000000000', url: 'agent.html' },
  };

  // Контакт офиса — для объектов без сопоставленного агента и для ручных разделов (дома, ЖК). PLACEHOLDER: номер не утверждён
  const office = { name: 'Офис «Полезные люди»', role: 'Йошкар-Ола, адрес уточняется', phone: '+7 (8362) XX-XX-XX', tel: '+78362000000' };

  // Координаты — центры районов (у реальных объектов придут из location/latitude, longitude)
  const GEO = {
    'Центр': [56.6316, 47.8862], 'Заречный': [56.6166, 47.9015], 'Сомбатхей': [56.6418, 47.8605],
    '9-й микрорайон': [56.6465, 47.9205], 'Гомзово': [56.6555, 47.8790], 'Ширяйково': [56.6105, 47.8705],
    'Дубки': [56.6255, 47.9480], 'Пригород': [56.6345, 47.8160],
  };

  const objects = [
    { id: 'demo-101', year: 1978, connection: 'Интернет, ТВ', region: 'Республика Марий Эл', type: 'flat', price: 5900000, rooms: 2, area: 58, living: 32, kitchen: 9, floor: 5, floors: 9, district: 'Центр', address: 'ул. Красноармейская', building: 'Кирпичный', renovation: 'Косметический', balcony: 'Балкон', bathroom: 'Раздельный', view: 'Во двор', parking: 'Во дворе', images: [IMG.kitchen, IMG.bedroom, IMG.living, IMG.tower], agent: 'sokolova', created: '2026-11-20',
      text: 'Квартира в кирпичном доме в центре: до набережной и бульвара Чавайна можно дойти пешком. Комнаты изолированные, кухня отдельная, окна во двор.\nВ квартире сделан косметический ремонт, остаются кухонный гарнитур и встроенный шкаф в прихожей. Один взрослый собственник, документы готовы к сделке.' ,
      features: ['Изолированные комнаты', 'Кухонный гарнитур остаётся', 'Тихий двор'], nearby: ['Школа и детский сад рядом', 'Набережная в пешей доступности', 'Остановки общественного транспорта'] },
    { id: 'demo-102', year: 2024, connection: 'Интернет, ТВ', region: 'Республика Марий Эл', type: 'new', complex: 'zhk-zarechny', price: 6700000, rooms: 2, area: 61, living: 33, kitchen: 13, floor: 12, floors: 17, district: 'Заречный', address: 'Заречный район', building: 'Монолитно-кирпичный', renovation: 'Чистовая отделка', balcony: 'Лоджия', bathroom: 'Совмещённый', view: 'На город', lift: 'Пассажирский и грузовой', images: [IMG.tower, IMG.nbSunset, IMG.living, IMG.blueKitchen], agent: 'sokolova', created: '2026-11-18',
      text: 'Двухкомнатная квартира в новом доме в Заречном районе. Кухня-гостиная 13 м², застеклённая лоджия, вид на город с 12 этажа.\nКвартира с чистовой отделкой: можно заезжать после покупки мебели.', features: ['Кухня-гостиная', 'Застеклённая лоджия', 'Чистовая отделка'] },
    { id: 'demo-103', city: 'пгт Медведево', region: 'Республика Марий Эл', type: 'house', price: 9800000, area: 142, land: 9, floors: 2, district: 'Пригород', address: 'пгт Медведево', material: 'Кирпич и дерево', heating: 'Газовое', utilities: ['Газ', 'Электричество', 'Центральный водопровод', 'Септик'], images: [IMG.forestHouse, IMG.houseWood, IMG.living, IMG.kitchen], agent: null, created: '2026-11-15',
      text: 'Двухэтажный дом на участке 9 соток в Медведево, 15 минут до центра Йошкар-Олы. На первом этаже кухня-гостиная и котельная, на втором три спальни.\nУчасток огорожен, есть место для бани и теплицы.', features: ['Три спальни', 'Котельная', 'Участок огорожен'] },
    { id: 'demo-104', year: 1995, connection: 'Интернет, ТВ', region: 'Республика Марий Эл', type: 'flat', price: 3850000, rooms: 1, area: 38, living: 18, kitchen: 9, floor: 3, floors: 10, district: 'Сомбатхей', address: 'мкр. Сомбатхей', building: 'Панельный', renovation: 'Евроремонт', balcony: 'Балкон', bathroom: 'Совмещённый', view: 'Во двор', lift: 'Пассажирский', images: [IMG.bedroom, IMG.living, IMG.tower, IMG.whiteBlock], agent: 'sokolova', created: '2026-11-17',
      text: 'Однокомнатная квартира с ремонтом в Сомбатхее. Большая кухня 9 м², застеклённый балкон, рядом парк и торговый центр.' },
    { id: 'demo-105', year: 1965, connection: 'Интернет', region: 'Республика Марий Эл', type: 'flat', price: 7450000, rooms: 3, area: 76, living: 46, kitchen: 10, floor: 2, floors: 5, district: 'Центр', address: 'бульвар Чавайна', building: 'Кирпичный', renovation: 'Косметический', balcony: 'Балкон', bathroom: 'Раздельный', view: 'На бульвар', images: [IMG.living, IMG.tower, IMG.kitchen, IMG.smallRoom], agent: 'sokolova', created: '2026-11-12',
      text: 'Трёхкомнатная квартира на бульваре Чавайна, второй этаж пятиэтажного кирпичного дома. Две комнаты выходят на бульвар, одна — во двор.' },
    { id: 'demo-106', year: 2025, region: 'Республика Марий Эл', type: 'new', complex: 'zhk-9mkr', price: 3200000, rooms: 0, area: 27, kitchen: null, floor: 8, floors: 16, district: '9-й микрорайон', address: '9-й микрорайон', building: 'Монолитный', renovation: 'Без отделки', balcony: 'Лоджия', bathroom: 'Совмещённый', lift: 'Пассажирский', images: [IMG.whiteBlock, IMG.kitchen, IMG.bedroom, IMG.living], agent: null, created: '2026-11-10',
      text: 'Студия в новом доме 9-го микрорайона, без отделки — планировку можно сделать под себя.' },
    { id: 'demo-107', type: 'room', price: 1650000, rooms: 1, roomsTotal: 3, area: 18, floor: 4, floors: 9, district: 'Гомзово', address: 'ул. Строителей', building: 'Панельный', bathroom: 'Раздельный', images: [IMG.smallRoom, IMG.blueKitchen, IMG.whiteBlock, IMG.kitchen], agent: 'sokolova', created: '2026-11-08',
      text: 'Комната 18 м² в трёхкомнатной квартире. Кухня и санузел общие на двоих соседей.' },
    { id: 'demo-108', year: 1962, region: 'Республика Марий Эл', type: 'flat', price: 4100000, rooms: 2, area: 47, living: 29, kitchen: 6, floor: 1, floors: 5, district: 'Центр', address: 'Ленинский проспект', building: 'Кирпичный', renovation: 'Требует ремонта', bathroom: 'Совмещённый', view: 'Во двор', images: [IMG.blueKitchen, IMG.whiteBlock, IMG.kitchen, IMG.bedroom], agent: null, created: '2026-11-05',
      text: 'Двухкомнатная квартира на Ленинском проспекте, первый этаж, высокий цоколь. Квартира требует ремонта — цена это учитывает.' },
    { id: 'demo-109', type: 'flat', price: 5200000, rooms: 2, area: 54, living: 31, kitchen: 8, floor: 3, floors: 9, district: 'Центр', address: 'ул. Эшкинина', building: 'Панельный', renovation: 'Косметический', balcony: 'Лоджия', bathroom: 'Раздельный', lift: 'Пассажирский', images: [IMG.kitchen, IMG.bedroom, IMG.living, IMG.tower], agent: 'sokolova', created: '2026-11-03',
      text: 'Двухкомнатная квартира с лоджией на улице Эшкинина. Комнаты раздельные, в доме лифт.' },
    { id: 'demo-110', type: 'house', price: 8900000, area: 120, land: 6, floors: 2, district: 'Сомбатхей', address: 'Сомбатхей, частный сектор', material: 'Газобетон', heating: 'Газовое', utilities: ['Газ', 'Электричество', 'Центральный водопровод', 'Канализация'], images: [IMG.houseLilac, IMG.forestHouse, IMG.livingBrown, IMG.blueKitchen], agent: null, created: '2026-11-01',
      text: 'Дом 120 м² в черте города, все коммуникации центральные. На участке 6 соток навес для машины.' },
    { id: 'demo-111', type: 'flat', price: 3650000, rooms: 1, area: 36, living: 17, kitchen: 8, floor: 4, floors: 9, district: 'Центр', address: 'ул. Волкова', building: 'Панельный', renovation: 'Косметический', balcony: 'Балкон', bathroom: 'Совмещённый', images: [IMG.bedroom, IMG.living, IMG.tower, IMG.whiteBlock], agent: 'sokolova', created: '2026-10-29',
      text: 'Однокомнатная квартира на улице Волкова, рядом школа и рынок.' },
    { id: 'demo-112', type: 'new', complex: 'zhk-zarechny', price: 7100000, rooms: 3, area: 72, living: 41, kitchen: 12, floor: 8, floors: 17, district: 'Заречный', address: 'Заречный район', building: 'Монолитно-кирпичный', renovation: 'Чистовая отделка', balcony: 'Лоджия', bathroom: 'Раздельный', lift: 'Пассажирский и грузовой', images: [IMG.whiteBlock, IMG.nbSunset, IMG.kitchen, IMG.bedroom], agent: 'sokolova', created: '2026-10-27',
      text: 'Трёхкомнатная квартира в новом доме, две спальни и кухня-гостиная 12 м².' },
    { id: 'demo-113', type: 'flat', price: 3300000, rooms: 1, area: 34, living: 18, kitchen: 7, floor: 2, floors: 5, district: 'Гомзово', address: 'ул. Петрова', building: 'Кирпичный', renovation: 'Косметический', bathroom: 'Совмещённый', images: [IMG.livingBrown, IMG.bedroom, IMG.kitchen], agent: 'sokolova', created: '2026-10-25',
      text: 'Однокомнатная квартира в кирпичном доме в Гомзово.' },
    { id: 'demo-114', year: 2012, connection: 'Интернет, ТВ', region: 'Республика Марий Эл', type: 'flat', price: 8900000, rooms: 3, area: 88, living: 52, kitchen: 14, floor: 6, floors: 9, district: 'Центр', address: 'ул. Пушкина', building: 'Кирпичный', renovation: 'Дизайнерский', balcony: 'Два балкона', bathroom: 'Раздельный', view: 'На город', lift: 'Пассажирский', parking: 'Подземная', images: [IMG.living, IMG.livingBrown, IMG.kitchen, IMG.bedroom], agent: 'sokolova', created: '2026-10-22',
      text: 'Просторная трёхкомнатная квартира с дизайнерским ремонтом. Кухня 14 м², два балкона, место в подземном паркинге.' },
    { id: 'demo-115', type: 'flat', price: 2750000, rooms: 0, area: 24, kitchen: null, floor: 9, floors: 10, district: 'Дубки', address: 'мкр. Дубки', building: 'Панельный', renovation: 'Евроремонт', bathroom: 'Совмещённый', lift: 'Пассажирский', images: [IMG.smallRoom, IMG.blueKitchen, IMG.tower], agent: 'sokolova', created: '2026-10-20',
      text: 'Студия с ремонтом и встроенной кухней в Дубках.' },
    { id: 'demo-116', type: 'room', price: 1200000, rooms: 1, roomsTotal: 2, area: 14, floor: 2, floors: 5, district: 'Ширяйково', address: 'Ширяйково', building: 'Кирпичный', bathroom: 'Совмещённый', images: [IMG.smallRoom, IMG.kitchen], agent: null, created: '2026-10-18',
      text: 'Комната 14 м² в двухкомнатной квартире.' },
    { id: 'demo-117', year: 1958, connection: 'Интернет, ТВ', region: 'Республика Марий Эл', type: 'flat', price: 11500000, rooms: 4, area: 112, living: 70, kitchen: 15, floor: 3, floors: 5, district: 'Центр', address: 'Ленинский проспект', building: 'Кирпичный', renovation: 'Евроремонт', balcony: 'Балкон', bathroom: 'Два санузла', view: 'На набережную', images: [IMG.livingBrown, IMG.living, IMG.kitchen, IMG.bedroom, IMG.smallRoom], agent: 'sokolova', created: '2026-10-15',
      text: 'Четырёхкомнатная квартира с двумя санузлами, окна гостиной выходят на набережную.' },
    { id: 'demo-118', type: 'new', complex: 'zhk-sombathey', price: 4300000, rooms: 1, area: 40, living: 18, kitchen: 11, floor: 5, floors: 12, district: 'Сомбатхей', address: 'мкр. Сомбатхей', building: 'Монолитный', renovation: 'Чистовая отделка', balcony: 'Лоджия', bathroom: 'Совмещённый', lift: 'Пассажирский', images: [IMG.nbGreen, IMG.balconies, IMG.living, IMG.kitchen], agent: 'sokolova', created: '2026-10-12',
      text: 'Однокомнатная квартира с кухней 11 м² в новом доме в Сомбатхее.' },
    { id: 'demo-119', city: 'Медведевский район', region: 'Республика Марий Эл', type: 'house', price: 6400000, area: 96, land: 12, floors: 1, district: 'Пригород', address: 'Медведевский район', material: 'Брус', heating: 'Электрическое', utilities: ['Электричество', 'Скважина', 'Септик'], images: [IMG.houseWhite, IMG.houseWood, IMG.livingBrown], agent: null, created: '2026-10-10',
      text: 'Одноэтажный дом из бруса на участке 12 соток. Газ проходит по улице, подключение не выполнено.' },
    { id: 'demo-120', city: 'Медведевский район', region: 'Республика Марий Эл', type: 'land', price: 950000, land: 10, landUse: 'ИЖС', district: 'Пригород', address: 'Медведевский район', utilities: ['Электричество по границе участка'], images: [], agent: null, created: '2026-10-08',
      text: 'Ровный участок 10 соток под ИЖС, подъезд круглый год.' },
    { id: 'demo-121', city: 'Медведевский район', region: 'Республика Марий Эл', type: 'land', price: 1350000, land: 15, landUse: 'ИЖС', district: 'Пригород', address: 'Медведевский район', utilities: ['Газ по улице', 'Электричество'], images: [], agent: null, created: '2026-10-05',
      text: 'Участок 15 соток под ИЖС в жилом посёлке.' },
    { id: 'demo-122', type: 'flat', price: 4950000, rooms: 2, area: 52, living: 30, kitchen: 8, floor: 7, floors: 9, district: '9-й микрорайон', address: '9-й микрорайон', building: 'Панельный', renovation: 'Косметический', balcony: 'Лоджия', bathroom: 'Раздельный', lift: 'Пассажирский', images: [IMG.bedroom, IMG.kitchen, IMG.whiteBlock], agent: 'sokolova', created: '2026-10-02',
      text: 'Двухкомнатная квартира на седьмом этаже, лоджия выходит на восток.' },
    { id: 'demo-123', type: 'house', price: 12500000, area: 168, land: 10, floors: 2, district: 'Ширяйково', address: 'Ширяйково', material: 'Кирпич', heating: 'Газовое', utilities: ['Газ', 'Электричество', 'Центральный водопровод', 'Канализация'], images: [IMG.houseWood, IMG.forestHouse, IMG.livingBrown, IMG.kitchen], agent: null, created: '2026-09-28',
      text: 'Кирпичный дом 168 м² с гаражом на участке 10 соток.' },
    { id: 'demo-124', type: 'flat', price: 5600000, rooms: 2, area: 56, living: 31, kitchen: 10, floor: 4, floors: 10, district: 'Заречный', address: 'Заречный район', building: 'Панельный', renovation: 'Евроремонт', balcony: 'Балкон', bathroom: 'Раздельный', lift: 'Пассажирский', images: [IMG.living, IMG.blueKitchen, IMG.bedroom], agent: 'sokolova', created: '2026-09-25',
      text: 'Двухкомнатная квартира с ремонтом в Заречном районе.' },
    // Бани — демо-объекты для вкладки «Бани» (PLACEHOLDER: формат раздела и источник данных клиент ещё не подтвердил)
    { id: 'demo-125', city: 'Медведевский район', region: 'Республика Марий Эл', type: 'banya', price: 1450000, area: 24, land: 6, district: 'Пригород', address: 'Медведевский район', material: 'Брус', heating: 'Дровяная печь', utilities: ['Электричество', 'Скважина'], images: [], agent: null, created: '2026-11-22',
      text: 'Баня 24 м² на участке 6 соток: парная, моечная и комната отдыха с большим окном. Можно использовать как гостевой дом на лето.', features: ['Парная, моечная, комната отдыха', 'Печь-каменка'] },
    { id: 'demo-126', city: 'Кокшайск', region: 'Республика Марий Эл', type: 'banya', price: 2300000, area: 36, land: 8, district: 'Пригород', address: 'Кокшайск', material: 'Оцилиндрованное бревно', heating: 'Дровяная печь', utilities: ['Электричество', 'Скважина', 'Септик'], images: [], agent: null, created: '2026-11-19',
      text: 'Баня из бревна у воды, 36 м², на участке 8 соток. Терраса, парная и комната отдыха.', features: ['Терраса', 'Рядом река'] },
    { id: 'demo-127', city: 'Медведевский район', region: 'Республика Марий Эл', type: 'banya', price: 690000, area: 9, district: 'Пригород', address: 'Медведевский район', material: 'Кедр', heating: 'Электрокаменка', images: [], agent: null, created: '2026-11-14',
      text: 'Готовая баня-бочка 9 м² с доставкой и установкой на вашем участке.', features: ['Доставка и установка', 'Без фундамента'] },
  ];

  // ЖК. Застройщик, срок сдачи и класс не заполнены: данных нет, интерфейс эти поля не показывает.
  // Схема дома (ТЗ, п. 9): корпуса → подъезды → этажи → квартиры со статусами. Структура ниже — демонстрационная,
  // квартиры генерируются из неё детерминированно; в рабочей версии корпуса и квартиры заводят в админке,
  // а статусы (free / reserved / sold / not_sale) обновляют вручную. PLACEHOLDER: названия ЖК — рабочие, по району.
  const PLAN = { 0: 'plan-studio', 1: 'plan-1k', 2: 'plan-2k', 3: 'plan-3k' };
  const AREA = { 0: 26.5, 1: 38.5, 2: 58, 3: 74 };
  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  function buildApartments(c) {
    const list = [];
    c.buildings.forEach((b) => {
      for (let e = 1; e <= b.entrances; e += 1) {
        for (let f = 1; f <= b.floors; f += 1) {
          b.layout.forEach((rooms, i) => {
            const id = `${c.id}-${b.id}-${e}-${f}-${i + 1}`;
            const r = hash(id);
            const num = (e - 1) * b.floors * b.layout.length + (f - 1) * b.layout.length + i + 1;
            const area = Math.round((AREA[rooms] + (hash(id + 'a') - 0.5) * 4) * 10) / 10;
            const status = r < 0.5 ? 'free' : r < 0.62 ? 'reserved' : r < 0.88 ? 'sold' : 'not_sale';
            // цена: за м² дороже с этажом и в маленьких квартирах
            const sqm = c.sqm * (1 + (f - 1) * 0.006) * (rooms === 0 ? 1.08 : rooms === 1 ? 1.03 : 1);
            list.push({ id, num, building: b.id, entrance: e, floor: f, pos: i + 1, rooms, area, price: Math.round(area * sqm / 10000) * 10000, status, plan: PLAN[rooms] });
          });
        }
      }
    });
    return list;
  }
  const complexes = [
    { id: 'zhk-zarechny', name: 'Новый дом в Заречном', district: 'Заречный', address: 'Заречный район', developer: null, deadline: null, cls: null, buildingType: 'Монолитно-кирпичный', sqm: 112000,
      images: [IMG.nbSunset, IMG.nbGreen, IMG.balconies, IMG.whiteBlock, IMG.nbGlass, U.brickBlock, U.kitchenLiving, U.livingModern, U.bedroom, U.bathroom],
      text: 'Квартал в Заречном районе: несколько домов вокруг общего двора с дорожками и озеленением. В продаже квартиры от студий до трёхкомнатных.\nСпециалист офиса покажет квартиры, расскажет о сделке и поможет с ипотекой.',
      features: ['Двор без машин', 'Детская и спортивная площадки', 'Отделка в части квартир'], nearby: ['Школа и детский сад в районе', 'Набережная Малой Кокшаги', 'Магазины на первых этажах'],
      buildings: [
        { id: 'k1', name: 'Корпус 1', floors: 9, entrances: 3, layout: [1, 2, 3, 0] },
        { id: 'k2', name: 'Корпус 2', floors: 7, entrances: 2, layout: [2, 1, 1, 2] },
      ] },
    { id: 'zhk-sombathey', name: 'Дом у парка в Сомбатхее', district: 'Сомбатхей', address: 'мкр. Сомбатхей', developer: null, deadline: null, cls: null, buildingType: 'Кирпичный', sqm: 106000,
      images: [IMG.nbGreen, IMG.balconies, IMG.nbGlass, IMG.newbuild, U.ruBrick, U.livingWhite, U.dining, U.bathroom],
      text: 'Кирпичный дом в Сомбатхее рядом с парком. Квартиры с чистовой отделкой и лоджиями.',
      features: ['Чистовая отделка', 'Лоджии во всех квартирах'], nearby: ['Парк в пешей доступности', 'Торговый центр'],
      buildings: [
        { id: 'k1', name: 'Корпус 1', floors: 7, entrances: 2, layout: [1, 2, 3] },
      ] },
    { id: 'zhk-9mkr', name: 'Дом в 9-м микрорайоне', district: '9-й микрорайон', address: '9-й микрорайон', developer: null, deadline: null, cls: null, buildingType: 'Монолитный', sqm: 104000,
      images: [IMG.whiteBlock, IMG.newbuild, IMG.nbGlass, U.darkTower, U.ruHighrise, U.livingBright, U.bathroom],
      text: 'Монолитный дом в 9-м микрорайоне. Квартиры без отделки: планировку можно сделать под себя.',
      features: ['Квартиры без отделки'], nearby: ['Школа и поликлиника в микрорайоне'],
      buildings: [
        { id: 'k1', name: 'Корпус 1', floors: 12, entrances: 1, layout: [0, 1, 2, 1] },
      ] },
  ];
  complexes.forEach((c) => { c.apartments = buildApartments(c); });
  objects.forEach((o) => { if (EXTRA[o.id]) o.images = o.images.concat(EXTRA[o.id]); });

  objects.forEach((o) => { if (!o.geo && GEO[o.district]) o.geo = GEO[o.district]; });
  complexes.forEach((c) => { if (!c.geo && GEO[c.district]) c.geo = GEO[c.district]; });

  window.PL_DATA = { objects, complexes, agents, office, districts: Object.keys(GEO) };
})();
