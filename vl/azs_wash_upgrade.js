(function() {
  if (!window.VL_AZS_WASH) return;

  // 1. Отрисовка компактной сверхдетализированной Автомойки на 2 поста
  VL_AZS_WASH.drawDetailedCarWash = function(ctx, wx, ww, groundY, season, tod) {
    const hgt = 152;
    const topY = groundY - hgt;
    const bayW = (ww - 36) / 2;

    // Несущий каркас, задняя плиточная стена и мокрый блестящий пол боксов
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(wx, topY + 26, ww, hgt - 26);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(wx + 6, groundY - 8, ww - 12, 8);

    // Верхний фирменный фриз автомойки с объёмной вывеской и светодиодной лентой
    const roofG = ctx.createLinearGradient(wx, topY, wx + ww, topY + 28);
    roofG.addColorStop(0, '#0369A1');
    roofG.addColorStop(0.5, '#0284C7');
    roofG.addColorStop(1, '#0C4A6E');
    ctx.fillStyle = roofG;
    ctx.beginPath();
    ctx.roundRect(wx - 4, topY, ww + 8, 28, [6, 6, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(wx - 4, topY + 26, ww + 8, 2.5);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 10.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('АВТОМОЙКА 24/7 • САМООБСЛУЖИВАНИЕ', wx + ww * 0.5, topY + 18);

    // Отрисовка 2 моечных постов (Пост №1 — моется клиентское авто, Пост №2 — пост игрока)
    for (let b = 0; b < 2; b++) {
      const bx = wx + 12 + b * (bayW + 12);
      const by = topY + 34;
      const bh = hgt - 34;

      // Облицовка стен поста светлой влагостойкой плиткой
      ctx.fillStyle = '#334155';
      ctx.fillRect(bx, by, bayW, bh);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1;
      for (let py = by + 16; py < groundY; py += 16) {
        ctx.beginPath(); ctx.moveTo(bx, py); ctx.lineTo(bx + bayW, py); ctx.stroke();
      }
      // Потолочная поворотная консоль (пантограф) и шланг высокого давления
      const boomX = bx + bayW * 0.5;
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(boomX, by);
      ctx.lineTo(boomX, by + 12);
      ctx.lineTo(boomX + (b === 0 ? -18 : 16), by + 18);
      ctx.stroke();
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(boomX + (b === 0 ? -18 : 16), by + 18);
      ctx.quadraticCurveTo(boomX + (b === 0 ? -24 : 22), by + 44, boomX + (b === 0 ? -12 : 10), by + 64);
      ctx.stroke();

      // Дренажная решётка стока воды на полу бокса
      ctx.fillStyle = '#090D16';
      ctx.fillRect(bx + 14, groundY - 4, bayW - 28, 4);

      if (b === 0 && window.VL_JAK_CARS) {
        // Пост №1: клиентский автомобиль в процессе мойки с белой пеной
        VL_JAK_CARS.drawDetailedCar(ctx, 'bmw_3', bx + bayW * 0.5, groundY - 18, 0.72, 1, 'М 412 ОК 125');
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.beginPath();
        ctx.ellipse(bx + bayW * 0.5 - 8, groundY - 22, 18, 6, -0.1, 0, Math.PI * 2);
        ctx.ellipse(bx + bayW * 0.5 + 14, groundY - 19, 14, 5, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Полупрозрачные синие брызгозащитные шторки по краям боксов
      ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.fillRect(bx, by, 7, bh);
      ctx.fillRect(bx + bayW - 7, by, 7, bh);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, bayW, bh);
    }

    // Терминал оплаты автомойки между боксами и табличка [E] над Постом №2
    const termX = wx + ww * 0.5 - 6;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(termX, groundY - 58, 12, 58);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(termX + 2, groundY - 52, 8, 12);

    const post2Center = wx + 12 + bayW + 12 + bayW * 0.5;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(post2Center - 52, groundY - 94, 104, 15);
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 8px sans-serif';
    ctx.fillText('ПОМЫТЬ АВТО [E]', post2Center, groundY - 83);

    if (season === 'winter') {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(wx - 4, topY - 4, ww + 8, 4);
    }
  };
  // 2. Пересборка сцены АЗС + компактной Автомойки + гарантированная отрисовка остановки справа
  VL_AZS_WASH.drawStreet = function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);

    const groundY = h * 0.62;
    const roadY = h - 76;

    // АЗС «ННК» слева (компактная ширина 38% экрана)
    const ax = 28;
    const aw = Math.min(365, w * 0.38);
    const topY = groundY - 192;

    ctx.fillStyle = '#1E293B'; ctx.fillRect(ax + 14, topY + 52, aw * 0.54, 140);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(ax + 22, topY + 84, aw * 0.44, 52);
    ctx.fillStyle = '#15803D'; ctx.fillRect(ax + 14, topY + 52, aw * 0.54, 18);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 8.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('МИНИМАРКЕТ АЗС 24/7', ax + 14 + aw * 0.27, topY + 64);

    ctx.fillStyle = '#15803D'; ctx.fillRect(ax, topY, aw, 26);
    ctx.fillStyle = '#DC2626'; ctx.fillRect(ax, topY + 26, aw, 6);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 14px sans-serif';
    ctx.fillText('АЗС «ННК» • ПРИМОРЬЕ', ax + aw * 0.5, topY + 18);

    [ax + aw * 0.68, ax + aw - 32].forEach((px, idx) => {
      ctx.fillStyle = '#E2E8F0'; ctx.fillRect(px - 5, topY + 32, 10, 160);
      ctx.fillStyle = '#0F172A'; ctx.fillRect(px - 16, groundY - 62, 32, 62);
      ctx.fillStyle = idx === 0 ? '#22C55E' : '#EF4444';
      ctx.fillRect(px - 12, groundY - 56, 24, 15);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 7px sans-serif';
      ctx.fillText(idx === 0 ? 'АИ-95' : 'АИ-98', px, groundY - 46);
    });
    ctx.fillStyle = '#0F172A'; ctx.fillRect(ax + aw * 0.60, groundY - 90, 104, 15);
    ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 8px sans-serif';
    ctx.fillText('ЗАПРАВКА АВТО [E]', ax + aw * 0.60 + 52, groundY - 80);

    // Компактная Автомойка по центру (оставляет справа свободную площадку под автобусную остановку!)
    const wx = ax + aw + 22;
    const ww = Math.min(280, Math.max(210, w * 0.28));
    this.drawDetailedCarWash(ctx, wx, ww, groundY, season, tod);

    // Пена и струи воды при мойке авто игрока
    if (this.washAnimTicks > 0) {
      this.washAnimTicks--;
      for (let i = 0; i < 6; i++) {
        this.foamParticles.push({
          x: wx + ww * 0.55 + Math.random() * (ww * 0.38),
          y: groundY - 110 + Math.random() * 55,
          vy: 1.6 + Math.random() * 2,
          r: 4 + Math.random() * 5,
          a: 0.92
        });
      }
    }
    for (let i = this.foamParticles.length - 1; i >= 0; i--) {
      const fp = this.foamParticles[i];
      fp.y += fp.vy; fp.a -= 0.025;
      ctx.fillStyle = `rgba(240, 249, 255, ${Math.max(0, fp.a)})`;
      ctx.beginPath(); ctx.arc(fp.x, fp.y, fp.r, 0, Math.PI * 2); ctx.fill();
      if (fp.a <= 0 || fp.y > groundY) this.foamParticles.splice(i, 1);
    }

    // Тротуар, живые пешеходы, дорога и трафик
    VL_SCENE.drawBrickGround(ctx, w, groundY, roadY - groundY, season);
    VL_SCENE.peds.filter(p => !p.indoor).forEach(p => VL_SCENE.drawNpcPed(ctx, p, groundY + 12));
    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B'; ctx.fillRect(0, roadY, w, 76);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 38); ctx.lineTo(w, roadY + 38); ctx.stroke(); ctx.setLineDash([]);
    VL_SCENE.cars.forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY, tod));

    // Обязательная отрисовка павильона автобусной остановки справа ПОВЕРХ фона!
    if (window.VL_BUS_NETWORK) {
      VL_BUS_NETWORK.registerStop('azs_wash_street', { title: 'Ост. «АЗС ННК / Мойка»', xRatio: 0.88 });
      VL_BUS_NETWORK.drawPhysicalBusStop(ctx, w, h);
      VL_BUS_NETWORK.updateAndDrawBusArrival(ctx, w, h);
    }
  };

  // 3. Обновляем координаты взаимодействия [E / Enter] под компактную автомойку
  VL_AZS_WASH.getNearbyAction = function(w) {
    if (VL_STATE.location !== 'azs_wash_street') return null;
    const px = VL_STATE.player.x;
    const aw = Math.min(365, w * 0.38);
    const pumpX = 28 + aw * 0.60 + 52;
    const wx = 28 + aw + 22;
    const ww = Math.min(280, Math.max(210, w * 0.28));
    const bayW = (ww - 36) / 2;
    const post2Center = wx + 12 + bayW + 12 + bayW * 0.5;

    if (Math.abs(px - pumpX) < 80) {
      return { label: 'АЗС «ННК» — Заправить автомобиль до полного [E / Enter]', action: () => this.refuelActiveCar() };
    }
    if (Math.abs(px - post2Center) < 75) {
      return { label: 'Автомойка (Пост №2) — Комплексная мойка кузова (950 ₽) [E / Enter]', action: () => this.washActiveCar() };
    }
    return null;
  };
})();
