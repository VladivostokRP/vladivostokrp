// stroy25_app.js — Приложение «Строй25.рф» (Заказ строителей, Конструктор 5 плашек, Азбука Мебели Онлайн)
(function() {
  if (window._stroy25Loaded) return;
  window._stroy25Loaded = true;

  const ROOM_NAMES = ['Гостиная', 'Кухня', 'Спальня', 'Ванная', 'Кабинет', 'Детская', 'Гардеробная', 'Прихожая'];

  function createDefaultProject(plotId) {
    return {
      plotId: plotId || 'plot_1',
      floors: 1,
      activeFloorTab: 1,
      selectedRoomIdx: 0,
      roomsByFloor: {
        1: [
          { name: 'Гостиная', winType: 'double', hasStairs: false, wallType: 'striped', wallColor: '#f8fafc' },
          { name: 'Кухня', winType: 'single', hasStairs: false, wallType: 'tile', wallColor: '#e2e8f0' },
          { name: 'Ванная', winType: 'ceiling', hasStairs: false, wallType: 'tile', wallColor: '#bae6fd' }
        ],
        2: [
          { name: 'Спальня', winType: 'double', hasStairs: true, wallType: 'plaster', wallColor: '#fef3c7' },
          { name: 'Кабинет', winType: 'single', hasStairs: false, wallType: 'striped', wallColor: '#e0f2fe' }
        ],
        3: [
          { name: 'Спальня', winType: 'double', hasStairs: true, wallType: 'plaster', wallColor: '#f3e8ff' }
        ]
      },
      comms: 'both', // 'plumbing' | 'electric' | 'both' | 'none'
      exteriorStyle: 'white_panels', // 'stone_brick' | 'brick' | 'concrete' | 'white_panels'
      exteriorColor: '#cbd5e1',
      crew: { builders: true, electricians: true, plumbers: true, designers: false, assemblers: false }
    };
  }

  function getDraft() {
    if (!window._stroy25Draft) window._stroy25Draft = createDefaultProject('plot_1');
    return window._stroy25Draft;
  }
  function syncFloorsAndStairs(proj) {
    for (let f = 1; f <= 3; f++) {
      if (!Array.isArray(proj.roomsByFloor[f]) || !proj.roomsByFloor[f].length) {
        proj.roomsByFloor[f] = [{ name: f === 1 ? 'Гостиная' : 'Спальня', winType: 'double', hasStairs: f > 1, wallType: 'striped', wallColor: '#f8fafc' }];
      }
    }
    if (proj.activeFloorTab > proj.floors) proj.activeFloorTab = proj.floors;
    const curRooms = proj.roomsByFloor[proj.activeFloorTab];
    if (proj.selectedRoomIdx >= curRooms.length) proj.selectedRoomIdx = 0;
  }

  function calcProjectTotals(proj) {
    let totalRooms = 0;
    let winCost = 0;
    for (let f = 1; f <= proj.floors; f++) {
      const list = proj.roomsByFloor[f] || [];
      totalRooms += list.length;
      list.forEach(r => {
        if (r.winType === 'double') winCost += 18000;
        else if (r.winType === 'single') winCost += 11000;
        else winCost += 7500;
        if (r.hasStairs && proj.floors > 1) winCost += 35000;
      });
    }

    const planCost = proj.floors * 140000 + totalRooms * 45000 + winCost;
    const commCost = proj.comms === 'both' ? 95000 : (proj.comms === 'plumbing' || proj.comms === 'electric' ? 52000 : 0);

    const extPrices = { stone_brick: 135000, brick: 110000, concrete: 75000, white_panels: 95000 };
    const designCost = (extPrices[proj.exteriorStyle] || 95000) + totalRooms * 22000;

    let crewCost = 0;
    if (proj.crew.builders) crewCost += 85000 * proj.floors;
    if (proj.crew.electricians) crewCost += 35000;
    if (proj.crew.plumbers) crewCost += 35000;
    if (proj.crew.designers) crewCost += 45000;
    if (proj.crew.assemblers) crewCost += 25000;

    const grandTotal = planCost + commCost + designCost + crewCost;
    const buildDays = proj.floors === 1 ? 1 : (proj.floors === 2 ? 2 : 3);
    return { planCost, commCost, designCost, crewCost, grandTotal, buildDays, totalRooms };
  }
  window._s25Tab = 'builders'; // 'builders' | 'constructor' | 'azbuka'
  window._s25Plaque = 1;       // 1..5

  window.openStroy25App = function(tab, plotId) {
    if (tab) window._s25Tab = tab;
    const proj = getDraft();
    if (plotId) proj.plotId = plotId;
    syncFloorsAndStairs(proj);

    const re = typeof window.getEstateState === 'function' ? window.getEstateState() : (Game.realEstate || { ownedPlots: [], houses: {} });
    const owned = re.ownedPlots || [];
    const plotsCatalog = window.PLOTS_CATALOG || [];

    let mainHtml = '';

    if (window._s25Tab === 'builders') {
      if (!owned.length) {
        mainHtml = `
          <div style="background:#1e293b;padding:14px;border-radius:10px;text-align:center;">
            <div style="font-size:14px;font-weight:bold;color:#fbbf24;margin-bottom:6px;">⚠️ У вас ещё нет земельного участка!</div>
            <p style="font-size:12px;color:#cbd5e1;margin:0 0 10px;">
              Для заказа строительной бригады сначала приобретите участок в <b>ЗКП «Лазурные Берега»</b> (автобус М43).
            </p>
            <button onclick="if(window.openLazurnyePlotsModal)window.openLazurnyePlotsModal();" style="padding:8px 14px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">🌊 Посмотреть участки</button>
          </div>
        `;
      } else {
        const opts = owned.map(pid => {
          const pl = plotsCatalog.find(x => x.id === pid);
          const busy = re.houses && re.houses[pid];
          return `<option value="${pid}" ${proj.plotId === pid ? 'selected' : ''}>${pl ? pl.title : pid} ${busy ? '(Уже застроен)' : '(Свободен)'}</option>`;
        }).join('');

        mainHtml = `
          <div style="background:#1e293b;padding:12px;border-radius:10px;">
            <div style="font-size:13px;font-weight:bold;color:#38bdf8;margin-bottom:6px;">👷 Выберите участок для строительства коттеджа:</div>
            <select onchange="window._s25SetPlot(this.value)" style="width:100%;padding:8px;border-radius:7px;background:#0f172a;color:#fff;border:1px solid #38bdf8;margin-bottom:10px;font-size:12px;">
              ${opts}
            </select>
            <div style="font-size:12px;color:#cbd5e1;line-height:1.5;margin-bottom:12px;">
              Бригада <b>«Строй25.рф»</b> выполнит строительство дома под ключ по вашему индивидуальному проекту (1–3 этажа, живые окна, разводка коммуникаций и отделка).
            </div>
            <button onclick="window.openStroy25App('constructor')" style="width:100%;padding:10px;border-radius:8px;border:none;background:#ea580c;color:#fff;font-weight:bold;font-size:13px;cursor:pointer;">📐 Перейти в Конструктор заказа →</button>
          </div>
        `;
      }
    }
    if (window._s25Tab === 'constructor') {
      const totals = calcProjectTotals(proj);
      const pNav = [1, 2, 3, 4, 5].map(n =>
        `<button onclick="window._s25Plaque=${n};window.openStroy25App('constructor');"
          style="padding:5px 7px;border-radius:6px;border:none;font-size:10px;font-weight:bold;cursor:pointer;
          background:${window._s25Plaque === n ? '#ea580c' : '#1e293b'};color:#fff;">Плашка ${n}</button>`
      ).join('');

      let plaqueBody = '';

      if (window._s25Plaque === 1) {
        const fl = proj.activeFloorTab;
        const rooms = proj.roomsByFloor[fl] || [];
        const selR = rooms[proj.selectedRoomIdx] || rooms[0];

        const schemeHtml = rooms.map((r, idx) => {
          const isSel = idx === proj.selectedRoomIdx;
          const winIcon = r.winType === 'double' ? '🪟🪟' : (r.winType === 'single' ? '🪟' : '▫️');
          return `
            <div onclick="window._s25SelRoom(${idx})" style="background:${isSel ? '#0369a1' : '#0f172a'};border:2px solid ${isSel ? '#38bdf8' : '#475569'};
              border-radius:8px;padding:7px;cursor:pointer;text-align:center;">
              <div style="font-size:11px;font-weight:bold;color:#fff;">${r.name}</div>
              <div style="font-size:11px;margin-top:2px;">${winIcon} ${r.hasStairs && proj.floors > 1 ? '🪜' : ''}</div>
            </div>
          `;
        }).join('');

        const floorBtns = [1, 2, 3].filter(n => n <= proj.floors).map(n =>
          `<button onclick="window._s25SetFloorTab(${n})" style="padding:4px 10px;border-radius:6px;border:none;font-size:11px;font-weight:bold;cursor:pointer;
            background:${fl === n ? '#38bdf8' : '#1e293b'};color:${fl === n ? '#0f172a' : '#fff'};">${n} этаж</button>`
        ).join('');

        plaqueBody = `
          <div style="font-size:12px;font-weight:bold;color:#fb923c;margin-bottom:5px;">1. Планировка дома (Итого по плашке: ${totals.planCost.toLocaleString('ru-RU')} ₽)</div>
          <div style="display:flex;gap:6px;align-items:center;margin-bottom:6px;font-size:11px;">
            <span>Этажей:</span>
            ${[1, 2, 3].map(n => `<button onclick="window._s25SetFloors(${n})" style="padding:3px 9px;border-radius:5px;border:none;background:${proj.floors===n?'#16a34a':'#334155'};color:#fff;font-weight:bold;cursor:pointer;">${n}</button>`).join('')}
            <span style="margin-left:6px;">Комнат на ${fl} эт.: <b>${rooms.length}</b></span>
            <button onclick="window._s25AddRoom()" style="padding:3px 7px;border-radius:5px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">+ Комната</button>
            <button onclick="window._s25DelRoom()" style="padding:3px 7px;border-radius:5px;border:none;background:#dc2626;color:#fff;font-weight:bold;cursor:pointer;">−</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;background:#020617;padding:7px;border-radius:8px;margin-bottom:6px;">
            ${schemeHtml}
          </div>
          <div style="display:flex;justify-content:center;gap:6px;margin-bottom:8px;">${floorBtns}</div>
          <div style="background:#1e293b;padding:7px;border-radius:8px;font-size:11px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
            <span>Комната:</span>
            <select onchange="window._s25RoomName(this.value)" style="padding:4px;border-radius:5px;background:#0f172a;color:#fff;border:1px solid #38bdf8;">
              ${ROOM_NAMES.map(rn => `<option value="${rn}" ${selR.name === rn ? 'selected' : ''}>${rn}</option>`).join('')}
            </select>
            <span>Окно:</span>
            <select onchange="window._s25RoomWin(this.value)" style="padding:4px;border-radius:5px;background:#0f172a;color:#fff;border:1px solid #38bdf8;">
              <option value="double" ${selR.winType==='double'?'selected':''}>Двойное</option>
              <option value="single" ${selR.winType==='single'?'selected':''}>Одинарное</option>
              <option value="ceiling" ${selR.winType==='ceiling'?'selected':''}>Маленькое потолочное</option>
            </select>
            ${proj.floors > 1 ? `<label style="cursor:pointer;"><input type="checkbox" ${selR.hasStairs ? 'checked' : ''} onchange="window._s25ToggleStairs(this.checked)"> 🪜 Лестница</label>` : ''}
          </div>
        `;
      }
      if (window._s25Plaque === 2) {
        const opts = [
          { id: 'both', title: 'Сантехника + Электрика (Полный пакет)', price: '95 000 ₽' },
          { id: 'plumbing', title: 'Только Сантехника (вода, канализация)', price: '52 000 ₽' },
          { id: 'electric', title: 'Только Электрика (щиток, розетки, свет)', price: '52 000 ₽' },
          { id: 'none', title: 'Ничего (коробка без коммуникаций)', price: '0 ₽' }
        ];
        plaqueBody = `
          <div style="font-size:12px;font-weight:bold;color:#fb923c;margin-bottom:6px;">2. Коммуникации (ИТОГО: ${totals.commCost.toLocaleString('ru-RU')} ₽)</div>
          ${opts.map(o => `
            <div onclick="window._s25SetComms('${o.id}')" style="background:${proj.comms===o.id?'#0369a1':'#1e293b'};border:1px solid ${proj.comms===o.id?'#38bdf8':'#334155'};
              padding:8px 10px;border-radius:8px;margin-bottom:5px;display:flex;justify-content:space-between;cursor:pointer;font-size:12px;">
              <span>${proj.comms===o.id ? '🔘' : '⚪'} ${o.title}</span>
              <b style="color:#4ade80;">${o.price}</b>
            </div>
          `).join('')}
        `;
      }

      if (window._s25Plaque === 3) {
        const fl = proj.activeFloorTab;
        const rooms = proj.roomsByFloor[fl] || [];
        const selR = rooms[proj.selectedRoomIdx] || rooms[0];

        plaqueBody = `
          <div style="font-size:12px;font-weight:bold;color:#fb923c;margin-bottom:5px;">3. Дизайн снаружи и внутри (ИТОГО: ${totals.designCost.toLocaleString('ru-RU')} ₽)</div>
          <div style="background:#1e293b;padding:7px;border-radius:8px;margin-bottom:6px;font-size:11px;">
            <b>Фасад снаружи:</b>
            <select onchange="window._s25ExtStyle(this.value)" style="padding:4px;border-radius:5px;background:#0f172a;color:#fff;border:1px solid #38bdf8;margin-left:4px;">
              <option value="stone_brick" ${proj.exteriorStyle==='stone_brick'?'selected':''}>Каменный кирпич</option>
              <option value="brick" ${proj.exteriorStyle==='brick'?'selected':''}>Кирпич классический</option>
              <option value="concrete" ${proj.exteriorStyle==='concrete'?'selected':''}>Бетон (RGB палитра)</option>
              <option value="white_panels" ${proj.exteriorStyle==='white_panels'?'selected':''}>Белые горизонтальные панели</option>
            </select>
            ${proj.exteriorStyle === 'concrete' ? `<input type="color" value="${proj.exteriorColor}" onchange="window._s25ExtCol(this.value)" style="vertical-align:middle;margin-left:5px;">` : ''}
          </div>
          <div style="background:#1e293b;padding:7px;border-radius:8px;font-size:11px;">
            <div style="margin-bottom:5px;"><b>Внутри покомнатно (${fl} этаж):</b> выберите комнату ниже</div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px;">
              ${rooms.map((r, i) => `<button onclick="window._s25SelRoom(${i})" style="padding:3px 8px;border-radius:5px;border:none;background:${i===proj.selectedRoomIdx?'#0284c7':'#334155'};color:#fff;cursor:pointer;">${r.name}</button>`).join('')}
              ${[1,2,3].filter(n=>n<=proj.floors).map(n => `<button onclick="window._s25SetFloorTab(${n})" style="padding:3px 7px;border-radius:5px;border:none;background:${fl===n?'#eab308':'#0f172a'};color:${fl===n?'#000':'#fff'};cursor:pointer;">${n} эт</button>`).join('')}
            </div>
            <div>
              Отделка стены (<b>${selR.name}</b>):
              <select onchange="window._s25RoomWall(this.value)" style="padding:4px;border-radius:5px;background:#0f172a;color:#fff;border:1px solid #38bdf8;">
                <option value="striped" ${selR.wallType==='striped'?'selected':''}>Современные полосатые обои</option>
                <option value="plaster" ${selR.wallType==='plaster'?'selected':''}>Штукатурная фактура (RGB)</option>
                <option value="concrete" ${selR.wallType==='concrete'?'selected':''}>Бетон (RGB)</option>
                <option value="tile" ${selR.wallType==='tile'?'selected':''}>Керамогранит / Плитка</option>
              </select>
              <input type="color" value="${selR.wallColor || '#f8fafc'}" onchange="window._s25RoomCol(this.value)" style="vertical-align:middle;margin-left:5px;">
            </div>
          </div>
        `;
      }
      if (window._s25Plaque === 4) {
        const crewList = [
          { key: 'builders', label: '👷 Строители-монолитчики (обязательно)', price: (85000 * proj.floors).toLocaleString('ru-RU') + ' ₽', lock: true },
          { key: 'electricians', label: '⚡ Бригада электриков', price: '35 000 ₽' },
          { key: 'plumbers', label: '🚰 Бригада сантехников', price: '35 000 ₽' },
          { key: 'designers', label: '🎨 Дизайнеры интерьера', price: '45 000 ₽' },
          { key: 'assemblers', label: '🪚 Сборщики встроенных конструкций', price: '25 000 ₽' }
        ];
        plaqueBody = `
          <div style="font-size:12px;font-weight:bold;color:#fb923c;margin-bottom:6px;">4. Работа бригады (ИТОГО: ${totals.crewCost.toLocaleString('ru-RU')} ₽)</div>
          ${crewList.map(c => `
            <label style="display:flex;justify-content:space-between;align-items:center;background:#1e293b;padding:7px 9px;border-radius:7px;margin-bottom:5px;font-size:12px;cursor:pointer;">
              <span><input type="checkbox" ${proj.crew[c.key] ? 'checked' : ''} ${c.lock ? 'disabled' : ''} onchange="window._s25ToggleCrew('${c.key}', this.checked)"> ${c.label}</span>
              <b style="color:#4ade80;">${c.price}</b>
            </label>
          `).join('')}
        `;
      }

      if (window._s25Plaque === 5) {
        const pl = plotsCatalog.find(x => x.id === proj.plotId);
        plaqueBody = `
          <div style="font-size:12px;font-weight:bold;color:#4ade80;margin-bottom:6px;">5. Итоговая смета проекта «Строй25.рф»</div>
          <div style="background:#1e293b;padding:9px;border-radius:8px;font-size:12px;line-height:1.6;margin-bottom:9px;">
            <div>📍 Участок: <b>${pl ? pl.title : proj.plotId}</b></div>
            <div>🏢 Этажей: <b>${proj.floors}</b> • Комнат: <b>${totals.totalRooms}</b></div>
            <div>⏱️ Срок строительства: <b>${totals.buildDays} игр. дн.</b></div>
            <hr style="border-color:#334155;margin:5px 0;">
            <div style="font-size:14px;">💰 ОБЩИЙ ИТОГО: <b style="color:#4ade80;">${totals.grandTotal.toLocaleString('ru-RU')} ₽</b></div>
          </div>
          <div style="display:flex;gap:8px;">
            <button onclick="window._confirmStroy25Build()" style="flex:1;padding:10px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;cursor:pointer;">✅ Подтвердить и оплатить</button>
            <button onclick="Game.closeModal()" style="padding:10px 14px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-weight:bold;cursor:pointer;">Отмена</button>
          </div>
        `;
      }

      mainHtml = `
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-bottom:8px;">${pNav}</div>
        ${plaqueBody}
      `;
    }
    if (window._s25Tab === 'azbuka') {
      const furnList = window.AZBUKA_CATALOG || [];
      if (furnList.length && typeof window.renderAzbukaOnlineTab === 'function') {
        mainHtml = window.renderAzbukaOnlineTab();
      } else {
        mainHtml = `
          <div style="background:#1e293b;padding:12px;border-radius:9px;text-align:center;font-size:12px;">
            <div style="font-weight:bold;color:#38bdf8;margin-bottom:5px;">🛋️ Онлайн-каталог «Азбука Мебели»</div>
            <p style="color:#cbd5e1;margin:0 0 8px;">Заказывайте любую мебель, кухни, технику, зеркала и кондиционеры прямо в инвентарь!</p>
            <button onclick="if(window.openAzbukaMebeliShop)window.openAzbukaMebeliShop('online');" style="padding:8px 14px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">Открыть каталог мебели</button>
          </div>
        `;
      }
    }

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #ea580c;width:430px;max-width:95vw;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;font-size:15px;color:#fb923c;">🏗️ СТРОЙ25.РФ • Владивосток</span>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#334155;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:9px;">
          <button onclick="window.openStroy25App('builders')" style="padding:6px;border-radius:7px;border:none;background:${window._s25Tab==='builders'?'#ea580c':'#1e293b'};color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">👷 Заказ строителей</button>
          <button onclick="window.openStroy25App('constructor')" style="padding:6px;border-radius:7px;border:none;background:${window._s25Tab==='constructor'?'#ea580c':'#1e293b'};color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">📐 Конструктор</button>
          <button onclick="window.openStroy25App('azbuka')" style="padding:6px;border-radius:7px;border:none;background:${window._s25Tab==='azbuka'?'#ea580c':'#1e293b'};color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">🛋️ Азбука Мебели</button>
        </div>
        ${mainHtml}
      </div>
    `);
  };
  window._s25SetPlot = function(v) { getDraft().plotId = v; };
  window._s25SetFloors = function(n) { const p = getDraft(); p.floors = n; syncFloorsAndStairs(p); window.openStroy25App('constructor'); };
  window._s25SetFloorTab = function(n) { const p = getDraft(); p.activeFloorTab = n; p.selectedRoomIdx = 0; window.openStroy25App('constructor'); };
  window._s25SelRoom = function(i) { getDraft().selectedRoomIdx = i; window.openStroy25App('constructor'); };

  window._s25AddRoom = function() {
    const p = getDraft();
    const list = p.roomsByFloor[p.activeFloorTab];
    if (list.length >= 6) { Game.notify('⚠️ Максимум 6 комнат на одном этаже.'); return; }
    list.push({ name: 'Спальня', winType: 'single', hasStairs: false, wallType: 'striped', wallColor: '#f8fafc' });
    p.selectedRoomIdx = list.length - 1;
    window.openStroy25App('constructor');
  };

  window._s25DelRoom = function() {
    const p = getDraft();
    const list = p.roomsByFloor[p.activeFloorTab];
    if (list.length <= 1) return;
    list.splice(p.selectedRoomIdx, 1);
    p.selectedRoomIdx = Math.max(0, p.selectedRoomIdx - 1);
    window.openStroy25App('constructor');
  };

  window._s25RoomName = function(v) { const p = getDraft(); p.roomsByFloor[p.activeFloorTab][p.selectedRoomIdx].name = v; window.openStroy25App('constructor'); };
  window._s25RoomWin = function(v) { const p = getDraft(); p.roomsByFloor[p.activeFloorTab][p.selectedRoomIdx].winType = v; window.openStroy25App('constructor'); };
  window._s25ToggleStairs = function(ch) { const p = getDraft(); p.roomsByFloor[p.activeFloorTab][p.selectedRoomIdx].hasStairs = ch; window.openStroy25App('constructor'); };
  window._s25SetComms = function(v) { getDraft().comms = v; window.openStroy25App('constructor'); };
  window._s25ExtStyle = function(v) { getDraft().exteriorStyle = v; window.openStroy25App('constructor'); };
  window._s25ExtCol = function(v) { getDraft().exteriorColor = v; };
  window._s25RoomWall = function(v) { const p = getDraft(); p.roomsByFloor[p.activeFloorTab][p.selectedRoomIdx].wallType = v; window.openStroy25App('constructor'); };
  window._s25RoomCol = function(v) { const p = getDraft(); p.roomsByFloor[p.activeFloorTab][p.selectedRoomIdx].wallColor = v; };
  window._s25ToggleCrew = function(k, ch) { getDraft().crew[k] = ch; window.openStroy25App('constructor'); };
  window._confirmStroy25Build = function() {
    const proj = JSON.parse(JSON.stringify(getDraft()));
    const totals = calcProjectTotals(proj);
    const re = typeof window.getEstateState === 'function' ? window.getEstateState() : Game.realEstate;
    if (!re || !re.ownedPlots.includes(proj.plotId)) {
      Game.notify('❌ Сначала купите выбранный участок в ЗКП «Лазурные Берега»!');
      return;
    }

    const startConstruction = function() {
      const nowDay = (Game.day || 1) + ((Game.month || 1) - 1) * 30 + ((Game.year || 2025) - 2025) * 365;
      re.houses[proj.plotId] = {
        status: 'building',
        readyTotalDays: nowDay + totals.buildDays,
        project: proj,
        furniture: [] // { id, item, floor, roomIdx, x, rot }
      };
      window._stroy25Draft = createDefaultProject(proj.plotId);
      Game.notify(`🏗️ Договор со Строй25.рф оплачен! Дом будет построен через ${totals.buildDays} игр. дн.`);
    };

    Game.closeModal();
    if (typeof Game.requestPayment === 'function') {
      Game.requestPayment('Строй25.рф (Строительство дома)', totals.grandTotal, startConstruction);
      setTimeout(function() {
        if (typeof Game.openPhone === 'function') {
          Game.openPhone(true);
          if (typeof Game.setPhoneScreen === 'function') Game.setPhoneScreen('sms');
        }
      }, 1800);
    } else if ((Game.money || 0) >= totals.grandTotal) {
      Game.money -= totals.grandTotal;
      startConstruction();
    } else {
      Game.notify('❌ Недостаточно средств на счёте ДВБанка!');
    }
  };

  setInterval(function() {
    if (!window.Game) return;
    const grids = document.querySelectorAll('#modal-layer div');
    grids.forEach(function(d) {
      if (d.style && d.style.display === 'grid' && d.children.length >= 5 && !d.querySelector('#app-icon-stroy25')) {
        const txt = d.innerText || '';
        if (txt.includes('ДВБанк') || txt.includes('Госуслуги') || txt.includes('Wildberries')) {
          const it = document.createElement('div');
          it.id = 'app-icon-stroy25';
          it.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;';
          it.innerHTML = '<div style="width:48px;height:48px;border-radius:13px;background:linear-gradient(135deg,#ea580c,#f59e0b);display:flex;align-items:center;justify-content:center;font-size:22px;color:#fff;box-shadow:0 4px 12px rgba(234,88,12,0.5);">🏗️</div><div style="font-size:10px;font-weight:600;">Строй25.рф</div>';
          it.onclick = function(e) { e.stopPropagation(); window.openStroy25App('builders'); };
          d.appendChild(it);
        }
      }
    });
  }, 400);
})();
