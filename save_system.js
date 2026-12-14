(function() {
  const KEY = 'vladivostok_rp_save_v1';
  const fields = [
    'x', 'dir', 'location', 'locationName', 'isIndoors', 'money', 'health', 'hunger',
    'day', 'month', 'year', 'hour', 'minute', 'weather', 'temp', 'outfit', 'items',
    'sms', 'contacts', 'calls', 'bankBlocked', 'credit', 'bankHistory', 'stocks',
    'houseOwned', 'houseRentDays', 'houseLight', 'fines', 'probationDays',
    'carName', 'carPlate', 'taxiShift',
    'cars', 'garagesOwned', 'driveStyle', 'drivingPaid', 'theoryPassed'
  ];

  Game.saveProgress = function(silent = false) {
    try {
      const data = {};
      fields.forEach(f => { if (Game[f] !== undefined) data[f] = Game[f]; });
      localStorage.setItem(KEY, JSON.stringify(data));
      if (!silent) Game.notify('💾 Прогресс игры успешно сохранён!');
    } catch (e) {
      if (!silent) Game.notify('Ошибка сохранения');
    }
  };

  Game.save = () => Game.saveProgress(true);

  Game.loadProgress = function(silent = false) {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) { if (!silent) Game.notify('Сохранений пока нет'); return false; }
      const data = JSON.parse(raw);
      fields.forEach(f => { if (data[f] !== undefined) Game[f] = data[f]; });
      if (!Array.isArray(Game.cars)) Game.cars = [];
      if (Game.x < 0) Game.x = 280;
      document.getElementById('loc-title').textContent = Game.locationName || 'Вокзал';
      Game.updateHUD();
      if (!silent) Game.notify('📂 Сохранение загружено!');
      return true;
    } catch (e) {
      if (!silent) Game.notify('Ошибка загрузки');
      return false;
    }
  };

  Game.resetProgress = function() {
    if (!confirm('Точно удалить сохранение и начать с чистого листа?')) return;
    localStorage.removeItem(KEY);
    location.reload();
  };

  setTimeout(() => Game.loadProgress(true), 100);
  setInterval(() => Game.saveProgress(true), 10000);
  window.addEventListener('beforeunload', () => Game.saveProgress(true));

  const origOpenPhone = Game.openPhone;
  Game.openPhone = function(force) {
    origOpenPhone(force);
    const st = Game.getPhoneState ? Game.getPhoneState() : {};
    if (st.scr === 'admin') {
      const grid = document.querySelector('#modal-layer > div > div:nth-child(2) > div');
      if (!grid) return;
      const addB = (txt, bg, fn) => {
        const b = document.createElement('button');
        b.textContent = txt;
        b.style.cssText = 'background:' + bg + ';color:#fff;border:1px solid rgba(255,255,255,0.12);padding:7px;border-radius:8px;cursor:pointer;font-size:11px;font-weight:600;';
        b.onclick = fn;
        grid.appendChild(b);
      };
      addB('💾 Сохранить', '#16a34a', () => Game.saveProgress(false));
      addB('📂 Загрузить', '#0284c7', () => { Game.loadProgress(false); Game.openPhone(); });
      const rst = document.createElement('button');
      rst.textContent = '🗑️ Новая игра (Сброс)';
      rst.style.cssText = 'grid-column:span 2;background:#7f1d1d;color:#fff;border:none;padding:7px;border-radius:8px;cursor:pointer;font-size:11px;font-weight:600;';
      rst.onclick = () => Game.resetProgress();
      grid.appendChild(rst);
    }
  };
})();
(function() {
  const EXTRA_SAVE_KEY = 'vladivostok_rp_extra_v1';

  function saveExtraData() {
    try {
      const payload = {
        money: Game.money,
        bankPiggy: Game.bankPiggy || 0,
        bankCredits: Game.bankCredits || [],
        bankStocks: Game.bankStocks || {},
        items: Game.items || [],
        outfit: Game.outfit || {},
        equippedLook: Game.equippedLook || {},
        equippedItems: Game.equippedItems || {},
        wearingHeadphones: !!Game.wearingHeadphones,
        wearingGlasses: !!Game.wearingGlasses,
        mallBuyCounts: Game.mallBuyCounts || { remi: 0, sportmaster: 0, m1000: 0 },
        laptopBattery: Game.laptopBattery ?? 100,
        selfEmployed: !!Game.selfEmployed,
        portfolio: Game.portfolio || {},
        rentFlats: Game.rentFlats || [],
        rzd: Game.rzd || null,
        rzdCab: (Game.rzdCab && Game.rzdCab.active && Game.rzdCab.route) ? {
          active: true,
          routeId: Game.rzdCab.route.id,
          stopIdx: Game.rzdCab.stopIdx,
          distToNext: Game.rzdCab.distToNext,
          segmentTotal: Game.rzdCab.segmentTotal,
          speed: Game.rzdCab.speed,
          targetSpeed: Game.rzdCab.targetSpeed,
          doorsOpen: Game.rzdCab.doorsOpen,
          boardingProg: Game.rzdCab.boardingProg,
          boardingDone: Game.rzdCab.boardingDone,
          assistantOn: Game.rzdCab.assistantOn,
          goingToDepo: Game.rzdCab.goingToDepo,
          tripFines: Game.rzdCab.tripFines,
          missedStops: Game.rzdCab.missedStops
        } : null
      };
      localStorage.setItem(EXTRA_SAVE_KEY, JSON.stringify(payload));
    } catch (e) {}
  }
  function loadExtraData() {
    try {
      const raw = localStorage.getItem(EXTRA_SAVE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (typeof d.money === 'number') Game.money = d.money;
      if (typeof d.bankPiggy === 'number') Game.bankPiggy = d.bankPiggy;
      if (Array.isArray(d.bankCredits)) Game.bankCredits = d.bankCredits;
      if (d.bankStocks) Game.bankStocks = d.bankStocks;
      if (Array.isArray(d.items)) Game.items = d.items;
      if (d.outfit) Game.outfit = d.outfit;
      if (d.equippedLook) Game.equippedLook = d.equippedLook;
      if (d.equippedItems) Game.equippedItems = d.equippedItems;
      if (typeof d.wearingHeadphones === 'boolean') Game.wearingHeadphones = d.wearingHeadphones;
      if (typeof d.wearingGlasses === 'boolean') Game.wearingGlasses = d.wearingGlasses;
      if (d.mallBuyCounts) Game.mallBuyCounts = d.mallBuyCounts;
      if (typeof d.laptopBattery === 'number') Game.laptopBattery = d.laptopBattery;
      if (typeof d.selfEmployed === 'boolean') Game.selfEmployed = d.selfEmployed;
      if (d.portfolio) Game.portfolio = d.portfolio;
      if (Array.isArray(d.rentFlats)) Game.rentFlats = d.rentFlats;
      if (d.rzd && Game.rzd) Object.assign(Game.rzd, d.rzd);

      if (d.rzdCab && d.rzdCab.active && Game.rzdCab && Array.isArray(Game.rzdRoutes)) {
        const rt = Game.rzdRoutes.find(x => x.id === d.rzdCab.routeId) || Game.rzdRoutes[0];
        Object.assign(Game.rzdCab, d.rzdCab, { route: rt });
        Game.setLocation('rzd_cab', 'Кабина ЭП3Д-0033 • ' + (rt.stops[d.rzdCab.stopIdx] || ''), true, -9999);
        setTimeout(() => {
          const sl = document.getElementById('cab-speed-slider');
          const lb = document.getElementById('cab-target-lbl');
          if (sl) sl.value = Math.round(Game.rzdCab.targetSpeed || 0);
          if (lb) lb.textContent = Math.round(Game.rzdCab.targetSpeed || 0) + ' км/ч';
        }, 150);
      }
      if (typeof Game.updateHUD === 'function') Game.updateHUD();
    } catch (e) {}
  }

  const origSave = Game.save;
  Game.save = function() {
    if (origSave) origSave();
    saveExtraData();
  };

  setInterval(saveExtraData, 3000);
  window.addEventListener('beforeunload', saveExtraData);
  window.addEventListener('load', () => setTimeout(loadExtraData, 120));
})();
