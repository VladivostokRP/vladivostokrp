window.VL_TUNING_FX = {
  hopOffset: 0,
  hopVel: 0,
  frontLift: 0,
  rearLift: 0,
  wavePhase: 0,

  ensureCarTuning: function(car) {
    if (!car) return;
    if (car.health === undefined) car.health = 100;
    if (car.tint === undefined) car.tint = 0; // 0, 50, 95
    if (car.neonColor === undefined) car.neonColor = null;
    if (car.stage === undefined) car.stage = 0; // 0..3
    if (car.hasBigTank === undefined) car.hasBigTank = false;
    if (car.hasBeacon === undefined) car.hasBeacon = false;
    if (car.beaconOn === undefined) car.beaconOn = false;
    if (car.hasAudio === undefined) car.hasAudio = false;
    if (car.hasSubwoofer === undefined) car.hasSubwoofer = false;
    if (car.hasHydraulics === undefined) car.hasHydraulics = false;
    if (car.loweringMm === undefined) car.loweringMm = 0; // 0..10 (px визуально = 0..100 мм)
  },

  triggerHydraulicHop: function() {
    if (!VL_LTS_FX || !VL_LTS_FX.isDrivingStreet) return;
    const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
    if (!car) return;
    this.ensureCarTuning(car);
    if (!car.hasHydraulics) {
      VL_UI.showToast('На этом автомобиле не установлена гидравлика! Установите её в СТО.');
      return;
    }
    if (this.hopOffset === 0) {
      this.hopVel = -6.8;
      this.playHydraulicSound();
    }
  },
  playHydraulicSound: function() {
    try {
      if (!VL_LTS_FX.audioCtx) VL_LTS_FX.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = VL_LTS_FX.audioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.18);
    } catch (e) {}
  },

  updateDynamics: function() {
    if (this.hopVel !== 0 || this.hopOffset !== 0) {
      this.hopOffset += this.hopVel;
      this.hopVel += 0.55;
      if (this.hopOffset >= 0) {
        this.hopOffset = 0;
        this.hopVel = 0;
      }
    }
    this.wavePhase = (this.wavePhase + 0.08) % (Math.PI * 2);
  },

  drawTuningEffectsForCar: function(ctx, car, x, y, d) {
    this.ensureCarTuning(car);
    const t = Date.now();

    // 1. Неоновая подсветка днища
    if (car.neonColor) {
      const ng = ctx.createRadialGradient(x, y + 22, 6, x, y + 22, 68);
      ng.addColorStop(0, car.neonColor);
      ng.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ng;
      ctx.beginPath(); ctx.ellipse(x, y + 23, 68, 9, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 2. Проблесковый маячок на крыше (красно-синий стробоскоп при включении)
    if (car.hasBeacon) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(x - 8, y - 24, 16, 4);
      if (car.beaconOn) {
        const phase = Math.floor(t / 140) % 2 === 0;
        const bCol = phase ? '#EF4444' : '#3B82F6';
        ctx.fillStyle = bCol;
        ctx.beginPath(); ctx.arc(x, y - 25, 4.5, 0, Math.PI * 2); ctx.fill();
        const fl = ctx.createRadialGradient(x, y - 25, 2, x, y - 25, 48);
        fl.addColorStop(0, phase ? 'rgba(239,68,68,0.65)' : 'rgba(59,130,246,0.65)');
        fl.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fl;
        ctx.beginPath(); ctx.arc(x, y - 25, 48, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(x - 6, y - 26, 12, 3);
      }
    }

    // 3. Звуковые волны от сабвуфера, когда включена музыка в плеере!
    const musicPlaying = window.VL_MP3 && VL_MP3.isPlaying;
    if (car.hasSubwoofer && musicPlaying) {
      for (let w = 0; w < 3; w++) {
        const prog = ((t * 0.0022 + w * 0.33) % 1);
        const rad = 28 + prog * 75;
        const alpha = (1 - prog) * 0.55;
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.lineWidth = 2.4 - prog * 1.4;
        ctx.beginPath();
        ctx.arc(x, y, rad, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
    }
  }
};
(function() {
  if (!window.VL_JAK_CARS || !window.VL_LTS_FX) return;

  // 1. Расширение отрисовки реальных автомобилей с учётом занижения, гидравлики, сабвуфера, неона и маячка
  const origDrawCar = VL_JAK_CARS.drawDetailedCar.bind(VL_JAK_CARS);
  VL_JAK_CARS.drawDetailedCar = function(ctx, modelId, x, y, scale, dir, plateText) {
    VL_TUNING_FX.updateDynamics();
    let matchedCar = null;
    if (window.VL_STATE && VL_STATE.cars) {
      matchedCar = VL_STATE.cars.find(c => Math.abs((c.worldX || -999) - x) < 2 && c.worldLoc === VL_STATE.location);
    }

    let finalY = y;
    let tiltAngle = 0;
    if (matchedCar) {
      VL_TUNING_FX.ensureCarTuning(matchedCar);
      const isDriverCar = VL_LTS_FX.isDrivingStreet && VL_LTS_FX.activeCarUid === matchedCar.uid;
      const lowerShift = (matchedCar.loweringMm || 0) * 0.65;
      const hydShift = isDriverCar ? (VL_TUNING_FX.hopOffset - (VL_TUNING_FX.frontLift + VL_TUNING_FX.rearLift) * 0.5) : 0;
      const bassBounce = (matchedCar.hasSubwoofer && window.VL_MP3 && VL_MP3.isPlaying)
        ? Math.sin(Date.now() * 0.055) * 1.6
        : 0;
      finalY = y + lowerShift + hydShift + bassBounce;
      if (isDriverCar) {
        tiltAngle = (VL_TUNING_FX.rearLift - VL_TUNING_FX.frontLift) * 0.008 * (dir || 1);
      }
    }

    ctx.save();
    if (tiltAngle !== 0) {
      ctx.translate(x, finalY);
      ctx.rotate(tiltAngle);
      ctx.translate(-x, -finalY);
    }
    origDrawCar(ctx, modelId, x, finalY, scale, dir, plateText);
    if (matchedCar) {
      VL_TUNING_FX.drawTuningEffectsForCar(ctx, matchedCar, x, finalY, dir || 1);
    }
    ctx.restore();
  };

  // 2. Клавиша «Ч» (KeyX) — гидравлический прыжок (хоппинг) за рулём!
  window.addEventListener('keydown', function(e) {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.code === 'KeyX') {
      VL_TUNING_FX.triggerHydraulicHop();
    }
  });
})();
