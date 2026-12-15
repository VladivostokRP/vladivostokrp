(function() {
  Game.energy = Game.energy ?? 100;
  Game.hasCold = Game.hasCold || false;
  let coldExposeTicks = 0, sneezeTimer = 0;

  // Встраиваем показатель ⚡ Бодрости в верхнюю панель HUD
  const origHUD = Game.updateHUD;
  Game.updateHUD = function() {
   if (origHUD) origHUD.call(Game);
    const st = document.getElementById('st-stats');
    if (st) {
      const coldTag = Game.hasCold ? ' &nbsp;|&nbsp; <span style="color:#f87171;">🤧 Простуда</span>' : '';
      st.innerHTML = `❤️ ${Math.round(Game.health)}% &nbsp;|&nbsp; 🍔 ${Math.round(Game.hunger)}% &nbsp;|&nbsp; ⚡ ${Math.round(Game.energy)}%${coldTag}`;
    }
  };

  // Восстановление бодрости при сне через будильник или отдыхе
  const origSleep = Game.startSleep;
  Game.startSleep = function() {
    if (origSleep) origSleep.call(Game);
    const boost = setInterval(() => {
      Game.energy = Math.min(100, (Game.energy || 0) + 8);
      Game.updateHUD();
      if (Game.energy >= 100) clearInterval(boost);
    }, 160);
  };

  let lastEnergyMin = Game.minute;
  Game.onTickHooks.push(function() {
    if (Game.minute !== lastEnergyMin) {
      lastEnergyMin = Game.minute;
      // Расход бодрости каждый игровой час
      if (Game.minute === 0) {
        Game.energy = Math.max(0, (Game.energy ?? 100) - 3.5);
        if (Game.hasCold) Game.health = Math.max(5, (Game.health || 100) - 2);
        if (Game.energy <= 10) Game.notify('🥱 Вы сильно устали! Поспите дома или выпейте кофе.');
        Game.updateHUD();
      }
    }
    // Проверка переохлаждения на улице (зима без шапки/куртки или дождь)
    if (!Game.isIndoors && Game.location !== 'rzd_cab' && Game.location !== 'bus_interior') {
      const o = Game.outfit || {};
      const coldWeather = (Game.temp <= 0 && (!o.head || !o.body)) || String(Game.weather || '').toLowerCase().includes('дожд');
      if (coldWeather && !Game.hasCold) {
        coldExposeTicks++;
        if (coldExposeTicks > 900) {
          coldExposeTicks = 0;
          Game.hasCold = true;
          Game.updateHUD();
          Game.notify('🤧 Вы простудились! Купите таблетки в Аптеке у Больницы или обратитесь к врачу.');
        }
      } else {
        coldExposeTicks = Math.max(0, coldExposeTicks - 1);
      }
    }

    // Периодическое чихание при простуде и затемнение экрана при низкой бодрости
    if (Game.hasCold) {
      sneezeTimer++;
      if (sneezeTimer > 750) { sneezeTimer = 0; Game.notify('🤧 Апчхи! У вас простуда — примите жаропонижающее.'); }
    }
    if ((Game.energy ?? 100) < 18) {
      const alpha = Math.min(0.55, (18 - Game.energy) * 0.03);
      ctx.fillStyle = `rgba(5, 8, 15, ${alpha})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  });

  // Покупка и использование лекарств / кофе
  Game.openPharmacy = function() {
    const meds = [
      { id: 'med_cold', name: 'ТераФлю / Таблетки от простуды', icon: '💊', price: 350, desc: 'Полностью лечит простуду' },
      { id: 'med_kit', name: 'Автомобильная / Домашняя аптечка', icon: '🩹', price: 600, desc: 'Восстанавливает +45% ❤️ здоровья' },
      { id: 'med_coffee', name: 'Двойной эспрессо / Энергетик', icon: '☕', price: 180, desc: 'Восстанавливает +35% ⚡ бодрости' }
    ];
    const rows = meds.map(m => `<div style="background:#1e293b;padding:8px 10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
      <div><b>${m.icon} ${m.name}</b><br><span style="color:#94a3b8;">${m.desc}</span></div>
      <button onclick="Game.buyMedItem('${m.id}','${m.name}','${m.icon}',${m.price})" style="background:#16a34a;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-weight:700;cursor:pointer;">${m.price} ₽</button>
    </div>`).join('');

    Game.openModal(`<div style="background:#181e29;border:1.5px solid #22c55e;border-radius:14px;width:430px;max-width:95vw;padding:15px;color:#fff;display:flex;flex-direction:column;gap:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #283244;padding-bottom:7px;">
        <b>💊 Круглосуточная Аптека • Владивосток</b>
        <button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:3px 9px;cursor:pointer;">✕</button>
      </div>
      ${rows}
    </div>`);
  };
  Game.buyMedItem = function(id, name, icon, price) {
    if ((Game.money || 0) < price) return Game.notify('Недостаточно средств!');
    Game.money -= price;
    if (Game.logBank) Game.logBank('Аптека: ' + name, -price);
    Game.items.push({ id: id + '_' + Date.now(), medType: id, name, icon, type: 'med' });
    Game.updateHUD(); if (Game.save) Game.save();
    Game.notify(`💊 Куплено в аптеке: ${name}`);
  };

  // Расширяем использование предметов в инвентаре для лекарств (type: 'med')
  const prevUse = Game.useSelectedItem;
  Game.useSelectedItem = function() {
    const idx = Game.invSelIdx ?? 0;
    const it = (Game.items || [])[idx];
    if (it && it.type === 'med') {
      Game.items.splice(idx, 1);
      Game.invSelIdx = Math.max(0, idx - 1);
      if (it.medType === 'med_cold') { Game.hasCold = false; Game.notify('💊 Вы приняли лекарство — простуда прошла!'); }
      if (it.medType === 'med_kit') { Game.health = Math.min(100, (Game.health || 0) + 45); Game.notify('🩹 Аптечка использована (+45% ❤️)!'); }
      if (it.medType === 'med_coffee') { Game.energy = Math.min(100, (Game.energy || 0) + 35); Game.notify('☕ Вы взбодрились (+35% ⚡)!'); }
      Game.updateHUD(); if (Game.save) Game.save();
      Game.openInventory();
      return;
    }
    if (prevUse) prevUse();
  };

  let pharmBtnOn = false;
  Game.onTickHooks.push(function() {
    const nearPharm = (Game.location === 'hospital_street' && Math.abs(Game.x - 300) < 85) ||
                      (Game.location === 'station_square' && Math.abs(Game.x - (canvas.width - 140)) < 75);
    if (nearPharm && !pharmBtnOn) {
      pharmBtnOn = true;
      Game.addButton({ id: 'city_pharmacy_btn', icon: '💊', label: 'Аптека', color: 'green', onClick: () => Game.openPharmacy() });
    } else if (!nearPharm && pharmBtnOn) {
      pharmBtnOn = false;
      Game.removeButton('city_pharmacy_btn');
    }
  });
})();
