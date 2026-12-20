window.VL_LTS_UI = {
  trunkCarUid: null,

  getNearestOwnCar: function() {
    VL_LTS_FX.ensureCarsWorldState();
    if (VL_WORLD.isIndoors()) return null;
    const loc = VL_STATE.location;
    const px = VL_STATE.player.x;
    let best = null, bestDist = 85;
    (VL_STATE.cars || []).forEach(car => {
      if (car.worldLoc !== loc) return;
      const d = Math.abs(px - car.worldX);
      if (d < bestDist) { best = car; bestDist = d; }
    });
    return best;
  },

  toggleEnterExitCar: function() {
    if (VL_LTS_FX.isDrivingStreet) {
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      VL_LTS_FX.isDrivingStreet = false;
      VL_LTS_FX.vx = 0;
      if (car) {
        // Машина остаётся строго на том месте, где игрок из неё вышел!
        car.worldLoc = VL_STATE.location;
        VL_STATE.player.x = Math.max(45, Math.min(window.innerWidth - 45, car.worldX - car.worldDir * 24));
        VL_UI.showToast(`Вы вышли из ${car.name}. Автомобиль оставлен на этом месте.`);
      }
      VL_LTS_FX.activeCarUid = null;
      return;
    }

    const near = this.getNearestOwnCar();
    if (!near) {
      VL_UI.showToast('Рядом нет вашего автомобиля. Заспавните его на парковку через меню [Q] → Мой гараж.');
      return;
    }
    if (near.locked) {
      VL_UI.showToast('Двери автомобиля закрыты! Нажмите [L], чтобы открыть центральный замок.');
      return;
    }
    VL_LTS_FX.activeCarUid = near.uid;
    VL_LTS_FX.isDrivingStreet = true;
    VL_LTS_FX.vx = 0;
    VL_STATE.isSitting = false;
    VL_UI.showToast(`Вы сели за руль ${near.name}. Нажмите [L] для запуска двигателя или выбора маршрута.`);
  },
  openCarControlMenu: function() {
    const car = VL_LTS_FX.isDrivingStreet
      ? VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid)
      : this.getNearestOwnCar();
    if (!car) {
      VL_STATE.ui.activeModal = 'lts_garage';
      VL_UI.renderModals();
      return;
    }
    VL_LTS_FX.activeCarUid = car.uid;
    VL_STATE.ui.activeModal = 'lts_car_menu';
    VL_UI.renderModals();
  },

  trunkPut: function(invIdx) {
    const car = VL_STATE.cars.find(c => c.uid === this.trunkCarUid);
    const it = VL_STATE.inventory[invIdx];
    if (!car || !it || car.trunk.length >= 20) return;
    car.trunk.push(it);
    VL_STATE.inventory.splice(invIdx, 1);
    VL_UI.renderModals();
  },

  trunkTake: function(trIdx) {
    const car = VL_STATE.cars.find(c => c.uid === this.trunkCarUid);
    const it = car && car.trunk[trIdx];
    if (!it || VL_STATE.inventory.length >= 48) return;
    VL_STATE.inventory.push(it);
    car.trunk.splice(trIdx, 1);
    VL_UI.renderModals();
  },

  renderGarageModal: function() {
    VL_LTS_FX.ensureCarsWorldState();
    const cars = VL_STATE.cars || [];
    return `
      <div class="win-box" style="width:520px">
        <div class="win-head"><span>Мой гараж — Личный транспорт (${cars.length})</span><button class="win-x" onclick="VL_UI.toggleModal('lts_garage')">${VL_ICONS.closeX}</button></div>
        <div class="ph-list" style="max-height:320px">
          ${cars.length === 0 ? '<p style="color:#CBD5E1;font-size:13px">У вас пока нет личного автомобиля. Посетите Автосалон «JAK» на трассе Владивосток — Артём!</p>' : cars.map(c => {
            const locTitle = VL_STATE.locationNames[c.worldLoc] || c.worldLoc;
            return `
              <div class="ph-card col" style="background:#1E293B;padding:10px">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <b>${c.name}</b>
                  <span style="font-size:11px;color:#38BDF8">${c.plate || 'Без номеров (УМВД)'}</span>
                </div>
                <small style="color:#94A3B8">Текущее местоположение: <b style="color:#F8FAFC">${locTitle}</b> • Топливо: ${Math.round(c.fuel)}/${c.maxFuel} л</small>
                <div class="ph-row-btns" style="margin-top:6px">
                  <button class="btn-green" onclick="if(VL_LTS_FX.spawnCarOnCurrentParking('${c.uid}')){VL_STATE.ui.activeModal=null;VL_UI.renderModals();}">Заспавнить на парковку</button>
                </div>
              </div>`;
          }).join('')}
        </div>
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('lts_garage')">Закрыть</button></div>
      </div>`;
  },
  renderCarControlModal: function() {
    const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
    if (!car) return '';
    return `
      <div class="win-box" style="width:460px">
        <div class="win-head"><span>Управление авто — ${car.name}</span><button class="win-x" onclick="VL_UI.toggleModal('lts_car_menu')">${VL_ICONS.closeX}</button></div>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:12px">
          <div style="background:#1E293B;padding:8px 10px;border-radius:8px;display:flex;justify-content:space-between">
            <span>Госномер: <b>${car.plate || 'Не зарегистрирован'}</b></span>
            <span>Бензин: <b style="color:#4ADE80">${Math.round(car.fuel)} / ${car.maxFuel} л</b></span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
            <button class="${car.engineOn ? 'btn-red' : 'btn-green'}" onclick="const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.engineOn=!c.engineOn;VL_UI.renderModals()">${car.engineOn ? 'Заглушить двигатель' : 'Завести двигатель'}</button>
            <button class="${car.lightsOn ? 'btn-blue' : 'btn-gray'}" onclick="const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.lightsOn=!c.lightsOn;VL_UI.renderModals()">${car.lightsOn ? 'Выключить фары' : 'Включить фары'}</button>
            <button class="${car.locked ? 'btn-red' : 'btn-green'}" onclick="const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.locked=!c.locked;VL_UI.renderModals()">${car.locked ? 'Открыть двери' : 'Закрыть двери'}</button>
            <button class="${car.hazardOn ? 'btn-blue' : 'btn-gray'}" onclick="const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.hazardOn=!c.hazardOn;VL_UI.renderModals()">${car.hazardOn ? 'Выкл. аварийку' : 'Вкл. аварийку'}</button>
          </div>
          <button class="btn-blue" onclick="VL_LTS_UI.trunkCarUid='${car.uid}';VL_STATE.ui.activeModal='lts_trunk';VL_UI.renderModals()">Открыть багажник (${car.trunk.length}/20 слотов)</button>
          ${VL_LTS_FX.isDrivingStreet ? `<button class="btn-green" style="padding:10px;font-weight:900" onclick="VL_STATE.ui.activeModal='lts_highway_prompt';VL_UI.renderModals()">Выехать на трассу (Навигатор маршрутов)</button>` : ''}
        </div>
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('lts_car_menu')">Закрыть</button></div>
      </div>`;
  },

  renderTrunkModal: function() {
    const car = VL_STATE.cars.find(c => c.uid === this.trunkCarUid);
    if (!car) return '';
    return `
      <div class="win-box" style="width:480px">
        <div class="win-head"><span>Багажник ${car.name} (${car.trunk.length}/20)</span><button class="win-x" onclick="VL_UI.toggleModal('lts_trunk')">${VL_ICONS.closeX}</button></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:11px">
          <div><b>В багажнике:</b><div class="ph-list" style="max-height:210px">${car.trunk.map((it, i) => `<div class="ph-card" style="background:#1E293B"><span>${VL_ITEMS_DB[it.id].name}</span><button class="btn-green" onclick="VL_LTS_UI.trunkTake(${i})">Взять</button></div>`).join('')}</div></div>
          <div><b>В инвентаре:</b><div class="ph-list" style="max-height:210px">${VL_STATE.inventory.map((it, i) => `<div class="ph-card" style="background:#1E293B"><span>${VL_ITEMS_DB[it.id].name}</span><button class="btn-blue" onclick="VL_LTS_UI.trunkPut(${i})">Убрать</button></div>`).join('')}</div></div>
        </div>
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('lts_trunk')">Закрыть</button></div>
      </div>`;
  },
  renderHighwayPrompt: function() {
    const dests = (VL_TAXI.destinations || []).filter(d => d.id !== VL_STATE.location);
    return `
      <div class="win-box" style="width:450px">
        <div class="win-head"><span>Навигатор ЛТС — Выбор пункта назначения</span><button class="win-x" onclick="VL_UI.toggleModal('lts_highway_prompt')">${VL_ICONS.closeX}</button></div>
        <div class="ph-list" style="max-height:290px">
          ${dests.map(d => `
            <div class="ph-card" style="background:#1E293B;padding:9px">
              <div><b>${d.name}</b><br><small style="color:#38BDF8">Дистанция: ~${Math.round((d.walkMins || 25) * 0.4)} км</small></div>
              <button class="btn-green" onclick="VL_LTS_HIGHWAY.startTrip('${d.id}')">Поехать</button>
            </div>
          `).join('')}
        </div>
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('lts_highway_prompt')">Остаться на улице</button></div>
      </div>`;
  }
};

(function() {
  VL_LTS_FX.ensureCarsWorldState();

  // 1. Рендер всех автомобилей игрока на их сохранённых позициях, дыма/фар и скрытие пешего персонажа за рулём
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const w = window.innerWidth, h = window.innerHeight;
    VL_LTS_FX.updateStreetPhysics(w, h);
    VL_LTS_FX.renderCarsAndParticles(ctx, w, h);
    if (VL_LTS_FX.isDrivingStreet) return;
    origDrawPerson(ctx, x, y, scale);
  };

  // 2. Подсказка взаимодействия рядом с личным автомобилем
  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    if (VL_LTS_FX.isDrivingStreet) {
      return { label: '[F] Выйти из авто • [L] Меню авто • [A/D] Ехать • [Space] Ручник', action: () => VL_LTS_UI.toggleEnterExitCar() };
    }
    const nearCar = VL_LTS_UI.getNearestOwnCar();
    if (nearCar) {
      return { label: `${nearCar.name}: [F] Сесть за руль • [L] Меню авто`, action: () => VL_LTS_UI.toggleEnterExitCar() };
    }
    return origInteract(w);
  };

  // 3. Модальные окна гаража, меню авто, багажника, выбора трассы и мини-игры езды + кнопка в радиальном меню [Q]
  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    const m = VL_STATE.ui.activeModal;
    if (m === 'lts_garage') { document.getElementById('vl-modal-layer').innerHTML = VL_LTS_UI.renderGarageModal(); return; }
    if (m === 'lts_car_menu') { document.getElementById('vl-modal-layer').innerHTML = VL_LTS_UI.renderCarControlModal(); return; }
    if (m === 'lts_trunk') { document.getElementById('vl-modal-layer').innerHTML = VL_LTS_UI.renderTrunkModal(); return; }
    if (m === 'lts_highway_prompt') { document.getElementById('vl-modal-layer').innerHTML = VL_LTS_UI.renderHighwayPrompt(); return; }
    if (m === 'lts_highway_drive') { document.getElementById('vl-modal-layer').innerHTML = VL_LTS_HIGHWAY.renderModal(); return; }
    origModals();

    if (m === 'radial') {
      const leftSlot = document.querySelector('.rad-left');
      if (leftSlot) {
        const carSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/></svg>';
        leftSlot.outerHTML = `<button class="rad-sec rad-left" style="border-color:#4ADE80" onclick="VL_STATE.ui.activeModal='lts_garage';VL_UI.renderModals()">${carSvg}<span>Мой гараж</span></button>`;
      }
    }
  };

  // 4. Горячие клавиши F (сесть/выйти), L (меню авто) и H (звуковой сигнал)
  window.addEventListener('keydown', function(e) {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (VL_STATE.player && VL_STATE.player.isUnconscious) return;
    if (e.code === 'KeyF' && !VL_STATE.ui.activeModal) VL_LTS_UI.toggleEnterExitCar();
    if (e.code === 'KeyL' && !VL_STATE.ui.activeModal) VL_LTS_UI.openCarControlMenu();
    if (e.code === 'KeyH' && VL_LTS_FX.isDrivingStreet) VL_LTS_FX.playHorn();
  });
})();
