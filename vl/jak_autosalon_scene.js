window.VL_JAK_SCENE = {
  routeMeta: {
    id: 'jak_autosalon_street',
    name: 'Автосалон «JAK» (Трасса Владивосток — Артём)',
    price: 580,
    spawnX: 310,
    walkMins: 75,
    walkEnergy: 46,
    walkSatiety: 28,
    carParkingX: 690,
    roadLaneY: 62
  },

  podiumCars: [
    { id: 'mb_g63', label: 'G-CLASS AMG', glow: '#EF4444' },
    { id: 'toyota_lc300', label: 'LAND CRUISER 300', glow: '#38BDF8' },
    { id: 'range_rover', label: 'RANGE ROVER', glow: '#E2E8F0' },
    { id: 'porsche_cayenne', label: 'PORSCHE CAYENNE', glow: '#F97316' },
    { id: 'lambo_urus', label: 'LAMBORGHINI URUS', glow: '#FACC15' }
  ],

  drawSkyscraperHorizon: function(ctx, w, topY, tod) {
    // Современный деловой город с небоскрёбами на дальнем плане (вместо моста, строго по ТЗ)
    const towers = [
      { rx: 0.03, tw: 46, th: 118 }, { rx: 0.09, tw: 38, th: 92 },
      { rx: 0.16, tw: 54, th: 145 }, { rx: 0.24, tw: 42, th: 108 },
      { rx: 0.56, tw: 48, th: 132 }, { rx: 0.64, tw: 60, th: 162 },
      { rx: 0.74, tw: 44, th: 115 }, { rx: 0.82, tw: 56, th: 148 },
      { rx: 0.91, tw: 48, th: 104 }
    ];
    towers.forEach((t, idx) => {
      const tx = w * t.rx;
      const ty = topY - t.th + 14;
      const g = ctx.createLinearGradient(tx, ty, tx + t.tw, topY);
      g.addColorStop(0, tod === 'night' ? '#0F172A' : '#1E3A8A');
      g.addColorStop(1, tod === 'night' ? '#1E293B' : '#334155');
      ctx.fillStyle = g;
      ctx.fillRect(tx, ty, t.tw, t.th);
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1; ctx.strokeRect(tx, ty, t.tw, t.th);
      // Световая сетка окон небоскрёбов
      ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? 'rgba(254, 240, 138, 0.72)' : 'rgba(186, 230, 253, 0.42)';
      for (let wy = ty + 8; wy < topY - 12; wy += 10) {
        for (let wx = tx + 6; wx < tx + t.tw - 8; wx += 9) {
          if ((wx + wy + idx) % 3 !== 0) ctx.fillRect(wx, wy, 5, 6);
        }
      }
      // Авиационные сигнальные огни на крышах высоток
      if (idx % 2 === 0) {
        ctx.fillStyle = '#EF4444';
        ctx.beginPath(); ctx.arc(tx + t.tw * 0.5, ty - 4, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    });
  },
  drawJak3DEmblem: function(ctx, x, y, text, scale) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.font = '900 italic 22px "Arial Black", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#082F49';
    ctx.fillText(text, 2.5, 2.5);
    const metal = ctx.createLinearGradient(0, -18, 0, 4);
    metal.addColorStop(0, '#FFFFFF');
    metal.addColorStop(0.5, '#E2E8F0');
    metal.addColorStop(1, '#94A3B8');
    ctx.fillStyle = metal;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  },

  drawJakBuildingExterior: function(ctx, w, groundY, season, tod) {
    // 1-в-1 архитектура автосалона JAK по присланному фото
    const bx = 42;
    const bw = Math.min(640, w * 0.68);
    const bh = 212;
    const topY = groundY - bh;

    // Правое тёмно-графитовое крыло сервиса/офисов (справа на фото)
    const wingW = 140;
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(bx + bw - 10, topY + 34, wingW, bh - 34);
    ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#38BDF8';
    for (let wy = topY + 52; wy < groundY - 36; wy += 36) {
      for (let wx = bx + bw + 8; wx < bx + bw + wingW - 18; wx += 26) {
        ctx.fillRect(wx, wy, 18, 22);
      }
    }

    // Левый боковой фасад в перспективе с адресной табличкой «128» (как на фото)
    ctx.fillStyle = '#0E7490';
    ctx.beginPath();
    ctx.moveTo(bx - 28, topY + 14); ctx.lineTo(bx, topY);
    ctx.lineTo(bx, topY + 36); ctx.lineTo(bx - 28, topY + 46);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#164E63';
    ctx.beginPath();
    ctx.moveTo(bx - 28, topY + 46); ctx.lineTo(bx, topY + 36);
    ctx.lineTo(bx, groundY); ctx.lineTo(bx - 28, groundY - 10);
    ctx.closePath(); ctx.fill();
    // Синяя табличка с номером дома 128
    ctx.fillStyle = '#1D4ED8'; ctx.fillRect(bx - 22, topY + 95, 18, 13);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1; ctx.strokeRect(bx - 22, topY + 95, 18, 13);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('128', bx - 13, topY + 104);
    // Верхний фирменный бирюзово-синий композитный фриз «JAK» и «JAK MOTORS» (1-в-1 по фото)
    const friezeG = ctx.createLinearGradient(bx, topY, bx + bw, topY + 38);
    friezeG.addColorStop(0, '#0284C7');
    friezeG.addColorStop(0.55, '#0369A1');
    friezeG.addColorStop(1, '#0F172A');
    ctx.fillStyle = friezeG;
    ctx.fillRect(bx, topY, bw, 38);
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, topY, bw, 38);

    this.drawJak3DEmblem(ctx, bx + 22, topY + 27, 'JAK', 1.15);
    this.drawJak3DEmblem(ctx, bx + bw * 0.56, topY + 26, 'JAK MOTORS', 0.62);

    // Огромный панорамный стеклянный фасад шоурума с металлической сеткой переплётов
    const glassY = topY + 38;
    const glassH = bh - 38;
    const glassG = ctx.createLinearGradient(bx, glassY, bx + bw, groundY);
    glassG.addColorStop(0, (tod === 'night' || tod === 'sunset') ? '#1E3A8A' : '#475569');
    glassG.addColorStop(0.5, (tod === 'night' || tod === 'sunset') ? '#0284C7' : '#64748B');
    glassG.addColorStop(1, '#1E293B');
    ctx.fillStyle = glassG;
    ctx.fillRect(bx, glassY, bw * 0.82, glassH);

    // Светлая матовая витрина в левом нижнем углу (как на фото)
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.fillRect(bx + 4, groundY - 62, 92, 60);

    // Внутри сквозь панорамное стекло видны силуэты автомобилей и освещение шоурума
    if (window.VL_JAK_CARS) {
      VL_JAK_CARS.drawDetailedCar(ctx, 'mb_g63', bx + 165, groundY - 22, 0.58, 1);
      VL_JAK_CARS.drawDetailedCar(ctx, 'lambo_urus', bx + 275, groundY - 22, 0.58, -1);
    }

    // Сетка фасадных стеклопакетов
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.6;
    for (let gx = bx; gx <= bx + bw * 0.82; gx += 32) {
      ctx.beginPath(); ctx.moveTo(gx, glassY); ctx.lineTo(gx, groundY); ctx.stroke();
    }
    for (let gy = glassY; gy <= groundY; gy += 28) {
      ctx.beginPath(); ctx.moveTo(bx, gy); ctx.lineTo(bx + bw * 0.82, gy); ctx.stroke();
    }

    // Правая секция с чёрной рамой и панорамными воротами выдачи авто
    const bayX = bx + bw * 0.82;
    const bayW = bw * 0.18;
    ctx.fillStyle = '#0F172A'; ctx.fillRect(bayX, glassY, bayW, glassH);
    ctx.fillStyle = '#334155'; ctx.fillRect(bayX + 6, glassY + 8, bayW - 12, glassH - 12);

    // Современная стеклянная входная дверь (вход по E / Enter)
    const doorX = bx + bw * 0.64;
    VL_BANK_STREET.drawGlassDoor(ctx, doorX, groundY - 66, 54, 66, 'ВХОД JAK [E]', '#0284C7');

    // Фирменный чёрно-жёлтый полосатый бордюр вдоль всего фасада (1-в-1 как на фото!)
    for (let cx = bx - 26; cx < bx + bw; cx += 24) {
      ctx.fillStyle = (Math.floor(cx / 24) % 2 === 0) ? '#FACC15' : '#0F172A';
      ctx.fillRect(cx, groundY - 5, 24, 5);
    }

    if (season === 'winter') {
      ctx.fillStyle = '#F8FAFC'; ctx.fillRect(bx, topY - 4, bw, 4);
    }
  },
  drawStreet: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);

    const groundY = h * 0.56;
    const parkY = groundY + 18;
    const roadY = h - 76;

    // 1. Современный город с небоскрёбами на дальнем плане (вместо моста)
    this.drawSkyscraperHorizon(ctx, w, groundY, tod);

    // 2. Экстерьер автосалона «JAK» 1-в-1 по фото
    this.drawJakBuildingExterior(ctx, w, groundY, season, tod);

    // 3. Площадка и парковка перед автосалоном (здесь спавнятся купленные авто!)
    VL_SCENE.drawBrickGround(ctx, w, groundY, roadY - groundY, season);

    // Парковочная разметка под углом и табличка «ПАРКОВКА КЛИЕНТОВ JAK»
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
    for (let sx = 75; sx < w - 130; sx += 145) {
      ctx.beginPath();
      ctx.moveTo(sx, parkY + 6); ctx.lineTo(sx + 125, parkY + 6);
      ctx.lineTo(sx + 108, parkY + 46); ctx.lineTo(sx - 17, parkY + 46);
      ctx.closePath(); ctx.stroke();
    }

    // Спавн всех купленных игроком автомобилей на парковке ниже автосалона (1-в-1 как реальные!)
    const myCars = VL_STATE.cars || [];
    myCars.forEach((car, idx) => {
      if (idx > 5) return;
      const slotX = 132 + idx * 145;
      if (window.VL_JAK_CARS) {
        VL_JAK_CARS.drawDetailedCar(ctx, car.modelId || 'toyota_lc300', slotX, parkY + 24, 0.96, 1, car.plate || 'ТРАНЗИТ 125');
      }
    });

    // Живые пешеходы на тротуаре у автосалона
    VL_SCENE.peds.filter(p => !p.indoor).forEach(p => VL_SCENE.drawNpcPed(ctx, p, groundY + 10));

    // 4. Загородное шоссе Владивосток — Артём в самом низу с отбойником и живым трафиком
    ctx.fillStyle = '#64748B'; ctx.fillRect(0, roadY - 7, w, 4);
    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
    ctx.fillRect(0, roadY, w, 76);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([28, 18]); ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, roadY + 38); ctx.lineTo(w, roadY + 38); ctx.stroke();
    ctx.setLineDash([]);
    VL_SCENE.cars.forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY, tod));
  },
  drawInterior: function(ctx, w, h) {
    const floorY = h * 0.74;
    const tod = VL_WORLD.getTimeOfDay();

    // Глянцевый керамогранитный пол шоурума с отражениями
    ctx.fillStyle = '#0F172A'; ctx.fillRect(0, 0, w, floorY);
    const flG = ctx.createLinearGradient(0, floorY, 0, h);
    flG.addColorStop(0, '#CBD5E1'); flG.addColorStop(1, '#94A3B8');
    ctx.fillStyle = flG; ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)'; ctx.lineWidth = 1;
    for (let fx = 0; fx < w; fx += 64) {
      ctx.beginPath(); ctx.moveTo(fx, floorY); ctx.lineTo(fx, h); ctx.stroke();
    }

    // Панорамные окна во всю стену слева и по центру с видом на город с небоскрёбами
    const panW = Math.max(360, w - 310);
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, tod === 'night' ? '#020617' : '#0284C7');
    sky.addColorStop(1, tod === 'night' ? '#0F172A' : '#BAE6FD');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, panW, floorY);
    this.drawSkyscraperHorizon(ctx, panW, floorY, tod);

    // Металлическая сетка панорамных рам и потолочные трековые светильники
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 3;
    for (let px = 0; px <= panW; px += 76) {
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, floorY); ctx.stroke();
    }
    for (let py = 0; py <= floorY; py += 58) {
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(panW, py); ctx.stroke();
    }

    // Дверь выхода слева
    VL_BANK_STREET.drawGlassDoor(ctx, 24, floorY - 112, 74, 112, 'ВЫХОД НА ТРАССУ [E]', '#0284C7');

    // 5 круглых подиумов с неоновой подсветкой и шоу-карами (Гелик, LC300, Range Rover, Cayenne, Urus)
    const areaStart = 128;
    const areaW = panW - areaStart - 20;
    const step = areaW / 5;
    this.podiumCars.forEach((pc, i) => {
      const cx = areaStart + step * (i + 0.5);
      const isUpper = i % 2 === 1;
      const py = isUpper ? floorY - 14 : floorY + 26;
      const sc = isUpper ? 0.84 : 0.96;

      // Неоновая подсветка под круглым подиумом
      const glow = ctx.createRadialGradient(cx, py + 18, 6, cx, py + 18, 64 * sc);
      glow.addColorStop(0, pc.glow);
      glow.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.ellipse(cx, py + 20, 64 * sc, 14 * sc, 0, 0, Math.PI * 2); ctx.fill();

      // Круглый белый подиум со светодиодным кольцом
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath(); ctx.ellipse(cx, py + 16, 56 * sc, 11 * sc, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = pc.glow; ctx.lineWidth = 2.5; ctx.stroke();

      if (window.VL_JAK_CARS) {
        VL_JAK_CARS.drawDetailedCar(ctx, pc.id, cx, py - 4, sc, i % 2 === 0 ? 1 : -1);
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(cx - 42, py + 23, 84, 13);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(pc.label, cx, py + 32);
    });
    // В конце справа: современная белая стена с вставными 3D-панелями и LED-подсветкой (строго по ТЗ)
    const wallX = panW;
    const wallW = w - panW;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(wallX, 0, wallW, floorY);

    // Рельефные вставные панели и вертикальные бирюзовые LED-полосы
    for (let px = wallX + 18; px < w - 24; px += 64) {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(px, 24, 52, floorY - 40);
      ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1.5;
      ctx.strokeRect(px, 24, 52, floorY - 40);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(px - 3, 28, 3, floorY - 48);
    }

    // Объёмный логотип автосалона «JAK MOTORS» на белой стене
    this.drawJak3DEmblem(ctx, wallX + 34, 68, 'JAK MOTORS', 0.92);

    // Менеджер автосалона и современная стойка кассы с компьютером, каталогами и растением
    const deskX = wallX + 36;
    const deskW = Math.max(185, wallW - 64);
    VL_PLAZA_INTERIORS.drawBusinessWoman(ctx, deskX + deskW * 0.5, floorY - 12);

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.roundRect(deskX, floorY - 56, deskW, 56, 6); ctx.fill();
    ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(deskX + 10, floorY - 34, deskW - 20, 4);

    // Монитор рабочего компьютера менеджера, подставка с буклетами и кашпо
    ctx.fillStyle = '#0F172A'; ctx.fillRect(deskX + 24, floorY - 82, 34, 22);
    ctx.fillStyle = '#38BDF8'; ctx.fillRect(deskX + 27, floorY - 79, 28, 16);
    ctx.fillStyle = '#475569'; ctx.fillRect(deskX + 38, floorY - 60, 6, 4);
    ctx.fillStyle = '#FACC15'; ctx.fillRect(deskX + deskW - 48, floorY - 70, 22, 14);
    VL_BANK_STREET.drawPlantPhoto3(ctx, w - 26, floorY, 0.85);

    ctx.fillStyle = '#0F172A'; ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ПОКУПКА АВТО • КАССА [E]', deskX + deskW * 0.5, floorY - 16);
  },

  render: function(ctx, w, h) {
    VL_SCENE.updateTraffic(w);
    const loc = VL_STATE.location;
    if (loc === 'jak_autosalon_street') this.drawStreet(ctx, w, h);
    else if (loc === 'jak_autosalon_interior') this.drawInterior(ctx, w, h);
  }
};

if (window.VL_TAXI && typeof VL_TAXI.registerDestination === 'function') {
  VL_TAXI.registerDestination(VL_JAK_SCENE.routeMeta);
}
