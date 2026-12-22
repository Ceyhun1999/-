/* Единый слой данных каталога «Полезные люди».
   PLACEHOLDER: все записи ниже — демонстрационные, не реальные предложения агентства.
   В рабочей версии:
   - objects   — импорт из XML-фида BISHOP (offer/@internal-id → id), фото по внешним URL;
                 поля названы по смыслу тегов фида (area/living-space/kitchen-space, floor/floors-total,
                 building-type, renovation, balcony, bathroom-unit, window-view, location/*, sales-agent/*).
                 Спорные значения фида (lift=0, bathroom-unit=2) не трактуются, пока BISHOP не даст спецификацию.
   - complexes — ручной ввод через админку (ЖК не приходят из CRM): дома и планировки, без отдельных квартир и статусов.
   - projects  — проекты строительства домов и бань, ручной ввод через админку (раздел «Строительство»).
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
    "vasileva": {"id": "vasileva", "name": "Ирина Васильева", "role": "Руководитель", "photo": "assets/img/agents/vasileva.webp", "phone": "+7 917 701-40-46", "tel": "+79177014046", "url": "agent-vasileva.html"},
    "kozhina": {"id": "kozhina", "name": "Светлана Кожина", "role": "Администратор и ипотечный брокер", "photo": "assets/img/agents/kozhina.webp", "phone": "+7 927 882-79-04", "tel": "+79278827904", "url": "agent-kozhina.html"},
    "gabova": {"id": "gabova", "name": "Мария Габова", "role": "Юрист", "photo": "assets/img/agents/gabova.webp", "phone": "+7 962 588-79-04", "tel": "+79625887904", "url": "agent-gabova.html"},
    "ablinova": {"id": "ablinova", "name": "Наталия Аблинова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/ablinova.webp", "phone": "+7 917 719-08-19", "tel": "+79177190819", "url": "agent-ablinova.html"},
    "alimova-nyu": {"id": "alimova-nyu", "name": "Наталья Алимова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/alimova-nyu.webp", "phone": "+7 917 707-68-33", "tel": "+79177076833", "url": "agent-alimova-nyu.html"},
    "andryushchenko": {"id": "andryushchenko", "name": "Надежда Андрющенко", "role": "Специалист по недвижимости", "photo": "assets/img/agents/andryushchenko.webp", "phone": "+7 927 886-66-67", "tel": "+79278866667", "url": "agent-andryushchenko.html"},
    "belovalova": {"id": "belovalova", "name": "Ирина Беловалова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/belovalova.webp", "phone": "+7 927 888-56-77", "tel": "+79278885677", "url": "agent-belovalova.html"},
    "vichuzhanina": {"id": "vichuzhanina", "name": "Анна Вичужанина", "role": "Специалист по недвижимости", "photo": "assets/img/agents/vichuzhanina.webp", "phone": "+7 905 379-38-78", "tel": "+79053793878", "url": "agent-vichuzhanina.html"},
    "davydova": {"id": "davydova", "name": "Лилия Давыдова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/davydova.webp", "phone": "+7 919 419-56-55", "tel": "+79194195655", "url": "agent-davydova.html"},
    "zagaynova": {"id": "zagaynova", "name": "Любовь Загайнова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/zagaynova.webp", "phone": "+7 987 718-68-01", "tel": "+79877186801", "url": "agent-zagaynova.html"},
    "ivanova": {"id": "ivanova", "name": "Ольга Иванова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/ivanova.webp", "phone": "+7 987 703-75-18", "tel": "+79877037518", "url": "agent-ivanova.html"},
    "kalmykova": {"id": "kalmykova", "name": "Ирина Калмыкова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/kalmykova.webp", "phone": "+7 987 701-31-00", "tel": "+79877013100", "url": "agent-kalmykova.html"},
    "komarova": {"id": "komarova", "name": "Ирина Комарова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/komarova.webp", "phone": "+7 987 734-95-08", "tel": "+79877349508", "url": "agent-komarova.html"},
    "kornilova": {"id": "kornilova", "name": "Елена Корнилова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/kornilova.webp", "phone": "+7 987 708-41-05", "tel": "+79877084105", "url": "agent-kornilova.html"},
    "marasanova": {"id": "marasanova", "name": "Татьяна Марасанова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/marasanova.webp", "phone": "+7 964 864-88-45", "tel": "+79648648845", "url": "agent-marasanova.html"},
    "pankov": {"id": "pankov", "name": "Олег Панков", "role": "Специалист по недвижимости", "photo": "assets/img/agents/pankov.webp", "phone": "+7 917 706-53-58", "tel": "+79177065358", "url": "agent-pankov.html"},
    "polushina": {"id": "polushina", "name": "Ирина Полушина", "role": "Специалист по недвижимости", "photo": "assets/img/agents/polushina.webp", "phone": "+7 902 329-73-05", "tel": "+79023297305", "url": "agent-polushina.html"},
    "retina": {"id": "retina", "name": "Татьяна Ретина", "role": "Специалист по недвижимости", "photo": "assets/img/agents/retina.webp", "phone": "+7 902 325-25-53", "tel": "+79023252553", "url": "agent-retina.html"},
    "romanova": {"id": "romanova", "name": "Наталья Романова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/romanova.webp", "phone": "+7 919 418-18-05", "tel": "+79194181805", "url": "agent-romanova.html"},
    "smirnova": {"id": "smirnova", "name": "Нина Смирнова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/smirnova.webp", "phone": "+7 987 712-12-15", "tel": "+79877121215", "url": "agent-smirnova.html"},
    "sredina": {"id": "sredina", "name": "Анна Средина", "role": "Специалист по недвижимости", "photo": "assets/img/agents/sredina.webp", "phone": "+7 987 724-91-58", "tel": "+79877249158", "url": "agent-sredina.html"},
    "teterina": {"id": "teterina", "name": "Ирина Тетерина", "role": "Специалист по недвижимости", "photo": "assets/img/agents/teterina.webp", "phone": "+7 917 704-74-87", "tel": "+79177047487", "url": "agent-teterina.html"},
    "unzhakova": {"id": "unzhakova", "name": "Ирина Унжакова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/unzhakova.webp", "phone": "+7 987 702-48-24", "tel": "+79877024824", "url": "agent-unzhakova.html"},
    "shtoyko": {"id": "shtoyko", "name": "Константин Штойко", "role": "Специалист по недвижимости", "photo": "assets/img/agents/shtoyko.webp", "phone": "+7 927 879-31-71", "tel": "+79278793171", "url": "agent-shtoyko.html"},
    "yagovkina": {"id": "yagovkina", "name": "Ольга Яговкина", "role": "Специалист по недвижимости", "photo": "assets/img/agents/yagovkina.webp", "phone": "+7 937 939-63-05", "tel": "+79379396305", "url": "agent-yagovkina.html"},
    "yalalieva": {"id": "yalalieva", "name": "Альфия Ялалиева", "role": "Специалист по недвижимости", "photo": "assets/img/agents/yalalieva.webp", "phone": "+7 987 710-75-82", "tel": "+79877107582", "url": "agent-yalalieva.html"},
    "alimova-na": {"id": "alimova-na", "name": "Наталья Алимова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/alimova-na.webp", "phone": "+7 967 757-96-09", "tel": "+79677579609", "url": "agent-alimova-na.html"},
    "bruhal": {"id": "bruhal", "name": "Елена Брухаль", "role": "Специалист по недвижимости", "photo": "assets/img/agents/bruhal.webp", "phone": "+7 902 744-11-00", "tel": "+79027441100", "url": "agent-bruhal.html"},
    "engisaeva": {"id": "engisaeva", "name": "Ольга Енгисаева", "role": "Специалист по недвижимости", "photo": "assets/img/agents/engisaeva.webp", "phone": "+7 964 864-64-46", "tel": "+79648646446", "url": "agent-engisaeva.html"},
    "kuklina": {"id": "kuklina", "name": "Ольга Куклина", "role": "Специалист по недвижимости", "photo": "assets/img/agents/kuklina.webp", "phone": "+7 917 713-20-28", "tel": "+79177132028", "url": "agent-kuklina.html"},
    "ladina": {"id": "ladina", "name": "Алия Ладина", "role": "Специалист по недвижимости", "photo": "assets/img/agents/ladina.webp", "phone": "+7 917 712-79-80", "tel": "+79177127980", "url": "agent-ladina.html"},
    "oleshkina": {"id": "oleshkina", "name": "Татьяна Олешкина", "role": "Специалист по недвижимости", "photo": "assets/img/agents/oleshkina.webp", "phone": "+7 902 326-88-58", "tel": "+79023268858", "url": "agent-oleshkina.html"},
    "orekhova": {"id": "orekhova", "name": "Татьяна Орехова", "role": "Специалист по недвижимости", "photo": "assets/img/agents/orekhova.webp", "phone": "+7 917 710-71-76", "tel": "+79177107176", "url": "agent-orekhova.html"},
    "rozhenkov": {"id": "rozhenkov", "name": "Михаил Роженков", "role": "Специалист по недвижимости", "photo": "assets/img/agents/rozhenkov.webp", "phone": "+7 902 735-43-73", "tel": "+79027354373", "url": "agent-rozhenkov.html"},
    "fedkina": {"id": "fedkina", "name": "Наталия Федькина", "role": "Специалист по недвижимости", "photo": "assets/img/agents/fedkina.webp", "phone": "+7 902 430-30-88", "tel": "+79024303088", "url": "agent-fedkina.html"},
  };

  // Контакт офиса — для объектов без сопоставленного агента и для ручных разделов (дома, ЖК).
  const office = { name: 'Офис «Полезные люди»', role: 'Йошкар-Ола, ул. Комсомольская, 120', phone: '+7 917 701-40-46', tel: '+79177014046' };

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
    // Коммерческая недвижимость и гаражи — типы выгрузки CRM (ответ заказчика на вопрос 1, 2026-12-11). PLACEHOLDER: демо-записи
    { id: 'demo-128', type: 'commercial', purpose: 'Офисное помещение', price: 5400000, area: 64, floor: 1, floors: 5, district: 'Центр', address: 'ул. Комсомольская', images: [], agent: 'sokolova', created: '2026-11-21',
      text: 'Помещение 64 м² на первом этаже с отдельным входом с улицы. Подходит под офис или салон услуг.' },
    { id: 'demo-129', type: 'commercial', purpose: 'Торговое помещение', price: 9200000, area: 118, floor: 1, floors: 9, district: 'Заречный', address: 'Заречный район', images: [], agent: null, created: '2026-11-09',
      text: 'Торговое помещение 118 м² на первом этаже жилого дома, витринные окна.' },
    { id: 'demo-130', type: 'garage', price: 450000, area: 22, district: 'Гомзово', address: 'ГСК в Гомзово', material: 'Кирпич', images: [], agent: null, created: '2026-11-16',
      text: 'Кирпичный гараж 22 м² со смотровой ямой и погребом, есть электричество.' },
    { id: 'demo-131', type: 'garage', price: 690000, area: 28, district: 'Центр', address: 'ГСК у ул. Волкова', material: 'Кирпич', images: [], agent: 'sokolova', created: '2026-10-30',
      text: 'Гараж 28 м² в охраняемом кооперативе.' },
  ];

  // ЖК — ручной ввод в админке (ответ заказчика на вопросы 5–9, 2026-12-11). Шахматки и статусов отдельных квартир нет:
  // ЖК → дома (позиции) → планировки. Каждую квартиру не заводят и не отслеживают.
  // Поля ЖК: город, название, адрес, застройщик (необязательно; ссылки на сайт застройщика нет), описание, фото с подписями, видео (необязательно),
  // условия покупки (true — доступно, false — нет), акции и скидки (текст), инфраструктура рядом для карты.
  // Поля дома: название, этажность, срок сдачи, класс жилья, парковка, описание, планировки.
  // Поля планировки: схема (фото), комнаты, общая площадь, вид отделки, цена «от».
  // PLACEHOLDER: все ЖК, дома, цены, акции и объекты рядом — демонстрационные; названия ЖК — рабочие, по району.
  const FINISH = { none: 'Без отделки', pre: 'Предчистовая', full: 'Чистовая' };
  const PLAN = { 0: 'plan-studio', 1: 'plan-1k', 2: 'plan-2k', 3: 'plan-3k' };
  const pl = (id, rooms, area, finish, price) => ({ id, rooms, area, finish: FINISH[finish], price, plan: PLAN[Math.min(rooms, 3)] });
  // Фото и видео ЖК — одна лента. Видео: { ...IMG.x (обложка), alt: 'подпись', video: 'ссылка на .mp4 или ссылка для встраивания VK Видео / Rutube' }.
  // poi: инфраструктура рядом — type из POI в catalog.js (school, kids, bus, shop, park, med), название, время пешком, сдвиг от точки ЖК.
  const complexes = [
    { id: 'zhk-zarechny', name: 'Новый дом в Заречном', city: 'Йошкар-Ола', district: 'Заречный', address: 'Заречный район', developer: null,
      images: [
        { ...IMG.nbSunset, alt: 'Двор комплекса на закате: дома, дорожки и озеленение' },
        { ...IMG.nbGreen, alt: 'Дом 1 со стороны улицы' },
        { ...IMG.balconies, alt: 'Фасад с балконами' },
        { ...U.kitchenLiving, alt: 'Кухня-гостиная в квартире с чистовой отделкой' },
        { ...U.bathroom, alt: 'Санузел с чистовой отделкой' },
      ],
      text: 'Квартал в Заречном районе: два дома вокруг общего двора с дорожками и озеленением.\nВ продаже студии и квартиры до трёх комнат, часть — с чистовой отделкой.',
      features: ['Двор без машин', 'Детская и спортивная площадки', 'Лифты в каждом подъезде'],
      conditions: { base: true, family: true, it: true, military: false, tranche: true, installment: false, tradein: true },
      promo: 'Скидка 3% при полной оплате до 31 декабря.\nПри покупке по семейной ипотеке — кладовая в подарок.',
      houses: [
        { id: 'd1', name: 'Дом 1', floors: 9, deadline: 'IV квартал 2026', cls: 'Комфорт', parking: 'Открытая парковка во дворе',
          text: 'Девятиэтажный дом с видом на набережную. Сдача в конце 2026 года.',
          plans: [pl('d1-s', 0, 26.5, 'none', 2980000), pl('d1-1', 1, 38.5, 'pre', 4220000), pl('d1-2', 2, 58, 'full', 6290000), pl('d1-3', 3, 74, 'full', 8110000)] },
        { id: 'd2', name: 'Дом 2', floors: 7, deadline: 'II квартал 2027', cls: 'Комфорт', parking: 'Подземный паркинг',
          text: 'Семиэтажный дом в глубине квартала, рядом с детской площадкой.',
          plans: [pl('d2-1', 1, 36.5, 'none', 3890000), pl('d2-1b', 1, 41, 'pre', 4390000), pl('d2-2', 2, 56, 'pre', 5950000)] },
      ],
      poi: [['school', 'Школа', '8 минут пешком', [0.0042, -0.0051]], ['kids', 'Детский сад', '5 минут пешком', [-0.0026, 0.0038]],
        ['shop', 'Супермаркет', '3 минуты пешком', [0.0012, 0.0024]], ['park', 'Набережная Малой Кокшаги', '10 минут пешком', [0.0068, 0.0012]], ['med', 'Поликлиника', '12 минут пешком', [-0.0058, -0.0047]],
        ['bus', 'Остановка автобуса', '4 минуты пешком', [-0.0018, -0.0031]], ['kids', 'Детский сад', '9 минут пешком', [0.0051, 0.0042]]] },
    { id: 'zhk-sombathey', name: 'Дом у парка в Сомбатхее', city: 'Йошкар-Ола', district: 'Сомбатхей', address: 'мкр. Сомбатхей', developer: null,
      images: [
        { ...IMG.nbGreen, alt: 'Кирпичный дом среди деревьев' },
        { ...IMG.nbGlass, alt: 'Лоджии со стеклянным ограждением' },
        { ...U.livingWhite, alt: 'Гостиная в квартире с чистовой отделкой' },
        { ...U.dining, alt: 'Обеденная зона у окна' },
      ],
      text: 'Кирпичный дом в Сомбатхее рядом с парком. Все квартиры — с лоджиями и чистовой отделкой.',
      features: ['Чистовая отделка', 'Лоджии во всех квартирах'],
      conditions: { base: true, family: true, it: false, military: true, tranche: false, installment: true, tradein: false },
      promo: '',
      houses: [
        { id: 'd1', name: 'Дом 1', floors: 7, deadline: 'Дом сдан', cls: 'Комфорт', parking: 'Открытая парковка',
          text: 'Дом сдан, можно сразу делать ремонт и въезжать.',
          plans: [pl('s-1', 1, 36.6, 'full', 4130000), pl('s-2', 2, 56.7, 'full', 6150000), pl('s-3', 3, 72.8, 'full', 7820000)] },
      ],
      poi: [['park', 'Парк', '2 минуты пешком', [0.0021, -0.0035]], ['shop', 'Торговый центр', '7 минут пешком', [-0.0039, 0.0044]], ['school', 'Школа', '9 минут пешком', [0.0049, 0.0031]], ['bus', 'Остановка автобуса', '3 минуты пешком', [-0.0016, -0.0022]]] },
    { id: 'zhk-9mkr', name: 'Дом в 9-м микрорайоне', city: 'Йошкар-Ола', district: '9-й микрорайон', address: '9-й микрорайон', developer: null,
      images: [
        { ...IMG.whiteBlock, alt: 'Белый монолитный дом с балконами' },
        { ...IMG.newbuild, alt: 'Дом со стороны двора' },
        { ...U.livingBright, alt: 'Квартира без отделки: свободная планировка' },
      ],
      text: 'Монолитный дом в 9-м микрорайоне. Квартиры без отделки — планировку можно сделать под себя.',
      features: ['Квартиры без отделки', 'Высокие потолки'],
      conditions: { base: true, family: true, it: true, military: false, tranche: false, installment: true, tradein: true },
      promo: 'Рассрочка без переплаты до конца строительства при первом взносе от 30%.',
      houses: [
        { id: 'd1', name: 'Дом 1', floors: 12, deadline: 'III квартал 2027', cls: 'Комфорт', parking: 'Наземная парковка',
          text: 'Двенадцатиэтажный монолитный дом.',
          plans: [pl('m-s', 0, 24.6, 'none', 2830000), pl('m-1', 1, 36.7, 'none', 4040000), pl('m-2', 2, 56.1, 'none', 5980000)] },
      ],
      poi: [['school', 'Школа', '6 минут пешком', [0.0031, 0.0042]], ['kids', 'Детский сад', '4 минуты пешком', [-0.0022, -0.0029]], ['med', 'Поликлиника', '8 минут пешком', [0.0047, -0.0038]], ['shop', 'Супермаркет', '2 минуты пешком', [-0.0012, 0.0019]], ['bus', 'Остановка автобуса', '3 минуты пешком', [0.0019, -0.0012]]] },
  ];
  // Сводные значения для списков и карточек
  complexes.forEach((c) => {
    c.plans = c.houses.flatMap((h) => h.plans.map((p) => ({ ...p, house: h.id })));
  });

  // Строительство: проекты домов и бань под ключ (ответы заказчика на вопросы 4, 11 и блок «Строительство ИЖС», 2026-12-11).
  // Заводятся вручную в админке; готовые дома и бани здесь не продаются. PLACEHOLDER: все проекты, цены и сроки — демонстрационные.
  // Поля проекта: подрядчик (developer — название) и гарантия на строительство (warranty — срок); оба поля необязательны, пусто — строки нет, площадь, этажность, материал стен, фундамент, гараж, описание, фото,
  // схема планировки (plan: [файл, подпись]), условия покупки (conditions — как у ЖК), виды отделки (finish).
  // finish — от одного до четырёх видов, всегда по порядку работ: rough → prefinal → final → reno («С ремонтом», заказчик, 2026-12-15). У каждого: цена «от», срок в месяцах (months),
  // works — что добавляется к предыдущему виду, image — картинка комплектации (необязательно). Если вид один, вкладок на странице нет.
  const W = {
    walls: ['Окна и входная дверь', 'Кровля с утеплением и водостоком'],
    pre: ['Выровненные стены и потолки', 'Стяжка пола', 'Разводка электрики, водопровода и отопления'],
    reno: ['Кухонный гарнитур, холодильник, плита и вытяжка', 'Шкафы в прихожей и спальнях', 'Диван, кровати и обеденная группа', 'Мебель и зеркало в санузле', 'Светильники, шторы и карнизы'],
    fin: ['Напольные покрытия и плитка в санузле', 'Отделка стен и потолков', 'Межкомнатные двери', 'Сантехника, розетки и светильники'],
    bath: ['Парная с отделкой из дерева и полками', 'Печь и дымоход', 'Полы со сливом в моечной', 'Электрика и светильники'],
  };
  const base = (foundation, walls) => [foundation, walls, ...W.walls];
  // PLACEHOLDER: подрядчики «Кокшага Дом» и «Заречный сруб», сроки гарантии, цены и составы работ ВЫМЫШЛЕНЫ (указание владельца, 2026-12-15) — до запуска заменить данными заказчика
  const projects = [
    { id: 'pr-house-96', kind: 'house', name: 'Одноэтажный дом с террасой', developer: '«Кокшага Дом»', warranty: '5 лет', area: 96, floors: 1, material: 'Газобетон', foundation: 'Монолитная плита', garage: false,
      text: 'Дом без лестниц: кухня-гостиная с выходом на террасу, две спальни и отдельная котельная.', plan: ['plan-house-1-terrace', 'Планировка: один этаж и терраса'],
      conditions: { base: true, family: true, it: true, military: true, tranche: false, installment: true, tradein: true },
      finish: [
        { type: 'rough', price: 4900000, months: 4, works: base('Фундамент: монолитная плита', 'Стены из газобетона') },
        { type: 'prefinal', price: 5900000, months: 5, works: W.pre },
        { type: 'final', price: 7100000, months: 7, works: W.fin },
        { type: 'reno', price: 8300000, months: 8, works: W.reno, image: { ...U.kitchenLiving, alt: 'Пример кухни-гостиной с ремонтом' } },
      ], images: [IMG.houseWhite, U.woodHouseField] },
    { id: 'pr-house-120', kind: 'house', name: 'Дом в два этажа для семьи', developer: '«Кокшага Дом»', warranty: '5 лет', area: 120, floors: 2, material: 'Газобетон', foundation: 'Ленточный', garage: false,
      text: 'Общие комнаты на первом этаже, спальни на втором. Санузел есть на каждом этаже.', plan: ['plan-house-2', 'Планировка: первый и второй этаж'],
      conditions: { base: true, family: true, it: true, military: true, tranche: false, installment: true, tradein: true },
      finish: [
        { type: 'rough', price: 6300000, months: 5, works: base('Ленточный фундамент', 'Стены из газобетона и перекрытия') },
        { type: 'prefinal', price: 7500000, months: 7, works: W.pre },
        { type: 'final', price: 9000000, months: 9, works: W.fin },
        { type: 'reno', price: 10600000, months: 10, works: W.reno, image: { ...U.livingModern, alt: 'Пример гостиной с ремонтом' } },
      ], images: [IMG.forestHouse, U.treeHouse] },
    { id: 'pr-house-142', kind: 'house', name: 'Кирпичный дом с гаражом', developer: '«Кокшага Дом»', warranty: '7 лет', area: 142, floors: 2, material: 'Кирпич', foundation: 'Ленточный', garage: true,
      text: 'Кирпичный дом с гаражом на первом этаже. Спальни — на втором.', plan: ['plan-house-2-garage', 'Планировка: первый этаж с гаражом и второй этаж'],
      conditions: { base: true, family: true, it: false, military: true, tranche: false, installment: false, tradein: true },
      finish: [
        { type: 'rough', price: 8700000, months: 7, works: base('Ленточный фундамент', 'Кирпичные стены и перекрытия') },
        { type: 'final', price: 12400000, months: 11, works: [...W.pre, ...W.fin] },
        { type: 'reno', price: 14500000, months: 12, works: W.reno, image: { ...U.fireplace, alt: 'Пример гостиной с ремонтом' } },
      ], images: [U.brickHouse, IMG.houseLilac] },
    { id: 'pr-house-84', kind: 'house', name: 'Каркасный дом для дачи', developer: '«Кокшага Дом»', warranty: '3 года', area: 84, floors: 1, material: 'Каркас', foundation: 'Свайно-винтовой', garage: false,
      text: 'Компактный одноэтажный дом, который строится быстрее каменного.', plan: ['plan-house-1', 'Планировка: один этаж'],
      conditions: { base: true, family: true, it: false, military: false, tranche: false, installment: true, tradein: false },
      finish: [
        { type: 'rough', price: 3600000, months: 3, works: base('Свайно-винтовой фундамент', 'Каркасные стены с утеплением') },
        { type: 'prefinal', price: 4300000, months: 4, works: W.pre },
      ], images: [IMG.houseWood, U.cabin] },
    { id: 'pr-house-108', kind: 'house', name: 'Одноэтажный дом с верандой', developer: '«Кокшага Дом»', warranty: '5 лет', area: 108, floors: 1, material: 'Брус', foundation: 'Ленточный', garage: false,
      text: 'Дом из бруса с верандой и выходом в сад. Все комнаты на одном этаже.', plan: ['plan-house-1-terrace', 'Планировка: один этаж и веранда'],
      conditions: { base: true, family: true, it: false, military: true, tranche: false, installment: true, tradein: true },
      finish: [
        { type: 'rough', price: 5400000, months: 4, works: base('Ленточный фундамент', 'Стены из бруса') },
        { type: 'final', price: 7900000, months: 7, works: [...W.pre, ...W.fin] },
      ], images: [U.smallHouse, U.lounge] },
    { id: 'pr-house-168', kind: 'house', name: 'Большой дом с гаражом', developer: '«Кокшага Дом»', warranty: '7 лет', area: 168, floors: 2, material: 'Кирпич', foundation: 'Монолитная плита', garage: true,
      text: 'Просторный дом для большой семьи: гараж и общие комнаты внизу, спальни наверху.', plan: ['plan-house-2-garage', 'Планировка: первый этаж с гаражом и второй этаж'],
      conditions: { base: true, family: true, it: true, military: true, tranche: false, installment: false, tradein: true },
      finish: [
        { type: 'rough', price: 10200000, months: 8, works: base('Фундамент: монолитная плита', 'Кирпичные стены и перекрытия') },
        { type: 'prefinal', price: 12300000, months: 10, works: W.pre },
        { type: 'final', price: 14800000, months: 12, works: W.fin },
      ], images: [U.brickGarage, U.livingGallery] },
    { id: 'pr-banya-24', kind: 'banya', name: 'Баня с комнатой отдыха', developer: '«Заречный сруб»', warranty: '2 года', area: 24, floors: 1, material: 'Брус', foundation: 'Свайно-винтовой', garage: false,
      text: 'Комната отдыха, моечная и парная — раздельно.', plan: ['plan-banya', 'Планировка: комната отдыха, моечная и парная'],
      conditions: { base: false, family: false, it: false, military: false, tranche: false, installment: true, tradein: false },
      finish: [
        { type: 'rough', price: 1250000, months: 1.5, works: base('Свайно-винтовой фундамент', 'Стены из бруса') },
        { type: 'final', price: 1750000, months: 2.5, works: W.bath, image: im('assets/img/photos/cat-banya-640.webp', 'assets/img/photos/cat-banya.webp', 'Пример чистовой отделки парной') },
      ], images: [im('assets/img/photos/cat-banya-640.webp', 'assets/img/photos/cat-banya.webp', 'Парная бани, отделанная деревом')] },
    { id: 'pr-banya-36', kind: 'banya', name: 'Баня с террасой', developer: '«Заречный сруб»', warranty: '3 года', area: 36, floors: 1, material: 'Оцилиндрованное бревно', foundation: 'Ленточный', garage: false,
      text: 'Баня с открытой террасой у комнаты отдыха.', plan: ['plan-banya-terrace', 'Планировка: три помещения и терраса'],
      conditions: { base: false, family: false, it: false, military: false, tranche: false, installment: true, tradein: false },
      finish: [
        { type: 'rough', price: 1950000, months: 2, works: base('Ленточный фундамент', 'Стены из оцилиндрованного бревна') },
        { type: 'final', price: 2650000, months: 3, works: W.bath, image: { ...U.saunaWindow, alt: 'Пример чистовой отделки парной' } },
      ], images: [U.saunaLake, U.saunaWindow] },
    { id: 'pr-banya-16', kind: 'banya', name: 'Компактная баня для дачи', developer: '«Заречный сруб»', warranty: '1 год', area: 16, floors: 1, material: 'Каркас', foundation: 'Свайно-винтовой', garage: false,
      text: 'Небольшая баня для дачного участка. Строится сразу с чистовой отделкой.', plan: ['plan-banya', 'Планировка: комната отдыха, моечная и парная'],
      conditions: { base: false, family: false, it: false, military: false, tranche: false, installment: true, tradein: false },
      finish: [{ type: 'final', price: 780000, months: 1, works: [...base('Свайно-винтовой фундамент', 'Каркасные стены с утеплением'), ...W.bath] }], images: [U.saunaHeater] },
  ];
  // Цена «от» и минимальный срок — по самой простой отделке проекта
  projects.forEach((p) => { p.priceFrom = Math.min(...p.finish.map((f) => f.price)); p.monthsFrom = Math.min(...p.finish.map((f) => f.months).filter(Boolean)); });
  objects.forEach((o) => { if (EXTRA[o.id]) o.images = o.images.concat(EXTRA[o.id]); });

  objects.forEach((o) => { if (!o.geo && GEO[o.district]) o.geo = GEO[o.district]; });
  complexes.forEach((c) => { if (!c.geo && GEO[c.district]) c.geo = GEO[c.district]; });
  complexes.forEach((c) => { c.poi = (c.poi || []).map(([type, name, walk, d]) => ({ type, name, walk, geo: c.geo ? [c.geo[0] + d[0], c.geo[1] + d[1]] : null })); });

  // Объекты из CRM: crm-list.js (карточки) и crm-details.js (все фото и полный текст, только на странице объекта).
  // PLACEHOLDER: демо-объекты выше показываются, только если файлов импорта нет.
  const pics = (o) => {
    const v = o.video && (o.video.match(/rutube\.ru\/video\/([\w-]+)/) || [])[1];
    const list = [...(o.photos || []).map((u) => ({ s: u, l: u, alt: '' })), ...(o.plans || []).map((u) => ({ s: u, l: u, alt: 'Планировка' }))];
    if (v && list.length) list.splice(1, 0, { video: `https://rutube.ru/play/embed/${v}`, s: list[0].s, l: list[0].l, alt: 'Видео об объекте' });
    return list;
  };
  const real = window.PL_CRM && window.PL_CRM.objects.map((o) => { const full = { ...o, ...(window.PL_CRM_FULL || {})[o.id] }; return { ...full, images: pics(full) }; });
  window.PL_DATA = { objects: real || objects, complexes, projects, agents, office, districts: Object.keys(GEO) };
})();
