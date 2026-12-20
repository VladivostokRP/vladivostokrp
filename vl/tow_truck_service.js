window.VL_TOW_SERVICE = {
  state: 'none', // 'none', 'arriving', 'working', 'leaving'
  mode: null, // 'repair' | 'tow'
  truckX: -220,
  targetX: 0,
  targetCarUid: null,
  workTimer: 0,

  ensureContact: function() {
    if (!window.VL_STATE || !VL_STATE.phone || !VL_STATE.phone.contacts) return;
    if (!VL_STATE.phone.contacts.some(c => c.number === '125-521')) {
      VL_STATE.phone.contacts.push({
        id: 'c_tow_125',
        name: 'Автопомощь и Эвакуатор',
        number: '125-521',
        note: 'Круглосуточный выездной ремонт и буксировка в СТО «ГИПЕР АВТО»'
      });
    }
  },

  findTargetCar: function() {
    if (!window.VL_STATE || !VL_STATE.cars || !VL_STATE.cars.length) return null;
    if (window.VL_LTS_FX && VL_LTS_FX.activeCarUid) {
      const act = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      if (act && act.worldLoc === VL_STATE.location) return act;
    }
    const onLoc = VL_STATE.cars.find(c => c.worldLoc === VL_STATE.location);
    return onLoc || VL_STATE.cars[0];
  },

  orderService: function(serviceType) {
    if (VL_WORLD.isIndoors()) {
      VL_UI.showToast('Выйдите на улицу — эвакуатор не может заехать внутрь здания!');
      return;
    }
    const car = this.findTargetCar();
    if (!car) {
      VL_UI.showToast('У вас нет автомобиля для обслуживания!');
      return;
    }
    if (car.worldLoc !== VL_STATE.location) {
      VL_UI.showToast(`Ваш автомобиль «${car.name}» находится на другой локации (${VL_STATE.locationNames[car.worldLoc] || car.worldLoc})!`);
      return;
    }
    if (this.state !== 'none') {
      VL_UI.showToast('Эвакуатор уже направлен к вашему автомобилю!');
      return;
    }

    const price = serviceType === 'repair' ? 12000 : 18000;
    const title = serviceType === 'repair'
      ? `Автопомощь 125-521: Выездной ремонт (${car.name})`
      : `Автопомощь 125-521: Буксировка в СТО (${car.name})`;

    VL_PHONE.endCall();
    VL_PHONE.powerOff();

    VL_PHONE.sendBankSms(title, price, () => {
      this.mode = serviceType;
      this.targetCarUid = car.uid;
      this.truckX = -220;
      this.targetX = Math.max(150, Math.min(window.innerWidth - 220, car.worldX - 115));
      this.state = 'arriving';
      this.workTimer = 0;
      VL_UI.showToast('Оплата подтверждена! Оранжевый эвакуатор СТО «ГИПЕР АВТО» уже в пути.');
    });
  },
  drawTowTruck: function(ctx, x, y) {
    const blink = Math.floor(Date.now() / 160) % 2 === 0;
    ctx.save();
    ctx.translate(x, y);

    // Тень под эвакуатором
    ctx.fillStyle = 'rgba(2, 6, 23, 0.48)';
    ctx.beginPath(); ctx.ellipse(0, 26, 84, 8, 0, 0, Math.PI * 2); ctx.fill();

    // Платформа эвакуатора с чёрно-жёлтым краем и лебёдкой
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-78, 8, 108, 11);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-78, 16, 108, 3);
    // Стрела-манипулятор с крюком
    ctx.strokeStyle = '#EA580C'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(-42, -18); ctx.lineTo(-68, -4); ctx.stroke();

    // Кабина эвакуатора «ГИПЕР АВТО 125-521»
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.moveTo(26, 19); ctx.lineTo(26, -22); ctx.lineTo(62, -22);
    ctx.lineTo(78, -4); ctx.lineTo(78, 19);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(28, 2, 48, 6);
    ctx.fillStyle = '#0F172A'; ctx.font = 'bold 5.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('125-521', 52, 7);

    // Остекление кабины и оранжевый проблесковый маячок на крыше
    ctx.fillStyle = '#0F172A';
    ctx.beginPath(); ctx.moveTo(46, -19); ctx.lineTo(60, -19); ctx.lineTo(72, -5); ctx.lineTo(46, -5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = blink ? '#F59E0B' : '#78350F';
    ctx.fillRect(42, -26, 14, 4);
    if (blink) {
      const gl = ctx.createRadialGradient(49, -24, 2, 49, -24, 42);
      gl.addColorStop(0, 'rgba(245, 158, 11, 0.65)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(49, -24, 42, 0, Math.PI * 2); ctx.fill();
    }

    // Фара и 3 оси колёс
    ctx.fillStyle = '#FEF08A'; ctx.fillRect(74, 4, 4, 5);
    [-58, -28, 56].forEach(wx => {
      ctx.fillStyle = '#090D16'; ctx.beginPath(); ctx.arc(wx, 20, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(wx, 20, 5.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  },
  updateAndDraw: function(ctx, w, h) {
    if (this.state === 'none' || VL_WORLD.isIndoors()) return;
    const roadY = VL_LTS_FX ? VL_LTS_FX.getStreetRoadY(VL_STATE.location, h) : h - 44;
    const car = VL_STATE.cars.find(c => c.uid === this.targetCarUid);

    if (this.state === 'arriving') {
      this.truckX += 5.2;
      if (this.truckX >= this.targetX) {
        this.truckX = this.targetX;
        this.state = 'working';
        this.workTimer = 110;
      }
    } else if (this.state === 'working') {
      this.workTimer--;
      // Механик в оранжевом жилете возле машины и искры/дымок работы
      if (window.VL_PLAZA_INTERIORS) {
        VL_PLAZA_INTERIORS.drawConsultant(ctx, this.truckX + 92, roadY + 22, '#F97316');
      }
      if (this.mode === 'repair' && Math.random() < 0.4 && window.VL_LTS_FX) {
        VL_LTS_FX.emitSmoke(this.truckX + 108, roadY + 6, 0, -0.5, 5, 0.55, '253, 224, 71');
      }
      if (this.workTimer <= 0) {
        if (car) {
          if (this.mode === 'repair') {
            if (window.VL_TUNING_FX) VL_TUNING_FX.ensureCarTuning(car);
            car.health = 100;
            VL_UI.showToast(`Механики восстановили «${car.name}» до 100%! Счастливого пути.`);
          } else if (this.mode === 'tow') {
            // Буксировка в СТО «ГИПЕР АВТО» на ул. Снеговой
            if (VL_LTS_FX.activeCarUid === car.uid) {
              VL_LTS_FX.isDrivingStreet = false;
              VL_LTS_FX.activeCarUid = null;
              VL_LTS_FX.vx = 0;
            }
            const stoPos = VL_LTS_FX.getParkingPos('sto_street', w);
            car.worldLoc = 'sto_street';
            car.worldX = stoPos.x;
            car.worldDir = stoPos.dir;
            car.isParked = true;
            car.engineOn = false;
            if (window.VL_STO_LOGIC) VL_STO_LOGIC.serviceCarUid = car.uid;
            VL_UI.showToast(`Эвакуатор доставил «${car.name}» в СТО «ГИПЕР АВТО» (ул. Снеговая)!`);
          }
        }
        this.state = 'leaving';
      }
    } else if (this.state === 'leaving') {
      this.truckX += 6.2;
      if (this.truckX > w + 240) {
        this.state = 'none';
        this.mode = null;
      }
    }

    this.drawTowTruck(ctx, this.truckX, roadY - 2);
  }
};

(function() {
  VL_TOW_SERVICE.ensureContact();

  // 1. Обработка звонка на номер 125-521 с 3 кнопками выбора прямо в экране вызова
  if (window.VL_PHONE) {
    const origStartCall = VL_PHONE.startCall.bind(VL_PHONE);
    VL_PHONE.startCall = function(num) {
      const clean = String(num || '').trim();
      if (clean === '125-521' || clean === '125521') {
        VL_STATE.phone.callHistory.unshift({
          id: 'call_' + Date.now(),
          name: 'Автопомощь 125-521',
          number: '125-521',
          time: VL_WORLD.formatDateTime()
        });
        VL_STATE.ui.activeCall = {
          name: 'Автопомощь 125-521',
          number: '125-521',
          isTowService: true,
          dialog: 'Диспетчер СТО «ГИПЕР АВТО»: Здравствуйте! Бригада автопомощи на связи. Выберите нужную услугу:'
        };
        this.render();
        return;
      }
      origStartCall(num);
    };

    const origRenderCalls = VL_PHONE.renderCalls.bind(VL_PHONE);
    VL_PHONE.renderCalls = function() {
      if (VL_STATE.ui.activeCall && VL_STATE.ui.activeCall.isTowService) {
        const c = VL_STATE.ui.activeCall;
        return `
          <div class="ph-call-screen">
            <div>
              <div class="ph-call-name">${c.name}</div>
              <div class="ph-call-num">${c.number}</div>
            </div>
            <div class="ph-call-dialog" style="font-size:12px">${c.dialog}</div>
            <div style="display:flex;flex-direction:column;gap:7px;width:100%">
              <button class="ph-btn-green" onclick="VL_TOW_SERVICE.orderService('repair')">1. Ремонт на месте (12 000 ₽)</button>
              <button class="ph-btn-green" style="background:#0284C7" onclick="VL_TOW_SERVICE.orderService('tow')">2. Буксировка в СТО (18 000 ₽)</button>
              <button class="ph-btn-red" onclick="VL_PHONE.endCall()">3. Отмена вызова (Бесплатно)</button>
            </div>
          </div>`;
      }
      return origRenderCalls();
    };
  }

  // 2. Отрисовка эвакуатора на улице поверх сцены
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    VL_TOW_SERVICE.updateAndDraw(ctx, window.innerWidth, window.innerHeight);
    origDrawPerson(ctx, x, y, scale);
  };
})();
