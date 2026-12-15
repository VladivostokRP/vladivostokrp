(function() {
  const defaultClothes = {
    head: { id: 'cloth_head', title: 'Голова', name: 'Вязаная шапка', icon: '🧢', type: 'cloth', slot: 'head', color: '#334155', style: 'casual' },
    body: { id: 'cloth_body', title: 'Тело', name: 'Красная куртка', icon: '🧥', type: 'cloth', slot: 'body', color: '#dc2626', style: 'casual' },
    legs: { id: 'cloth_legs', title: 'Ноги', name: 'Синие джинсы', icon: '👖', type: 'cloth', slot: 'legs', color: '#1e3a8a', style: 'casual' },
    shoes: { id: 'cloth_shoes', title: 'Обувь', name: 'Зимние ботинки', icon: '🥾', type: 'cloth', slot: 'shoes', color: '#111827', style: 'casual' }
  };
  let selectedIdx = 0;

  Game.normalizeOutfit = function() {
    Game.outfit = Game.outfit || {};
    for (const slot of Object.keys(defaultClothes)) {
      if (Game.outfit[slot] === true) {
        Game.outfit[slot] = { ...defaultClothes[slot] };
      }
    }
  };

  Game.toggleEquip = function(slot) {
    Game.normalizeOutfit();
    const eqItem = Game.outfit[slot];
    if (eqItem && typeof eqItem === 'object') {
      Game.outfit[slot] = false;
      Game.items.push({ ...eqItem });
      if (Game.save) Game.save();
      Game.notify('Снято: ' + eqItem.name);
    }
    Game.openInventory();
  };

  const baseUse = Game.useSelectedItem;
  Game.useSelectedItem = function() {
    Game.normalizeOutfit();
    const item = Game.items[selectedIdx];
    if (!item) return;
    if (item.type === 'cloth') {
      const slot = item.slot || 'body';
      if (Game.outfit[slot]) return Game.notify('Сначала снимите текущую вещь слева!');
      Game.outfit[slot] = { ...item };
      Game.items.splice(selectedIdx, 1);
      selectedIdx = Math.max(0, selectedIdx - 1);
      if (Game.save) Game.save();
      Game.notify('Надето: ' + item.name);
      Game.openInventory();
      return;
    }
    if (baseUse) baseUse();
  };

  Game.selectInvSlot = function(i) { selectedIdx = i; Game.openInventory(); };

  Game.openInventory = function() {
    Game.normalizeOutfit();
    let slotsHtml = '';
    for (const key of Object.keys(defaultClothes)) {
      const def = defaultClothes[key];
      const eq = Game.outfit[key];
      const hasItem = eq && typeof eq === 'object';
      const badge = hasItem && eq.style ? ` <span style="font-size:9px;color:#38bdf8;">[${eq.style}]</span>` : '';
      slotsHtml += '<div onclick="' + (hasItem ? "Game.toggleEquip('" + key + "')" : '') + '" style="background:#0f172a;border:1px solid ' + (hasItem ? '#38bdf8' : '#334155') + ';border-radius:8px;padding:8px;display:flex;align-items:center;gap:8px;cursor:' + (hasItem ? 'pointer' : 'default') + ';">' +
        '<div style="font-size:20px;width:28px;text-align:center;">' + (hasItem ? (eq.icon || def.icon) : '▫️') + '</div>' +
        '<div style="flex:1;min-width:0;"><div style="font-size:10px;color:#94a3b8;">' + def.title + '</div><div style="font-size:11px;font-weight:600;color:' + (hasItem ? '#fff' : '#64748b') + ';">' + (hasItem ? (eq.name + badge) : 'Пусто') + '</div></div>' +
        (hasItem ? '<span style="font-size:10px;color:#38bdf8;">Снять</span>' : '') + '</div>';
    }

    let gridHtml = '';
    const total = Math.max(12, Game.items.length);
    for (let i = 0; i < total; i++) {
      const it = Game.items[i], sel = i === selectedIdx && it;
      if (it) {
        const dot = it.color ? `<span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${it.color};margin-right:3px;"></span>` : '';
        gridHtml += '<div onclick="Game.selectInvSlot(' + i + ')" style="background:' + (sel ? '#1e3a8a' : '#0f172a') + ';border:1.5px solid ' + (sel ? '#38bdf8' : '#334155') + ';border-radius:8px;padding:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;height:66px;text-align:center;">' +
          '<div style="font-size:22px;">' + it.icon + '</div><div style="font-size:10px;color:#e2e8f0;margin-top:2px;line-height:1.1;">' + dot + it.name + '</div></div>';
      } else {
        gridHtml += '<div style="background:rgba(15,23,42,0.45);border:1px dashed #1e293b;border-radius:8px;height:66px;"></div>';
      }
    }

    Game.openModal(
      '<div style="background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:600px;max-width:95vw;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.85);color:#fff;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #283244;padding-bottom:10px;margin-bottom:12px;"><div style="font-weight:700;font-size:15px;">🎒 Инвентарь и одежда</div><button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:bold;">✕</button></div>' +
        '<div style="display:flex;gap:14px;flex-wrap:wrap;">' +
          '<div style="width:195px;flex-shrink:0;display:flex;flex-direction:column;gap:8px;"><div style="font-size:11px;color:#94a3b8;font-weight:600;">ОДЕЖДА ПЕРСОНАЖА</div>' + slotsHtml + '</div>' +
          '<div style="flex:1;min-width:230px;display:flex;flex-direction:column;justify-content:space-between;">' +
            '<div><div style="font-size:11px;color:#94a3b8;font-weight:600;margin-bottom:8px;">ПРЕДМЕТЫ И ДОКУМЕНТЫ</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-height:215px;overflow-y:auto;">' + gridHtml + '</div></div>' +
            '<div style="display:flex;gap:10px;margin-top:12px;padding-top:10px;border-top:1px solid #283244;">' +
              '<button onclick="Game.useSelectedItem()" style="flex:1;background:#22c55e;color:#052e16;font-weight:700;border:none;border-radius:8px;padding:8px;cursor:pointer;">Использовать / Открыть</button>' +
              '<button onclick="Game.dropSelectedItem()" style="flex:1;background:#ef4444;color:#fff;font-weight:700;border:none;border-radius:8px;padding:8px;cursor:pointer;">Выкинуть</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  };
})();
