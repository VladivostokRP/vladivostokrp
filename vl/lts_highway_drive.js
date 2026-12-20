window.VL_LTS_HIGHWAY = {
  active: false,
  targetLocId: null,
  targetName: '',
  distanceTotal: 2500,
  distanceLeft: 2500,
  speedKmh: 0,
  lane: 1, // 0, 1, 2
  carY: 0,
  roadOffset: 0,
  traffic: [],
  smoke: [],
  azsPassed: false,
  cameraChecked: false,
  loopId: null,

  startTrip: function(destId) {
    const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
    const dest = VL_TAXI.destinations.find(d => d.id === destId);
    if (!car || !dest) return;
    if (!car.engineOn || car.fuel <= 0) {
      VL_UI.showToast('Заведите двигатель и проверьте наличие бензина в баке!');
      return;
    }

    // Проверка В/У категории B и постановки на учёт в УМВД (125 RUS)
    if (!VL_STATE.hasDriverLicense && !VL_STATE.documents.some(d => d.id === 27)) {
      VL_UI.showToast('Внимание! Вы выехали на трассу без водительского удостоверения категории «B»!');
    }
    if (!car.plate) {
      VL_UI.showToast('Внимание! Автомобиль не стоит на учёте в УМВД (отсутствуют номера 125 RUS).');
    }

    this.active = true;
    this.targetLocId = dest.id;
    this.targetName = dest.name;
    this.distanceTotal = (dest.walkMins || 30) * 110;
    this.distanceLeft = this.distanceTotal;
    this.speedKmh = 45;
    this.lane = 1;
    this.carY = 175;
    this.traffic = [];
    this.smoke = [];
    this.azsPassed = false;
    this.cameraChecked = false;

    VL_STATE.ui.activeModal = 'lts_highway_drive';
    VL_UI.renderModals();
    this.bindLoop();
  },
  bindLoop: function() {
    cancelAnimationFrame(this.loopId);
    const step = () => {
      if (!this.active || VL_STATE.ui.activeModal !== 'lts_highway_drive') {
        this.active = false;
        return;
      }
      this.updateAndRender();
      this.loopId = requestAnimationFrame(step);
    };
    this.loopId = requestAnimationFrame(step);
  },

  refuelOnHighway: function() {
    const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
    if (!car) return;
    const needLiters = Math.max(5, Math.round(car.maxFuel - car.fuel));
    const cost = needLiters * 62;
    this.speedKmh = 0;
    VL_PHONE.sendBankSms(`АЗС ННК: Заправка ${needLiters} л (АИ-95)`, cost, () => {
      car.fuel = car.maxFuel;
      VL_UI.showToast(`Бак заправлен до полного (${car.maxFuel} л)!`);
    });
  },

  finishArrival: function() {
    this.active = false;
    cancelAnimationFrame(this.loopId);
    const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
    const dest = VL_TAXI.destinations.find(d => d.id === this.targetLocId);
    if (car && dest) {
      const roadY = VL_LTS_FX.getStreetRoadY(dest.id, window.innerHeight);
      VL_STATE.location = dest.id;
      car.worldLoc = dest.id;
      car.worldX = dest.spawnX || 360;
      car.worldDir = 1;
      car.isParked = false;
      VL_STATE.player.x = car.worldX;
      VL_LTS_FX.vx = 0;
      VL_WORLD.advanceGameMinutes(Math.max(6, Math.round(this.distanceTotal / 320)));
      VL_WORLD.recalcTemp();
      VL_UI.showToast(`Вы прибыли на личном авто: ${dest.name}`);
    }
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
  },
  updateAndRender: function() {
    const cv = document.getElementById('lts-highway-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const w = cv.width, h = cv.height;
    const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
    if (!car) return;

    // 1. Управление скоростью (W/S) и перестроением (A/D)
    const gas = VL_UI.keys['KeyW'] || VL_UI.keys['ArrowUp'];
    const brake = VL_UI.keys['KeyS'] || VL_UI.keys['ArrowDown'] || VL_UI.keys['Space'];
    if (gas && car.fuel > 0) this.speedKmh = Math.min(185, this.speedKmh + 1.4);
    else if (brake) this.speedKmh = Math.max(0, this.speedKmh - 2.6);
    else this.speedKmh = Math.max(0, this.speedKmh - 0.35);

    if (VL_UI.keys['KeyA'] || VL_UI.keys['ArrowLeft']) this.carY = Math.max(122, this.carY - 3.2);
    if (VL_UI.keys['KeyD'] || VL_UI.keys['ArrowRight']) this.carY = Math.min(238, this.carY + 3.2);

    const pxSpd = this.speedKmh * 0.085;
    this.roadOffset = (this.roadOffset + pxSpd) % 80;
    this.distanceLeft = Math.max(0, this.distanceLeft - pxSpd * 0.45);
    car.fuel = Math.max(0, car.fuel - pxSpd * 0.003);

    // Камера ГИБДД на 50% пути (штраф за превышение > 110 км/ч или езду без номеров 125 RUS)
    if (!this.cameraChecked && this.distanceLeft < this.distanceTotal * 0.5) {
      this.cameraChecked = true;
      if (!car.plate) {
        VL_UI.showToast('Камера ГИБДД: зафиксировано движение без госномеров 125 RUS! Оформите авто в УМВД.');
      } else if (this.speedKmh > 115) {
        VL_UI.showToast(`Камера ГИБДД: превышение скорости (${Math.round(this.speedKmh)} км/ч)!`);
      }
    }

    if (this.distanceLeft <= 0) {
      this.finishArrival();
      return;
    }

    // 2. Фон неба, сопок Приморья, 3-полосной трассы и отбойников
    const tod = VL_WORLD.getTimeOfDay();
    ctx.fillStyle = tod === 'night' ? '#020617' : (tod === 'sunset' ? '#C2410C' : '#0284C7');
    ctx.fillRect(0, 0, w, 102);
    ctx.fillStyle = tod === 'night' ? '#0F172A' : '#14532D';
    ctx.fillRect(0, 82, w, 24);

    // Полотно шоссе
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 104, w, 162);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(0, 102, w, 4);
    ctx.fillRect(0, 264, w, 4);

    // Пунктирная разметка полос
    ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 2.5;
    for (let rx = -this.roadOffset; rx < w; rx += 80) {
      ctx.beginPath(); ctx.moveTo(rx, 158); ctx.lineTo(rx + 42, 158); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx, 212); ctx.lineTo(rx + 42, 212); ctx.stroke();
    }
    // 3. Попутный трафик на трассе
    if (this.traffic.length < 4 && Math.random() < 0.025) {
      const lanesY = [130, 184, 236];
      const models = ['toyota_rav4', 'toyota_alphard', 'bmw_3', 'honda_fit', 'chery_tiggo'];
      this.traffic.push({
        x: w + 120,
        y: lanesY[Math.floor(Math.random() * lanesY.length)],
        spd: 3.2 + Math.random() * 2.2,
        modelId: models[Math.floor(Math.random() * models.length)]
      });
    }
    for (let i = this.traffic.length - 1; i >= 0; i--) {
      const tr = this.traffic[i];
      tr.x -= (pxSpd - tr.spd);
      if (window.VL_JAK_CARS) {
        VL_JAK_CARS.drawDetailedCar(ctx, tr.modelId, tr.x, tr.y, 0.85, 1);
      }
      if (Math.hypot(tr.x - 150, tr.y - this.carY) < 62) {
        this.speedKmh = Math.max(15, this.speedKmh * 0.45);
        tr.x -= 95;
        VL_UI.showToast('Осторожно! Столкновение на трассе!');
      }
      if (tr.x < -160 || tr.x > w + 260) this.traffic.splice(i, 1);
    }

    // 4. Автомобиль игрока, свет фар и частицы дыма при дрифте/разгоне
    if (window.VL_JAK_CARS) {
      VL_JAK_CARS.drawDetailedCar(ctx, car.modelId || 'toyota_lc300', 150, this.carY, 0.95, 1, car.plate || 'ТРАНЗИТ');
    }
    if (VL_UI.keys['Space'] && this.speedKmh > 30) {
      this.smoke.push({ x: 112, y: this.carY + 18, r: 8, a: 0.7 });
    }
    for (let i = this.smoke.length - 1; i >= 0; i--) {
      const s = this.smoke[i];
      s.x -= pxSpd * 0.7; s.r += 0.35; s.a -= 0.025;
      ctx.fillStyle = `rgba(255,255,255,${Math.max(0, s.a)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      if (s.a <= 0) this.smoke.splice(i, 1);
    }

    // 5. Цифровой спидометр, топливо и прогресс-бар маршрута
    const spdEl = document.getElementById('hw-speed-val');
    const fuelEl = document.getElementById('hw-fuel-val');
    const progEl = document.getElementById('hw-prog-fill');
    if (spdEl) spdEl.textContent = Math.round(this.speedKmh) + ' км/ч';
    if (fuelEl) fuelEl.textContent = Math.round(car.fuel) + ' / ' + car.maxFuel + ' л';
    if (progEl) progEl.style.width = Math.min(100, Math.round(((this.distanceTotal - this.distanceLeft) / this.distanceTotal) * 100)) + '%';
  },

  renderModal: function() {
    return `
      <div class="win-box" style="width:740px;pointer-events:auto">
        <div class="win-head">
          <span>Трасса Приморья • Маршрут: ${this.targetName}</span>
          <span style="font-size:12px;color:#38BDF8">W/S — газ/тормоз • A/D — полоса • Space — ручник</span>
        </div>
        <div style="height:7px;background:#1E293B;border-radius:99px;overflow:hidden;margin-bottom:8px">
          <div id="hw-prog-fill" style="height:100%;width:0%;background:#22C55E"></div>
        </div>
        <canvas id="lts-highway-canvas" width="700" height="275" style="width:100%;border-radius:10px;border:2px solid #334155;display:block"></canvas>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
          <div style="display:flex;gap:14px;font-size:13px">
            <span>Скорость: <b id="hw-speed-val" style="color:#4ADE80">0 км/ч</b></span>
            <span>Бензин: <b id="hw-fuel-val" style="color:#FACC15">55 л</b></span>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn-blue" onclick="VL_LTS_HIGHWAY.refuelOnHighway()">Заехать на АЗС ННК (заправить бак)</button>
            <button class="btn-red" onclick="VL_LTS_HIGHWAY.active=false;VL_STATE.ui.activeModal=null;VL_UI.renderModals()">Остановиться на обочине</button>
          </div>
        </div>
      </div>`;
  }
};
