(function() {
  if (Array.isArray(Game.taxiRoutes)) {
    [
      { id: 'driving_school', name: 'Автошкола ВОА', price: 340, x: 240 },
      { id: 'car_salon', name: 'Автосалон', price: 420, x: 220 },
      { id: 'parking', name: 'Городская Парковка', price: 390, x: 260 },
      { id: 'gas_station', name: 'АЗС ННК', price: 360, x: 240 },
      { id: 'car_service', name: 'Автосервис', price: 400, x: 250 }
    ].forEach(r => { if (!Game.taxiRoutes.some(x => x.id === r.id)) Game.taxiRoutes.push(r); });
  }

  const hasMed = () => Array.isArray(Game.items) && Game.items.some(i => i.id === 'med' || i.id === 'medcard' || String(i.name || '').toLowerCase().includes('мед'));
  const hasVU = () => Array.isArray(Game.items) && Game.items.some(i => i.id === 'vu' || String(i.name || '').toLowerCase().includes('водительск'));
  const mk = (t, c, txt) => { const d = document.createElement(t); if (c) d.style.cssText = c; if (txt !== undefined) d.textContent = txt; return d; };

  Game.customScenes['driving_school'] = function(ctx, w, h) {
    const gY = h * 0.68;
    ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gY, w, h - gY);
    ctx.fillStyle = '#64748b'; ctx.fillRect(0, gY, w, 20);
    const bx = 90, by = h * 0.22, bw = 340, bh = gY - by;
    ctx.fillStyle = '#e2e8f0'; rRect(bx, by, bw, bh, 5); ctx.fill();
    ctx.fillStyle = '#1e3a8a'; ctx.fillRect(bx - 6, by - 10, bw + 12, 12);
    ctx.fillStyle = '#1d4ed8'; rRect(bx + 35, by + 16, bw - 70, 28, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('АВТОШКОЛА • КАТЕГОРИЯ B', bx + bw / 2, by + 35);
    for (let c = 0; c < 4; c++) { ctx.fillStyle = '#bae6fd'; rRect(bx + 26 + c * 78, by + 62, 52, 36, 3); ctx.fill(); }
    ctx.fillStyle = '#0f172a'; rRect(bx + 142, gY - 62, 56, 62, 3); ctx.fill();
    const cx = w - 230, cy = gY - 8;
    ctx.fillStyle = '#facc15'; rRect(cx, cy - 28, 110, 24, 6); ctx.fill();
    rRect(cx + 22, cy - 44, 62, 18, 5); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(cx + 24, cy, 10, 0, Math.PI * 2); ctx.arc(cx + 86, cy, 10, 0, Math.PI * 2); ctx.fill();
  };

  Game.openDrivingSchool = function() {
    const layer = document.getElementById('modal-layer');
    layer.innerHTML = '';
    const box = mk('div', 'background:#0f172a;border:2px solid #38bdf8;border-radius:14px;padding:18px;width:340px;color:#fff;');
    if (hasVU()) {
      const okB = mk('button', 'background:#334155;color:#fff;border:none;padding:8px 16px;border-radius:8px;cursor:pointer;', 'Закрыть');
      okB.onclick = () => Game.closeModal();
      box.append(mk('div', 'font-size:16px;font-weight:800;color:#4ade80;', '🎓 Автошкола ВОА'), mk('div', 'font-size:12px;margin:10px 0;', 'Права категории B уже получены!'), okB);
      layer.appendChild(box);
      return;
    }
    if (Game.drivingPaid) {
      const exGo = mk('button', 'background:#16a34a;color:#fff;border:none;padding:9px 14px;border-radius:8px;font-weight:700;cursor:pointer;margin-right:8px;', 'Начать экзамен');
      exGo.onclick = () => Game.startTheoryExam();
      const exClose = mk('button', 'background:#334155;color:#fff;border:none;padding:9px 14px;border-radius:8px;cursor:pointer;', 'Выйти');
      exClose.onclick = () => Game.closeModal();
      box.append(mk('div', 'font-size:16px;font-weight:800;color:#4ade80;margin-bottom:8px;', '🎓 Обучение оплачено!'), mk('div', 'font-size:12px;margin-bottom:12px;', 'Вы допущены к сдаче теории ПДД и автодрома.'), exGo, exClose);
      layer.appendChild(box);
      return;
    }
    const medOk = hasMed();
    box.append(
      mk('div', 'font-size:16px;font-weight:800;color:#38bdf8;margin-bottom:8px;', '🎓 Автошкола (Кат. B)'),
      mk('div', 'font-size:12px;margin-bottom:4px;', 'Паспорт: ✅ Есть | Медкарта: ' + (medOk ? '✅ Есть' : '❌ Нет')),
      mk('div', 'font-size:12px;font-weight:700;margin-bottom:12px;', 'Стоимость: 15 000 ₽')
    );
    const pay = mk('button', 'background:' + (medOk ? '#16a34a' : '#475569') + ';color:#fff;border:none;padding:9px 14px;border-radius:8px;font-weight:700;cursor:pointer;margin-right:8px;', 'Оплатить 15 000 ₽');
    pay.onclick = () => {
      if (!medOk) return Game.notify('❌ Сначала получите Медкарту в Больнице!');
      if (typeof Game.requestPayment === 'function') {
        Game.requestPayment('Автошкола ВОА', 15000, () => {
          Game.drivingPaid = true;
          setTimeout(() => Game.startTheoryExam(), 150);
        });
        Game.closeModal();
        Game.setPhoneScreen('sms', 'all');
        Game.notify('📩 Подтвердите оплату в СМС от ДВБанка!');
      } else {
        if (Game.money < 15000) return Game.notify('❌ Недостаточно денег!');
        Game.money -= 15000;
        Game.drivingPaid = true;
        Game.startTheoryExam();
      }
    };
    const exB = mk('button', 'background:#334155;color:#fff;border:none;padding:9px 14px;border-radius:8px;cursor:pointer;', 'Выйти');
    exB.onclick = () => Game.closeModal();
    box.append(pay, exB);
    layer.appendChild(box);
  };

  Game.startTheoryExam = function() {
    let i = 0;
    const qs = [
      { q: 'Билет 1/2: На какой сигнал светофора разрешено движение?', a: ['Только на зелёный', 'На жёлтый', 'На красный'], ok: 0 },
      { q: 'Билет 2/2: Максимальная скорость в городе РФ?', a: ['80 км/ч', '60 км/ч', '110 км/ч'], ok: 1 }
    ];
    function show() {
      const layer = document.getElementById('modal-layer');
      layer.innerHTML = '';
      const box = mk('div', 'background:#0f172a;border:2px solid #38bdf8;border-radius:14px;padding:18px;width:340px;color:#fff;');
      box.append(mk('div', 'font-size:14px;font-weight:800;color:#38bdf8;', '📘 Теория ПДД'), mk('div', 'font-size:12px;margin:10px 0;', qs[i].q));
      qs[i].a.forEach((txt, idx) => {
        const b = mk('button', 'width:100%;text-align:left;background:#1e293b;color:#fff;border:1px solid #38bdf8;padding:9px;border-radius:8px;margin-top:6px;cursor:pointer;font-size:12px;', txt);
        b.onclick = () => {
          if (idx !== qs[i].ok) { Game.closeModal(); return Game.notify('❌ Теория не сдана! Нажмите «Автошкола» для пересдачи.'); }
          i++;
          if (i < qs.length) show();
          else { Game.notify('✅ Теория сдана! Практика на автодроме...'); setTimeout(() => Game.startAutodromeMiniGame(), 150); }
        };
        box.appendChild(b);
      });
      layer.appendChild(box);
    }
    show();
  };

  Game.startAutodromeMiniGame = function() {
    const layer = document.getElementById('modal-layer');
    layer.innerHTML = '';
    const box = mk('div', 'background:#0f172a;border:2px solid #eab308;border-radius:14px;padding:12px;width:390px;color:#fff;text-align:center;');
    const c = document.createElement('canvas'); c.width = 360; c.height = 260;
    c.style.cssText = 'background:#15803d;border-radius:10px;border:1px solid #475569;touch-action:none;cursor:grab;display:block;margin:8px auto;';
    box.append(mk('div', 'font-size:14px;font-weight:800;color:#facc15;', '🚗 Автодром: веди машинку в ФИНИШ'), mk('div', 'font-size:11px;color:#cbd5e1;', 'Зажми машинку и объедь конусы, не съезжая на траву'), c);
    layer.appendChild(box);
    const cx = c.getContext('2d'), cones = [{ x: 115, y: 120 }, { x: 185, y: 155 }, { x: 255, y: 115 }];
    let car = { x: 38, y: 130, ang: 0, drag: false }, alive = true;
    function draw() {
      if (!alive || !c.isConnected) return;
      cx.fillStyle = '#15803d'; cx.fillRect(0, 0, 360, 260);
      cx.fillStyle = '#334155'; cx.fillRect(15, 95, 330, 80); cx.fillRect(285, 25, 60, 150);
      cx.fillStyle = 'rgba(34,197,94,0.4)'; cx.fillRect(290, 28, 50, 44);
      cx.fillStyle = '#fff'; cx.font = 'bold 9px sans-serif'; cx.textAlign = 'center'; cx.fillText('ФИНИШ', 315, 53);
      cones.forEach(k => { cx.fillStyle = '#f97316'; cx.beginPath(); cx.arc(k.x, k.y, 7, 0, Math.PI * 2); cx.fill(); });
      cx.save(); cx.translate(car.x, car.y); cx.rotate(car.ang);
      cx.fillStyle = '#facc15'; cx.fillRect(-13, -8, 26, 16); cx.fillStyle = '#0f172a'; cx.fillRect(3, -6, 6, 12); cx.restore();
      requestAnimationFrame(draw);
    }
    c.onpointerdown = e => { const r = c.getBoundingClientRect(); if (Math.hypot((e.clientX - r.left) * (360 / r.width) - car.x, (e.clientY - r.top) * (260 / r.height) - car.y) < 35) car.drag = true; };
    window.addEventListener('pointerup', () => { car.drag = false; });
    window.addEventListener('pointermove', e => {
      if (!alive || !car.drag) return;
      const r = c.getBoundingClientRect(), nx = (e.clientX - r.left) * (360 / r.width), ny = (e.clientY - r.top) * (260 / r.height);
      car.ang = Math.atan2(ny - car.y, nx - car.x); car.x = nx; car.y = ny;
      const onRoad = (car.x >= 15 && car.x <= 345 && car.y >= 95 && car.y <= 175) || (car.x >= 285 && car.x <= 345 && car.y >= 25 && car.y <= 175);
      if (!onRoad || cones.some(k => Math.hypot(car.x - k.x, car.y - k.y) < 16)) { alive = false; Game.closeModal(); return Game.notify('❌ Авария на автодроме! Нажмите «Автошкола» для пересдачи.'); }
      if (car.x >= 292 && car.x <= 338 && car.y >= 30 && car.y <= 70) {
        alive = false; Game.items.push({ id: 'vu', name: 'В/У Категория B', icon: '🪪', type: 'doc' });
        Game.hour = (Game.hour + 2) % 24; Game.updateHUD(); Game.closeModal(); Game.notify('🎉 Права категории B получены!');
      }
    });
    draw();
  };

  setInterval(() => {
    const near = Game.location === 'driving_school' && Game.x >= 50 && Game.x <= 460;
    const exists = document.getElementById('btn-mod-ctx_ds');
    if (near && !exists) {
      Game.addButton({ id: 'ctx_ds', icon: '🎓', label: 'Автошкола', color: 'green', onClick: () => Game.openDrivingSchool() });
    } else if (!near && exists) {
      Game.removeButton('ctx_ds');
    }
  }, 200);
})();
