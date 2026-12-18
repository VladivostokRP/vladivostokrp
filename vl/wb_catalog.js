window.VL_WB_CATALOG = {
  items: [],
  categories: [
    'Все категории',
    'Пуховики и куртки',
    'Костюмы и верх',
    'Штаны и джинсы',
    'Обувь',
    'Аксессуары',
    'Рюкзаки и сумки',
    'Канцелярия'
  ],

  colors: [
    { name: 'Чёрный', hex: '#1E293B', trim: '#475569' },
    { name: 'Белый', hex: '#F8FAFC', trim: '#CBD5E1' },
    { name: 'Графитовый', hex: '#334155', trim: '#64748B' },
    { name: 'Тёмно-синий', hex: '#1E3A8A', trim: '#3B82F6' },
    { name: 'Голубой', hex: '#0284C7', trim: '#7DD3FC' },
    { name: 'Хаки', hex: '#3F6212', trim: '#84CC16' },
    { name: 'Бежевый', hex: '#D6D3D1', trim: '#A8A29E' },
    { name: 'Коричневый', hex: '#78350F', trim: '#B45309' },
    { name: 'Бордовый', hex: '#881337', trim: '#E11D48' },
    { name: 'Красный', hex: '#DC2626', trim: '#FCA5A5' },
    { name: 'Изумрудный', hex: '#065F46', trim: '#34D399' },
    { name: 'Фиолетовый', hex: '#6B21A8', trim: '#C084FC' },
    { name: 'Горчичный', hex: '#CA8A04', trim: '#FEF08A' },
    { name: 'Серый меланж', hex: '#94A3B8', trim: '#E2E8F0' }
  ],
  fashionTemplates: [
    { cat: 'Пуховики и куртки', slot: 'top', sub: 'puffer', name: 'Пуховик зимний «Арктика»', basePrice: 4800, warm: 26 },
    { cat: 'Пуховики и куртки', slot: 'top', sub: 'puffer', name: 'Пуховик удлинённый «Приморье»', basePrice: 5400, warm: 28 },
    { cat: 'Пуховики и куртки', slot: 'top', sub: 'parka', name: 'Парка утеплённая с мехом', basePrice: 4200, warm: 24 },
    { cat: 'Пуховики и куртки', slot: 'top', sub: 'bomber', name: 'Бомбер утеплённый городской', basePrice: 2900, warm: 16 },
    { cat: 'Пуховики и куртки', slot: 'top', sub: 'windbreaker', name: 'Ветровка штормовая «Владивосток»', basePrice: 2300, warm: 10 },
    { cat: 'Костюмы и верх', slot: 'top', sub: 'suit', name: 'Костюм деловой «PLAZMA Classic»', basePrice: 6500, warm: 14 },
    { cat: 'Костюмы и верх', slot: 'top', sub: 'tracksuit', name: 'Костюм спортивный с лампасами', basePrice: 3400, warm: 14 },
    { cat: 'Костюмы и верх', slot: 'top', sub: 'hoodie', name: 'Худи оверсайз с капюшоном', basePrice: 1950, warm: 13 },
    { cat: 'Костюмы и верх', slot: 'top', sub: 'sweater', name: 'Свитер вязаный тёплый', basePrice: 1750, warm: 15 },
    { cat: 'Костюмы и верх', slot: 'top', sub: 'tshirt', name: 'Футболка хлопковая базовая', basePrice: 650, warm: 4 },
    { cat: 'Штаны и джинсы', slot: 'bottom', sub: 'jeans', name: 'Джинсы прямые плотные', basePrice: 2100, warm: 11 },
    { cat: 'Штаны и джинсы', slot: 'bottom', sub: 'cargo', name: 'Брюки карго с карманами', basePrice: 2450, warm: 12 },
    { cat: 'Штаны и джинсы', slot: 'bottom', sub: 'slacks', name: 'Брюки классические со стрелками', basePrice: 2600, warm: 10 },
    { cat: 'Штаны и джинсы', slot: 'bottom', sub: 'joggers', name: 'Джоггеры флисовые утеплённые', basePrice: 1850, warm: 13 },
    { cat: 'Штаны и джинсы', slot: 'bottom', sub: 'warmpants', name: 'Штаны зимние на синтепоне', basePrice: 2900, warm: 18 },
    { cat: 'Обувь', slot: 'shoes', sub: 'boots', name: 'Ботинки зимние на меху', basePrice: 3900, warm: 16 },
    { cat: 'Обувь', slot: 'shoes', sub: 'sneakers', name: 'Кроссовки городские амортизирующие', basePrice: 2800, warm: 9 },
    { cat: 'Обувь', slot: 'shoes', sub: 'highsneakers', name: 'Кеды высокие утеплённые', basePrice: 2400, warm: 11 },
    { cat: 'Обувь', slot: 'shoes', sub: 'derby', name: 'Туфли кожаные классические', basePrice: 3300, warm: 8 },
    { cat: 'Аксессуары', slot: 'head', sub: 'beanie', name: 'Шапка бини шерстяная', basePrice: 750, warm: 10 },
    { cat: 'Аксессуары', slot: 'head', sub: 'cap', name: 'Кепка хлопковая с козырьком', basePrice: 690, warm: 4 },
    { cat: 'Аксессуары', slot: 'head', sub: 'ushanka', name: 'Шапка-ушанка зимняя', basePrice: 1450, warm: 15 },
    { cat: 'Аксессуары', slot: 'acc', sub: 'glasses', name: 'Очки солнцезащитные «Авиатор»', basePrice: 890, warm: 1 },
    { cat: 'Аксессуары', slot: 'acc', sub: 'scarf', name: 'Шарф кашемировый тёплый', basePrice: 950, warm: 8 },
    { cat: 'Аксессуары', slot: 'acc', sub: 'watch', name: 'Часы наручные стальные', basePrice: 1600, warm: 1 },
    { cat: 'Рюкзаки и сумки', slot: 'bag', sub: 'backpack', name: 'Рюкзак городской (12 слотов)', basePrice: 2200, bagSlots: 12 },
    { cat: 'Рюкзаки и сумки', slot: 'bag', sub: 'duffel', name: 'Сумка дорожная спортивная (18 слотов)', basePrice: 2950, bagSlots: 18 },
    { cat: 'Рюкзаки и сумки', slot: 'bag', sub: 'laptopbag', name: 'Портфель деловой для документов (10 слотов)', basePrice: 2500, bagSlots: 10 },
    { cat: 'Рюкзаки и сумки', slot: 'bag', sub: 'crossbody', name: 'Сумка через плечо «Мессенджер» (8 слотов)', basePrice: 1490, bagSlots: 8 }
  ],
  stationeryNames: [
    'Ручка шариковая синяя (набор 5 шт.)', 'Ручка гелевая чёрная 0.5 мм', 'Ручка перьевая подарочная',
    'Карандаш чернографитный HB (6 шт.)', 'Карандаш механический 0.7 мм', 'Набор цветных карандашей 24 цв.',
    'Маркер текстовыделитель неоновый (4 шт.)', 'Маркер перманентный чёрный', 'Маркеры для белой доски (набор)',
    'Блокнот А5 в клетку на спирали', 'Блокнот карманный А6 в линейку', 'Ежедневник датированный кожаный А5',
    'Ежедневник недатированный деловой', 'Тетрадь общая 96 листов А4', 'Тетрадь на кольцах со сменным блоком',
    'Бумага офисная А4 500 листов', 'Бумага цветная для заметок 100 л.', 'Стикеры-закладки неоновые пластиковые',
    'Блок бумаги для записей с клеевым краем', 'Папка-скоросшиватель пластиковая (5 шт.)', 'Папка на молнии А4 для документов',
    'Папка-регистратор с арочным механизмом', 'Файлы-вкладыши А4 прозрачные (100 шт.)', 'Планшет с зажимом А4 деловой',
    'Степлер металлический №10', 'Скобы для степлера №10 (1000 шт.)', 'Антистеплер с фиксатором',
    'Дырокол офисный на 20 листов', 'Канцелярский нож со сменными лезвиями', 'Ножницы офисные нержавеющая сталь',
    'Клей-карандаш 21 г (3 шт.)', 'Клей ПВА универсальный 85 г', 'Корректор-лента 5 мм x 8 м',
    'Штрих-корректор с кисточкой', 'Ластик мягкий каучуковый (4 шт.)', 'Точилка двойная с контейнером',
    'Линейка металлическая 30 см', 'Набор чертёжный (циркуль, угольник, транспортир)', 'Скрепки канцелярские 28 мм (100 шт.)',
    'Зажимы для бумаг биндеры 32 мм (12 шт.)', 'Кнопки-гвоздики для пробковой доски', 'Скотч канцелярский прозрачный 19 мм',
    'Диспенсер настольный для скотча', 'Органайзер настольный для ручек сетчатый', 'Лоток вертикальный для бумаг А4',
    'Пенал тканевый на молнии вместительный', 'Калькулятор настольный 12-разрядный', 'Настольный календарь-домик 2026',
    'Бейдж горизонтальный на ленте', 'Набор подарочный руководителя (ручка + визитница)'
  ],

  init: function() {
    if (this.items.length > 0) return;
    let nextId = 5000;

    // 1. Генерируем 29 моделей x 14 цветов = 406 уникальных предметов гардероба, обуви, аксессуаров и сумок
    this.fashionTemplates.forEach(tpl => {
      this.colors.forEach((col, cIdx) => {
        const id = nextId++;
        const price = tpl.basePrice + (cIdx % 4) * 150;
        const fullName = `${tpl.name} (${col.name})`;
        const itemObj = {
          id: id,
          wb: true,
          category: tpl.bagSlots ? 'bag' : 'clothes',
          wbCat: tpl.cat,
          slot: tpl.slot,
          sub: tpl.sub,
          name: fullName,
          price: price,
          warm: tpl.warm || 0,
          bagSlots: tpl.bagSlots || 0,
          color: col.hex,
          trim: col.trim,
          colorName: col.name
        };
        this.items.push(itemObj);
        if (window.VL_ITEMS_DB) {
          VL_ITEMS_DB[id] = {
            id: id,
            name: fullName,
            category: tpl.bagSlots ? 'bag' : 'clothes',
            slot: tpl.slot,
            price: price,
            warm: tpl.warm || 0,
            bagSlots: tpl.bagSlots || 0,
            wbMeta: itemObj
          };
        }
      });
    });
    // 2. Генерируем 50 уникальных товаров канцелярии
    this.stationeryNames.forEach((stName, idx) => {
      const id = nextId++;
      const price = 65 + (idx % 12) * 45 + Math.floor(idx / 5) * 30;
      const itemObj = {
        id: id,
        wb: true,
        category: 'stationery',
        wbCat: 'Канцелярия',
        name: stName,
        price: price,
        color: this.colors[idx % this.colors.length].hex
      };
      this.items.push(itemObj);
      if (window.VL_ITEMS_DB) {
        VL_ITEMS_DB[id] = {
          id: id,
          name: stName,
          category: 'stationery',
          price: price,
          wbMeta: itemObj
        };
      }
    });

    // Подключаем SVG-иконки для всех товаров WB в VL_ICONS
    if (window.VL_ICONS && typeof VL_ICONS.getItemSvg === 'function') {
      const origGetSvg = VL_ICONS.getItemSvg.bind(VL_ICONS);
      VL_ICONS.getItemSvg = function(itemId) {
        const db = window.VL_ITEMS_DB && VL_ITEMS_DB[Number(itemId)];
        if (db && db.wbMeta) {
          return VL_WB_CATALOG.getSvgForMeta(db.wbMeta);
        }
        return origGetSvg(itemId);
      };
    }
  },
  getSvgForMeta: function(m) {
    const c = m.color || '#6B21A8';
    const t = m.trim || '#C084FC';
    if (m.wbCat === 'Пуховики и куртки' || m.wbCat === 'Костюмы и верх') {
      return `<svg width="34" height="34" viewBox="0 0 36 36"><path d="M11 7 L6 13 L9 27 L13 27 L13 31 L23 31 L23 27 L27 27 L30 13 L25 7 L21 10 L15 10 Z" fill="${c}" stroke="#0F172A" stroke-width="1.5"/><line x1="18" y1="10" x2="18" y2="31" stroke="${t}" stroke-width="1.5"/></svg>`;
    }
    if (m.wbCat === 'Штаны и джинсы') {
      return `<svg width="34" height="34" viewBox="0 0 36 36"><path d="M11 6 L25 6 L27 31 L20 31 L18 16 L16 31 L9 31 Z" fill="${c}" stroke="#0F172A" stroke-width="1.5"/><line x1="11" y1="9" x2="25" y2="9" stroke="${t}" stroke-width="1.5"/></svg>`;
    }
    if (m.wbCat === 'Обувь') {
      return `<svg width="34" height="34" viewBox="0 0 36 36"><path d="M8 14 L16 14 L18 21 L29 23 L29 28 L8 28 Z" fill="${c}" stroke="#0F172A" stroke-width="1.5"/><rect x="8" y="26" width="21" height="3" fill="${t}"/></svg>`;
    }
    if (m.wbCat === 'Рюкзаки и сумки') {
      return `<svg width="34" height="34" viewBox="0 0 36 36"><rect x="10" y="9" width="16" height="20" rx="5" fill="${c}" stroke="#0F172A" stroke-width="1.5"/><rect x="13" y="17" width="10" height="8" rx="2" fill="${t}"/><path d="M14 9 Q18 4 22 9" fill="none" stroke="#CBD5E1" stroke-width="2"/></svg>`;
    }
    if (m.wbCat === 'Аксессуары') {
      return `<svg width="34" height="34" viewBox="0 0 36 36"><circle cx="18" cy="18" r="10" fill="${c}" stroke="${t}" stroke-width="2.5"/></svg>`;
    }
    return `<svg width="34" height="34" viewBox="0 0 36 36"><rect x="9" y="6" width="18" height="24" rx="2" fill="${c}" stroke="#F8FAFC" stroke-width="1.5"/><line x1="13" y1="12" x2="23" y2="12" stroke="#FFF" stroke-width="1.5"/><line x1="13" y1="17" x2="21" y2="17" stroke="#FFF" stroke-width="1.5"/></svg>`;
  },
  drawEquippedOverlay: function(ctx, x, y, scale) {
    if (!window.VL_STATE || !VL_STATE.equipped) return;
    const eq = VL_STATE.equipped;
    const p = VL_STATE.player;
    const sc = scale || 1;
    const getMeta = (slot) => {
      const it = eq[slot];
      const db = it && window.VL_ITEMS_DB && VL_ITEMS_DB[it.id];
      return db && db.wbMeta ? db.wbMeta : null;
    };

    const topM = getMeta('top');
    const botM = getMeta('bottom');
    const shoeM = getMeta('shoes');
    const headM = getMeta('head');
    const accM = getMeta('acc');
    const bagM = getMeta('bag');

    if (!topM && !botM && !shoeM && !headM && !accM && !bagM) return;

    ctx.save();
    ctx.translate(x, y - (p.y || 0));
    ctx.scale(sc, sc);
    const dir = p.facing || 1;
    const crouch = (p.isCrouching || VL_STATE.isSitting || p.activeAnim === 'sit_chair') ? 12 : 0;

    // Рюкзак или сумка за спиной
    if (bagM) {
      ctx.fillStyle = bagM.color;
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(dir === 1 ? -17 : 5, -76 + crouch, 12, 24, 4);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = bagM.trim;
      ctx.fillRect(dir === 1 ? -15 : 7, -64 + crouch, 8, 8);
    }

    // Штаны / джинсы / карго
    if (botM) {
      ctx.fillStyle = botM.color;
      ctx.fillRect(-8, -42 + crouch, 7, 34 - crouch * 0.6);
      ctx.fillRect(1, -42 + crouch, 7, 34 - crouch * 0.6);
      if (botM.sub === 'cargo') {
        ctx.fillStyle = botM.trim;
        ctx.fillRect(-9, -30 + crouch, 4, 7);
        ctx.fillRect(5, -30 + crouch, 4, 7);
      }
    }
    // Обувь (ботинки, кроссовки, туфли)
    if (shoeM) {
      ctx.fillStyle = shoeM.color;
      ctx.beginPath(); ctx.roundRect(-9, -9, 10, 9, 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(0, -9, 10, 9, 2); ctx.fill();
      ctx.fillStyle = shoeM.trim;
      ctx.fillRect(-9, -3, 10, 2.5);
      ctx.fillRect(0, -3, 10, 2.5);
    }

    // Верх (пуховик, парка, деловой/спортивный костюм, худи, футболка)
    if (topM) {
      ctx.fillStyle = topM.color;
      const bulk = topM.sub === 'puffer' || topM.sub === 'parka' ? 3 : 0;
      ctx.beginPath();
      ctx.roundRect(-11 - bulk, -78 + crouch, 22 + bulk * 2, 38, 5);
      ctx.fill();
      if (topM.sub === 'puffer') {
        ctx.strokeStyle = topM.trim; ctx.lineWidth = 1;
        for (let py = -70 + crouch; py < -44 + crouch; py += 8) {
          ctx.beginPath(); ctx.moveTo(-11, py); ctx.lineTo(11, py); ctx.stroke();
        }
      } else if (topM.sub === 'suit') {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.moveTo(-4, -78 + crouch); ctx.lineTo(4, -78 + crouch); ctx.lineTo(0, -60 + crouch); ctx.closePath(); ctx.fill();
        ctx.fillStyle = topM.trim;
        ctx.fillRect(-1, -76 + crouch, 2, 14);
      } else if (topM.sub === 'tracksuit' || topM.sub === 'hoodie') {
        ctx.fillStyle = topM.trim;
        ctx.fillRect(-10, -76 + crouch, 2, 34);
        ctx.fillRect(8, -76 + crouch, 2, 34);
      }
    }

    // Аксессуары (шарф, очки) и головные уборы (шапка, кепка, ушанка)
    if (accM) {
      if (accM.sub === 'scarf') {
        ctx.fillStyle = accM.color;
        ctx.fillRect(-10, -81 + crouch, 20, 6);
        ctx.fillRect(dir === 1 ? 2 : -7, -75 + crouch, 5, 14);
      } else if (accM.sub === 'glasses') {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(dir === 1 ? 1 : -8, -92 + crouch, 7, 3.5);
      }
    }
    if (headM) {
      ctx.fillStyle = headM.color;
      ctx.beginPath(); ctx.arc(0, -94 + crouch, 10.5, Math.PI, 0); ctx.fill();
      if (headM.sub === 'cap') ctx.fillRect(dir === 1 ? 0 : -14, -95 + crouch, 14, 3);
      if (headM.sub === 'ushanka') {
        ctx.fillRect(-11, -94 + crouch, 4, 10);
        ctx.fillRect(7, -94 + crouch, 4, 10);
      }
    }
    ctx.restore();
  }
};

VL_WB_CATALOG.init();
