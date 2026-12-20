window.VL_STO_SCENE = {
  routeMeta: {
    id: 'sto_street',
    name: 'СТО «ГИПЕР АВТО» (ул. Снеговая)',
    price: 310,
    spawnX: 290,
    walkMins: 38,
    walkEnergy: 24,
    walkSatiety: 15,
    carParkingX: 690,
    roadLaneY: 60
  },
  sparks: [],

  draw3DLogo: function(ctx, cx, y, text, scale) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, y);
    ctx.scale(s, s);
    ctx.font = '900 italic 18px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#090D16';
    ctx.fillText(text, 2.5, 2.5);
    const grd = ctx.createLinearGradient(0, -15, 0, 4);
    grd.addColorStop(0, '#FDBA74');
    grd.addColorStop(0.5, '#F97316');
    grd.addColorStop(1, '#C2410C');
    ctx.fillStyle = grd;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  },

  drawLiftAndCar: function(ctx, x, floorY, liftH, carModelId, carColor, carAccent, plate) {
    // Мощный двухстоечный гидравлический подъёмник СТО
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(x - 54, floorY - 168, 10, 168);
    ctx.fillRect(x + 44, floorY - 168, 10, 168);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x - 58, floorY - 6, 18, 6);
    ctx.fillRect(x + 40, floorY - 6, 18, 6);
    // Верхняя перемычка синхронизации тросов
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 54, floorY - 168, 108, 6);

    // Лапы подъёмника на высоте liftH
    const armY = floorY - 18 - liftH;
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x - 50, armY, 100, 5);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x - 36, armY - 3, 12, 3);
    ctx.fillRect(x + 24, armY - 3, 12, 3);

    if (carModelId && window.VL_JAK_CARS) {
      VL_JAK_CARS.drawDetailedCar(ctx, {
        ...VL_JAK_CARS.getById(carModelId),
        color: carColor || '#38BDF8',
        accent: carAccent || '#0F172A'
      }, x, armY - 26, 0.96, 1, plate || 'СЕРВИС 125');
    }
  },
  drawStreet: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);

    const groundY = h * 0.62;
    const roadY = h - 76;

    // 1. Основное здание автосервисного комплекса «ГИПЕР АВТО СЕРВИС»
    const bx = 34;
    const bw = Math.min(650, w * 0.68);
    const bh = 216;
    const topY = groundY - bh;

    // Графитовый композитный фасад с вертикальными рёбрами
    const wallG = ctx.createLinearGradient(bx, topY, bx, groundY);
    wallG.addColorStop(0, '#1E293B');
    wallG.addColorStop(1, '#0F172A');
    ctx.fillStyle = wallG;
    ctx.fillRect(bx, topY, bw, bh);

    // Яркий оранжево-белый фирменный пояс и объёмная 3D-вывеска
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(bx, topY, bw, 40);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(bx, topY + 40, bw, 6);
    this.draw3DLogo(ctx, bx + bw * 0.5, topY + 27, 'СТО «ГИПЕР АВТО» • ТЮНИНГ И РЕМОНТ', 0.92);

    // 3 панорамных секционных ворот ремонтных боксов с остеклением
    const bayW = (bw - 150) / 3;
    for (let i = 0; i < 3; i++) {
      const gx = bx + 18 + i * (bayW + 12);
      const gy = topY + 64;
      const gh = groundY - gy;
      ctx.fillStyle = '#090D16';
      ctx.fillRect(gx - 3, gy - 3, bayW + 6, gh + 3);
      // Секции ворот
      for (let sy = gy; sy < groundY - 8; sy += 24) {
        ctx.fillStyle = i === 0 ? '#334155' : '#1E293B';
        ctx.fillRect(gx, sy, bayW, 21);
        // Стеклянные окошки в секциях ворот
        ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#38BDF8';
        ctx.fillRect(gx + 10, sy + 5, bayW * 0.36, 11);
        ctx.fillRect(gx + bayW * 0.54, sy + 5, bayW * 0.36, 11);
      }
      // Чёрно-жёлтые отбойники по бокам ворот
      for (let by = gy + 20; by < groundY; by += 16) {
        ctx.fillStyle = (Math.floor(by / 16) % 2 === 0) ? '#FACC15' : '#0F172A';
        ctx.fillRect(gx - 4, by, 4, 16);
        ctx.fillRect(gx + bayW, by, 4, 16);
      }
      ctx.fillStyle = '#0F172A'; ctx.fillRect(gx + bayW * 0.5 - 32, gy - 17, 64, 14);
      ctx.fillStyle = i === 0 ? '#4ADE80' : '#FACC15';
      ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(i === 0 ? 'БОКС №1 [E]' : `БОКС №${i + 1}`, gx + bayW * 0.5, gy - 7);
    }
    // Стеклянная входная дверь в приёмку СТО справа от боксов
    const doorX = bx + bw - 88;
    VL_BANK_STREET.drawGlassDoor(ctx, doorX, groundY - 72, 58, 72, 'ПРИЁМКА [E]', '#EA580C');

    // Павильон шиномонтажа и стеллаж с автомобильными покрышками справа от здания
    const shX = bx + bw + 22;
    const shW = Math.max(180, w - shX - 24);
    ctx.fillStyle = '#334155';
    ctx.fillRect(shX, groundY - 118, shW, 118);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(shX, groundY - 118, shW, 22);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ШИНОМОНТАЖ 24/7', shX + shW * 0.5, groundY - 103);

    // Стопки шин и дисков у шиномонтажа
    for (let tx = shX + 16; tx < shX + shW - 24; tx += 34) {
      for (let ty = 0; ty < 4; ty++) {
        ctx.fillStyle = '#090D16';
        ctx.beginPath(); ctx.ellipse(tx, groundY - 6 - ty * 9, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.2; ctx.stroke();
      }
    }

    if (season === 'winter') {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(bx, topY - 4, bw, 4);
      ctx.fillRect(shX, groundY - 122, shW, 4);
    }

    // Тротуар, пешеходы и загородная дорога с живым трафиком
    VL_SCENE.drawBrickGround(ctx, w, groundY, roadY - groundY, season);
    VL_SCENE.peds.filter(p => !p.indoor).forEach(p => VL_SCENE.drawNpcPed(ctx, p, groundY + 12));

    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
    ctx.fillRect(0, roadY, w, 76);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 38); ctx.lineTo(w, roadY + 38); ctx.stroke();
    ctx.setLineDash([]);
    VL_SCENE.cars.forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY, tod));
  },
  drawInterior: function(ctx, w, h) {
    const floorY = h * 0.74;

    // Индустриальные стены ремзоны и наливной полимерный пол с разметкой
    ctx.fillStyle = '#1E293B'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#EA580C'; ctx.fillRect(0, floorY - 76, w, 8);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, floorY - 68, w, 68);
    ctx.fillStyle = '#475569'; ctx.fillRect(0, floorY, w, h - floorY);

    // Светодиодные линейные светильники под потолком
    for (let lx = 80; lx < w - 80; lx += 190) {
      ctx.fillStyle = '#0F172A'; ctx.fillRect(lx, 18, 120, 8);
      ctx.fillStyle = '#E0F2FE'; ctx.fillRect(lx + 4, 24, 112, 4);
    }

    // Выход на улицу слева
    VL_BANK_STREET.drawGlassDoor(ctx, 24, floorY - 112, 74, 112, 'ВЫХОД НА УЛИЦУ [E]', '#EA580C');

    // Стеллажи с маслами, фильтрами, литыми дисками и красная инструментальная тележка
    ctx.fillStyle = '#0F172A'; ctx.fillRect(118, floorY - 148, 86, 148);
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = '#64748B'; ctx.fillRect(122, floorY - 122 + r * 32, 78, 3);
      ['#FACC15', '#38BDF8', '#EF4444', '#22C55E'].forEach((c, idx) => {
        ctx.fillStyle = c; ctx.fillRect(126 + idx * 18, floorY - 138 + r * 32, 12, 16);
      });
    }
    // Красная тележка механика с инструментами
    ctx.fillStyle = '#DC2626'; ctx.fillRect(216, floorY - 64, 54, 58);
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.5;
    for (let dy = 0; dy < 4; dy++) ctx.strokeRect(220, floorY - 58 + dy * 12, 46, 10);

    // Подъёмник №1: автомобиль игрока (если заехал в бокс) или свободный пост
    const activeCar = VL_STATE.cars.find(c => c.uid === VL_STO_LOGIC.serviceCarUid) || VL_STATE.cars[0];
    if (activeCar) {
      this.drawLiftAndCar(ctx, w * 0.42, floorY, 18, activeCar.modelId, activeCar.color, activeCar.accent, activeCar.plate || 'СЕРВИС 125');
    } else {
      this.drawLiftAndCar(ctx, w * 0.42, floorY, 0, null);
    }

    // Подъёмник №2: поднятый клиентский авто + искры сварки механика
    this.drawLiftAndCar(ctx, w * 0.68, floorY, 54, 'bmw_3', '#1D4ED8', '#0F172A', 'К 777 МР 125');
    if (Math.random() < 0.35) {
      this.sparks.push({ x: w * 0.68 + 18, y: floorY - 64, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3, a: 1 });
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.25; sp.a -= 0.06;
      ctx.fillStyle = `rgba(253, 224, 71, ${Math.max(0, sp.a)})`;
      ctx.fillRect(sp.x, sp.y, 2.5, 2.5);
      if (sp.a <= 0) this.sparks.splice(i, 1);
    }

    // Стойка мастера-приёмщика и диагноста справа
    const mx = w - 195;
    VL_PLAZA_INTERIORS.drawConsultant(ctx, mx + 75, floorY - 12, '#F97316');
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.roundRect(mx, floorY - 56, 155, 56, 5); ctx.fill();
    ctx.fillStyle = '#EA580C'; ctx.fillRect(mx, floorY - 56, 155, 6);
    ctx.fillStyle = '#38BDF8'; ctx.fillRect(mx + 22, floorY - 82, 34, 22);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('МАСТЕР СТО • ТЮНИНГ [E]', mx + 77, floorY - 24);
  },

  render: function(ctx, w, h) {
    VL_SCENE.updateTraffic(w);
    const loc = VL_STATE.location;
    if (loc === 'sto_street') this.drawStreet(ctx, w, h);
    else if (loc === 'sto_interior') this.drawInterior(ctx, w, h);
  }
};

if (window.VL_TAXI && typeof VL_TAXI.registerDestination === 'function') {
  VL_TAXI.registerDestination(VL_STO_SCENE.routeMeta);
}
