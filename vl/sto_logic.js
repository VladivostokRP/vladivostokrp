window.VL_STO_LOGIC = {
  serviceCarUid: null,
  stoTab: 'repair',

  palette: [
    { name: 'Белый перламутр', hex: '#F8FAFC' },
    { name: 'Чёрный глянец', hex: '#090D16' },
    { name: 'Графитовый мат', hex: '#334155' },
    { name: 'Красный AMG', hex: '#DC2626' },
    { name: 'Синий BMW M', hex: '#1D4ED8' },
    { name: 'Голубой неон', hex: '#0284C7' },
    { name: 'Жёлтый Lamborghini', hex: '#FACC15' },
    { name: 'Зелёный изумруд', hex: '#15803D' },
    { name: 'Оранжевый спорт', hex: '#EA580C' },
    { name: 'Фиолетовый хамелеон', hex: '#7E22CE' },
    { name: 'Серебристый металлик', hex: '#CBD5E1' },
    { name: 'Золотой песок', hex: '#D97706' }
  ],

  ensureState: function() {
    if (VL_STATE.locationNames) {
      Object.assign(VL_STATE.locationNames, {
        sto_street: 'СТО «ГИПЕР АВТО» (ул. Снеговая)',
        sto_interior: 'СТО «ГИПЕР АВТО» • Ремзона (Подъёмники)'
      });
    }
  },

  orderStoService: function(title, cost, applyFn) {
    const car = VL_STATE.cars.find(c => c.uid === this.serviceCarUid);
    if (!car) { VL_UI.showToast('Сначала выберите или загоните автомобиль в бокс СТО!'); return; }
    VL_TUNING_FX.ensureCarTuning(car);
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
    VL_PHONE.sendBankSms(`СТО «ГИПЕР АВТО»: ${title}`, cost, () => {
      applyFn(car);
      VL_UI.showToast(`Услуга «${title}» успешно выполнена на ${car.name}!`);
    });
  },
  renderStoModal: function() {
    this.ensureState();
    const cars = VL_STATE.cars || [];
    if (!this.serviceCarUid && cars[0]) this.serviceCarUid = cars[0].uid;
    const car = cars.find(c => c.uid === this.serviceCarUid);
    if (car) VL_TUNING_FX.ensureCarTuning(car);

    return `
      <div class="win-box" style="width:680px;max-height:88vh;display:flex;flex-direction:column">
        <div class="win-head">
          <span>СТО «ГИПЕР АВТО» — Диагностика, Ремонт и Тюнинг</span>
          <button class="win-x" onclick="VL_UI.toggleModal('sto_menu')">${VL_ICONS.closeX}</button>
        </div>
        ${!car ? '<p style="color:#CBD5E1;font-size:13px">У вас нет личного автомобиля. Приобретите авто в Автосалоне «JAK»!</p>' : `
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px">
            <select style="flex:1;padding:6px;border-radius:8px" onchange="VL_STO_LOGIC.serviceCarUid=this.value;VL_UI.renderModals()">
              ${cars.map(c => `<option value="${c.uid}" ${c.uid === car.uid ? 'selected' : ''}>${c.name} (${c.plate || 'Б/Н'})</option>`).join('')}
            </select>
            <span style="font-size:12px">Состояние авто: <b style="color:${car.health > 50 ? '#4ADE80' : '#EF4444'}">${Math.round(car.health)}%</b></span>
          </div>
          <div class="ph-tabs">
            <button class="${this.stoTab === 'repair' ? 'act' : ''}" onclick="VL_STO_LOGIC.stoTab='repair';VL_UI.renderModals()">Ремонт и Стайлинг</button>
            <button class="${this.stoTab === 'tech' ? 'act' : ''}" onclick="VL_STO_LOGIC.stoTab='tech';VL_UI.renderModals()">Stage, Подвеска и Гидравлика</button>
            <button class="${this.stoTab === 'special' ? 'act' : ''}" onclick="VL_STO_LOGIC.stoTab='special';VL_UI.renderModals()">Аудио, Сабвуфер и Маячок</button>
          </div>
          <div class="ph-list" style="flex:1;padding-right:4px">
            ${this.stoTab === 'repair' ? `
              <div class="ph-card" style="background:#1E293B">
                <div><b>Капитальный ремонт двигателя и кузова</b><br><small>Восстанавливает состояние автомобиля до 100% после аварий</small></div>
                <button class="btn-green" onclick="VL_STO_LOGIC.orderStoService('Капремонт кузова и ДВС', 8500, c => { c.health = 100; })">8 500 ₽</button>
              </div>
              <div class="ph-card col" style="background:#1E293B">
                <b>Покраска кузова (15 000 ₽):</b>
                <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:5px">
                  ${this.palette.map(p => `<button style="background:${p.hex};color:${p.hex === '#F8FAFC' || p.hex === '#FACC15' || p.hex === '#CBD5E1' ? '#0F172A' : '#FFF'};border:1px solid #64748B;padding:4px 8px;border-radius:6px;font-size:10px;font-weight:700;cursor:pointer" onclick="VL_STO_LOGIC.orderStoService('Покраска: ${p.name}', 15000, c => { c.color = '${p.hex}'; })">${p.name}</button>`).join('')}
                </div>
              </div>
              <div class="ph-card col" style="background:#1E293B">
                <b>Неоновая подсветка днища (18 000 ₽):</b>
                <div class="ph-row-btns">
                  <button class="btn-blue" onclick="VL_STO_LOGIC.orderStoService('Неон: Синий', 18000, c => { c.neonColor = 'rgba(56,189,248,0.75)'; })">Синий</button>
                  <button class="btn-red" onclick="VL_STO_LOGIC.orderStoService('Неон: Красный', 18000, c => { c.neonColor = 'rgba(239,68,68,0.75)'; })">Красный</button>
                  <button class="btn-green" onclick="VL_STO_LOGIC.orderStoService('Неон: Изумруд', 18000, c => { c.neonColor = 'rgba(34,197,94,0.75)'; })">Зелёный</button>
                  <button class="btn-gray" onclick="VL_STO_LOGIC.orderStoService('Снятие неона', 2000, c => { c.neonColor = null; })">Снять</button>
                </div>
              </div>
            ` : this.stoTab === 'tech' ? `
              <div class="ph-card" style="background:#1E293B">
                <div><b>Чип-тюнинг двигателя (Текущий: Stage ${car.stage})</b><br><small>Увеличивает максимальную скорость и динамику разгона на трассе</small></div>
                <div class="ph-row-btns">
                  <button class="btn-blue" onclick="VL_STO_LOGIC.orderStoService('Чип-тюнинг Stage 1', 35000, c => { c.stage = 1; })">Stage 1 (35к)</button>
                  <button class="btn-blue" onclick="VL_STO_LOGIC.orderStoService('Чип-тюнинг Stage 2', 75000, c => { c.stage = 2; })">Stage 2 (75к)</button>
                  <button class="btn-green" onclick="VL_STO_LOGIC.orderStoService('Чип-тюнинг Stage 3', 140000, c => { c.stage = 3; })">Stage 3 (140к)</button>
                </div>
              </div>
              <div class="ph-card" style="background:#1E293B">
                <div><b>Занижение подвески (Текущее: -${(car.loweringMm || 0) * 10} мм)</b><br><small>Опускает клиренс автомобиля ближе к асфальту</small></div>
                <div class="ph-row-btns">
                  <button class="btn-gray" onclick="VL_STO_LOGIC.orderStoService('Заводской клиренс (0 мм)', 5000, c => { c.loweringMm = 0; })">Сток (0)</button>
                  <button class="btn-blue" onclick="VL_STO_LOGIC.orderStoService('Занижение -40 мм', 14000, c => { c.loweringMm = 4; })">-40 мм</button>
                  <button class="btn-blue" onclick="VL_STO_LOGIC.orderStoService('Занижение -70 мм', 19000, c => { c.loweringMm = 7; })">-70 мм</button>
                  <button class="btn-red" onclick="VL_STO_LOGIC.orderStoService('Стенс -100 мм', 25000, c => { c.loweringMm = 10; })">-100 мм</button>
                </div>
              </div>
              <div class="ph-card" style="background:#1E293B">
                <div><b>Гидравлическая подвеска (Lowrider)</b><br><small>Подъём/опускание осей с пульта [L] и прыжки (хоппинг) по кнопке [Ч]</small></div>
                ${car.hasHydraulics ? '<b style="color:#4ADE80">Установлено</b>' : `<button class="btn-green" onclick="VL_STO_LOGIC.orderStoService('Гидравлика Lowrider', 95000, c => { c.hasHydraulics = true; })">95 000 ₽</button>`}
              </div>
              <div class="ph-card" style="background:#1E293B">
                <div><b>Увеличенный топливный бак (+25 л)</b><br><small>Повышает запас хода по трассе Владивосток — Артём</small></div>
                ${car.hasBigTank ? '<b style="color:#4ADE80">Установлено</b>' : `<button class="btn-blue" onclick="VL_STO_LOGIC.orderStoService('Бак +25 литров', 22000, c => { c.hasBigTank = true; c.maxFuel += 25; c.fuel = c.maxFuel; })">22 000 ₽</button>`}
              </div>
            ` : `
              <div class="ph-card" style="background:#1E293B">
                <div><b>Автомобильная аудиосистема</b><br><small>Позволяет включать и слушать свои MP3-треки из Плеера в машине</small></div>
                ${car.hasAudio ? '<b style="color:#4ADE80">Установлено</b>' : `<button class="btn-green" onclick="VL_STO_LOGIC.orderStoService('Аудиосистема авто', 18000, c => { c.hasAudio = true; })">18 000 ₽</button>`}
              </div>
              <div class="ph-card" style="background:#1E293B">
                <div><b>Сабвуфер (вибрация кузова + звуковые волны + бас)</b><br><small>Усиливает басы, заставляет машину вибрировать и пускать звуковые волны</small></div>
                ${car.hasSubwoofer ? '<b style="color:#4ADE80">Установлено</b>' : `<button class="btn-green" onclick="VL_STO_LOGIC.orderStoService('Сабвуфер 1200W', 32000, c => { c.hasAudio = true; c.hasSubwoofer = true; })">32 000 ₽</button>`}
              </div>
              <div class="ph-card" style="background:#1E293B">
                <div><b>Проблесковый маячок (стробоскоп)</b><br><small>Вкл/Выкл в меню [L]. Попутные авто на трассе уступают вам полосу!</small></div>
                ${car.hasBeacon ? '<b style="color:#4ADE80">Установлено</b>' : `<button class="btn-blue" onclick="VL_STO_LOGIC.orderStoService('Проблесковый маячок', 65000, c => { c.hasBeacon = true; })">65 000 ₽</button>`}
              </div>
            `}
          </div>
        `}
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('sto_menu')">Закрыть</button></div>
      </div>`;
  },
  getNearbyAction: function(w) {
    this.ensureState();
    const loc = VL_STATE.location;
    const px = VL_STATE.player.x;
    const bw = Math.min(650, w * 0.68);

    if (loc === 'sto_street') {
      const bay1X = 34 + 18 + ((bw - 150) / 3) * 0.5;
      const doorX = 34 + bw - 59;
      if (VL_LTS_FX && VL_LTS_FX.isDrivingStreet && Math.abs(px - bay1X) < 85) {
        return {
          label: 'Заехать на машине в Бокс №1 СТО [E / Enter]',
          action: () => {
            this.serviceCarUid = VL_LTS_FX.activeCarUid;
            VL_LTS_FX.isDrivingStreet = false;
            VL_LTS_FX.vx = 0;
            VL_STATE.location = 'sto_interior';
            VL_STATE.player.x = w * 0.42;
            VL_UI.showToast('Автомобиль загнан на подъёмник Бокса №1!');
          }
        };
      }
      if (!VL_LTS_FX.isDrivingStreet && Math.abs(px - doorX) < 65) {
        return { label: 'Войти в СТО «ГИПЕР АВТО» [E / Enter]', action: () => { VL_STATE.location = 'sto_interior'; VL_STATE.player.x = 62; } };
      }
    } else if (loc === 'sto_interior') {
      if (Math.abs(px - 61) < 50) {
        return {
          label: 'Выйти на улицу (выехать из бокса) [E / Enter]',
          action: () => {
            VL_STATE.location = 'sto_street';
            const bay1X = 34 + 18 + ((bw - 150) / 3) * 0.5;
            const car = VL_STATE.cars.find(c => c.uid === this.serviceCarUid);
            if (car && car.worldLoc === 'sto_street') {
              car.worldX = bay1X;
              VL_STATE.player.x = bay1X;
            } else {
              VL_STATE.player.x = 34 + bw - 59;
            }
          }
        };
      }
      if (Math.abs(px - (w - 118)) < 90) {
        return { label: 'Мастер СТО — Ремонт и Тюнинг [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'sto_menu'; VL_UI.renderModals(); } };
      }
    }
    return null;
  }
};

(function() {
  VL_STO_LOGIC.ensureState();

  if (window.VL_WORLD) {
    const origIndoors = VL_WORLD.isIndoors.bind(VL_WORLD);
    VL_WORLD.isIndoors = function() {
      if (VL_STATE.location === 'sto_interior') return true;
      return origIndoors();
    };
  }

  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const loc = VL_STATE.location || '';
    const w = window.innerWidth, h = window.innerHeight;
    if (loc.indexOf('sto_') === 0 && window.VL_STO_SCENE) {
      VL_STO_SCENE.render(ctx, w, h);
    }
    const floorY = loc === 'sto_street' ? h * 0.62 + 12 : y;
    origDrawPerson(ctx, x, floorY, scale);
  };

  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    return VL_STO_LOGIC.getNearbyAction(w) || origInteract(w);
  };
  // Расширение меню авто [L] пультом гидравлики (перед/зад/сброс), маячком и состоянием авто + модалка СТО
  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    if (VL_STATE.ui.activeModal === 'sto_menu') {
      document.getElementById('vl-modal-layer').innerHTML = VL_STO_LOGIC.renderStoModal();
      return;
    }
    origModals();
    if (VL_STATE.ui.activeModal === 'lts_car_menu' && window.VL_LTS_FX) {
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      const foot = document.querySelector('#vl-modal-layer .win-foot');
      if (car && foot) {
        VL_TUNING_FX.ensureCarTuning(car);
        let extraHtml = `<div style="width:100%;display:flex;flex-direction:column;gap:6px;margin-bottom:8px;font-size:12px">`;
        extraHtml += `<div style="background:#1E293B;padding:6px 10px;border-radius:8px;display:flex;justify-content:space-between"><span>Состояние кузова/ДВС: <b style="color:${car.health > 50 ? '#4ADE80' : '#EF4444'}">${Math.round(car.health)}%</b></span><span>Тюнинг: <b>Stage ${car.stage}</b></span></div>`;
        if (car.hasBeacon) {
          extraHtml += `<button class="${car.beaconOn ? 'btn-red' : 'btn-blue'}" onclick="const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.beaconOn=!c.beaconOn;VL_UI.renderModals()">${car.beaconOn ? 'Выключить проблесковый маячок' : 'Включить проблесковый маячок'}</button>`;
        }
        if (car.hasHydraulics) {
          extraHtml += `<div style="background:#0F172A;padding:7px;border-radius:8px;border:1px solid #38BDF8">
            <div style="font-weight:700;margin-bottom:4px;color:#38BDF8">Пульт гидравлики (прыжок на кнопку [Ч]):</div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">
              <button class="btn-blue" style="font-size:10px;padding:4px" onclick="VL_TUNING_FX.frontLift=Math.min(12,VL_TUNING_FX.frontLift+4);VL_TUNING_FX.playHydraulicSound()">Перед ↑</button>
              <button class="btn-blue" style="font-size:10px;padding:4px" onclick="VL_TUNING_FX.rearLift=Math.min(12,VL_TUNING_FX.rearLift+4);VL_TUNING_FX.playHydraulicSound()">Зад ↑</button>
              <button class="btn-green" style="font-size:10px;padding:4px" onclick="VL_TUNING_FX.frontLift=8;VL_TUNING_FX.rearLift=8;VL_TUNING_FX.playHydraulicSound()">Всё ↑</button>
              <button class="btn-gray" style="font-size:10px;padding:4px" onclick="VL_TUNING_FX.frontLift=0;VL_TUNING_FX.rearLift=0;VL_TUNING_FX.playHydraulicSound()">Сброс ↓</button>
            </div>
          </div>`;
        }
        extraHtml += `</div>`;
        foot.insertAdjacentHTML('beforebegin', extraHtml);
      }
    }
  };

  // Расширение трассы: аварии снижают состояние авто (чинится в СТО), Stage повышает скорость, а включённый маячок заставляет трафик уступать полосу!
  if (window.VL_LTS_HIGHWAY) {
    const origHwUpdate = VL_LTS_HIGHWAY.updateAndRender.bind(VL_LTS_HIGHWAY);
    VL_LTS_HIGHWAY.updateAndRender = function() {
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      if (car) {
        VL_TUNING_FX.ensureCarTuning(car);
        if (car.health <= 0) {
          this.speedKmh = 0;
          VL_UI.showToast('Двигатель заглох (0% состояния)! Остановитесь и отремонтируйте авто в СТО.');
        }
        // Если включён проблесковый маячок — попутные машины в вашей полосе перестраиваются и уступают дорогу!
        if (car.beaconOn) {
          this.traffic.forEach(tr => {
            if (Math.abs(tr.y - this.carY) < 34 && tr.x > 130 && tr.x < 560) {
              tr.y += (this.carY < 180 ? 2.4 : -2.4);
              tr.y = Math.max(124, Math.min(240, tr.y));
            }
          });
        }
      }
      const prevSpd = this.speedKmh;
      origHwUpdate();
      // Фиксация удара/аварии (резкое падение скорости в origHwUpdate) -> повреждение кузова и ДВС
      if (car && prevSpd > 35 && this.speedKmh <= prevSpd * 0.5 && !VL_UI.keys['KeyS'] && !VL_UI.keys['Space']) {
        car.health = Math.max(0, car.health - 18);
        VL_UI.showToast(`ДТП! Состояние авто снизилось до ${Math.round(car.health)}%. Требуется ремонт в СТО!`);
      }
      // Прирост скорости от Stage 1 / 2 / 3
      if (car && car.stage > 0 && (VL_UI.keys['KeyW'] || VL_UI.keys['ArrowUp']) && car.health > 0) {
        this.speedKmh = Math.min(185 + car.stage * 22, this.speedKmh + car.stage * 0.45);
      }
    };
  }
})();
