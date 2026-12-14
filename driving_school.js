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
  const hasVU = () => Array.isArray(Game.items) && Game.items.some(i => i.id === 'vu' || String(i.name || '').toLowerCase().includes('водительск') || String(i.name || '').toLowerCase().includes('в/у'));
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
    const box = mk('div', 'background:#0f172a;border:2px solid #38bdf8;border-radius:14px;padding:18px;width:350px;color:#fff;');
    if (hasVU()) {
      const okB = mk('button', 'background:#334155;color:#fff;border:none;padding:8px 16px;border-radius:8px;cursor:pointer;', 'Закрыть');
      okB.onclick = () => Game.closeModal();
      box.append(mk('div', 'font-size:16px;font-weight:800;color:#4ade80;', '🎓 Автошкола ВОА'), mk('div', 'font-size:12px;margin:10px 0;', 'Права категории B уже получены!'), okB);
      layer.appendChild(box); return;
    }
    if (Game.drivingPaid) {
      const exGo = mk('button', 'background:#16a34a;color:#fff;border:none;padding:9px 14px;border-radius:8px;font-weight:700;cursor:pointer;margin-right:8px;', Game.theoryPassed ? 'На автодром (10 заданий)' : 'Начать экзамен (25 вопр.)');
      exGo.onclick = () => Game.theoryPassed ? Game.startAutodromeMiniGame() : Game.startTheoryExam();
      const exClose = mk('button', 'background:#334155;color:#fff;border:none;padding:9px 14px;border-radius:8px;cursor:pointer;', 'Выйти');
      exClose.onclick = () => Game.closeModal();
      box.append(mk('div', 'font-size:16px;font-weight:800;color:#4ade80;margin-bottom:8px;', '🎓 Обучение оплачено!'), mk('div', 'font-size:12px;margin-bottom:12px;', '25 сложных вопросов ПДД и 10 этапов автодрома.'), exGo, exClose);
      layer.appendChild(box); return;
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
          setTimeout(() => {
            if (typeof Game.closePhone === 'function') Game.closePhone();
            else if (typeof Game.setPhoneScreen === 'function') Game.setPhoneScreen(null);
            const ph = document.getElementById('phone-overlay') || document.getElementById('smartphone') || document.getElementById('phone-modal');
            if (ph) ph.style.display = 'none';
            Game.startTheoryExam();
          }, 300);
        });
        Game.closeModal();
        Game.setPhoneScreen('sms', 'all');
        Game.notify('📩 Подтвердите оплату в СМС от ДВБанка!');
      } else {
        if (Game.money < 15000) return Game.notify('❌ Недостаточно денег!');
        Game.money -= 15000; Game.drivingPaid = true; Game.startTheoryExam();
      }
    };
    const exB = mk('button', 'background:#334155;color:#fff;border:none;padding:9px 14px;border-radius:8px;cursor:pointer;', 'Выйти');
    exB.onclick = () => Game.closeModal();
    box.append(pay, exB); layer.appendChild(box);
  };
  const PDD_QS = [
    { q: 'Разрешен ли разворот под знак Поворот налево запрещен?', pic: 'no_left', a: ['Запрещен и поворот, и разворот', 'Разрешен (запрещен только поворот налево)', 'Только ночью'], ok: 1 },
    { q: 'Перекресток равнозначных дорог. Справа трамвай, слева грузовик. Действия?', pic: 'cross', a: ['Проеду первым', 'Уступлю только трамваю', 'Уступлю всем'], ok: 1 },
    { q: 'Регулировщик стоит правым боком с вытянутой вперед правой рукой. Куда ехать?', pic: 'warn', a: ['Движение запрещено', 'Только направо', 'Прямо и направо'], ok: 0 },
    { q: 'Максимальный люфт рулевого управления легкового авто?', pic: 'warn', a: ['Не более 5 градусов', 'Не более 10 градусов', 'Не более 20 градусов'], ok: 1 },
    { q: 'Знак Движение запрещено (белый круг). Кому разрешен проезд?', pic: 'no_move', a: ['Только автобусам', 'Жителям/работникам зоны и инвалидам I-II гр.', 'Никому'], ok: 1 },
    { q: 'Минимальное расстояние от края пересекаемой проезжей части для остановки?', pic: 'cross', a: ['3 метра', '5 метров', '15 метров'], ok: 1 },
    { q: 'Въезд на кольцо без знаков приоритета. Кто кому уступает?', pic: 'ring', a: ['Въезжающий уступает тем, кто на круге', 'Едущий по кругу уступает', 'По помехе слева'], ok: 0 },
    { q: 'Разрешен ли обгон на регулируемом перекрестке?', pic: 'light_g', a: ['Да, на зеленый', 'Запрещен всегда', 'Если скорость < 40 км/ч'], ok: 1 },
    { q: 'Мигающий желтый сигнал светофора означает:', pic: 'light_y', a: ['Перекресток нерегулируемый', 'Скоро красный, стоп', 'Движение запрещено'], ok: 0 },
    { q: 'За сколько метров до Ж/Д переезда вне города ставится знак с 3 красными полосами?', pic: 'warn', a: ['50-100 м', '150-300 м', '500 м'], ok: 1 },
    { q: 'Перевозка детей до 7 лет на переднем сиденье разрешена:', pic: 'warn', a: ['Только в детском кресле по весу и росту', 'На руках у взрослого', 'С адаптером ремня'], ok: 0 },
    { q: 'При повороте налево на зеленый свет вы обязаны уступить:', pic: 'cross', a: ['Только встречным прямо', 'Встречным прямо и направо, а также пешеходам', 'Никому'], ok: 1 },
    { q: 'Сплошная желтая линия у края проезжей части запрещает:', pic: 'warn', a: ['Только стоянку', 'И остановку, и стоянку', 'Обгон'], ok: 1 },
    { q: 'Разрешена ли буксировка на гибкой сцепке в гололедицу?', pic: 'warn', a: ['Да, до 30 км/ч', 'Запрещена', 'С аварийкой'], ok: 1 },
    { q: 'Минимальная глубина протектора летних шин легкового авто?', pic: 'warn', a: ['0.8 мм', '1.6 мм', '4.0 мм'], ok: 1 },
    { q: 'Вы на главной дороге (поворачивает налево), едете прямо. Кому уступаете?', pic: 'cross', a: ['Никому, вы на главной', 'Всем справа', 'Встречным'], ok: 0 },
    { q: 'Разрешена ли стоянка ближе 50 метров от Ж/Д переездов?', pic: 'warn', a: ['Запрещена', 'Разрешена днем', 'На обочине'], ok: 0 },
    { q: 'Когда включать поворотник при перестроении?', pic: 'warn', a: ['В момент маневра', 'Заблаговременно до начала маневра', 'Если есть машины'], ok: 1 },
    { q: 'Артериальное кровотечение из предплечья. Куда накладывается жгут?', pic: 'warn', a: ['Ниже раны', 'Выше раны (с запиской времени)', 'На рану'], ok: 1 },
    { q: 'За сколько метров до встречного авто ночью переключать дальний свет на ближний?', pic: 'warn', a: ['Не менее 150 м', 'Не менее 50 м', 'Когда мигнут'], ok: 0 },
    { q: 'Где остановиться на красный свет, если есть табличка СТОП?', pic: 'light_r', a: ['Перед табличкой СТОП или стоп-линией', 'У края дороги', 'За 10 м'], ok: 0 },
    { q: 'Можно ли выехать на реверсивную полосу, если светофор выключен?', pic: 'warn', a: ['Да, если пусто', 'Запрещено', 'Для обгона'], ok: 1 },
    { q: 'Вынужденная остановка на автомагистрали. Где ставить аварийный знак?', pic: 'warn', a: ['Не менее 15 м', 'Не менее 30 м', 'Не менее 50 м'], ok: 1 },
    { q: 'Штраф за передачу руля лицу без прав?', pic: 'warn', a: ['5 000 руб.', '30 000 руб.', '1 500 руб.'], ok: 1 },
    { q: 'Знак Конец главной дороги перед перекрестком без других знаков. Как ехать?', pic: 'cross', a: ['По помехе справа', 'Первым', 'Уступить слева'], ok: 0 },
    { q: 'Разрешен ли задний ход на пешеходном переходе?', pic: 'warn', a: ['Запрещен', 'Если нет людей', 'Для парковки'], ok: 0 },
    { q: 'Максимальная скорость в жилой зоне и во дворах?', pic: 'z20', a: ['20 км/ч', '40 км/ч', '60 км/ч'], ok: 0 },
    { q: 'Уступать ли автобусу, отъезжающему от остановки в городе?', pic: 'warn', a: ['Да, обязаны', 'Нет', 'Только в час пик'], ok: 0 },
    { q: 'Можно ли днем использовать противотуманки вместо ближнего света?', pic: 'warn', a: ['Да, разрешено', 'Только в туман', 'Вне города'], ok: 0 },
    { q: 'Патруль ДПС с сине-красным маячком и сиреной. Ваши действия?', pic: 'warn', a: ['Уступить дорогу (остановиться справа)', 'Ускориться', 'Включить аварийку'], ok: 0 }
  ];

  Game.startTheoryExam = function() {
    const pool = [...PDD_QS].sort(() => Math.random() - 0.5);
    let qs = pool.slice(0, 25), extra = pool.slice(25), i = 0, errs = 0;
    function show() {
      const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
      const box = mk('div', 'background:#0f172a;border:2px solid #38bdf8;border-radius:14px;padding:16px;width:360px;color:#fff;');
      const head = mk('div', 'display:flex;justify-content:space-between;font-size:13px;font-weight:800;color:#38bdf8;');
      head.append(mk('span', '', '📘 ПДД: ' + (i + 1) + '/' + qs.length), mk('span', 'color:#f87171;', 'Ошибки: ' + errs + '/2'));
      const pic = document.createElement('canvas'); pic.width = 324; pic.height = 68;
      pic.style.cssText = 'display:block;margin:6px 0;border-radius:8px;border:1px solid #334155;background:#1e293b;';
      const pc = pic.getContext('2d'); pc.save(); pc.translate(162, 34);
      if (qs[i].pic === 'light_g' || qs[i].pic === 'light_y' || qs[i].pic === 'light_r') {
        pc.fillStyle = '#0f172a'; pc.fillRect(-10, -28, 20, 56);
        pc.fillStyle = qs[i].pic === 'light_r' ? '#ef4444' : '#334155'; pc.beginPath(); pc.arc(0, -16, 5, 0, 7); pc.fill();
        pc.fillStyle = qs[i].pic === 'light_y' ? '#facc15' : '#334155'; pc.beginPath(); pc.arc(0, 0, 5, 0, 7); pc.fill();
        pc.fillStyle = qs[i].pic === 'light_g' ? '#22c55e' : '#334155'; pc.beginPath(); pc.arc(0, 16, 5, 0, 7); pc.fill();
      } else if (qs[i].pic === 'cross') {
        pc.fillStyle = '#334155'; pc.fillRect(-60, -12, 120, 24); pc.fillRect(-12, -30, 24, 60);
        pc.fillStyle = '#38bdf8'; pc.fillRect(2, 14, 8, 14);
      } else {
        pc.beginPath(); pc.arc(0, 0, 22, 0, 7); pc.fillStyle = '#fff'; pc.fill(); pc.lineWidth = 4; pc.strokeStyle = '#ef4444'; pc.stroke();
        pc.fillStyle = '#0f172a'; pc.font = 'bold 13px sans-serif'; pc.textAlign = 'center'; pc.fillText(qs[i].pic === 'z20' ? '20' : '!', 0, 5);
      }
      pc.restore();
      box.append(head, pic, mk('div', 'font-size:12px;margin:6px 0;', (i + 1) + '. ' + qs[i].q));
      qs[i].a.forEach((txt, idx) => {
        const b = mk('button', 'width:100%;text-align:left;background:#1e293b;color:#fff;border:1px solid #38bdf8;padding:8px;border-radius:8px;margin-top:6px;cursor:pointer;font-size:12px;', txt);
        b.onclick = () => {
          if (idx !== qs[i].ok) {
            errs++;
            if (errs > 2) { Game.closeModal(); return Game.notify('❌ Теория не сдана (3 ошибки)!'); }
            const pen = extra.splice(0, 5);
            if (pen.length) { qs.push(...pen); Game.notify('⚠️ Ошибка! +' + pen.length + ' штрафных вопросов!'); }
          }
          i++;
          if (i < qs.length) show();
          else { Game.theoryPassed = true; Game.notify('✅ Теория сдана! Автодром (10 заданий)...'); setTimeout(() => Game.startAutodromeMiniGame(), 150); }
        };
        box.appendChild(b);
      });
      layer.appendChild(box);
    }
    show();
  };
  Game.startAutodromeMiniGame = function() {
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const box = mk('div', 'background:#0f172a;border:2px solid #eab308;border-radius:14px;padding:12px;width:390px;color:#fff;text-align:center;');
    const titleEl = mk('div', 'font-size:14px;font-weight:800;color:#facc15;', '🚗 Автодром • 1/10: Змейка');
    const descEl = mk('div', 'font-size:11px;color:#cbd5e1;margin:3px 0;', 'Зажми машинку и веди в ФИНИШ');
    const c = document.createElement('canvas'); c.width = 360; c.height = 260;
    c.style.cssText = 'background:#15803d;border-radius:10px;border:1px solid #475569;touch-action:none;cursor:grab;display:block;margin:6px auto;';
    const bar = mk('div', 'display:flex;justify-content:center;gap:8px;margin-top:6px;');
    const blinkBtn = mk('button', 'background:#1e293b;color:#facc15;border:1px solid #facc15;padding:4px 10px;border-radius:6px;font-size:11px;cursor:pointer;', '💡 Поворотник (Q): ВЫКЛ');
    const exitBtn = mk('button', 'background:#334155;color:#fff;border:none;padding:4px 10px;border-radius:6px;font-size:11px;cursor:pointer;', 'Выйти');
    bar.append(blinkBtn, exitBtn); box.append(titleEl, descEl, c, bar); layer.appendChild(box);
    const cx = c.getContext('2d');
    const TASKS = [
      { t: '1/10: Змейка', d: 'Объедь конусы, не съезжая на траву!' },
      { t: '2/10: Эстакада (Горка)', d: 'Остановись (отпусти) на желтой зоне 2 сек, затем в ФИНИШ!' },
      { t: '3/10: Светофор', d: 'Стой перед красной стоп-линией! Езжай на ЗЕЛЕНЫЙ!' },
      { t: '4/10: Перекресток', d: 'Пропусти синюю машину справа (помеха справа)!' },
      { t: '5/10: Перестроение в потоке', d: 'Включи левый поворотник (Q) и перестройся вверх в окно!' },
      { t: '6/10: Круговое движение', d: 'Уступи розовому авто на кольце и езжай в ФИНИШ!' },
      { t: '7/10: Пешеходный переход', d: 'Остановись перед зеброй, пока идет пешеход!' },
      { t: '8/10: Ж/Д переезд', d: 'Стой перед закрытым шлагбаумом и поездом!' },
      { t: '9/10: Заезд в гараж', d: 'Заведи машинку в синий бокс сверху и отпусти!' },
      { t: '10/10: Параллельная парковка', d: 'Поставь авто ровно в зеленый карман между машинами!' }
    ];
    let st = 0, alive = true, timer = 0, sd = {}, car = { x: 38, y: 130, ang: 0, drag: false, blink: false };
    const toggleBlink = () => { car.blink = !car.blink; blinkBtn.textContent = '💡 Поворотник (Q): ' + (car.blink ? 'ВКЛ' : 'ВЫКЛ'); };
    blinkBtn.onclick = toggleBlink; exitBtn.onclick = () => { alive = false; Game.closeModal(); };
    const onKey = e => { if (e.code === 'KeyQ') toggleBlink(); }; window.addEventListener('keydown', onKey);
    const fail = m => { alive = false; window.removeEventListener('keydown', onKey); Game.closeModal(); Game.notify('❌ Этап ' + (st + 1) + '/10: ' + m); };
    const inBox = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
    function initSt(idx) {
      st = idx; timer = 0; car = { x: 38, y: 185, ang: 0, drag: false, blink: false };
      blinkBtn.textContent = '💡 Поворотник (Q): ВЫКЛ'; titleEl.textContent = '🚗 Автодром • ' + TASKS[st].t; descEl.textContent = TASKS[st].d;
      if (st === 0) { car.y = 130; sd = { cones: [{ x: 115, y: 120 }, { x: 185, y: 155 }, { x: 255, y: 115 }] }; }
      if (st === 1) sd = { z: { x: 145, y: 145, w: 55, h: 75 }, h: 0, ok: false, f: { x: 300, y: 150, w: 45, h: 65 } };
      if (st === 2) sd = { g: false, sx: 165, f: { x: 300, y: 150, w: 45, h: 65 } };
      if (st === 3) sd = { b: { x: 195, y: 255, vy: -1.6 }, f: { x: 300, y: 150, w: 45, h: 65 } };
      if (st === 4) { car.y = 195; sd = { cs: [{ x: 40, y: 120 }, { x: 165, y: 120 }, { x: 290, y: 120 }], f: { x: 295, y: 98, w: 50, h: 44 } }; }
      if (st === 5) sd = { a: 0, f: { x: 300, y: 150, w: 45, h: 65 } };
      if (st === 6) sd = { py: 90, d: 1, ok: false, f: { x: 300, y: 150, w: 45, h: 65 } };
      if (st === 7) sd = { ty: -90, f: { x: 300, y: 150, w: 45, h: 65 } };
      if (st === 8) { car.y = 205; sd = { b: { x: 175, y: 30, w: 48, h: 72 }, h: 0 }; }
      if (st === 9) { car.y = 135; sd = { p1: { x: 105, y: 192, w: 58, h: 30 }, p2: { x: 260, y: 192, w: 58, h: 30 }, sl: { x: 172, y: 188, w: 78, h: 38 }, h: 0 }; }
    }
    function nextSt() {
      if (st + 1 < TASKS.length) { Game.notify('✅ Этап ' + (st + 1) + '/10 пройден!'); initSt(st + 1); }
      else { alive = false; window.removeEventListener('keydown', onKey); Game.items.push({ id: 'vu', name: 'В/У Категория B', icon: '🪪', type: 'doc' }); Game.hour = (Game.hour + 2) % 24; Game.updateHUD(); Game.closeModal(); Game.notify('🎉 Права категории B получены!'); }
    }
    initSt(0);
    function draw() {
      if (!alive || !c.isConnected) { window.removeEventListener('keydown', onKey); return; }
      timer++;
      const drawF = f => { cx.fillStyle = 'rgba(34,197,94,0.4)'; cx.fillRect(f.x, f.y, f.w, f.h); cx.fillStyle = '#fff'; cx.font = 'bold 9px sans-serif'; cx.textAlign = 'center'; cx.fillText('ФИНИШ', f.x + f.w / 2, f.y + f.h / 2 + 3); };
      if (st === 0) {
        cx.fillStyle = '#15803d'; cx.fillRect(0, 0, 360, 260); cx.fillStyle = '#334155'; cx.fillRect(15, 95, 330, 80); cx.fillRect(285, 25, 60, 150); drawF({ x: 290, y: 28, w: 50, h: 44 });
        sd.cones.forEach(k => { cx.fillStyle = '#f97316'; cx.beginPath(); cx.arc(k.x, k.y, 7, 0, 7); cx.fill(); });
      } else {
        cx.fillStyle = '#334155'; cx.fillRect(0, 0, 360, 260);
        if (st === 1) { cx.fillStyle = 'rgba(250,204,21,0.3)'; cx.fillRect(sd.z.x, sd.z.y, sd.z.w, sd.z.h); drawF(sd.f); if (inBox(car, sd.z) && !car.drag) { sd.h++; if (sd.h > 60) sd.ok = true; } }
        if (st === 2) { if (timer > 180) sd.g = true; cx.strokeStyle = '#ef4444'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(sd.sx, 130); cx.lineTo(sd.sx, 245); cx.stroke(); cx.fillStyle = sd.g ? '#22c55e' : '#ef4444'; cx.beginPath(); cx.arc(165, 100, 8, 0, 7); cx.fill(); drawF(sd.f); }
        if (st === 3) { cx.fillStyle = '#1e293b'; cx.fillRect(175, 0, 48, 260); sd.b.y += sd.b.vy; if (sd.b.y < -30) sd.b.y = 280; cx.fillStyle = '#38bdf8'; cx.fillRect(sd.b.x - 8, sd.b.y - 14, 16, 28); drawF(sd.f); if (Math.hypot(car.x - sd.b.x, car.y - sd.b.y) < 25) return fail('Не уступили помехе справа!'); }
        if (st === 4) { cx.strokeStyle = '#94a3b8'; cx.beginPath(); cx.moveTo(0, 158); cx.lineTo(360, 158); cx.stroke(); drawF(sd.f); sd.cs.forEach(t => { t.x += 1.4; if (t.x > 380) t.x = -25; cx.fillStyle = '#94a3b8'; cx.fillRect(t.x - 14, t.y - 8, 28, 16); if (Math.hypot(car.x - t.x, car.y - t.y) < 23) return fail('ДТП при перестроении!'); }); }
        if (st === 5) { cx.beginPath(); cx.arc(185, 140, 32, 0, 7); cx.fillStyle = '#15803d'; cx.fill(); sd.a += 0.03; const bx = 185 + Math.cos(sd.a) * 55, by = 140 + Math.sin(sd.a) * 55; cx.fillStyle = '#ec4899'; cx.beginPath(); cx.arc(bx, by, 9, 0, 7); cx.fill(); drawF(sd.f); if (Math.hypot(car.x - bx, car.y - by) < 20) return fail('Не уступили на кольце!'); }
        if (st === 6) { for (let y = 135; y < 245; y += 16) { cx.fillStyle = '#e2e8f0'; cx.fillRect(170, y, 32, 8); } sd.py += sd.d; if (sd.py > 245) sd.d = -1; if (sd.py < 120) sd.d = 1; cx.fillStyle = '#fbbf24'; cx.beginPath(); cx.arc(186, sd.py, 7, 0, 7); cx.fill(); drawF(sd.f); if (car.x > 130 && car.x < 168 && !car.drag) sd.ok = true; if (Math.hypot(car.x - 186, car.y - sd.py) < 21) return fail('Наезд на пешехода!'); }
        if (st === 7) { cx.fillStyle = '#475569'; cx.fillRect(195, 0, 5, 260); cx.fillRect(212, 0, 5, 260); if (timer < 185) { sd.ty += 2.2; cx.fillStyle = '#dc2626'; cx.fillRect(191, sd.ty, 30, 100); cx.strokeStyle = '#ef4444'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(175, 125); cx.lineTo(175, 245); cx.stroke(); } drawF(sd.f); }
        if (st === 8) { cx.strokeStyle = '#38bdf8'; cx.strokeRect(sd.b.x, sd.b.y, sd.b.w, sd.b.h); if (inBox(car, sd.b) && !car.drag) { sd.h++; if (sd.h > 40) nextSt(); } }
        if (st === 9) { cx.fillStyle = '#64748b'; cx.fillRect(sd.p1.x, sd.p1.y, sd.p1.w, sd.p1.h); cx.fillRect(sd.p2.x, sd.p2.y, sd.p2.w, sd.p2.h); cx.strokeStyle = '#22c55e'; cx.strokeRect(sd.sl.x, sd.sl.y, sd.sl.w, sd.sl.h); if (inBox(car, sd.sl) && !car.drag) { sd.h++; if (sd.h > 40) return nextSt(); } }
      }
      cx.save(); cx.translate(car.x, car.y); cx.rotate(car.ang);
      cx.fillStyle = '#facc15'; cx.fillRect(-13, -8, 26, 16); cx.fillStyle = '#0f172a'; cx.fillRect(3, -6, 6, 12);
      if (car.blink && Math.floor(Date.now() / 180) % 2 === 0) { cx.fillStyle = '#fff'; cx.fillRect(8, -10, 4, 3); }
      cx.restore(); requestAnimationFrame(draw);
    }
    c.onpointerdown = e => { const r = c.getBoundingClientRect(); if (Math.hypot((e.clientX - r.left) * (360 / r.width) - car.x, (e.clientY - r.top) * (260 / r.height) - car.y) < 35) car.drag = true; };
    window.addEventListener('pointerup', () => { car.drag = false; });
    window.addEventListener('pointermove', e => {
      if (!alive || !car.drag) return;
      const r = c.getBoundingClientRect(), nx = (e.clientX - r.left) * (360 / r.width), ny = (e.clientY - r.top) * (260 / r.height);
      car.ang = Math.atan2(ny - car.y, nx - car.x); car.x = nx; car.y = ny;
      if (st === 0) {
        const onR = (car.x >= 15 && car.x <= 345 && car.y >= 95 && car.y <= 175) || (car.x >= 285 && car.x <= 345 && car.y >= 25 && car.y <= 175);
        if (!onR || sd.cones.some(k => Math.hypot(car.x - k.x, car.y - k.y) < 16)) return fail('Авария на змейке!');
        if (car.x >= 292 && car.x <= 338 && car.y >= 30 && car.y <= 70) nextSt();
      } else {
        if (car.x < 12 || car.x > 348 || car.y < 12 || car.y > 248) return fail('Выезд за границы!');
        if (st === 1 && inBox(car, sd.f)) return sd.ok ? nextSt() : fail('Не стояли на горке!');
        if (st === 2 && !sd.g && car.x > sd.sx - 10) return fail('Проезд на красный!');
        if (st === 2 && inBox(car, sd.f)) nextSt();
        if (st === 3 && inBox(car, sd.f)) nextSt();
        if (st === 4 && inBox(car, sd.f)) return car.blink ? nextSt() : fail('Нет поворотника (Q)!');
        if (st === 5 && Math.hypot(car.x - 185, car.y - 140) < 32) return fail('Наезд на клумбу!');
        if (st === 5 && inBox(car, sd.f)) nextSt();
        if (st === 6 && inBox(car, sd.f)) return sd.ok ? nextSt() : fail('Не пропустили пешехода!');
        if (st === 7 && timer < 185 && car.x > 165) return fail('Проезд под шлагбаум!');
        if (st === 7 && inBox(car, sd.f)) nextSt();
        if (st === 9 && (inBox(car, sd.p1) || inBox(car, sd.p2))) return fail('Задета чужая машина!');
      }
    });
    draw();
  };

  setInterval(() => {
    const inS = Game.location === 'driving_school', near = inS && Game.x >= 50 && Game.x <= 460;
    const exists = document.getElementById('btn-mod-ctx_ds');
    if (near && !exists) Game.addButton({ id: 'ctx_ds', icon: '🎓', label: 'Автошкола', color: 'green', onClick: () => Game.openDrivingSchool() });
    else if (!near && exists) Game.removeButton('ctx_ds');
    let gBtn = document.getElementById('ds-guide-btn');
    if (inS && !gBtn) {
      gBtn = mk('button', 'position:fixed;top:65px;left:14px;z-index:999999;background:#0f172a;color:#38bdf8;border:1px solid #38bdf8;border-radius:8px;padding:6px 11px;font-size:12px;font-weight:700;cursor:pointer;', '📖 Справочник ПДД');
      gBtn.id = 'ds-guide-btn';
      gBtn.onclick = () => {
        let gm = document.getElementById('ds-guide-modal'); if (gm) { gm.remove(); return; }
        gm = mk('div', 'position:fixed;top:102px;left:14px;z-index:999999;width:300px;max-height:70vh;overflow-y:auto;background:#0f172a;border:2px solid #38bdf8;border-radius:12px;padding:10px;color:#fff;font-size:11px;');
        gm.id = 'ds-guide-modal';
        PDD_QS.forEach((it, ix) => {
          const r = mk('div', 'margin-bottom:6px;border-bottom:1px solid #1e293b;padding-bottom:4px;');
          r.append(mk('div', 'color:#cbd5e1;', (ix + 1) + '. ' + it.q), mk('div', 'color:#4ade80;font-weight:700;', '✔ ' + it.a[it.ok]));
          gm.appendChild(r);
        });
        document.body.appendChild(gm);
      };
      document.body.appendChild(gBtn);
    } else if (!inS && gBtn) { gBtn.remove(); const gm = document.getElementById('ds-guide-modal'); if (gm) gm.remove(); }
  }, 250);
})();
