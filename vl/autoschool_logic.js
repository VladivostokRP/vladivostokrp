window.VL_AUTOSCHOOL = {
  ensureState: function() {
    if (VL_STATE.autoschoolPaid === undefined) VL_STATE.autoschoolPaid = false;
    if (VL_STATE.autoschoolTheoryPassed === undefined) VL_STATE.autoschoolTheoryPassed = false;
    if (VL_STATE.autoschoolPracticePassed === undefined) VL_STATE.autoschoolPracticePassed = false;
    if (VL_STATE.hasDriverLicense === undefined) VL_STATE.hasDriverLicense = false;
    if (VL_STATE.locationNames) {
      Object.assign(VL_STATE.locationNames, {
        autoschool_street: 'Автошкола «ШЕЛЛ» (ул. Снеговая)',
        autoschool_hall: 'Автошкола «ШЕЛЛ» • Холл',
        autoschool_class: 'Автошкола «ШЕЛЛ» • Класс Категории В',
        autoschool_practice: 'Автошкола «ШЕЛЛ» • Автодром'
      });
    }
  },

  payTuition: function() {
    this.ensureState();
    if (VL_STATE.autoschoolPaid) return;
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
    VL_PHONE.sendBankSms('Оплата обучения в Автошколе «ШЕЛЛ» (Кат. B)', 12000, () => {
      VL_STATE.autoschoolPaid = true;
      VL_UI.showToast('Обучение оплачено (12 000 ₽)! Открыт доступ в Класс Категории В и на Практику.');
    });
  },
  issueDriverLicense: function() {
    this.ensureState();
    if (!VL_STATE.autoschoolTheoryPassed || !VL_STATE.autoschoolPracticePassed) {
      VL_UI.showToast('Сначала сдайте теорию (20 билетов) и практику на автодроме (16 заданий)!');
      return;
    }
    if (VL_STATE.hasDriverLicense) {
      VL_UI.showToast('Водительское удостоверение категории «B» уже получено!');
      return;
    }
    VL_STATE.hasDriverLicense = true;
    const licNumber = '25 48 ' + Math.floor(100000 + Math.random() * 900000);
    const issueDate = VL_WORLD.formatDate();

    // Выдаём В/У (ID 27) в папку документов / инвентарь (с 3D-анимацией открытия и закрытия из documents_ui.js)
    if (window.VL_UI && typeof VL_UI.giveItemById === 'function') {
      VL_UI.giveItemById(27, 1);
    } else {
      VL_STATE.inventory.push({ id: 27 });
    }

    // Обновляем данные о водительском удостоверении в Госуслугах
    if (!VL_STATE.gosuslugi) VL_STATE.gosuslugi = {};
    VL_STATE.gosuslugi.driverLicense = {
      active: true,
      categories: 'B, B1, M',
      number: licNumber,
      issuedBy: 'ГИБДД УМВД России по Приморскому краю (Автошкола ШЕЛЛ)',
      issueDate: issueDate,
      validUntil: '01.01.2036'
    };

    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
    VL_UI.showToast('Поздравляем! Вы получили Водительское удостоверение категории «B»! Госуслуги обновлены.');

    // Сразу демонстрируем 3D-анимацию открытия нового В/У
    if (window.VL_DOCS && typeof VL_DOCS.openDocument === 'function') {
      setTimeout(() => VL_DOCS.openDocument(27), 300);
    }
  },
  renderRegistrationModal: function() {
    this.ensureState();
    const paid = VL_STATE.autoschoolPaid;
    const th = VL_STATE.autoschoolTheoryPassed;
    const pr = VL_STATE.autoschoolPracticePassed;
    const done = VL_STATE.hasDriverLicense;

    return `
      <div class="win-box" style="width:450px">
        <div class="win-head"><span>Автошкола «ШЕЛЛ» — Стойка регистрации</span><button class="win-x" onclick="VL_UI.toggleModal('autoschool_reg')">${VL_ICONS.closeX}</button></div>
        <div style="display:flex;flex-direction:column;gap:9px;font-size:12px">
          <div style="background:#064E3B;padding:10px;border-radius:8px;border:1px solid #10B981">
            <div style="font-weight:900;font-size:13px;color:#A7F3D0">Программа подготовки водителей категории «B»</div>
            <div style="margin-top:4px">1. Оплата обучения (12 000 ₽): <b style="color:${paid ? '#4ADE80' : '#F87171'}">${paid ? 'ОПЛАЧЕНО' : 'НЕ ОПЛАЧЕНО'}</b></div>
            <div>2. Теоретический зачёт (20 билетов ПДД): <b style="color:${th ? '#4ADE80' : '#FACC15'}">${th ? 'СДАН' : 'Ожидает сдачи'}</b></div>
            <div>3. Практика на автодроме (16 заданий): <b style="color:${pr ? '#4ADE80' : '#FACC15'}">${pr ? 'СДАНА' : 'Ожидает сдачи'}</b></div>
          </div>

          ${!paid ? `
            <button class="btn-green" style="padding:10px;font-size:13px" onclick="VL_AUTOSCHOOL.payTuition()">Оплатить обучение — 12 000 ₽ (через СМС)</button>
          ` : ''}

          ${paid && (!th || !pr) ? `
            <div style="background:#1E293B;padding:8px;border-radius:8px;color:#CBD5E1">
              Двери <b>«Класс Категории В»</b> (слева) и <b>«ПРАКТИКА»</b> (справа) открыты! Пройдите оба этапа для получения водительского удостоверения.
            </div>
          ` : ''}

          ${th && pr && !done ? `
            <button class="btn-green" style="padding:11px;font-size:14px;font-weight:900" onclick="VL_AUTOSCHOOL.issueDriverLicense()">Получить В/У (Категория B)</button>
          ` : ''}

          ${done ? `
            <div style="background:#1E3A8A;padding:9px;border-radius:8px;color:#DBEAFE;text-align:center;font-weight:700">
              Водительское удостоверение категории «B» выдано и отображается в Госуслугах.
            </div>
          ` : ''}
        </div>
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('autoschool_reg')">Отойти</button></div>
      </div>`;
  },
  getNearbyAction: function(w) {
    this.ensureState();
    const loc = VL_STATE.location;
    const px = VL_STATE.player.x;

    if (loc === 'autoschool_street') {
      const bw = Math.min(480, w * 0.52);
      const doorX = 26 + bw * 0.44 + 28;
      if (Math.abs(px - doorX) < 65) {
        return { label: 'Войти в Автошколу «ШЕЛЛ» [E / Enter]', action: () => { VL_STATE.location = 'autoschool_hall'; VL_STATE.player.x = 64; } };
      }
    } else if (loc === 'autoschool_hall') {
      if (Math.abs(px - 59) < 50) {
        return { label: 'Выйти на улицу [E / Enter]', action: () => { VL_STATE.isSitting = false; VL_STATE.location = 'autoschool_street'; VL_STATE.player.x = 26 + Math.min(480, w * 0.52) * 0.44 + 28; } };
      }
      if (Math.abs(px - 146) < 42) {
        return { label: VL_STATE.isSitting ? 'Встать с дивана [E / Enter]' : 'Присесть на диван [E / Enter]', action: () => { VL_STATE.isSitting = !VL_STATE.isSitting; if (VL_STATE.isSitting) { VL_STATE.player.x = 146; VL_STATE.player.facing = 1; } } };
      }
      if (Math.abs(px - 255) < 48) {
        return {
          label: 'Войти в «Класс Категории В» [E / Enter]',
          action: () => {
            if (!VL_STATE.autoschoolPaid) { VL_UI.showToast('Сначала оплатите обучение (12 000 ₽) на стойке регистрации!'); return; }
            VL_STATE.isSitting = false; VL_STATE.location = 'autoschool_class'; VL_STATE.player.x = 64;
          }
        };
      }
      if (Math.abs(px - w * 0.5) < 88) {
        return { label: 'Стойка регистрации Автошколы «ШЕЛЛ» [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'autoschool_reg'; VL_UI.renderModals(); } };
      }
      if (Math.abs(px - (w - 215)) < 48) {
        return {
          label: 'Дверь «ПРАКТИКА» (Автодром) [E / Enter]',
          action: () => {
            if (!VL_STATE.autoschoolPaid) { VL_UI.showToast('Сначала оплатите обучение (12 000 ₽) на стойке регистрации!'); return; }
            VL_STATE.isSitting = false; VL_STATE.location = 'autoschool_practice'; VL_STATE.player.x = 64;
          }
        };
      }
      if (Math.abs(px - (w - 80)) < 38) {
        return { label: VL_STATE.isSitting ? 'Встать с дивана [E / Enter]' : 'Присесть на диван [E / Enter]', action: () => { VL_STATE.isSitting = !VL_STATE.isSitting; if (VL_STATE.isSitting) { VL_STATE.player.x = w - 80; VL_STATE.player.facing = -1; } } };
      }
      if (Math.abs(px - (w - 26)) < 32) {
        return { label: 'Попить воды из кулера (+1% сытости) [E]', action: () => { VL_STATE.stats.satiety = Math.min(100, VL_STATE.stats.satiety + 1); VL_UI.showToast('Вы выпили прохладной воды (+1% сытости)'); } };
      }
    } else if (loc === 'autoschool_class') {
      if (Math.abs(px - 60) < 48) return { label: 'Выйти в холл автошколы [E / Enter]', action: () => { VL_STATE.location = 'autoschool_hall'; VL_STATE.player.x = 255; } };
      if (Math.abs(px - (w - 115)) < 68) return { label: 'Начать зачёт ПДД (20 билетов) [E / Enter]', action: () => { VL_PDD_EXAM.startTheory(); } };
    } else if (loc === 'autoschool_practice') {
      if (Math.abs(px - 61) < 48) return { label: 'Вернуться в здание автошколы [E / Enter]', action: () => { VL_STATE.location = 'autoschool_hall'; VL_STATE.player.x = w - 215; } };
      if (Math.abs(px - w * 0.44) < 68) return { label: 'Начать сдавать практику (16 заданий) [E / Enter]', action: () => { VL_PDD_EXAM.startPractice(); } };
    }
    return null;
  }
};
(function() {
  VL_AUTOSCHOOL.ensureState();

  // 1. Тёплая температура (+22°C) внутри помещений автошколы
  if (window.VL_WORLD) {
    const origIndoors = VL_WORLD.isIndoors.bind(VL_WORLD);
    VL_WORLD.isIndoors = function() {
      const loc = VL_STATE.location || '';
      if (loc === 'autoschool_hall' || loc === 'autoschool_class') return true;
      return origIndoors();
    };
  }

  // 2. Отрисовка сцен Автошколы «ШЕЛЛ» в основном цикле
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const loc = VL_STATE.location || '';
    const w = window.innerWidth, h = window.innerHeight;
    if (loc.indexOf('autoschool_') === 0 && window.VL_AUTOSCHOOL_SCENE) {
      VL_AUTOSCHOOL_SCENE.render(ctx, w, h);
    }
    const floorY = loc === 'autoschool_street' ? h * 0.64 + 14 : (loc === 'autoschool_practice' ? h * 0.72 + 12 : y);
    origDrawPerson(ctx, x, floorY, scale);
  };

  // 3. Взаимодействия [E / Enter] и модальные окна регистрации, теории ПДД и практики
  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    return VL_AUTOSCHOOL.getNearbyAction(w) || origInteract(w);
  };

  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    const m = VL_STATE.ui.activeModal;
    if (m === 'autoschool_reg') {
      document.getElementById('vl-modal-layer').innerHTML = VL_AUTOSCHOOL.renderRegistrationModal();
      return;
    }
    if ((m === 'pdd_theory' || m === 'pdd_theory_result') && window.VL_PDD_EXAM) {
      document.getElementById('vl-modal-layer').innerHTML = VL_PDD_EXAM.renderTheoryModal(m);
      return;
    }
    if (m === 'pdd_practice' && window.VL_PDD_EXAM) {
      document.getElementById('vl-modal-layer').innerHTML = VL_PDD_EXAM.renderPracticeModal();
      return;
    }
    origModals();
  };

  // 4. Отображение полученного Водительского удостоверения в приложении Госуслуги на телефоне
  if (window.VL_PHONE) {
    const origPhoneRender = VL_PHONE.render.bind(VL_PHONE);
    VL_PHONE.render = function() {
      origPhoneRender();
      if (this.isOpen && this.activeApp === 'gosuslugi' && VL_STATE.gosuslugi && VL_STATE.gosuslugi.driverLicense) {
        const scr = document.getElementById('vl-phone-screen');
        const dl = VL_STATE.gosuslugi.driverLicense;
        if (scr && !document.getElementById('gu-dl-card')) {
          const list = scr.querySelector('.ph-list') || scr;
          list.insertAdjacentHTML('beforeend', `
            <div id="gu-dl-card" class="ph-card col" style="background:rgba(6,78,59,0.75);border:1px solid #34D399;margin-top:6px">
              <div style="font-weight:900;color:#6EE7B7">Водительское удостоверение РФ</div>
              <div style="font-size:11px">Серия и номер: <b>${dl.number}</b></div>
              <div style="font-size:11px">Открытые категории: <b style="color:#4ADE80">${dl.categories}</b></div>
              <div style="font-size:10px;color:#A7F3D0">Действительно до: ${dl.validUntil}</div>
            </div>
          `);
        }
      }
    };
  }
})();
