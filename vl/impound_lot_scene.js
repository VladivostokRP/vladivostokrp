window.VL_IMPOUND = {
  routeMeta: {
    id: 'impound_street',
    name: 'Штраф-стоянка ГИБДД (ул. Котельникова)',
    price: 290,
    spawnX: 260,
    walkMins: 34,
    walkEnergy: 21,
    walkSatiety: 13,
    carParkingX: 680,
    roadLaneY: 60
  },

  releaseCar: function(uid) {
    const car = (VL_STATE.cars || []).find(c => c.uid === uid && c.isImpounded);
    if (!car) return;
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
    VL_PHONE.sendBankSms(`Штраф-стоянка ГИБДД: Выкуп ТС (${car.name})`, 12000, () => {
      car.isImpounded = false;
      const pos = VL_LTS_FX.getParkingPos('impound_street', window.innerWidth);
      car.worldLoc = 'impound_street';
      car.worldX = pos.x;
      car.worldDir = 1;
      car.isParked = true;
      VL_UI.showToast(`Автомобиль «${car.name}» выкуплен со штраф-стоянки за 12 000 ₽!`);
    });
  },

  renderKppModal: function() {
    const impounded = (VL_STATE.cars || []).filter(c => c.isImpounded);
    return `
      <div class="win-box" style="width:460px">
        <div class="win-head"><span>КПП Штраф-стоянки ГИБДД — Выдача ТС</span><button class="win-x" onclick="VL_UI.toggleModal('impound_kpp')">${VL_ICONS.closeX}</button></div>
        <div class="ph-list" style="max-height:280px">
          ${impounded.length === 0 ? '<p style="color:#CBD5E1;font-size:13px">На штраф-стоянке нет ваших задержанных автомобилей.</p>' : impounded.map(c => `
            <div class="ph-card" style="background:#1E293B;padding:10px">
              <div><b>${c.name}</b><br><small style="color:#F87171">Задержано сотрудниками ДПС</small></div>
              <button class="btn-green" onclick="VL_IMPOUND.releaseCar('${c.uid}')">Забрать (12 000 ₽)</button>
            </div>
          `).join('')}
        </div>
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('impound_kpp')">Закрыть</button></div>
      </div>`;
  },
  drawStreet: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);

    const groundY = h * 0.62;
    const roadY = h - 76;

    // 1. Огороженная территория штраф-стоянки с высоким забором и колючей проволокой
    const lotX = 245;
    const lotW = Math.max(340, w - lotX - 28);
    ctx.fillStyle = '#334155'; ctx.fillRect(lotX, groundY - 124, lotW, 124);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2; ctx.strokeRect(lotX, groundY - 124, lotW, 124);
    // Колючая проволока поверху ограждения
    for (let wx = lotX; wx < lotX + lotW; wx += 14) {
      ctx.beginPath(); ctx.arc(wx + 7, groundY - 128, 6, 0, Math.PI * 2); ctx.stroke();
    }

    // Задержанные автомобили на территории штраф-стоянки
    const impounded = (VL_STATE.cars || []).filter(c => c.isImpounded);
    impounded.forEach((car, idx) => {
      if (idx > 2) return;
      if (window.VL_JAK_CARS) {
        VL_JAK_CARS.drawDetailedCar(ctx, car.modelId || 'toyota_lc300', lotX + 95 + idx * 145, groundY - 22, 0.85, -1, car.plate || 'АРЕСТ');
      }
    });
    if (window.VL_TOW_SERVICE) {
      VL_TOW_SERVICE.drawTowTruck(ctx, lotX + lotW - 110, groundY - 22);
    }

    // 2. Здание КПП ГИБДД слева, дежурный инспектор и шлагбаум
    ctx.fillStyle = '#1E3A8A'; ctx.fillRect(42, groundY - 142, 165, 142);
    ctx.fillStyle = '#DC2626'; ctx.fillRect(42, groundY - 142, 165, 24);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('КПП • ШТРАФ-СТОЯНКА', 124, groundY - 126);
    ctx.fillStyle = '#BAE6FD'; ctx.fillRect(62, groundY - 102, 125, 44);
    if (window.VL_UMVD) VL_UMVD.drawOfficer(ctx, 124, groundY - 58);

    // Красно-белый шлагбаум и вывеска взаимодействия [E / Enter]
    ctx.fillStyle = '#0F172A'; ctx.fillRect(206, groundY - 46, 12, 46);
    for (let bx = 0; bx < 5; bx++) {
      ctx.fillStyle = bx % 2 === 0 ? '#DC2626' : '#FFFFFF';
      ctx.fillRect(218 + bx * 16, groundY - 42, 16, 6);
    }
    ctx.fillStyle = '#0F172A'; ctx.fillRect(54, groundY - 164, 140, 16);
    ctx.fillStyle = '#FACC15'; ctx.font = 'bold 8.5px sans-serif';
    ctx.fillText('ЗАБРАТЬ АВТО [E]', 124, groundY - 153);

    VL_SCENE.drawBrickGround(ctx, w, groundY, roadY - groundY, season);
    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B'; ctx.fillRect(0, roadY, w, 76);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 38); ctx.lineTo(w, roadY + 38); ctx.stroke(); ctx.setLineDash([]);
    VL_SCENE.cars.forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY, tod));
  }
};

if (window.VL_TAXI && typeof VL_TAXI.registerDestination === 'function') {
  VL_TAXI.registerDestination(VL_IMPOUND.routeMeta);
}

(function() {
  if (VL_STATE.locationNames) VL_STATE.locationNames.impound_street = 'Штраф-стоянка ГИБДД';

  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    if (VL_STATE.location === 'impound_street') VL_IMPOUND.drawStreet(ctx, window.innerWidth, window.innerHeight);
    origDrawPerson(ctx, x, VL_STATE.location === 'impound_street' ? window.innerHeight * 0.62 + 12 : y, scale);
  };

  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    if (VL_STATE.location === 'impound_street' && Math.abs(VL_STATE.player.x - 124) < 75) {
      return { label: 'КПП Штраф-стоянки ГИБДД — Забрать авто (12 000 ₽) [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'impound_kpp'; VL_UI.renderModals(); } };
    }
    return origInteract(w);
  };

  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    if (VL_STATE.ui.activeModal === 'impound_kpp') {
      document.getElementById('vl-modal-layer').innerHTML = VL_IMPOUND.renderKppModal();
      return;
    }
    origModals();
  };
})();
