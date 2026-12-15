// extra_save_sync.js — Синхронизация сохранений всех модулей (v4, с защитой от удвоения предметов)
(function() {
  if (window._extraSaveSyncV4Loaded) return;
  window._extraSaveSyncV4Loaded = true;

  const SAVE_KEY = 'vladivostok_rp_modules_v2';
  const LEGACY_KEY = 'vladivostok_rp_modules_v1';

  const STATE_KEYS = [
    'outfit', 'wardrobe', 'fridgeItems',
    'energy', 'hasCold', 'illness',
    'hasMedCard', 'medCommissionPassed', 'medCommission',
    'hasDriverLicense', 'driverLicense', 'hasMilitaryId', 'militaryId',
    'careerDocs', 'workBook', 'laborBook',
    'gkhBill', 'extraElectricBill', 'gosNotices', 'sms',
    'houseOwned', 'houseRentDays', 'residenceAddress', 'inOwnHouse',
    'cars', 'carBuyTotalDays', 'hasSts',
    'smp', 'wb', 'techState', 'wearables',
    'greenCorner', 'realEstate', 'apartmentFurniture'
  ];

  // Защита от двойного добавления одного и того же предмета при покупке (анти-дубль 350 мс)
  let lastPushSig = '';
  let lastPushTime = 0;

  function patchItemsAntiDuplicate() {
    if (!window.Game || !Array.isArray(Game.items) || Game.items._antiDupPatched) return;
    const origPush = Game.items.push;
    Game.items.push = function() {
      const now = Date.now();
      const filtered = [];
      for (let i = 0; i < arguments.length; i++) {
        const it = arguments[i];
        if (it && typeof it === 'object') {
          const sig = String(it.name || '') + '|' + String(it.type || '') + '|' + String(it.kind || '');
          if (sig === lastPushSig && (now - lastPushTime) < 350) {
            continue; // Блокируем мгновенный дубль при двойном срабатывании оплаты
          }
          lastPushSig = sig;
          lastPushTime = now;
        }
        filtered.push(it);
      }
      if (!filtered.length) return Game.items.length;
      return origPush.apply(this, filtered);
    };
    Game.items._antiDupPatched = true;
  }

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
    patchItemsAntiDuplicate();

    if (typeof Game.save === 'function' && !Game.save._extraV4Hooked) {
      const origSave = Game.save;
      Game.save = function() {
        const res = origSave.apply(this, arguments);
        if (window._extraSyncReady) saveExtraModules();
        return res;
      };
      Game.save._extraV4Hooked = true;
    }

    if (typeof Game.notify === 'function' && !Game.notify._extraV4Hooked) {
      const origNotify = Game.notify;
      Game.notify = function() {
        const res = origNotify.apply(this, arguments);
        if (window._extraSyncReady) {
          saveExtraModules();
          if (typeof Game.save === 'function') Game.save();
        }
        return res;
      };
      Game.notify._extraV4Hooked = true;
    }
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
  }, 6000);

  window.addEventListener('beforeunload', function() {
    if (window.Game && window._extraSyncReady) saveExtraModules();
  });
})();
