  Game.toggleEquip = function(slot) {
    const info = slotNames[slot];
    if (Game.outfit[slot]) {
      Game.outfit[slot] = false;
      Game.items.push({ id: 'cloth_' + slot, name: info.name, icon: info.icon, type: 'cloth', slot: slot });
      Game.notify('Снято: ' + info.name);
    }
    Game.openInventory();
  };

  Game.useSelectedItem = function() {
    const item = Game.items[selectedIdx];
    if (!item) return;
    if (item.type === 'doc') {
      Game.renderDocument(item.id);
    } else if (item.type === 'cloth') {
      if (Game.outfit[item.slot]) {
        Game.notify('Этот слот уже занят! Сначала снимите текущую вещь слева.');
        return;
      }
      Game.outfit[item.slot] = true;
      Game.items.splice(selectedIdx, 1);
      selectedIdx = Math.max(0, selectedIdx - 1);
      Game.notify('Надето: ' + item.name);
      Game.openInventory();
    } else if (item.type === 'food') {
      Game.hunger = Math.min(100, Game.hunger + (item.satiety || 20));
      Game.items.splice(selectedIdx, 1);
      selectedIdx = Math.max(0, selectedIdx - 1);
      Game.updateHUD();
      Game.notify('Вы употребили: ' + item.name + ' (+' + (item.satiety || 20) + '% сытости)');
      Game.openInventory();
    }
  };

  Game.dropSelectedItem = function() {
    const item = Game.items[selectedIdx];
    if (!item) return;
    if (item.type === 'doc') {
      Game.notify('Документы нельзя выкидывать!');
      return;
    }
    Game.items.splice(selectedIdx, 1);
    selectedIdx = Math.max(0, selectedIdx - 1);
    Game.notify('Вы выбросили: ' + item.name);
    Game.openInventory();
  };

  Game.selectInvSlot = function(i) {
    selectedIdx = i;
    Game.openInventory();
  };

  Game.openInventory = function() {
    let slotsHtml = '';
    for (const key of Object.keys(slotNames)) {
      const s = slotNames[key];
      const equipped = Game.outfit[key];
      slotsHtml += `
        <div onclick="${equipped ? `Game.toggleEquip('${key}')` : ''}" style="background:#0f172a;border:1px solid ${equipped ? '#38bdf8' : '#334155'};border-radius:8px;padding:8px;display:flex;align-items:center;gap:8px;cursor:${equipped ? 'pointer' : 'default'};">
          <div style="font-size:20px;width:30px;text-align:center;">${equipped ? s.icon : '▫️'}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:10px;color:#94a3b8;">${s.title}</div>
            <div style="font-size:11px;font-weight:600;color:${equipped ? '#f8fafc' : '#64748b'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${equipped ? s.name : 'Пусто'}</div>
          </div>
          ${equipped ? '<span style="font-size:10px;color:#38bdf8;">Снять</span>' : ''}
        </div>
      `;
    }

    let gridHtml = '';
    const totalCells = Math.max(12, Game.items.length);
    for (let i = 0; i < totalCells; i++) {
      const it = Game.items[i];
      const isSel = i === selectedIdx && it;
      if (it) {
        gridHtml += `
          <div onclick="Game.selectInvSlot(${i})" style="background:${isSel ? '#1e3a8a' : '#0f172a'};border:1.5px solid ${isSel ? '#38bdf8' : '#334155'};border-radius:8px;padding:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;height:68px;text-align:center;">
            <div style="font-size:22px;">${it.icon}</div>
            <div style="font-size:10px;color:#e2e8f0;margin-top:3px;line-height:1.1;overflow:hidden;max-height:22px;">${it.name}</div>
          </div>
        `;
      } else {
        gridHtml += `<div style="background:rgba(15,23,42,0.45);border:1px dashed #1e293b;border-radius:8px;height:68px;"></div>`;
      }
    }

    Game.openModal(`
      <div style="background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:620px;max-width:95vw;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.85);color:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #283244;padding-bottom:10px;margin-bottom:12px;">
          <div style="font-weight:700;font-size:15px;">🎒 Инвентарь и экипировка</div>
          <button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:bold;">✕</button>
        </div>
        <div style="display:flex;gap:14px;flex-wrap:wrap;">
          <div style="width:190px;flex-shrink:0;display:flex;flex-direction:column;gap:8px;">
            <div style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;">Одежда (нажмите, чтобы снять)</div>
            ${slotsHtml}
          </div>
          <div style="flex:1;min-width:240px;display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;margin-bottom:8px;">Предметы и документы</div>
              <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-height:220px;overflow-y:auto;">
                ${gridHtml}
              </div>
            </div>
            <div style="display:flex;gap:10px;margin-top:12px;padding-top:10px;border-top:1px solid #283244;">
              <button onclick="Game.useSelectedItem()" style="flex:1;background:#22c55e;color:#052e16;font-weight:700;border:none;border-radius:8px;padding:8px;cursor:pointer;font-size:12px;">Использовать / Открыть</button>
              <button onclick="Game.dropSelectedItem()" style="flex:1;background:#ef4444;color:#fff;font-weight:700;border:none;border-radius:8px;padding:8px;cursor:pointer;font-size:12px;">Выкинуть</button>
            </div>
          </div>
        </div>
      </div>
    `);
  };

  Game.addButton({
    id: 'inventory',
    icon: '🎒',
    label: 'Инвентарь',
    onClick: () => Game.openInventory()
  });
})();
