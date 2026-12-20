window.VL_DROM_MARKET = {
  routeMeta: {
    id: 'autorynok_street',
    name: 'Авторынок «Зелёный Угол» (Владивосток)',
    price: 340,
    spawnX: 300,
    walkMins: 42,
    walkEnergy: 26,
    walkSatiety: 16,
    carParkingX: 680,
    roadLaneY: 60
  },
  dromTab: 'buy',
  dromSearch: '',
  marketListings: [],
  playerListings: [],
  sellCarUid: '',

  initListings: function() {
    if (this.marketListings.length > 0 || !window.VL_JAK_CARS) return;
    const sampleIds = ['honda_fit', 'corolla_fielder', 'toyota_alphard', 'suzuki_jimny', 'toyota_rav4', 'toyota_harrier', 'bmw_3', 'mb_eclass', 'porsche_cayenne', 'toyota_lc300'];
    const years = [2016, 2018, 2020, 2019, 2021, 2020, 2017, 2018, 2021, 2022];
    const sellers = ['Алексей К.', 'Дмитрий В.', 'Сергей П.', 'Игорь Т.', 'Максим Л.', 'Роман С.', 'Андрей Г.', 'Виктор М.', 'Олег Н.', 'Евгений Б.'];
    sampleIds.forEach((mid, i) => {
      const m = VL_JAK_CARS.getById(mid);
      const discountPrice = Math.round(m.price * (0.76 + (i % 4) * 0.04));
      this.marketListings.push({
        id: 'drom_' + i,
        modelId: m.id,
        name: m.name,
        year: years[i],
        mileage: (28 + i * 14) * 1000,
        price: discountPrice,
        seller: sellers[i],
        color: m.color,
        accent: m.accent
      });
    });
  },
  buyUsedCar: function(listingId) {
    this.initListings();
    const idx = this.marketListings.findIndex(x => x.id === listingId);
    if (idx === -1) return;
    const item = this.marketListings[idx];
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
    VL_PHONE.sendBankSms(`Дром / Авторынок: ${item.name} (${item.year} г.)`, item.price, () => {
      this.marketListings.splice(idx, 1);
      VL_STATE.cars.push({
        uid: 'car_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        modelId: item.modelId,
        name: item.name,
        price: item.price,
        color: item.color,
        accent: item.accent,
        plate: null,
        toPassed: false,
        kitBought: false,
        worldLoc: 'autorynok_street',
        worldX: 240,
        worldDir: 1,
        isParked: true,
        boughtAtMin: VL_STATE.time.totalGameMinutes || 0
      });
      VL_UI.showToast(`Вы купили ${item.name} (${item.year} г.)! Авто ждёт на площадке Авторынка.`);
    });
  },

  publishPlayerCar: function() {
    const uid = document.getElementById('drom-sell-uid').value;
    const price = Math.max(50000, Number(document.getElementById('drom-sell-price').value || 0));
    const idx = VL_STATE.cars.findIndex(c => c.uid === uid);
    if (idx === -1 || !price) { VL_UI.showToast('Выберите авто и укажите корректную цену!'); return; }
    const car = VL_STATE.cars[idx];
    if (window.VL_LTS_FX && VL_LTS_FX.activeCarUid === car.uid) {
      VL_LTS_FX.isDrivingStreet = false;
      VL_LTS_FX.activeCarUid = null;
    }
    VL_STATE.cars.splice(idx, 1);
    this.playerListings.push({
      id: 'pl_drom_' + Date.now(),
      car: car,
      price: price,
      postedAtMin: VL_STATE.time.totalGameMinutes || 0,
      sellDelayMin: 18 + Math.floor(Math.random() * 25)
    });
    VL_UI.showToast(`Объявление «${car.name}» за ${price.toLocaleString('ru-RU')} ₽ опубликовано на Дроме!`);
    if (VL_PHONE.isOpen) VL_PHONE.render();
  },

  checkNpcPurchases: function() {
    if (!this.playerListings.length || !window.VL_STATE) return;
    const nowMin = VL_STATE.time.totalGameMinutes || 0;
    for (let i = this.playerListings.length - 1; i >= 0; i--) {
      const ad = this.playerListings[i];
      if (nowMin - ad.postedAtMin >= ad.sellDelayMin) {
        this.playerListings.splice(i, 1);
        VL_STATE.bank.balance += ad.price;
        VL_STATE.bank.history.unshift({ title: `Дром: продажа «${ad.car.name}»`, amount: ad.price, date: VL_WORLD.formatDateTime() });
        VL_STATE.phone.sms.unshift({
          id: 'sms_drom_' + Date.now(),
          sender: 'ДВБанк • Дром',
          short: `Поступление +${ad.price.toLocaleString('ru-RU')} ₽`,
          full: `Ваш автомобиль «${ad.car.name}» куплен покупателем на Дроме! На карту зачислено ${ad.price.toLocaleString('ru-RU')} ₽.`,
          time: VL_WORLD.formatDateTime(),
          unread: true
        });
        VL_UI.showToast(`Ваш автомобиль «${ad.car.name}» купили на Дроме! +${ad.price.toLocaleString('ru-RU')} ₽ на карту.`);
      }
    }
  },
  drawStreet: function(ctx, w, h) {
    this.initListings();
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);

    const groundY = h * 0.62;
    const roadY = h - 76;

    // 1. Арка «АВТОРЫНОК ЗЕЛЁНЫЙ УГОЛ» и павильон оформления ДКП
    ctx.fillStyle = '#1E3A8A'; ctx.fillRect(36, groundY - 165, 210, 165);
    ctx.fillStyle = '#DC2626'; ctx.fillRect(36, groundY - 165, 210, 32);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('АВТОРЫНОК «ЗЕЛЁНЫЙ УГОЛ»', 141, groundY - 145);
    VL_BANK_STREET.drawGlassDoor(ctx, 112, groundY - 72, 58, 72, 'ОФОРМЛЕНИЕ [E]', '#DC2626');

    // 2. Торговые ряды автомобилей с зелёными табличками цен на лобовом стекле
    const rowStart = 275;
    const showList = this.marketListings.slice(0, 4);
    showList.forEach((item, idx) => {
      const cx = rowStart + idx * 165;
      if (cx > w - 80) return;
      if (window.VL_JAK_CARS) {
        VL_JAK_CARS.drawDetailedCar(ctx, item.modelId, cx, groundY - 16, 0.88, -1, `${item.year} ГОД`);
      }
      ctx.fillStyle = '#15803D'; ctx.fillRect(cx - 46, groundY - 58, 92, 18);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(item.price / 1000)} тыс. ₽`, cx, groundY - 46);
    });

    VL_SCENE.drawBrickGround(ctx, w, groundY, roadY - groundY, season);
    VL_SCENE.peds.filter(p => !p.indoor).forEach(p => VL_SCENE.drawNpcPed(ctx, p, groundY + 12));
    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B'; ctx.fillRect(0, roadY, w, 76);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 38); ctx.lineTo(w, roadY + 38); ctx.stroke(); ctx.setLineDash([]);
    VL_SCENE.cars.forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY, tod));
  },

  renderDromPhoneApp: function() {
    this.initListings();
    const q = this.dromSearch.toLowerCase().trim();
    const list = this.marketListings.filter(x => !q || x.name.toLowerCase().includes(q));
    return `
      <div style="display:flex;flex-direction:column;height:100%;background:#F8FAFC;color:#0F172A;border-radius:14px;padding:8px">
        <div class="ph-app-head" style="color:#DC2626;margin-bottom:5px"><span>ДРОМ • ВЛАДИВОСТОК</span><small style="color:#475569">${list.length} авто</small></div>
        <div class="ph-tabs">
          <button class="${this.dromTab === 'buy' ? 'act' : ''}" style="${this.dromTab === 'buy' ? 'background:#DC2626;color:#FFF' : 'background:#E2E8F0;color:#0F172A'}" onclick="VL_DROM_MARKET.dromTab='buy';VL_PHONE.render()">Купить авто</button>
          <button class="${this.dromTab === 'sell' ? 'act' : ''}" style="${this.dromTab === 'sell' ? 'background:#DC2626;color:#FFF' : 'background:#E2E8F0;color:#0F172A'}" onclick="VL_DROM_MARKET.dromTab='sell';VL_PHONE.render()">Продать своё (${this.playerListings.length})</button>
        </div>
        ${this.dromTab === 'buy' ? `
          <input value="${this.dromSearch}" placeholder="Марка, модель..." oninput="VL_DROM_MARKET.dromSearch=this.value;VL_PHONE.render()" style="padding:5px;border:1px solid #CBD5E1;border-radius:6px;margin-bottom:6px;font-size:11px">
          <div class="ph-list" style="flex:1">
            ${list.map(it => `
              <div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:8px;padding:7px;display:flex;flex-direction:column;gap:3px">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <b style="font-size:11px;color:#0F172A">${it.name}, ${it.year}</b>
                  <b style="font-size:11px;color:#15803D">${it.price.toLocaleString('ru-RU')} ₽</b>
                </div>
                <div style="font-size:9.5px;color:#64748B">Пробег: ${it.mileage.toLocaleString('ru-RU')} км • Продавец: ${it.seller}</div>
                <button class="ph-sm-green" style="margin-top:3px" onclick="VL_DROM_MARKET.buyUsedCar('${it.id}')">Купить (СМС ДВБанк)</button>
              </div>
            `).join('')}
          </div>
        ` : `
          <div style="background:#FFFFFF;border:1px solid #CBD5E1;border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:6px;font-size:11px">
            <b>Разместить свой автомобиль:</b>
            <select id="drom-sell-uid" style="padding:5px;border:1px solid #CBD5E1;border-radius:6px">
              ${(VL_STATE.cars || []).length === 0 ? '<option value="">Нет личных авто</option>' : VL_STATE.cars.map(c => `<option value="${c.uid}">${c.name} (${c.plate || 'Б/Н'})</option>`).join('')}
            </select>
            <input id="drom-sell-price" type="number" placeholder="Ваша цена продажи в ₽" style="padding:5px;border:1px solid #CBD5E1;border-radius:6px">
            <button class="ph-btn-green" style="background:#DC2626" onclick="VL_DROM_MARKET.publishPlayerCar()">Опубликовать на Дроме</button>
          </div>
          <div class="ph-list" style="flex:1;margin-top:6px">
            ${this.playerListings.map(ad => `
              <div style="background:#FEF2F2;border:1px solid #FCA5A5;border-radius:8px;padding:7px;font-size:10.5px">
                <b>${ad.car.name}</b> — <b style="color:#DC2626">${ad.price.toLocaleString('ru-RU')} ₽</b><br>
                <span style="color:#64748B">Статус: ищем покупателя (деньги придут на карту ДВБ)</span>
              </div>
            `).join('')}
          </div>
        `}
      </div>`;
  }
};

if (window.VL_TAXI && typeof VL_TAXI.registerDestination === 'function') {
  VL_TAXI.registerDestination(VL_DROM_MARKET.routeMeta);
}

(function() {
  if (VL_STATE.locationNames) VL_STATE.locationNames.autorynok_street = 'Авторынок «Зелёный Угол»';

  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    if (VL_STATE.location === 'autorynok_street') VL_DROM_MARKET.drawStreet(ctx, window.innerWidth, window.innerHeight);
    origDrawPerson(ctx, x, VL_STATE.location === 'autorynok_street' ? window.innerHeight * 0.62 + 12 : y, scale);
  };

  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    if (VL_STATE.location === 'autorynok_street' && Math.abs(VL_STATE.player.x - 141) < 65) {
      return { label: 'Авторынок «Зелёный Угол» — Каталог и ДКП [E / Enter]', action: () => { VL_PHONE.open(); VL_PHONE.openApp('drom'); } };
    }
    return origInteract(w);
  };

  if (window.VL_PHONE) {
    const origPh = VL_PHONE.render.bind(VL_PHONE);
    VL_PHONE.render = function() {
      if (this.isOpen && this.activeApp === 'drom') {
        const scr = document.getElementById('vl-phone-screen');
        if (scr) { scr.innerHTML = VL_DROM_MARKET.renderDromPhoneApp(); return; }
      }
      origPh();
    };
  }

  setInterval(() => VL_DROM_MARKET.checkNpcPurchases(), 4000);
})();
