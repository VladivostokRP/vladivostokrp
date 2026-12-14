(function() {
  const mk = (t, c, txt) => { const d = document.createElement(t); if (c) d.style.cssText = c; if (txt !== undefined) d.textContent = txt; return d; };
  const hasVU = () => Array.isArray(Game.items) && Game.items.some(i => i.id === 'vu' || String(i.name || '').toLowerCase().includes('в/у') || String(i.name || '').toLowerCase().includes('водительск'));

  if (!Array.isArray(Game.cars)) Game.cars = [];
  Game.activeCar = null;
  Game.driveStyle = Game.driveStyle || 'normal';
  let keys = {}, hornOsc = null, hornCtx = null;

  function startHorn() {
    if (hornOsc || !Game.activeCar) return;
    const isSgu = !!(Game.activeCar.tuning && Game.activeCar.tuning.horn);
    try {
      hornCtx = hornCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o1 = hornCtx.createOscillator(), o2 = hornCtx.createOscillator(), g = hornCtx.createGain();
      o1.type = isSgu ? 'sawtooth' : 'triangle'; o1.frequency.value = isSgu ? 175 : 410;
      o2.type = isSgu ? 'square' : 'sine'; o2.frequency.value = isSgu ? 225 : 515;
      g.gain.value = 0.08; o1.connect(g); o2.connect(g); g.connect(hornCtx.destination);
      o1.start(); o2.start(); hornOsc = { o1, o2 };
    } catch (e) {}
  }
  function stopHorn() { if (!hornOsc) return; try { hornOsc.o1.stop(); hornOsc.o2.stop(); } catch (e) {} hornOsc = null; }

  window.addEventListener('keydown', e => { keys[e.code] = true; if (Game.activeCar && e.code === 'KeyH') startHorn(); });
  window.addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyH') stopHorn(); });

  function drawDetailedCar(ctx, car, cx, cy, isDrv) {
    const t = car.tuning || {}, b = car.body || 'sedan', mid = car.modelId || '';
    const w = mid === 'rolls' ? 148 : (b === 'suv' ? 134 : (b === 'wagon' ? 130 : 124)), h = b === 'suv' ? 28 : 22;
    ctx.save();
    if (t.neon && t.neonOn) { ctx.shadowColor = t.neonColor || '#38bdf8'; ctx.shadowBlur = 18; ctx.fillStyle = t.neonColor || '#38bdf8'; ctx.fillRect(cx - w * 0.46, cy - 2, w * 0.92, 5); ctx.shadowBlur = 0; }
    else { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(cx - w / 2, cy - 3, w, 8); }

    ctx.fillStyle = car.color || '#38bdf8'; rRect(cx - w / 2, cy - h - 6, w, h, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; ctx.strokeRect(cx - w / 2 + 1, cy - h - 5, w - 2, h - 2);
    ctx.fillStyle = '#090d16'; ctx.fillRect(cx - w * 0.48, cy - 8, w * 0.96, 4);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(cx - w / 2 - 2, cy - 8, 8, 3);
    if (t.spoiler) { ctx.fillStyle = '#090d16'; ctx.fillRect(cx - w / 2 - 4, cy - h - 16, 18, 4); ctx.fillRect(cx - w / 2 + 2, cy - h - 12, 4, 6); }

    const winCol = t.tint ? '#090d16' : '#93c5fd';
    ctx.fillStyle = car.color || '#38bdf8';
    if (b === 'wagon' || b === 'suv') {
      rRect(cx - w * 0.4, cy - h - 24, w * 0.74, 20, 5); ctx.fill(); ctx.fillStyle = winCol;
      ctx.fillRect(cx - w * 0.35, cy - h - 21, w * 0.21, 13); ctx.fillRect(cx - w * 0.1, cy - h - 21, w * 0.21, 13); ctx.fillRect(cx + w * 0.14, cy - h - 21, w * 0.15, 13);
    } else {
      rRect(cx - w * 0.32, cy - h - 22, w * 0.58, 18, 6); ctx.fill(); ctx.fillStyle = winCol;
      ctx.fillRect(cx - w * 0.27, cy - h - 19, w * 0.22, 12); ctx.fillRect(cx + w * 0.01, cy - h - 19, w * 0.22, 12);
    }

    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(cx - 10, cy - h + 2, 8, 2); ctx.fillRect(cx + 14, cy - h + 2, 8, 2);
    ctx.fillStyle = car.color || '#38bdf8'; ctx.fillRect(cx + w * 0.2, cy - h - 10, 6, 5);
    if (mid === 'rolls') { ctx.fillStyle = '#f8fafc'; ctx.fillRect(cx + w / 2 - 7, cy - h - 5, 7, h - 2); ctx.fillRect(cx + w / 2 - 3, cy - h - 10, 2, 5); }
    else if (mid === 'merc' || mid === 'bmw') { ctx.fillStyle = '#090d16'; ctx.fillRect(cx + w / 2 - 6, cy - h - 3, 6, h - 5); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.2; ctx.strokeRect(cx + w / 2 - 6, cy - h - 3, 6, h - 5); }
    ctx.fillStyle = mid === 'bmw' ? '#38bdf8' : '#fef08a'; ctx.fillRect(cx + w / 2 - 5, cy - h - 3, 5, 5);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(cx - w / 2, cy - h - 3, 5, 6);

    if (t.beacon) {
      const fl = t.beaconOn && Math.floor(Date.now() / 120) % 2 === 0;
      ctx.fillStyle = fl ? '#3b82f6' : '#1e3a8a'; rRect(cx - 6, cy - h - 30, 14, 6, 3); ctx.fill();
      if (fl) { ctx.fillStyle = 'rgba(59,130,246,0.45)'; ctx.beginPath(); ctx.arc(cx, cy - h - 27, 22, 0, 7); ctx.fill(); }
    }

    const r = b === 'suv' ? 12 : 10;
    [cx - w * 0.31, cx + w * 0.31].forEach(wx => {
      ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.arc(wx, cy, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(wx + 2, cy - 2, r * 0.35, 0, 7); ctx.fill();
      ctx.fillStyle = t.goldRims ? '#facc15' : '#e2e8f0'; ctx.beginPath(); ctx.arc(wx, cy, r * 0.52, 0, 7); ctx.fill();
    });

    ctx.fillStyle = t.plateColor || '#facc15'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    const pl = t.customPlate ? `[${t.customPlate}]` : (car.reg ? `[${car.plate || 'А777АА 125'}]` : '[БЕЗ НОМЕРОВ]');
    ctx.fillText(`${car.name} ${pl}`, cx, cy - h - 35); ctx.restore();
  }
  const origRAF = window.requestAnimationFrame;
  window.requestAnimationFrame = function(cb) {
    return origRAF(ts => {
      cb(ts);
      const c = document.querySelector('canvas');
      if (!c || !Array.isArray(Game.cars)) return;
      const ctx = c.getContext('2d'), gY = c.height * 0.68;
      Game.cars.forEach(car => {
        if (car.loc === Game.location) {
          const isDrv = Game.activeCar && Game.activeCar.id === car.id;
          drawDetailedCar(ctx, car, car.x, gY - 4, isDrv);
        }
      });
    });
  };

  Game.enterCar = function(car) {
    if (!hasVU()) return Game.notify('❌ Без водительских прав (Кат. B) за руль нельзя!');
    if ((car.fuel || 0) <= 0) return Game.notify('⛽ Бак пуст! Нужна заправка.');
    if ((car.hp || 100) <= 10) return Game.notify('🔧 Машина разбита! Нужен ремонт в СТО.');
    if (!car.tuning) car.tuning = {};
    Game.activeCar = car;
    Game.x = -9999;
    Game.carName = car.name;
    Game.carPlate = car.plate || '';
    if (typeof renderCarDash === 'function') renderCarDash();
    Game.notify('🔑 Вы сели в ' + car.name);
  };

  Game.exitCar = function() {
    if (!Game.activeCar) return;
    stopHorn();
    Game.activeCar.loc = Game.location;
    Game.x = Math.round(Game.activeCar.x);
    Game.notify('🅿️ Припарковано: ' + Game.activeCar.name);
    Game.activeCar = null;
    const d = document.getElementById('car-dash-hud');
    if (d) d.remove();
    if (typeof Game.save === 'function') Game.save();
  };

  Game.openSellCarModal = function() {
    const car = Game.activeCar; if (!car) return;
    const sellPrice = Math.round((car.price || 50000) * 0.7);
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const box = mk('div', 'background:#0f172a;border:2px solid #eab308;border-radius:14px;padding:18px;width:340px;color:#fff;text-align:center;');
    box.append(
      mk('div', 'font-size:15px;font-weight:800;color:#facc15;margin-bottom:8px;', '💰 Продажа автомобиля'),
      mk('div', 'font-size:13px;margin-bottom:14px;', `Продать машину «${car.name}» за сумму ${sellPrice.toLocaleString('ru-RU')} ₽?`)
    );
    const row = mk('div', 'display:flex;gap:10px;justify-content:center;');
    const yesB = mk('button', 'background:#16a34a;color:#fff;border:none;padding:9px 16px;border-radius:8px;font-weight:700;cursor:pointer;', 'Подтвердить');
    yesB.onclick = () => {
      stopHorn();
      Game.money = (Game.money || 0) + sellPrice;
      Game.x = Math.round(car.x);
      if (Array.isArray(Game.items)) Game.items = Game.items.filter(i => i.id !== 'sts_' + car.id);
      Game.cars = Game.cars.filter(x => x.id !== car.id);
      Game.activeCar = null;
      if (!Game.cars.length) { Game.carName = ''; Game.carPlate = ''; }
      const d = document.getElementById('car-dash-hud'); if (d) d.remove();
      if (typeof Game.updateHUD === 'function') Game.updateHUD();
      if (typeof Game.save === 'function') Game.save();
      Game.closeModal();
      Game.notify(`✅ Машина «${car.name}» продана за ${sellPrice.toLocaleString('ru-RU')} ₽!`);
    };
    const noB = mk('button', 'background:#dc2626;color:#fff;border:none;padding:9px 16px;border-radius:8px;font-weight:700;cursor:pointer;', 'Отказаться');
    noB.onclick = () => Game.closeModal();
    row.append(yesB, noB); box.appendChild(row); layer.appendChild(box);
  };
  Game.openCarRoutes = function() {
    const car = Game.activeCar; if (!car) return;
    const st = Game.driveStyle || 'normal';
    const fMult = st === 'calm' ? 0.8 : (st === 'aggr' ? 1.5 : 1.0);
    const crashRisk = st === 'calm' ? 0.02 : (st === 'aggr' ? 0.25 : 0.08);
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const box = mk('div', 'background:#0f172a;border:2px solid #38bdf8;border-radius:14px;padding:16px;width:360px;max-height:82vh;overflow-y:auto;color:#fff;');
    box.append(
      mk('div', 'font-size:15px;font-weight:800;color:#38bdf8;margin-bottom:4px;', '🗺️ Маршруты • ' + car.name),
      mk('div', 'font-size:11px;color:#94a3b8;margin-bottom:8px;', `Стиль: ${st === 'calm' ? 'Спокойный' : st === 'aggr' ? 'Агрессивный' : 'Нормальный'} • Риск ДТП: ${Math.round(crashRisk * 100)}%`)
    );
        [
      { id: 'station_square', name: 'Вокзал Владивосток', fuel: 2.5, mins: 12 },
      { id: 'hospital_street', name: 'Больница ВКБ №1', fuel: 2.0, mins: 10 },
      { id: 'police', name: 'УМВД / ГИБДД', fuel: 2.0, mins: 10 },
      { id: 'yard', name: 'Жилой Двор', fuel: 2.0, mins: 10 },
      { id: 'parking', name: 'Городская Парковка', fuel: 2.0, mins: 10 },
      { id: 'car_salon', name: 'Автосалон Владивосток', fuel: 2.5, mins: 12 },
      { id: 'driving_school', name: 'Автошкола ВОА', fuel: 2.0, mins: 10 },
      { id: 'gas_station', name: 'АЗС ННК (Заправка)', fuel: 1.5, mins: 8 },
      { id: 'car_service', name: 'Автосервис (СТО)', fuel: 2.0, mins: 10 },
      { id: 'garages', name: 'Гаражный кооператив', fuel: 2.0, mins: 10 },
      { id: 'sedanka_city', name: 'ТРК «Седанка Сити»', fuel: 3.0, mins: 15 }
    ].forEach(d => {

      const chip = (car.tuning && car.tuning.stage1) ? 0.7 : 1.0;
      const needF = +(d.fuel * fMult * chip).toFixed(1);
      const btn = mk('button', 'width:100%;text-align:left;background:#1e293b;color:#fff;border:1px solid #38bdf8;padding:8px 10px;border-radius:8px;margin-top:6px;cursor:pointer;font-size:12px;', `🚘 ${d.name} (-${needF} л • ${d.mins} мин)`);
      btn.onclick = () => {
        if ((car.fuel || 0) < needF) return Game.notify('⛽ Не хватает бензина!');
        car.fuel = Math.max(0, car.fuel - needF);
        Game.minute = (Game.minute || 0) + d.mins;
        while (Game.minute >= 60) { Game.minute -= 60; Game.hour = (Game.hour + 1) % 24; }
        car.loc = d.id; car.x = 280; Game.closeModal(); Game.setLocation(d.id, d.name, false, -9999);
        setTimeout(() => { if (Game.activeCar) Game.x = -9999; }, 30);

        const hasSts = car.reg || (Array.isArray(Game.items) && Game.items.some(i => i.id === 'sts_' + car.id || i.id === 'sts' || String(i.name || '').includes('СТС')));
        if (Math.random() < crashRisk) {
          const dmg = st === 'aggr' ? 28 : 15; car.hp = Math.max(5, (car.hp || 100) - dmg);
          Game.fines = (Game.fines || 0) + 1500;
          Game.notify(`💥 ДТП по пути! Прочность -${dmg}%, штраф ГИБДД +1 500 ₽.`);
        } else if (!hasSts && Math.random() < 0.35) {
          const fine = (car.regDays || 7) <= 0 ? 5000 : 1500; Game.fines = (Game.fines || 0) + fine;
          Game.notify(`👮 ДПС: Авто без учёта! Штраф +${fine} ₽ (всего: ${Game.fines} ₽).`);
        }
        renderCarDash();
        if (typeof Game.updateHUD === 'function') Game.updateHUD();
        if (typeof Game.save === 'function') Game.save();
      };
      box.appendChild(btn);
    });
    const cl = mk('button', 'width:100%;background:#334155;color:#fff;border:none;padding:8px;border-radius:8px;margin-top:10px;cursor:pointer;', 'Закрыть');
    cl.onclick = () => Game.closeModal(); box.appendChild(cl); layer.appendChild(box);
  };

  function renderCarDash() {
    const car = Game.activeCar;
    let dash = document.getElementById('car-dash-hud');
    if (!car) { if (dash) dash.remove(); return; }
    if (!dash) {
      dash = mk('div', 'position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:99999;background:rgba(15,23,42,0.96);border:2px solid #38bdf8;border-radius:12px;padding:7px 10px;display:flex;align-items:center;gap:6px;color:#fff;font-size:11px;flex-wrap:wrap;justify-content:center;');
      dash.id = 'car-dash-hud'; document.body.appendChild(dash);
    }
    dash.innerHTML = `<span id="car-hud-fuel" style="color:#facc15;font-weight:700;">⛽${Math.max(0, car.fuel).toFixed(1)}л</span><span id="car-hud-hp" style="color:#4ade80;font-weight:700;">🔧${Math.round(car.hp)}%</span>`;
    const t = car.tuning || {}, st = Game.driveStyle || 'normal';
    const addB = (txt, bg, fn) => { const b = mk('button', `background:${bg};color:#fff;border:none;padding:5px 8px;border-radius:6px;font-weight:700;cursor:pointer;font-size:11px;`, txt); b.onclick = fn; dash.appendChild(b); };
    addB('🗺️ Маршруты', '#0284c7', () => Game.openCarRoutes());
    const stLbl = st === 'calm' ? '🐢 Спокойный' : st === 'aggr' ? '🔥 Агрессив.' : '🚗 Норм.';
    addB(stLbl, '#475569', () => { Game.driveStyle = st === 'calm' ? 'normal' : st === 'normal' ? 'aggr' : 'calm'; renderCarDash(); });
    const hb = mk('button', 'background:#1e293b;color:#38bdf8;border:1px solid #38bdf8;padding:4px 8px;border-radius:6px;font-weight:700;cursor:pointer;font-size:11px;', t.horn ? '🚨 СГУ (H)' : '📢 Гудок (H)');
    hb.onpointerdown = () => startHorn(); hb.onpointerup = () => stopHorn(); hb.onpointerleave = () => stopHorn();
    dash.appendChild(hb);
    if (t.beacon) addB(t.beaconOn ? '🚨 Маячок: ВКЛ' : '🚨 Маячок: ВЫКЛ', t.beaconOn ? '#2563eb' : '#334155', () => { t.beaconOn = !t.beaconOn; renderCarDash(); });
    if (t.neon) addB(t.neonOn ? '🌈 Неон: ВКЛ' : '🌈 Неон: ВЫКЛ', t.neonOn ? '#7c3aed' : '#334155', () => { t.neonOn = !t.neonOn; renderCarDash(); });
    addB('💰 Продать', '#ca8a04', () => Game.openSellCarModal());
    addB('🚪 Выйти', '#dc2626', () => Game.exitCar());
  }

  setInterval(() => {
    const c = document.querySelector('canvas'), maxW = c ? c.width : 800, car = Game.activeCar;
    if (car) {
      if (!car.reg && Array.isArray(Game.items)) {
        const stsItem = Game.items.find(i => i.id === 'sts_' + car.id || i.id === 'sts' || String(i.name || '').includes('СТС'));
        if (stsItem) { car.reg = true; car.plate = car.plate || Game.carPlate || 'А 777 АА | 125 RUS'; }
      }
      const t = car.tuning || {}, st = Game.driveStyle || 'normal';
      const spd = (st === 'calm' ? 3.8 : st === 'aggr' ? 8.2 : 5.5) * (t.stage1 ? 1.25 : 1);
      const burn = (st === 'calm' ? 0.01 : st === 'aggr' ? 0.026 : 0.016) * (t.stage1 ? 0.7 : 1);
      let moved = false;
      if (keys['ArrowLeft'] || keys['KeyA']) { car.x = Math.max(75, car.x - spd); moved = true; }
      if (keys['ArrowRight'] || keys['KeyD']) { car.x = Math.min(maxW - 75, car.x + spd); moved = true; }
      if (moved) {
        car.fuel = Math.max(0, (car.fuel || 0) - burn);
        if (car.fuel <= 0) { Game.notify('⛽ Бензин закончился!'); Game.exitCar(); return; }
      }
      const fEl = document.getElementById('car-hud-fuel'), hEl = document.getElementById('car-hud-hp');
      if (fEl) fEl.textContent = `⛽${Math.max(0, car.fuel).toFixed(1)}л`;
      if (hEl) hEl.textContent = `🔧${Math.round(car.hp)}%`;
      Game.removeButton('ctx_enter_car');
    } else {
      const near = Array.isArray(Game.cars) && Game.cars.find(x => x.loc === Game.location && Math.abs(Game.x - x.x) <= 85);
      const btn = document.getElementById('btn-mod-ctx_enter_car');
      if (near && !btn) Game.addButton({ id: 'ctx_enter_car', icon: '🚘', label: 'Сесть в ' + near.name, color: 'green', onClick: () => Game.enterCar(near) });
      else if (!near && btn) Game.removeButton('ctx_enter_car');
    }
  }, 50);
})();
