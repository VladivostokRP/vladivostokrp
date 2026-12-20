(function() {
  // 1. Мгновенная оплата проезда в автобусе без ожидания СМС (чтобы всегда успевать сесть в автобус!)
  if (window.VL_BUS_PASSENGER) {
    VL_BUS_PASSENGER.boardBus = function(route, currentLocId) {
      if (!route) return;
      if (VL_STATE.bank.isBlocked) {
        VL_UI.showToast('Оплата отклонена: ваша карта ДВБанка заблокирована!');
        return;
      }
      if (VL_STATE.bank.balance < route.price) {
        VL_UI.showToast(`Недостаточно средств на карте для оплаты проезда (${route.price} ₽)!`);
        return;
      }

      VL_STATE.bank.balance -= route.price;
      VL_STATE.bank.history.unshift({
        title: `Проезд в автобусе №${route.num}`,
        amount: -route.price,
        date: VL_WORLD.formatDateTime()
      });

      let idx = route.stops.indexOf(currentLocId);
      if (idx === -1) idx = 0;
      const dir = idx >= route.stops.length - 1 ? -1 : 1;

      this.inBus = true;
      this.route = route;
      this.stopIndex = idx;
      this.direction = dir;
      this.progressToNext = 0;
      this.atStopTicks = 0;
      this.isSeated = true;
      if (window.VL_BUS_NETWORK) VL_BUS_NETWORK.activeBus.state = 'none';
      VL_STATE.ui.activeModal = 'bus_cabin_ride';
      VL_UI.renderModals();
      this.startLoop();
      VL_UI.showToast(`Проезд оплачен (${route.price} ₽). Вы сели в автобус №${route.num}!`);
    };
  }
  // 2. Сбалансированная зарплата водителя автобуса + реальные остановочные павильоны и пассажиры в мини-игре смены
  if (window.VL_BUS_DRIVER) {
    VL_BUS_DRIVER.renderDispatcherModal = function() {
      const hired = !!VL_STATE.isBusDriver;
      return `
        <div class="win-box" style="width:490px">
          <div class="win-head"><span>Диспетчерская АТП г. Артёма — Работа водителем</span><button class="win-x" onclick="VL_UI.toggleModal('bus_dispatcher')">${VL_ICONS.closeX}</button></div>
          ${!hired ? `
            <div style="font-size:13px;color:#CBD5E1;display:flex;flex-direction:column;gap:10px">
              <p>Приглашаем водителей на городские и междугородние маршруты Приморского края (оплата от 1 800 до 3 400 ₽ за рейс на карту ДВБанка).</p>
              <div style="background:#1E293B;padding:8px;border-radius:8px;font-size:12px">Требования: Паспорт РФ, Медицинская карта и Водительское удостоверение категории «B».</div>
              <button class="btn-green" style="padding:10px;font-weight:800" onclick="VL_BUS_DRIVER.hireDriver()">Устроиться водителем автобуса</button>
            </div>
          ` : `
            <div class="ph-list">
              ${VL_BUS_NETWORK.routes.map(r => `
                <div class="ph-card" style="background:#1E293B;padding:10px">
                  <div><b>Маршрут №${r.num} — ${r.name}</b><br><small style="color:#4ADE80">Остановок: ${r.stops.length} • Оплата за рейс: ~${(r.stops.length * 520).toLocaleString('ru-RU')} ₽</small></div>
                  <button class="btn-green" onclick="VL_BUS_DRIVER.startRouteShift('${r.num}')">Выйти в рейс</button>
                </div>
              `).join('')}
            </div>
          `}
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('bus_dispatcher')">Закрыть</button></div>
        </div>`;
    };

    VL_BUS_DRIVER.drawRealisticStopInShift = function(ctx, sx, gy, stopTitle, served, doorsOpen) {
      // Жёлтая зигзагообразная разметка 1.17 на асфальте
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let zx = sx - 58; zx < sx + 58; zx += 16) {
        ctx.moveTo(zx, gy + 14); ctx.lineTo(zx + 8, gy + 22); ctx.lineTo(zx + 16, gy + 14);
      }
      ctx.stroke();

      // Детализированный остановочный павильон: опоры, закалённое стекло, скамья, козырёк, знак 5.16 и табло
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(sx - 46, gy - 76, 5, 76);
      ctx.fillRect(sx + 41, gy - 76, 5, 76);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
      ctx.fillRect(sx - 41, gy - 72, 82, 56);
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.5;
      ctx.strokeRect(sx - 41, gy - 72, 82, 56);

      // Деревянная скамейка и урна
      ctx.fillStyle = '#92400E'; ctx.fillRect(sx - 34, gy - 20, 68, 5);
      ctx.fillStyle = '#0F172A'; ctx.fillRect(sx - 30, gy - 15, 4, 15); ctx.fillRect(sx + 26, gy - 15, 4, 15);
      ctx.fillStyle = '#15803D'; ctx.fillRect(sx + 50, gy - 24, 12, 24);

      // Козырёк с подсветкой и вывеской остановки
      ctx.fillStyle = '#0284C7';
      ctx.beginPath(); ctx.roundRect(sx - 52, gy - 85, 104, 11, 4); ctx.fill();
      ctx.fillStyle = '#090D16'; ctx.fillRect(sx - 44, gy - 102, 88, 15);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 7.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(stopTitle, sx, gy - 92);

      // Дорожный знак 5.16 «Автобусная остановка» на стойке
      ctx.fillStyle = '#64748B'; ctx.fillRect(sx - 60, gy - 94, 3, 94);
      ctx.fillStyle = '#0284C7'; ctx.fillRect(sx - 68, gy - 94, 16, 22);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4; ctx.strokeRect(sx - 68, gy - 94, 16, 22);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(sx - 65, gy - 89, 10, 8);

      // Ожидающие пассажиры на остановке (если остановка ещё не обслужена)
      if (!served && window.VL_SCENE) {
        const peds = [
          { x: sx - 20, coat: '#2563EB', pants: '#0F172A', hair: '#451A03' },
          { x: sx + 8, coat: '#DC2626', pants: '#1E293B', hair: '#111827' },
          { x: sx + 28, coat: '#0D9488', pants: '#0F172A', hair: '#78350F' }
        ];
        peds.forEach(p => VL_SCENE.drawNpcPed(ctx, p, gy));
      }
    };
    VL_BUS_DRIVER.updateAndDrawShift = function() {
      const cv = document.getElementById('bus-driver-canvas');
      if (!cv || !this.route) return;
      const ctx = cv.getContext('2d');
      const w = cv.width, h = cv.height;
      const tod = VL_WORLD.getTimeOfDay();
      const season = VL_WORLD.getSeason();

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

      // 1. Фон неба, сопок, городской застройки и тротуара
      ctx.fillStyle = tod === 'night' ? '#020617' : (tod === 'sunset' ? '#C2410C' : '#38BDF8');
      ctx.fillRect(0, 0, w, 130);
      ctx.fillStyle = season === 'winter' ? '#CBD5E1' : '#14532D';
      ctx.fillRect(0, 92, w, 42);
      ctx.fillStyle = season === 'winter' ? '#64748B' : '#94A3B8';
      ctx.fillRect(0, 130, w, 40);

      // 2. Проезжая часть с разметкой
      ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
      ctx.fillRect(0, 170, w, 90);
      ctx.strokeStyle = '#FACC15'; ctx.setLineDash([22, 16]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 215); ctx.lineTo(w, 215); ctx.stroke();
      ctx.setLineDash([]);

      // 3. Настоящий остановочный павильон с пассажирами (вместо синего прямоугольника!)
      const curStopId = this.route.stops[this.stopIdx];
      const stopTitle = (VL_STATE.locationNames && VL_STATE.locationNames[curStopId]) || curStopId;
      const stopZoneX = 520;
      this.drawRealisticStopInShift(ctx, stopZoneX, 168, stopTitle, this.stopServed, this.doorsOpen);

      // Посадка пассажиров и сбалансированная оплата за остановку (~450–650 ₽)
      if (this.doorsOpen && Math.abs(this.busX - stopZoneX) < 62 && !this.stopServed) {
        this.stopServed = true;
        const boarded = 2 + Math.floor(Math.random() * 5);
        const pay = boarded * 65 + 280;
        this.passengersCount += boarded;
        this.earnedTotal += pay;
        VL_WORLD.advanceGameMinutes(4);
        VL_UI.showToast(`Остановка обслужена! Вошло ${boarded} пасс. (+${pay} ₽)`);
      }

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

      const lbl = document.getElementById('bd-stop-lbl');
      const earnEl = document.getElementById('bd-earn-lbl');
      if (lbl) lbl.textContent = `Остановка ${this.stopIdx + 1}/${this.route.stops.length}: ${stopTitle}`;
      if (earnEl) earnEl.textContent = `Заработано: ${this.earnedTotal.toLocaleString('ru-RU')} ₽ • Пассажиров: ${this.passengersCount}`;
    };
  }
})();
