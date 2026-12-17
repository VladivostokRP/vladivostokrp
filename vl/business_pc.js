window.VL_BIZ = {
  selectedBizId: null,
  selectedOfficeId: 101,
  regFeePaid: false,
  regDirs: [],
  regEntryType: 'open',
  editingSlotIdx: null,
  safeOpenId: null,
  safeUnlocked: false,
  pcApp: 'stats',
  pcClockTimer: null,

  officesMeta: [
    { id: 101, floor: 1, type: 'shop', name: 'Офис 101 (Магазин + Кабинет директора)', buyPrice: 450000, rentPrice: 65000 },
    { id: 102, floor: 1, type: 'shop', name: 'Офис 102 (Магазин + Кабинет директора)', buyPrice: 450000, rentPrice: 65000 },
    { id: 103, floor: 1, type: 'shop', name: 'Офис 103 (Магазин + Кабинет директора)', buyPrice: 480000, rentPrice: 70000 },
    { id: 104, floor: 1, type: 'clothes', name: 'Офис 104 (Магазин одежды + Кабинет директора)', buyPrice: 520000, rentPrice: 75000 },
    { id: 105, floor: 1, type: 'clothes', name: 'Офис 105 (Магазин одежды + Кабинет директора)', buyPrice: 520000, rentPrice: 75000 },
    { id: 201, floor: 2, type: 'office', name: 'Офис 201 (Офис компании)', buyPrice: 280000, rentPrice: 40000 },
    { id: 202, floor: 2, type: 'office', name: 'Офис 202 (Офис компании)', buyPrice: 280000, rentPrice: 40000 },
    { id: 203, floor: 2, type: 'office', name: 'Офис 203 (Офис компании)', buyPrice: 300000, rentPrice: 42000 },
    { id: 204, floor: 2, type: 'office', name: 'Офис 204 (Офис компании)', buyPrice: 300000, rentPrice: 42000 },
    { id: 205, floor: 2, type: 'office', name: 'Офис 205 (Офис компании)', buyPrice: 320000, rentPrice: 45000 },
    { id: 301, floor: 3, type: 'briefing', name: 'Офис 301 (Брифинг-зал / Зал совещаний)', buyPrice: 380000, rentPrice: 55000 },
    { id: 302, floor: 3, type: 'briefing', name: 'Офис 302 (Брифинг-зал / Зал совещаний)', buyPrice: 380000, rentPrice: 55000 }
  ],

  ensureState: function() {
    if (!VL_STATE.bank.depositBalance) VL_STATE.bank.depositBalance = 0;
    if (VL_STATE.bank.isBlocked === undefined) VL_STATE.bank.isBlocked = false;
    if (!VL_STATE.apartments) VL_STATE.apartments = [];
    if (!VL_STATE.plazaOffices) VL_STATE.plazaOffices = {};
    if (!VL_STATE.businesses) VL_STATE.businesses = [];
  },

  getOwnedOffices: function() {
    this.ensureState();
    return this.officesMeta.filter(m => VL_STATE.plazaOffices[m.id] && VL_STATE.plazaOffices[m.id].owner === 'player');
  },
  depositMoney: function() {
    this.ensureState();
    if (VL_STATE.bank.isBlocked) { VL_UI.showToast('Карта заблокирована! Разблокируйте её в отделении ДВБ.'); return; }
    const val = Math.abs(Number(document.getElementById('dvb-dep-sum').value || 0));
    if (!val || VL_STATE.bank.balance < val) { VL_UI.showToast('Недостаточно средств на карте!'); return; }
    VL_STATE.bank.balance -= val;
    VL_STATE.bank.depositBalance += val;
    VL_STATE.bank.history.unshift({ title: 'Пополнение вклада (+10% в день)', amount: -val, date: VL_WORLD.formatDateTime() });
    VL_UI.showToast(`На вклад зачислено ${val.toLocaleString('ru-RU')} ₽ (+10% ежедневно)`);
    VL_UI.renderModals();
  },

  withdrawDeposit: function() {
    this.ensureState();
    if (VL_STATE.bank.isBlocked) { VL_UI.showToast('Карта заблокирована! Сначала снимите блокировку.'); return; }
    const val = Math.abs(Number(document.getElementById('dvb-dep-sum').value || 0));
    if (!val || VL_STATE.bank.depositBalance < val) { VL_UI.showToast('Недостаточно средств на вкладе!'); return; }
    VL_STATE.bank.depositBalance -= val;
    VL_STATE.bank.balance += val;
    VL_STATE.bank.history.unshift({ title: 'Снятие накоплений со вклада', amount: val, date: VL_WORLD.formatDateTime() });
    VL_UI.showToast(`На карту переведено ${val.toLocaleString('ru-RU')} ₽`);
    VL_UI.renderModals();
  },

  toggleCardBlock: function() {
    this.ensureState();
    VL_STATE.bank.isBlocked = !VL_STATE.bank.isBlocked;
    VL_UI.showToast(VL_STATE.bank.isBlocked ? 'Карта ЗАБЛОКИРОВАНА! Операции приостановлены.' : 'Блокировка карты снята!');
    VL_UI.renderModals();
  },

  payOfficeRent: function(officeId) {
    this.ensureState();
    if (VL_STATE.bank.isBlocked) { VL_UI.showToast('Операция отклонена: карта заблокирована!'); return; }
    const st = VL_STATE.plazaOffices[officeId];
    const meta = this.officesMeta.find(m => m.id === Number(officeId));
    if (!st || st.mode !== 'rent' || !meta) return;
    if (VL_STATE.bank.balance < meta.rentPrice) { VL_UI.showToast('Недостаточно средств для оплаты аренды!'); return; }
    VL_STATE.bank.balance -= meta.rentPrice;
    st.rentDaysLeft = (st.rentDaysLeft || 0) + 30;
    st.reminded7Days = false;
    VL_STATE.bank.history.unshift({ title: `Продление аренды: Офис ${officeId} (+30 дн.)`, amount: -meta.rentPrice, date: VL_WORLD.formatDateTime() });
    VL_UI.showToast(`Аренда Офиса ${officeId} продлена на 30 дней!`);
    VL_UI.renderModals();
  },
  toggleRegDir: function(dir) {
    const idx = this.regDirs.indexOf(dir);
    if (idx === -1) this.regDirs.push(dir);
    else this.regDirs.splice(idx, 1);
    VL_UI.renderModals();
  },

  payRegFee: function() {
    this.ensureState();
    if (VL_STATE.bank.isBlocked) { VL_UI.showToast('Карта заблокирована!'); return; }
    if (this.regFeePaid) return;
    if (VL_STATE.bank.balance < 65000) { VL_UI.showToast('Недостаточно средств для залога (нужно 65 000 ₽)!'); return; }
    VL_STATE.bank.balance -= 65000;
    this.regFeePaid = true;
    VL_STATE.bank.history.unshift({ title: 'Регистрация бизнеса (первоначальный взнос)', amount: -65000, date: VL_WORLD.formatDateTime() });
    VL_UI.showToast('Залог 65 000 ₽ оплачен! Теперь нажмите зелёную кнопку ЗАРЕГИСТРИРОВАТЬ.');
    VL_UI.renderModals();
  },

  completeRegistration: function() {
    if (!this.regFeePaid) { VL_UI.showToast('Сначала оплатите первоначальный взнос 65 000 ₽!'); return; }
    const name = (document.getElementById('biz-reg-name').value || '').trim();
    const customDir = (document.getElementById('biz-reg-custom').value || '').trim();
    const officeId = Number(document.getElementById('biz-reg-office').value || 0);
    const entryPrice = this.regEntryType === 'paid' ? Math.max(0, Number(document.getElementById('biz-reg-entry-price').value || 0)) : 0;
    const dirs = [...this.regDirs];
    if (customDir) dirs.push(customDir);

    if (!name) { VL_UI.showToast('Введите название бизнеса!'); return; }
    if (dirs.length === 0) { VL_UI.showToast('Выберите хотя бы одно направление деятельности!'); return; }
    if (!officeId) { VL_UI.showToast('Сначала купите или арендуйте офис в ТОЦ «PLAZMA»!'); return; }

    const newBiz = {
      id: 'biz_' + Date.now(),
      name: name,
      directions: dirs,
      owner: 'ВИШНЕВСКИЙ Д.Г.',
      entryType: this.regEntryType,
      entryPrice: entryPrice,
      officeId: officeId,
      briefingOfficeId: null,
      balance: 0,
      isOpen: true,
      assemblyActive: false,
      assemblyPlace: 'cabinet',
      assemblyTime: '12:00',
      catalog: [],
      dailyStats: []
    };
    VL_STATE.businesses.push(newBiz);
    this.selectedBizId = newBiz.id;
    this.regFeePaid = false;
    this.regDirs = [];
    VL_STATE.ui.activeModal = 'dvb_menu';
    VL_UI.showToast(`Бизнес «${name}» официально зарегистрирован!`);
    VL_UI.renderModals();
  },
  getActiveBiz: function() {
    this.ensureState();
    if (VL_STATE.businesses.length === 0) return null;
    return VL_STATE.businesses.find(b => b.id === this.selectedBizId) || VL_STATE.businesses[0];
  },

  addCatalogSlot: function(itemId) {
    const biz = this.getActiveBiz();
    if (!biz) return;
    const db = VL_ITEMS_DB[Number(itemId)];
    if (!db) return;
    biz.catalog.push({ itemId: db.id, name: db.name, price: db.price || 100, qty: 10 });
    this.editingSlotIdx = biz.catalog.length - 1;
    VL_UI.renderModals();
  },

  saveCatalogSlot: function(idx) {
    const biz = this.getActiveBiz();
    if (!biz || !biz.catalog[idx]) return;
    const p = Math.max(1, Number(document.getElementById('slot-ed-price').value || 100));
    const q = Math.max(0, Math.floor(Number(document.getElementById('slot-ed-qty').value || 0)));
    biz.catalog[idx].price = p;
    biz.catalog[idx].qty = q;
    this.editingSlotIdx = null;
    VL_UI.showToast('Параметры товара обновлены!');
    VL_UI.renderModals();
  },

  renameBiz: function() {
    const biz = this.getActiveBiz();
    const val = (document.getElementById('biz-new-name').value || '').trim();
    if (!biz || !val) return;
    biz.name = val;
    VL_UI.showToast(`Бизнес переименован в «${val}»`);
    VL_UI.renderModals();
  },

  withdrawBizBalance: function() {
    const biz = this.getActiveBiz();
    if (!biz || biz.balance <= 0) { VL_UI.showToast('На балансе бизнеса нет средств!'); return; }
    if (VL_STATE.bank.isBlocked) { VL_UI.showToast('Карта заблокирована!'); return; }
    const sum = biz.balance;
    biz.balance = 0;
    VL_STATE.bank.balance += sum;
    VL_STATE.bank.history.unshift({ title: `Вывод прибыли: ${biz.name}`, amount: sum, date: VL_WORLD.formatDateTime() });
    VL_UI.showToast(`На карту выведено ${sum.toLocaleString('ru-RU')} ₽`);
    VL_UI.renderModals();
  },

  setSafePin: function() {
    const biz = this.getActiveBiz();
    if (!biz) return;
    const pin = (document.getElementById('biz-safe-pin').value || '').replace(/\D/g, '').slice(0, 6);
    if (pin.length < 4) { VL_UI.showToast('Введите ПИН-код от 4 до 6 цифр!'); return; }
    if (!VL_STATE.plazaOffices[biz.officeId]) VL_STATE.plazaOffices[biz.officeId] = { safeItems: [] };
    VL_STATE.plazaOffices[biz.officeId].pin = pin;
    VL_UI.showToast(`ПИН-код сейфа Офиса ${biz.officeId} установлен: ${pin}`);
  },
  moveBizOffice: function() {
    const biz = this.getActiveBiz();
    const newId = Number(document.getElementById('biz-move-office').value || 0);
    if (!biz || !newId) return;
    biz.officeId = newId;
    VL_UI.showToast(`Бизнес перемещён в Офис ${newId}`);
    VL_UI.renderModals();
  },

  setGatheringPoint: function() {
    const biz = this.getActiveBiz();
    const pt = document.getElementById('biz-gather-pt').value;
    if (!biz) return;
    if (pt === 'cabinet') {
      biz.assemblyPlace = 'cabinet';
      VL_UI.showToast('Точка сбора назначена: Кабинет директора');
    } else {
      biz.assemblyPlace = 'briefing';
      biz.briefingOfficeId = Number(pt);
      VL_UI.showToast(`Точка сбора назначена: Брифинг-зал ${pt}`);
    }
  },

  requestDeleteBiz: function() {
    const biz = this.getActiveBiz();
    if (!biz) return;
    const id = 'sms_del_' + Date.now();
    VL_STATE.phone.sms.unshift({
      id: id,
      sender: 'ДВБанк • Бизнес',
      short: `Удаление бизнеса «${biz.name}»`,
      full: `Подтвердите ликвидацию бизнеса «${biz.name}». Остаток баланса (${biz.balance} ₽) будет переведён на карту.`,
      time: VL_WORLD.formatDateTime(),
      unread: true,
      bizDeleteId: biz.id
    });
    VL_UI.showToast('Откройте СМС на телефоне для подтверждения удаления бизнеса!');
  },

  confirmDeleteBiz: function(bizId) {
    const idx = VL_STATE.businesses.findIndex(b => b.id === bizId);
    if (idx === -1) return;
    const biz = VL_STATE.businesses[idx];
    if (biz.balance > 0) {
      VL_STATE.bank.balance += biz.balance;
      VL_STATE.bank.history.unshift({ title: `Закрытие бизнеса «${biz.name}» (остаток)`, amount: biz.balance, date: VL_WORLD.formatDateTime() });
    }
    VL_STATE.businesses.splice(idx, 1);
    this.selectedBizId = VL_STATE.businesses[0] ? VL_STATE.businesses[0].id : null;
    if (VL_STATE.businesses.length === 0 && VL_STATE.ui.activeModal === 'dvb_biz_menu') {
      VL_STATE.ui.activeModal = 'dvb_menu';
    }
    VL_UI.showToast(`Бизнес «${biz.name}» удалён, средства переведены на карту.`);
    VL_UI.renderModals();
  },
  renderDvbModals: function(m) {
    this.ensureState();
    const b = VL_STATE.bank;
    if (m === 'dvb_menu') {
      const rentedApts = (VL_STATE.apartments || []).filter(a => a.rented);
      const rentedOffs = this.getOwnedOffices().filter(o => VL_STATE.plazaOffices[o.id].mode === 'rent');
      return `
        <div class="win-box" style="width:460px">
          <div class="win-head"><span>Дальневосточный Банк — Окно обслуживания</span><button class="win-x" onclick="VL_UI.toggleModal('dvb_menu')">${VL_ICONS.closeX}</button></div>
          <div style="background:#064E3B;padding:10px;border-radius:8px;margin-bottom:10px;font-size:12px">
            <div>Карта: <b>${b.balance.toLocaleString('ru-RU')} ₽</b> ${b.isBlocked ? '<span style="color:#F87171;font-weight:900">[ЗАБЛОКИРОВАНО]</span>' : ''}</div>
            <div>Вклад (+10% в день): <b style="color:#4ADE80">${b.depositBalance.toLocaleString('ru-RU')} ₽</b></div>
          </div>
          <div style="display:flex;gap:6px;margin-bottom:8px">
            <input id="dvb-dep-sum" type="number" placeholder="Сумма вклада" style="flex:1;padding:6px;border-radius:6px">
            <button class="btn-green" onclick="VL_BIZ.depositMoney()">Под +10%/день</button>
            <button class="btn-blue" onclick="VL_BIZ.withdrawDeposit()">Снять вклад</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px">
            <button class="btn-green" onclick="VL_BIZ.regFeePaid=false;VL_STATE.ui.activeModal='dvb_reg_biz';VL_UI.renderModals()">Зарегистрировать БИЗНЕС</button>
            ${VL_STATE.businesses.length > 0 ? `<button class="btn-blue" onclick="VL_STATE.ui.activeModal='dvb_biz_menu';VL_BIZ.editingSlotIdx=null;VL_UI.renderModals()">МЕНЮ БИЗНЕСА (${VL_STATE.businesses.length})</button>` : ''}
            <button class="${b.isBlocked ? 'btn-green' : 'btn-red'}" onclick="VL_BIZ.toggleCardBlock()">${b.isBlocked ? 'Разблокировать карту' : 'Заблокировать карту'}</button>
            <button class="btn-gray" ${rentedApts.length === 0 ? 'disabled style="opacity:0.45"' : ''} onclick="VL_UI.showToast('Аренда квартиры оплачена')">Оплатить аренду квартиры (${rentedApts.length})</button>
            <button class="btn-gray" ${rentedOffs.length === 0 ? 'disabled style="opacity:0.45"' : ''} onclick="VL_STATE.ui.activeModal='dvb_rent_off';VL_UI.renderModals()">Оплатить аренду помещения (${rentedOffs.length})</button>
            <button class="btn-gray" onclick="VL_STATE.ui.activeModal='dvb_history';VL_UI.renderModals()">Посмотреть историю операций</button>
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('dvb_menu')">Выйти</button></div>
        </div>`;
    }
    if (m === 'dvb_reg_biz') {
      const dirsList = ['Продуктовый магазин', 'Магазин одежды', 'Магазин электроники', 'Магазин Хозтоваров', 'Магазин (другое)', 'Компания', 'Корпорация', 'Кафе', 'Ресторан', 'Производство'];
      const myOffices = this.getOwnedOffices();
      return `
        <div class="win-box" style="width:500px;max-height:86vh;overflow-y:auto">
          <div class="win-head"><span>РЕГИСТРАЦИЯ БИЗНЕСА</span><button class="win-x" onclick="VL_STATE.ui.activeModal='dvb_menu';VL_UI.renderModals()">${VL_ICONS.closeX}</button></div>
          <div style="display:flex;flex-direction:column;gap:8px;font-size:12px">
            <label>1. Название бизнеса:<input id="biz-reg-name" placeholder="Например: Владивосток Маркет" style="width:100%;padding:6px;margin-top:3px"></label>
            <div>2. Направление (можно выбрать несколько или вписать своё):
              <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">
                ${dirsList.map(d => `<button class="${this.regDirs.includes(d) ? 'btn-green' : 'btn-gray'}" style="font-size:10px;padding:4px 6px" onclick="VL_BIZ.toggleRegDir('${d}')">${d}</button>`).join('')}
              </div>
              <input id="biz-reg-custom" placeholder="Другое направление (впишите при необходимости)" style="width:100%;padding:6px;margin-top:4px">
            </div>
            <div>3. Владелец бизнеса: <b>ВИШНЕВСКИЙ Д.Г.</b></div>
            <div>4. Статус входа:
              <button class="${this.regEntryType === 'open' ? 'btn-green' : 'btn-gray'}" onclick="VL_BIZ.regEntryType='open';VL_UI.renderModals()">Открытый</button>
              <button class="${this.regEntryType === 'paid' ? 'btn-green' : 'btn-gray'}" onclick="VL_BIZ.regEntryType='paid';VL_UI.renderModals()">Платный</button>
              ${this.regEntryType === 'paid' ? `<input id="biz-reg-entry-price" type="number" placeholder="Цена входа ₽" style="width:120px;padding:4px;margin-left:6px">` : ''}
            </div>
            <label>5. Выбор помещения (ТОЦ PLAZMA):
              <select id="biz-reg-office" style="width:100%;padding:6px;margin-top:3px">
                ${myOffices.length === 0 ? '<option value="">Нет купленных/арендованных офисов в PLAZMA</option>' : myOffices.map(o => `<option value="${o.id}">${o.name}</option>`).join('')}
              </select>
            </label>
            <button style="background:#EAB308;color:#0F172A;font-weight:900;padding:9px;border-radius:8px;border:none;cursor:pointer" onclick="VL_BIZ.payRegFee()">
              ${this.regFeePaid ? 'ВЗНОС 65 000 ₽ ОПЛАЧЕН' : 'ОПЛАТИТЬ 65.000 ₽ (ПЕРВОНАЧАЛЬНЫЙ ВЗНОС / ЗАЛОГ)'}
            </button>
            <div style="display:flex;gap:8px">
              <button class="${this.regFeePaid ? 'btn-green' : 'btn-gray'}" style="flex:1;padding:10px;font-weight:bold" onclick="VL_BIZ.completeRegistration()">ЗАРЕГИСТРИРОВАТЬ</button>
              <button class="btn-red" style="flex:1;padding:10px" onclick="VL_STATE.ui.activeModal='dvb_menu';VL_UI.renderModals()">ОТКАЗАТЬСЯ</button>
            </div>
          </div>
        </div>`;
    }
    return this.renderDvbSubModals(m);
  },
  renderDvbSubModals: function(m) {
    if (m === 'dvb_history') {
      return `
        <div class="win-box" style="width:450px;max-height:80vh;overflow-y:auto">
          <div class="win-head"><span>История операций ДВБанка</span><button class="win-x" onclick="VL_STATE.ui.activeModal='dvb_menu';VL_UI.renderModals()">${VL_ICONS.closeX}</button></div>
          <div class="ph-list">${VL_STATE.bank.history.map(h => `<div class="ph-card" style="background:#1E293B"><div><b>${h.title}</b><br><small>${h.date}</small></div><b style="color:${h.amount >= 0 ? '#4ADE80' : '#F87171'}">${h.amount >= 0 ? '+' : ''}${h.amount} ₽</b></div>`).join('')}</div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_STATE.ui.activeModal='dvb_menu';VL_UI.renderModals()">Назад</button></div>
        </div>`;
    }
    if (m === 'dvb_rent_off') {
      const rented = this.getOwnedOffices().filter(o => VL_STATE.plazaOffices[o.id].mode === 'rent');
      return `
        <div class="win-box" style="width:450px">
          <div class="win-head"><span>Оплата аренды помещений</span><button class="win-x" onclick="VL_STATE.ui.activeModal='dvb_menu';VL_UI.renderModals()">${VL_ICONS.closeX}</button></div>
          <div class="ph-list">${rented.map(o => `<div class="ph-card" style="background:#1E293B"><div><b>${o.name}</b><br><small>Осталось дней: ${VL_STATE.plazaOffices[o.id].rentDaysLeft}</small></div><button class="btn-green" onclick="VL_BIZ.payOfficeRent(${o.id})">+30 дн. (${o.rentPrice} ₽)</button></div>`).join('')}</div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_STATE.ui.activeModal='dvb_menu';VL_UI.renderModals()">Назад</button></div>
        </div>`;
    }
    const biz = this.getActiveBiz();
    if (!biz) return '';
    const allDbItems = Object.values(VL_ITEMS_DB).filter(it => it.category !== 'document');
    const myOffs = this.getOwnedOffices();
    const briefings = myOffs.filter(o => o.type === 'briefing');
    return `
      <div class="win-box" style="width:520px;max-height:88vh;overflow-y:auto">
        <div class="win-head">
          <div style="display:flex;gap:6px;align-items:center">
            <select style="padding:4px;border-radius:6px" onchange="VL_BIZ.selectedBizId=this.value;VL_BIZ.editingSlotIdx=null;VL_UI.renderModals()">
              ${VL_STATE.businesses.map(b => `<option value="${b.id}" ${b.id === biz.id ? 'selected' : ''}>${b.name} (Офис ${b.officeId})</option>`).join('')}
            </select>
          </div>
          <button class="btn-red" style="padding:4px 10px" onclick="VL_UI.toggleModal('dvb_biz_menu')">ВЫХОД</button>
        </div>
        <div style="font-size:12px;display:flex;flex-direction:column;gap:8px">
          <div style="background:#1E293B;padding:8px;border-radius:8px">
            <b>1. Каталог товаров бизнеса (Офис ${biz.officeId}):</b>
            <div style="display:flex;gap:6px;margin:6px 0">
              <select id="biz-add-item-sel" style="flex:1;padding:5px">${allDbItems.map(it => `<option value="${it.id}">${it.name}</option>`).join('')}</select>
              <button class="btn-green" onclick="VL_BIZ.addCatalogSlot(document.getElementById('biz-add-item-sel').value)">+ Добавить в слот</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
              ${biz.catalog.map((s, idx) => `
                <div style="background:#0F172A;padding:6px;border-radius:6px;border:1px solid #334155;position:relative">
                  <button style="position:absolute;top:4px;right:4px;background:#334155;color:#FFF;border:none;border-radius:4px;cursor:pointer;padding:2px 5px" onclick="VL_BIZ.editingSlotIdx=${idx};VL_UI.renderModals()">✎</button>
                  <div style="font-weight:bold;font-size:11px;padding-right:18px">${s.name}</div>
                  <div style="color:#4ADE80">${s.price} ₽</div>
                  <div style="font-size:10px;color:${s.qty > 0 ? '#93C5FD' : '#F87171'}">${s.qty > 0 ? 'Осталось: ' + s.qty + ' шт.' : 'НЕТ В НАЛИЧИИ'}</div>
                </div>
              `).join('')}
            </div>
            ${this.editingSlotIdx !== null && biz.catalog[this.editingSlotIdx] ? `
              <div style="margin-top:6px;padding:6px;background:#0F172A;border-radius:6px;display:flex;gap:6px;align-items:center">
                <span>Цена:</span><input id="slot-ed-price" type="number" value="${biz.catalog[this.editingSlotIdx].price}" style="width:75px">
                <span>Кол-во:</span><input id="slot-ed-qty" type="number" value="${biz.catalog[this.editingSlotIdx].qty}" style="width:65px">
                <button class="btn-green" onclick="VL_BIZ.saveCatalogSlot(${this.editingSlotIdx})">Сохранить</button>
              </div>
            ` : ''}
          </div>
          <div style="display:flex;gap:6px"><input id="biz-new-name" placeholder="Новое название бизнеса" style="flex:1;padding:5px"><button class="btn-blue" onclick="VL_BIZ.renameBiz()">2. Сменить название</button></div>
          <div class="ph-card" style="background:#1E293B"><span>3. Баланс бизнеса: <b style="color:#4ADE80">${biz.balance.toLocaleString('ru-RU')} ₽</b></span><button class="btn-green" onclick="VL_BIZ.withdrawBizBalance()">ВЫВЕСТИ НА КАРТУ</button></div>
          <div style="background:#1E293B;padding:8px;border-radius:8px;max-height:95px;overflow-y:auto">
            <b>4. Финансовая статистика (по дням):</b>
            ${biz.dailyStats.length === 0 ? '<div style="color:#94A3B8">Пока нет данных за прошедшие дни</div>' : biz.dailyStats.map(st => `<div>${st.date} | <b style="color:#4ADE80">+${st.profit.toLocaleString('ru-RU')} ₽</b> | Покупателей: ${st.buyers}</div>`).join('')}
          </div>
          <div style="display:flex;gap:6px"><select id="biz-move-office" style="flex:1;padding:5px">${myOffs.map(o => `<option value="${o.id}">${o.name}</option>`).join('')}</select><button class="btn-blue" onclick="VL_BIZ.moveBizOffice()">5. Переместить бизнес</button></div>
          <div style="display:flex;gap:6px"><select id="biz-gather-pt" style="flex:1;padding:5px"><option value="cabinet">Кабинет директора (Офис ${biz.officeId})</option>${briefings.map(br => `<option value="${br.id}">Брифинг-зал ${br.id}</option>`).join('')}</select><button class="btn-blue" onclick="VL_BIZ.setGatheringPoint()">6. Точка сбора</button></div>
          <div style="display:flex;gap:6px"><input id="biz-safe-pin" maxlength="6" placeholder="ПИН-код сейфа (4-6 цифр)" style="flex:1;padding:5px"><button class="btn-blue" onclick="VL_BIZ.setSafePin()">7. ПИН сейфа</button></div>
          <button class="btn-red" onclick="VL_BIZ.requestDeleteBiz()">8. Удалить бизнес (подтверждение через СМС)</button>
        </div>
      </div>`;
  },
  plazaAction: function(officeId, actionType) {
    this.ensureState();
    const meta = this.officesMeta.find(m => m.id === Number(officeId));
    if (!meta) return;
    if (actionType === 'buy') {
      VL_STATE.ui.activeModal = null; VL_UI.renderModals();
      VL_PHONE.sendBankSms(`Покупка: ${meta.name}`, meta.buyPrice, () => {
        VL_STATE.plazaOffices[meta.id] = { owner: 'player', mode: 'buy', rentDaysLeft: 0, pin: '0000', safeItems: [] };
        VL_UI.showToast(`Вы приобрели ${meta.name}!`);
      });
    } else if (actionType === 'rent') {
      VL_STATE.ui.activeModal = null; VL_UI.renderModals();
      VL_PHONE.sendBankSms(`Аренда (30 дн.): ${meta.name}`, meta.rentPrice, () => {
        VL_STATE.plazaOffices[meta.id] = { owner: 'player', mode: 'rent', rentDaysLeft: 30, reminded7Days: false, pin: '0000', safeItems: [] };
        VL_UI.showToast(`Вы арендовали ${meta.name} на 30 дней!`);
      });
    } else if (actionType === 'sell') {
      const refund = Math.round(meta.buyPrice * 0.75);
      delete VL_STATE.plazaOffices[meta.id];
      VL_STATE.bank.balance += refund;
      VL_STATE.bank.history.unshift({ title: `Продажа помещения: Офис ${meta.id}`, amount: refund, date: VL_WORLD.formatDateTime() });
      VL_UI.showToast(`Офис ${meta.id} продан за ${refund.toLocaleString('ru-RU')} ₽`);
      VL_UI.renderModals();
    } else if (actionType === 'end_rent') {
      delete VL_STATE.plazaOffices[meta.id];
      VL_UI.showToast(`Аренда Офиса ${meta.id} досрочно завершена.`);
      VL_UI.renderModals();
    }
  },

  enterPlazaOffice: function(officeId) {
    const id = Number(officeId);
    const biz = (VL_STATE.businesses || []).find(b => Number(b.officeId) === id);
    if (biz && !biz.isOpen && biz.owner !== 'ВИШНЕВСКИЙ Д.Г.') {
      VL_UI.showToast('Помещение закрыто владельцем!');
      return;
    }
    if (biz && biz.entryType === 'paid' && biz.entryPrice > 0 && biz.owner !== 'ВИШНЕВСКИЙ Д.Г.') {
      VL_PHONE.sendBankSms(`Платный вход: ${biz.name}`, biz.entryPrice, () => {
        biz.balance += biz.entryPrice;
        VL_STATE.location = 'plaza_office_' + id;
        VL_STATE.player.x = 110;
      });
      return;
    }
    VL_STATE.location = 'plaza_office_' + id;
    VL_STATE.player.x = 110;
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
  },
  renderPlazaModals: function(m) {
    this.ensureState();
    if (m === 'plaza_reg') {
      return `
        <div class="win-box" style="width:500px;max-height:84vh;overflow-y:auto">
          <div class="win-head"><span>Регистратура ТОЦ «PLAZMA» — Недвижимость</span><button class="win-x" onclick="VL_UI.toggleModal('plaza_reg')">${VL_ICONS.closeX}</button></div>
          <div class="ph-list">
            ${this.officesMeta.map(o => {
              const st = VL_STATE.plazaOffices[o.id];
              return `
                <div class="ph-card col" style="background:#1E293B;padding:8px">
                  <div style="display:flex;justify-content:space-between"><b>${o.name}</b><span style="color:#38BDF8">${st ? (st.mode === 'buy' ? 'В собственности' : 'Аренда: ' + st.rentDaysLeft + ' дн.') : 'Свободен'}</span></div>
                  <small style="color:#94A3B8">Покупка: ${o.buyPrice.toLocaleString('ru-RU')} ₽ • Аренда (30 дн.): ${o.rentPrice.toLocaleString('ru-RU')} ₽</small>
                  <div class="ph-row-btns" style="margin-top:5px">
                    ${!st ? `
                      <button class="btn-green" onclick="VL_BIZ.plazaAction(${o.id}, 'buy')">Купить</button>
                      <button class="btn-blue" onclick="VL_BIZ.plazaAction(${o.id}, 'rent')">Арендовать (30 дн.)</button>
                    ` : (st.mode === 'buy' ? `
                      <button class="btn-red" onclick="VL_BIZ.plazaAction(${o.id}, 'sell')">Продать офис</button>
                    ` : `
                      <button class="btn-red" onclick="VL_BIZ.plazaAction(${o.id}, 'end_rent')">Закончить аренду</button>
                    `)}
                  </div>
                </div>`;
            }).join('')}
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('plaza_reg')">Закрыть</button></div>
        </div>`;
    }
    if (m === 'plaza_lift') {
      return `
        <div class="win-box" style="width:440px;max-height:82vh;overflow-y:auto">
          <div class="win-head"><span>Лифт ТОЦ «PLAZMA» — Выбор этажа и офиса</span><button class="win-x" onclick="VL_UI.toggleModal('plaza_lift')">${VL_ICONS.closeX}</button></div>
          <div style="display:flex;flex-direction:column;gap:6px">
            <button class="btn-blue" onclick="VL_STATE.location='plaza_hall';VL_STATE.player.x=window.innerWidth-160;VL_STATE.ui.activeModal=null;VL_UI.renderModals()">1 этаж — РЕГИСТРАТУРА (Вход / Холл)</button>
            <div style="font-size:11px;color:#94A3B8;margin-top:4px">1 этаж — Торговые офисы (Магазины 101–105):</div>
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px">
              ${[101, 102, 103, 104, 105].map(id => `<button class="btn-green" onclick="VL_BIZ.enterPlazaOffice(${id})">${id}</button>`).join('')}
            </div>
            <div style="font-size:11px;color:#94A3B8;margin-top:4px">2 этаж — Офисы для компаний (201–205):</div>
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px">
              ${[201, 202, 203, 204, 205].map(id => `<button class="btn-gray" onclick="VL_BIZ.enterPlazaOffice(${id})">${id}</button>`).join('')}
            </div>
            <div style="font-size:11px;color:#94A3B8;margin-top:4px">3 этаж — Залы совещаний / Брифинг-залы (301–302):</div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px">
              ${[301, 302].map(id => `<button class="btn-blue" onclick="VL_BIZ.enterPlazaOffice(${id})">Брифинг-зал ${id}</button>`).join('')}
            </div>
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('plaza_lift')">Отмена</button></div>
        </div>`;
    }
    return '';
  },
  openSafe: function(officeId) {
    this.ensureState();
    const id = Number(officeId);
    if (!VL_STATE.plazaOffices[id]) VL_STATE.plazaOffices[id] = { pin: '0000', safeItems: [] };
    if (!VL_STATE.plazaOffices[id].safeItems) VL_STATE.plazaOffices[id].safeItems = [];
    this.safeOpenId = id;
    this.safeUnlocked = false;
    VL_STATE.ui.activeModal = 'office_safe';
    VL_UI.renderModals();
  },

  checkSafePin: function() {
    const st = VL_STATE.plazaOffices[this.safeOpenId];
    const entered = (document.getElementById('safe-pin-input').value || '').trim();
    if (!st) return;
    if (entered === (st.pin || '0000')) {
      this.safeUnlocked = true;
      VL_UI.renderModals();
    } else {
      VL_UI.showToast('Неверный ПИН-код сейфа! (По умолчанию: 0000, задаётся в ДВБанке)');
    }
  },

  safePutItem: function(invIdx) {
    const st = VL_STATE.plazaOffices[this.safeOpenId];
    const item = VL_STATE.inventory[invIdx];
    if (!st || !item || st.safeItems.length >= 24) return;
    st.safeItems.push(item);
    VL_STATE.inventory.splice(invIdx, 1);
    VL_UI.renderModals();
  },

  safeTakeItem: function(safeIdx) {
    const st = VL_STATE.plazaOffices[this.safeOpenId];
    const item = st && st.safeItems[safeIdx];
    if (!item || VL_STATE.inventory.length >= 48) return;
    VL_STATE.inventory.push(item);
    st.safeItems.splice(safeIdx, 1);
    VL_UI.renderModals();
  },

  renderSafeAndCashier: function(m) {
    if (m === 'office_safe') {
      const st = VL_STATE.plazaOffices[this.safeOpenId] || { safeItems: [] };
      return `
        <div class="win-box" style="width:460px">
          <div class="win-head"><span>Сейф Офиса №${this.safeOpenId} (Личное хранилище)</span><button class="win-x" onclick="VL_UI.toggleModal('office_safe')">${VL_ICONS.closeX}</button></div>
          ${!this.safeUnlocked ? `
            <div style="display:flex;flex-direction:column;gap:8px;padding:10px">
              <div style="font-size:12px;color:#CBD5E1">Введите ПИН-код сейфа (по умолчанию 0000, меняется в Меню Бизнеса в ДВБанке):</div>
              <input id="safe-pin-input" type="password" maxlength="6" placeholder="ПИН-код" style="padding:8px;text-align:center;font-size:16px;letter-spacing:4px">
              <button class="btn-green" onclick="VL_BIZ.checkSafePin()">Открыть сейф</button>
            </div>
          ` : `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:11px">
              <div><b>В сейфе (${st.safeItems.length}/24):</b><div class="ph-list" style="max-height:200px">
                ${st.safeItems.map((it, i) => `<div class="ph-card" style="background:#1E293B"><span>${VL_ITEMS_DB[it.id].name}</span><button class="btn-green" onclick="VL_BIZ.safeTakeItem(${i})">Взять</button></div>`).join('')}
              </div></div>
              <div><b>Ваш инвентарь:</b><div class="ph-list" style="max-height:200px">
                ${VL_STATE.inventory.map((it, i) => `<div class="ph-card" style="background:#1E293B"><span>${VL_ITEMS_DB[it.id].name}</span><button class="btn-blue" onclick="VL_BIZ.safePutItem(${i})">Убрать</button></div>`).join('')}
              </div></div>
            </div>
          `}
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('office_safe')">Закрыть</button></div>
        </div>`;
    }
    return '';
  },
  buyFromOwnShop: function(officeId, slotIdx) {
    const biz = (VL_STATE.businesses || []).find(b => Number(b.officeId) === Number(officeId));
    const slot = biz && biz.catalog[slotIdx];
    if (!slot || slot.qty <= 0) { VL_UI.showToast('Товара нет в наличии!'); return; }
    VL_STATE.ui.activeModal = null; VL_UI.renderModals();
    VL_PHONE.sendBankSms(`Покупка в «${biz.name}»: ${slot.name}`, slot.price, () => {
      if (slot.qty > 0) {
        slot.qty--;
        biz.balance += slot.price;
        VL_UI.giveItemById(slot.itemId, 1);
        VL_UI.showToast(`Вы купили: ${slot.name}`);
      }
    });
  },

  renderOwnShopCashier: function(officeId) {
    const biz = (VL_STATE.businesses || []).find(b => Number(b.officeId) === Number(officeId));
    return `
      <div class="win-box win-shop">
        <div class="win-head"><span>${biz ? biz.name : 'Касса магазина'} — Витрина товаров</span><button class="win-x" onclick="VL_UI.toggleModal('plaza_shop_cash')">${VL_ICONS.closeX}</button></div>
        ${!biz || biz.catalog.length === 0 ? `<p style="font-size:13px;color:#CBD5E1;padding:12px">Владелец ещё не выставил товары на полки.</p>` : `
          <div class="shop-grid">
            ${biz.catalog.map((s, idx) => `
              <div class="shop-card">
                <div class="shop-ico">${VL_ICONS.getItemSvg(s.itemId)}</div>
                <div class="shop-name">${s.name}</div>
                <div class="shop-sat" style="color:${s.qty > 0 ? '#38BDF8' : '#F87171'};font-weight:bold">
                  ${s.qty > 0 ? 'Осталось: ' + s.qty + ' штук' : 'НЕТ В НАЛИЧИИ'}
                </div>
                <div class="shop-price">${s.price} ₽</div>
                <button class="${s.qty > 0 ? 'btn-green' : 'btn-gray'}" ${s.qty <= 0 ? 'disabled' : ''} onclick="VL_BIZ.buyFromOwnShop(${officeId}, ${idx})">Купить</button>
              </div>
            `).join('')}
          </div>
        `}
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('plaza_shop_cash')">Закрыть</button></div>
      </div>`;
  },
  openDirectorPc: function(officeId) {
    const biz = (VL_STATE.businesses || []).find(b => Number(b.officeId) === Number(officeId));
    if (!biz) {
      VL_UI.showToast('К этому офису ещё не привязан зарегистрированный бизнес!');
      return;
    }
    this.selectedBizId = biz.id;
    this.pcApp = 'stats';
    VL_STATE.ui.activeModal = 'director_pc';
    VL_UI.renderModals();
    clearInterval(this.pcClockTimer);
    this.pcClockTimer = setInterval(() => {
      const tEl = document.getElementById('dpc-live-time');
      const dEl = document.getElementById('dpc-live-date');
      if (!tEl || !dEl) { clearInterval(this.pcClockTimer); return; }
      tEl.textContent = VL_WORLD.formatTime();
      dEl.textContent = VL_WORLD.formatDate();
    }, 300);
  },

  startAssembly: function() {
    const biz = this.getActiveBiz();
    if (!biz) return;
    const place = document.getElementById('dpc-asm-place').value;
    const timeStr = document.getElementById('dpc-asm-time').value || VL_WORLD.formatTime();
    if (place === 'briefing') {
      const br = this.getOwnedOffices().find(o => o.type === 'briefing');
      if (!br) { VL_UI.showToast('У вас не куплен/арендован Брифинг-зал (301 или 302)!'); return; }
      biz.briefingOfficeId = br.id;
    }
    biz.assemblyPlace = place;
    biz.assemblyTime = timeStr;
    biz.assemblyScheduled = true;
    biz.assemblyActive = true;
    VL_UI.showToast(`Общий сбор назначен на ${timeStr} (${place === 'cabinet' ? 'Кабинет директора' : 'Брифинг-зал'})! Сотрудники заняли места.`);
    VL_UI.renderModals();
  },

  endAssembly: function() {
    const biz = this.getActiveBiz();
    if (!biz) return;
    biz.assemblyActive = false;
    biz.assemblyScheduled = false;
    VL_UI.showToast('Общий сбор завершён — сотрудники вернулись на рабочие места.');
    VL_UI.renderModals();
  },

  toggleBizOpenState: function() {
    const biz = this.getActiveBiz();
    if (!biz) return;
    biz.isOpen = !biz.isOpen;
    if (!biz.isOpen && window.VL_PLAZA_INTERIORS) VL_PLAZA_INTERIORS.shopVisitors = [];
    VL_UI.showToast(biz.isOpen ? 'Бизнес ОТКРЫТ для посетителей!' : 'Бизнес ЗАКРЫТ — все НПС-покупатели покинули помещение.');
    VL_UI.renderModals();
  },
  renderDirectorPc: function() {
    const biz = this.getActiveBiz();
    if (!biz) return '';
    return `
      <div style="position:fixed;inset:0;background:linear-gradient(135deg,#0284C7,#1E3A8A,#0F172A);z-index:9500;display:flex;flex-direction:column;justify-content:space-between;font-family:sans-serif">
        <div style="display:flex;flex:1;padding:18px;gap:18px">
          <!-- Левая панель ярлыков рабочего стола Рабочего ПК Директора -->
          <div style="width:170px;display:flex;flex-direction:column;gap:10px">
            <button class="btn-blue" style="text-align:left;padding:9px" onclick="VL_BIZ.pcApp='stats';VL_UI.renderModals()">📊 Фин. статистика</button>
            <button class="btn-blue" style="text-align:left;padding:9px" onclick="VL_BIZ.pcApp='balance';VL_UI.renderModals()">💳 Баланс бизнеса</button>
            <button class="btn-green" style="text-align:left;padding:9px" onclick="VL_BIZ.pcApp='assembly';VL_UI.renderModals()">📢 Общий сбор</button>
            <button class="btn-gray" style="text-align:left;padding:9px" onclick="VL_BIZ.endAssembly()">✅ Закончить сбор</button>
            <button class="${biz.isOpen ? 'btn-red' : 'btn-green'}" style="text-align:left;padding:9px" onclick="VL_BIZ.toggleBizOpenState()">${biz.isOpen ? '🔒 Закрыть БИЗНЕС' : '🔓 Открыть БИЗНЕС'}</button>
          </div>
          <!-- Окно активной программы на рабочем столе -->
          <div style="flex:1;background:rgba(15,23,42,0.92);border:1px solid #38BDF8;border-radius:12px;padding:16px;color:#F8FAFC;display:flex;flex-direction:column">
            <div style="display:flex;justify-content:space-between;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:12px">
              <b>РАБОЧИЙ КОМПЬЮТЕР ДИРЕКТОРА — «${biz.name}» (Офис ${biz.officeId})</b>
              <button class="btn-red" style="padding:3px 10px" onclick="clearInterval(VL_BIZ.pcClockTimer);VL_UI.toggleModal('director_pc')">Выйти из ПК</button>
            </div>
            ${this.pcApp === 'stats' ? `
              <div style="font-size:13px"><b>Финансовая статистика (Финка по дням):</b>
                <div class="ph-list" style="margin-top:8px;max-height:320px">
                  ${biz.dailyStats.length === 0 ? '<div style="color:#94A3B8">Записей пока нет. Держите магазин открытым и с товарами в каталоге!</div>' : biz.dailyStats.map(s => `<div class="ph-card" style="background:#1E293B"><span>${s.date}</span><b style="color:#4ADE80">+${s.profit.toLocaleString('ru-RU')} ₽</b><span>Покупателей: ${s.buyers}</span></div>`).join('')}
                </div>
              </div>
            ` : this.pcApp === 'balance' ? `
              <div style="padding:14px;background:#1E293B;border-radius:10px">
                <div style="font-size:13px;color:#94A3B8">Текущий расчётный счёт бизнеса:</div>
                <div style="font-size:28px;font-weight:900;color:#4ADE80;margin:8px 0">${biz.balance.toLocaleString('ru-RU')} ₽</div>
                <div style="font-size:12px">Статус помещения: <b>${biz.isOpen ? 'ОТКРЫТО (НПС покупают товары)' : 'ЗАКРЫТО'}</b></div>
              </div>
            ` : `
              <div style="display:flex;flex-direction:column;gap:10px;font-size:13px;max-width:420px">
                <b>Назначение общего сбора сотрудников:</b>
                <label>Место сбора:<select id="dpc-asm-place" style="width:100%;padding:6px;margin-top:4px"><option value="cabinet">Кабинет директора (Офис ${biz.officeId})</option><option value="briefing">Брифинг-зал (301 / 302)</option></select></label>
                <label>Время сбора:<input id="dpc-asm-time" type="time" value="${VL_WORLD.formatTime()}" style="width:100%;padding:6px;margin-top:4px"></label>
                <button class="btn-green" style="padding:9px" onclick="VL_BIZ.startAssembly()">Объявить общий сбор</button>
              </div>
            `}
          </div>
        </div>
        <!-- Нижняя панель задач в стиле Windows 11 (ФОТО 6) -->
        <div style="height:44px;background:rgba(241,245,249,0.92);backdrop-filter:blur(10px);border-top:1px solid #CBD5E1;display:flex;align-items:center;justify-content:space-between;padding:0 16px;color:#0F172A">
          <div style="width:110px;font-size:11px;font-weight:bold;color:#0284C7">PLAZMA OS</div>
          <div style="display:flex;gap:10px;align-items:center">
            <span style="background:#2563EB;color:#FFF;padding:4px 8px;border-radius:6px;font-size:11px;font-weight:bold">⊞ Пуск</span>
            <span style="background:#E2E8F0;padding:4px 8px;border-radius:6px;font-size:11px">📁 Бизнес</span>
            <span style="background:#E2E8F0;padding:4px 8px;border-radius:6px;font-size:11px">🌐 Браузер</span>
            <span style="background:#DBEAFE;border-bottom:2px solid #2563EB;padding:4px 8px;border-radius:6px;font-size:11px">📝 Управление</span>
          </div>
          <div style="display:flex;align-items:center;gap:10px;font-size:11px;font-weight:600">
            <span>РУС</span>
            <span>🔋 98%</span>
            <div style="text-align:right;line-height:1.15">
              <div id="dpc-live-time">${VL_WORLD.formatTime()}</div>
              <div id="dpc-live-date">${VL_WORLD.formatDate()}</div>
            </div>
          </div>
        </div>
      </div>`;
  },
  onDailyTick: function() {
    this.ensureState();
    // 1. Начисление +10% на банковский вклад
    if (VL_STATE.bank.depositBalance > 0) {
      const interest = Math.round(VL_STATE.bank.depositBalance * 0.10);
      VL_STATE.bank.depositBalance += interest;
      VL_STATE.bank.history.unshift({ title: 'Капитализация вклада (+10%)', amount: interest, date: VL_WORLD.formatDate() });
    }
    // 2. Проверка сроков аренды офисов и СМС-напоминание за 7 дней до окончания
    Object.keys(VL_STATE.plazaOffices).forEach(idStr => {
      const id = Number(idStr);
      const st = VL_STATE.plazaOffices[id];
      const meta = this.officesMeta.find(m => m.id === id);
      if (!st || st.mode !== 'rent') return;
      st.rentDaysLeft = Math.max(0, (st.rentDaysLeft || 0) - 1);
      if (st.rentDaysLeft <= 7 && st.rentDaysLeft > 0 && !st.reminded7Days && meta) {
        st.reminded7Days = true;
        VL_STATE.phone.sms.unshift({
          id: 'sms_rent_' + Date.now() + '_' + id,
          sender: 'ДВБанк',
          short: `Аренда Офиса ${id} истекает через ${st.rentDaysLeft} дн.`,
          full: `Через ${st.rentDaysLeft} дн. заканчивается аренда Офиса ${id}. Вы можете продлить её на 30 дней за ${meta.rentPrice} ₽.`,
          time: VL_WORLD.formatDateTime(),
          unread: true,
          pendingPayment: {
            amount: meta.rentPrice,
            title: `Продление аренды Офиса ${id} (+30 дн.)`,
            onApprove: () => { st.rentDaysLeft += 30; st.reminded7Days = false; }
          }
        });
      }
      if (st.rentDaysLeft === 0) {
        delete VL_STATE.plazaOffices[id];
        VL_UI.showToast(`Срок аренды Офиса ${id} истёк!`);
      }
    });
    // 3. Симуляция реальных покупок НПС в открытых магазинах (90 000 – 400 000 ₽ в день)
    (VL_STATE.businesses || []).forEach(biz => {
      if (!biz.isOpen || !biz.catalog || biz.catalog.length === 0) return;
      let targetProfit = 90000 + Math.floor(Math.random() * 310001);
      let earned = 0;
      let buyers = 0;
      for (let guard = 0; guard < 500 && earned < targetProfit; guard++) {
        const available = biz.catalog.filter(s => s.qty > 0);
        if (available.length === 0) break;
        const slot = available[Math.floor(Math.random() * available.length)];
        slot.qty--;
        earned += slot.price;
        buyers++;
      }
      if (earned > 0) {
        biz.balance += earned;
        biz.dailyStats.unshift({ date: VL_WORLD.formatDate(), profit: earned, buyers: buyers });
      }
    });
  }
};
