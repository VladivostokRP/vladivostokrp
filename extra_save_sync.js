// extra_save_sync.js — Полная синхронизация сохранений всех модулей игры (v3)
(function() {
  if (window._extraSaveSyncV3Loaded) return;
  window._extraSaveSyncV3Loaded = true;

  const SAVE_KEY = 'vladivostok_rp_modules_v2';
  const LEGACY_KEY = 'vladivostok_rp_modules_v1';

  const STATE_KEYS = [
    // Инвентарь, одежда и базовые параметры
    'items', 'outfit', 'wardrobe', 'fridgeItems',
    'energy', 'hasCold', 'illness',

    // Документы, медкомиссия, В/У, военник, трудовая
    'hasMedCard', 'medCommissionPassed', 'medCommission',
    'hasDriverLicense', 'driverLicense', 'hasMilitaryId', 'militaryId',
    'careerDocs', 'workBook', 'laborBook',

    // ЖКХ, связь, прописка, авто
    'gkhBill', 'extraElectricBill', 'gosNotices', 'sms',
    'houseOwned', 'houseRentDays', 'residenceAddress', 'inOwnHouse',
    'cars', 'carBuyTotalDays', 'hasSts',

    // Все новые модули (СМП, ВБ, М.Видео/ПК, Часы/Музыка, Зелёный угол, Дом и Мебель)
    'smp', 'wb', 'techState', 'wearables',
    'greenCorner', 'realEstate', 'apartmentFurniture'
  ];

  function hasValidEstateData(re) {
    if (!re || typeof re !== 'object') return false;
    const hasPlots = Array.isArray(re.ownedPlots) && re.ownedPlots.length > 0;
    const hasHouses = re.houses && typeof re.houses === 'object' && Object.keys(re.houses).length > 0;
    return hasPlots || hasHouses;
  }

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
      if (!snap) return;

      const prevRaw = localStorage.getItem(SAVE_KEY);
      if (prevRaw) {
        const prevSnap = JSON.parse(prevRaw);
        if (prevSnap && !hasValidEstateData(snap.realEstate) && hasValidEstateData(prevSnap.realEstate)) {
          snap.realEstate = prevSnap.realEstate;
        }
        if (prevSnap && Array.isArray(prevSnap.items) && prevSnap.items.length > 0 && (!Array.isArray(snap.items) || snap.items.length === 0)) {
          snap.items = prevSnap.items;
        }
      }

      localStorage.setItem(SAVE_KEY, JSON.stringify(snap));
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
          if (k === 'items' && Array.isArray(snap.items) && snap.items.length === 0 && Array.isArray(Game.items) && Game.items.length > 0) {
            return;
          }
          Game[k] = JSON.parse(JSON.stringify(snap[k]));
        }
      });

      if (window._estateState && snap.realEstate) {
        Object.assign(window._estateState, JSON.parse(JSON.stringify(snap.realEstate)));
      }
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

  function hookGameMethods() {
    if (!window.Game) return;

    ['save', 'closeModal', 'notify'].forEach(function(fnName) {
      if (typeof Game[fnName] === 'function' && !Game[fnName]._extraV3Hooked) {
        const origFn = Game[fnName];
        Game[fnName] = function() {
          const res = origFn.apply(this, arguments);
          if (window._extraSyncReady) saveExtraModules();
          return res;
        };
        Game[fnName]._extraV3Hooked = true;
      }
    });

    if (typeof Game.load === 'function' && !Game.load._extraV3Hooked) {
      const origLoad = Game.load;
      Game.load = function() {
        const res = origLoad.apply(this, arguments);
        loadExtraModules();
        return res;
      };
      Game.load._extraV3Hooked = true;
    }

    ['newGame', 'resetGame', 'hardReset'].forEach(function(fnName) {
      if (typeof Game[fnName] === 'function' && !Game[fnName]._extraV3Hooked) {
        const origReset = Game[fnName];
        Game[fnName] = function() {
          clearExtraModules();
          return origReset.apply(this, arguments);
        };
        Game[fnName]._extraV3Hooked = true;
      }
    });
  }

  function restoreSequence() {
    if (!window.Game) return;
    hookGameMethods();
    loadExtraModules();
  }

  restoreSequence();
  setTimeout(restoreSequence, 400);
  setTimeout(function() {
    restoreSequence();
    window._extraSyncReady = true;
  }, 1200);

  setInterval(function() {
    if (!window.Game) return;
    hookGameMethods();
    if (window._extraSyncReady) saveExtraModules();
  }, 5000);

  window.addEventListener('beforeunload', function() {
    if (window.Game && window._extraSyncReady) saveExtraModules();
  });
})();

