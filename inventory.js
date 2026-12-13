(function() {
  const slotNames = {
    head: { title: 'Голова', name: 'Вязаная шапка', icon: '🧢' },
    body: { title: 'Тело', name: 'Красная куртка', icon: '🧥' },
    legs: { title: 'Ноги', name: 'Синие джинсы', icon: '👖' },
    shoes: { title: 'Обувь', name: 'Зимние ботинки', icon: '🥾' }
  };
  let selectedIdx = 0;

  Game.renderDocument = function(docId) {
    if (docId !== 'passport') return;
    const propiska = Game.houseOwned ? 'г. Владивосток, ул. Светланская, д. 45, кв. 12' : 'Без постоянной регистрации';
    Game.openModal(
      '<div style="background:linear-gradient(135deg,#fce7f3,#f9a8d4);color:#3b0764;width:520px;max-width:94vw;border-radius:12px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,0.85);border:3px solid #9d174d;font-family:Times New Roman,serif;">' +
        '<div style="text-align:center;font-weight:bold;font-size:13px;color:#831843;border-bottom:1.5px solid #be185d;padding-bottom:6px;margin-bottom:12px;">РОССИЙСКАЯ ФЕДЕРАЦИЯ • ПАСПОРТ ГРАЖДАНИНА РФ</div>' +
        '<div style="display:flex;gap:14px;">' +
          '<div style="width:92px;height:118px;background:#e2e8f0;border:2px solid #9d174d;border-radius:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0;position:relative;">' +
            '<div style="width:32px;height:32px;border-radius:50%;background:#f1c27d;"></div>' +
            '<div style="width:54px;height:40px;border-radius:10px 10px 0 0;background:#dc2626;margin-top:4px;"></div>' +
            '<div style="position:absolute;bottom:4px;right:4px;border:1px dashed #1d4ed8;color:#1d4ed8;font-size:6px;padding:2px;font-weight:bold;">МФЦ РФ</div>' +
          '</div>' +
          '<div style="flex:1;font-size:12px;line-height:1.55;">' +
            '<div>Фамилия: <b>БАРБАРИС</b></div>' +
            '<div>Имя: <b>ДЁСА</b></div>' +
            '<div>Отчество: <b>ГРИГОРЬЕВИЧ</b></div>' +
            '<div>Пол: <b>МУЖ.</b> &nbsp;&nbsp; Дата рождения: <b>31.05.2006</b></div>' +
            '<div>Место рождения: <b>ГОР. ВЛАДИВОСТОК</b></div>' +
            '<div>Кем выдан: <b>УФМС ПО ПРИМОРСКОМУ КРАЮ В Г. ВЛАДИВОСТОКЕ</b></div>' +
          '</div>' +
        '</div>' +
        '<div style="margin-top:12px;padding-top:10px;border-top:1px dashed #be185d;display:flex;justify-content:space-between;align-items:center;font-size:11px;">' +
          '<div><b>МЕСТО ЖИТЕЛЬСТВА:</b><br>' + propiska + '</div>' +
          '<div style="border:2px solid #1e3a8a;color:#1e3a8a;padding:4px 8px;border-radius:4px;font-family:sans-serif;font-size:10px;font-weight:bold;text-align:center;">СЕМЕЙНОЕ ПОЛОЖЕНИЕ:<br>ХОЛОСТ</div>' +
        '</div>' +
        '<div style="margin-top:12px;text-align:right;"><button onclick="Game.openInventory()" style="background:#831843;color:#fff;border:none;padding:6px 14px;border-radius:6px;cursor:pointer;font-family:sans-serif;">Закрыть паспорт</button></div>' +
      '</div>'
    );
  };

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
    if (item.type === 'doc') return Game.renderDocument(item.id);
    if (item.type === 'cloth') {
      if (Game.outfit[item.slot]) return Game.notify('Сначала снимите текущую вещь слева!');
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
      Game.notify('Съедено: ' + item.name);
      Game.openInventory();
    }
  };

  Game.dropSelectedItem = function() {
    const item = Game.items[selectedIdx];
    if (!item) return;
    if (item.type === 'doc') return Game.notify('Документы нельзя выкидывать!');
    Game.items.splice(selectedIdx, 1);
    selectedIdx = Math.max(0, selectedIdx - 1);
    Game.notify('Выброшено: ' + item.name);
    Game.openInventory();
  };

  Game.selectInvSlot = function(i) { selectedIdx = i; Game.openInventory(); };

  Game.openInventory = function() {
    let slotsHtml = '';
    for (const key of Object.keys(slotNames)) {
      const s = slotNames[key], eq = Game.outfit[key];
      slotsHtml += '<div onclick="' + (eq ? "Game.toggleEquip('" + key + "')" : '') + '" style="background:#0f172a;border:1px solid ' + (eq ? '#38bdf8' : '#334155') + ';border-radius:8px;padding:8px;display:flex;align-items:center;gap:8px;cursor:' + (eq ? 'pointer' : 'default') + ';">' +
        '<div style="font-size:20px;width:28px;text-align:center;">' + (eq ? s.icon : '▫️') + '</div>' +
        '<div style="flex:1;min-width:0;"><div style="font-size:10px;color:#94a3b8;">' + s.title + '</div><div style="font-size:11px;font-weight:600;color:' + (eq ? '#fff' : '#64748b') + ';">' + (eq ? s.name : 'Пусто') + '</div></div>' +
        (eq ? '<span style="font-size:10px;color:#38bdf8;">Снять</span>' : '') + '</div>';
    }
    let gridHtml = '';
    const total = Math.max(12, Game.items.length);
    for (let i = 0; i < total; i++) {
      const it = Game.items[i], sel = i === selectedIdx && it;
      if (it) {
        gridHtml += '<div onclick="Game.selectInvSlot(' + i + ')" style="background:' + (sel ? '#1e3a8a' : '#0f172a') + ';border:1.5px solid ' + (sel ? '#38bdf8' : '#334155') + ';border-radius:8px;padding:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;height:66px;text-align:center;">' +
          '<div style="font-size:22px;">' + it.icon + '</div><div style="font-size:10px;color:#e2e8f0;margin-top:2px;line-height:1.1;">' + it.name + '</div></div>';
      } else {
        gridHtml += '<div style="background:rgba(15,23,42,0.45);border:1px dashed #1e293b;border-radius:8px;height:66px;"></div>';
      }
    }
    Game.openModal(
      '<div style="background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:600px;max-width:95vw;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.85);color:#fff;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #283244;padding-bottom:10px;margin-bottom:12px;"><div style="font-weight:700;font-size:15px;">🎒 Инвентарь и одежда</div><button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:bold;">✕</button></div>' +
        '<div style="display:flex;gap:14px;flex-wrap:wrap;">' +
          '<div style="width:185px;flex-shrink:0;display:flex;flex-direction:column;gap:8px;"><div style="font-size:11px;color:#94a3b8;font-weight:600;">ОДЕЖДА ПЕРСОНАЖА</div>' + slotsHtml + '</div>' +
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

  Game.addButton({ id: 'inventory', icon: '🎒', label: 'Инвентарь', onClick: () => Game.openInventory() });
})();
