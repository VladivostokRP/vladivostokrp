window.VL_UI = {
  keys: {},
  selectedInvIdx: null,
  selectedDocIdx: null,
  selectedWear: null,
  shopPromptOpen: false,
  shopCart: {},
  selectedCarUid: null,

  showToast: function(text) {
    const el = document.getElementById('vl-toast');
    if (!el) return;
    el.textContent = text;
    el.style.opacity = '1';
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => { el.style.opacity = '0'; }, 3200);
  },

  toggleModal: function(name) {
    if (VL_STATE.player.isUnconscious) return;
    if (VL_DOCS.isOpen) { VL_DOCS.closeDocument(); return; }
    if (VL_STATE.ui.activeModal === name) {
      VL_STATE.ui.activeModal = null;
    } else {
      VL_STATE.ui.activeModal = name;
      this.selectedInvIdx = null;
      this.selectedDocIdx = null;
      this.selectedWear = null;
    }
    this.renderModals();
  },

  closeAllModals: function() {
    VL_STATE.ui.activeModal = null;
    this.shopPromptOpen = false;
    if (VL_DOCS.isOpen) VL_DOCS.closeDocument();
    if (VL_PHONE.isOpen) VL_PHONE.powerOff();
    if (window.VL_TAXI && (VL_TAXI.promptOpen || VL_TAXI.menuOpen)) VL_TAXI.declineBoarding();
    this.renderModals();
  },
  giveItemById: function(id, count) {
    const db = VL_ITEMS_DB[id];
    if (!db) return false;
    for (let i = 0; i < (count || 1); i++) {
      if (db.category === 'document') {
        if (VL_STATE.documents.length >= 15) return false;
        VL_STATE.documents.push({ uid: 'doc_' + Date.now() + '_' + Math.random(), id: id });
      } else {
        if (VL_STATE.inventory.length >= 48) return false;
        const item = { uid: 'it_' + Date.now() + '_' + Math.random(), id: id };
        if (db.category === 'clothes') item.wear = 0;
        if (db.category === 'food') {
          item.boughtAtMin = VL_STATE.time.totalGameMinutes;
          item.shelfMinutes = (db.shelfHours || 48) * 60;
          item.status = db.status || 'Готово к употреблению';
        }
        VL_STATE.inventory.push(item);
      }
    }
    return true;
  },

  getShelfText: function(item) {
    if (item.shelfMinutes === undefined) return '';
    const left = item.shelfMinutes - (VL_STATE.time.totalGameMinutes - item.boughtAtMin);
    if (left <= 0) return 'ПРОСРОЧЕНО (риск отравления!)';
    const d = Math.floor(left / 1440);
    const h = Math.floor((left % 1440) / 60);
    return `${d} дн. ${h} ч.`;
  },

  useInventoryItem: function(idx) {
    const item = VL_STATE.inventory[idx];
    if (!item) return;
    const db = VL_ITEMS_DB[item.id];
    if (!db) return;

    if (db.category === 'clothes') {
      if ((item.wear || 0) >= 85) {
        this.showToast('Вещь изношена на 85% или более и почти порвана — надеть нельзя!');
        return;
      }
      const maxSlots = db.slot === 'shoes' ? 1 : 5;
      if (VL_STATE.equipped[db.slot].length >= maxSlots) {
        this.showToast('В этой категории достигнут лимит слоёв одежды!');
        return;
      }
      VL_STATE.equipped[db.slot].push(item);
      VL_STATE.inventory.splice(idx, 1);
      this.selectedInvIdx = null;
    } else if (db.category === 'food') {
      const expired = (item.shelfMinutes - (VL_STATE.time.totalGameMinutes - item.boughtAtMin)) <= 0;
      VL_STATE.stats.satiety = Math.min(100, VL_STATE.stats.satiety + (db.satiety || 10));
      VL_STATE.stats.energy = Math.min(100, VL_STATE.stats.energy + (db.energy || 0));
      if (expired) {
        VL_STATE.stats.hp = Math.max(0, VL_STATE.stats.hp - 25);
        this.showToast('Вы съели просроченный продукт! Началось отравление (-25 HP)');
        if (VL_STATE.stats.hp <= 0) VL_STATE.player.isUnconscious = true;
      } else {
        this.showToast(`Вы употребили: ${db.name} (+${db.satiety} сытости)`);
      }
      VL_STATE.inventory.splice(idx, 1);
      this.selectedInvIdx = null;
    } else if (db.id === 6) {
      this.showToast('Адреналин используется автоматически кнопкой при потере сознания');
    } else if (db.category === 'medicine') {
      if (db.healHp) VL_STATE.stats.hp = Math.min(100, VL_STATE.stats.hp + db.healHp);
      if (db.energy) VL_STATE.stats.energy = Math.min(100, VL_STATE.stats.energy + db.energy);
      if (db.reduceTemp) VL_STATE.stats.tempEffect = Math.max(0, VL_STATE.stats.tempEffect - db.reduceTemp);
      this.showToast(`Использовано: ${db.name}`);
      VL_STATE.inventory.splice(idx, 1);
      this.selectedInvIdx = null;
    }
    this.renderModals();
  },
  unequipItem: function(slot, idx) {
    const arr = VL_STATE.equipped[slot];
    if (!arr || !arr[idx]) return;
    if (VL_STATE.inventory.length >= 48) {
      this.showToast('В инвентаре нет свободного места!');
      return;
    }
    VL_STATE.inventory.push(arr[idx]);
    arr.splice(idx, 1);
    this.selectedWear = null;
    this.renderModals();
  },

  moveLayer: function(slot, idx, dir) {
    const arr = VL_STATE.equipped[slot];
    const target = idx + dir;
    if (!arr || target < 0 || target >= arr.length) return;
    const tmp = arr[idx];
    arr[idx] = arr[target];
    arr[target] = tmp;
    this.selectedWear = { slot, idx: target };
    this.renderModals();
  },

  getNearbyInteractable: function(w) {
    const px = VL_STATE.player.x;
    const loc = VL_STATE.location;
    if (loc === 'station_square') {
      if (Math.abs(px - w * 0.5) < 70) return { label: 'Войти в ЖД Вокзал [E]', action: () => { VL_STATE.location = 'station_interior'; VL_STATE.player.x = w * 0.5; } };
      if (Math.abs(px - (w - 122)) < 75) return { label: 'Войти в Магазин 24/7 [E]', action: () => { VL_STATE.location = 'shop_247'; VL_STATE.player.x = 90; } };
    } else if (loc === 'station_interior') {
      if (Math.abs(px - (w * 0.46 + 40)) < 65) return { label: 'Выйти на Привокзальную площадь [E]', action: () => { VL_STATE.location = 'station_square'; VL_STATE.player.x = w * 0.5; } };
      if (Math.abs(px - (w - 212)) < 65) return { label: 'Выйти на Платформу 1 [E]', action: () => { VL_STATE.location = 'station_platform_1'; VL_STATE.player.x = 95; } };
      if (Math.abs(px - (w - 87)) < 55) return {
        label: 'Дверь ДЕПО (Только для сотрудников) [E]',
        action: () => {
          if (!VL_STATE.isRzdEmployee) this.showToast('Доступ запрещён: вход только для сотрудников РЖД');
          else this.showToast('Дверь ДЕПО открыта');
        }
      };
    } else if (loc === 'station_platform_1') {
      if (Math.abs(px - 79) < 65) return { label: 'Вернуться в здание Вокзала [E]', action: () => { VL_STATE.location = 'station_interior'; VL_STATE.player.x = w - 212; } };
    } else if (loc === 'shop_247') {
      if (Math.abs(px - 76) < 65) return { label: 'Выйти на площадь [E]', action: () => { VL_STATE.location = 'station_square'; VL_STATE.player.x = w - 122; } };
      if (Math.abs(px - (w - 140)) < 85) return { label: 'Касса магазина 24/7 [E]', action: () => { this.shopPromptOpen = true; this.renderModals(); } };
    } else if (loc === 'hospital_street') {
      if (Math.abs(px - 198) < 60) return { label: 'Войти в Аптеку [E]', action: () => { VL_STATE.ui.activeModal = 'pharmacy'; this.renderModals(); } };
      const hospDoorX = 285 + (w - 310) * 0.48;
      if (Math.abs(px - hospDoorX) < 65) return { label: 'Войти в Краевую Клиническую Больницу [E]', action: () => { VL_STATE.location = 'hospital_hall'; VL_STATE.player.x = w * 0.5 - 183; } };
    } else if (loc === 'hospital_hall') {
      if (Math.abs(px - (w * 0.5 - 183)) < 60) return { label: 'Выйти на улицу [E]', action: () => { VL_STATE.location = 'hospital_street'; VL_STATE.player.x = 285 + (w - 310) * 0.48; } };
      if (Math.abs(px - (w * 0.5)) < 85) return { label: 'Регистратура ККБ (Медкомиссия / Лечение) [E]', action: () => { VL_STATE.ui.activeModal = 'hosp_reg'; this.renderModals(); } };
      if (Math.abs(px - (w - 104)) < 60) return { label: 'Лифт: подняться в палату (2 этаж) [E]', action: () => { VL_STATE.location = 'hospital_ward'; VL_STATE.player.x = w - 110; } };
    } else if (loc === 'hospital_ward') {
      if (Math.abs(px - (w - 104)) < 60) return { label: 'Лифт: спуститься в регистратуру (1 этаж) [E]', action: () => { VL_STATE.location = 'hospital_hall'; VL_STATE.player.x = w - 110; } };
    } else if (loc === 'umvd_street') {
      const doorX = Math.max(40, w * 0.12) + 65;
      if (Math.abs(px - doorX) < 60) return { label: 'Войти в УМВД России по г. Владивостоку [E]', action: () => { VL_STATE.location = 'umvd_interior'; VL_STATE.player.x = 72; } };
    } else if (loc === 'umvd_interior') {
      if (Math.abs(px - 72) < 55) return { label: 'Выйти на улицу [E]', action: () => { VL_STATE.location = 'umvd_street'; VL_STATE.player.x = Math.max(40, w * 0.12) + 65; } };
      if (Math.abs(px - (w * 0.5)) < 110) return { label: 'Дежурная часть УМВД [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'umvd_duty'; this.renderModals(); } };
    }
        } else if (loc === 'bank_plaza_street') {
      const bw = Math.min(430, w * 0.44);
      const dvbDoorX = 24 + bw * 0.44 + 29;
      const px = 24 + bw + 34;
      const pw = Math.max(300, w - px - 24);
      const plazaDoorX = px + pw * 0.42 + 31;
      if (Math.abs(px - dvbDoorX) < 65) return { label: 'Войти в Дальневосточный Банк [E / Enter]', action: () => { VL_STATE.location = 'dvbank_interior'; VL_STATE.player.x = 68; } };
      if (Math.abs(px - plazaDoorX) < 65) return { label: 'Войти в ТОЦ «PLAZMA» [E / Enter]', action: () => { VL_STATE.location = 'plaza_hall'; VL_STATE.player.x = 72; } };
    } else if (loc === 'dvbank_interior') {
      if (Math.abs(px - 67) < 55) return { label: 'Выйти на улицу [E / Enter]', action: () => { VL_STATE.location = 'bank_plaza_street'; VL_STATE.player.x = 220; } };
      if (Math.abs(px - 165) < 50) return { label: VL_STATE.isSitting ? 'Встать с дивана [E / Enter]' : 'Присесть на диван [E / Enter]', action: () => { VL_STATE.isSitting = !VL_STATE.isSitting; VL_STATE.sittingChairType = VL_STATE.isSitting ? 'sofa' : null; } };
      if (Math.abs(px - 230) < 35) return { label: 'Попить воды из кулера (+1% сытости) [E]', action: () => { VL_STATE.stats.satiety = Math.min(100, VL_STATE.stats.satiety + 1); this.showToast('Вы выпили прохладной воды (+1% сытости)'); } };
      if (Math.abs(px - w * 0.5) < 145) return { label: 'Окно обслуживания ДВБанка [E / Enter]', action: () => { VL_BIZ.ensureState(); VL_STATE.ui.activeModal = 'dvb_menu'; this.renderModals(); } };
    } else if (loc === 'plaza_hall') {
      if (Math.abs(px - 73) < 55) return { label: 'Выйти на улицу [E / Enter]', action: () => { VL_STATE.location = 'bank_plaza_street'; VL_STATE.player.x = w - 220; } };
      if (Math.abs(px - 186) < 48) return { label: VL_STATE.isSitting ? 'Встать с дивана [E / Enter]' : 'Присесть на диван [E / Enter]', action: () => { VL_STATE.isSitting = !VL_STATE.isSitting; VL_STATE.sittingChairType = VL_STATE.isSitting ? 'sofa' : null; } };
      if (Math.abs(px - 260) < 32) return { label: 'Попить воды из кулера (+1% сытости) [E]', action: () => { VL_STATE.stats.satiety = Math.min(100, VL_STATE.stats.satiety + 1); this.showToast('Вы выпили воды из кулера (+1% сытости)'); } };
      if (Math.abs(px - w * 0.5) < 115) return { label: 'Регистратура ТОЦ «PLAZMA» [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'plaza_reg'; this.renderModals(); } };
      if (px > w - 225) return { label: 'Вызвать лифт ТОЦ «PLAZMA» [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'plaza_lift'; this.renderModals(); } };
    } else if (loc.startsWith('plaza_office_')) {
      const id = Number(loc.replace('plaza_office_', ''));
      const leftDoorX = id >= 201 && id <= 205 ? (w - Math.min(w - 80, 560)) * 0.5 + 59 : 65;
      if (Math.abs(px - leftDoorX) < 55) return { label: 'Выйти в холл / к лифту [E / Enter]', action: () => { VL_STATE.location = 'plaza_hall'; VL_STATE.player.x = w - 160; } };
      if (id >= 101 && id <= 105) {
        if (Math.abs(px - (w - 221)) < 65) return { label: 'Касса магазина [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'plaza_shop_cash'; VL_BIZ.activeShopOfficeId = id; this.renderModals(); } };
        if (Math.abs(px - (w - 79)) < 55) return { label: 'Войти в кабинет ДИРЕКТОРА [E / Enter]', action: () => { VL_STATE.location = 'plaza_director_' + id; VL_STATE.player.x = 75; } };
      }
    } else if (loc.startsWith('plaza_director_')) {
      const id = Number(loc.replace('plaza_director_', ''));
      if (Math.abs(px - 71) < 55) return { label: 'Выйти из кабинета в зал [E / Enter]', action: () => { VL_STATE.isSitting = false; VL_STATE.sittingChairType = null; VL_STATE.location = 'plaza_office_' + id; VL_STATE.player.x = w - 95; } };
      if (Math.abs(px - (w * 0.54 + 60)) < 65) return {
        label: VL_STATE.isSitting ? 'Встать из-за стола директора [E / Enter]' : 'Сесть в кресло директора [E / Enter]',
        action: () => {
          VL_STATE.isSitting = !VL_STATE.isSitting;
          VL_STATE.sittingChairType = VL_STATE.isSitting ? 'director' : null;
          VL_STATE.sittingOfficeId = VL_STATE.isSitting ? id : null;
          this.showToast(VL_STATE.isSitting ? 'Вы сели за стол директора. Откройте меню [Q] → Рабочий Компьютер.' : 'Вы встали из-за стола.');
        }
      };
      if (Math.abs(px - (w - 81)) < 50) return { label: 'Открыть личный сейф [E / Enter]', action: () => { VL_BIZ.openSafe(id); } };
    }
    return null;
  },
  checkoutShop: function(placeTitle) {
    let total = 0;
    const entries = [];
    Object.keys(this.shopCart).forEach(idStr => {
      const qty = this.shopCart[idStr];
      if (qty > 0) {
        const db = VL_ITEMS_DB[Number(idStr)];
        total += db.price * qty;
        entries.push({ id: db.id, qty, name: db.name });
      }
    });
    if (total <= 0) return;
    VL_STATE.ui.activeModal = null;
    this.renderModals();
    VL_PHONE.sendBankSms(placeTitle || 'Покупка в Магазине 24/7', total, () => {
      entries.forEach(e => VL_UI.giveItemById(e.id, e.qty));
      VL_UI.shopCart = {};
      VL_UI.showToast('Покупки добавлены в инвентарь!');
    });
  },

  reviveHospital: function() {
    VL_STATE.player.isUnconscious = false;
    VL_STATE.location = 'hospital_ward';
    VL_STATE.player.x = 260;
    VL_STATE.stats.hp = 20;
    VL_STATE.stats.satiety = Math.max(25, VL_STATE.stats.satiety);
    VL_STATE.stats.energy = Math.max(30, VL_STATE.stats.energy);
    VL_STATE.stats.tempEffect = 0;
    this.showToast('Вы доставлены в палату ККБ. Здоровье постепенно восстанавливается.');
  },

  reviveAdrenaline: function() {
    const idx = VL_STATE.inventory.findIndex(it => it.id === 6);
    if (idx === -1) return;
    VL_STATE.inventory.splice(idx, 1);
    VL_STATE.player.isUnconscious = false;
    VL_STATE.stats.hp = 30;
    this.showToast('Вы вкололи Адреналин и поднялись на месте (30 HP)');
  },
  adminToggleDoc: function(docId, give) {
    const idx = VL_STATE.documents.findIndex(d => d.id === docId);
    if (give && idx === -1) {
      this.giveItemById(docId, 1);
      this.showToast('Документ выдан в сетку документов');
    } else if (!give && idx !== -1) {
      VL_STATE.documents.splice(idx, 1);
      this.showToast('Документ изъят');
    }
    if (VL_PHONE.isOpen) VL_PHONE.render();
  },

  adminMoney: function(sign) {
    const val = Math.abs(Number(document.getElementById('adm-money').value || 0));
    if (!val) return;
    if (sign > 0) {
      VL_STATE.bank.balance += val;
      VL_STATE.bank.history.unshift({ title: 'Выдача администратором', amount: val, date: VL_WORLD.formatDateTime() });
    } else {
      VL_STATE.bank.balance = Math.max(0, VL_STATE.bank.balance - val);
      VL_STATE.bank.history.unshift({ title: 'Списание администратором', amount: -val, date: VL_WORLD.formatDateTime() });
    }
    VL_PHONE.render();
  },

  adminSetDate: function() {
    const raw = document.getElementById('adm-date').value;
    if (!raw) return;
    const [y, m, d] = raw.split('-').map(Number);
    VL_STATE.time.year = y; VL_STATE.time.month = m; VL_STATE.time.day = d;
    VL_WORLD.checkPassport20Years();
    VL_WORLD.recalcTemp();
    this.showToast(`Дата установлена: ${VL_WORLD.formatDate()}`);
  },

  adminGiveItem: function() {
    const id = Number(document.getElementById('adm-item-id').value);
    if (!VL_ITEMS_DB[id]) { this.showToast('Неверный ID предмета'); return; }
    if (this.giveItemById(id, 1)) this.showToast(`Выдан предмет: ${VL_ITEMS_DB[id].name}`);
    else this.showToast('Нет места в инвентаре');
  },

  adminStat: function(key, delta) {
    VL_STATE.stats[key] = Math.max(0, Math.min(100, (VL_STATE.stats[key] || 0) + delta));
    if (key === 'hp' && VL_STATE.stats.hp <= 0) {
      VL_STATE.player.isUnconscious = true;
      VL_STATE.ui.activeModal = null;
      this.renderModals();
    }
    if (VL_PHONE.isOpen) VL_PHONE.render();
  },
  umvdPrecinctCheck: function() {
    if (VL_STATE.time.totalGameMinutes - VL_STATE.lastPrecinctCheckMin < 10080) {
      this.showToast('Вы уже отмечались у участкового на этой неделе!');
      return;
    }
    VL_STATE.lastPrecinctCheckMin = VL_STATE.time.totalGameMinutes;
    this.showToast('Участковый проверил паспорт и поставил отметку на эту неделю.');
  },

  umvdPayTo: function(uid) {
    const car = VL_STATE.cars.find(c => c.uid === uid);
    if (!car || car.toPassed) return;
    VL_STATE.ui.activeModal = null; this.renderModals();
    VL_PHONE.sendBankSms(`ТО автомобиля (${car.name})`, 2800, () => {
      car.toPassed = true;
      VL_UI.showToast('Техосмотр (ТО) успешно пройден!');
    });
  },

  umvdBuyPlate: function(uid, isCustom) {
    const car = VL_STATE.cars.find(c => c.uid === uid);
    if (!car) return;
    let plate = '';
    const letters = 'АВЕКМНОРСТУХ';
    if (isCustom) {
      const l1 = (document.getElementById('pl-l1').value || 'А').toUpperCase();
      const num = (document.getElementById('pl-num').value || '001').padStart(3, '0').slice(0, 3);
      const l2 = (document.getElementById('pl-l2').value || 'АА').toUpperCase().slice(0, 2);
      plate = `${l1} ${num} ${l2} 125 RUS`;
    } else {
      const r1 = letters[Math.floor(Math.random() * letters.length)];
      const r2 = letters[Math.floor(Math.random() * letters.length)];
      const r3 = letters[Math.floor(Math.random() * letters.length)];
      const rNum = String(Math.floor(100 + Math.random() * 899));
      plate = `${r1} ${rNum} ${r2}${r3} 125 RUS`;
    }
    const cost = isCustom ? 80000 : 5000;
    VL_STATE.ui.activeModal = null; this.renderModals();
    VL_PHONE.sendBankSms(`Госномер ${plate}`, cost, () => {
      car.pendingPlate = plate;
      VL_UI.showToast(`Номер ${plate} закреплён за ТС!`);
    });
  },

  umvdBuyKit: function(uid) {
    const car = VL_STATE.cars.find(c => c.uid === uid);
    if (!car || car.kitBought) return;
    VL_STATE.ui.activeModal = null; this.renderModals();
    VL_PHONE.sendBankSms('Комплект автомобилиста (Аптечка, Знак, Жилет)', 5000, () => {
      car.kitBought = true;
      VL_UI.giveItemById(36, 1);
      VL_UI.giveItemById(37, 1);
      VL_UI.giveItemById(38, 1);
      VL_UI.showToast('Аптечка, знак и светоотражающий жилет добавлены в инвентарь!');
    });
  },

  umvdFinalizeReg: function(uid) {
    const car = VL_STATE.cars.find(c => c.uid === uid);
    if (!car || !car.toPassed || !car.pendingPlate || !car.kitBought) return;
    car.plate = car.pendingPlate;
    VL_STATE.documents.push({
      uid: 'sts_' + car.uid,
      id: 34,
      carUid: car.uid,
      carName: car.name,
      plate: car.plate,
      regDate: VL_WORLD.formatDate()
    });
    VL_STATE.ui.activeModal = null; this.renderModals();
    this.showToast(`Авто поставлено на учёт (${car.plate})! СТС добавлено в документы и Госуслуги.`);
  },

  umvdUnregister: function(uid) {
    const car = VL_STATE.cars.find(c => c.uid === uid);
    if (!car) return;
    car.plate = null;
    car.pendingPlate = null;
    const docIdx = VL_STATE.documents.findIndex(d => d.id === 34 && d.carUid === uid);
    if (docIdx !== -1) VL_STATE.documents.splice(docIdx, 1);
    VL_STATE.ui.activeModal = null; this.renderModals();
    this.showToast(`ТС ${car.name} снято с учёта. Номер и СТС аннулированы.`);
  },

  umvdGiveMilitary: function() {
    if (VL_STATE.documents.some(d => d.id === 35)) {
      this.showToast('У вас уже есть Военный билет!');
      return;
    }
    VL_STATE.documents.push({ uid: 'mil_' + Date.now(), id: 35, milNum: String(Math.floor(100000 + Math.random() * 899999)) });
    this.showToast('Военный билет выдан в документы и Госуслуги!');
  },
  renderClothesModal: function() {
    const slots = [
      { key: 'head', title: 'Голова и шея (до 5 слоёв)' },
      { key: 'body', title: 'Тело (до 5 слоёв)' },
      { key: 'legs', title: 'Ноги (до 5 слоёв)' },
      { key: 'shoes', title: 'Обувь (1 слот)' }
    ];
    return `
      <div class="win-box win-clothes">
        <div class="win-head"><span>Гардероб и слои одежды</span><button class="win-x" onclick="VL_UI.toggleModal('clothes')">${VL_ICONS.closeX}</button></div>
        <div class="clothes-body">
          <div class="clothes-preview"><canvas id="vl-preview-canvas" width="200" height="290"></canvas></div>
          <div class="clothes-slots">
            ${slots.map(s => `
              <div class="cl-group">
                <div class="cl-g-title">${s.title}</div>
                <div class="cl-row">
                  ${VL_STATE.equipped[s.key].map((it, idx) => {
                    const db = VL_ITEMS_DB[it.id];
                    const sel = this.selectedWear && this.selectedWear.slot === s.key && this.selectedWear.idx === idx;
                    return `<div class="slot-cell ${sel ? 'sel' : ''}" title="${db.name} • Износ: ${it.wear}%" onclick="VL_UI.selectedWear={slot:'${s.key}',idx:${idx}};VL_UI.renderModals()">${VL_ICONS.getItemSvg(it.id)}<span>${it.wear}%</span></div>`;
                  }).join('')}
                </div>
              </div>
            `).join('')}
            ${this.selectedWear ? `
              <div class="cl-actions">
                <button class="btn-blue" onclick="VL_UI.moveLayer('${this.selectedWear.slot}',${this.selectedWear.idx},-1)">Ниже слой</button>
                <button class="btn-blue" onclick="VL_UI.moveLayer('${this.selectedWear.slot}',${this.selectedWear.idx},1)">Выше слой</button>
                <button class="btn-red" onclick="VL_UI.unequipItem('${this.selectedWear.slot}',${this.selectedWear.idx})">Снять</button>
              </div>
            ` : ''}
          </div>
        </div>
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('clothes')">Закрыть</button></div>
      </div>
    `;
  },
  renderInventoryModal: function() {
    const cells = Array.from({ length: 48 }, (_, i) => {
      const it = VL_STATE.inventory[i];
      if (!it) return `<div class="slot-cell empty"></div>`;
      const db = VL_ITEMS_DB[it.id];
      let tip = db.name;
      if (db.category === 'clothes') tip += `\nИзнос: ${it.wear}%`;
      if (db.category === 'food') tip += `\nСытость: +${db.satiety}\nСрок годности: ${this.getShelfText(it)}\nСтатус: ${it.status}`;
      return `<div class="slot-cell ${this.selectedInvIdx === i ? 'sel' : ''}" title="${tip}" onclick="VL_UI.selectedInvIdx=${i};VL_UI.selectedDocIdx=null;VL_UI.renderModals()">${VL_ICONS.getItemSvg(it.id)}</div>`;
    }).join('');

    const docCells = Array.from({ length: 15 }, (_, i) => {
      const d = VL_STATE.documents[i];
      if (!d) return `<div class="slot-cell empty"></div>`;
      const db = VL_ITEMS_DB[d.id];
      const lbl = d.plate ? `${db.name} (${d.plate})` : db.name;
      return `<div class="slot-cell ${this.selectedDocIdx === i ? 'sel' : ''}" title="${lbl}" onclick="VL_UI.selectedDocIdx=${i};VL_UI.selectedInvIdx=null;VL_UI.renderModals()">${VL_ICONS.getItemSvg(d.id)}</div>`;
    }).join('');

    return `
      <div class="win-box win-inv">
        <div class="win-head"><span>Инвентарь (48 слотов) и Документы (15 слотов)</span><button class="win-x" onclick="VL_UI.toggleModal('inventory')">${VL_ICONS.closeX}</button></div>
        <div class="inv-split">
          <div>
            <div class="inv-sub">Предметы (6×8)</div>
            <div class="inv-grid-48">${cells}</div>
            ${this.selectedInvIdx !== null ? `
              <div class="inv-act-bar">
                <button class="btn-green" onclick="VL_UI.useInventoryItem(${this.selectedInvIdx})">ИСПОЛЬЗОВАТЬ</button>
                <button class="btn-red" onclick="VL_STATE.inventory.splice(${this.selectedInvIdx},1);VL_UI.selectedInvIdx=null;VL_UI.renderModals()">ВЫКИНУТЬ</button>
              </div>
            ` : ''}
          </div>
          <div>
            <div class="inv-sub">Документы (5×3)</div>
            <div class="inv-grid-15">${docCells}</div>
            ${this.selectedDocIdx !== null ? `
              <div class="inv-act-bar">
                <button class="btn-green" onclick="const d=VL_STATE.documents[${this.selectedDocIdx}];if(d){VL_STATE.ui.activeModal=null;VL_UI.renderModals();VL_DOCS.openDocument(VL_ITEMS_DB[d.id].docType);}">ИСПОЛЬЗОВАТЬ</button>
              </div>
            ` : ''}
          </div>
        </div>
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('inventory')">Закрыть</button></div>
      </div>
    `;
  },
  renderShopModal: function(isPharmacy) {
    const ids = isPharmacy ? VL_PHARMACY_IDS : VL_SHOP_247_IDS;
    const title = isPharmacy ? 'Аптека — Каталог лекарств' : 'Магазин 24/7 — Каталог товаров';
    const orderLabel = isPharmacy ? 'Покупка в Аптеке' : 'Покупка в Магазине 24/7';
    let total = 0;
    ids.forEach(id => { total += (this.shopCart[id] || 0) * VL_ITEMS_DB[id].price; });
    return `
      <div class="win-box win-shop">
        <div class="win-head"><span>${title}</span><button class="win-x" onclick="VL_UI.shopCart={};VL_UI.toggleModal('${isPharmacy ? 'pharmacy' : 'shop'}')">${VL_ICONS.closeX}</button></div>
        <div class="shop-grid">
          ${ids.map(id => {
            const db = VL_ITEMS_DB[id];
            const q = this.shopCart[id] || 0;
            return `
              <div class="shop-card" title="${isPharmacy ? db.desc : 'Сытость: +' + db.satiety}">
                <div class="shop-ico">${VL_ICONS.getItemSvg(id)}</div>
                <div class="shop-name">${db.name}</div>
                ${!isPharmacy ? `<div class="shop-sat">Сытость: +${db.satiety}</div>` : ''}
                <div class="shop-price">${db.price} ₽</div>
                <div class="shop-qty">
                  <button onclick="VL_UI.shopCart[${id}]=Math.max(0,(VL_UI.shopCart[${id}]||0)-1);VL_UI.renderModals()">-</button>
                  <span>${q}</span>
                  <button onclick="VL_UI.shopCart[${id}]=(VL_UI.shopCart[${id}]||0)+1;VL_UI.renderModals()">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <div class="shop-foot">
          <b>Итого к оплате: ${total} ₽</b>
          <div>
            <button class="btn-green" onclick="VL_UI.checkoutShop('${orderLabel}')">Оплатить (СМС ДВБанк)</button>
            <button class="btn-gray" onclick="VL_UI.shopCart={};VL_UI.toggleModal('${isPharmacy ? 'pharmacy' : 'shop'}')">${isPharmacy ? 'Выйти из аптеки' : 'Закрыть'}</button>
          </div>
        </div>
      </div>
    `;
  },

  renderModals: function() {
    if (window.VL_TAXI) VL_TAXI.renderUi();
    const layer = document.getElementById('vl-modal-layer');
    const promptEl = document.getElementById('vl-shop-prompt');
    if (promptEl) promptEl.style.display = this.shopPromptOpen ? 'flex' : 'none';
    if (!layer) return;
    const m = VL_STATE.ui.activeModal;
    if (!m) { layer.innerHTML = ''; return; }

    if (m === 'clothes') {
      layer.innerHTML = this.renderClothesModal();
      const pc = document.getElementById('vl-preview-canvas');
      if (pc) { const pctx = pc.getContext('2d'); pctx.clearRect(0, 0, 200, 290); VL_CHAR.drawPerson(pctx, 100, 260, 1.9); }
    } else if (m === 'inventory') {
      layer.innerHTML = this.renderInventoryModal();
    } else if (m === 'anims') {
      layer.innerHTML = `
        <div class="win-box win-anims">
          <div class="win-head"><span>Анимации персонажа (25)</span><button class="win-x" onclick="VL_UI.toggleModal('anims')">${VL_ICONS.closeX}</button></div>
          <button class="btn-red" style="width:100%;margin-bottom:8px" onclick="VL_STATE.player.activeAnim=null;VL_UI.renderModals()">Выключить анимацию</button>
          <div class="anim-list">
            ${VL_ANIMS_LIST.map(a => `<button class="anim-btn ${VL_STATE.player.activeAnim === a.id ? 'act' : ''}" onclick="VL_STATE.player.activeAnim='${a.id}';VL_UI.renderModals()">${a.name}</button>`).join('')}
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('anims')">Закрыть</button></div>
        </div>
      `;
       } else if (m === 'radial') {
      const isDirDesk = VL_STATE.isSitting && VL_STATE.sittingChairType === 'director';
      layer.innerHTML = `
        <div class="radial-wrap" onclick="VL_UI.toggleModal('radial')">
          <div class="radial-ring" onclick="event.stopPropagation()">
            <button class="rad-sec rad-top" onclick="VL_STATE.ui.activeModal=null;VL_UI.renderModals();VL_PHONE.open()">${VL_ICONS.phone}<span>Телефон</span></button>
            ${isDirDesk ? `<button class="rad-sec rad-right" style="border-color:#38BDF8;background:#0284C7" onclick="VL_STATE.ui.activeModal=null;VL_UI.renderModals();VL_BIZ.openDirectorPc(${VL_STATE.sittingOfficeId})"><span>Рабочий Компьютер</span></button>` : `<div class="rad-sec rad-right empty">Пусто</div>`}
            <div class="rad-sec rad-bottom empty">Пусто</div>
            <div class="rad-sec rad-left empty">Пусто</div>
            <button class="rad-center" onclick="VL_UI.toggleModal('radial')">Закрыть<br><small>[Q]</small></button>
          </div>
        </div>
      `;
    } else if (m === 'shop') {
      layer.innerHTML = this.renderShopModal(false);
    } else if (m === 'pharmacy') {
      layer.innerHTML = this.renderShopModal(true);
    } else if (m === 'hosp_reg') {
      layer.innerHTML = `
        <div class="win-box" style="width:420px">
          <div class="win-head"><span>Регистратура ККБ — Старшая медсестра</span><button class="win-x" onclick="VL_UI.toggleModal('hosp_reg')">${VL_ICONS.closeX}</button></div>
          <p style="font-size:13px;color:#CBD5E1;margin-bottom:12px">Здравствуйте, ${VL_STATE.player.firstName}! Выберите цель обращения:</p>
          <div style="display:flex;flex-direction:column;gap:8px">
            <button class="btn-blue" onclick="VL_UI.adminToggleDoc(26, true);VL_STATE.ui.activeModal=null;VL_UI.renderModals();VL_UI.showToast('Медкомиссия пройдена! Медкарта добавлена в документы и Госуслуги.')">1. Пройти медкомиссию (получить Мед. карту)</button>
            <button class="btn-green" onclick="VL_STATE.location='hospital_ward';VL_STATE.player.x=260;VL_STATE.ui.activeModal=null;VL_UI.renderModals();VL_UI.showToast('Вы направлены в палату на курс лечения.')">2. Пройти курс лечения (лечь в палату)</button>
          </div>
        </div>
      `;
    } else if (m === 'umvd_duty') {
      layer.innerHTML = `
        <div class="win-box" style="width:450px">
          <div class="win-head"><span>Дежурная часть УМВД — Мл. лейтенант</span><button class="win-x" onclick="VL_UI.toggleModal('umvd_duty')">${VL_ICONS.closeX}</button></div>
          <div style="display:flex;flex-direction:column;gap:8px">
            <button class="btn-blue" onclick="VL_UI.umvdPrecinctCheck()">1. Отметиться у участкового (раз в неделю)</button>
            <button class="btn-green" onclick="VL_STATE.ui.activeModal='umvd_reg_car';VL_UI.selectedCarUid=(VL_STATE.cars[0]?VL_STATE.cars[0].uid:null);VL_UI.renderModals()">2. Поставить ЛТС на учёт</button>
            <button class="btn-red" onclick="VL_STATE.ui.activeModal='umvd_unreg_car';VL_UI.renderModals()">3. Снять ТС с учёта</button>
            <button class="btn-gray" onclick="VL_UI.showToast('У вас нет неоплаченных штрафов ГИБДД')">4. Оплатить штрафы</button>
            <button class="btn-blue" onclick="VL_UI.umvdGiveMilitary()">5. Получить Военный билет</button>
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('umvd_duty')">Закрыть</button></div>
        </div>
      `;
    } else if (m === 'umvd_reg_car') {
      const unregCars = VL_STATE.cars.filter(c => !c.plate);
      const car = unregCars.find(c => c.uid === this.selectedCarUid) || unregCars[0];
      layer.innerHTML = `
        <div class="win-box" style="width:480px">
          <div class="win-head"><span>Постановка ЛТС на учёт (125 RUS)</span><button class="win-x" onclick="VL_UI.toggleModal('umvd_reg_car')">${VL_ICONS.closeX}</button></div>
          ${!car ? `<p style="font-size:13px;color:#CBD5E1">У вас нет незарегистрированных автомобилей.</p>` : `
            <select style="width:100%;padding:7px;border-radius:8px;margin-bottom:10px" onchange="VL_UI.selectedCarUid=this.value;VL_UI.renderModals()">
              ${unregCars.map(c => `<option value="${c.uid}" ${c.uid === car.uid ? 'selected' : ''}>${c.name}</option>`).join('')}
            </select>
            <div style="display:flex;flex-direction:column;gap:8px;font-size:12px">
              <div class="ph-card" style="background:#1E293B"><span>1. Техосмотр (ТО)</span>${car.toPassed ? '<b style="color:#4ADE80">Пройдено</b>' : `<button class="btn-blue" onclick="VL_UI.umvdPayTo('${car.uid}')">Пройти (2 800 ₽)</button>`}</div>
              <div class="ph-card col" style="background:#1E293B">
                <span>2. Госномер 125 RUS: ${car.pendingPlate ? '<b style="color:#4ADE80">' + car.pendingPlate + '</b>' : 'Не выбран'}</span>
                ${!car.pendingPlate ? `
                  <div class="ph-row-btns" style="margin-top:6px"><button class="btn-blue" onclick="VL_UI.umvdBuyPlate('${car.uid}', false)">Рандом (5 000 ₽)</button></div>
                  <div class="ph-row-btns" style="margin-top:6px">
                    <input id="pl-l1" maxlength="1" placeholder="А" style="width:32px;text-align:center">
                    <input id="pl-num" maxlength="3" placeholder="777" style="width:46px;text-align:center">
                    <input id="pl-l2" maxlength="2" placeholder="АА" style="width:40px;text-align:center">
                    <button class="btn-green" onclick="VL_UI.umvdBuyPlate('${car.uid}', true)">Кастом (80 000 ₽)</button>
                  </div>
                ` : ''}
              </div>
              <div class="ph-card" style="background:#1E293B"><span>3. Аптечка, знак и жилет</span>${car.kitBought ? '<b style="color:#4ADE80">Куплено</b>' : `<button class="btn-blue" onclick="VL_UI.umvdBuyKit('${car.uid}')">Купить (5 000 ₽)</button>`}</div>
              ${car.toPassed && car.pendingPlate && car.kitBought ? `<button class="btn-green" style="padding:10px;font-size:14px" onclick="VL_UI.umvdFinalizeReg('${car.uid}')">ПОСТАВИТЬ НА УЧЁТ</button>` : ''}
            </div>
          `}
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('umvd_reg_car')">Закрыть</button></div>
        </div>
      `;
    } else if (m === 'umvd_unreg_car') {
      const regCars = VL_STATE.cars.filter(c => c.plate);
      layer.innerHTML = `
        <div class="win-box" style="width:440px">
          <div class="win-head"><span>Снятие ТС с учёта</span><button class="win-x" onclick="VL_UI.toggleModal('umvd_unreg_car')">${VL_ICONS.closeX}</button></div>
          ${regCars.length === 0 ? `<p style="font-size:13px;color:#CBD5E1">У вас нет автомобилей на учёте.</p>` : `
            <div class="ph-list">
              ${regCars.map(c => `<div class="ph-card" style="background:#1E293B"><div><b>${c.name}</b><br><small>${c.plate}</small></div><button class="btn-red" onclick="VL_UI.umvdUnregister('${c.uid}')">Снять с учёта</button></div>`).join('')}
            </div>
          `}
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('umvd_unreg_car')">Закрыть</button></div>
        </div>
      `;
    }
        } else if (m && m.startsWith('dvb_')) {
      layer.innerHTML = VL_BIZ.renderDvbModals(m);
    } else if (m === 'plaza_reg' || m === 'plaza_lift') {
      layer.innerHTML = VL_BIZ.renderPlazaModals(m);
    } else if (m === 'office_safe') {
      layer.innerHTML = VL_BIZ.renderSafeAndCashier(m);
    } else if (m === 'plaza_shop_cash') {
      layer.innerHTML = VL_BIZ.renderOwnShopCashier(VL_BIZ.activeShopOfficeId);
    } else if (m === 'director_pc') {
      layer.innerHTML = VL_BIZ.renderDirectorPc();
    }
  }
};
