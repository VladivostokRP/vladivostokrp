window.VL_LTS_FX = {
  activeCarUid: null,
  isDrivingStreet: false,
  vx: 0,
  particles: [],
  skidMarks: [],
  audioCtx: null,

  getParkingPos: function(locId, w) {
    const wid = w || window.innerWidth || 1000;
    const map = {
      station_square: { x: Math.min(wid - 130, 560), dir: 1 },
      hospital_street: { x: Math.min(wid - 130, 640), dir: -1 },
      umvd_street: { x: Math.min(wid - 130, 620), dir: -1 },
      bank_plaza_street: { x: Math.min(wid - 130, 680), dir: 1 },
      svetlanskaya_street: { x: Math.min(wid - 130, 660), dir: 1 },
      autoschool_street: { x: Math.min(wid - 130, 640), dir: -1 },
      jak_autosalon_street: { x: 240, dir: 1 }
    };
    return map[locId] || { x: Math.round(wid * 0.55), dir: 1 };
  },

  getStreetRoadY: function(locId, h) {
    if (locId === 'svetlanskaya_street') return h * 0.56 + 68;
    if (locId === 'jak_autosalon_street') return h - 42;
    return h - 44;
  },

  ensureCarsWorldState: function() {
    if (!window.VL_STATE || !VL_STATE.cars) return;
    VL_STATE.cars.forEach((car, idx) => {
      if (!car.worldLoc) {
        car.worldLoc = 'jak_autosalon_street';
        car.worldX = 132 + (idx % 6) * 145;
        car.worldDir = 1;
        car.isParked = true;
      }
      if (car.fuel === undefined) car.fuel = 55;
      if (car.maxFuel === undefined) car.maxFuel = 65;
      if (car.engineOn === undefined) car.engineOn = false;
      if (car.lightsOn === undefined) car.lightsOn = false;
      if (car.hazardOn === undefined) car.hazardOn = false;
      if (car.locked === undefined) car.locked = false;
      if (!car.trunk) car.trunk = [];
    });
  },
  spawnCarOnCurrentParking: function(uid) {
    this.ensureCarsWorldState();
    if (VL_WORLD.isIndoors()) {
      VL_UI.showToast('Выйдите на улицу, чтобы заспавнить автомобиль на парковке!');
      return false;
    }
    const car = VL_STATE.cars.find(c => c.uid === uid);
    if (!car) return false;
    const pos = this.getParkingPos(VL_STATE.location, window.innerWidth);
    car.worldLoc = VL_STATE.location;
    car.worldX = pos.x;
    car.worldDir = pos.dir;
    car.isParked = true;
    car.engineOn = false;
    this.skidMarks = [];
    VL_UI.showToast(`Автомобиль «${car.name}» доставлен на парковку текущей улицы!`);
    return true;
  },

  emitSmoke: function(x, y, vx, vy, size, alpha, color) {
    if (this.particles.length > 260) this.particles.shift();
    this.particles.push({
      x: x, y: y,
      vx: vx + (Math.random() - 0.5) * 0.6,
      vy: vy - Math.random() * 0.4,
      size: size,
      alpha: alpha,
      color: color || '226, 232, 240'
    });
  },

  playHorn: function() {
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.audioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(295, ctx.currentTime + 0.28);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.3);
    } catch (e) {}
  },
  updateStreetPhysics: function(w, h) {
    this.ensureCarsWorldState();
    const loc = VL_STATE.location;
    const season = VL_WORLD.getSeason();
    const activeCar = this.isDrivingStreet ? VL_STATE.cars.find(c => c.uid === this.activeCarUid) : null;

    // 1. Обновление всех частиц дыма, пара и снежной пыли
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.size += 0.28;
      pt.alpha -= 0.016;
      if (pt.alpha <= 0) this.particles.splice(i, 1);
    }

    // 2. Выхлопной пар/дым от всех заведённых машин на текущей локации
    VL_STATE.cars.forEach(car => {
      if (car.worldLoc !== loc || !car.engineOn) return;
      const baseY = car.isParked && loc === 'jak_autosalon_street' ? h * 0.56 + 42 : this.getStreetRoadY(loc, h);
      const exX = car.worldX - car.worldDir * 60;
      if (Math.random() < 0.35) {
        this.emitSmoke(exX, baseY + 14, -car.worldDir * 0.9, -0.35, 4, 0.38, '241, 245, 249');
      }
    });

    if (!activeCar) return;

    // 3. Физика разгона, торможения и ручного тормоза (Space)
    const gasLeft = VL_UI.keys['KeyA'] || VL_UI.keys['ArrowLeft'];
    const gasRight = VL_UI.keys['KeyD'] || VL_UI.keys['ArrowRight'];
    const handbrake = VL_UI.keys['Space'];
    const maxSpd = activeCar.fuel > 0 && activeCar.engineOn ? 7.8 : 0;

    if (handbrake) {
      this.vx *= 0.88;
      if (Math.abs(this.vx) > 1.4) {
        const roadY = this.getStreetRoadY(loc, h);
        this.emitSmoke(activeCar.worldX - activeCar.worldDir * 38, roadY + 21, -this.vx * 0.25, -0.5, 9, 0.72, '255, 255, 255');
        this.emitSmoke(activeCar.worldX + activeCar.worldDir * 38, roadY + 21, -this.vx * 0.2, -0.4, 7, 0.55, '248, 250, 252');
        this.skidMarks.push({ x: activeCar.worldX - activeCar.worldDir * 38, y: roadY + 24, alpha: 0.55 });
        if (this.skidMarks.length > 90) this.skidMarks.shift();
      }
    } else if (gasRight && maxSpd > 0) {
      activeCar.worldDir = 1;
      this.vx = Math.min(maxSpd, this.vx + 0.24);
    } else if (gasLeft && maxSpd > 0) {
      activeCar.worldDir = -1;
      this.vx = Math.max(-maxSpd, this.vx - 0.24);
    } else {
      this.vx *= 0.94;
      if (Math.abs(this.vx) < 0.08) this.vx = 0;
    }

    if (Math.abs(this.vx) > 0.1) {
      activeCar.isParked = false;
      activeCar.worldX += this.vx;
      activeCar.fuel = Math.max(0, activeCar.fuel - 0.004);
      VL_STATE.player.x = activeCar.worldX;
      if (season === 'winter' && Math.random() < 0.45) {
        const roadY = this.getStreetRoadY(loc, h);
        this.emitSmoke(activeCar.worldX - activeCar.worldDir * 42, roadY + 20, -this.vx * 0.3, -0.25, 6, 0.45, '255, 255, 255');
      }
    }
    // 4. Выезд за левый/правый край улицы — предложение выехать на трассу Владивосток — Артём
    if (activeCar.worldX < 52 || activeCar.worldX > w - 52) {
      activeCar.worldX = Math.max(58, Math.min(w - 58, activeCar.worldX));
      this.vx = 0;
      if (VL_STATE.ui.activeModal !== 'lts_highway_prompt') {
        VL_STATE.ui.activeModal = 'lts_highway_prompt';
        VL_UI.renderModals();
      }
    }
  },

  renderCarsAndParticles: function(ctx, w, h) {
    this.ensureCarsWorldState();
    const loc = VL_STATE.location;
    if (VL_WORLD.isIndoors()) return;
    const tod = VL_WORLD.getTimeOfDay();
    const blink = Math.floor(Date.now() / 360) % 2 === 0;

    // 1. Следы шин на асфальте от дрифта/торможения
    this.skidMarks.forEach(sm => {
      ctx.fillStyle = `rgba(15, 23, 42, ${sm.alpha})`;
      ctx.fillRect(sm.x - 10, sm.y, 20, 3);
    });

    // 2. Все машины игрока, оставленные на ЭТОЙ локации (остаются строго на своих местах!)
    VL_STATE.cars.forEach(car => {
      if (car.worldLoc !== loc) return;
      const y = (car.isParked && loc === 'jak_autosalon_street')
        ? h * 0.56 + 42
        : this.getStreetRoadY(loc, h);
      const d = car.worldDir || 1;

      if (window.VL_JAK_CARS) {
        VL_JAK_CARS.drawDetailedCar(ctx, car.modelId || 'toyota_lc300', car.worldX, y, 1.0, d, car.plate || 'БЕЗ НОМЕРОВ');
      }

      // Световые конусы фар ночью / вечером или при включённых фарах
      if (car.lightsOn || (car.engineOn && (tod === 'night' || tod === 'sunset'))) {
        const fx = car.worldX + d * 60;
        const beam = ctx.createLinearGradient(fx, y + 2, fx + d * 135, y + 6);
        beam.addColorStop(0, 'rgba(224, 242, 254, 0.62)');
        beam.addColorStop(1, 'rgba(224, 242, 254, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(fx, y - 2);
        ctx.lineTo(fx + d * 135, y - 24);
        ctx.lineTo(fx + d * 135, y + 28);
        ctx.lineTo(fx, y + 6);
        ctx.closePath();
        ctx.fill();
      }

      // Стоп-сигналы при торможении и аварийная сигнализация
      const isBraking = this.isDrivingStreet && this.activeCarUid === car.uid && VL_UI.keys['Space'];
      if (isBraking) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.beginPath(); ctx.arc(car.worldX - d * 61, y + 1, 7, 0, Math.PI * 2); ctx.fill();
      }
      if (car.hazardOn && blink) {
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(car.worldX + d * 57, y + 3, 4.5, 0, Math.PI * 2);
        ctx.arc(car.worldX - d * 58, y + 3, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 3. Многослойные частицы дыма из выхлопа и из-под колёс
    this.particles.forEach(pt => {
      ctx.fillStyle = `rgba(${pt.color}, ${Math.max(0, pt.alpha)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    });
  }
};
