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

  const SALON_CARS = [
    { id: 'lada', name: 'Lada Granta', price: 45000, tank: 50, color: '#e2e8f0', desc: 'Бюджетный седан' },
    { id: 'mark2', name: 'Toyota Mark II (90)', price: 120000, tank: 70, color: '#f8fafc', desc: 'Классика Владивостока' },
    { id: 'prius', name: 'Toyota Prius 30', price: 185000, tank: 45, color: '#38bdf8', desc: 'Экономичный гибрид' },
    { id: 'cruiser', name: 'Toyota Land Cruiser 200', price: 480000, tank: 93, color: '#0f172a', desc: 'Мощный внедорожник' }
  ];

  const hasMed = () => Game.items.some(i => i.id === 'med' || i.id === 'medcard' || String(i.name || '').toLowerCase().includes('мед'));
  const hasVU = () => Game.items.some(i => i.id === 'vu' || String(i.name || '').toLowerCase().includes('водительск'));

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
    ctx.fillStyle = '#fff'; ctx.fillRect(cx + 46, cy - 55, 16, 11);
    ctx.fillStyle = '#dc2626'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('У', cx + 54, cy - 46);
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(cx + 24, cy, 10, 0, Math.PI * 2); ctx.arc(cx + 86, cy, 10, 0, Math.PI * 2); ctx.fill();
  };

  Game.customScenes['car_salon'] = function(ctx, w, h) {
    const gY = h * 0.68;
    ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, gY, w, h - gY);
    ctx.fillStyle = '#475569'; ctx.fillRect(0, gY, w, 22);
    const bx = 65, by = h * 0.18, bw = 390, bh = gY - by;
    ctx.fillStyle = '#0f172a'; rRect(bx, by, bw, bh, 6); ctx.fill();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.32)'; rRect(bx + 14, by + 48, bw - 28, bh - 56, 4); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#dc2626'; rRect(bx + 40, by + 10, bw - 80, 28, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ВЛАДИВОСТОК АВТО • САЛОН', bx + bw / 2, by + 29);
    ctx.fillStyle = '#ef4444'; rRect(bx + 135, gY - 34, 120, 22, 6); ctx.fill();
    rRect(bx + 160, gY - 48, 66, 16, 6); ctx.fill();
    ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.arc(bx + 162, gY - 12, 10, 0, Math.PI * 2); ctx.arc(bx + 228, gY - 12, 10, 0, Math.PI * 2); ctx.fill();
    const sx = w - 185, sy = gY - 72;
    ctx.fillStyle = '#334155'; ctx.fillRect(sx + 68, sy + 38, 6, 36);
    ctx.fillStyle = '#0369a1'; rRect(sx, sy, 142, 40, 5); ctx.fill();
    ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('ПАРКОВКА →', sx + 71, sy + 16);
    ctx.font = '9px sans-serif'; ctx.fillStyle = '#bae6fd'; ctx.fillText('40 минут пешком', sx + 71, sy + 30);
  };

  Game.openDrivingSchool = function() {
    if (hasVU()) {
      Game.openModal('<div style="background:#0f172a;border:2px solid #22c55e;border-radius:14px;padding:18px;width:320px;text-align:center;"><div style="font-size:16px;font-weight:800;color:#4ade80;">🎓 Автошкола ВОА</div><p style="font-size:12px;color:#cbd5e1;margin:10px 0;">У вас уже есть права категории B!</p><button onclick="Game.closeModal()" style="background:#334155;color:#fff;border:none;padding:8px 18px;border-radius:8px;cursor:pointer;">Закрыть</button></div>');
      return;
    }
    const medOk = hasMed();
    Game.openModal('<div style="background:#0f172a;border:2px solid #38bdf8;border-radius:14px;padding:18px;width:340px;color:#fff;"><div style="font-size:16px;font-weight:800;color:#38bdf8;margin-bottom:8px;">🎓 Автошкола (Категория B)</div><div style="font-size:12px;color:#cbd5e1;line-height:1.45;margin-bottom:12px;">• Паспорт РФ: <b style="color:#4ade80;">✅ Есть</b><br>• Медкарта: <b style="color:' + (medOk ? '#4ade80' : '#f87171') + ';">' + (medOk ? '✅ Есть' : '❌ Нет (оформите в Больнице)') + '</b><br>• Стоимость обучения: <b>15 000 ₽</b></div><div style="display:flex;gap:8px;"><button id="ds-go" style="flex:1;background:' + (medOk ? '#16a34a' : '#475569') + ';color:#fff;border:none;padding:9px;border-radius:8px;font-weight:700;cursor:pointer;">Оплатить 15 000 ₽</button><button onclick="Game.closeModal()" style="background:#334155;color:#fff;border:none;padding:9px 14px;border-radius:8px;cursor:pointer;">Выйти</button></div></div>');
    document.getElementById('ds-go').onclick = function() {
      if (!medOk) return Game.notify('❌ Сначала получите Медкарту в Больнице!');
      Game.requestPayment('Автошкола ВОА (Категория B)', 15000, () => Game.startTheoryExam());
      Game.closeModal(); Game.setPhoneScreen('sms', 'all');
    };
  };

  Game.startTheoryExam = function() {
    let idx = 0;
    const qs = [
      { q: 'Билет 1/2: На какой сигнал светофора разрешено движение?', a: ['Только на зелёный', 'На жёлтый', 'На красный'], ok: 0 },
      { q: 'Билет 2/2: Какая максимальная скорость в населённом пункте РФ?', a: ['80 км/ч', '60 км/ч', '110 км/ч'], ok: 1 }
    ];
    function showQ() {
      const item = qs[idx];
      const btns = item.a.map((t, i) => '<button class="pdd-b" data-i="' + i + '" style="width:100%;text-align:left;background:#1e293b;color:#fff;border:1px solid #38bdf8;padding:9px;border-radius:8px;margin-top:6px;cursor:pointer;font-size:12px;">' + t + '</button>').join('');
      Game.openModal('<div style="background:#0f172a;border:2px solid #38bdf8;border-radius:14px;padding:18px;width:340px;color:#fff;"><div style="font-size:14px;font-weight:800;color:#38bdf8;">📘 Теория ПДД</div><p style="font-size:12px;margin:10px 0;">' + item.q + '</p>' + btns + '</div>');
      document.querySelectorAll('.pdd-b').forEach(b => {
        b.onclick = function() {
          if (Number(this.dataset.i) !== item.ok) { Game.closeModal(); return Game.notify('❌ Теория ПДД не сдана! Попробуйте снова.'); }
          idx++;
          if (idx < qs.length) showQ();
          else { Game.notify('✅ Теория сдана! Переходим на Автодром...'); Game.startAutodromeMiniGame(); }
        };
      });
    }
    showQ();
  };

  // Мини-игра Автодром: веди машинку курсором/пальцем до парковки, не задевая конусы и бортики
  Game.startAutodromeMiniGame = function() {
    Game.openModal('<div style="background:#0f172a;border:2px solid #eab308;border-radius:14px;padding:12px;width:390px;color:#fff;text-align:center;"><div style="font-size:14px;font-weight:800;color:#facc15;">🚗 Практика: Автодром (Змейка + Парковка)</div><div style="font-size:11px;color:#cbd5e1;margin:4px 0 8px;">Зажмите и ведите учебную машинку курсором (или пальцем) по дороге в зелёный гараж, не задевая конусы и траву!</div><canvas id="ad-canvas" width="360" height="260" style="background:#15803d;border-radius:10px;border:1px solid #475569;touch-action:none;cursor:grab;display:block;margin:0 auto;"></canvas><button onclick="Game.closeModal()" style="margin-top:8px;background:#334155;color:#fff;border:none;padding:6px 14px;border-radius:7px;font-size:11px;cursor:pointer;">Прервать</button></div>');
    const c = document.getElementById('ad-canvas'), cx = c.getContext('2d');
    const cones = [{ x: 115, y: 120 }, { x: 185, y: 155 }, { x: 255, y: 115 }];
    let car = { x: 38, y: 130, ang: 0, drag: false }, alive = true;

    function isOnRoad(x, y) {
      if (x >= 15 && x <= 345 && y >= 95 && y <= 175) return true;
      if (x >= 285 && x <= 345 && y >= 25 && y <= 175) return true;
      return false;
    }

    function draw() {
      if (!alive || !document.getElementById('ad-canvas')) return;
      cx.fillStyle = '#15803d'; cx.fillRect(0, 0, 360, 260);
      cx.fillStyle = '#334155';
      cx.fillRect(15, 95, 330, 80);
      cx.fillRect(285, 25, 60, 150);
      cx.strokeStyle = '#f8fafc'; cx.lineWidth = 2; cx.strokeRect(15, 95, 330, 80);
      cx.fillStyle = 'rgba(34,197,94,0.35)'; cx.fillRect(290, 28, 50, 44);
      cx.strokeStyle = '#4ade80'; cx.strokeRect(290, 28, 50, 44);
      cx.fillStyle = '#fff'; cx.font = 'bold 9px sans-serif'; cx.textAlign = 'center'; cx.fillText('ФИНИШ', 315, 53);

      cones.forEach(k => {
        cx.fillStyle = '#f97316'; cx.beginPath(); cx.arc(k.x, k.y, 7, 0, Math.PI * 2); cx.fill();
        cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(k.x, k.y, 3, 0, Math.PI * 2); cx.fill();
      });

      cx.save(); cx.translate(car.x, car.y); cx.rotate(car.ang);
      cx.fillStyle = '#facc15'; cx.fillRect(-13, -8, 26, 16);
      cx.fillStyle = '#0f172a'; cx.fillRect(3, -6, 6, 12);
      cx.fillStyle = '#fff'; cx.fillRect(-4, -4, 7, 8);
      cx.restore();
      requestAnimationFrame(draw);
    }

