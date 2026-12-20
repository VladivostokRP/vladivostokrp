window.VL_BUS_PASSENGER = {
  inBus: false,
  route: null,
  stopIndex: 0,
  direction: 1, // 1 вперёд по списку остановок, -1 обратно
  progressToNext: 0, // 0..100%
  atStopTicks: 0,
  isSeated: true,
  windowOffset: 0,
  loopId: null,

  boardBus: function(route, currentLocId) {
    if (!route) return;
    let idx = route.stops.indexOf(currentLocId);
    if (idx === -1) idx = 0;
    const dir = idx >= route.stops.length - 1 ? -1 : 1;

    VL_PHONE.sendBankSms(`Автобус №${route.num}: Оплата проезда`, route.price, () => {
      this.inBus = true;
      this.route = route;
      this.stopIndex = idx;
      this.direction = dir;
      this.progressToNext = 0;
      this.atStopTicks = 0;
      this.isSeated = true;
      VL_BUS_NETWORK.activeBus.state = 'none';
      VL_STATE.ui.activeModal = 'bus_cabin_ride';
      VL_UI.renderModals();
      this.startLoop();
      VL_UI.showToast(`Вы сели в автобус №${route.num}. Следите за табло и нажмите «Выйти» на нужной остановке!`);
    });
  },

  exitAtCurrentStop: function() {
    if (!this.inBus || !this.route) return;
    const locId = this.route.stops[this.stopIndex];
    this.inBus = false;
    cancelAnimationFrame(this.loopId);
    const pos = VL_BUS_NETWORK.getStopPosition(locId, window.innerWidth, window.innerHeight);
    VL_STATE.location = locId;
    VL_STATE.player.x = pos ? Math.max(70, pos.x - 20) : 340;
    VL_WORLD.recalcTemp();
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
    VL_UI.showToast(`Вы вышли на остановке: ${VL_STATE.locationNames[locId] || locId}`);
  },
  startLoop: function() {
    cancelAnimationFrame(this.loopId);
    const step = () => {
      if (!this.inBus || VL_STATE.ui.activeModal !== 'bus_cabin_ride') {
        this.inBus = false;
        return;
      }
      this.updateAndDrawCabin();
      this.loopId = requestAnimationFrame(step);
    };
    this.loopId = requestAnimationFrame(step);
  },

  updateAndDrawCabin: function() {
    const cv = document.getElementById('bus-cabin-canvas');
    if (!cv || !this.route) return;
    const ctx = cv.getContext('2d');
    const w = cv.width, h = cv.height;
    const tod = VL_WORLD.getTimeOfDay();
    const season = VL_WORLD.getSeason();

    // Движение между остановками или стоянка на остановке
    if (this.atStopTicks > 0) {
      this.atStopTicks--;
    } else {
      this.windowOffset = (this.windowOffset + 3.4) % 240;
      this.progressToNext += 0.32;
      if (this.progressToNext >= 100) {
        this.progressToNext = 0;
        this.stopIndex += this.direction;
        if (this.stopIndex >= this.route.stops.length - 1) this.direction = -1;
        else if (this.stopIndex <= 0) this.direction = 1;
        this.atStopTicks = 210; // автобус остановился — двери открыты ~3.5 секунды!
        VL_WORLD.advanceGameMinutes(3);
      }
    }

    // 1. Вид из панорамных окон автобуса (небо, сопки, дома и деревья Приморья)
    ctx.fillStyle = tod === 'night' ? '#020617' : (tod === 'sunset' ? '#C2410C' : '#38BDF8');
    ctx.fillRect(0, 0, w, 175);
    ctx.fillStyle = season === 'winter' ? '#E2E8F0' : '#15803D';
    ctx.fillRect(0, 128, w, 55);
    for (let bx = -this.windowOffset; bx < w + 120; bx += 120) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(bx + 15, 76, 68, 56);
      ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#1E293B';
      ctx.fillRect(bx + 24, 88, 16, 14);
      ctx.fillRect(bx + 52, 88, 16, 14);
    }

    // 2. Интерьер салона автобуса: стойки окон, потолочные поручни и пассажирские кресла
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, 172, w, h - 172);
    for (let px = 0; px <= w; px += 170) {
      ctx.fillRect(px - 6, 24, 12, 150);
    }
    // Жёлтые поручни и ремни
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(20, 34, w - 40, 4);
    for (let hx = 75; hx < w - 60; hx += 95) {
      ctx.fillRect(hx, 38, 3, 24);
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(hx + 1.5, 66, 5, 0, Math.PI * 2); ctx.stroke();
    }

    // Ряды синих автобусных кресел
    for (let sx = 45; sx < w - 80; sx += 130) {
      ctx.fillStyle = '#1D4ED8';
      ctx.beginPath(); ctx.roundRect(sx, 142, 54, 48, 8); ctx.fill();
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(sx - 4, 182, 62, 26);
    }

    // 3. Обновление бегущей строки в салоне и кнопки выхода
    const curStopId = this.route.stops[this.stopIndex];
    const nextIdx = Math.max(0, Math.min(this.route.stops.length - 1, this.stopIndex + this.direction));
    const nextStopId = this.route.stops[nextIdx];
    const statusEl = document.getElementById('bus-cabin-status');
    const exitBtn = document.getElementById('bus-cabin-exit-btn');
    if (statusEl) {
      statusEl.textContent = this.atStopTicks > 0
        ? `ОСТАНОВКА: ${VL_STATE.locationNames[curStopId] || curStopId} (ДВЕРИ ОТКРЫТЫ)`
        : `В пути... Следующая остановка: ${VL_STATE.locationNames[nextStopId] || nextStopId} (${Math.round(this.progressToNext)}%)`;
    }
    if (exitBtn) {
      exitBtn.disabled = this.atStopTicks <= 0;
      exitBtn.style.opacity = this.atStopTicks > 0 ? '1' : '0.45';
      exitBtn.textContent = this.atStopTicks > 0
        ? `Выйти на остановке «${VL_STATE.locationNames[curStopId] || curStopId}» [E / Enter]`
        : 'Дождитесь остановки автобуса для выхода...';
    }
  },
  renderCabinModal: function() {
    if (!this.route) return '';
    return `
      <div class="win-box" style="width:720px;pointer-events:auto">
        <div class="win-head">
          <span>Салон автобуса №${this.route.num} — ${this.route.name}</span>
          <span style="font-size:12px;color:#38BDF8">${this.isSeated ? 'Вы сидите у окна' : 'Вы стоите у поручня'}</span>
        </div>
        <div id="bus-cabin-status" style="background:#090D16;border:1px solid #38BDF8;color:#FACC15;font-family:monospace;font-weight:800;font-size:12px;padding:7px 10px;border-radius:8px;margin-bottom:8px;text-align:center">
          Посадка завершена...
        </div>
        <canvas id="bus-cabin-canvas" width="680" height="230" style="width:100%;border-radius:10px;border:2px solid #334155;display:block"></canvas>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px">
          <button class="btn-blue" onclick="VL_BUS_PASSENGER.isSeated=!VL_BUS_PASSENGER.isSeated;VL_UI.renderModals()">${this.isSeated ? 'Встать к поручню' : 'Сесть на свободное место'}</button>
          <button id="bus-cabin-exit-btn" class="btn-green" style="flex:1;padding:10px;font-weight:900" onclick="VL_BUS_PASSENGER.exitAtCurrentStop()">Выйти на остановке</button>
        </div>
      </div>`;
  }
};

(function() {
  // Взаимодействие с подъехавшим автобусом на остановке [E / Enter]
  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    if (window.VL_BUS_NETWORK && VL_BUS_NETWORK.activeBus.state === 'boarding') {
      const bus = VL_BUS_NETWORK.activeBus;
      if (Math.abs(VL_STATE.player.x - bus.x) < 110) {
        return {
          label: `Сесть в автобус №${bus.route.num} (${bus.route.price} ₽) [E / Enter]`,
          action: () => VL_BUS_PASSENGER.boardBus(bus.route, VL_STATE.location)
        };
      }
    }
    return origInteract(w);
  };

  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    if (VL_STATE.ui.activeModal === 'bus_cabin_ride') {
      document.getElementById('vl-modal-layer').innerHTML = VL_BUS_PASSENGER.renderCabinModal();
      return;
    }
    origModals();
  };

  window.addEventListener('keydown', function(e) {
    if (VL_STATE.ui.activeModal === 'bus_cabin_ride' && (e.code === 'KeyE' || e.code === 'Enter')) {
      if (VL_BUS_PASSENGER.atStopTicks > 0) {
        e.preventDefault();
        VL_BUS_PASSENGER.exitAtCurrentStop();
      }
    }
  });
})();
