(function() {
  let kpkScreen = 'home';

  Game.openKPK = function() {
    const r = Game.rzd;
    if (!r || !r.onShift) return Game.notify('⛔ Сначала начните рабочий день!');
    if (!r.kpkLoggedIn) {
      Game.openModal(`
        <div style="background:#0f172a;border:3px solid #475569;border-radius:16px;width:440px;max-width:94vw;padding:18px;color:#fff;box-shadow:0 20px 50px rgba(0,0,0,0.9);">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:12px;">
            <span style="font-weight:900;font-size:14px;color:#38bdf8;">📟 СЛУЖЕБНЫЙ КПК МАШИНИСТА • ВХОД</span>
            <button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:3px 9px;cursor:pointer;font-weight:bold;">✕</button>
          </div>
          <div style="font-size:11px;color:#94a3b8;margin-bottom:4px;">Логин (должность):</div>
          <input value="${r.rank}" disabled style="width:100%;background:#1e293b;color:#38bdf8;border:1px solid #334155;padding:8px;border-radius:6px;font-weight:800;margin-bottom:10px;">
          <div style="font-size:11px;color:#94a3b8;margin-bottom:4px;">Пароль (указан в 3-й вкладке приложения РЖД):</div>
          <input id="kpk-pass-inp" type="password" placeholder="Введите пароль..." style="width:100%;background:#1e293b;color:#fff;border:1px solid #38bdf8;padding:8px;border-radius:6px;margin-bottom:12px;">
          <button onclick="Game.kpkLoginSubmit()" style="width:100%;background:#16a34a;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:800;cursor:pointer;">Войти в систему КПК</button>
        </div>
      `);
      return;
    }

    let body = '';
    if (kpkScreen === 'home') {
      body = `
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:10px 0;">
          <div onclick="Game.setKpkScreen('disp')" style="background:#1e293b;border:1.5px solid #38bdf8;border-radius:10px;padding:14px 8px;text-align:center;cursor:pointer;">
            <div style="font-size:26px;">📻</div><div style="font-size:11px;font-weight:700;margin-top:6px;">Вызов диспетчера</div>
          </div>
          <div onclick="Game.setKpkScreen('stop')" style="background:#1e293b;border:1.5px solid #ef4444;border-radius:10px;padding:14px 8px;text-align:center;cursor:pointer;">
            <div style="font-size:26px;">🛑</div><div style="font-size:11px;font-weight:700;margin-top:6px;">Экстренная остановка</div>
          </div>
          <div onclick="Game.setKpkScreen('to')" style="background:#1e293b;border:1.5px solid #22c55e;border-radius:10px;padding:14px 8px;text-align:center;cursor:pointer;">
            <div style="font-size:26px;">🔧</div><div style="font-size:11px;font-weight:700;margin-top:6px;">ТО поезда</div>
          </div>
        </div>
        <div style="background:#1e293b;padding:8px 10px;border-radius:8px;font-size:11px;color:#cbd5e1;">
          Статус допуска к рейсу: <b style="color:${r.toPassed && r.crewReady === 'Готовы' && r.driverAdmitted === 'Допущено' ? '#4ade80' : '#f87171'};">${r.toPassed && r.crewReady === 'Готовы' && r.driverAdmitted === 'Допущено' ? 'РАЗРЕШЁН' : 'ЗАПРЕЩЁН (пройдите ТО)'}</b>
        </div>`;
    } else if (kpkScreen === 'disp') {
      body = `
        <div style="background:#1e293b;padding:12px;border-radius:8px;font-size:12px;line-height:1.5;">
          <b>📻 Прямой канал ДНЦ ДВЖД:</b><br>Дежурный диспетчер на связи. Состав <b>ЭП3Д-0033</b> закреплён за вами.
        </div>
        <button onclick="Game.notify('📻 Диспетчер: Выезд из Депо на Платформу 1 разрешаю после отметки о ТО.')" style="width:100%;background:#0284c7;color:#fff;border:none;padding:9px;border-radius:7px;font-weight:700;cursor:pointer;">Запросить разрешение на выезд</button>
        <button onclick="Game.setKpkScreen('home')" style="width:100%;background:#475569;color:#fff;border:none;padding:8px;border-radius:7px;cursor:pointer;">← На главный экран КПК</button>`;
    } else if (kpkScreen === 'stop') {
      body = `
        <div style="background:#450a0a;border:1px solid #ef4444;padding:12px;border-radius:8px;font-size:11px;">
          <b>🛑 ЗАПРОС ЭКСТРЕННОЙ ОСТАНОВКИ ПЕРЕГОНА</b><br>Используется при препятствии на путях или неисправности тормозов.
        </div>
        <button onclick="if(Game.rzdStopCrane)Game.rzdStopCrane();Game.notify('🚨 Диспетчер принял сигнал экстренной остановки!');Game.closeModal();" style="width:100%;background:#dc2626;color:#fff;border:none;padding:10px;border-radius:7px;font-weight:800;cursor:pointer;">ПЕРЕДАТЬ СИГНАЛ ОСТАНОВКИ</button>
        <button onclick="Game.setKpkScreen('home')" style="width:100%;background:#475569;color:#fff;border:none;padding:8px;border-radius:7px;cursor:pointer;">← Назад</button>`;
    } else if (kpkScreen === 'to') {
      body = `
        <div style="display:flex;gap:12px;align-items:stretch;">
          <div style="width:165px;flex-shrink:0;background:#1e293b;border:1px solid #334155;border-radius:8px;padding:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
            <div style="width:140px;height:52px;background:linear-gradient(90deg,#cbd5e1 72%,#dc2626 72%);border-radius:6px;border-bottom:6px solid #dc2626;display:flex;align-items:center;justify-content:center;color:#0f172a;font-weight:900;font-size:12px;">🚆 р/д</div>
            <div style="font-weight:800;font-size:11px;margin-top:6px;">Электропоезд ЭП3Д</div>
            <div style="font-size:10px;color:#38bdf8;">Борт № 0033</div>
          </div>
          <div style="flex:1;background:#1e293b;border-radius:8px;padding:9px;font-size:11px;display:flex;flex-direction:column;gap:6px;">
            <div>Исправность: <b style="color:#4ade80;">${r.toPassed ? r.trainHealth + '%' : 'Не проверено'}</b></div>
            <button onclick="Game.rzdRunTO()" style="background:#16a34a;color:#fff;border:none;padding:6px;border-radius:5px;font-weight:800;cursor:pointer;">🔧 ПРОВЕСТИ ТО</button>
            <div>Готовность персонала:
              <select onchange="Game.rzd.crewReady=this.value;Game.openKPK();" style="width:100%;background:#0f172a;color:#fff;border:1px solid #475569;padding:4px;border-radius:4px;margin-top:2px;">
                <option value="Не готовы" ${r.crewReady === 'Не готовы' ? 'selected' : ''}>Не готовы</option>
                <option value="Готовы" ${r.crewReady === 'Готовы' ? 'selected' : ''}>Готовы</option>
              </select>
            </div>
            <div>Допуск машиниста на выезд:
              <select onchange="Game.rzd.driverAdmitted=this.value;Game.openKPK();" style="width:100%;background:#0f172a;color:#fff;border:1px solid #475569;padding:4px;border-radius:4px;margin-top:2px;">
                <option value="Не допущено" ${r.driverAdmitted === 'Не допущено' ? 'selected' : ''}>Не допущено</option>
                <option value="Допущено" ${r.driverAdmitted === 'Допущено' ? 'selected' : ''}>Допущено</option>
              </select>
            </div>
          </div>
        </div>
        <button onclick="Game.setKpkScreen('home')" style="width:100%;background:#475569;color:#fff;border:none;padding:7px;border-radius:7px;cursor:pointer;">← На главный экран КПК</button>`;
    }

    Game.openModal(`
      <div style="background:#0f172a;border:3px solid #475569;border-radius:16px;width:500px;max-width:95vw;padding:14px;color:#fff;display:flex;flex-direction:column;gap:8px;box-shadow:0 20px 50px rgba(0,0,0,0.9);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:6px;">
          <span style="font-weight:900;font-size:13px;color:#38bdf8;">📟 КПК РЖД • ${r.rank}</span>
          <button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:3px 9px;cursor:pointer;font-weight:bold;">✕</button>
        </div>
        ${body}
      </div>
    `);
  };
  Game.setKpkScreen = function(s) { kpkScreen = s; Game.openKPK(); };

  Game.kpkLoginSubmit = function() {
    const val = (document.getElementById('kpk-pass-inp') || {}).value;
    if (val !== '123qwe') return Game.notify('❌ Неверный пароль! Посмотрите пароль в 3-й вкладке РЖД.');
    Game.rzd.kpkLoggedIn = true;
    kpkScreen = 'home';
    Game.notify('✅ Вход в служебный КПК выполнен!');
    Game.openKPK();
  };

  Game.rzdRunTO = function() {
    Game.rzd.toPassed = true;
    Game.rzd.trainHealth = Math.floor(94 + Math.random() * 6);
    Game.notify('🔧 ТО завершено! Исправность ЭП3Д-0033: ' + Game.rzd.trainHealth + '%');
    Game.openKPK();
  };

  Game.rzdToggleShift = function() {
    const r = Game.rzd;
    if (!r.hired) return;
    r.onShift = !r.onShift;
    if (r.onShift) {
      r.kpkLoggedIn = false;
      r.toPassed = false;
      r.crewReady = 'Не готовы';
      r.driverAdmitted = 'Не допущено';
      Game.notify('👔 Рабочий день начат! Вы переоделись в форму, в панели доступен КПК.');
    } else {
      r.kpkLoggedIn = false;
      r.toPassed = false;
      Game.notify('🏠 Рабочий день окончен. КПК сдан в дежурку.');
    }
    if (Game.save) Game.save();
  };

  // Кнопки в Депо: Начать/Закончить смену, КПК, Сесть в кабину
  const kpkBtns = {};
  const syncKpkBtn = (id, cond, icon, label, color, fn) => {
    if (cond && !kpkBtns[id]) { kpkBtns[id] = true; Game.addButton({ id, icon, label, color, onClick: fn }); }
    else if (!cond && kpkBtns[id]) { kpkBtns[id] = false; Game.removeButton(id); }
  };

  Game.onTickHooks.push(function() {
    const r = Game.rzd, w = canvas.width, loc = Game.location;
    syncKpkBtn('rzd_shift_start', loc === 'station_depo' && r.hired && !r.onShift, '👔', 'Начать рабочий день', 'green', () => Game.rzdToggleShift());
    syncKpkBtn('rzd_shift_end', loc === 'station_depo' && r.hired && r.onShift, '🚪', 'Закончить рабочий день', 'red', () => Game.rzdToggleShift());
    syncKpkBtn('rzd_kpk_btn', r.hired && r.onShift && loc !== 'rzd_cab', '📟', 'КПК', 'blue', () => Game.openKPK());

    const nearTrain = loc === 'station_depo' && r.hired && r.onShift && Math.abs(Game.x - (w * 0.24 + 340)) < 130;
    syncKpkBtn('rzd_enter_cab', nearTrain, '🚆', 'Сесть в кабину', 'green', () => {
      if (!r.toPassed || r.crewReady !== 'Готовы' || r.driverAdmitted !== 'Допущено') {
        return Game.notify('⛔ Выезд запрещён! Откройте КПК → ТО поезда, проведите ТО и выберите «Готовы» и «Допущено».');
      }
      if (typeof Game.startRzdCab === 'function') Game.startRzdCab();
    });
  });
    // Добавляем иконку «РЖД» на главный экран смартфона при любом открытии
  setInterval(() => {
    const modal = document.getElementById('modal-layer');
    if (!modal || !modal.innerHTML || document.getElementById('phone-app-rzd')) return;
    const divs = modal.querySelectorAll('div');
    for (let i = 0; i < divs.length; i++) {
      const d = divs[i];
      if (d.children.length >= 6 && d.children.length <= 10 && d.textContent.includes('Настройки') && d.textContent.includes('ДВ Банк')) {
        const it = document.createElement('div');
        it.id = 'phone-app-rzd';
        it.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;';
        it.innerHTML = '<div style="width:48px;height:48px;border-radius:13px;background:#dc2626;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;">р/д</div><div style="font-size:10px;font-weight:600;">РЖД</div>';
        it.onclick = () => {
          const screenBox = d.parentElement;
          if (!screenBox) return;
          screenBox.innerHTML = '<div id="rzd-app-container" style="padding:4px;overflow-y:auto;height:100%;">' + Game.buildRzdAppHTML() + '</div>';
        };
        d.appendChild(it);
        break;
      }
    }
  }, 250);

  // Добавляем иконку «РЖД» на рабочий стол ноутбука VladOS 11
  const origLaptop = Game.openLaptop;
  Game.openLaptop = function(appId) {
    if (origLaptop) origLaptop(appId);
    const desk = document.querySelector('#modal-layer > div > div:first-child > div:first-child');
    if (!desk || document.getElementById('pc-app-rzd')) return;
    const ic = document.createElement('div');
    ic.id = 'pc-app-rzd';
    ic.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;padding:5px 3px;border-radius:8px;background:rgba(15,23,42,0.5);';
    ic.innerHTML = '<div style="font-size:20px;">🚆</div><div style="font-size:9.5px;font-weight:700;text-align:center;line-height:1.1;">ОАО РЖД</div>';
    ic.onclick = () => {
      const win = document.querySelector('#modal-layer > div > div:first-child > div:last-child');
      if (!win) return;
      win.innerHTML = `<div style="flex:1;background:#111827;border:1.5px solid #dc2626;border-radius:10px;display:flex;flex-direction:column;overflow:hidden;">
        <div style="background:#dc2626;color:#fff;padding:7px 12px;font-weight:800;font-size:13px;display:flex;justify-content:space-between;"><span>🚆 ОАО «РЖД» • Портал сотрудника</span><button onclick="Game.openLaptop(null)" style="background:rgba(0,0,0,0.35);color:#fff;border:none;border-radius:4px;padding:2px 8px;cursor:pointer;">✕</button></div>
        <div id="rzd-app-container" data-laptop="1" style="flex:1;overflow-y:auto;padding:10px;">${Game.buildRzdAppHTML()}</div>
      </div>`;
    };
    desk.appendChild(ic);
  };
})();
