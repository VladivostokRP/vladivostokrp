window.VL_DPS_UI = {
  panelVisible: false,
  lastVerdict: '',

  showStopPanel: function() {
    this.panelVisible = true;
    this.lastVerdict = '';
    this.renderOverlay();
  },

  hideStopPanel: function() {
    this.panelVisible = false;
    const el = document.getElementById('vl-dps-stop-panel');
    if (el) el.remove();
  },

  handleDocsCheck: function() {
    if (!window.VL_DPS_PATROL) return;
    VL_DPS_PATROL.inspectDocuments();
    this.hideStopPanel();
  },

  handleShowBadge: function() {
    if (!window.VL_DPS_PATROL) return;
    VL_DPS_PATROL.openOfficerBadge();
  },

  handleFleePursuit: function() {
    if (!window.VL_DPS_PATROL || !window.VL_LTS_HIGHWAY) return;
    VL_DPS_PATROL.dialogOpen = false;
    VL_DPS_PATROL.pursuitActive = true;
    VL_DPS_PATROL.pursuitCarX = 65;
    VL_DPS_PATROL.pursuitCarY = VL_LTS_HIGHWAY.carY;
    VL_LTS_HIGHWAY.speedKmh = 65;
    this.hideStopPanel();
    VL_UI.showToast('Вы нажали на газ и ушли от инспектора! Началась погоня ДПС!');
  },
  renderOverlay: function() {
    let el = document.getElementById('vl-dps-stop-panel');
    if (!this.panelVisible) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'vl-dps-stop-panel';
      el.style.cssText = 'position:fixed;inset:0;z-index:9600;background:rgba(2,6,23,0.68);display:flex;align-items:center;justify-content:center;pointer-events:auto';
      document.body.appendChild(el);
    }

    const finesCount = (VL_STATE.fines || []).length;
    const finesSum = (VL_STATE.fines || []).reduce((s, f) => s + f.amount, 0);
    const car = (VL_STATE.cars || []).find(c => c.uid === (VL_LTS_FX && VL_LTS_FX.activeCarUid));

    el.innerHTML = `
      <div class="win-box" style="width:480px;border:2px solid #3B82F6;background:rgba(15,23,42,0.97)">
        <div class="win-head" style="border-bottom-color:#1D4ED8">
          <span style="color:#60A5FA">ОБ ДПС ГИБДД УМВД • ОСТАНОВКА ТРАНСПОРТА</span>
          <span style="font-size:11px;color:#FACC15">Пост №125</span>
        </div>
        <div style="display:flex;gap:12px;align-items:center;background:#1E293B;padding:10px;border-radius:10px;margin-bottom:10px">
          <svg viewBox="0 0 64 64" width="56" height="56" style="flex-shrink:0;background:#0F172A;border-radius:10px;border:1px solid #3B82F6">
            <path d="M12 64 C12 46, 52 46, 52 64 Z" fill="#1E293B"/>
            <polygon points="32,48 26,56 38,56" fill="#BAE6FD"/>
            <ellipse cx="32" cy="30" rx="11" ry="13" fill="#F3C6A5"/>
            <rect x="17" y="14" width="30" height="7" rx="2" fill="#1E293B"/>
            <rect x="19" y="20" width="26" height="2" fill="#DC2626"/>
            <circle cx="32" cy="17.5" r="1.8" fill="#FACC15"/>
          </svg>
          <div style="font-size:12px;line-height:1.35">
            <b style="color:#F8FAFC">Ст. лейтенант полиции Соколов А.В.</b>
            <div style="color:#93C5FD;margin-top:2px">«Здравия желаю! Инспектор ДПС Соколов. Предъявите водительское удостоверение, паспорт и СТС на автомобиль.»</div>
          </div>
        </div>

        <div style="background:#0F172A;padding:8px 10px;border-radius:8px;font-size:11px;color:#CBD5E1;margin-bottom:10px;display:flex;justify-content:space-between">
          <span>Авто: <b>${car ? car.name : 'ТС'}</b> (${car && car.plate ? car.plate : 'Без номеров'})</span>
          <span>Штрафы: <b style="color:${finesCount > 0 ? '#F87171' : '#4ADE80'}">${finesCount} шт. (${finesSum.toLocaleString('ru-RU')} ₽)</b></span>
        </div>

        <div style="display:flex;flex-direction:column;gap:7px">
          <button class="btn-green" style="padding:10px;font-size:13px;font-weight:800" onclick="VL_DPS_UI.handleDocsCheck()">1. Передать документы на проверку [E / Enter]</button>
          <button class="btn-blue" style="padding:9px;font-size:12px" onclick="VL_DPS_UI.handleShowBadge()">2. Потребовать служебное удостоверение сотрудника [K]</button>
          <button class="btn-gray" style="padding:8px;font-size:12px" onclick="VL_UI.showToast('Текущих неоплаченных штрафов: ${finesCount} шт. на сумму ${finesSum.toLocaleString('ru-RU')} ₽ (оплата в дежурной части УМВД)')">3. Уточнить наличие штрафов ГИБДД</button>
          <button class="btn-red" style="padding:8px;font-size:12px" onclick="VL_DPS_UI.handleFleePursuit()">4. Нажать на газ и уехать (Погоня ДПС)</button>
        </div>
      </div>`;
  }
};
(function() {
  if (!window.VL_DPS_PATROL || !window.VL_LTS_HIGHWAY) return;

  // Перехватываем цикл трассы, чтобы окно остановки ДПС открывалось гарантированно при замедлении возле экипажа
  const origHwLoop = VL_LTS_HIGHWAY.updateAndRender.bind(VL_LTS_HIGHWAY);
  VL_LTS_HIGHWAY.updateAndRender = function() {
    origHwLoop();

    if (VL_DPS_PATROL.dialogOpen && !VL_DPS_UI.panelVisible) {
      VL_DPS_UI.showStopPanel();
    }

    // Расширяем зону срабатывания остановки у поста (чтобы игрок мог остановиться на любой полосе при скорости < 22 км/ч)
    if (VL_DPS_PATROL.activePost && VL_DPS_PATROL.stopSignLit && !VL_DPS_PATROL.dialogOpen && !VL_DPS_PATROL.pursuitActive) {
      if (Math.abs(VL_DPS_PATROL.postX - 165) < 135 && this.speedKmh < 22) {
        this.speedKmh = 0;
        VL_DPS_PATROL.dialogOpen = true;
        VL_DPS_UI.showStopPanel();
      }
    }
  };

  // Закрытие панели ДПС при завершении поездки или аресте
  setInterval(function() {
    if (VL_DPS_UI.panelVisible && (!VL_DPS_PATROL.dialogOpen || !VL_LTS_HIGHWAY.active)) {
      VL_DPS_UI.hideStopPanel();
    }
  }, 250);
})();
