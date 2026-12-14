(function() {
  const mk = (t, c, txt) => { const d = document.createElement(t); if (c) d.style.cssText = c; if (txt !== undefined) d.textContent = txt; return d; };

  Game.customScenes['car_service'] = function(ctx, w, h) {
    const gY = h * 0.68;
    ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, gY, w, h - gY);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gY, w, 24);

    const bx = 80, by = h * 0.22, bw = 380, bh = gY - by;
    ctx.fillStyle = '#0f172a'; rRect(bx, by, bw, bh, 6); ctx.fill();
    ctx.fillStyle = '#ea580c'; rRect(bx + 30, by + 12, bw - 60, 28, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('АВТОСЕРВИС • ТЮНИНГ ЦЕНТР', bx + bw / 2, by + 31);

    ctx.fillStyle = '#1e293b'; rRect(bx + 45, by + 56, 130, bh - 56, 4); ctx.fill();
    ctx.fillStyle = '#1e293b'; rRect(bx + 205, by + 56, 130, bh - 56, 4); ctx.fill();
    ctx.fillStyle = '#facc15'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText('БОКС 1: РЕМОНТ', bx + 110, by + 74);
    ctx.fillText('БОКС 2: ТЮНИНГ', bx + 270, by + 74);
  };

  Game.openCarService = function() {
    const car = Game.activeCar || (Array.isArray(Game.cars) && Game.cars.find(x => x.loc === 'car_service'));
    if (!car) return Game.notify('❌ Подгоните свой автомобиль к боксу Автосервиса!');
    if (!car.tuning) car.tuning = {};

    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const box = mk('div', 'background:#0f172a;border:2px solid #ea580c;border-radius:14px;padding:15px;width:390px;max-height:84vh;overflow-y:auto;color:#fff;');
    const top = mk('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;');
    const cl = mk('button', 'background:#7f1d1d;color:#fff;border:none;padding:4px 10px;border-radius:6px;cursor:pointer;', '✕');
    cl.onclick = () => Game.closeModal();
    top.append(mk('span', 'font-size:14px;font-weight:800;color:#fb923c;', '🔧 СТО • ' + car.name), cl);
    box.appendChild(top);

    const dmg = Math.max(0, 100 - Math.round(car.hp || 100));
    const repPrice = dmg > 0 ? dmg * 80 : 0;
    const repBtn = mk('button', 'width:100%;background:' + (dmg > 0 ? '#16a34a' : '#334155') + ';color:#fff;border:none;padding:8px;border-radius:8px;font-weight:700;cursor:pointer;margin-bottom:10px;font-size:12px;', dmg > 0 ? `🔨 Ремонт кузова (${Math.round(car.hp)}% -> 100%) за ${repPrice} ₽` : '✅ Машина полностью исправна (100%)');
    repBtn.onclick = () => {
      if (dmg <= 0) return;
      if ((Game.money || 0) < repPrice) return Game.notify('❌ Недостаточно денег!');
      Game.money -= repPrice; car.hp = 100;
      if (typeof Game.updateHUD === 'function') Game.updateHUD();
      if (typeof Game.save === 'function') Game.save();
      Game.notify('✅ Автомобиль полностью отремонтирован!'); Game.openCarService();
    };
    box.appendChild(repBtn);

    box.appendChild(mk('div', 'font-size:12px;font-weight:700;color:#38bdf8;margin-bottom:4px;', '🎨 Перекраска кузова (3 000 ₽):'));
    const pal = mk('div', 'display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;');
    [['Чёрный','#0f172a'],['Белый','#f8fafc'],['Красный','#dc2626'],['Синий','#2563eb'],['Жёлтый','#eab308'],['Зелёный','#16a34a'],['Серебро','#94a3b8']].forEach(([n, col]) => {
      const cb = mk('button', `background:${col};color:${col==='#f8fafc'||col==='#eab308'?'#000':'#fff'};border:1px solid #64748b;padding:4px 8px;border-radius:6px;font-size:10px;font-weight:700;cursor:pointer;`, n);
      cb.onclick = () => {
        if ((Game.money || 0) < 3000) return Game.notify('❌ Нужно 3 000 ₽!');
        Game.money -= 3000; car.color = col;
        if (typeof Game.updateHUD === 'function') Game.updateHUD();
        if (typeof Game.save === 'function') Game.save();
        Game.notify('🎨 Машина перекрашена в ' + n + '!');
      };
      pal.appendChild(cb);
    });
    box.appendChild(pal);
    const ITEMS = [
      { k: 'beacon', name: '🚨 Синий маячок ФСБ (ВКЛ/ВЫКЛ)', price: 25000 },
      { k: 'horn', name: '📢 Полицейский гудок СГУ (Крякалка)', price: 15000 },
      { k: 'tint', name: '🕶️ Тонировка «Бункер» в круг', price: 6000 },
      { k: 'spoiler', name: '🏎️ Карбоновый спойлер', price: 8500 },
      { k: 'goldRims', name: '📀 Золотые спортивные диски', price: 12000 },
      { k: 'stage1', name: '⚡ Чип-тюнинг Stage 1 (+скорость, -расход)', price: 20000 }
    ];

    ITEMS.forEach(it => {
      const has = !!car.tuning[it.k];
      const row = mk('div', 'display:flex;justify-content:space-between;align-items:center;background:#1e293b;padding:7px 9px;border-radius:8px;margin-bottom:5px;font-size:11.5px;');
      const btn = mk('button', `background:${has ? '#334155' : '#0284c7'};color:#fff;border:none;padding:5px 9px;border-radius:6px;font-weight:700;cursor:pointer;font-size:11px;`, has ? 'Установлено' : it.price + ' ₽');
      btn.onclick = () => {
        if (has) return;
        if ((Game.money || 0) < it.price) return Game.notify('❌ Недостаточно денег!');
        Game.money -= it.price; car.tuning[it.k] = true;
        if (it.k === 'beacon') car.tuning.beaconOn = true;
        if (typeof Game.updateHUD === 'function') Game.updateHUD();
        if (typeof Game.save === 'function') Game.save();
        Game.notify('✅ Установлено: ' + it.name); Game.openCarService();
      };
      row.append(mk('span', '', it.name), btn); box.appendChild(row);
    });

    box.appendChild(mk('div', 'font-size:12px;font-weight:700;color:#c084fc;margin:8px 0 4px 0;', '🌈 Неоновая подсветка днища (9 000 ₽):'));
    const neonRow = mk('div', 'display:flex;gap:5px;margin-bottom:10px;flex-wrap:wrap;');
    [['Синий','#38bdf8'],['Фиолет','#a855f7'],['Красный','#ef4444'],['Зелёный','#22c55e'],['Жёлтый','#facc15']].forEach(([n, col]) => {
      const nb = mk('button', `background:#1e293b;color:${col};border:1px solid ${col};padding:4px 8px;border-radius:6px;font-size:10px;font-weight:700;cursor:pointer;`, n);
      nb.onclick = () => {
        if (!car.tuning.neon) {
          if ((Game.money || 0) < 9000) return Game.notify('❌ Нужно 9 000 ₽!');
          Game.money -= 9000; car.tuning.neon = true;
        }
        car.tuning.neonColor = col; car.tuning.neonOn = true;
        if (typeof Game.updateHUD === 'function') Game.updateHUD();
        if (typeof Game.save === 'function') Game.save();
        Game.notify('🌈 Неон (' + n + ') активирован!'); Game.openCarService();
      };
      neonRow.appendChild(nb);
    });
    box.appendChild(neonRow);

    box.appendChild(mk('div', 'font-size:12px;font-weight:700;color:#facc15;margin-bottom:4px;', '🪪 Кастомный номерной знак (10 000 ₽):'));
    const pInp = mk('input', 'width:58%;background:#1e293b;color:#fff;border:1px solid #475569;padding:6px;border-radius:6px;font-size:11px;margin-right:6px;');
    pInp.placeholder = 'Напр: ТОП-1, ВОР, ФСБ'; pInp.value = car.tuning.customPlate || '';
    const pCol = mk('select', 'background:#1e293b;color:#fff;border:1px solid #475569;padding:6px;border-radius:6px;font-size:11px;');
    [['Жёлтый','#facc15'],['Красный','#ef4444'],['Синий','#38bdf8'],['Зелёный','#4ade80'],['Чёрный','#94a3b8']].forEach(([n, v]) => {
      const o = document.createElement('option'); o.value = v; o.textContent = n; pCol.appendChild(o);
    });
    const pSave = mk('button', 'width:100%;background:#ca8a04;color:#0f172a;border:none;padding:7px;border-radius:7px;font-weight:800;cursor:pointer;font-size:11px;margin-top:6px;', 'Установить номер за 10 000 ₽');
    pSave.onclick = () => {
      const txt = pInp.value.trim().toUpperCase();
      if (!txt) return Game.notify('❌ Введите текст номера!');
      if ((Game.money || 0) < 10000) return Game.notify('❌ Нужно 10 000 ₽!');
      Game.money -= 10000; car.tuning.customPlate = txt; car.tuning.plateColor = pCol.value;
      if (typeof Game.updateHUD === 'function') Game.updateHUD();
      if (typeof Game.save === 'function') Game.save();
      Game.notify('🪪 Номер [' + txt + '] установлен!');
    };
    box.append(pInp, pCol, pSave); layer.appendChild(box);
  };

  setInterval(() => {
    const near = Game.location === 'car_service' && Game.x >= 80 && Game.x <= 460;
    const btn = document.getElementById('btn-mod-ctx_sto');
    if (near && !btn) Game.addButton({ id: 'ctx_sto', icon: '🔧', label: 'Автосервис (СТО)', color: 'green', onClick: () => Game.openCarService() });
    else if (!near && btn) Game.removeButton('ctx_sto');
  }, 200);
})();

