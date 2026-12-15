// extra_save_sync.js — Полная синхронизация сохранений всех модулей игры (v2)
(function() {
  if (window._extraSaveSyncV2Loaded) return;
  window._extraSaveSyncV2Loaded = true;

  const SAVE_KEY = 'vladivostok_rp_modules_v2';
  const LEGACY_KEY = 'vladivostok_rp_modules_v1';

  const STATE_KEYS = [
    // Базовые и ранние модули
    'energy', 'hasCold', 'illness', 'hasMedCard', 'medCommissionPassed',
    'hasDriverLicense', 'driverLicense', 'hasMilitaryId', 'militaryId',
    'careerDocs', 'workBook', 'laborBook', 'wardrobe', 'fridgeItems',
    'gkhBill', 'extraElectricBill', 'gosNotices', 'sms',
    'houseOwned', 'houseRentDays', 'residenceAddress', 'inOwnHouse',
    'cars', 'carBuyTotalDays', 'hasSts',

    // Новые модули (Шаги 1–5 и Спец-заметка)
    'medCommission',
    'smp',
    'wb',
    'techState',
    'wearables',
    'greenCorner',
    'realEstate',
    'apartmentFurniture'
  ];

  function collectSnapshot() {
    if (!window.Game) return null;
    const snap = { _savedAt: Date.now() };
    STATE_KEYS.forEach(function(k) {
      if (Game[k] !== undefined) {
        try {
          snap[k] = JSON.parse(JSON.stringify(Game[k]));
        } catch (e) {}
      }
    });
    // На смене СМП не сохраняем зависший экран осмотра/поездки
    if (snap.smp) {
      snap.smp.activeCall = null;
      snap.smp.callStage = 'idle';
    }
    if (snap.wearables) {
      snap.wearables.isPlaying = false;
    }
    return snap;
  }

  function saveExtraModules() {
    try {
      const snap = collectSnapshot();
      if (snap) {
        localStorage.setItem(SAVE_KEY, JSON.stringify(snap));
      }
    } catch (e) {}
  }

  function loadExtraModules() {
    if (!window.Game) return;
    try {
      const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (!raw) return;
      const snap = JSON.parse(raw);
      if (!snap || typeof snap !== 'object') return;

      STATE_KEYS.forEach(function(k) {
        if (snap[k] !== undefined) {
          Game[k] = snap[k];
        }
      });
    } catch (e) {}
  }

  function clearExtraModules() {
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem(LEGACY_KEY);
    } catch (e) {}
  }

  window.saveExtraModules = saveExtraModules;
  window.loadExtraModules = loadExtraModules;
  window.clearExtraModules = clearExtraModules;

  function hookGameSaveMethods() {
    if (!window.Game) return;

    if (typeof Game.save === 'function' && !Game.save._extraV2Hooked) {
      const origSave = Game.save;
      Game.save = function() {
        const res = origSave.apply(this, arguments);
        saveExtraModules();
        return res;
      };
      Game.save._extraV2Hooked = true;
    }

    if (typeof Game.load === 'function' && !Game.load._extraV2Hooked) {
      const origLoad = Game.load;
      Game.load = function() {
        const res = origLoad.apply(this, arguments);
        loadExtraModules();
        return res;
      };
      Game.load._extraV2Hooked = true;
    }

    ['newGame', 'resetGame', 'hardReset'].forEach(function(fnName) {
      if (typeof Game[fnName] === 'function' && !Game[fnName]._extraV2Hooked) {
        const origReset = Game[fnName];
        Game[fnName] = function() {
          clearExtraModules();
          return origReset.apply(this, arguments);
        };
        Game[fnName]._extraV2Hooked = true;
      }
    });
  }

  let initialLoaded = false;

  function bootSync() {
    if (!window.Game) return;
    hookGameSaveMethods();
    if (!initialLoaded) {
      initialLoaded = true;
      loadExtraModules();
    }
  }

  // Пытаемся загрузить сразу и контролируем каждые 2 секунды
  bootSync();
  setInterval(function() {
    bootSync();
  }, 2000);

  // Фоновое автосохранение каждые 8 секунд
  setInterval(function() {
    if (window.Game && initialLoaded) {
      saveExtraModules();
    }
  }, 8000);

  // Гарантированное сохранение при закрытии или обновлении страницы
  window.addEventListener('beforeunload', function() {
    if (window.Game && initialLoaded) {
      saveExtraModules();
    }
  });
})();

