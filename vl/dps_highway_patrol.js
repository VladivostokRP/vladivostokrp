window.VL_DPS_PATROL = {
  tripCounter: 0,
  activePost: false,
  postDist: 0,
  postX: 0,
  stopSignLit: false,
  dialogOpen: false,
  pursuitActive: false,
  pursuitCarX: -120,
  pursuitCarY: 185,
  ramCount: 0,
  badgeOpen: false,
  kpzHoursLeft: 0,

  ensureFinesState: function() {
    if (!VL_STATE.fines) VL_STATE.fines = [];
  },

  addFine: function(reason, amount) {
    this.ensureFinesState();
    VL_STATE.fines.push({ id: 'fn_' + Date.now() + '_' + Math.random(), reason: reason, amount: amount, date: VL_WORLD.formatDateTime() });
    if (VL_STATE.fines.length > 10) {
      // Более 10 неоплаченных штрафов — лишение В/У!
      VL_STATE.hasDriverLicense = false;
      const licIdx = VL_STATE.documents.findIndex(d => d.id === 27);
      if (licIdx !== -1) VL_STATE.documents.splice(licIdx, 1);
      if (VL_STATE.gosuslugi) VL_STATE.gosuslugi.driverLicense = null;
      VL_UI.showToast('У вас более 10 неоплаченных штрафов! Инспектор ДПС изъял Водительское удостоверение!');
    }
  },

  payAllFines: function() {
    this.ensureFinesState();
    if (!VL_STATE.fines.length) { VL_UI.showToast('У вас нет неоплаченных штрафов ГИБДД!'); return; }
    const total = VL_STATE.fines.reduce((s, f) => s + f.amount, 0);
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
    VL_PHONE.sendBankSms(`ГИБДД УМВД: Оплата штрафов (${VL_STATE.fines.length} шт.)`, total, () => {
      VL_STATE.fines = [];
      VL_UI.showToast('Все штрафы ГИБДД успешно оплачены!');
    });
  },
  drawDpsCarAndCrew: function(ctx, x, y, withOfficers) {
    const blink = Math.floor(Date.now() / 130) % 2 === 0;
    ctx.save();
    ctx.translate(x, y);

    // Патрульный седан ДПС (белый с синей полосой ГИБДД, гербом и люстрой)
    ctx.fillStyle = 'rgba(2,6,23,0.45)';
    ctx.beginPath(); ctx.ellipse(0, 22, 62, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.roundRect(-56, 2, 112, 18, 5); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-30, -14, 58, 17, 5); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.fillRect(-25, -11, 48, 12);
    // Синяя полоса ДПС и надпись
    ctx.fillStyle = '#1D4ED8'; ctx.fillRect(-54, 9, 108, 5);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 5.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ДПС • 125', 0, 13.5);

    // Красно-синяя мигалка на крыше
    ctx.fillStyle = blink ? '#EF4444' : '#3B82F6';
    ctx.fillRect(-12, -18, 11, 4);
    ctx.fillStyle = blink ? '#3B82F6' : '#EF4444';
    ctx.fillRect(1, -18, 11, 4);
    const gl = ctx.createRadialGradient(0, -16, 2, 0, -16, 48);
    gl.addColorStop(0, blink ? 'rgba(239,68,68,0.65)' : 'rgba(59,130,246,0.65)');
    gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, -16, 48, 0, Math.PI * 2); ctx.fill();

    // Колёса
    [-35, 35].forEach(wx => {
      ctx.fillStyle = '#090D16'; ctx.beginPath(); ctx.arc(wx, 20, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(wx, 20, 5, 0, Math.PI * 2); ctx.fill();
    });

    // Двое инспекторов ДПС в форме, фуражках с красным кантом и светоотражающих жилетах
    if (withOfficers) {
      [-22, 24].forEach((ox, idx) => {
        ctx.fillStyle = '#1E293B'; ctx.fillRect(ox - 6, -34, 12, 24);
        ctx.fillStyle = '#A3E635'; ctx.fillRect(ox - 6, -32, 12, 14); // светоотражающий жилет ДПС
        ctx.fillStyle = '#F3C6A5'; ctx.beginPath(); ctx.arc(ox, -41, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1E293B'; ctx.fillRect(ox - 8, -48, 16, 4); // фуражка
        ctx.fillStyle = '#DC2626'; ctx.fillRect(ox - 7, -45, 14, 1.5); // красный кант
        if (idx === 1) {
          // Жезл регулировщика в руке
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(ox + 7, -34, 3, 12);
          ctx.fillStyle = '#0F172A'; ctx.fillRect(ox + 7, -31, 3, 3);
          ctx.fillRect(ox + 7, -25, 3, 3);
        }
      });
    }
    ctx.restore();
  },
  openOfficerBadge: function() {
    this.badgeOpen = true;
    const overlay = document.getElementById('vl-doc-overlay');
    const book = document.getElementById('vl-passport-book');
    const body = document.getElementById('vl-doc-content');
    if (!overlay || !book || !body) return;

    body.innerHTML = `
      <div class="pp-book-wrapper">
        <div class="pp-spread" style="border-color:#7F1D1D;width:450px">
          <div class="pp-page" style="background:linear-gradient(180deg,#FEF2F2,#FFFFFF)">
            <div class="pp-header-title" style="color:#7F1D1D !important">МИНИСТЕРСТВО ВНУТРЕННИХ ДЕЛ РОССИЙСКОЙ ФЕДЕРАЦИИ<br><span style="font-size:10px">СЛУЖЕБНОЕ УДОСТОВЕРЕНИЕ • ПРК № 048219</span></div>
            <div class="pp-bottom-flex" style="margin-top:8px">
              <div class="pp-photo-box">
                <svg viewBox="0 0 90 110" width="88" height="108">
                  <rect width="90" height="110" fill="#DBEAFE"/>
                  <path d="M16 110 C16 80, 74 80, 74 110 Z" fill="#1E293B"/>
                  <polygon points="45,82 36,96 54,96" fill="#BAE6FD"/>
                  <ellipse cx="45" cy="48" rx="18" ry="22" fill="#F3C6A5"/>
                  <rect x="23" y="24" width="44" height="10" rx="3" fill="#1E293B"/>
                  <rect x="25" y="32" width="40" height="3" fill="#DC2626"/>
                  <circle cx="38" cy="47" r="2" fill="#0F172A"/><circle cx="52" cy="47" r="2" fill="#0F172A"/>
                </svg>
                <div class="pp-photo-seal">УГИБДД 125</div>
              </div>
              <div class="pp-person-data">
                <div class="pp-row"><span>Звание и должность</span><b>СТ. ЛЕЙТЕНАНТ ПОЛИЦИИ • ИНСПЕКТОР ДПС</b></div>
                <div class="pp-row"><span>Фамилия, Имя, Отчество</span><b>СОКОЛОВ АРТЕМ ВЛАДИМИРОВИЧ</b></div>
                <div class="pp-row"><span>Подразделение</span><b>ОБ ДПС ГИБДД УМВД РОССИИ ПО Г. ВЛАДИВОСТОКУ</b></div>
                <div class="pp-row-2">
                  <div><span>Личный номер</span><b>ПРК-254819</b></div>
                  <div><span>Действительно до</span><b>31.12.2029</b></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    overlay.style.display = 'flex';
    book.classList.remove('pp-state-open', 'pp-state-closing');
    book.classList.add('pp-state-closed');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      book.classList.remove('pp-state-closed');
      book.classList.add('pp-state-open');
    }));
  },

  inspectDocuments: function() {
    const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
    if (!car) return;
    this.dialogOpen = false;
    this.activePost = false;

    const hasLicense = VL_STATE.hasDriverLicense || VL_STATE.documents.some(d => d.id === 27);
    const daysOwned = ((VL_STATE.time.totalGameMinutes || 0) - (car.boughtAtMin || 0)) / 1440;
    const issues = [];

    if (!hasLicense) {
      car.isImpounded = true;
      car.worldLoc = 'impound_street';
      VL_LTS_FX.isDrivingStreet = false;
      VL_LTS_FX.activeCarUid = null;
      VL_LTS_HIGHWAY.active = false;
      VL_STATE.location = 'impound_street';
      VL_STATE.player.x = 260;
      VL_STATE.ui.activeModal = null;
      VL_UI.renderModals();
      VL_UI.showToast('У вас нет В/У! Автомобиль отправлен на Штраф-стоянку (выкуп 12 000 ₽ на КПП).');
      return;
    }

    if (!car.lightsOn) { issues.push('езда без включённых фар'); this.addFine('Езда без ближнего света фар', 1500); }
    if ((car.health || 100) < 75) { issues.push('неисправность кузова/ДВС > 25%'); this.addFine('Управление неисправным ТС', 3000); }
    if (!car.plate && daysOwned >= 7) { issues.push('просрочка регистрации ТС (> 7 дней)'); this.addFine('Управление ТС без номеров > 7 дн.', 5000); }

    if (issues.length === 0) {
      VL_UI.showToast('Инспектор ДПС проверил паспорт, В/У и СТС: нарушений не выявлено. Счастливого пути!');
    } else {
      VL_UI.showToast('Инспектор ДПС выписал штраф за: ' + issues.join(', ') + '. Оплата в УМВД.');
    }
  },
  arrestToKpz: function(car) {
    this.pursuitActive = false;
    this.activePost = false;
    VL_LTS_HIGHWAY.active = false;
    if (car) {
      car.isImpounded = true;
      car.worldLoc = 'impound_street';
      car.health = 20;
    }
    VL_LTS_FX.isDrivingStreet = false;
    VL_LTS_FX.activeCarUid = null;

    this.addFine('Неподчинение требованию об остановке ДПС', 30000);
    VL_WORLD.advanceGameMinutes(48 * 60);
    VL_STATE.location = 'umvd_interior';
    VL_STATE.player.x = window.innerWidth - 140;
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
    VL_UI.showToast('Вы задержаны! Надеты наручники, вы провели 48 часов в КПЗ УМВД, авто на штраф-стоянке, штраф +30 000 ₽.');
  }
};

(function() {
  if (!window.VL_LTS_HIGHWAY) return;

  const origStartTrip = VL_LTS_HIGHWAY.startTrip.bind(VL_LTS_HIGHWAY);
  VL_LTS_HIGHWAY.startTrip = function(destId) {
    origStartTrip(destId);
    VL_DPS_PATROL.tripCounter++;
    VL_DPS_PATROL.activePost = (VL_DPS_PATROL.tripCounter % 4 === 0);
    VL_DPS_PATROL.postDist = this.distanceTotal * (0.3 + Math.random() * 0.45);
    VL_DPS_PATROL.postX = 760;
    VL_DPS_PATROL.stopSignLit = false;
    VL_DPS_PATROL.dialogOpen = false;
    VL_DPS_PATROL.pursuitActive = false;
    VL_DPS_PATROL.pursuitCarX = -110;
    VL_DPS_PATROL.ramCount = 0;
  };

  const origHwLoop = VL_LTS_HIGHWAY.updateAndRender.bind(VL_LTS_HIGHWAY);
  VL_LTS_HIGHWAY.updateAndRender = function() {
    const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
    if (VL_DPS_PATROL.dialogOpen) {
      this.speedKmh = 0;
    }
    origHwLoop();

    const cv = document.getElementById('lts-highway-canvas');
    if (!cv || !car) return;
    const ctx = cv.getContext('2d');
    const pxSpd = this.speedKmh * 0.085;

    if (VL_DPS_PATROL.activePost && this.distanceLeft <= VL_DPS_PATROL.postDist) {
      VL_DPS_PATROL.postX -= pxSpd;
      VL_DPS_PATROL.drawDpsCarAndCrew(ctx, VL_DPS_PATROL.postX, 94, true);

      if (VL_DPS_PATROL.postX < 520 && VL_DPS_PATROL.postX > 40) {
        VL_DPS_PATROL.stopSignLit = true;
        if (window.VL_AUTOSCHOOL_SCENE) {
          VL_AUTOSCHOOL_SCENE.drawRoadSign(ctx, 350, 48, 'stop', 24);
        }
        ctx.fillStyle = '#0F172A'; ctx.fillRect(255, 76, 190, 18);
        ctx.fillStyle = '#FACC15'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('ДПС: ОСТАНОВИТЕСЬ [S] У ОБОЧИНЫ!', 350, 88);
      }

      if (VL_DPS_PATROL.stopSignLit && Math.abs(VL_DPS_PATROL.postX - 165) < 95 && this.speedKmh < 8 && !VL_DPS_PATROL.dialogOpen) {
        VL_DPS_PATROL.dialogOpen = true;
        VL_UI.showToast('Инспектор ДПС подошёл! Нажмите [E/Enter] показать документы или [K] потребовать удостоверение.');
      }

      if (VL_DPS_PATROL.stopSignLit && VL_DPS_PATROL.postX < 35 && !VL_DPS_PATROL.dialogOpen && !VL_DPS_PATROL.pursuitActive) {
        VL_DPS_PATROL.pursuitActive = true;
        VL_DPS_PATROL.pursuitCarX = -80;
        VL_DPS_PATROL.pursuitCarY = this.carY;
        VL_UI.showToast('ВЫ НЕ ОСТАНОВИЛИСЬ! Экипаж ДПС начал погоню с сиреной!');
      }
    }

    if (VL_DPS_PATROL.pursuitActive) {
      const dpsSpeed = 168;
      const rel = (dpsSpeed - this.speedKmh) * 0.055;
      VL_DPS_PATROL.pursuitCarX += rel;
      VL_DPS_PATROL.pursuitCarY += (this.carY - VL_DPS_PATROL.pursuitCarY) * 0.08;
      VL_DPS_PATROL.drawDpsCarAndCrew(ctx, VL_DPS_PATROL.pursuitCarX, VL_DPS_PATROL.pursuitCarY, false);

      if (VL_DPS_PATROL.pursuitCarX < -240) {
        VL_DPS_PATROL.pursuitActive = false;
        VL_DPS_PATROL.activePost = false;
        VL_UI.showToast('Вы оторвались от патруля ДПС и скрылись за горизонтом!');
      }

      if (VL_DPS_PATROL.pursuitCarX >= 88) {
        VL_DPS_PATROL.pursuitCarX = 76;
        car.health = Math.max(0, (car.health || 100) - 0.85);
        this.speedKmh = Math.max(0, this.speedKmh - 1.2);
        if (car.health <= 0 || this.speedKmh <= 2) {
          VL_DPS_PATROL.arrestToKpz(car);
        }
      }
    }
  };

  window.addEventListener('keydown', function(e) {
    if (!VL_DPS_PATROL.dialogOpen) return;
    if (e.code === 'KeyE' || e.code === 'Enter') {
      e.preventDefault();
      VL_DPS_PATROL.inspectDocuments();
    } else if (e.code === 'KeyK') {
      e.preventDefault();
      VL_DPS_PATROL.openOfficerBadge();
    }
  });

  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    origModals();
    if (VL_STATE.ui.activeModal === 'umvd_duty') {
      VL_DPS_PATROL.ensureFinesState();
      const box = document.querySelector('#vl-modal-layer .win-box');
      if (box && VL_STATE.fines.length > 0) {
        const sum = VL_STATE.fines.reduce((s, f) => s + f.amount, 0);
        const btns = box.querySelectorAll('button');
        btns.forEach(b => {
          if (b.textContent.includes('Оплатить штрафы')) {
            b.textContent = `4. Оплатить штрафы (${VL_STATE.fines.length} шт. • ${sum.toLocaleString('ru-RU')} ₽)`;
            b.className = 'btn-red';
            b.onclick = () => VL_DPS_PATROL.payAllFines();
          }
        });
      }
    }
  };
})();
