// azbuka_mebeli_system.js — Магазин «Азбука Мебели» (3 этаж Седанка Сити + Строй25.рф), расстановка и интерактив
(function() {
  if (window._azbukaMebeliLoaded) return;
  window._azbukaMebeliLoaded = true;

  const AZBUKA_CATEGORIES = [
    'Диваны и Кровати', 'Шкафы и Столы', 'Кухня и Техника', 'Сантехника и Климат', 'Декор и Зеркала'
  ];

  const AZBUKA_ITEMS = [
    // Диваны и Кровати
    { id: 'az_sofa_velour', cat: 'Диваны и Кровати', icon: '🛋️', name: 'Диван-трансформер «Милан» (велюр)', kind: 'sofa', price: 28500, colors: ['#1e3a8a', '#64748b', '#065f46', '#7c2d12'] },
    { id: 'az_sofa_corner', cat: 'Диваны и Кровати', icon: '🛋️', name: 'Диван угловой «Приморье»', kind: 'sofa', price: 42000, colors: ['#334155', '#d6c7b2', '#1e293b'] },
    { id: 'az_armchair', cat: 'Диваны и Кровати', icon: '🪑', name: 'Кресло мягкое «Релакс»', kind: 'armchair', price: 11900, colors: ['#dc2626', '#0284c7', '#eab308'] },
    { id: 'az_bed_1', cat: 'Диваны и Кровати', icon: '🛏️', name: 'Кровать 1-спальная «Комфорт»', kind: 'bed1', price: 14500, colors: ['#f8fafc', '#78350f', '#475569'] },
    { id: 'az_bed_2', cat: 'Диваны и Кровати', icon: '🛏️', name: 'Кровать 2-спальная «Империя»', kind: 'bed2', price: 32900, colors: ['#f8fafc', '#451a03', '#1e293b'] },
    { id: 'az_bed_bunk', cat: 'Диваны и Кровати', icon: '🛏️', name: 'Кровать двухъярусная «Дуэт»', kind: 'bunk', price: 24500, colors: ['#d97706', '#f8fafc', '#0284c7'] },

    // Шкафы, Стеллажи и Столы
    { id: 'az_wardrobe', cat: 'Шкафы и Столы', icon: '🚪', name: 'Шкаф-купе гардеробный 3-ств.', kind: 'wardrobe', price: 26800, colors: ['#78350f', '#f8fafc', '#334155'] },
    { id: 'az_dresser', cat: 'Шкафы и Столы', icon: '🗄️', name: 'Комод с ящиками + Антресоль', kind: 'dresser', price: 12400, colors: ['#b45309', '#f8fafc', '#1e293b'] },
    { id: 'az_rack', cat: 'Шкафы и Столы', icon: '📚', name: 'Стеллаж открытый + Настенная полка', kind: 'rack', price: 8900, colors: ['#78350f', '#0f172a', '#e2e8f0'] },
    { id: 'az_table_dine', cat: 'Шкафы и Столы', icon: '🪵', name: 'Стол обеденный массив дуба', kind: 'table', price: 13500, colors: ['#92400e', '#f8fafc', '#1e293b'] },
    { id: 'az_desk_pc', cat: 'Шкафы и Столы', icon: '🖥️', name: 'Стол компьютерный с тумбами (под ПК/Блокнот)', kind: 'pc_desk', price: 16900, colors: ['#0f172a', '#78350f', '#f8fafc'] },

    // Кухня и Техника
    { id: 'az_kitchen_set', cat: 'Кухня и Техника', icon: '🍳', name: 'Кухонный гарнитур «Модерн»', kind: 'kitchen', price: 54000, colors: ['#f8fafc', '#1e293b', '#0f766e'] },
    { id: 'az_stove_hood', cat: 'Кухня и Техника', icon: '🔥', name: 'Плита электрическая + Вытяжка', kind: 'stove', price: 21500, colors: ['#cbd5e1', '#0f172a'] },
    { id: 'az_micro_multi', cat: 'Кухня и Техника', icon: '⏲️', name: 'Микроволновка + Мультиварка', kind: 'microwave', price: 9800, colors: ['#f8fafc', '#1e293b', '#dc2626'] },
    { id: 'az_fridge', cat: 'Кухня и Техника', icon: '🧊', name: 'Холодильник двухкамерный NoFrost', kind: 'fridge', price: 34900, colors: ['#cbd5e1', '#f8fafc', '#0f172a'] },
    { id: 'az_freezer', cat: 'Кухня и Техника', icon: '❄️', name: 'Морозильная камера «Бирюса»', kind: 'freezer', price: 19500, colors: ['#f8fafc', '#94a3b8'] },
    { id: 'az_ksink', cat: 'Кухня и Техника', icon: '🚰', name: 'Кухонная мойка со смесителем', kind: 'ksink', price: 7900, colors: ['#94a3b8', '#0f172a'] },

    // Сантехника и Климат
    { id: 'az_toilet', cat: 'Сантехника и Климат', icon: '🚽', name: 'Унитаз компакт с инсталляцией', kind: 'toilet', price: 11200, colors: ['#ffffff', '#1e293b'] },
    { id: 'az_bath', cat: 'Сантехника и Климат', icon: '🛁', name: 'Ванна акриловая 170 см', kind: 'bath', price: 18900, colors: ['#ffffff', '#bae6fd'] },
    { id: 'az_shower', cat: 'Сантехника и Климат', icon: '🚿', name: 'Душевая кабина тропический душ', kind: 'shower', price: 26400, colors: ['#38bdf8', '#0f172a'] },
    { id: 'az_jacuzzi', cat: 'Сантехника и Климат', icon: '🫧', name: 'Гидромассажное Джакузи «Люкс»', kind: 'jacuzzi', price: 68000, colors: ['#ffffff', '#0284c7'] },
    { id: 'az_sink', cat: 'Сантехника и Климат', icon: '🧼', name: 'Раковина с тумбой для умывания', kind: 'sink', price: 8600, colors: ['#ffffff', '#78350f'] },
    { id: 'az_ac_split', cat: 'Сантехника и Климат', icon: '❄️', name: 'Сплит-система Кондиционер LG Dual', kind: 'ac', price: 27900, colors: ['#ffffff', '#1e293b'] },
    { id: 'az_ac_inv', cat: 'Сантехника и Климат', icon: '🌡️', name: 'Климат-контроль Mitsubishi Inverter', kind: 'ac', price: 44500, colors: ['#f8fafc', '#475569'] },

    // Декор, ТВ, Шторы и Живое Зеркало
    { id: 'az_tv_4k', cat: 'Декор и Зеркала', icon: '📺', name: 'Телевизор Smart TV 4K 55"', kind: 'tv', price: 37900, colors: ['#0f172a'] },
    { id: 'az_mirror', cat: 'Декор и Зеркала', icon: '🪞', name: 'Зеркало напольное в раме (Живое отражение)', kind: 'mirror', price: 9400, colors: ['#eab308', '#f8fafc', '#78350f'] },
    { id: 'az_curtains', cat: 'Декор и Зеркала', icon: '🪟', name: 'Шторы блэкаут с карнизом', kind: 'curtains', price: 5600, colors: ['#1e3a8a', '#7f1d1d', '#d6c7b2', '#065f46'] },
    { id: 'az_painting', cat: 'Декор и Зеркала', icon: '🖼️', name: 'Картина «Золотой мост Владивостока»', kind: 'painting', price: 4900, colors: ['#eab308', '#0f172a'] }
  ];

  window.AZBUKA_CATALOG = AZBUKA_ITEMS;
  function drawAzbukaStoreScene(ctx, w, h) {
    // Стены и пол 3 этажа ТРК Седанка Сити
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(0, 0, w, h * 0.76);
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(0, h * 0.76, w, h * 0.24);

    // Фирменная оранжево-синяя вывеска АЗБУКА МЕБЕЛИ
    const grad = ctx.createLinearGradient(w * 0.15, 0, w * 0.85, 0);
    grad.addColorStop(0, '#1e3a8a');
    grad.addColorStop(0.5, '#ea580c');
    grad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect(w * 0.16, h * 0.1, w * 0.68, 48, 8); ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('АЗБУКА МЕБЕЛИ • ГИПЕРМАРКЕТ', w * 0.5, h * 0.1 + 24);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('ТРК «СЕДАНКА СИТИ» • 3 ЭТАЖ • МЕБЕЛЬ, КУХНИ, САНТЕХНИКА', w * 0.5, h * 0.1 + 39);

    // Выставочный подиум с диваном, кроватью и шкафом
    ctx.fillStyle = '#92400e';
    ctx.fillRect(w * 0.18, h * 0.71, w * 0.64, 10);

    // Диван на витрине
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath(); ctx.roundRect(w * 0.22, h * 0.57, 96, 36, 8); ctx.fill();
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(w * 0.24, h * 0.63, 84, 14);

    // Шкаф-купе с зеркалом на витрине
    ctx.fillStyle = '#78350f';
    ctx.fillRect(w * 0.44, h * 0.42, 74, 76);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(w * 0.47, h * 0.45, 28, 68);

    // Кровать с подушками на витрине
    ctx.fillStyle = '#451a03';
    ctx.fillRect(w * 0.62, h * 0.56, 98, 38);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(w * 0.64, h * 0.58, 90, 22);
  }

  if (window.Game) {
    Game.customScenes = Game.customScenes || {};
    Game.customScenes['azbuka_store'] = function(ctx, w, h) {
      drawAzbukaStoreScene(ctx, w, h);
    };
  }
  window._azCat = 'Диваны и Кровати';
  window._azColorIdx = {};

  function buildAzbukaCatalogHtml() {
    const tabs = AZBUKA_CATEGORIES.map(c =>
      `<button onclick="window._azCat='${c}';if(window._azInStroy25)window.openStroy25App('azbuka');else window.openAzbukaMebeliShop();"
        style="padding:4px 7px;border-radius:6px;border:none;font-size:10px;font-weight:bold;cursor:pointer;
        background:${window._azCat === c ? '#ea580c' : '#1e293b'};color:#fff;">${c}</button>`
    ).join('');

    const filtered = AZBUKA_ITEMS.filter(it => it.cat === window._azCat);
    const listHtml = filtered.map(it => {
      const cIdx = window._azColorIdx[it.id] || 0;
      const curCol = it.colors[cIdx] || it.colors[0];
      const dots = it.colors.map((col, idx) =>
        `<span onclick="window._azColorIdx['${it.id}']=${idx};if(window._azInStroy25)window.openStroy25App('azbuka');else window.openAzbukaMebeliShop();"
          style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${col};border:${idx===cIdx?'2px solid #38bdf8':'1px solid #64748b'};margin-right:4px;cursor:pointer;vertical-align:middle;"></span>`
      ).join('');

      return `
        <div style="background:#1e293b;border:1px solid #334155;border-radius:8px;padding:8px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:12px;font-weight:bold;color:#f8fafc;">${it.icon} ${it.name}</div>
            <div style="margin-top:4px;font-size:10px;color:#94a3b8;">Расцветка: ${dots}</div>
          </div>
          <button onclick="window._buyAzbukaItem('${it.id}','${curCol}')" style="padding:6px 10px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:11px;white-space:nowrap;cursor:pointer;">
            ${it.price.toLocaleString('ru-RU')} ₽
          </button>
        </div>
      `;
    }).join('');

    return `
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:7px;">${tabs}</div>
      <div style="max-height:245px;overflow-y:auto;padding-right:2px;">${listHtml}</div>
    `;
  }

  window.renderAzbukaOnlineTab = function() {
    window._azInStroy25 = true;
    return buildAzbukaCatalogHtml();
  };

  window.openAzbukaMebeliShop = function() {
    window._azInStroy25 = false;
    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #ea580c;width:430px;max-width:95vw;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;font-size:15px;color:#fb923c;">🛋️ АЗБУКА МЕБЕЛИ (3 этаж Седанка Сити)</span>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#334155;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        ${buildAzbukaCatalogHtml()}
      </div>
    `);
  };
  window._buyAzbukaItem = function(prodId, chosenColor) {
    const prod = AZBUKA_ITEMS.find(p => p.id === prodId);
    if (!prod) return;

    const deliverFurn = function() {
      Game.items = Game.items || [];
      Game.items.push({
        id: 'furn_' + prod.id + '_' + Date.now(),
        templateId: prod.id,
        name: prod.name,
        icon: prod.icon,
        type: 'furniture',
        kind: prod.kind,
        color: chosenColor || prod.colors[0],
        price: prod.price,
        desc: 'Мебель/техника «Азбука Мебели». Нажмите «Использовать» дома для расстановки!'
      });
      Game.notify(`🚚 Доставлено в инвентарь: ${prod.name}! Используйте предмет внутри дома.`);
    };

    Game.closeModal();
    if (typeof Game.requestPayment === 'function') {
      Game.requestPayment('Азбука Мебели — ' + prod.name, prod.price, deliverFurn);
      setTimeout(function() {
        if (typeof Game.openPhone === 'function') {
          Game.openPhone(true);
          if (typeof Game.setPhoneScreen === 'function') Game.setPhoneScreen('sms');
        }
      }, 1800);
    } else if ((Game.money || 0) >= prod.price) {
      Game.money -= prod.price;
      deliverFurn();
    } else {
      Game.notify('❌ Недостаточно средств на счёте!');
    }
  };
  function getActiveHouseObj() {
    const re = typeof window.getEstateState === 'function' ? window.getEstateState() : Game.realEstate;
    if (Game.location === 'custom_house' && re && re.activePlotId && re.houses[re.activePlotId]) {
      return { isCustom: true, house: re.houses[re.activePlotId], floor: re.activeFloor || 1, roomIdx: re.activeRoomIdx || 0 };
    }
    if (Game.location === 'apartment') {
      Game.apartmentFurniture = Game.apartmentFurniture || [];
      return { isCustom: false, house: { furniture: Game.apartmentFurniture, project: { floors: 1, roomsByFloor: { 1: [{ name: 'Квартира №12' }] } } }, floor: 1, roomIdx: 0 };
    }
    return null;
  }

  window._placeRot = 0;
  window._placeXPercent = 50;

  window.openFurniturePlaceModal = function(invIdx) {
    const ctxHouse = getActiveHouseObj();
    if (!ctxHouse) {
      Game.notify('🏠 Расставлять мебель можно только внутри Квартиры или построенного Дома!');
      return;
    }
    const it = Game.items[invIdx];
    if (!it) return;

    const proj = ctxHouse.house.project || { floors: 1, roomsByFloor: { 1: [{ name: 'Комната' }] } };
    const fl = ctxHouse.floor;
    const rooms = (proj.roomsByFloor && proj.roomsByFloor[fl]) || [{ name: 'Комната' }];
    const rIdx = Math.min(ctxHouse.roomIdx, rooms.length - 1);

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #38bdf8;width:390px;max-width:95vw;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;color:#38bdf8;">📐 Расстановка: ${it.icon} ${it.name}</span>
          <button onclick="Game.closeModal()" style="padding:4px 8px;border-radius:6px;border:none;background:#334155;color:#fff;cursor:pointer;">✕</button>
        </div>
        <div style="background:#1e293b;padding:9px;border-radius:8px;font-size:12px;margin-bottom:9px;">
          <div>Этаж: <b>${fl}</b> • Комната: <b>${rooms[rIdx].name}</b></div>
          <div style="margin-top:6px;">
            Позиция в комнате (слева → направо): <b style="color:#4ade80;">${window._placeXPercent}%</b>
            <input type="range" min="15" max="85" value="${window._placeXPercent}" oninput="window._placeXPercent=Number(this.value);this.previousElementSibling.textContent=this.value+'%';"
              style="width:100%;margin-top:4px;">
          </div>
          <div style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;">
            <span>Поворот: <b style="color:#fde047;">${window._placeRot}°</b></span>
            <button onclick="window._placeRot=(window._placeRot+90)%360;window.openFurniturePlaceModal(${invIdx});"
              style="padding:5px 10px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">🔄 Повернуть на 90°</button>
          </div>
        </div>
        <button onclick="window._confirmPlaceFurniture(${invIdx})" style="width:100%;padding:10px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;cursor:pointer;">✅ Установить мебель здесь</button>
      </div>
    `);
  };

  window._confirmPlaceFurniture = function(invIdx) {
    const ctxHouse = getActiveHouseObj();
    const it = Game.items[invIdx];
    if (!ctxHouse || !it) return;

    ctxHouse.house.furniture = ctxHouse.house.furniture || [];
    ctxHouse.house.furniture.push({
      uid: 'pf_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      item: it,
      floor: ctxHouse.floor,
      roomIdx: ctxHouse.roomIdx,
      xPercent: window._placeXPercent,
      rot: window._placeRot,
      curtainsOpen: true
    });
    Game.items.splice(invIdx, 1);
    Game.invSelIdx = Math.max(0, invIdx - 1);
    Game.notify('✅ Установлено в комнате: ' + it.name);
    Game.closeModal();
  };
  window._menuFloor = 1;

  window.openHouseFurnitureMenu = function() {
    const ctxHouse = getActiveHouseObj();
    if (!ctxHouse) return;
    const house = ctxHouse.house;
    const proj = house.project || { floors: 1, roomsByFloor: { 1: [{ name: 'Комната' }] } };
    const maxF = proj.floors || 1;
    if (window._menuFloor > maxF) window._menuFloor = 1;

    const floorTabs = [1, 2, 3].filter(n => n <= maxF).map(n =>
      `<button onclick="window._menuFloor=${n};window.openHouseFurnitureMenu();"
        style="padding:5px 11px;border-radius:6px;border:none;font-weight:bold;font-size:11px;cursor:pointer;
        background:${window._menuFloor === n ? '#ea580c' : '#1e293b'};color:#fff;">${n} этаж</button>`
    ).join('');

    const rooms = (proj.roomsByFloor && proj.roomsByFloor[window._menuFloor]) || [{ name: 'Комната' }];
    const allFurn = house.furniture || [];

    const roomsHtml = rooms.map((r, rIdx) => {
      const rItems = allFurn.filter(f => f.floor === window._menuFloor && f.roomIdx === rIdx);
      const iconsHtml = rItems.length
        ? rItems.map(f => `
            <div style="display:flex;justify-content:space-between;align-items:center;background:#0f172a;padding:6px 8px;border-radius:7px;margin-top:4px;font-size:11px;">
              <span>${f.item.icon} <b>${f.item.name}</b> (${f.rot || 0}°)</span>
              <div style="display:flex;gap:4px;">
                <button onclick="window._rotatePlacedFurn('${f.uid}')" style="padding:3px 7px;border-radius:5px;border:none;background:#0284c7;color:#fff;cursor:pointer;">🔄 90°</button>
                <button onclick="window._removePlacedFurn('${f.uid}')" style="padding:3px 7px;border-radius:5px;border:none;background:#dc2626;color:#fff;cursor:pointer;">📦 В сумку</button>
              </div>
            </div>
          `).join('')
        : `<div style="font-size:11px;color:#64748b;margin-top:3px;">Мебель не расставлена</div>`;

      return `
        <div style="background:#1e293b;padding:8px;border-radius:8px;margin-bottom:6px;border-left:3px solid #38bdf8;">
          <div style="font-weight:bold;font-size:12px;color:#38bdf8;">🚪 ${r.name}</div>
          ${iconsHtml}
        </div>
      `;
    }).join('');

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #ea580c;width:410px;max-width:95vw;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;color:#fb923c;">🛋️ МЕНЮ ДОМА — Планировка и Мебель</span>
          <button onclick="Game.closeModal()" style="padding:4px 8px;border-radius:6px;border:none;background:#334155;color:#fff;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;gap:6px;margin-bottom:8px;">${floorTabs}</div>
        <div style="max-height:250px;overflow-y:auto;">${roomsHtml}</div>
      </div>
    `);
  };

  window._rotatePlacedFurn = function(uid) {
    const ctxHouse = getActiveHouseObj();
    if (!ctxHouse) return;
    const f = (ctxHouse.house.furniture || []).find(x => x.uid === uid);
    if (f) { f.rot = ((f.rot || 0) + 90) % 360; }
    window.openHouseFurnitureMenu();
  };

  window._removePlacedFurn = function(uid) {
    const ctxHouse = getActiveHouseObj();
    if (!ctxHouse) return;
    const list = ctxHouse.house.furniture || [];
    const idx = list.findIndex(x => x.uid === uid);
    if (idx !== -1) {
      const removed = list.splice(idx, 1)[0];
      Game.items = Game.items || [];
      Game.items.push(removed.item);
      Game.notify('📦 Мебель убрана обратно в инвентарь: ' + removed.item.name);
    }
    window.openHouseFurnitureMenu();
  };
  function drawDetailedFurniturePiece(ctx, f, x, groundY, w, h) {
    const it = f.item || {};
    const kind = it.kind || 'sofa';
    const col = it.color || '#1e3a8a';
    const rot = f.rot || 0;
    const flip = (rot === 180 || rot === 270) ? -1 : 1;
    const sideView = (rot === 90 || rot === 270);

    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(flip, 1);

    // Мягкая тень на полу под мебелью
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(0, 2, sideView ? 28 : 48, 6, 0, 0, Math.PI * 2); ctx.fill();

    if (kind === 'sofa' || kind === 'armchair') {
      const sw = kind === 'armchair' ? 46 : (sideView ? 52 : 98);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(-sw / 2, -46, sw, 26, 6); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-sw / 2 - 5, -34, sw + 10, 26, 5); ctx.fill();
      // Подушки и деревянные ножки
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(-sw / 2 + 4, -31, sw - 8, 12);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-sw / 2 + 4, -8, 6, 8);
      ctx.fillRect(sw / 2 - 10, -8, 6, 8);
    } else if (kind === 'bed1' || kind === 'bed2' || kind === 'bunk') {
      const bw = kind === 'bed1' ? 68 : 96;
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-bw / 2, -44, 6, 44);
      ctx.fillRect(bw / 2 - 6, -30, 6, 30);
      ctx.fillRect(-bw / 2, -20, bw, 12);
      // Матрас, одеяло и подушки
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-bw / 2 + 4, -28, bw - 8, 10);
      ctx.fillStyle = col;
      ctx.fillRect(-bw / 2 + 24, -29, bw - 28, 12);
      if (kind === 'bunk') {
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-bw / 2, -88, 6, 44); ctx.fillRect(bw / 2 - 6, -88, 6, 44);
        ctx.fillRect(-bw / 2, -66, bw, 8);
        ctx.fillStyle = col; ctx.fillRect(-bw / 2 + 6, -74, bw - 12, 8);
      }
    } else if (kind === 'wardrobe' || kind === 'fridge' || kind === 'freezer' || kind === 'shower') {
      const ww = kind === 'freezer' ? 54 : 62;
      const wh = kind === 'freezer' ? 52 : 118;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(-ww / 2, -wh, ww, wh, 4); ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5; ctx.strokeRect(-ww / 2, -wh, ww, wh);
      if (kind === 'shower') {
        ctx.fillStyle = 'rgba(186,230,253,0.45)';
        ctx.fillRect(-ww / 2 + 4, -wh + 4, ww - 8, wh - 12);
      } else {
        ctx.beginPath(); ctx.moveTo(0, -wh); ctx.lineTo(0, 0); ctx.stroke();
      }
    }
    else if (kind === 'kitchen' || kind === 'stove' || kind === 'table' || kind === 'pc_desk' || kind === 'ksink' || kind === 'dresser') {
      const tw = kind === 'kitchen' ? 110 : 76;
      ctx.fillStyle = col;
      ctx.fillRect(-tw / 2, -46, tw, 46);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-tw / 2 - 2, -49, tw + 4, 5);
      if (kind === 'kitchen') {
        ctx.fillStyle = col;
        ctx.fillRect(-tw / 2, -118, tw, 36);
      }
      if (kind === 'stove') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-20, -40, 40, 26);
        ctx.fillRect(-26, -118, 52, 16); // Вытяжка сверху
      }
    } else if (kind === 'ac') {
      // Настенный кондиционер с индикатором температуры
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(-42, -165, 84, 24, 6); ctx.fill();
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-34, -146, 68, 3);
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText('22°', 22, -150);
    } else if (kind === 'toilet' || kind === 'bath' || kind === 'jacuzzi' || kind === 'sink') {
      ctx.fillStyle = col;
      if (kind === 'toilet') {
        ctx.fillRect(-14, -46, 12, 24);
        ctx.beginPath(); ctx.ellipse(4, -20, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
      } else if (kind === 'bath' || kind === 'jacuzzi') {
        ctx.beginPath(); ctx.roundRect(-48, -32, 96, 32, [4, 4, 14, 14]); ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-42, -28, 84, 5);
      } else {
        ctx.fillRect(-18, -48, 36, 10);
        ctx.fillRect(-5, -38, 10, 38);
      }
    } else if (kind === 'tv' || kind === 'painting' || kind === 'curtains' || kind === 'rack' || kind === 'microwave') {
      if (kind === 'tv') {
        ctx.fillStyle = '#020617';
        ctx.fillRect(-44, -108, 88, 52);
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(-40, -104, 80, 44);
      } else if (kind === 'curtains') {
        ctx.fillStyle = col;
        if (f.curtainsOpen) {
          ctx.fillRect(-98, -155, 22, 125);
          ctx.fillRect(76, -155, 22, 125);
        } else {
          ctx.fillRect(-98, -155, 196, 125);
        }
      } else {
        ctx.fillStyle = col;
        ctx.fillRect(-32, -96, 64, 44);
      }
    } else if (kind === 'mirror') {
      // ЗЕРКАЛО С ЖИВЫМ ОТРАЖЕНИЕМ ПЕРСОНАЖА В РЕАЛЬНОМ ВРЕМЕНИ!
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(-26, -112, 52, 104, 8); ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath(); ctx.roundRect(-21, -107, 42, 94, 5); ctx.fill();

      // Живое отражение Дёсы Барбариса в зеркале (повторяет цвета одежды и движение)
      const px = typeof Game.playerX === 'number' ? Game.playerX : w * 0.5;
      const offsetRatio = Math.max(-12, Math.min(12, (px - x) * 0.12));
      const o = Game.outfit || {};
      const bodyC = (o.body && o.body.color) ? o.body.color : '#dc2626';
      const legsC = (o.legs && o.legs.color) ? o.legs.color : '#1e3a8a';

      ctx.save();
      ctx.beginPath(); ctx.rect(-21, -107, 42, 94); ctx.clip();
      ctx.translate(offsetRatio, -12);
      ctx.scale(0.82, 0.82);
      ctx.fillStyle = legsC; ctx.fillRect(-9, -34, 7, 26); ctx.fillRect(2, -34, 7, 26);
      ctx.fillStyle = bodyC; ctx.beginPath(); ctx.roundRect(-13, -64, 26, 32, 5); ctx.fill();
      ctx.fillStyle = '#f1c27d'; ctx.beginPath(); ctx.arc(0, -74, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Диагональный зеркальный блик
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-14, -95); ctx.lineTo(12, -55); ctx.stroke();
    }

    ctx.restore();
  }
  window.interactWithFurniture = function(uid) {
    const ctxHouse = getActiveHouseObj();
    if (!ctxHouse) return;
    const f = (ctxHouse.house.furniture || []).find(x => x.uid === uid);
    if (!f) return;
    const kind = f.item.kind;

    if (kind === 'bed1' || kind === 'bed2' || kind === 'bunk' || kind === 'sofa' || kind === 'armchair') {
      Game.openModal(`
        <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #38bdf8;text-align:center;">
          <h3 style="margin:0 0 8px;color:#38bdf8;">${f.item.icon} ${f.item.name}</h3>
          <div style="display:flex;gap:8px;">
            <button onclick="Game.energy=Math.min(100,(Game.energy||50)+20);Game.notify('🛋️ Вы присели отдохнуть (+20% бодрости).');Game.closeModal();" style="flex:1;padding:9px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">🪑 Сесть / Прилечь</button>
            <button onclick="Game.energy=100;Game.hour=((Game.hour||22)+8)%24;Game.day=(Game.day||1)+1;Game.notify('😴 Вы выспались! Бодрость 100%.');Game.closeModal();" style="flex:1;padding:9px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;cursor:pointer;">😴 Спать (8 ч.)</button>
          </div>
        </div>
      `);
    } else if (kind === 'bath' || kind === 'shower' || kind === 'jacuzzi') {
      Game.energy = Math.min(100, (Game.energy || 60) + 25);
      Game.health = Math.min(100, (Game.health || 80) + 10);
      Game.notify(`🚿 Вы помылись (${f.item.name})! Бодрость +25%, Здоровье +10%.`);
    } else if (kind === 'sink') {
      Game.energy = Math.min(100, (Game.energy || 60) + 10);
      Game.notify('🧼 Вы умылись прохладной водой (+10% бодрости).');
    } else if (kind === 'toilet') {
      Game.notify('🚽 Вы сходили в туалет. Полный комфорт!');
    } else if (kind === 'curtains') {
      f.curtainsOpen = !f.curtainsOpen;
      Game.notify(f.curtainsOpen ? '🪟 Шторы открыты!' : '🪟 Шторы закрыты!');
    } else if (kind === 'ac') {
      const curT = ctxHouse.house.roomTemp !== undefined ? ctxHouse.house.roomTemp : 22;
      Game.openModal(`
        <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #38bdf8;text-align:center;">
          <h3 style="margin:0 0 6px;color:#38bdf8;">❄️ Пульт кондиционера</h3>
          <div style="font-size:22px;font-weight:900;color:#4ade80;margin:8px 0;">+${curT}°C</div>
          <div style="display:flex;gap:8px;justify-content:center;">
            <button onclick="window._setHouseAcTemp(${curT - 2})" style="padding:8px 16px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">❄️ −2°C</button>
            <button onclick="window._setHouseAcTemp(${curT + 2})" style="padding:8px 16px;border-radius:8px;border:none;background:#ea580c;color:#fff;font-weight:bold;cursor:pointer;">🔥 +2°C</button>
            <button onclick="Game.closeModal()" style="padding:8px 14px;border-radius:8px;border:none;background:#475569;color:#fff;cursor:pointer;">OK</button>
          </div>
        </div>
      `);
    } else if (kind === 'tv') {
      Game.energy = Math.min(100, (Game.energy || 60) + 12);
      Game.notify('📺 Вы посмотрели новости Приморья по Smart TV (+12% настроения/бодрости).');
    } else if (kind === 'fridge' || kind === 'freezer' || kind === 'stove' || kind === 'microwave' || kind === 'kitchen') {
      if (typeof Game.openFridge === 'function' && (kind === 'fridge' || kind === 'freezer')) Game.openFridge();
      else if (typeof Game.openStove === 'function') Game.openStove();
      else Game.notify('🍳 Кухонная техника готова к использованию!');
    } else if (kind === 'pc_desk') {
      if (typeof window.openHomePcDesktop === 'function' && Game.techState && Game.techState.installedPc) window.openHomePcDesktop();
      else if (typeof window.openNotepadModal === 'function') window.openNotepadModal();
      else Game.notify('🖥️ Удобный компьютерный стол с тумбами.');
    } else {
      Game.notify(`${f.item.icon} ${f.item.name}`);
    }
  };

  window._setHouseAcTemp = function(t) {
    const ctxHouse = getActiveHouseObj();
    if (!ctxHouse) return;
    ctxHouse.house.roomTemp = Math.max(16, Math.min(30, t));
    window.interactWithFurniture((ctxHouse.house.furniture.find(x => x.item.kind === 'ac') || {}).uid);
  };
  function hookFurnitureUseItem() {
    if (!window.Game || typeof Game.useSelectedItem !== 'function' || Game.useSelectedItem._furnHooked) return;
    const origUse = Game.useSelectedItem;
    Game.useSelectedItem = function() {
      const idx = Game.invSelIdx || 0;
      const it = Array.isArray(Game.items) ? Game.items[idx] : null;
      if (it && it.type === 'furniture') {
        window._placeRot = 0;
        window._placeXPercent = 50;
        window.openFurniturePlaceModal(idx);
        return;
      }
      return origUse.apply(this, arguments);
    };
    Game.useSelectedItem._furnHooked = true;
  }

  function renderPlacedFurnitureOverlay() {
    const c = document.querySelector('canvas');
    if (!c || !window.Game) return;
    const ctxHouse = getActiveHouseObj();
    if (!ctxHouse) return;

    const ctx = c.getContext('2d');
    if (!ctx) return;
    const w = c.width, h = c.height;
    const groundY = Math.round(h * 0.72);
    const list = (ctxHouse.house.furniture || []).filter(f => f.floor === ctxHouse.floor && f.roomIdx === ctxHouse.roomIdx);

    list.forEach(f => {
      const fx = Math.round(w * ((f.xPercent || 50) / 100));
      drawDetailedFurniturePiece(ctx, f, fx, groundY, w, h);
    });
  }

  function furnLoop() {
    renderPlacedFurnitureOverlay();
    requestAnimationFrame(furnLoop);
  }
  requestAnimationFrame(furnLoop);
  function setAzBtn(id, icon, label, color, fn) {
    const panel = document.getElementById('panel') || document.getElementById('side-panel');
    if (!panel || document.getElementById(id)) return;
    const btn = document.createElement('div');
    btn.id = id;
    btn.className = 'neon-item';
    btn.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;margin:4px auto;user-select:none;';
    btn.innerHTML = `<div style="width:36px;height:36px;border-radius:50%;border:2px solid ${color};background:rgba(15,23,42,0.85);display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 0 8px ${color}66;">${icon}</div><div style="font-size:10px;color:#e2e8f0;margin-top:2px;font-weight:600;">${label}</div>`;
    btn.onclick = function(e) { e.stopPropagation(); fn(); };
    panel.appendChild(btn);
  }

  function delAzBtn(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  setInterval(function() {
    if (!window.Game) return;
    hookFurnitureUseItem();
    const loc = Game.location || '';

    // 1. Вход в «Азбуку Мебели» на 3 этаже ТРК Седанка Сити
    if (loc === 'sedanka_city' || loc === 'sedanka_hall' || loc === 'mall') {
      setAzBtn('btn-enter-azbuka', '🛋️', 'Азбука Меб.', '#ea580c', function() {
        Game.location = 'azbuka_store';
        Game.isIndoors = true;
        Game.notify('🛋️ Вы вошли в гипермаркет «Азбука Мебели» (3 этаж ТРК Седанка Сити).');
      });
    } else {
      delAzBtn('btn-enter-azbuka');
    }

    if (loc === 'azbuka_store') {
      setAzBtn('btn-azbuka-shop', '🛏️', 'Каталог', '#ea580c', window.openAzbukaMebeliShop);
      setAzBtn('btn-exit-azbuka', '🚪', 'В ТРК', '#38bdf8', function() {
        Game.location = 'sedanka_city';
        Game.isIndoors = false;
      });
    } else {
      delAzBtn('btn-azbuka-shop');
      delAzBtn('btn-exit-azbuka');
    }

    // 2. Постоянная кнопка «МЕНЮ» внутри дома/квартиры + кнопка действия рядом с мебелью
    const ctxHouse = getActiveHouseObj();
    if (ctxHouse) {
      setAzBtn('btn-house-furn-menu', '📋', 'МЕНЮ', '#ea580c', window.openHouseFurnitureMenu);

      const c = document.querySelector('canvas');
      const w = c ? c.width : 800;
      const px = typeof Game.playerX === 'number' ? Game.playerX : w * 0.5;
      const roomItems = (ctxHouse.house.furniture || []).filter(f => f.floor === ctxHouse.floor && f.roomIdx === ctxHouse.roomIdx);
      const nearFurn = roomItems.find(f => Math.abs(px - w * ((f.xPercent || 50) / 100)) <= 70);

      if (nearFurn) {
        delAzBtn('btn-use-near-furn');
        setAzBtn('btn-use-near-furn', nearFurn.item.icon || '🛋️', 'Действие', '#22c55e', function() {
          window.interactWithFurniture(nearFurn.uid);
        });
      } else {
        delAzBtn('btn-use-near-furn');
      }
    } else {
      delAzBtn('btn-house-furn-menu');
      delAzBtn('btn-use-near-furn');
    }
  }, 400);
})();
