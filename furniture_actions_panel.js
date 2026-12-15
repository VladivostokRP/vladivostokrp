// furniture_actions_panel.js — Кнопки взаимодействия с мебелью в правой панели + Хранилище + ПК на стол
(function() {
  if (window._furnActionsPanelLoaded) return;
  window._furnActionsPanelLoaded = true;

  function getHouseContext() {
    if (typeof window.getActiveHouseData === 'function') return window.getActiveHouseData();
    return null;
  }

  function getPlayerPosX(canvasW) {
    if (typeof Game.x === 'number' && Game.x > -500) return Game.x;
    if (typeof Game.playerX === 'number') return Game.playerX;
    return Math.round(canvasW * 0.5);
  }

  function syncPanelActionBtn(id, icon, label, color, onClickFn) {
    const panel = document.getElementById('panel') || document.getElementById('side-panel');
    if (!panel) return;
    let btn = document.getElementById(id);
    if (!btn) {
      btn = document.createElement('div');
      btn.id = id;
      btn.className = 'neon-item';
      btn.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;margin:4px auto;user-select:none;';
      panel.appendChild(btn);
    }
    btn.innerHTML = `<div style="width:36px;height:36px;border-radius:50%;border:2px solid ${color};background:rgba(15,23,42,0.9);display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 0 10px ${color}88;">${icon}</div><div style="font-size:10px;color:#fff;margin-top:2px;font-weight:700;text-align:center;">${label}</div>`;
    btn.onclick = function(e) {
      e.stopPropagation();
      onClickFn();
    };
  }

  function clearFurnPanelBtns() {
    document.querySelectorAll('[id^="btn-furn-act-"]').forEach(el => el.remove());
  }
  window._furnLieDown = function(fx) {
    window._activeFurnAction = { type: 'lie', x: fx, until: Date.now() + 6000 };
    Game.energy = Math.min(100, (Game.energy || 50) + 25);
    if (typeof Game.updateHUD === 'function') Game.updateHUD();
    Game.notify('🛋️ Вы прилегли отдохнуть на 6 секунд (+25% бодрости).');
  };

  window._furnSleepFull = function(fx) {
    window._activeFurnAction = { type: 'sleep', x: fx, until: Date.now() + 4500 };
    Game.notify('😴 Вы легли спать (8 часов)...');
    setTimeout(function() {
      Game.energy = 100;
      Game.health = Math.min(100, (Game.health || 80) + 15);
      Game.hour = ((Game.hour || 22) + 8) % 24;
      Game.day = (Game.day || 1) + 1;
      if (typeof Game.updateHUD === 'function') Game.updateHUD();
      if (typeof Game.save === 'function') Game.save();
      Game.notify('☀️ Доброе утро! Вы выспались, бодрость 100%.');
    }, 2500);
  };

  window._furnTakeShowerOrBath = function(fx, title) {
    window._activeFurnAction = { type: 'wash', x: fx, until: Date.now() + 5000 };
    Game.notify(`🚿 Вы принимаете душ / ванну (${title})...`);
    setTimeout(function() {
      Game.energy = Math.min(100, (Game.energy || 50) + 30);
      Game.health = Math.min(100, (Game.health || 80) + 15);
      if (typeof Game.updateHUD === 'function') Game.updateHUD();
      Game.notify('✨ Вы помылись! Бодрость +30%, Здоровье +15%.');
    }, 2500);
  };

  window._furnUseToilet = function() {
    Game.notify('🚽 Вы сходили в туалет. Полный комфорт!');
  };

  window._furnWashFace = function() {
    Game.energy = Math.min(100, (Game.energy || 50) + 12);
    if (typeof Game.updateHUD === 'function') Game.updateHUD();
    Game.notify('🧼 Вы умылись прохладной водой (+12% бодрости).');
  };
  window._placePcOnDesk = function(fObj) {
    const items = Game.items || [];
    const pcIdx = items.findIndex(it => it && (it.type === 'home_pc' || String(it.name || '').toLowerCase().includes('пк')));
    if (pcIdx === -1) {
      Game.notify('❌ В инвентаре нет Домашнего ПК (купите в М.Видео)!');
      return;
    }
    const pcItem = items[pcIdx];
    fObj.hasPc = true;
    fObj.pcTier = pcItem.pcTier || (String(pcItem.name || '').toLowerCase().includes('игровой') ? 'gaming' : 'office');
    fObj.pcName = pcItem.name;

    Game.techState = Game.techState || {};
    Game.techState.installedPc = {
      name: pcItem.name,
      pcTier: fObj.pcTier,
      hashRate: pcItem.hashRate || (fObj.pcTier === 'gaming' ? 85 : 20),
      x: -9999
    };

    items.splice(pcIdx, 1);
    if (typeof Game.save === 'function') Game.save();
    Game.notify('🖥️ ' + pcItem.name + ' установлен прямо на компьютерный стол!');
  };

  window._turnOnDeskPc = function(fObj) {
    Game.techState = Game.techState || {};
    if (!Game.techState.installedPc) {
      Game.techState.installedPc = {
        name: fObj.pcName || 'Домашний ПК',
        pcTier: fObj.pcTier || 'office',
        hashRate: fObj.pcTier === 'gaming' ? 85 : 20
      };
    }
    if (typeof window.openHomePcDesktop === 'function') {
      window.openHomePcDesktop();
    } else {
      Game.notify('🖥️ ПК включён!');
    }
  };
  window.openFurnitureStorageModal = function(uid) {
    const ctxHouse = getHouseContext();
    if (!ctxHouse) return;
    const fObj = (ctxHouse.house.furniture || []).find(x => x.uid === uid);
    if (!fObj) return;
    fObj.storage = fObj.storage || [];

    const invRows = (Game.items || []).map((it, idx) => {
      if (!it || it.type === 'doc') return '';
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;background:#1e293b;padding:6px 8px;border-radius:6px;margin-bottom:4px;font-size:11px;">
          <span>${it.icon || '📦'} ${it.name}</span>
          <button onclick="window._putToFurnStorage('${uid}',${idx})" style="padding:3px 8px;border-radius:5px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">Положить →</button>
        </div>
      `;
    }).join('');

    const boxRows = fObj.storage.map((it, sIdx) => `
      <div style="display:flex;justify-content:space-between;align-items:center;background:#0f172a;padding:6px 8px;border-radius:6px;margin-bottom:4px;font-size:11px;border:1px solid #334155;">
        <span>${it.icon || '📦'} ${it.name}</span>
        <button onclick="window._takeFromFurnStorage('${uid}',${sIdx})" style="padding:3px 8px;border-radius:5px;border:none;background:#16a34a;color:#fff;font-weight:bold;cursor:pointer;">← Забрать</button>
      </div>
    `).join('');

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #eab308;width:440px;max-width:95vw;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;color:#fde047;">🗄️ Хранилище: ${fObj.item.name} (${fObj.storage.length}/25)</span>
          <button onclick="Game.closeModal()" style="padding:4px 8px;border-radius:6px;border:none;background:#334155;color:#fff;cursor:pointer;">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <div style="font-size:11px;color:#94a3b8;margin-bottom:4px;">🎒 Ваш инвентарь:</div>
            <div style="max-height:210px;overflow-y:auto;">${invRows || '<div style="color:#64748b;font-size:11px;">Пусто</div>'}</div>
          </div>
          <div>
            <div style="font-size:11px;color:#fde047;margin-bottom:4px;">📦 Внутри хранилища:</div>
            <div style="max-height:210px;overflow-y:auto;">${boxRows || '<div style="color:#64748b;font-size:11px;">Пусто</div>'}</div>
          </div>
        </div>
      </div>
    `);
  };

  window._putToFurnStorage = function(uid, invIdx) {
    const ctxHouse = getHouseContext();
    const fObj = ctxHouse && (ctxHouse.house.furniture || []).find(x => x.uid === uid);
    if (!fObj || !Game.items[invIdx]) return;
    fObj.storage = fObj.storage || [];
    if (fObj.storage.length >= 25) { Game.notify('⚠️ Хранилище заполнено (макс. 25 предметов)!'); return; }
    fObj.storage.push(Game.items.splice(invIdx, 1)[0]);
    window.openFurnitureStorageModal(uid);
  };

  window._takeFromFurnStorage = function(uid, sIdx) {
    const ctxHouse = getHouseContext();
    const fObj = ctxHouse && (ctxHouse.house.furniture || []).find(x => x.uid === uid);
    if (!fObj || !fObj.storage || !fObj.storage[sIdx]) return;
    Game.items.push(fObj.storage.splice(sIdx, 1)[0]);
    window.openFurnitureStorageModal(uid);
  };
  setInterval(function() {
    if (!window.Game) return;
    const ctxHouse = getHouseContext();
    if (!ctxHouse) {
      clearFurnPanelBtns();
      return;
    }

    const c = document.querySelector('canvas');
    const w = c ? c.width : 800;
    const px = getPlayerPosX(w);
    const roomItems = (ctxHouse.house.furniture || []).filter(f => f.floor === ctxHouse.floor && f.roomIdx === ctxHouse.roomIdx);

    // Ищем ближайший предмет мебели в радиусе 85 пикселей от Дёсы
    let nearest = null;
    let bestDist = 85;
    roomItems.forEach(f => {
      const fx = Math.round(w * ((f.xPercent || 50) / 100));
      const d = Math.abs(px - fx);
      if (d <= bestDist) {
        bestDist = d;
        nearest = { f, fx };
      }
    });

    clearFurnPanelBtns();
    if (!nearest) return;

    const fObj = nearest.f;
    const fx = nearest.fx;
    const kind = fObj.item.kind;

    // 1. Кровати, диваны и кресла -> «Лечь» + «Спать»
    if (['bed1', 'bed2', 'bunk', 'sofa', 'armchair'].includes(kind)) {
      syncPanelActionBtn('btn-furn-act-lie', '🛋️', 'Лечь', '#38bdf8', function() { window._furnLieDown(fx); });
      syncPanelActionBtn('btn-furn-act-sleep', '😴', 'Спать (8ч)', '#22c55e', function() { window._furnSleepFull(fx); });
    }
    // 2. Ванна, душ, джакузи -> «Помыться»
    else if (['bath', 'shower', 'jacuzzi'].includes(kind)) {
      syncPanelActionBtn('btn-furn-act-wash', '🚿', 'Помыться', '#38bdf8', function() { window._furnTakeShowerOrBath(fx, fObj.item.name); });
    }
    // 3. Туалет и раковина
    else if (kind === 'toilet') {
      syncPanelActionBtn('btn-furn-act-toilet', '🚽', 'Туалет', '#38bdf8', window._furnUseToilet);
    } else if (kind === 'sink') {
      syncPanelActionBtn('btn-furn-act-sink', '🧼', 'Умыться', '#38bdf8', window._furnWashFace);
    }
    // 4. Компьютерный стол -> «Поставить ПК» / «Вкл. ПК» / «Блокнот»
    else if (kind === 'pc_desk') {
      const hasPcInInv = Array.isArray(Game.items) && Game.items.some(it => it && (it.type === 'home_pc' || String(it.name || '').toLowerCase().includes('пк')));
      if (!fObj.hasPc && hasPcInInv) {
        syncPanelActionBtn('btn-furn-act-putpc', '🖥️', 'Поставить ПК', '#22c55e', function() { window._placePcOnDesk(fObj); });
      }
      if (fObj.hasPc) {
        syncPanelActionBtn('btn-furn-act-onpc', '⚡', 'Вкл. ПК', '#38bdf8', function() { window._turnOnDeskPc(fObj); });
      }
      syncPanelActionBtn('btn-furn-act-note', '📓', 'Блокнот', '#eab308', function() {
        if (typeof window.openNotepadModal === 'function') window.openNotepadModal();
      });
    }
    // 5. Шкафы, комоды, тумбы, антресоли, стеллажи -> «Хранилище»
    else if (['wardrobe', 'dresser', 'rack'].includes(kind)) {
      syncPanelActionBtn('btn-furn-act-store', '🗄️', 'Хранилище', '#eab308', function() { window.openFurnitureStorageModal(fObj.uid); });
    }
    // 6. Холодильник / Морозилка / Плита / Микроволновка / Кухня
    else if (kind === 'fridge' || kind === 'freezer') {
      syncPanelActionBtn('btn-furn-act-fridge', '🧊', 'Холодильник', '#38bdf8', function() {
        if (typeof Game.openFridge === 'function') Game.openFridge();
        else window.openFurnitureStorageModal(fObj.uid);
      });
    } else if (['stove', 'microwave', 'kitchen'].includes(kind)) {
      syncPanelActionBtn('btn-furn-act-stove', '🍳', 'Готовить', '#ea580c', function() {
        if (typeof Game.openStove === 'function') Game.openStove();
        else Game.notify('🍳 Плита и техника готовы к разогреву еды!');
      });
    }
    // 7. Кондиционер, шторы, телевизор
    else if (kind === 'ac') {
      syncPanelActionBtn('btn-furn-act-ac', '❄️', 'Пульт конд.', '#38bdf8', function() {
        if (typeof window.interactWithFurniture === 'function') window.interactWithFurniture(fObj.uid);
      });
    } else if (kind === 'curtains') {
      syncPanelActionBtn('btn-furn-act-curt', '🪟', fObj.curtainsOpen ? 'Закрыть шторы' : 'Открыть шторы', '#eab308', function() {
        fObj.curtainsOpen = !fObj.curtainsOpen;
        Game.notify(fObj.curtainsOpen ? '🪟 Шторы открыты!' : '🪟 Шторы закрыты!');
      });
    } else if (kind === 'tv') {
      syncPanelActionBtn('btn-furn-act-tv', '📺', 'Смотреть ТВ', '#38bdf8', function() {
        Game.energy = Math.min(100, (Game.energy || 50) + 12);
        if (typeof Game.updateHUD === 'function') Game.updateHUD();
        Game.notify('📺 Вы посмотрели телеканал ОТВ-Приморье (+12% бодрости).');
      });
    }
  }, 250);
})();
