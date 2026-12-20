window.VL_BUS_DRIVER = {
  activeShift: false,
  route: null,
  stopIdx: 0,
  busX: 90,
  speed: 0,
  doorsOpen: false,
  passengersCount: 0,
  earnedTotal: 0,
  stopServed: false,
  loopId: null,

  hireDriver: function() {
    const hasMed = VL_STATE.documents.some(d => d.id === 26);
    const hasLic = VL_STATE.hasDriverLicense || VL_STATE.documents.some(d => d.id === 27);
    if (!hasMed || !hasLic) {
      VL_UI.showToast('Для трудоустройства водителем нужны Медкарта (ККБ) и Водительское удостоверение (Автошкола ШЕЛЛ)!');
      return;
    }
    VL_STATE.isBusDriver = true;
    VL_UI.showToast('Вы приняты на работу водителем автобуса АТП г. Артёма!');
    VL_UI.renderModals();
  },

  startRouteShift: function(routeNum) {
    const r = VL_BUS_NETWORK.routes.find(x => x.num === routeNum);
    if (!r) return;
    this.activeShift = true;
    this.route = r;
    this.stopIdx = 0;
    this.busX = 85;
    this.speed = 0;
    this.doorsOpen = false;
    this.passengersCount = 0;
    this.earnedTotal = 0;
    this.stopServed = false;
    VL_STATE.ui.activeModal = 'bus_driver_shift';
    VL_UI.renderModals();
    this.bindLoop();
  },
  bindLoop: function() {
    cancelAnimationFrame(this.loopId);
    const step = () => {
      if (!this.activeShift || VL_STATE.ui.activeModal !== 'bus_driver_shift') {
        this.activeShift = false;
        return;
      }
      this.updateAndDrawShift();
      this.loopId = requestAnimationFrame(step);
    };
    this.loopId = requestAnimationFrame(step);
  },

  finishShift: function() {
    this.activeShift = false;
    cancelAnimationFrame(this.loopId);
    if (this.earnedTotal > 0) {
      VL_STATE.bank.balance += this.earnedTotal;
      VL_STATE.bank.history.unshift({ title: `Зарплата водителя автобуса (Маршрут №${this.route.num})`, amount: this.earnedTotal, date: VL_WORLD.formatDateTime() });
      VL_UI.showToast(`Рейс завершён! На карту ДВБанка начислено ${this.earnedTotal.toLocaleString('ru-RU')} ₽!`);
    }
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
  },

  updateAndDrawShift: function() {
    const cv = document.getElementById('bus-driver-canvas');
    if (!cv || !this.route) return;
    const ctx = cv.getContext('2d');
    const w = cv.width, h = cv.height;

    const gas = VL_UI.keys['KeyD'] || VL_UI.keys['ArrowRight'] || VL_UI.keys['KeyW'];
    const brake = VL_UI.keys['KeyA'] || VL_UI.keys['ArrowLeft'] || VL_UI.keys['KeyS'];

    if (this.doorsOpen) {
      this.speed = 0;
    } else if (gas) {
      this.speed = Math.min(4.8, this.speed + 0.14);
    } else if (brake) {
      this.speed = Math.max(0, this.speed - 0.24);
    } else {
      this.speed *= 0.94;
    }

    this.busX += this.speed;

    // Фон дороги, небо и остановочный павильон в правой части экрана
    ctx.fillStyle = '#0284C7'; ctx.fillRect(0, 0, w, 125);
    ctx.fillStyle = '#15803D'; ctx.fillRect(0, 125, w, 45);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(0, 170, w, 90);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([22, 16]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 215); ctx.lineTo(w, 215); ctx.stroke(); ctx.setLineDash([]);

    // Зелёная зона посадки у остановочного павильона
    const stopZoneX = 520;
    ctx.fillStyle = '#0284C7'; ctx.fillRect(stopZoneX - 35, 118, 70, 50);
    ctx.strokeStyle = this.stopServed ? '#4ADE80' : '#FACC15';
    ctx.lineWidth = 3;
    ctx.strokeRect(stopZoneX - 65, 174, 130, 38);

    // Посадка/высадка пассажиров при открытых дверях внутри зелёной зоны
    if (this.doorsOpen && Math.abs(this.busX - stopZoneX) < 60 && !this.stopServed) {
      this.stopServed = true;
      const boarded = 3 + Math.floor(Math.random() * 6);
      const pay = boarded * 450 + 2500;
      this.passengersCount += boarded;
      this.earnedTotal += pay;
      VL_WORLD.advanceGameMinutes(4);
      VL_UI.showToast(`Остановка обслужена! Вошло ${boarded} пасс. (+${pay.toLocaleString('ru-RU')} ₽)`);
    }

    // Переход к следующей остановке маршрута при выезде за правый край
    if (this.busX > w + 60) {
      this.busX = 75;
      this.stopServed = false;
      this.stopIdx++;
      if (this.stopIdx >= this.route.stops.length) {
        this.finishShift();
        return;
      }
    }

    if (window.VL_ARTEM_STATION) {
      VL_ARTEM_STATION.drawBusDetailed(ctx, this.busX, 185, 0.85, 1, this.route.num, this.route.name, this.doorsOpen);
    }

    const curStopId = this.route.stops[this.stopIdx];
    const lbl = document.getElementById('bd-stop-lbl');
    const earnEl = document.getElementById('bd-earn-lbl');
    if (lbl) lbl.textContent = `Остановка ${this.stopIdx + 1}/${this.route.stops.length}: ${VL_STATE.locationNames[curStopId] || curStopId}`;
    if (earnEl) earnEl.textContent = `Заработано: ${this.earnedTotal.toLocaleString('ru-RU')} ₽ • Пассажиров: ${this.passengersCount}`;
  },
  renderDispatcherModal: function() {
    const hired = !!VL_STATE.isBusDriver;
    return `
      <div class="win-box" style="width:490px">
        <div class="win-head"><span>Диспетчерская АТП г. Артёма — Работа водителем</span><button class="win-x" onclick="VL_UI.toggleModal('bus_dispatcher')">${VL_ICONS.closeX}</button></div>
        ${!hired ? `
          <div style="font-size:13px;color:#CBD5E1;display:flex;flex-direction:column;gap:10px">
            <p>Приглашаем водителей на городские и междугородние маршруты Приморского края (оплата от 18 000 ₽ за рейс на карту ДВБанка).</p>
            <div style="background:#1E293B;padding:8px;border-radius:8px;font-size:12px">Требования: Паспорт РФ, Медицинская карта и Водительское удостоверение категории «B».</div>
            <button class="btn-green" style="padding:10px;font-weight:800" onclick="VL_BUS_DRIVER.hireDriver()">Устроиться водителем автобуса</button>
          </div>
        ` : `
          <div class="ph-list">
            ${VL_BUS_NETWORK.routes.map(r => `
              <div class="ph-card" style="background:#1E293B;padding:10px">
                <div><b>Маршрут №${r.num} — ${r.name}</b><br><small style="color:#4ADE80">Остановок: ${r.stops.length} • Оплата за круг: ~${(r.stops.length * 4200).toLocaleString('ru-RU')} ₽</small></div>
                <button class="btn-green" onclick="VL_BUS_DRIVER.startRouteShift('${r.num}')">Выйти в рейс</button>
              </div>
            `).join('')}
          </div>
        `}
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('bus_dispatcher')">Закрыть</button></div>
      </div>`;
  },

  renderShiftModal: function() {
    return `
      <div class="win-box" style="width:720px;pointer-events:auto">
        <div class="win-head"><span id="bd-stop-lbl">Рейс автобуса</span><span id="bd-earn-lbl" style="font-size:12px;color:#4ADE80">Заработано: 0 ₽</span></div>
        <div style="font-size:11px;color:#CBD5E1;margin-bottom:6px">Остановитесь в рамке у павильона и нажмите <b>[Space]</b> (или кнопку ниже), чтобы открыть/закрыть двери для посадки пассажиров.</div>
        <canvas id="bus-driver-canvas" width="680" height="260" style="width:100%;border-radius:10px;border:2px solid #334155;display:block"></canvas>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
          <button class="btn-blue" onclick="VL_BUS_DRIVER.doorsOpen=!VL_BUS_DRIVER.doorsOpen">Открыть / Закрыть двери [Space]</button>
          <button class="btn-red" onclick="VL_BUS_DRIVER.finishShift()">Завершить смену и получить зарплату</button>
        </div>
      </div>`;
  }
};

(function() {
  if (VL_STATE.locationNames) {
    VL_STATE.locationNames.artem_bus_station = 'Автовокзал г. Артёма';
    VL_STATE.locationNames.artem_bus_hall = 'Автовокзал г. Артёма • Зал ожидания';
  }
  if (window.VL_WORLD) {
    const origIndoors = VL_WORLD.isIndoors.bind(VL_WORLD);
    VL_WORLD.isIndoors = function() {
      if (VL_STATE.location === 'artem_bus_hall') return true;
      return origIndoors();
    };
  }

  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const loc = VL_STATE.location;
    if (loc === 'artem_bus_station' || loc === 'artem_bus_hall') {
      VL_ARTEM_STATION.render(ctx, window.innerWidth, window.innerHeight);
    }
    origDrawPerson(ctx, x, loc === 'artem_bus_station' ? window.innerHeight * 0.62 + 12 : y, scale);
  };

  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    const loc = VL_STATE.location;
    const px = VL_STATE.player.x;
    if (loc === 'artem_bus_station') {
      const bw = Math.min(590, w * 0.64);
      const doorX = 32 + bw * 0.44 + 32;
      if (Math.abs(px - doorX) < 65) return { label: 'Войти в здание Автовокзала г. Артёма [E / Enter]', action: () => { VL_STATE.location = 'artem_bus_hall'; VL_STATE.player.x = 64; } };
    } else if (loc === 'artem_bus_hall') {
      if (Math.abs(px - 64) < 55) return { label: 'Выйти на перроны Автовокзала [E / Enter]', action: () => { VL_STATE.location = 'artem_bus_station'; VL_STATE.player.x = 32 + Math.min(590, w * 0.64) * 0.44 + 32; } };
      if (Math.abs(px - (w - 140)) < 95) return { label: 'Диспетчер АТП — Работа водителем автобуса [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'bus_dispatcher'; VL_UI.renderModals(); } };
    }
    return origInteract(w);
  };

  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    const m = VL_STATE.ui.activeModal;
    if (m === 'bus_dispatcher') { document.getElementById('vl-modal-layer').innerHTML = VL_BUS_DRIVER.renderDispatcherModal(); return; }
    if (m === 'bus_driver_shift') { document.getElementById('vl-modal-layer').innerHTML = VL_BUS_DRIVER.renderShiftModal(); return; }
    origModals();
  };

  window.addEventListener('keydown', function(e) {
    if (VL_BUS_DRIVER.activeShift && e.code === 'Space') {
      e.preventDefault();
      VL_BUS_DRIVER.doorsOpen = !VL_BUS_DRIVER.doorsOpen;
    }
  });
})();
