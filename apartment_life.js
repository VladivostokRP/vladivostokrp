(function() {
  Game.aptWardrobe = Game.aptWardrobe || [];
  Game.aptFridge = Game.aptFridge || [];

  // Продлеваем срок годности продуктов, пока они лежат в холодильнике
  let lastFridgeMin = null;
  Game.onTickHooks.push(function() {
    if (!Game.getGameMins) return;
    const now = Game.getGameMins();
    if (lastFridgeMin !== null && now > lastFridgeMin) {
      const diff = now - lastFridgeMin;
      Game.aptFridge.forEach(it => {
        if (it && it.type === 'food' && it.boughtAt) {
          it.boughtAt += Math.round(diff * 0.78); // в холодильнике еда портится в 4.5 раза медленнее
        }
      });
    }
    lastFridgeMin = now;
  });

  Game.moveToWardrobe = function(invIdx) {
    const it = Game.items[invIdx];
    if (!it || it.type !== 'cloth') return;
    Game.items.splice(invIdx, 1);
    Game.aptWardrobe.push(it);
    if (Game.save) Game.save();
    Game.notify('👔 Убрано в гардероб: ' + it.name);
    Game.openAptWardrobe();
  };

  Game.takeFromWardrobe = function(wIdx) {
    const it = Game.aptWardrobe[wIdx];
    if (!it) return;
    Game.aptWardrobe.splice(wIdx, 1);
    Game.items.push(it);
    if (Game.save) Game.save();
    Game.notify('🎒 Взято в рюкзак: ' + it.name);
    Game.openAptWardrobe();
  };
  Game.openAptWardrobe = function() {
    const inInv = (Game.items || []).map((it, idx) => ({ it, idx })).filter(x => x.it.type === 'cloth');
    const invHtml = inInv.length ? inInv.map(x => `<div style="background:#1e293b;padding:7px 9px;border-radius:7px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
      <span>${x.it.icon} <b>${x.it.name}</b> <span style="color:#94a3b8;">(износ ${Math.round(x.it.wear || 0)}%)</span></span>
      <button onclick="Game.moveToWardrobe(${x.idx})" style="background:#0284c7;color:#fff;border:none;padding:4px 8px;border-radius:5px;cursor:pointer;font-size:10px;">В шкаф →</button>
    </div>`).join('') : '<div style="color:#64748b;font-size:11px;">В рюкзаке нет свободной одежды.</div>';

    const wHtml = Game.aptWardrobe.length ? Game.aptWardrobe.map((it, idx) => `<div style="background:#1e293b;padding:7px 9px;border-radius:7px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
      <span>${it.icon} <b>${it.name}</b> <span style="color:${(it.wear || 0) >= 85 ? '#ef4444' : '#4ade80'};">(${Math.round(it.wear || 0)}%)</span></span>
      <button onclick="Game.takeFromWardrobe(${idx})" style="background:#16a34a;color:#fff;border:none;padding:4px 8px;border-radius:5px;cursor:pointer;font-size:10px;">← В рюкзак</button>
    </div>`).join('') : '<div style="color:#64748b;font-size:11px;">В гардеробе пока пусто.</div>';

    Game.openModal(`<div style="background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:460px;max-width:95vw;padding:15px;color:#fff;display:flex;flex-direction:column;gap:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #283244;padding-bottom:7px;">
        <b>🚪 Домашний Гардероб (хранение одежды)</b>
        <button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:3px 9px;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:11px;color:#38bdf8;font-weight:700;">Одежда в вашем рюкзаке:</div>${invHtml}
      <div style="font-size:11px;color:#4ade80;font-weight:700;margin-top:4px;">Вещи в шкафу (${Game.aptWardrobe.length}):</div>${wHtml}
    </div>`);
  };

  Game.moveToFridge = function(invIdx) {
    const it = Game.items[invIdx];
    if (!it || it.type !== 'food') return;
    Game.items.splice(invIdx, 1);
    Game.aptFridge.push(it);
    if (Game.save) Game.save();
    Game.notify('❄️ Убрано в холодильник: ' + it.name);
    Game.openAptFridge();
  };

  Game.takeFromFridge = function(fIdx) {
    const it = Game.aptFridge[fIdx];
    if (!it) return;
    Game.aptFridge.splice(fIdx, 1);
    Game.items.push(it);
    if (Game.save) Game.save();
    Game.notify('🎒 Взято из холодильника: ' + it.name);
    Game.openAptFridge();
  };
  Game.openAptFridge = function() {
    const inInv = (Game.items || []).map((it, idx) => ({ it, idx })).filter(x => x.it.type === 'food');
    const invHtml = inInv.length ? inInv.map(x => {
      const st = Game.getFoodStatus ? Game.getFoodStatus(x.it) : { text: 'Свежее', color: '#4ade80' };
      return `<div style="background:#1e293b;padding:7px 9px;border-radius:7px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
        <span>${x.it.icon} <b>${x.it.name}</b> • <span style="color:${st.color};">${st.text}</span></span>
        <button onclick="Game.moveToFridge(${x.idx})" style="background:#0284c7;color:#fff;border:none;padding:4px 8px;border-radius:5px;cursor:pointer;font-size:10px;">В холод →</button>
      </div>`;
    }).join('') : '<div style="color:#64748b;font-size:11px;">В рюкзаке нет продуктов.</div>';

    const fHtml = Game.aptFridge.length ? Game.aptFridge.map((it, idx) => {
      const st = Game.getFoodStatus ? Game.getFoodStatus(it) : { text: 'Свежее', color: '#4ade80' };
      return `<div style="background:#1e293b;padding:7px 9px;border-radius:7px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
        <span>${it.icon} <b>${it.name}</b> • <span style="color:${st.color};">${st.text}</span></span>
        <button onclick="Game.takeFromFridge(${idx})" style="background:#16a34a;color:#fff;border:none;padding:4px 8px;border-radius:5px;cursor:pointer;font-size:10px;">← Взять</button>
      </div>`;
    }).join('') : '<div style="color:#64748b;font-size:11px;">Холодильник пуст.</div>';

    Game.openModal(`<div style="background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:460px;max-width:95vw;padding:15px;color:#fff;display:flex;flex-direction:column;gap:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #283244;padding-bottom:7px;">
        <b>❄️ Холодильник (продлевает срок годности)</b>
        <button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:3px 9px;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:11px;color:#38bdf8;font-weight:700;">Продукты в рюкзаке:</div>${invHtml}
      <div style="font-size:11px;color:#4ade80;font-weight:700;margin-top:4px;">В холодильнике (${Game.aptFridge.length}):</div>${fHtml}
    </div>`);
  };

  Game.openAptStove = function() {
    const heatable = (Game.items || []).map((it, idx) => ({ it, idx })).filter(x => Game.isHeatableFood && Game.isHeatableFood(x.it));
    const list = heatable.length ? heatable.map(x => `<div style="background:#1e293b;padding:8px 10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
      <span>${x.it.icon} <b>${x.it.name}</b> <span style="color:#facc15;">[${x.it.tempState || 'Холодное'}]</span></span>
      <div style="display:flex;gap:5px;">
        <button onclick="Game.heatFoodItem(${x.idx},'Тёплое')" style="background:#d97706;color:#fff;border:none;padding:4px 8px;border-radius:5px;cursor:pointer;font-size:10px;">🌡️ Подогреть</button>
        <button onclick="Game.heatFoodItem(${x.idx},'Горячее')" style="background:#dc2626;color:#fff;border:none;padding:4px 8px;border-radius:5px;cursor:pointer;font-size:10px;">🔥 Приготовить</button>
      </div>
    </div>`).join('') : '<div style="color:#94a3b8;font-size:11px;">Возьмите еду из холодильника или купите продукты для готовки (напитки и чипсы не греются).</div>';

    Game.openModal(`<div style="background:#181e29;border:1.5px solid #f97316;border-radius:14px;width:450px;max-width:95vw;padding:15px;color:#fff;display:flex;flex-direction:column;gap:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #283244;padding-bottom:7px;">
        <b>🍳 Кухонная плита и микроволновка</b>
        <button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:3px 9px;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:11px;color:#fdba74;">Горячая еда восстанавливает на <b>30% больше сытости</b> и укрепляет здоровье!</div>
      ${list}
    </div>`);
  };

  Game.heatFoodItem = function(idx, state) {
    const it = Game.items[idx];
    if (!it) return;
    it.tempState = state;
    Game.minute = (Game.minute || 0) + (state === 'Горячее' ? 15 : 5);
    if (Game.minute >= 60) { Game.minute -= 60; Game.hour = (Game.hour + 1) % 24; }
    if (state === 'Горячее') Game.health = Math.min(100, (Game.health || 100) + 3);
    Game.updateHUD(); if (Game.save) Game.save();
    Game.notify(`${state === 'Горячее' ? '🔥' : '🌡️'} ${it.name} теперь: ${state}!`);
    Game.openAptStove();
  };
  const aptBtns = {};
  const syncApt = (id, cond, icon, label, color, fn) => {
    if (cond && !aptBtns[id]) { aptBtns[id] = true; Game.addButton({ id, icon, label, color, onClick: fn }); }
    else if (!cond && aptBtns[id]) { aptBtns[id] = false; Game.removeButton(id); }
  };

  Game.onTickHooks.push(function() {
    const inApt = Game.location === 'apartment';
    syncApt('apt_wardrobe_btn', inApt, '👔', 'Гардероб', 'blue', () => Game.openAptWardrobe());
    syncApt('apt_fridge_btn', inApt, '❄️', 'Холодильник', 'blue', () => Game.openAptFridge());
    syncApt('apt_stove_btn', inApt, '🍳', 'Плита / Разогрев', 'green', () => Game.openAptStove());
  });
})();
