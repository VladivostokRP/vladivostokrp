(function() {
  const cab = {
    active: false,
    route: null,
    stopIdx: 0,
    distToNext: 0,
    segmentTotal: 100,
    speed: 0,
    targetSpeed: 0,
    doorsOpen: false,
    boardingProg: 0,
    boardingDone: false,
    assistantOn: false,
    goingToDepo: false,
    tripFines: 0,
    missedStops: 0,
    hornTimer: 0,
    trackScroll: 0
  };

  function playTrainHorn() {
    cab.hornTimer = 45;
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const o1 = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain();
      o1.type = 'sawtooth'; o1.frequency.value = 165;
      o2.type = 'triangle'; o2.frequency.value = 208;
      g.gain.value = 0.09;
      o1.connect(g); o2.connect(g); g.connect(ac.destination);
      o1.start(); o2.start();
      setTimeout(() => { try { o1.stop(); o2.stop(); } catch (e) {} }, 850);
    } catch (e) {}
  }

  Game.startRzdCab = function() {
    const r = Game.rzd;
    const rt = Game.rzdRoutes.find(x => x.id === r.selectedRouteId) || Game.rzdRoutes[0];
    cab.active = true;
    cab.route = rt;
    cab.stopIdx = 0;
    cab.segmentTotal = Math.round(rt.distKm / Math.max(1, rt.stops.length - 1));
    cab.distToNext = 0; // Старт на Платформе 1 вокзала Владивосток!
    cab.speed = 0;
    cab.targetSpeed = 0;
    cab.doorsOpen = false;
    cab.boardingProg = 0;
    cab.boardingDone = false;
    cab.assistantOn = false;
    cab.goingToDepo = false;
    cab.tripFines = 0;
    cab.missedStops = 0;

    Game.setLocation('rzd_cab', 'Кабина ЭП3Д-0033 • ' + rt.stops[0], true, -9999);
    Game.notify('🚆 Состав подан на Платформу 1 (Владивосток). Откройте двери для посадки пассажиров!');
    renderCabControls();
  };

  Game.rzdStopCrane = function() {
    cab.targetSpeed = 0;
    cab.assistantOn = false;
    const sl = document.getElementById('cab-speed-slider');
    if (sl) sl.value = 0;
    Game.notify('🛑 СТОП-КРАН! Экстренное торможение состава!');
  };

  Game.rzdToggleDoors = function() {
    if (cab.speed > 0.5) return Game.notify('⛔ Нельзя открывать двери на ходу! Остановите поезд (0 км/ч).');
    if (cab.distToNext > 0.8) return Game.notify('⛔ Поезд стоит на перегоне, здесь нет платформы!');
    cab.doorsOpen = !cab.doorsOpen;
    if (cab.doorsOpen && !cab.boardingDone) {
      cab.boardingProg = 0;
      Game.notify('🚪 Двери открыты. Идёт посадка и высадка пассажиров...');
    } else if (!cab.doorsOpen) {
      Game.notify('🚪 Двери закрыты. Можно отправляться.');
    }
  };

  Game.rzdToggleAssistant = function() {
    cab.assistantOn = !cab.assistantOn;
    Game.notify(cab.assistantOn ? '👨‍✈️ Управление передано помощнику машиниста.' : '🖐️ Вы перехватили управление поездом.');
  };

  Game.rzdRequestDepo = function() {
    if (cab.goingToDepo) return Game.notify('🚆 Состав уже следует в режиме возврата в ДЕПО.');
    cab.goingToDepo = true;
    Game.notify('🏭 Режим ДЕПО активирован: высаживаем всех на следующей станции и следуем до конечной в Депо.');
  };

  Game.rzdExitCab = function() {
    if (cab.speed > 0.5) return Game.notify('⛔ Остановите состав до 0 км/ч перед выходом!');
    const curStop = cab.route.stops[cab.stopIdx] || '';
    cab.active = false;
    removeCabControls();
    if (curStop.includes('Владивосток')) {
      Game.setLocation('station_platform1', 'Платформа 1', false, 320);
      Game.notify('🚉 Вы вышли из кабины на Платформу 1 вокзала Владивосток.');
    } else {
      Game.setLocation('station_platform1', 'Станция: ' + curStop, false, 320);
      Game.notify('🚉 Вы вышли на платформу станции «' + curStop + '».');
    }
  };

  function removeCabControls() {
    const bar = document.getElementById('rzd-cab-hud');
    if (bar) bar.remove();
    ['cab_kpk', 'cab_exit'].forEach(id => Game.removeButton(id));
  }

  function renderCabControls() {
    removeCabControls();
    if (!cab.active) return;

    Game.addButton({ id: 'cab_kpk', icon: '📟', label: 'КПК', color: 'blue', onClick: () => Game.openKPK() });
    Game.addButton({ id: 'cab_exit', icon: '🚪', label: 'Выйти', color: 'red', onClick: () => Game.rzdExitCab() });

    const bar = document.createElement('div');
    bar.id = 'rzd-cab-hud';
    bar.style.cssText = 'position:fixed;bottom:10px;left:50%;transform:translateX(-50%);z-index:99999;background:rgba(15,23,42,0.96);border:2px solid #38bdf8;border-radius:12px;padding:7px 10px;display:flex;align-items:center;gap:7px;color:#fff;font-size:11px;flex-wrap:wrap;justify-content:center;max-width:96vw;';
    bar.innerHTML = `
      <div style="display:flex;align-items:center;gap:5px;background:#1e293b;padding:4px 8px;border-radius:7px;">
        <span>🎚️ Тяга:</span>
        <input id="cab-speed-slider" type="range" min="0" max="90" value="0" style="width:95px;cursor:pointer;">
        <b id="cab-target-lbl" style="color:#38bdf8;min-width:44px;">0 км/ч</b>
      </div>
      <button id="cab-btn-horn" style="background:#eab308;color:#0f172a;border:none;padding:6px 9px;border-radius:6px;font-weight:800;cursor:pointer;">📯 Гудок</button>
      <button id="cab-btn-doors" style="background:#0284c7;color:#fff;border:none;padding:6px 9px;border-radius:6px;font-weight:800;cursor:pointer;">🚪 Двери</button>
      <button id="cab-btn-asst" style="background:#475569;color:#fff;border:none;padding:6px 9px;border-radius:6px;font-weight:800;cursor:pointer;">👨‍✈️ Помощник</button>
      <button id="cab-btn-stop" style="background:#dc2626;color:#fff;border:none;padding:6px 9px;border-radius:6px;font-weight:900;cursor:pointer;">🛑 СТОП-КРАН</button>
      <button id="cab-btn-depo" style="background:#7c3aed;color:#fff;border:none;padding:6px 9px;border-radius:6px;font-weight:800;cursor:pointer;">🏭 ДЕПО</button>
    `;
    document.body.appendChild(bar);

    const sl = document.getElementById('cab-speed-slider');
    sl.oninput = () => {
      if (cab.doorsOpen && Number(sl.value) > 0) {
        sl.value = 0;
        return Game.notify('⛔ Сначала закройте двери!');
      }
      cab.assistantOn = false;
      cab.targetSpeed = Number(sl.value);
      document.getElementById('cab-target-lbl').textContent = cab.targetSpeed + ' км/ч';
    };
    document.getElementById('cab-btn-horn').onclick = () => playTrainHorn();
    document.getElementById('cab-btn-doors').onclick = () => Game.rzdToggleDoors();
    document.getElementById('cab-btn-asst').onclick = () => Game.rzdToggleAssistant();
    document.getElementById('cab-btn-stop').onclick = () => Game.rzdStopCrane();
    document.getElementById('cab-btn-depo').onclick = () => Game.rzdRequestDepo();
  }

  function finishRzdTrip() {
    const r = Game.rzd, rt = cab.route;
    cab.active = false;
    removeCabControls();

    const cleanTrip = cab.tripFines === 0 && cab.missedStops === 0;
    if (cleanTrip) {
      r.tripsDone = (r.tripsDone || 0) + 1;
      r.weekTrips = (r.weekTrips || 0) + 1;
      if (r.reprimands > 0) {
        r.reprimands = Math.max(0, r.reprimands - 1);
        Game.notify('✅ Рейс без нарушений! Снят 1 выговор.');
      }
    } else if (cab.missedStops >= 2 || cab.tripFines >= 5000) {
      Game.rzdAddReprimand('Частые пропуски остановок / нарушения в рейсе');
    }

    const weekBonus = (cleanTrip && r.weekTrips > 1) ? 15000 : 0;
    const totalPay = Math.max(5000, rt.pay + weekBonus - cab.tripFines);
    Game.money = (Game.money || 0) + totalPay;
    if (Game.logBank) Game.logBank('Зарплата ОАО РЖД', totalPay);
    Game.rzdCheckPromotion();
    if (Game.updateHUD) Game.updateHUD();
    if (Game.save) Game.save();

    Game.setLocation('station_depo', 'Моторвагонное ДЕПО', true, 320);
    Game.notify(`💰 Рейс завершён! На карту начислено: +${totalPay.toLocaleString('ru-RU')} ₽${weekBonus ? ' (включая премию +15 000 ₽)' : ''}!`);
  }

  // Физика движения состава и работа помощника машиниста
  setInterval(() => {
    if (!cab.active || Game.location !== 'rzd_cab') return;

    // Режим помощника машиниста (автоведение по расписанию)
    if (cab.assistantOn) {
      if (cab.distToNext <= 0.3) {
        cab.targetSpeed = 0;
        if (cab.speed < 0.5) {
          if (!cab.doorsOpen && !cab.boardingDone) Game.rzdToggleDoors();
          if (cab.boardingDone && cab.doorsOpen) Game.rzdToggleDoors();
          if (cab.boardingDone && !cab.doorsOpen) {
            if (cab.stopIdx >= cab.route.stops.length - 1) return finishRzdTrip();
            cab.stopIdx++;
            cab.distToNext = cab.segmentTotal;
            cab.boardingDone = false;
            document.getElementById('loc-title').textContent = 'Перегон → ' + cab.route.stops[cab.stopIdx];
          }
        }
      } else {
        cab.targetSpeed = cab.distToNext < 6 ? 25 : 75;
      }
      const sl = document.getElementById('cab-speed-slider');
      const lb = document.getElementById('cab-target-lbl');
      if (sl) sl.value = Math.round(cab.targetSpeed);
      if (lb) lb.textContent = Math.round(cab.targetSpeed) + ' км/ч';
    }

    // Плавный разгон и пневматическое торможение (не болид!)
    if (cab.speed < cab.targetSpeed) cab.speed = Math.min(cab.targetSpeed, cab.speed + 0.35);
    else if (cab.speed > cab.targetSpeed) cab.speed = Math.max(cab.targetSpeed, cab.speed - 0.55);

    if (cab.hornTimer > 0) cab.hornTimer--;

    // Посадка и высадка пассажиров на станции
    if (cab.doorsOpen && cab.speed < 0.5 && cab.distToNext <= 0.8 && !cab.boardingDone) {
      cab.boardingProg += 4;
      if (cab.boardingProg >= 100) {
        cab.boardingProg = 100;
        cab.boardingDone = true;
        Game.notify('📢 Пассажиры готовы к старту! Закрывайте двери и отправляйтесь.');
      }
    }

    // Движение по дистанции перегона (чувствуется расстояние!)
    if (cab.speed > 0.1) {
      cab.trackScroll = (cab.trackScroll + cab.speed * 0.35) % 60;
      const kmStep = (cab.speed / 3600) * 8.5; // Реалистичный темп прохождения километров
      cab.distToNext -= kmStep;

      // Если пролетели станцию без остановки
      if (cab.distToNext < -1.5) {
        const skippedName = cab.route.stops[cab.stopIdx];
        if (cab.stopIdx < cab.route.stops.length - 1) {
          cab.missedStops++;
          cab.tripFines += 2500;
          Game.rzd.fines.push({ reason: 'Пропуск станции ' + skippedName, sum: 2500 });
          Game.notify('⚠️ ШТРАФ 2 500 ₽: Вы проскочили станцию «' + skippedName + '»!');
          cab.stopIdx++;
          cab.distToNext = cab.segmentTotal;
          cab.boardingDone = false;
        } else {
          cab.distToNext = 0;
          cab.speed = 0;
          cab.targetSpeed = 0;
        }
      }

      // Прибытие на следующую станцию и остановка
      if (cab.distToNext <= 0.3 && cab.speed < 1.5 && cab.stopIdx < cab.route.stops.length) {
        cab.distToNext = 0;
        document.getElementById('loc-title').textContent = 'Станция: ' + cab.route.stops[cab.stopIdx];
        if (cab.stopIdx === cab.route.stops.length - 1 && cab.boardingDone && !cab.doorsOpen) {
          finishRzdTrip();
        }
      }
    }
  }, 100);

  // Отрисовка кабины от 1-го лица (70% путь и уникальные станции сверху + 30% приборы снизу)
  Game.customScenes['rzd_cab'] = function(ctx, w, h) {
    const viewH = h * 0.70;
    const isNight = Game.hour >= 18 || Game.hour < 7;
    const stopIdx = cab.stopIdx || 0;
    const stopName = cab.route ? cab.route.stops[stopIdx] : 'Владивосток';

    // 1. ВЕРХНИЕ 70%: Вид из лобового стекла (пейзажи меняются по индексу станции: море, лес, сопки, город)
    const sky = ctx.createLinearGradient(0, 0, 0, viewH * 0.55);
    sky.addColorStop(0, isNight ? '#090d16' : '#0284c7');
    sky.addColorStop(1, isNight ? '#1e293b' : '#bae6fd');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, viewH);

    // Смена природной зоны: берег моря -> тайга и сопки -> поля -> городская застройка
    const zone = stopIdx % 4;
    ctx.fillStyle = zone === 0 ? '#0369a1' : zone === 1 ? '#14532d' : zone === 2 ? '#4d7c0f' : '#334155';
    ctx.fillRect(0, viewH * 0.48, w, viewH * 0.52);

    // Рельсы в перспективе к горизонту
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(w * 0.46, viewH * 0.48); ctx.lineTo(w * 0.54, viewH * 0.48);
    ctx.lineTo(w * 0.82, viewH); ctx.lineTo(w * 0.18, viewH); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.48, viewH * 0.48); ctx.lineTo(w * 0.34, viewH);
    ctx.moveTo(w * 0.52, viewH * 0.48); ctx.lineTo(w * 0.66, viewH); ctx.stroke();

    // Уникальная станция сбоку, когда поезд у платформы
    if (cab.distToNext < 2.0) {
      const stColors = ['#dc2626', '#2563eb', '#059669', '#d97706', '#7c3aed'];
      const stCol = stColors[stopIdx % stColors.length];
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(w * 0.68, viewH * 0.56, w * 0.30, viewH * 0.44);
      ctx.fillStyle = stCol;
      rRect(w * 0.71, viewH * 0.38, w * 0.24, 34, 5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(stopName.toUpperCase(), w * 0.83, viewH * 0.38 + 21);
    }

    // Стойки лобового стекла кабины ЭП3Д
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 18, viewH); ctx.fillRect(w - 18, 0, 18, viewH); ctx.fillRect(w * 0.5 - 5, 0, 10, viewH);

    // 2. НИЖНИЕ 30%: Приборная панель машиниста
    const pY = viewH, pH = h - viewH;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, pY, w, pH);
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, pY); ctx.lineTo(w, pY); ctx.stroke();

    // Слева: Спидометр
    const spX = 75, spY = pY + pH * 0.52, spR = Math.min(48, pH * 0.40);
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(spX, spY, spR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#4ade80'; ctx.font = '900 15px monospace'; ctx.textAlign = 'center';
    ctx.fillText(Math.round(cab.speed), spX, spY + 4);
    ctx.fillStyle = '#94a3b8'; ctx.font = '9px sans-serif';
    ctx.fillText('КМ/Ч', spX, spY + 16);

    // Индикаторы: Двери, Гудок, 2-й машинист, Стоп-кран
    const inds = [
      { lbl: 'ДВЕРИ', on: cab.doorsOpen, col: '#facc15' },
      { lbl: 'ГУДОК', on: cab.hornTimer > 0, col: '#38bdf8' },
      { lbl: '2 МАШ.', on: cab.assistantOn, col: '#4ade80' },
      { lbl: 'СТОП', on: cab.speed === 0 && cab.targetSpeed === 0, col: '#ef4444' }
    ];
    inds.forEach((ind, i) => {
      const ix = 145 + (i % 2) * 66, iy = pY + 18 + Math.floor(i / 2) * 38;
      ctx.fillStyle = ind.on ? ind.col : '#0f172a';
      rRect(ix, iy, 58, 28, 5); ctx.fill();
      ctx.strokeStyle = '#475569'; ctx.strokeRect(ix, iy, 58, 28);
      ctx.fillStyle = ind.on ? '#0f172a' : '#64748b';
      ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(ind.lbl, ix + 29, iy + 17);
    });

    // По центру и справа: Навигатор рейса и ближайшие остановки
    const navX = 290, navW = w - navX - 18;
    ctx.fillStyle = '#0f172a';
    rRect(navX, pY + 12, navW, pH - 24, 8); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.strokeRect(navX, pY + 12, navW, pH - 24);
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('🧭 НАВИГАТОР: ' + (cab.route ? cab.route.title : ''), navX + 10, pY + 29);
    ctx.fillStyle = '#facc15'; ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`След. станция: ${stopName} • Осталось: ${Math.max(0, cab.distToNext).toFixed(1)} км`, navX + 10, pY + 49);
    ctx.fillStyle = '#94a3b8'; ctx.font = '10px sans-serif';
    const nextStops = cab.route ? cab.route.stops.slice(stopIdx + 1, stopIdx + 4).join(' → ') : '';
    ctx.fillText('Далее по маршруту: ' + (nextStops || 'Конечная (возврат в ДЕПО)'), navX + 10, pY + 67);
        if (cab.doorsOpen && !cab.boardingDone) {
      ctx.fillStyle = '#4ade80';
      ctx.fillText(`Посадка пассажиров: ${cab.boardingProg}%`, navX + 10, pY + 84);
    }
  };
  Game.rzdCab = cab;
})();

