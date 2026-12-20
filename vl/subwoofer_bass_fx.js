(function() {
  if (!window.VL_MP3) return;

  VL_MP3.subAnalyser = null;
  VL_MP3.subFreqData = null;
  VL_MP3.subNodes = null;

  // 1. Многополосный сабвуферный каскад (60 Гц + 125 Гц + компрессор) и реальный анализатор баса
  VL_MP3.setupSubwooferChain = function(audio, hasSubActive) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!this.audioCtx) this.audioCtx = new AC();
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();

      const src = this.audioCtx.createMediaElementSource(audio);

      // Пиковый ударный саб-бас 60 Гц (чтобы качало в любом треке)
      const subPeak = this.audioCtx.createBiquadFilter();
      subPeak.type = 'peaking';
      subPeak.frequency.value = 62;
      subPeak.Q.value = 1.1;
      subPeak.gain.value = hasSubActive ? 22 : 0;

      // Плотное тело баса до 130 Гц
      const lowShelf = this.audioCtx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.value = 130;
      lowShelf.gain.value = hasSubActive ? 16 : 0;

      // Лёгкое ослабление верхней середины при сабе, чтобы бас доминировал без хрипа
      const midCut = this.audioCtx.createBiquadFilter();
      midCut.type = 'peaking';
      midCut.frequency.value = 1800;
      midCut.Q.value = 0.8;
      midCut.gain.value = hasSubActive ? -4 : 0;

      // Компрессор для плотного давления сабвуфера
      const comp = this.audioCtx.createDynamicsCompressor();
      comp.threshold.value = -24;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;

      const analyser = this.audioCtx.createAnalyser();
      analyser.fftSize = 128;

      src.connect(subPeak);
      subPeak.connect(lowShelf);
      lowShelf.connect(midCut);
      midCut.connect(comp);
      comp.connect(analyser);
      analyser.connect(this.audioCtx.destination);

      this.subNodes = { subPeak: subPeak, lowShelf: lowShelf, midCut: midCut };
      this.subAnalyser = analyser;
      this.subFreqData = new Uint8Array(analyser.frequencyBinCount);
    } catch (e) {
      this.subNodes = null;
      this.subAnalyser = null;
    }
  };
  // Мгновенное переключение баса при нажатии кнопки ВКЛ/ВЫКЛ сабвуфер в меню [L]
  VL_MP3.applySubwooferBass = function(hasSubActive) {
    if (!this.subNodes) return;
    this.subNodes.subPeak.gain.value = hasSubActive ? 22 : 0;
    this.subNodes.lowShelf.gain.value = hasSubActive ? 16 : 0;
    this.subNodes.midCut.gain.value = hasSubActive ? -4 : 0;
  };

  // Реальная амплитуда баса в текущую миллисекунду (0..1) для вибрации машины
  VL_MP3.getCurrentBassLevel = function() {
    if (!this.isPlaying || !this.subAnalyser || !this.subFreqData) return 0;
    this.subAnalyser.getByteFrequencyData(this.subFreqData);
    // Берём первые 4 бина спектра (низкие саб-частоты 20–140 Гц)
    const avg = (this.subFreqData[0] + this.subFreqData[1] + this.subFreqData[2] + this.subFreqData[3]) / 4;
    return Math.max(0, (avg - 110) / 145);
  };

  // 2. Перехват запуска трека с подключением сабвуферного каскада
  const origPlayTrack = VL_MP3.playTrack.bind(VL_MP3);
  VL_MP3.playTrack = function(idx) {
    origPlayTrack(idx);
    const check = this.canListenNow();
    if (this.audioEl) {
      this.audioEl.crossOrigin = 'anonymous';
      this.setupSubwooferChain(this.audioEl, check.hasSub);
    }
  };

  // 3. Строгая проверка: машина трясётся и пускает волны ТОЛЬКО когда сабвуфер куплен И включён!
  if (window.VL_JAK_CARS && window.VL_TUNING_FX) {
    const origDrawCar = VL_JAK_CARS.drawDetailedCar.bind(VL_JAK_CARS);
    VL_JAK_CARS.drawDetailedCar = function(ctx, modelId, x, y, scale, dir, plateText) {
      let matchedCar = null;
      if (window.VL_STATE && VL_STATE.cars) {
        matchedCar = VL_STATE.cars.find(c => Math.abs((c.worldX || -999) - x) < 2 && c.worldLoc === VL_STATE.location);
      }

      let savedSub = false;
      let finalY = y;
      if (matchedCar) {
        VL_TUNING_FX.ensureCarTuning(matchedCar);
        savedSub = matchedCar.hasSubwoofer;
        // Временно скрываем флаг hasSubwoofer от базового отрисовщика, чтобы убрать ложную тряску при выключенном сабе
        matchedCar.hasSubwoofer = false;

        const isSubActive = savedSub && !!matchedCar.subwooferOn && VL_MP3.isPlaying;
        if (isSubActive) {
          const bass = VL_MP3.getCurrentBassLevel();
          const shake = bass > 0.05 ? (Math.sin(Date.now() * 0.09) * (1.2 + bass * 3.4)) : (Math.sin(Date.now() * 0.065) * 1.5);
          finalY = y + shake;
        }
      }

      origDrawCar(ctx, modelId, x, finalY, scale, dir, plateText);

      if (matchedCar) {
        matchedCar.hasSubwoofer = savedSub;
      }
    };
  }
})();
