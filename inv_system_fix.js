(function() {
  const defs = {
    head: { id: 'cloth_head', title: 'Голова', name: 'Вязаная шапка', icon: '🧢', type: 'cloth', slot: 'head', color: '#334155', style: 'casual', wear: 0 },
    body: { id: 'cloth_body', title: 'Тело', name: 'Красная куртка', icon: '🧥', type: 'cloth', slot: 'body', color: '#dc2626', style: 'casual', wear: 0 },
    legs: { id: 'cloth_legs', title: 'Ноги', name: 'Синие джинсы', icon: '👖', type: 'cloth', slot: 'legs', color: '#1e3a8a', style: 'casual', wear: 0 },
    shoes: { id: 'cloth_shoes', title: 'Обувь', name: 'Зимние ботинки', icon: '🥾', type: 'cloth', slot: 'shoes', color: '#111827', style: 'casual', wear: 0 }
  };
  Game.clothDefs = defs;
  Game.invSelIdx = 0;

  Game.getGameMins = () => ((((Game.year - 2025) * 12 + (Game.month - 1)) * 31 + (Game.day - 1)) * 24 + Game.hour) * 60 + Game.minute;

  Game.isHeatableFood = it => {
    if (!it || it.type !== 'food') return false;
    const n = String(it.name || '').toLowerCase();
    return !['вода', 'сок', 'кола', 'энергетик', 'кофе', 'чай', 'лимонад', 'чипсы', 'сухарики', 'шоколад', 'батончик', 'печенье', 'мороженое', 'конфет'].some(w => n.includes(w));
  };

  Game.ensureItemMeta = (it, inFridge = false) => {
    if (!it || typeof it !== 'object') return;
    if (it.type === 'cloth' && typeof it.wear !== 'number') it.wear = 0;
    if (it.type === 'food') {
      if (!it.boughtAt) {
        it.boughtAt = Game.getGameMins();
        it.shelfLifeMins = it.shelfLifeMins || (Game.isHeatableFood(it) ? 4320 : 10080);
      }
      if (Game.isHeatableFood(it) && !it.tempState) it.tempState = 'Холодное';
      if (inFridge && it._frTick) {
        const d = Game.getGameMins() - it._frTick;
        if (d > 0) it.boughtAt += Math.round(d * 0.75);
      }
      it._frTick = inFridge ? Game.getGameMins() : null;
    }
  };
  Game.getFoodStatus = it => {
    Game.ensureItemMeta(it);
    const left = (it.boughtAt + it.shelfLifeMins) - Game.getGameMins();
    if (left <= 0) return { expired: true, text: 'Испорчено', color: '#ef4444' };
    const d = Math.floor(left / 1440), h = Math.floor((left % 1440) / 60);
    return { expired: false, text: (d > 0 ? d + ' дн. ' : '') + h + ' ч.', color: left < 720 ? '#facc15' : '#4ade80' };
  };

  Game.normalizeOutfit = () => {
    Game.outfit = Game.outfit || {};
    for (const s of Object.keys(defs)) {
      if (Game.outfit[s] === true) Game.outfit[s] = { ...defs[s] };
      if (Game.outfit[s] && typeof Game.outfit[s] === 'object') Game.ensureItemMeta(Game.outfit[s]);
    }
    (Game.items || []).forEach(it => Game.ensureItemMeta(it, false));
  };

  let lastH = Game.hour;
  Game.onTickHooks.push(() => {
    if (Game.hour !== lastH) {
      lastH = Game.hour;
      Game.normalizeOutfit();
      Object.keys(defs).forEach(s => {
        if (Game.outfit[s] && typeof Game.outfit[s] === 'object') {
          Game.outfit[s].wear = Math.min(100, +(Game.outfit[s].wear + 0.35).toFixed(2));
        }
      });
    }
  });
  Game.selectInvSlot = i => { Game.invSelIdx = i; Game.openInventory(); };

  Game.toggleEquip = slot => {
    Game.normalizeOutfit();
    const eq = Game.outfit[slot];
    if (eq && typeof eq === 'object') {
      Game.outfit[slot] = false; Game.items.push({ ...eq });
      if (Game.save) Game.save(); Game.notify('Снято: ' + eq.name);
    }
    Game.openInventory();
  };

  Game.useSelectedItem = () => {
    Game.normalizeOutfit();
    if (Game.invSelIdx >= Game.items.length) Game.invSelIdx = Math.max(0, Game.items.length - 1);
    const it = Game.items[Game.invSelIdx];
    if (!it) return;
    if (it.type === 'doc') return Game.renderDocument(it.id);
    if ((it.type === 'laptop' || String(it.name || '').toLowerCase().includes('ноутбук')) && Game.openLaptop) return Game.openLaptop(null);
    if (it.type === 'cloth') {
      if ((it.wear || 0) >= 85) return Game.notify('⛔ Вещь изношена на ' + Math.round(it.wear) + '% и порвана — надеть нельзя!');
      const s = it.slot || 'body';
      if (Game.outfit[s]) return Game.notify('Сначала снимите текущую вещь слева!');
      Game.outfit[s] = { ...it }; Game.items.splice(Game.invSelIdx, 1); Game.invSelIdx = Math.max(0, Game.invSelIdx - 1);
      if (Game.save) Game.save(); Game.notify('Надето: ' + it.name); Game.openInventory(); return;
    }
    if (it.type === 'food') {
      const st = Game.getFoodStatus(it);
      Game.items.splice(Game.invSelIdx, 1); Game.invSelIdx = Math.max(0, Game.invSelIdx - 1);
      if (st.expired) { Game.health = Math.max(5, Game.health - 15); Game.notify('🤢 Съедена просрочка! Здоровье −15%'); }
      else { const m = it.tempState === 'Горячее' ? 1.3 : it.tempState === 'Тёплое' ? 1.15 : 1.0; const g = Math.round((it.satiety || 20) * m); Game.hunger = Math.min(100, Game.hunger + g); Game.notify(`Съедено: ${it.name} (+${g}% сытости)`); }
      Game.updateHUD(); if (Game.save) Game.save(); Game.openInventory();
    }
  };

  Game.dropSelectedItem = () => {
    if (Game.invSelIdx >= Game.items.length) Game.invSelIdx = Math.max(0, Game.items.length - 1);
    const it = Game.items[Game.invSelIdx];
    if (!it) return Game.notify('Выберите предмет!');
    if (it.type === 'doc') return Game.notify('Документы нельзя выкидывать!');
    Game.items.splice(Game.invSelIdx, 1); Game.invSelIdx = Math.max(0, Game.invSelIdx - 1);
    if (Game.save) Game.save(); Game.notify('🗑️ Выброшено: ' + it.name); Game.openInventory();
  };
  window.addEventListener('mousemove', e => {
    let tip = document.getElementById('inv-hover-tip');
    if (!tip) { tip = document.createElement('div'); tip.id = 'inv-hover-tip'; tip.style.cssText = 'position:fixed;z-index:9999;background:#0f172a;border:1.5px solid #38bdf8;border-radius:8px;padding:7px 10px;font-size:11px;color:#fff;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,0.85);line-height:1.4;display:none;'; document.body.appendChild(tip); }
    const cell = e.target.closest('[data-inv-idx]');
    if (!cell) { tip.style.display = 'none'; return; }
    const it = Game.items[Number(cell.getAttribute('data-inv-idx'))];
    if (!it || (it.type !== 'food' && it.type !== 'cloth')) { tip.style.display = 'none'; return; }
    let h = `<div style="font-weight:800;color:#38bdf8;">${it.icon || ''} ${it.name}</div>`;
    if (it.type === 'food') {
      const st = Game.getFoodStatus(it), m = it.tempState === 'Горячее' ? 1.3 : it.tempState === 'Тёплое' ? 1.15 : 1.0;
      h += `<div>🍔 Сытость: <b style="color:#4ade80;">+${Math.round((it.satiety || 20) * m)}%</b></div><div>⏳ Годен: <b style="color:${st.color};">${st.text}</b></div>`;
      if (Game.isHeatableFood(it)) h += `<div>🌡️ Состояние: <b>${it.tempState}</b></div>`;
    } else {
      const w = Math.round(it.wear || 0);
      h += `<div>🧵 Износ: <b style="color:${w >= 85 ? '#ef4444' : '#4ade80'};">${w}%</b>${w >= 85 ? ' (Порвана!)' : ''}</div>`;
    }
    tip.innerHTML = h; tip.style.display = 'block';
    tip.style.left = Math.min(window.innerWidth - 210, e.clientX + 12) + 'px';
    tip.style.top = Math.min(window.innerHeight - 95, e.clientY + 12) + 'px';
  });

  Game.openInventory = () => {
    Game.normalizeOutfit();
    if (Game.invSelIdx >= Game.items.length) Game.invSelIdx = Math.max(0, Game.items.length - 1);
    let slots = '';
    for (const k of Object.keys(defs)) {
      const d = defs[k], eq = Game.outfit[k], ok = eq && typeof eq === 'object';
      const wTxt = ok ? ` <span style="font-size:9px;color:${eq.wear >= 70 ? '#facc15' : '#94a3b8'};">(${Math.round(eq.wear || 0)}%)</span>` : '';
      slots += `<div onclick="${ok ? `Game.toggleEquip('${k}')` : ''}" style="background:#0f172a;border:1px solid ${ok ? '#38bdf8' : '#334155'};border-radius:8px;padding:7px;display:flex;align-items:center;gap:7px;cursor:${ok ? 'pointer' : 'default'};"><div style="font-size:19px;">${ok ? (eq.icon || d.icon) : '▫️'}</div><div style="flex:1;"><div style="font-size:10px;color:#94a3b8;">${d.title}</div><div style="font-size:11px;font-weight:600;">${ok ? (eq.name + wTxt) : 'Пусто'}</div></div>${ok ? '<span style="font-size:10px;color:#38bdf8;">Снять</span>' : ''}</div>`;
    }
    let grid = '';
    for (let i = 0; i < Math.max(12, Game.items.length); i++) {
      const it = Game.items[i], sel = i === Game.invSelIdx && it;
      grid += it ? `<div data-inv-idx="${i}" onclick="Game.selectInvSlot(${i})" style="background:${sel ? '#1e3a8a' : '#0f172a'};border:1.5px solid ${sel ? '#38bdf8' : '#334155'};border-radius:8px;padding:5px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;height:64px;text-align:center;"><div style="font-size:21px;">${it.icon}</div><div style="font-size:10px;margin-top:2px;line-height:1.1;">${it.name}</div></div>` : `<div style="background:rgba(15,23,42,0.45);border:1px dashed #1e293b;border-radius:8px;height:64px;"></div>`;
    }
    const cur = Game.items[Game.invSelIdx];
    let bar = '';
    if (cur && cur.type === 'food') { const st = Game.getFoodStatus(cur); bar = `<div style="background:#0f172a;border:1px solid #334155;border-radius:7px;padding:5px 8px;font-size:11px;margin-top:6px;">🍔 +${cur.satiety || 20}% • ⏳ <span style="color:${st.color};">${st.text}</span>${Game.isHeatableFood(cur) ? ' • <b>' + cur.tempState + '</b>' : ''}</div>`; }
    else if (cur && cur.type === 'cloth') { const w = Math.round(cur.wear || 0); bar = `<div style="background:#0f172a;border:1px solid #334155;border-radius:7px;padding:5px 8px;font-size:11px;margin-top:6px;">🧵 Изношенность: <b style="color:${w >= 85 ? '#ef4444' : '#4ade80'};">${w}%</b>${w >= 85 ? ' — Порвана' : ''}</div>`; }
    Game.openModal(`<div style="background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:600px;max-width:95vw;padding:15px;color:#fff;"><div style="display:flex;justify-content:space-between;border-bottom:1px solid #283244;padding-bottom:8px;margin-bottom:10px;"><b>🎒 Инвентарь и одежда</b><button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:3px 9px;cursor:pointer;font-weight:bold;">✕</button></div><div style="display:flex;gap:12px;flex-wrap:wrap;"><div style="width:190px;display:flex;flex-direction:column;gap:7px;">${slots}</div><div style="flex:1;min-width:230px;"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;max-height:210px;overflow-y:auto;">${grid}</div>${bar}<div style="display:flex;gap:8px;margin-top:10px;"><button onclick="Game.useSelectedItem()" style="flex:1;background:#22c55e;color:#052e16;font-weight:700;border:none;border-radius:8px;padding:8px;cursor:pointer;">Использовать</button><button onclick="Game.dropSelectedItem()" style="flex:1;background:#ef4444;color:#fff;font-weight:700;border:none;border-radius:8px;padding:8px;cursor:pointer;">Выкинуть</button></div></div></div></div>`);
  };
})();
