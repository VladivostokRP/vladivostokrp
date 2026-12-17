window.VL_TAXI = {
  carState: 'none', // 'none', 'arriving', 'waiting', 'leaving'
  carX: -180,
  targetX: 0,
  promptOpen: false,
  menuOpen: false,

  destinations: [
    { id: 'station_square', name: 'ЖД Вокзал Владивосток (Привокзальная площадь)', price: 180, spawnX: 420, walkMins: 25, walkEnergy: 16, walkSatiety: 10 },
    { id: 'hospital_street', name: 'Краевая Клиническая Больница и Аптека', price: 240, spawnX: 520, walkMins: 35, walkEnergy: 22, walkSatiety: 14 },
    { id: 'umvd_street', name: 'УМВД России по г. Владивостоку', price: 210, spawnX: 360, walkMins: 30, walkEnergy: 19, walkSatiety: 12 }
  ],

  registerDestination: function(dest) {
    if (!this.destinations.some(d => d.id === dest.id)) {
      this.destinations.push(dest);
    }
  },
  walkTo: function(destId) {
    const dest = this.destinations.find(d => d.id === destId);
    if (!dest) return;
    if (VL_WORLD.isIndoors()) {
      VL_UI.showToast('Сначала выйдите из здания на улицу!');
      return;
    }
    if (VL_STATE.stats.energy < dest.walkEnergy) {
      VL_UI.showToast(`Недостаточно бодрости для пешего перехода (нужно ${dest.walkEnergy}%)`);
      return;
    }
    VL_WORLD.advanceGameMinutes(dest.walkMins || 30);
    VL_STATE.stats.energy = Math.max(0, VL_STATE.stats.energy - (dest.walkEnergy || 18));
    VL_STATE.stats.satiety = Math.max(0, VL_STATE.stats.satiety - (dest.walkSatiety || 12));
    VL_STATE.location = dest.id;
    VL_STATE.player.x = dest.spawnX || 400;
    VL_WORLD.recalcTemp();
    VL_PHONE.powerOff();
    VL_UI.showToast(`Вы дошли пешком: ${dest.name} (+${dest.walkMins} мин)`);
  },

  callTaxi: function() {
    if (VL_WORLD.isIndoors()) {
      return 'Диспетчер Такси Максим: Выйдите на улицу — машина не может подъехать внутрь помещения.';
    }
    if (this.carState !== 'none') {
      return 'Диспетчер Такси Максим: Машина уже направлена к вам, ожидайте у обочины.';
    }
    this.carState = 'arriving';
    this.carX = -170;
    this.targetX = Math.max(140, Math.min(window.innerWidth - 220, VL_STATE.player.x - 45));
    VL_UI.showToast('Такси «Максим» выехало к вам!');
    return 'Диспетчер Такси Максим: Заказ принят! Белый седан Такси «Максим» подъезжает к вашему месту.';
  },
  updateAndDraw: function(ctx, w, h) {
    if (this.carState === 'none' || VL_WORLD.isIndoors()) return;
    const roadY = h - 78;
    const y = roadY + 6;

    if (this.carState === 'arriving') {
      this.carX += 5.5;
      if (this.carX >= this.targetX) {
        this.carX = this.targetX;
        this.carState = 'waiting';
        this.promptOpen = true;
        VL_UI.renderModals();
      }
    } else if (this.carState === 'leaving') {
      this.carX += 6.5;
      if (this.carX > w + 220) this.carState = 'none';
    }

    ctx.save();
    ctx.translate(this.carX, y);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(4, 22, 102, 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.roundRect(0, 4, 110, 21, 6); ctx.fill();
    ctx.beginPath(); ctx.roundRect(22, -6, 62, 12, 5); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.fillRect(26, -3, 54, 8);
    ctx.fillStyle = '#FACC15'; ctx.fillRect(4, 13, 102, 4); ctx.fillRect(46, -11, 18, 5);
    ctx.fillStyle = '#111827'; ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('МАКСИМ', 55, 16.5);
    [22, 88].forEach(wx => {
      ctx.fillStyle = '#090D16'; ctx.beginPath(); ctx.arc(wx, 25, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(wx, 25, 3.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  },
  acceptBoarding: function() {
    this.promptOpen = false;
    this.menuOpen = true;
    VL_UI.renderModals();
  },

  declineBoarding: function() {
    this.promptOpen = false;
    this.menuOpen = false;
    this.carState = 'leaving';
    VL_UI.renderModals();
  },

  orderTrip: function(destId) {
    const dest = this.destinations.find(d => d.id === destId);
    if (!dest) return;
    this.menuOpen = false;
    VL_UI.renderModals();
    VL_PHONE.sendBankSms(`Такси Максим: ${dest.name}`, dest.price, () => {
      VL_STATE.location = dest.id;
      VL_STATE.player.x = dest.spawnX;
      VL_TAXI.carX = dest.spawnX - 45;
      VL_TAXI.carState = 'leaving';
      VL_WORLD.recalcTemp();
      VL_UI.showToast(`Вы прибыли: ${dest.name}`);
    });
  },

  renderUi: function() {
    const pBox = document.getElementById('vl-taxi-prompt');
    const mBox = document.getElementById('vl-taxi-menu');
    if (pBox) pBox.style.display = this.promptOpen ? 'flex' : 'none';
    if (!mBox) return;
    if (!this.menuOpen) { mBox.style.display = 'none'; return; }

    const available = this.destinations.filter(d => d.id !== VL_STATE.location);
    mBox.style.display = 'flex';
    mBox.innerHTML = `
      <div class="win-box" style="width:430px">
        <div class="win-head"><span>Такси «Максим» — Выбор маршрута</span><button class="win-x" onclick="VL_TAXI.declineBoarding()">${VL_ICONS.closeX}</button></div>
        <div class="ph-list">
          ${available.map(d => `
            <div class="ph-card" style="background:#1E293B;padding:10px">
              <div><b>${d.name}</b><br><small style="color:#4ADE80">Стоимость поездки: ${d.price} ₽</small></div>
              <button class="btn-green" onclick="VL_TAXI.orderTrip('${d.id}')">Поехать</button>
            </div>
          `).join('')}
        </div>
        <div class="win-foot"><button class="btn-gray" onclick="VL_TAXI.declineBoarding()">Выйти из такси</button></div>
      </div>
    `;
  }
};
