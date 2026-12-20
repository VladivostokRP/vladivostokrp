window.VL_AZS_WASH = {
  routeMeta: {
    id: 'azs_wash_street',
    name: 'АЗС «ННК» и Автомойка (Трасса Владивосток — Артём)',
    price: 420,
    spawnX: 320,
    walkMins: 52,
    walkEnergy: 32,
    walkSatiety: 20,
    carParkingX: 250,
    roadLaneY: 60
  },
  washAnimTicks: 0,
  foamParticles: [],

  ensureCarDirt: function(car) {
    if (!car) return;
    if (car.dirt === undefined) car.dirt = 0; // 0..100%
  },

  drawDirtOverlay: function(ctx, x, y, dirtPct, dir) {
    if (dirtPct < 8) return;
    const alpha = Math.min(0.78, (dirtPct / 100) * 0.85);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir || 1, 1);

    // Слой дорожной пыли и брызг на порогах, бамперах и дверях
    ctx.fillStyle = `rgba(92, 64, 51, ${alpha})`;
    ctx.beginPath();
    ctx.roundRect(-58, 6, 116, 12, 4);
    ctx.fill();

    // Брызги грязи из-под передних и задних колёсных арок
    const spots = [
      { sx: -48, sy: 10, rx: 11, ry: 5 },
      { sx: -26, sy: 12, rx: 14, ry: 4.5 },
      { sx: 4, sy: 11, rx: 13, ry: 5 },
      { sx: 30, sy: 10, rx: 12, ry: 5 },
      { sx: -12, sy: 4, rx: 8, ry: 3 },
      { sx: 18, sy: 5, rx: 7, ry: 2.5 }
    ];
    const visibleCount = Math.ceil((dirtPct / 100) * spots.length);
    for (let i = 0; i < visibleCount; i++) {
      const sp = spots[i];
      ctx.beginPath();
      ctx.ellipse(sp.sx, sp.sy, sp.rx, sp.ry, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },
  drawStreet: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);

    const groundY = h * 0.62;
    const roadY = h - 76;

    // 1. Современный комплекс АЗС «ННК» (Нефтегазхолдинг) слева
    const ax = 36;
    const aw = Math.min(410, w * 0.44);
    const topY = groundY - 196;

    // Павильон минимаркета при АЗС
    ctx.fillStyle = '#1E293B'; ctx.fillRect(ax + 18, topY + 54, aw * 0.56, 142);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(ax + 28, topY + 86, aw * 0.46, 56);
    ctx.fillStyle = '#15803D'; ctx.fillRect(ax + 18, topY + 54, aw * 0.56, 18);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('МИНИМАРКЕТ АЗС • КОФЕ 24/7', ax + 18 + aw * 0.28, topY + 66);

    // Фирменный зелёно-красный навес АЗС «ННК» и топливные колонки
    ctx.fillStyle = '#15803D'; ctx.fillRect(ax, topY, aw, 28);
    ctx.fillStyle = '#DC2626'; ctx.fillRect(ax, topY + 28, aw, 7);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 15px sans-serif';
    ctx.fillText('АЗС «ННК» • ПРИМОРЬЕ', ax + aw * 0.5, topY + 20);

    // Опоры навеса и топливные колонки (АИ-92, АИ-95, АИ-98, ДТ)
    [ax + aw * 0.68, ax + aw - 36].forEach((px, idx) => {
      ctx.fillStyle = '#E2E8F0'; ctx.fillRect(px - 6, topY + 35, 12, 161);
      ctx.fillStyle = '#0F172A'; ctx.fillRect(px - 18, groundY - 64, 36, 64);
      ctx.fillStyle = idx === 0 ? '#22C55E' : '#EF4444';
      ctx.fillRect(px - 14, groundY - 58, 28, 16);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 7px sans-serif';
      ctx.fillText(idx === 0 ? 'АИ-95' : 'АИ-98', px, groundY - 47);
    });
    ctx.fillStyle = '#0F172A'; ctx.fillRect(ax + aw * 0.62, groundY - 92, 110, 16);
    ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 8.5px sans-serif';
    ctx.fillText('ЗАПРАВКА АВТО [E]', ax + aw * 0.62 + 55, groundY - 81);
    // 2. Комплекс «АВТОМОЙКА 24/7» справа (с боксом пены и мойки высокого давления)
    const wx = ax + aw + 32;
    const ww = Math.max(250, w - wx - 30);
    const wTop = groundY - 178;

    ctx.fillStyle = '#0F172A'; ctx.fillRect(wx, wTop, ww, 178);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(wx, wTop, ww, 32);
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2; ctx.strokeRect(wx, wTop, ww, 178);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('АВТОМОЙКА • ПЕНА И ВОСК', wx + ww * 0.5, wTop + 21);

    // Моечный пост с прозрачными шторками и распылителями воды
    const bayX = wx + 28;
    const bayW = ww - 56;
    ctx.fillStyle = '#1E293B'; ctx.fillRect(bayX, wTop + 46, bayW, 132);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.fillRect(bayX, wTop + 46, 18, 132);
    ctx.fillRect(bayX + bayW - 18, wTop + 46, 18, 132);

    ctx.fillStyle = '#0284C7'; ctx.fillRect(wx + ww * 0.5 - 64, groundY - 94, 128, 16);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 8.5px sans-serif';
    ctx.fillText('ПОМЫТЬ АВТО [E]', wx + ww * 0.5, groundY - 83);

    // Анимация белой активной пены и водяных струй во время мойки
    if (this.washAnimTicks > 0) {
      this.washAnimTicks--;
      for (let i = 0; i < 6; i++) {
        this.foamParticles.push({
          x: wx + 45 + Math.random() * (ww - 90),
          y: wTop + 58 + Math.random() * 60,
          vy: 1.5 + Math.random() * 2,
          r: 4 + Math.random() * 6,
          a: 0.9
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

    VL_SCENE.drawBrickGround(ctx, w, groundY, roadY - groundY, season);
    VL_SCENE.peds.filter(p => !p.indoor).forEach(p => VL_SCENE.drawNpcPed(ctx, p, groundY + 12));
    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B'; ctx.fillRect(0, roadY, w, 76);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 38); ctx.lineTo(w, roadY + 38); ctx.stroke(); ctx.setLineDash([]);
    VL_SCENE.cars.forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY, tod));
  },
  washActiveCar: function() {
    const car = VL_TOW_SERVICE ? VL_TOW_SERVICE.findTargetCar() : VL_STATE.cars[0];
    if (!car) { VL_UI.showToast('Подгоните автомобиль к посту автомойки!'); return; }
    this.ensureCarDirt(car);
    VL_PHONE.sendBankSms(`Автомойка: Комплексная мойка с пеной (${car.name})`, 950, () => {
      car.dirt = 0;
      this.washAnimTicks = 95;
      VL_UI.showToast(`Автомобиль «${car.name}» вымыт до блеска! Загрязнение: 0%.`);
    });
  },

  refuelActiveCar: function() {
    const car = VL_TOW_SERVICE ? VL_TOW_SERVICE.findTargetCar() : VL_STATE.cars[0];
    if (!car) { VL_UI.showToast('Подгоните автомобиль к колонке АЗС «ННК»!'); return; }
    const need = Math.max(5, Math.round(car.maxFuel - car.fuel));
    const cost = need * 62;
    VL_PHONE.sendBankSms(`АЗС «ННК»: Топливо АИ-95 (${need} л)`, cost, () => {
      car.fuel = car.maxFuel;
      VL_UI.showToast(`Бак «${car.name}» заправлен до полного (${car.maxFuel} л)!`);
    });
  },

  getNearbyAction: function(w) {
    if (VL_STATE.location !== 'azs_wash_street') return null;
    const px = VL_STATE.player.x;
    const aw = Math.min(410, w * 0.44);
    const pumpX = 36 + aw * 0.62 + 55;
    const wx = 36 + aw + 32;
    const ww = Math.max(250, w - wx - 30);
    if (Math.abs(px - pumpX) < 85) {
      return { label: 'АЗС «ННК» — Заправить автомобиль до полного [E / Enter]', action: () => this.refuelActiveCar() };
    }
    if (Math.abs(px - (wx + ww * 0.5)) < 95) {
      return { label: 'Автомойка — Комплексная мойка кузова (950 ₽) [E / Enter]', action: () => this.washActiveCar() };
    }
    return null;
  }
};

if (window.VL_TAXI && typeof VL_TAXI.registerDestination === 'function') {
  VL_TAXI.registerDestination(VL_AZS_WASH.routeMeta);
}

(function() {
  if (VL_STATE.locationNames) VL_STATE.locationNames.azs_wash_street = 'АЗС «ННК» и Автомойка (Трасса)';

  // 1. Накопление грязи при движении авто по улице и трассе + отрисовка грязи в реальном времени
  if (window.VL_JAK_CARS && window.VL_LTS_FX) {
    const origDraw = VL_JAK_CARS.drawDetailedCar.bind(VL_JAK_CARS);
    VL_JAK_CARS.drawDetailedCar = function(ctx, modelId, x, y, scale, dir, plateText) {
      origDraw(ctx, modelId, x, y, scale, dir, plateText);
      const car = (VL_STATE.cars || []).find(c => Math.abs((c.worldX || -999) - x) < 2 && c.worldLoc === VL_STATE.location);
      if (car) {
        VL_AZS_WASH.ensureCarDirt(car);
        if (VL_LTS_FX.isDrivingStreet && VL_LTS_FX.activeCarUid === car.uid && Math.abs(VL_LTS_FX.vx) > 0.3) {
          car.dirt = Math.min(100, car.dirt + 0.015);
        }
        VL_AZS_WASH.drawDirtOverlay(ctx, x, y, car.dirt, dir || 1);
      }
    };
  }

  if (window.VL_LTS_HIGHWAY) {
    const origHw = VL_LTS_HIGHWAY.updateAndRender.bind(VL_LTS_HIGHWAY);
    VL_LTS_HIGHWAY.updateAndRender = function() {
      origHw();
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      if (car && this.speedKmh > 10) {
        VL_AZS_WASH.ensureCarDirt(car);
        car.dirt = Math.min(100, car.dirt + this.speedKmh * 0.00035);
      }
    };
  }

  // 2. Рендер сцены АЗС и Автомойки + взаимодействия + индикатор % загрязнения в меню авто [L]
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    if (VL_STATE.location === 'azs_wash_street') VL_AZS_WASH.drawStreet(ctx, window.innerWidth, window.innerHeight);
    origDrawPerson(ctx, x, VL_STATE.location === 'azs_wash_street' ? window.innerHeight * 0.62 + 12 : y, scale);
  };

  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) { return VL_AZS_WASH.getNearbyAction(w) || origInteract(w); };

  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    origModals();
    if (VL_STATE.ui.activeModal === 'lts_car_menu' && window.VL_LTS_FX) {
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      const foot = document.querySelector('#vl-modal-layer .win-foot');
      if (car && foot) {
        VL_AZS_WASH.ensureCarDirt(car);
        foot.insertAdjacentHTML('beforebegin', `<div style="font-size:11px;color:#CBD5E1;margin-bottom:6px;text-align:right">Загрязнение кузова: <b style="color:${car.dirt > 50 ? '#F97316' : '#4ADE80'}">${Math.round(car.dirt)}%</b></div>`);
      }
    }
  };
})();
