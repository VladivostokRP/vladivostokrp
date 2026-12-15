(function() {
  const BUS_FARE = 40;
  let busEntity = null, busSpawnTimer = 0;
  const ride = { active: false, route: null, stopIdx: 0, dir: 1, dist: 0, atStop: true, scroll: 0 };

  const busStops = {
    station_square: { x: 430, title: 'Ж/Д Вокзал' },
    sedanka_city: { x: 110, title: 'ТРК «Седанка Сити»' },
    hospital_street: { x: 115, title: 'Больница ВКБ №1' },
    police: { x: 110, title: 'УМВД / ГИБДД' },
    yard: { x: 95, title: 'ул. Светланская (Жилой дом)' },
    garages: { x: 540, title: 'Гаражный кооператив (ГСК)' }
  };

  Game.busRoutes = [
    {
      num: 'М16', type: 'Маршрутка', color: '#eab308',
      stops: [
        { loc: 'sedanka_city', name: 'ТРК «Седанка Сити»', x: 110 },
        { loc: 'station_square', name: 'Ж/Д Вокзал', x: 430 },
        { loc: 'hospital_street', name: 'Больница ВКБ №1', x: 115 }
      ]
    },
    {
      num: 'М43', type: 'Маршрутка', color: '#0284c7',
      stops: [
        { loc: 'sedanka_city', name: 'ТРК «Седанка Сити»', x: 110 },
        { loc: 'police', name: 'УМВД / ГИБДД', x: 110 },
        { loc: 'station_square', name: 'Ж/Д Вокзал', x: 430 }
      ]
    },
    {
      num: '215', type: 'Автобус', color: '#16a34a',
      stops: [
        { loc: 'station_square', name: 'Ж/Д Вокзал', x: 430 },
        { loc: 'police', name: 'УМВД / ГИБДД', x: 110 },
        { loc: 'yard', name: 'ул. Светланская (Жилой дом)', x: 95 },
        { loc: 'garages', name: 'Гаражный кооператив (ГСК)', x: 540 },
        { loc: 'hospital_street', name: 'Больница ВКБ №1', x: 115 }
      ]
    }
  ];
  Game.boardCityBus = function(num, dir) {
    if ((Game.money || 0) < BUS_FARE) return Game.notify(`⛔ Нужно ${BUS_FARE} ₽ на проезд!`);
    const rt = Game.busRoutes.find(r => r.num === num);
    if (!rt) return;
    const idx = rt.stops.findIndex(s => s.loc === Game.location);
    if (idx === -1) return;

    Game.money -= BUS_FARE;
    if (Game.logBank) Game.logBank(`Проезд: Автобус №${num}`, -BUS_FARE);
    Game.updateHUD();
    Game.closeModal();

    Object.assign(ride, { active: true, route: rt, stopIdx: idx, dir, dist: 0, atStop: true, scroll: 0 });
    busEntity = null;
    Game.setLocation('bus_interior', `Автобус №${num} • ${rt.stops[idx].name}`, true, -9999);
    Game.notify(`🚌 Вы сели в №${num}. Следите за табло остановок сверху!`);
  };

  Game.exitCityBus = function() {
    if (!ride.active || !ride.route) return;
    if (!ride.atStop) return Game.notify('⛔ Автобус в пути! Дождитесь остановки.');
    const st = ride.route.stops[ride.stopIdx];
    ride.active = false;
    Game.removeButton('bus_exit_btn');
    Game.setLocation(st.loc, st.name, false, st.x);
    Game.notify(`🚏 Вы вышли на остановке: ${st.name}`);
  };

  Game.openBusStopMenu = function() {
    const cur = Game.location;
    const avail = Game.busRoutes.filter(r => r.stops.some(s => s.loc === cur));
    const cards = avail.map(r => {
      const idx = r.stops.findIndex(s => s.loc === cur);
      const canFwd = idx < r.stops.length - 1;
      const canBack = idx > 0;
      const b1 = canFwd ? `<button onclick="Game.boardCityBus('${r.num}', 1)" style="flex:1;background:#16a34a;color:#fff;border:none;padding:6px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">➡ В сторону: ${r.stops[r.stops.length - 1].name}</button>` : '';
      const b2 = canBack ? `<button onclick="Game.boardCityBus('${r.num}', -1)" style="flex:1;background:#0284c7;color:#fff;border:none;padding:6px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">⬅ В сторону: ${r.stops[0].name}</button>` : '';
      return `<div style="background:#0f172a;border:1.5px solid ${r.color};border-radius:9px;padding:8px;">
        <div style="font-weight:800;font-size:12px;color:${r.color};">🚌 № ${r.num} (${r.type}) • Проезд ${BUS_FARE} ₽</div>
        <div style="font-size:10px;color:#94a3b8;margin:3px 0 6px;">${r.stops.map(x => x.name).join(' — ')}</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">${b1}${b2}</div>
      </div>`;
    }).join('');

    Game.openModal(`<div style="background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:440px;max-width:95vw;padding:14px;color:#fff;display:flex;flex-direction:column;gap:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #283244;padding-bottom:6px;">
        <b>🚏 Остановка: ${busStops[cur] ? busStops[cur].title : 'Город'}</b>
        <button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:3px 9px;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:11px;color:#cbd5e1;">${busEntity ? `🟢 Прямо сейчас на остановке стоит <b>№${busEntity.num}</b>!` : 'Выберите маршрут и направление (или дождитесь подъезда автобуса):'}</div>
      ${cards}
    </div>`);
  };
  Game.customScenes['bus_interior'] = function(ctx, w, h) {
    const isNight = Game.hour >= 18 || Game.hour < 7;
    const rt = ride.route, curSt = rt.stops[ride.stopIdx];
    const nextIdx = ride.stopIdx + ride.dir;
    const nextSt = rt.stops[nextIdx];

    // Окна с проплывающим городом
    ctx.fillStyle = isNight ? '#090d16' : '#38bdf8';
    ctx.fillRect(0, 0, w, h * 0.65);
    ctx.fillStyle = isNight ? '#1e293b' : '#64748b';
    for (let i = 0; i < 6; i++) {
      const bx = ((i * 220 - ride.scroll) % (w + 220) + (w + 220)) % (w + 220) - 110;
      ctx.fillRect(bx, h * 0.22, 130, h * 0.43);
      ctx.fillStyle = isNight ? '#fef08a' : '#bae6fd';
      ctx.fillRect(bx + 20, h * 0.28, 30, 35); ctx.fillRect(bx + 75, h * 0.28, 30, 35);
      ctx.fillStyle = isNight ? '#1e293b' : '#64748b';
    }

    // Обшивка салона, поручни и сиденья
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, 58); ctx.fillRect(0, h * 0.62, w, h * 0.38);
    ctx.fillStyle = '#0f172a';
    for (let wx = 0; wx < w; wx += w / 3) ctx.fillRect(wx - 8, 50, 16, h * 0.58);

    // Электронное бегущее табло остановки сверху
    ctx.fillStyle = '#090d16'; rRect(w * 0.5 - 195, 10, 390, 40, 6); ctx.fill();
    ctx.strokeStyle = rt.color; ctx.lineWidth = 2; ctx.strokeRect(w * 0.5 - 195, 10, 390, 40);
    ctx.fillStyle = ride.atStop ? '#4ade80' : '#facc15';
    ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
    const statusTxt = ride.atStop ? `ОСТАНОВКА: ${curSt.name.toUpperCase()}` : `В ПУТИ → СЛЕД.: ${nextSt ? nextSt.name.toUpperCase() : 'КОНЕЧНАЯ'}`;
    ctx.fillText(`🚌 №${rt.num} • ${statusTxt}`, w * 0.5, 34);

    // Сиденья и жёлтые поручни
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
    [w * 0.28, w * 0.72].forEach(px => { ctx.beginPath(); ctx.moveTo(px, 58); ctx.lineTo(px, h * 0.75); ctx.stroke(); });
    for (let sx = 60; sx < w - 120; sx += 170) {
      ctx.fillStyle = '#1d4ed8'; rRect(sx, h * 0.54, 70, 55, 8); ctx.fill();
    }
  };
  let stopBtnOn = false, exitBtnOn = false;

  setInterval(() => {
    if (!ride.active || !ride.route) return;
    if (ride.atStop) {
      ride.dist += 1;
      if (ride.dist >= 35) { // Стоит на остановке 3.5 секунды, затем едет дальше
        const nextIdx = ride.stopIdx + ride.dir;
        if (nextIdx < 0 || nextIdx >= ride.route.stops.length) {
          ride.dir *= -1; // Разворот на конечной
        }
        ride.atStop = false; ride.dist = 0;
        Game.notify(`🚌 Двери закрываются. Следующая остановка: ${ride.route.stops[ride.stopIdx + ride.dir].name}`);
      }
    } else {
      ride.scroll += 7;
      ride.dist += 1;
      if (ride.dist >= 55) { // Едет между остановками ~5.5 секунд
        ride.stopIdx += ride.dir;
        ride.atStop = true; ride.dist = 0;
        Game.minute = (Game.minute || 0) + 5;
        if (Game.minute >= 60) { Game.minute -= 60; Game.hour = (Game.hour + 1) % 24; }
        Game.updateHUD();
        const stName = ride.route.stops[ride.stopIdx].name;
        document.getElementById('loc-title').textContent = `Автобус №${ride.route.num} • ${stName}`;
        Game.notify(`📢 Остановка «${stName}»! Нажмите «Выйти», если вам сюда.`);
      }
    }
  }, 100);

  Game.onTickHooks.push(function() {
    const st = busStops[Game.location], gY = canvas.height * 0.84;

    if (st && !Game.isIndoors) {
      ctx.fillStyle = '#64748b'; ctx.fillRect(st.x - 2, gY - 68, 4, 68);
      ctx.fillStyle = '#0284c7'; rRect(st.x - 14, gY - 86, 28, 22, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🚌', st.x, gY - 71);

      // Периодически мимо остановки проезжает и притормаживает живой автобус
      busSpawnTimer++;
      if (!busEntity && busSpawnTimer > 240) {
        busSpawnTimer = 0;
        const avail = Game.busRoutes.filter(r => r.stops.some(s => s.loc === Game.location));
        const rnd = avail[Math.floor(Math.random() * avail.length)];
        if (rnd) busEntity = { x: -160, num: rnd.num, color: rnd.color, wait: 0 };
      }
      if (busEntity) {
        if (Math.abs(busEntity.x - st.x) < 10 && busEntity.wait < 220) busEntity.wait++;
        else busEntity.x += 3.2;

        ctx.save(); ctx.translate(busEntity.x, gY - 6);
        ctx.fillStyle = busEntity.color; rRect(-85, -48, 170, 42, 7); ctx.fill();
        ctx.fillStyle = '#0f172a';
        for (let wx = -70; wx <= 45; wx += 34) { rRect(wx, -40, 26, 16, 3); ctx.fill(); }
        ctx.fillStyle = '#111827'; ctx.fillRect(-15, -46, 34, 12);
        ctx.fillStyle = '#facc15'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
        ctx.fillText(busEntity.num, 2, -37);
        ctx.fillStyle = '#090d16';
        ctx.beginPath(); ctx.arc(-52, 0, 11, 0, Math.PI * 2); ctx.arc(52, 0, 11, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (busEntity.x > canvas.width + 180) busEntity = null;
      }
    } else {
      busEntity = null;
    }

    const nearStop = st && !Game.isIndoors && Math.abs(Game.x - st.x) < 65;
    if (nearStop && !stopBtnOn) {
      stopBtnOn = true;
      Game.addButton({ id: 'city_bus_stop', icon: '🚌', label: 'Сесть в автобус', color: 'blue', onClick: () => Game.openBusStopMenu() });
    } else if (!nearStop && stopBtnOn) { stopBtnOn = false; Game.removeButton('city_bus_stop'); }

    if (ride.active && !exitBtnOn) {
      exitBtnOn = true;
      Game.addButton({ id: 'bus_exit_btn', icon: '🚪', label: 'Выйти на остановке', color: 'red', onClick: () => Game.exitCityBus() });
    } else if (!ride.active && exitBtnOn) { exitBtnOn = false; Game.removeButton('bus_exit_btn'); }
  });
})();
