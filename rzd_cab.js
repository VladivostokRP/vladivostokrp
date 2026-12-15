(function() {
  const cab = {
    active: false, route: null, stopIdx: 0, distToNext: 0, segmentTotal: 100,
    speed: 0, targetSpeed: 0, doorsOpen: false, boardingProg: 0, boardingDone: false,
    assistantOn: false, goingToDepo: false, tripFines: 0, missedStops: 0,
    hornTimer: 0, scroll: 0
  };
  Game.rzdCab = cab;

  function playTrainHorn() {
    cab.hornTimer = 45;
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const o1 = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain();
      o1.type = 'sawtooth'; o1.frequency.value = 165;
      o2.type = 'triangle'; o2.frequency.value = 208;
      g.gain.value = 0.09; o1.connect(g); o2.connect(g); g.connect(ac.destination);
      o1.start(); o2.start();
      setTimeout(() => { try { o1.stop(); o2.stop(); } catch (e) {} }, 850);
    } catch (e) {}
  }

  Game.startRzdCab = function() {
    const r = Game.rzd;
    if (!r.routeAssigned) {
      return Game.notify('⛔ Сначала назначьте рейс в приложении РЖД (вкладка «Рейсы» → «Назначить рейс»)!');
    }
    const rt = Game.rzdRoutes.find(x => x.id === r.selectedRouteId) || Game.rzdRoutes[0];
    Object.assign(cab, {
      active: true, route: rt, stopIdx: 0,
      segmentTotal: Math.round(rt.distKm / Math.max(1, rt.stops.length - 1)),
      distToNext: 0, speed: 0, targetSpeed: 0, doorsOpen: false,
      boardingProg: 0, boardingDone: false, assistantOn: false,
      goingToDepo: false, tripFines: 0, missedStops: 0, scroll: 0
    });
    Game.setLocation('rzd_cab', 'Кабина ЭП3Д-0033 • ' + rt.stops[0], true, -9999);
    Game.notify('🚆 Состав подан на Платформу 1 (Владивосток). Откройте двери для посадки!');
    renderCabControls();
  };

  Game.rzdStopCrane = function() {
    cab.targetSpeed = 0; cab.assistantOn = false;
    const sl = document.getElementById('cab-speed-slider'); if (sl) sl.value = 0;
    const lb = document.getElementById('cab-target-lbl'); if (lb) lb.textContent = '0 км/ч';
    Game.notify('🛑 СТОП-КРАН! Экстренное торможение!');
  };

  Game.rzdToggleDoors = function() {
    if (cab.speed > 0.5) return Game.notify('⛔ Остановите поезд до 0 км/ч!');
    if (cab.distToNext > 0.8) return Game.notify('⛔ Поезд на перегоне, платформы нет!');
    cab.doorsOpen = !cab.doorsOpen;
    if (cab.doorsOpen && !cab.boardingDone) {
      cab.boardingProg = 0;
      Game.notify('🚪 Двери открыты. Идёт посадка и высадка пассажиров...');
    } else if (!cab.doorsOpen) {
      Game.notify('🚪 Двери закрыты.');
    }
  };

  Game.rzdToggleAssistant = function() {
    cab.assistantOn = !cab.assistantOn;
    Game.notify(cab.assistantOn ? '👨‍✈️ Помощник машиниста принял управление рейсом.' : '🖐️ Вы перехватили управление.');
  };

  Game.rzdRequestDepo = function() {
    cab.goingToDepo = true;
    Game.notify('🏭 Режим ДЕПО: высаживаем пассажиров на следующей станции и возвращаемся в Депо.');
  };

  Game.rzdExitCab = function() {
    if (cab.speed > 0.5) return Game.notify('⛔ Остановите состав до 0 км/ч!');
    const curStop = cab.route.stops[cab.stopIdx] || '';
    cab.active = false; removeCabControls();
    Game.setLocation('station_platform1', curStop.includes('Владивосток') ? 'Платформа 1' : 'Станция: ' + curStop, false, 320);
    Game.notify('🚉 Вы вышли на платформу: ' + curStop);
  };
    const cabBtnIds = ['cab_kpk', 'cab_horn', 'cab_doors', 'cab_asst', 'cab_stop', 'cab_depo', 'cab_exit'];

  function removeCabControls() {
    const slBox = document.getElementById('cab-panel-slider');
    if (slBox) slBox.remove();
    cabBtnIds.forEach(id => Game.removeButton(id));
  }

  function renderCabControls() {
    removeCabControls();
    if (!cab.active) return;

    Game.addButton({ id: 'cab_kpk', icon: '📟', label: 'КПК', color: 'blue', onClick: () => Game.openKPK() });
    Game.addButton({ id: 'cab_horn', icon: '📯', label: 'Гудок', color: 'blue', onClick: () => playTrainHorn() });
    Game.addButton({ id: 'cab_doors', icon: '🚪', label: 'Двери', color: 'blue', onClick: () => Game.rzdToggleDoors() });
    Game.addButton({ id: 'cab_asst', icon: '👨‍✈️', label: 'Помощник', color: 'green', onClick: () => Game.rzdToggleAssistant() });
    Game.addButton({ id: 'cab_stop', icon: '🛑', label: 'СТОП-КРАН', color: 'red', onClick: () => Game.rzdStopCrane() });
    Game.addButton({ id: 'cab_depo', icon: '🏭', label: 'ДЕПО', color: 'blue', onClick: () => Game.rzdRequestDepo() });
    Game.addButton({ id: 'cab_exit', icon: '🚶', label: 'Выйти', color: 'red', onClick: () => Game.rzdExitCab() });

    const panel = document.getElementById('panel');
    if (panel) {
      const box = document.createElement('div');
      box.id = 'cab-panel-slider';
      box.style.cssText = 'width:132px;background:#0f172a;border:1.5px solid #38bdf8;border-radius:10px;padding:7px 6px;display:flex;flex-direction:column;align-items:center;gap:4px;margin-top:2px;';
      box.innerHTML = `
        <div style="font-size:10px;color:#94a3b8;font-weight:700;">🎚️ СКОРОСТЬ</div>
        <b id="cab-target-lbl" style="font-size:12px;color:#38bdf8;">0 км/ч</b>
        <input id="cab-speed-slider" type="range" min="0" max="90" value="0" style="width:116px;cursor:pointer;">
      `;
      panel.appendChild(box);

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
    }
  }
  function finishRzdTrip() {
    const r = Game.rzd, rt = cab.route;
    cab.active = false; r.routeAssigned = false; removeCabControls();
    const cleanTrip = cab.tripFines === 0 && cab.missedStops === 0;
    if (cleanTrip) {
      r.tripsDone = (r.tripsDone || 0) + 1; r.weekTrips = (r.weekTrips || 0) + 1;
      if (r.reprimands > 0) { r.reprimands = Math.max(0, r.reprimands - 1); Game.notify('✅ Чистый рейс! Снят 1 выговор.'); }
    } else if (cab.missedStops >= 2 || cab.tripFines >= 5000) {
      Game.rzdAddReprimand('Нарушения и пропуск остановок в рейсе');
    }
    const weekBonus = (cleanTrip && r.weekTrips > 1) ? 15000 : 0;
    const totalPay = Math.max(5000, rt.pay + weekBonus - cab.tripFines);
    Game.money = (Game.money || 0) + totalPay;
    if (Game.logBank) Game.logBank('Зарплата ОАО РЖД', totalPay);
    Game.rzdCheckPromotion();
    if (Game.updateHUD) Game.updateHUD(); if (Game.save) Game.save();
    Game.setLocation('station_depo', 'Моторвагонное ДЕПО', true, 320);
    Game.notify(`💰 Рейс завершён! Начислено: +${totalPay.toLocaleString('ru-RU')} ₽`);
  }
  setInterval(() => {
    if (!cab.active || Game.location !== 'rzd_cab') return;

        if (cab.assistantOn) {
      if (cab.distToNext <= 0.6) {
        cab.targetSpeed = 0;
        cab.speed = Math.max(0, cab.speed - 1.2);
        if (cab.speed <= 0.5) {
          cab.speed = 0;
          cab.distToNext = 0;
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
      } else if (cab.distToNext < 2.5) {
        cab.targetSpeed = 12;
      } else if (cab.distToNext < 9.0) {
        cab.targetSpeed = 35;
      } else {
        cab.targetSpeed = 75;
      }
      const sl = document.getElementById('cab-speed-slider'), lb = document.getElementById('cab-target-lbl');
      if (sl) sl.value = Math.round(cab.targetSpeed);
      if (lb) lb.textContent = Math.round(cab.targetSpeed) + ' км/ч';
    }

    if (cab.speed < cab.targetSpeed) cab.speed = Math.min(cab.targetSpeed, cab.speed + 0.35);
    else if (cab.speed > cab.targetSpeed) cab.speed = Math.max(cab.targetSpeed, cab.speed - 0.65);
    if (cab.hornTimer > 0) cab.hornTimer--;

    if (cab.doorsOpen && cab.speed < 0.4 && cab.distToNext <= 0.8 && !cab.boardingDone) {
      cab.boardingProg += 4;
      if (cab.boardingProg >= 100) {
        cab.boardingProg = 100; cab.boardingDone = true;
        Game.notify('📢 Пассажиры готовы к старту! Закрывайте двери и в путь.');
      }
    }

    if (cab.speed > 0.1) {
            if (cab.boardingDone && !cab.doorsOpen && cab.distToNext <= 0.8) {
        if (cab.stopIdx >= cab.route.stops.length - 1) return finishRzdTrip();
        cab.stopIdx++;
        cab.distToNext = cab.segmentTotal;
        cab.boardingDone = false;
        document.getElementById('loc-title').textContent = 'Перегон → ' + cab.route.stops[cab.stopIdx];
      }
      cab.scroll = (cab.scroll + cab.speed * 0.22) % 1000;
      cab.distToNext -= (cab.speed / 3600) * 8.5;

      if (cab.distToNext < -1.2) {
        const sk = cab.route.stops[cab.stopIdx];
        if (cab.stopIdx < cab.route.stops.length - 1) {
          cab.missedStops++; cab.tripFines += 2500;
          Game.rzd.fines.push({ reason: 'Пропуск станции ' + sk, sum: 2500 });
          Game.notify('⚠️ ШТРАФ 2 500 ₽: Пропущена станция «' + sk + '»!');
          cab.stopIdx++; cab.distToNext = cab.segmentTotal; cab.boardingDone = false;
        } else { cab.distToNext = 0; cab.speed = 0; cab.targetSpeed = 0; }
      }
      if (cab.distToNext <= 0.25 && cab.speed < 1.2 && cab.stopIdx < cab.route.stops.length) {
        cab.distToNext = 0;
        document.getElementById('loc-title').textContent = 'Станция: ' + cab.route.stops[cab.stopIdx];
        if (cab.stopIdx === cab.route.stops.length - 1 && cab.boardingDone && !cab.doorsOpen) finishRzdTrip();
      }
    }
  }, 100);
  Game.customScenes['rzd_cab'] = function(ctx, w, h) {
    const viewH = h * 0.70, horY = viewH * 0.48;
    const isNight = Game.hour >= 18 || Game.hour < 7;
    const stopIdx = cab.stopIdx || 0, zone = stopIdx % 4;
    const stopName = cab.route ? cab.route.stops[stopIdx] : 'Владивосток';

    const sky = ctx.createLinearGradient(0, 0, 0, horY);
    sky.addColorStop(0, isNight ? '#070b14' : '#0284c7');
    sky.addColorStop(1, isNight ? '#1e293b' : '#bae6fd');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, viewH);
    ctx.fillStyle = isNight ? '#fef9c3' : '#fde047';
    ctx.beginPath(); ctx.arc(w * 0.78, viewH * 0.16, 18, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = isNight ? '#0f172a' : (zone === 0 ? '#1e3a8a' : '#1e293b');
    ctx.beginPath(); ctx.moveTo(0, horY);
    for (let mx = 0; mx <= w; mx += 90) ctx.lineTo(mx, horY - 22 - Math.sin(mx * 0.02 + stopIdx) * 18);
    ctx.lineTo(w, horY); ctx.closePath(); ctx.fill();

    ctx.fillStyle = isNight ? '#0a1912' : (zone === 0 ? '#0369a1' : zone === 1 ? '#14532d' : zone === 2 ? '#4d7c0f' : '#334155');
    ctx.fillRect(0, horY, w, viewH - horY);

    for (let k = 0; k < 7; k++) {
      const t = ((k * 140 + cab.scroll * 1.4) % 1000) / 1000;
      const py = horY + t * t * (viewH - horY), sc = 0.25 + t * 1.25;
      [-1, 1].forEach(side => {
        if (cab.distToNext < 2.5 && side === 1) return;
        const px = w * 0.5 + side * (55 + t * w * 0.44);
        if (zone === 1 || zone === 0) {
          ctx.fillStyle = '#451a03'; ctx.fillRect(px - 2 * sc, py - 14 * sc, 4 * sc, 14 * sc);
          ctx.fillStyle = isNight ? '#052e16' : '#15803d';
          ctx.beginPath(); ctx.moveTo(px, py - 48 * sc); ctx.lineTo(px - 16 * sc, py - 12 * sc); ctx.lineTo(px + 16 * sc, py - 12 * sc); ctx.closePath(); ctx.fill();
        } else if (zone === 2) {
          ctx.fillStyle = isNight ? '#3f6212' : '#eab308';
          ctx.beginPath(); ctx.arc(px, py - 8 * sc, 14 * sc, Math.PI, 0); ctx.fill();
        } else {
          ctx.fillStyle = isNight ? '#1e293b' : '#64748b';
          ctx.fillRect(px - 18 * sc, py - 58 * sc, 36 * sc, 58 * sc);
          ctx.fillStyle = isNight ? '#fef08a' : '#bae6fd';
          ctx.fillRect(px - 10 * sc, py - 48 * sc, 8 * sc, 10 * sc); ctx.fillRect(px + 2 * sc, py - 48 * sc, 8 * sc, 10 * sc);
        }
      });
    }

    ctx.fillStyle = '#292524';
    ctx.beginPath(); ctx.moveTo(w * 0.46, horY); ctx.lineTo(w * 0.54, horY); ctx.lineTo(w * 0.84, viewH); ctx.lineTo(w * 0.16, viewH); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#57534e'; ctx.lineWidth = 2;
    for (let s = 0; s < 14; s++) {
      const st = ((s * 70 + cab.scroll * 2.2) % 1000) / 1000, sy = horY + st * st * (viewH - horY), sw = 16 + st * 220;
      ctx.beginPath(); ctx.moveTo(w * 0.5 - sw, sy); ctx.lineTo(w * 0.5 + sw, sy); ctx.stroke();
    }
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(w * 0.485, horY); ctx.lineTo(w * 0.33, viewH); ctx.moveTo(w * 0.515, horY); ctx.lineTo(w * 0.67, viewH); ctx.stroke();

    for (let p = 0; p < 4; p++) {
      const pt = ((p * 250 + cab.scroll * 1.4) % 1000) / 1000, py = horY + pt * pt * (viewH - horY), sc = 0.25 + pt * 1.1, ox = w * 0.5 - (38 + pt * 165);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5 * sc;
      ctx.beginPath(); ctx.moveTo(ox, py); ctx.lineTo(ox, py - 95 * sc); ctx.lineTo(ox + 55 * sc, py - 88 * sc); ctx.stroke();
    }

    if (cab.distToNext < 2.5) {
      const app = Math.max(0.25, 1 - cab.distToNext / 2.5);
      const stCol = ['#dc2626', '#2563eb', '#059669', '#d97706', '#7c3aed'][stopIdx % 5];
      const plW = w * 0.34 * app, plH = (viewH - horY) * 0.85 * app, plX = w - plW - 14, plY = viewH - plH;
      ctx.fillStyle = '#9a3412'; ctx.fillRect(plX, plY + plH * 0.45, plW, plH * 0.55);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(plX + 12, plY, plW - 24, plH * 0.45);
      ctx.fillStyle = stCol; rRect(plX + 8, plY - 22 * app, plW - 16, 26 * app, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.max(8, Math.round(11 * app))}px sans-serif`; ctx.textAlign = 'center';
      ctx.fillText(stopName.toUpperCase(), plX + plW / 2, plY - 5 * app);
    }

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 14, viewH); ctx.fillRect(w - 14, 0, 14, viewH); ctx.fillRect(0, 0, w, 10);

    const pY = viewH, pH = h - viewH;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, pY, w, pH);
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, pY); ctx.lineTo(w, pY); ctx.stroke();

    const spX = 65, spY = pY + pH * 0.50, spR = Math.min(44, pH * 0.38);
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(spX, spY, spR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#4ade80'; ctx.font = '900 14px monospace'; ctx.textAlign = 'center';
    ctx.fillText(Math.round(cab.speed), spX, spY + 4);
    ctx.fillStyle = '#94a3b8'; ctx.font = '8px sans-serif'; ctx.fillText('КМ/Ч', spX, spY + 15);

    const inds = [
      { lbl: 'ДВЕРИ', on: cab.doorsOpen, col: '#facc15' },
      { lbl: 'ГУДОК', on: cab.hornTimer > 0, col: '#38bdf8' },
      { lbl: '2 МАШ.', on: cab.assistantOn, col: '#4ade80' },
      { lbl: 'СТОП', on: cab.speed === 0 && cab.targetSpeed === 0, col: '#ef4444' }
    ];
    inds.forEach((ind, i) => {
      const ix = 125 + (i % 2) * 62, iy = pY + 14 + Math.floor(i / 2) * 34;
      ctx.fillStyle = ind.on ? ind.col : '#0f172a'; rRect(ix, iy, 56, 26, 5); ctx.fill();
      ctx.fillStyle = ind.on ? '#0f172a' : '#64748b'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(ind.lbl, ix + 28, iy + 16);
    });

    const navX = 258, navW = w - navX - 14;
    ctx.fillStyle = '#0f172a'; rRect(navX, pY + 8, navW, pH - 52, 8); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.strokeRect(navX, pY + 8, navW, pH - 52);
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('🧭 ' + (cab.route ? cab.route.title : ''), navX + 8, pY + 23);
    ctx.fillStyle = '#facc15'; ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`Станция: ${stopName} • До неё: ${Math.max(0, cab.distToNext).toFixed(1)} км` + (cab.doorsOpen && !cab.boardingDone ? ` • Посадка: ${cab.boardingProg}%` : ''), navX + 8, pY + 40);
  };
    Game.onTickHooks.push(function() {
    if (Game.location === 'rzd_cab') {
      cab.active = true;
      if (!document.getElementById('cab-panel-slider')) {
        renderCabControls();
      }
    } else if (document.getElementById('cab-panel-slider')) {
      removeCabControls();
    }
  });

})();
