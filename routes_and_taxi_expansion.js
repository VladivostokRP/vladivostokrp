// routes_and_taxi_expansion.js — Расширение маршрутов личного авто и Такси «Максим»
(function() {
  if (window._routesTaxiExpLoaded) return;
  window._routesTaxiExpLoaded = true;

  const FULL_CITY_ROUTES = [
    { id: 'station_square', name: 'Вокзал Владивосток', fuel: 2.5, mins: 12, taxiPrice: 220 },
    { id: 'hospital_street', name: 'Больница ВКБ №1', fuel: 2.0, mins: 10, taxiPrice: 190 },
    { id: 'police', name: 'УМВД / ГИБДД', fuel: 2.0, mins: 10, taxiPrice: 200 },
    { id: 'yard', name: 'Жилой Двор (ул. Светланская / ПВЗ ВБ)', fuel: 2.0, mins: 10, taxiPrice: 180 },
    { id: 'parking', name: 'Городская Парковка', fuel: 2.0, mins: 10, taxiPrice: 190 },
    { id: 'car_salon', name: 'Автосалон Владивосток', fuel: 2.5, mins: 12, taxiPrice: 240 },
    { id: 'green_corner', name: 'Авторынок «Зелёный Угол»', fuel: 2.8, mins: 14, taxiPrice: 290 },
    { id: 'driving_school', name: 'Автошкола ВОА', fuel: 2.0, mins: 10, taxiPrice: 200 },
    { id: 'gas_station', name: 'АЗС ННК (Заправка)', fuel: 1.5, mins: 8, taxiPrice: 170 },
    { id: 'car_service', name: 'Автосервис (СТО / Тюнинг)', fuel: 2.0, mins: 10, taxiPrice: 210 },
    { id: 'garages', name: 'Гаражный кооператив (ГСК)', fuel: 2.2, mins: 11, taxiPrice: 230 },
    { id: 'sedanka_city', name: 'ТРК «Седанка Сити» (М.Видео / Азбука Мебели)', fuel: 3.0, mins: 15, taxiPrice: 340 },
    { id: 'lazurnye_berega', name: 'ЗКП «Лазурные Берега» (Коттеджный посёлок)', fuel: 4.5, mins: 22, taxiPrice: 490 }
  ];
  function overrideCarRoutes() {
    if (!window.Game || typeof Game.openCarRoutes !== 'function' || Game.openCarRoutes._expanded) return;

    Game.openCarRoutes = function() {
      const car = Game.activeCar;
      if (!car) return;
      const st = Game.driveStyle || 'normal';
      const fMult = st === 'calm' ? 0.8 : (st === 'aggr' ? 1.5 : 1.0);
      const crashRisk = st === 'calm' ? 0.02 : (st === 'aggr' ? 0.25 : 0.08);
      const layer = document.getElementById('modal-layer');
      layer.innerHTML = '';

      const box = document.createElement('div');
      box.style.cssText = 'background:#0f172a;border:2px solid #38bdf8;border-radius:14px;padding:16px;width:380px;max-width:95vw;max-height:82vh;overflow-y:auto;color:#fff;font-family:sans-serif;';
      box.innerHTML = `
        <div style="font-size:15px;font-weight:800;color:#38bdf8;margin-bottom:4px;">🗺️ Навигатор ЛТС • ${car.name}</div>
        <div style="font-size:11px;color:#94a3b8;margin-bottom:8px;">Стиль: ${st === 'calm' ? 'Спокойный' : st === 'aggr' ? 'Агрессивный' : 'Нормальный'} • Риск ДТП: ${Math.round(crashRisk * 100)}%</div>
      `;

      FULL_CITY_ROUTES.forEach(d => {
        const chip = (car.tuning && car.tuning.stage1) ? 0.7 : 1.0;
        const needF = +(d.fuel * fMult * chip).toFixed(1);
        const btn = document.createElement('button');
        btn.style.cssText = 'width:100%;text-align:left;background:#1e293b;color:#fff;border:1px solid #38bdf8;padding:8px 10px;border-radius:8px;margin-top:6px;cursor:pointer;font-size:12px;';
        btn.textContent = `🚘 ${d.name} (-${needF} л • ${d.mins} мин)`;
        btn.onclick = () => {
          if ((car.fuel || 0) < needF) return Game.notify('⛽ Не хватает бензина!');
          car.fuel = Math.max(0, car.fuel - needF);
          Game.minute = (Game.minute || 0) + d.mins;
          while (Game.minute >= 60) { Game.minute -= 60; Game.hour = (Game.hour + 1) % 24; }
          car.loc = d.id;
          car.x = 280;
          Game.closeModal();
          if (typeof Game.setLocation === 'function') {
            Game.setLocation(d.id, d.name, false, -9999);
          } else {
            Game.location = d.id;
            Game.isIndoors = false;
          }
          setTimeout(() => { if (Game.activeCar) Game.x = -9999; }, 30);

          const hasSts = car.reg || (Array.isArray(Game.items) && Game.items.some(i => i.id === 'sts_' + car.id || i.id === 'sts' || String(i.name || '').includes('СТС')));
          if (Math.random() < crashRisk) {
            const dmg = st === 'aggr' ? 28 : 15;
            car.hp = Math.max(5, (car.hp || 100) - dmg);
            Game.fines = (Game.fines || 0) + 1500;
            Game.notify(`💥 ДТП по пути! Прочность -${dmg}%, штраф ГИБДД +1 500 ₽.`);
          } else if (!hasSts && Math.random() < 0.35) {
            const fine = (car.regDays || 7) <= 0 ? 5000 : 1500;
            Game.fines = (Game.fines || 0) + fine;
            Game.notify(`👮 ДПС: Авто без учёта! Штраф +${fine} ₽ (всего: ${Game.fines} ₽).`);
          }
          if (typeof Game.updateHUD === 'function') Game.updateHUD();
          if (typeof Game.save === 'function') Game.save();
        };
        box.appendChild(btn);
      });

      const cl = document.createElement('button');
      cl.style.cssText = 'width:100%;background:#334155;color:#fff;border:none;padding:8px;border-radius:8px;margin-top:10px;cursor:pointer;font-weight:bold;';
      cl.textContent = 'Закрыть';
      cl.onclick = () => Game.closeModal();
      box.appendChild(cl);
      layer.appendChild(box);
    };

    Game.openCarRoutes._expanded = true;
  }
  window.openFullTaxiMaxim = function() {
    const curLoc = Game.location || '';
    const rowsHtml = FULL_CITY_ROUTES.map(d => {
      const isHere = d.id === curLoc;
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;background:#1e293b;padding:8px 10px;border-radius:8px;margin-bottom:6px;border-left:3px solid ${isHere ? '#64748b' : '#facc15'};">
          <div>
            <div style="font-size:12px;font-weight:bold;color:#f8fafc;">🚕 ${d.name}</div>
            <div style="font-size:10px;color:#94a3b8;">В пути: ~${d.mins} мин.</div>
          </div>
          <button ${isHere ? 'disabled' : ''} onclick="window._rideFullTaxi('${d.id}','${d.name}',${d.taxiPrice},${d.mins})"
            style="padding:6px 10px;border-radius:7px;border:none;font-weight:bold;font-size:11px;cursor:pointer;
            background:${isHere ? '#334155' : '#eab308'};color:${isHere ? '#94a3b8' : '#0f172a'};">
            ${isHere ? 'Вы здесь' : d.taxiPrice + ' ₽'}
          </button>
        </div>
      `;
    }).join('');

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #eab308;width:390px;max-width:95vw;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;font-size:15px;color:#facc15;">🚕 Такси «Максим» • Весь Владивосток</span>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#334155;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="max-height:280px;overflow-y:auto;padding-right:2px;">${rowsHtml}</div>
      </div>
    `);
  };

  window._rideFullTaxi = function(locId, locName, price, mins) {
    if ((Game.money || 0) < price) {
      Game.notify('❌ Недостаточно денег на оплату такси (' + price + ' ₽)!');
      return;
    }
    Game.money -= price;
    Game.minute = (Game.minute || 0) + mins;
    while (Game.minute >= 60) { Game.minute -= 60; Game.hour = ((Game.hour || 12) + 1) % 24; }
    Game.closeModal();

    if (typeof Game.setLocation === 'function') {
      Game.setLocation(locId, locName, false, 300);
    } else {
      Game.location = locId;
      Game.isIndoors = false;
      Game.x = 300;
    }
    if (typeof Game.updateHUD === 'function') Game.updateHUD();
    if (typeof Game.save === 'function') Game.save();
    Game.notify(`🚕 Такси «Максим» доставило вас: ${locName} (-${price} ₽).`);
  };
  function hookPhoneTaxiApp() {
    if (!window.Game || !Game.phoneApps) return;
    if (typeof Game.phoneApps.taxi === 'function' && !Game.phoneApps.taxi._exp) {
      Game.phoneApps.taxi = function() {
        Game.closeModal();
        setTimeout(window.openFullTaxiMaxim, 40);
      };
      Game.phoneApps.taxi._exp = true;
    }
    if (typeof Game.openTaxi === 'function' && !Game.openTaxi._exp) {
      Game.openTaxi = function() {
        window.openFullTaxiMaxim();
      };
      Game.openTaxi._exp = true;
    }
  }

  setInterval(function() {
    if (!window.Game) return;
    overrideCarRoutes();
    hookPhoneTaxiApp();

    // Добавляем кнопку «🚕 Такси» на улице в новых локациях (Лазурные Берега, Зелёный Угол, Седанка Сити, ГСК)
    const panel = document.getElementById('panel') || document.getElementById('side-panel');
    if (!panel) return;
    const loc = Game.location || '';
    const needTaxiBtn = !Game.isIndoors && !Game.activeCar && ['lazurnye_berega', 'green_corner', 'sedanka_city', 'garages'].includes(loc);
    let btn = document.getElementById('btn-full-taxi-maxim');

    if (needTaxiBtn) {
      if (!btn) {
        btn = document.createElement('div');
        btn.id = 'btn-full-taxi-maxim';
        btn.className = 'neon-item';
        btn.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;margin:4px auto;user-select:none;';
        btn.innerHTML = '<div style="width:36px;height:36px;border-radius:50%;border:2px solid #eab308;background:rgba(15,23,42,0.85);display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 0 8px rgba(234,179,8,0.5);">🚕</div><div style="font-size:10px;color:#e2e8f0;margin-top:2px;font-weight:600;">Такси</div>';
        btn.onclick = function(e) { e.stopPropagation(); window.openFullTaxiMaxim(); };
        panel.appendChild(btn);
      }
    } else if (btn) {
      btn.remove();
    }
  }, 400);
})();
