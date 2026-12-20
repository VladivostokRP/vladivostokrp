window.VL_ARTEM_STATION = {
  routeMeta: {
    id: 'artem_bus_station',
    name: 'Автовокзал г. Артёма (ул. Кирова)',
    price: 680,
    spawnX: 340,
    walkMins: 95,
    walkEnergy: 58,
    walkSatiety: 35,
    carParkingX: 710,
    roadLaneY: 60
  },

  drawBusDetailed: function(ctx, x, y, scale, dir, routeNum, routeTitle, doorsOpen) {
    const s = scale || 1;
    const d = dir || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * d, s);

    // Глубокая тень под автобусом
    ctx.fillStyle = 'rgba(2, 6, 23, 0.48)';
    ctx.beginPath(); ctx.ellipse(0, 28, 92, 9, 0, 0, Math.PI * 2); ctx.fill();

    // Сине-белый кузов рейсового автобуса Приморья (ЛиАЗ / Hyundai Universe)
    const bodyG = ctx.createLinearGradient(0, -34, 0, 24);
    bodyG.addColorStop(0, '#F8FAFC');
    bodyG.addColorStop(0.45, '#E2E8F0');
    bodyG.addColorStop(0.46, '#0284C7');
    bodyG.addColorStop(1, '#1E3A8A');
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.roundRect(-86, -34, 172, 56, [8, 12, 4, 4]);
    ctx.fill();
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.4; ctx.stroke();

    // Панорамные тонированные окна салона
    ctx.fillStyle = '#0F172A';
    for (let wx = -76; wx <= 42; wx += 30) {
      ctx.fillRect(wx, -28, 25, 22);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.24)';
      ctx.fillRect(wx + 2, -26, 10, 18);
      ctx.fillStyle = '#0F172A';
    }
    // Лобовое стекло и электронный маршрутоуказатель
    ctx.fillRect(70, -28, 14, 26);
    ctx.save();
    ctx.scale(d, 1);
    ctx.fillStyle = '#090D16'; ctx.fillRect(-44, -44, 88, 14);
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1; ctx.strokeRect(-44, -44, 88, 14);
    ctx.fillStyle = '#FACC15'; ctx.font = '900 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText(`№${routeNum || '107'} ${routeTitle || 'АРТЁМ'}`, 0, -34);
    ctx.restore();

    // Передняя и задняя двустворчатые двери (открываются на остановке!)
    [-46, 52].forEach(dx => {
      ctx.fillStyle = doorsOpen ? '#FEF08A' : '#1E293B';
      ctx.fillRect(dx, -26, 15, 44);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.2;
      ctx.strokeRect(dx, -26, 15, 44);
    });

    // Колёса и фары
    ctx.fillStyle = '#FEF08A'; ctx.fillRect(82, 8, 4, 7);
    ctx.fillStyle = '#EF4444'; ctx.fillRect(-86, 8, 4, 7);
    [-56, 56].forEach(wx => {
      ctx.fillStyle = '#090D16'; ctx.beginPath(); ctx.arc(wx, 23, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(wx, 23, 6.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  },
  drawStreet: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);

    const groundY = h * 0.62;
    const roadY = h - 76;

    // 1. Монументальное здание «АВТОВОКЗАЛ г. АРТЁМ» (уровень КРМП с пилястрами, балюстрадой и аркой)
    const bx = 32;
    const bw = Math.min(590, w * 0.64);
    const bh = 210;
    const topY = groundY - bh;

    const wallG = ctx.createLinearGradient(bx, topY, bx, groundY);
    wallG.addColorStop(0, '#F8FAFC');
    wallG.addColorStop(0.6, '#E2E8F0');
    wallG.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = wallG;
    ctx.fillRect(bx, topY + 18, bw, bh - 18);

    // Балюстрада на крыше и классический карниз
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(bx - 6, topY + 14, bw + 12, 8);
    for (let rx = bx; rx < bx + bw; rx += 18) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(rx + 4, topY + 2, 6, 12);
    }

    // Объёмная крышная вывеска «АВТОВОКЗАЛ • Г. АРТЁМ»
    ctx.fillStyle = '#0F172A';
    ctx.beginPath(); ctx.roundRect(bx + bw * 0.22, topY - 22, bw * 0.56, 26, 6); ctx.fill();
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('АВТОВОКЗАЛ • Г. АРТЁМ', bx + bw * 0.5, topY - 5);

    // Вертикальные пилястры, арочные окна и кондиционеры на фасаде
    const winCol = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#1E3A8A';
    for (let px = bx + 18; px < bx + bw - 24; px += 74) {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(px, topY + 22, 12, bh - 22);
      if (px + 48 < bx + bw - 20) {
        ctx.fillStyle = winCol;
        ctx.fillRect(px + 20, topY + 38, 36, 44);
        ctx.fillRect(px + 20, topY + 102, 36, 44);
        // Наружный блок кондиционера под окном
        ctx.fillStyle = '#CBD5E1'; ctx.fillRect(px + 24, topY + 86, 20, 11);
      }
    }

    // Парадный вход в Автовокзал
    const doorX = bx + bw * 0.44;
    VL_BANK_STREET.drawGlassDoor(ctx, doorX, groundY - 76, 64, 76, 'В АВТОВОКЗАЛ [E]', '#0284C7');

    // 2. Справа: стоянка рейсовых автобусов АТП Артёма и стела с кольцом
    const busX = bx + bw + 135;
    if (busX < w - 70) {
      this.drawBusDetailed(ctx, busX, groundY - 24, 0.92, -1, '107', 'ВЛАДИВОСТОК', false);
    }

    if (season === 'winter') {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx - 6, topY + 11, bw + 12, 4);
    }

    VL_SCENE.drawBrickGround(ctx, w, groundY, roadY - groundY, season);
    VL_SCENE.peds.filter(p => !p.indoor).forEach(p => VL_SCENE.drawNpcPed(ctx, p, groundY + 12));
    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B'; ctx.fillRect(0, roadY, w, 76);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 38); ctx.lineTo(w, roadY + 38); ctx.stroke(); ctx.setLineDash([]);
    VL_SCENE.cars.forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY, tod));
  },
  drawHall: function(ctx, w, h) {
    const floorY = h * 0.74;
    ctx.fillStyle = '#F1F5F9'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(0, floorY - 88, w, 8);
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(0, floorY, w, h - floorY);

    // Выход на перроны слева
    VL_BANK_STREET.drawGlassDoor(ctx, 26, floorY - 112, 76, 112, 'НА ПЕРРОНЫ [E]', '#0284C7');

    // Большое электронное табло междугородних рейсов Приморского края
    const boardX = w * 0.25;
    const boardW = Math.min(340, w * 0.34);
    ctx.fillStyle = '#090D16'; ctx.fillRect(boardX, 34, boardW, 92);
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2; ctx.strokeRect(boardX, 34, boardW, 92);
    ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'left';
    ctx.fillText('№107 АРТЁМ — ВЛАДИВОСТОК   КАЖДЫЕ 6 МИН', boardX + 10, 56);
    ctx.fillText('№15  ВОКЗАЛ — ЗЕЛЁНЫЙ УГОЛ КАЖДЫЕ 7 МИН', boardX + 10, 76);
    ctx.fillText('№54  ВОКЗАЛ — СНЕГОВАЯ СТО КАЖДЫЕ 8 МИН', boardX + 10, 96);
    ctx.fillStyle = '#4ADE80';
    ctx.fillText('ПОСАДКА НА ПЕРРОНАХ №1–3 ОТКРЫТА', boardX + 10, 115);

    // Скамьи ожидания в зале
    VL_BANK_STREET.drawSofa(ctx, boardX + 20, floorY, 96, '#1E3A8A');
    VL_BANK_STREET.drawSofa(ctx, boardX + 140, floorY, 96, '#1E3A8A');

    // Стойка Диспетчера АТП и Отдела кадров водителей автобусов справа
    const dx = w - 235;
    VL_PLAZA_INTERIORS.drawBusinessWoman(ctx, dx + 95, floorY - 12);
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.roundRect(dx, floorY - 56, 190, 56, 6); ctx.fill();
    ctx.fillStyle = '#0284C7'; ctx.fillRect(dx, floorY - 56, 190, 8);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ДИСПЕТЧЕР АТП • РАБОТА [E]', dx + 95, floorY - 24);
  },

  render: function(ctx, w, h) {
    VL_SCENE.updateTraffic(w);
    if (VL_STATE.location === 'artem_bus_station') this.drawStreet(ctx, w, h);
    else if (VL_STATE.location === 'artem_bus_hall') this.drawHall(ctx, w, h);
  }
};

if (window.VL_TAXI && typeof VL_TAXI.registerDestination === 'function') {
  VL_TAXI.registerDestination(VL_ARTEM_STATION.routeMeta);
}
