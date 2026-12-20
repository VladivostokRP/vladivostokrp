window.VL_CLIMATE_CRUISE = {
  dragState: null,

  ensureCarSystems: function(car) {
    if (!car) return;
    if (!car.climate) {
      car.climate = {
        mode: 0, // 0..4
        recirc: false,
        fanSpeed: 0, // 0..4
        rearDefrost: false,
        tempSetting: 22, // 16..32 °C
        acOn: false
      };
    }
    if (car.hasCruise === undefined) car.hasCruise = false;
    if (car.cruiseOn === undefined) car.cruiseOn = false;
    if (car.cruiseLimit === undefined) car.cruiseLimit = 90;
    if (car.boughtAtMin === undefined) car.boughtAtMin = VL_STATE.time.totalGameMinutes || 0;
  },

  getCabinTemp: function(car) {
    this.ensureCarSystems(car);
    const outside = Math.round(VL_STATE.weather.temp || 0);
    const cl = car.climate;
    if (!car.engineOn || cl.fanSpeed === 0) {
      return Math.round(outside + 2);
    }
    const power = cl.fanSpeed / 4;
    let target = cl.tempSetting;
    if (cl.acOn && target > outside) target = Math.max(16, outside - 4);
    const diff = target - outside;
    return Math.round(outside + diff * (0.45 + power * 0.55));
  },
  startKnobDrag: function(e, uid, knobType) {
    if (e.target && e.target.tagName === 'BUTTON') return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    this.dragState = {
      uid: uid,
      type: knobType,
      cx: rect.left + rect.width * 0.5,
      cy: rect.top + rect.height * 0.5
    };
    this.updateKnobFromPointer(e.clientX, e.clientY);
  },

  updateKnobFromPointer: function(clientX, clientY) {
    const st = this.dragState;
    if (!st) return;
    const car = VL_STATE.cars.find(c => c.uid === st.uid);
    if (!car) return;
    this.ensureCarSystems(car);

    // Вычисляем угол поворота крутилки относительно центра (-135° .. +135°)
    let deg = Math.atan2(clientY - st.cy, clientX - st.cx) * (180 / Math.PI) + 90;
    if (deg > 180) deg -= 360;
    const clamped = Math.max(-135, Math.min(135, deg));
    const norm = (clamped + 135) / 270; // 0.0 .. 1.0

    let changed = false;
    if (st.type === 'mode') {
      const nextMode = Math.round(norm * 4);
      if (car.climate.mode !== nextMode) { car.climate.mode = nextMode; changed = true; }
    } else if (st.type === 'fan') {
      const nextFan = Math.round(norm * 4);
      if (car.climate.fanSpeed !== nextFan) { car.climate.fanSpeed = nextFan; changed = true; }
    } else if (st.type === 'temp') {
      const nextTemp = Math.round(16 + norm * 16);
      if (car.climate.tempSetting !== nextTemp) { car.climate.tempSetting = nextTemp; changed = true; }
    }

    if (changed) {
      this.playClickSound();
      VL_UI.renderModals();
    }
  },

  wheelKnob: function(e, uid, knobType) {
    e.preventDefault();
    const car = VL_STATE.cars.find(c => c.uid === uid);
    if (!car) return;
    this.ensureCarSystems(car);
    const dir = e.deltaY < 0 ? 1 : -1;
    if (knobType === 'mode') car.climate.mode = Math.max(0, Math.min(4, car.climate.mode + dir));
    else if (knobType === 'fan') car.climate.fanSpeed = Math.max(0, Math.min(4, car.climate.fanSpeed + dir));
    else if (knobType === 'temp') car.climate.tempSetting = Math.max(16, Math.min(32, car.climate.tempSetting + dir));
    this.playClickSound();
    VL_UI.renderModals();
  },
  playClickSound: function() {
    try {
      if (!VL_LTS_FX.audioCtx) VL_LTS_FX.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = VL_LTS_FX.audioCtx;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(950, ctx.currentTime);
      g.gain.setValueAtTime(0.03, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.025);
    } catch (e) {}
  },

  renderClimatePanelHtml: function(car) {
    this.ensureCarSystems(car);
    const cl = car.climate;
    const cabinT = this.getCabinTemp(car);
    const modeNames = ['Лицо', 'Лицо + Ноги', 'Ноги', 'Ноги + Стекло', 'Обдув стекла'];
    const modeAngle = -120 + cl.mode * 60;
    const fanAngle = -110 + cl.fanSpeed * 55;
    const tempAngle = -125 + ((cl.tempSetting - 16) / 16) * 250;

    // 1-в-1 панель климат-контроля по фото: серый пластиковый корпус, 3 хромированных ободка, пиктограммы, 0-4, сине-красная дуга и A/C
    return `
      <div style="background:linear-gradient(180deg,#52525B 0%,#3F3F46 55%,#27272A 100%);border:2px solid #71717A;border-radius:16px 16px 22px 22px;padding:12px 14px;margin-top:6px;box-shadow:inset 0 2px 6px rgba(255,255,255,0.2),0 8px 20px rgba(0,0,0,0.6)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:10px;color:#E4E4E7">
          <span style="font-weight:800;letter-spacing:0.5px">ПАНЕЛЬ УПРАВЛЕНИЯ КЛИМАТОМ (КРУТИТЕ МЫШКОЙ)</span>
          <span style="background:#09090B;border:1px solid #38BDF8;padding:2px 8px;border-radius:6px;color:#38BDF8;font-weight:900">САЛОН: ${cabinT > 0 ? '+' + cabinT : cabinT}°C</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;align-items:center;text-align:center">
          <!-- ЛЕВАЯ КРУТИЛКА: 5 режимов обдува по кругу + кнопка рециркуляции -->
          <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
            <div onmousedown="VL_CLIMATE_CRUISE.startKnobDrag(event,'${car.uid}','mode')" onwheel="VL_CLIMATE_CRUISE.wheelKnob(event,'${car.uid}','mode')" style="width:92px;height:92px;border-radius:50%;background:radial-gradient(circle,#18181B 52%,#E4E4E7 57%,#71717A 62%,#27272A 66%,#18181B 100%);border:2px solid #A1A1AA;position:relative;cursor:grab;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 14px rgba(0,0,0,0.75)">
              <svg viewBox="0 0 92 92" width="92" height="92" style="position:absolute;inset:0;pointer-events:none">
                <circle cx="15" cy="54" r="2.2" fill="#E4E4E7"/><path d="M18 54h5" stroke="#E4E4E7" stroke-width="1.3"/>
                <circle cx="22" cy="26" r="2.2" fill="#E4E4E7"/><path d="M25 26h5M24 30l3 3" stroke="#E4E4E7" stroke-width="1.3"/>
                <circle cx="46" cy="14" r="2.2" fill="#E4E4E7"/><path d="M46 18l3 4" stroke="#E4E4E7" stroke-width="1.3"/>
                <path d="M66 24h8l-2 5h-4zM70 29l2 3" stroke="#E4E4E7" stroke-width="1.2" fill="none"/>
                <path d="M72 51h9l-2 6h-5z" stroke="#F97316" stroke-width="1.3" fill="none"/>
              </svg>
              <!-- Вращающийся барашек с белой риской -->
              <div style="width:62px;height:62px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#3F3F46,#09090B);border:2px solid #D4D4D8;position:relative;display:flex;align-items:center;justify-content:center;transform:rotate(${modeAngle}deg);pointer-events:none">
                <div style="position:absolute;top:2px;width:4px;height:12px;background:#FFFFFF;border-radius:2px;box-shadow:0 0 4px #FFF"></div>
              </div>
              <button onclick="event.stopPropagation();const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.climate.recirc=!c.climate.recirc;VL_UI.renderModals()" title="Рециркуляция воздуха" style="position:absolute;width:34px;height:34px;border-radius:50%;border:1.5px solid ${cl.recirc ? '#FACC15' : '#52525B'};background:#18181B;color:${cl.recirc ? '#FACC15' : '#E4E4E7'};cursor:pointer;display:flex;align-items:center;justify-content:center">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 14h16l-2-5H6l-2 5z"/><path d="M15 11H9l2-2M9 11l2 2"/></svg>
              </button>
            </div>
            <span style="font-size:10px;color:#F4F4F5;font-weight:700">${modeNames[cl.mode]}</span>
          </div>
          <!-- СРЕДНЯЯ КРУТИЛКА: Скорость вентилятора 0..4 + кнопка обогрева заднего стекла -->
          <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
            <div onmousedown="VL_CLIMATE_CRUISE.startKnobDrag(event,'${car.uid}','fan')" onwheel="VL_CLIMATE_CRUISE.wheelKnob(event,'${car.uid}','fan')" style="width:92px;height:92px;border-radius:50%;background:radial-gradient(circle,#18181B 52%,#E4E4E7 57%,#71717A 62%,#27272A 66%,#18181B 100%);border:2px solid #A1A1AA;position:relative;cursor:grab;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 14px rgba(0,0,0,0.75)">
              <svg viewBox="0 0 92 92" width="92" height="92" style="position:absolute;inset:0;pointer-events:none;font-family:sans-serif;font-weight:800;font-size:9px;fill:#E4E4E7">
                <text x="15" y="45">0</text>
                <text x="24" y="23">1</text>
                <text x="44" y="15">2</text>
                <text x="64" y="23">3</text>
                <text x="73" y="45">4</text>
                <circle cx="15" cy="57" r="3" fill="none" stroke="#E4E4E7" stroke-width="1.2"/>
              </svg>
              <div style="width:62px;height:62px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#3F3F46,#09090B);border:2px solid #D4D4D8;position:relative;display:flex;align-items:center;justify-content:center;transform:rotate(${fanAngle}deg);pointer-events:none">
                <div style="position:absolute;top:2px;width:4px;height:12px;background:#FFFFFF;border-radius:2px;box-shadow:0 0 4px #FFF"></div>
              </div>
              <button onclick="event.stopPropagation();const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.climate.rearDefrost=!c.climate.rearDefrost;VL_UI.renderModals()" title="Обогрев заднего стекла" style="position:absolute;width:34px;height:34px;border-radius:50%;border:1.5px solid ${cl.rearDefrost ? '#F97316' : '#52525B'};background:#18181B;color:${cl.rearDefrost ? '#F97316' : '#E4E4E7'};cursor:pointer;display:flex;align-items:center;justify-content:center">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 15c1-2-1-4 0-6M12 15c1-2-1-4 0-6M16 15c1-2-1-4 0-6"/></svg>
              </button>
            </div>
            <span style="font-size:10px;color:#F4F4F5;font-weight:700">Обдув: ${cl.fanSpeed} / 4</span>
          </div>

          <!-- ПРАВАЯ КРУТИЛКА: Сине-красная шкала температуры (16..32°C) + центральная кнопка A/C -->
          <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
            <div onmousedown="VL_CLIMATE_CRUISE.startKnobDrag(event,'${car.uid}','temp')" onwheel="VL_CLIMATE_CRUISE.wheelKnob(event,'${car.uid}','temp')" style="width:92px;height:92px;border-radius:50%;background:radial-gradient(circle,#18181B 52%,#E4E4E7 57%,#71717A 62%,#27272A 66%,#18181B 100%);border:2px solid #A1A1AA;position:relative;cursor:grab;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 14px rgba(0,0,0,0.75)">
              <svg viewBox="0 0 92 92" width="92" height="92" style="position:absolute;inset:0;pointer-events:none">
                <path d="M 18 66 A 36 36 0 0 1 46 10" fill="none" stroke="#0284C7" stroke-width="4.5" stroke-linecap="round"/>
                <path d="M 46 10 A 36 36 0 0 1 74 66" fill="none" stroke="#DC2626" stroke-width="4.5" stroke-linecap="round"/>
              </svg>
              <div style="width:62px;height:62px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#3F3F46,#09090B);border:2px solid #D4D4D8;position:relative;display:flex;align-items:center;justify-content:center;transform:rotate(${tempAngle}deg);pointer-events:none">
                <div style="position:absolute;top:2px;width:4px;height:12px;background:#FFFFFF;border-radius:2px;box-shadow:0 0 4px #FFF"></div>
              </div>
              <button onclick="event.stopPropagation();const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.climate.acOn=!c.climate.acOn;VL_UI.renderModals()" title="Кондиционер A/C" style="position:absolute;width:34px;height:34px;border-radius:50%;border:1.5px solid ${cl.acOn ? '#38BDF8' : '#52525B'};background:${cl.acOn ? '#0369A1' : '#18181B'};color:#FFFFFF;font-size:9.5px;font-weight:900;cursor:pointer">A/C</button>
            </div>
            <span style="font-size:10px;color:#FACC15;font-weight:800">Температура: ${cl.tempSetting}°C</span>
          </div>
        </div>
      </div>`;
  }
};
(function() {
  // Глобальные слушатели плавного перетаскивания (вращения) крутилок мышкой
  window.addEventListener('mousemove', function(e) {
    if (VL_CLIMATE_CRUISE.dragState) VL_CLIMATE_CRUISE.updateKnobFromPointer(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', function() {
    VL_CLIMATE_CRUISE.dragState = null;
  });

  // 1. Влияние климат-контроля машины на температуру персонажа и HUD при нахождении за рулём
  if (window.VL_WORLD) {
    const origGetTemp = VL_WORLD.getDisplayTemp.bind(VL_WORLD);
    VL_WORLD.getDisplayTemp = function() {
      if (window.VL_LTS_FX && VL_LTS_FX.isDrivingStreet) {
        const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
        if (car) return VL_CLIMATE_CRUISE.getCabinTemp(car);
      }
      return origGetTemp();
    };
  }

  // 2. Добавление панели с 3 крутилками и круиз-контроля в меню авто [L] + пункт Круиз-контроля в СТО
  const origRenderModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    origRenderModals();
    const m = VL_STATE.ui.activeModal;

    if (m === 'lts_car_menu' && window.VL_LTS_FX) {
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      const foot = document.querySelector('#vl-modal-layer .win-foot');
      if (car && foot) {
        VL_CLIMATE_CRUISE.ensureCarSystems(car);
        let html = VL_CLIMATE_CRUISE.renderClimatePanelHtml(car);
        if (car.hasCruise) {
          html += `
            <div style="background:#0F172A;border:1px solid #22C55E;border-radius:10px;padding:8px;margin-top:6px;display:flex;justify-content:space-between;align-items:center;font-size:11px">
              <div><b>Круиз-контроль:</b> <span style="color:${car.cruiseOn ? '#4ADE80' : '#94A3B8'}">${car.cruiseOn ? 'АКТИВЕН (Лимит ' + car.cruiseLimit + ' км/ч)' : 'ВЫКЛ'}</span></div>
              <div style="display:flex;gap:4px">
                <button class="btn-gray" style="padding:3px 7px" onclick="const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.cruiseLimit=Math.max(40,c.cruiseLimit-10);VL_UI.renderModals()">-10</button>
                <button class="btn-gray" style="padding:3px 7px" onclick="const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.cruiseLimit=Math.min(180,c.cruiseLimit+10);VL_UI.renderModals()">+10</button>
                <button class="${car.cruiseOn ? 'btn-red' : 'btn-green'}" style="padding:3px 8px" onclick="const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.cruiseOn=!c.cruiseOn;VL_UI.renderModals()">${car.cruiseOn ? 'Выкл' : 'Вкл'}</button>
              </div>
            </div>`;
        }
        foot.insertAdjacentHTML('beforebegin', html);
      }
    }

    if (m === 'sto_menu' && window.VL_STO_LOGIC && VL_STO_LOGIC.stoTab === 'tech') {
      const list = document.querySelector('#vl-modal-layer .ph-list');
      const car = VL_STATE.cars.find(c => c.uid === VL_STO_LOGIC.serviceCarUid);
      if (list && car) {
        VL_CLIMATE_CRUISE.ensureCarSystems(car);
        list.insertAdjacentHTML('beforeend', `
          <div class="ph-card" style="background:#1E293B">
            <div><b>Круиз-контроль (ограничитель скорости)</b><br><small>Позволяет задать лимит скорости (40–180 км/ч), выше которого машина не разгонится на трассе</small></div>
            ${car.hasCruise ? '<b style="color:#4ADE80">Установлено</b>' : `<button class="btn-green" onclick="VL_STO_LOGIC.orderStoService('Круиз-контроль', 25000, c => { c.hasCruise = true; })">25 000 ₽</button>`}
          </div>`);
      }
    }
  };

  // 3. Ограничение скорости на трассе по круиз-контролю + панель быстрого управления круизом прямо в окне трассы
  if (window.VL_LTS_HIGHWAY) {
    const origHwModal = VL_LTS_HIGHWAY.renderModal.bind(VL_LTS_HIGHWAY);
    VL_LTS_HIGHWAY.renderModal = function() {
      let html = origHwModal();
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      if (car && car.hasCruise) {
        VL_CLIMATE_CRUISE.ensureCarSystems(car);
        const bar = `<div style="background:#0F172A;border:1px solid #334155;border-radius:8px;padding:6px 10px;margin-top:8px;display:flex;justify-content:space-between;align-items:center;font-size:12px">
          <span>Круиз-контроль: <b id="hw-cruise-lbl" style="color:${car.cruiseOn ? '#4ADE80' : '#94A3B8'}">${car.cruiseOn ? 'ВКЛ (Лимит ' + car.cruiseLimit + ' км/ч)' : 'ВЫКЛ'}</b></span>
          <div style="display:flex;gap:5px">
            <button class="btn-gray" style="padding:3px 8px" onclick="const c=VL_STATE.cars.find(x=>x.uid===VL_LTS_FX.activeCarUid);c.cruiseLimit=Math.max(40,c.cruiseLimit-10);document.getElementById('hw-cruise-lbl').textContent=c.cruiseOn?'ВКЛ (Лимит '+c.cruiseLimit+' км/ч)':'ВЫКЛ'">-10 км/ч</button>
            <button class="btn-gray" style="padding:3px 8px" onclick="const c=VL_STATE.cars.find(x=>x.uid===VL_LTS_FX.activeCarUid);c.cruiseLimit=Math.min(180,c.cruiseLimit+10);document.getElementById('hw-cruise-lbl').textContent=c.cruiseOn?'ВКЛ (Лимит '+c.cruiseLimit+' км/ч)':'ВЫКЛ'">+10 км/ч</button>
            <button class="btn-blue" style="padding:3px 10px" onclick="const c=VL_STATE.cars.find(x=>x.uid===VL_LTS_FX.activeCarUid);c.cruiseOn=!c.cruiseOn;this.textContent=c.cruiseOn?'Выкл круиз':'Вкл круиз';document.getElementById('hw-cruise-lbl').textContent=c.cruiseOn?'ВКЛ (Лимит '+c.cruiseLimit+' км/ч)':'ВЫКЛ'">${car.cruiseOn ? 'Выкл круиз' : 'Вкл круиз'}</button>
          </div>
        </div>`;
        html = html.replace('<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">', bar + '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">');
      }
      return html;
    };

    const origHwLoop = VL_LTS_HIGHWAY.updateAndRender.bind(VL_LTS_HIGHWAY);
    VL_LTS_HIGHWAY.updateAndRender = function() {
      origHwLoop();
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      if (car && car.hasCruise && car.cruiseOn && this.speedKmh > car.cruiseLimit) {
        this.speedKmh = car.cruiseLimit;
        const spdEl = document.getElementById('hw-speed-val');
        if (spdEl) spdEl.textContent = Math.round(this.speedKmh) + ' км/ч (КРУИЗ)';
      }
    };
  }
})();
