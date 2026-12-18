window.VL_WB_APT = {
  wbTab: 'catalog',
  wbSearch: '',
  wbCat: 'Все категории',
  wbPriceSort: 'none',
  wbPage: 0,
  wbCart: [],
  wbOrders: [],
  activeStorageKey: null,
  activeStorageTitle: '',
  activeBagIdx: null,

  aptMeta: [
    { num: 1, floor: 1, buy: 1200000, rent: 32000 },
    { num: 2, floor: 1, buy: 1200000, rent: 32000 },
    { num: 3, floor: 2, buy: 1350000, rent: 35000 },
    { num: 4, floor: 2, buy: 1350000, rent: 35000 },
    { num: 5, floor: 3, buy: 1450000, rent: 38000 },
    { num: 6, floor: 3, buy: 1450000, rent: 38000 },
    { num: 7, floor: 4, buy: 1500000, rent: 40000 },
    { num: 8, floor: 4, buy: 1500000, rent: 40000 },
    { num: 9, floor: 5, buy: 1400000, rent: 36000 },
    { num: 10, floor: 5, buy: 1400000, rent: 36000 }
  ],

  ensureState: function() {
    if (!VL_STATE.ownedApts) VL_STATE.ownedApts = {};
    if (!VL_STATE.aptStorages) VL_STATE.aptStorages = {};
    if (!VL_STATE.washer) VL_STATE.washer = { item: null, minsLeft: 0, done: false };
    if (VL_STATE.isLying === undefined) VL_STATE.isLying = false;
    if (!VL_STATE.entranceFloor) VL_STATE.entranceFloor = 1;
    if (!VL_STATE.activeAptNum) VL_STATE.activeAptNum = 1;
    if (VL_STATE.locationNames) {
      Object.assign(VL_STATE.locationNames, {
        svetlanskaya_street: 'ул. Светланская (Жилой дом, ПВЗ)',
        svetlanskaya_entrance: 'ул. Светланская • Подъезд №1',
        svetlanskaya_pvz: 'ПВЗ Wildberries (ул. Светланская)',
        apt_hall: 'Квартира • Прихожая',
        apt_bedroom: 'Квартира • Спальня',
        apt_kitchen: 'Квартира • Кухня',
        apt_bathroom: 'Квартира • Санузел',
        apt_living: 'Квартира • Гостиная (Зал)'
      });
    }
  },
  syncApartmentsToBank: function() {
    this.ensureState();
    VL_STATE.apartments = Object.keys(VL_STATE.ownedApts)
      .filter(k => VL_STATE.ownedApts[k].mode === 'rent')
      .map(k => ({ num: Number(k), rented: true, daysLeft: VL_STATE.ownedApts[k].daysLeft }));
  },

  aptAction: function(num, mode) {
    this.ensureState();
    const n = Number(num);
    const meta = this.aptMeta.find(a => a.num === n);
    if (!meta) return;
    if (mode === 'enter') {
      VL_STATE.activeAptNum = n;
      VL_STATE.location = 'apt_hall';
      VL_STATE.player.x = 75;
      VL_STATE.ui.activeModal = null;
      VL_UI.renderModals();
    } else if (mode === 'buy') {
      VL_STATE.ui.activeModal = null; VL_UI.renderModals();
      VL_PHONE.sendBankSms(`Покупка Квартиры №${n} (ул. Светланская)`, meta.buy, () => {
        VL_STATE.ownedApts[n] = { owner: 'player', mode: 'buy', daysLeft: 0 };
        this.syncApartmentsToBank();
        VL_UI.showToast(`Квартира №${n} приобретена в собственность!`);
      });
    } else if (mode === 'rent') {
      VL_STATE.ui.activeModal = null; VL_UI.renderModals();
      VL_PHONE.sendBankSms(`Аренда Квартиры №${n} (30 дней)`, meta.rent, () => {
        VL_STATE.ownedApts[n] = { owner: 'player', mode: 'rent', daysLeft: 30, reminded7: false };
        this.syncApartmentsToBank();
        VL_UI.showToast(`Квартира №${n} арендована на 30 дней!`);
      });
    }
  },

  payAptRentFromBank: function(num) {
    this.ensureState();
    const st = VL_STATE.ownedApts[num];
    const meta = this.aptMeta.find(a => a.num === Number(num));
    if (!st || !meta || st.mode !== 'rent') return;
    if (VL_STATE.bank.isBlocked) { VL_UI.showToast('Карта заблокирована!'); return; }
    if (VL_STATE.bank.balance < meta.rent) { VL_UI.showToast('Недостаточно средств для оплаты аренды!'); return; }
    VL_STATE.bank.balance -= meta.rent;
    st.daysLeft += 30;
    st.reminded7 = false;
    VL_STATE.bank.history.unshift({ title: `Оплата аренды Квартиры №${num} (+30 дн.)`, amount: -meta.rent, date: VL_WORLD.formatDateTime() });
    this.syncApartmentsToBank();
    VL_UI.showToast(`Аренда Квартиры №${num} продлена на 30 дней!`);
    VL_UI.renderModals();
  },
  openStorage: function(key, title) {
    this.ensureState();
    const fullKey = `apt_${VL_STATE.activeAptNum}_${key}`;
    if (!VL_STATE.aptStorages[fullKey]) VL_STATE.aptStorages[fullKey] = [];
    this.activeStorageKey = fullKey;
    this.activeStorageTitle = title;
    VL_STATE.ui.activeModal = 'apt_storage';
    VL_UI.renderModals();
  },

  storagePut: function(invIdx) {
    const arr = VL_STATE.aptStorages[this.activeStorageKey];
    const item = VL_STATE.inventory[invIdx];
    if (!arr || !item || arr.length >= 30) return;
    arr.push(item);
    VL_STATE.inventory.splice(invIdx, 1);
    VL_UI.renderModals();
  },

  storageTake: function(stIdx) {
    const arr = VL_STATE.aptStorages[this.activeStorageKey];
    const item = arr && arr[stIdx];
    if (!item || VL_STATE.inventory.length >= 48) return;
    VL_STATE.inventory.push(item);
    arr.splice(stIdx, 1);
    VL_UI.renderModals();
  },

  ovenCook: function(invIdx, actionLabel) {
    const item = VL_STATE.inventory[invIdx];
    const db = item && VL_ITEMS_DB[item.id];
    if (!db || db.category !== 'food') { VL_UI.showToast('В духовку можно положить только продукты!'); return; }
    item.satietyBonus = (item.satietyBonus || 0) + 12;
    item.cookedLabel = actionLabel;
    VL_UI.showToast(`Продукт «${db.name}» (${actionLabel})! Сытость увеличена +12%.`);
    VL_UI.renderModals();
  },

  washerStart: function(invIdx) {
    this.ensureState();
    const item = VL_STATE.inventory[invIdx];
    const db = item && VL_ITEMS_DB[item.id];
    if (!db || db.category !== 'clothes') { VL_UI.showToast('В стиральную машину можно положить только одежду!'); return; }
    if (VL_STATE.washer.item) { VL_UI.showToast('В машинке уже стирается вещь!'); return; }
    VL_STATE.washer = { item: item, minsLeft: 35, done: false };
    VL_STATE.inventory.splice(invIdx, 1);
    VL_UI.showToast('Стирка запущена! Заберите чистую одежду через 35 игровых минут.');
    VL_UI.renderModals();
  },

  washerTake: function() {
    const w = VL_STATE.washer;
    if (!w || !w.item || !w.done) return;
    if (VL_STATE.inventory.length >= 48) { VL_UI.showToast('Освободите место в инвентаре!'); return; }
    const curWear = w.item.wear || 0;
    w.item.wear = Math.max(0, curWear - 10);
    VL_STATE.inventory.push(w.item);
    VL_STATE.washer = { item: null, minsLeft: 0, done: false };
    VL_UI.showToast(curWear > 0 ? 'Одежда постирана! Изношенность снижена на 10%.' : 'Одежда постирана (износ уже был 0%).');
    VL_UI.renderModals();
  },
  getFilteredWbItems: function() {
    const q = (this.wbSearch || '').toLowerCase().trim();
    let list = (window.VL_WB_CATALOG ? VL_WB_CATALOG.items : []).filter(it => {
      if (this.wbCat !== 'Все категории' && it.wbCat !== this.wbCat) return false;
      if (q && it.name.toLowerCase().indexOf(q) === -1 && it.wbCat.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    if (this.wbPriceSort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (this.wbPriceSort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
    return list;
  },

  wbAddToCart: function(itemId) {
    const it = VL_WB_CATALOG.items.find(x => x.id === Number(itemId));
    if (!it) return;
    this.wbCart.push({ uid: 'c_' + Date.now() + '_' + Math.random(), id: it.id, name: it.name, price: it.price });
    VL_UI.showToast(`Добавлено в корзину WB: ${it.name}`);
    if (window.VL_PHONE && VL_PHONE.isOpen) VL_PHONE.render();
  },

  wbRemoveFromCart: function(idx) {
    this.wbCart.splice(idx, 1);
    if (window.VL_PHONE && VL_PHONE.isOpen) VL_PHONE.render();
  },

  wbOrderItems: function(singleIdx) {
    const itemsToBuy = singleIdx !== null && singleIdx !== undefined ? [this.wbCart[singleIdx]] : [...this.wbCart];
    if (!itemsToBuy.length || !itemsToBuy[0]) { VL_UI.showToast('Корзина пуста!'); return; }
    const total = itemsToBuy.reduce((acc, x) => acc + x.price, 0);
    VL_PHONE.sendBankSms(`Заказ Wildberries (${itemsToBuy.length} шт.)`, total, () => {
      if (singleIdx !== null && singleIdx !== undefined) this.wbCart.splice(singleIdx, 1);
      else this.wbCart = [];
      this.wbOrders.unshift({
        id: 'WB-' + Math.floor(100000 + Math.random() * 900000),
        items: itemsToBuy,
        total: total,
        status: 'Готов к выдаче на ПВЗ (ул. Светланская)'
      });
      VL_UI.showToast('Заказ WB оплачен! Заберите его в ПВЗ на ул. Светланской.');
    });
  },

  claimPvzOrder: function(orderIdx) {
    const ord = this.wbOrders[orderIdx];
    if (!ord) return;
    if (VL_STATE.inventory.length + ord.items.length > 48) {
      VL_UI.showToast('Не хватает места в инвентаре для всех товаров заказа!');
      return;
    }
    ord.items.forEach(it => {
      const db = VL_ITEMS_DB[it.id];
      const newIt = { id: it.id, wear: 0 };
      if (db && db.bagSlots) newIt.bagItems = [];
      VL_STATE.inventory.push(newIt);
    });
    this.wbOrders.splice(orderIdx, 1);
    VL_UI.showToast(`Заказ ${ord.id} получен на ПВЗ и добавлен в инвентарь!`);
    VL_UI.renderModals();
  },
  renderWbPhoneApp: function() {
    const filtered = this.getFilteredWbItems();
    const pageSize = 16;
    const maxPage = Math.max(0, Math.ceil(filtered.length / pageSize) - 1);
    if (this.wbPage > maxPage) this.wbPage = 0;
    const slice = filtered.slice(this.wbPage * pageSize, (this.wbPage + 1) * pageSize);

    return `
      <div style="display:flex;flex-direction:column;height:100%;background:#1E1B4B;border-radius:14px;padding:8px">
        <div class="ph-app-head" style="color:#F472B6;margin-bottom:6px"><span>WILDBERRIES</span><small style="color:#C084FC">${filtered.length} тов.</small></div>
        <div class="ph-tabs">
          <button class="${this.wbTab === 'catalog' ? 'act' : ''}" onclick="VL_WB_APT.wbTab='catalog';VL_PHONE.render()">Каталог</button>
          <button class="${this.wbTab === 'cart' ? 'act' : ''}" onclick="VL_WB_APT.wbTab='cart';VL_PHONE.render()">Корзина (${this.wbCart.length})</button>
          <button class="${this.wbTab === 'orders' ? 'act' : ''}" onclick="VL_WB_APT.wbTab='orders';VL_PHONE.render()">Заказы (${this.wbOrders.length})</button>
        </div>
        ${this.wbTab === 'catalog' ? `
          <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:6px">
            <input value="${this.wbSearch}" placeholder="Поиск товара или цвета..." oninput="VL_WB_APT.wbSearch=this.value;VL_WB_APT.wbPage=0;VL_PHONE.render()" style="padding:5px;border-radius:6px;border:none;font-size:11px">
            <div style="display:flex;gap:4px">
              <select onchange="VL_WB_APT.wbCat=this.value;VL_WB_APT.wbPage=0;VL_PHONE.render()" style="flex:1;padding:4px;border-radius:6px;font-size:10px">
                ${VL_WB_CATALOG.categories.map(c => `<option value="${c}" ${this.wbCat === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
              <select onchange="VL_WB_APT.wbPriceSort=this.value;VL_WB_APT.wbPage=0;VL_PHONE.render()" style="width:88px;padding:4px;border-radius:6px;font-size:10px">
                <option value="none" ${this.wbPriceSort === 'none' ? 'selected' : ''}>Цена: все</option>
                <option value="asc" ${this.wbPriceSort === 'asc' ? 'selected' : ''}>Дешевле</option>
                <option value="desc" ${this.wbPriceSort === 'desc' ? 'selected' : ''}>Дороже</option>
              </select>
            </div>
          </div>
          <div class="ph-list" style="flex:1">
            ${slice.map(it => `
              <div class="ph-card" style="background:rgba(88,28,135,0.45);padding:6px">
                <div style="flex-shrink:0">${VL_WB_CATALOG.getSvgForMeta(it)}</div>
                <div style="flex:1;min-width:0">
                  <div style="font-size:10px;font-weight:700;line-height:1.15">${it.name}</div>
                  <div style="font-size:11px;font-weight:900;color:#4ADE80;margin-top:2px">${it.price.toLocaleString('ru-RU')} ₽</div>
                </div>
                <button class="ph-sm-green" onclick="VL_WB_APT.wbAddToCart(${it.id})">+ В корзину</button>
              </div>
            `).join('')}
            <div style="display:flex;justify-content:space-between;align-items:center;padding-top:4px;font-size:10px">
              <button class="ph-sm-gray" ${this.wbPage === 0 ? 'disabled' : ''} onclick="VL_WB_APT.wbPage--;VL_PHONE.render()">Назад</button>
              <span>Стр. ${this.wbPage + 1} / ${maxPage + 1}</span>
              <button class="ph-sm-gray" ${this.wbPage >= maxPage ? 'disabled' : ''} onclick="VL_WB_APT.wbPage++;VL_PHONE.render()">Вперёд</button>
            </div>
          </div>
        ` : this.wbTab === 'cart' ? `
          <div class="ph-list" style="flex:1">
            ${this.wbCart.length === 0 ? '<div class="ph-empty">Корзина пуста</div>' : this.wbCart.map((c, i) => `
              <div class="ph-card col" style="background:rgba(88,28,135,0.45)">
                <div style="display:flex;justify-content:space-between"><b>${c.name}</b><b style="color:#4ADE80">${c.price} ₽</b></div>
                <div class="ph-row-btns">
                  <button class="ph-sm-green" onclick="VL_WB_APT.wbOrderItems(${i})">Заказать этот</button>
                  <button class="ph-sm-red" onclick="VL_WB_APT.wbRemoveFromCart(${i})">Удалить</button>
                </div>
              </div>
            `).join('')}
          </div>
          ${this.wbCart.length > 0 ? `<button class="ph-btn-green" style="margin-top:6px" onclick="VL_WB_APT.wbOrderItems(null)">Заказать всю корзину (${this.wbCart.reduce((a, b) => a + b.price, 0).toLocaleString('ru-RU')} ₽)</button>` : ''}
        ` : `
          <div class="ph-list" style="flex:1">
            ${this.wbOrders.length === 0 ? '<div class="ph-empty">Нет активных заказов</div>' : this.wbOrders.map(o => `
              <div class="ph-card col" style="background:rgba(88,28,135,0.55)">
                <div><b>Заказ ${o.id}</b> (${o.items.length} шт. • ${o.total.toLocaleString('ru-RU')} ₽)</div>
                <small style="color:#F472B6">${o.status}</small>
              </div>
            `).join('')}
          </div>
        `}
      </div>`;
  },
  renderModalsForAptAndPvz: function(m) {
    this.ensureState();
    if (m === 'ent_stairs') {
      return `
        <div class="win-box" style="width:360px">
          <div class="win-head"><span>Подъезд №1 — Выбор этажа</span><button class="win-x" onclick="VL_UI.toggleModal('ent_stairs')">${VL_ICONS.closeX}</button></div>
          <div style="display:flex;flex-direction:column;gap:6px">
            ${[1, 2, 3, 4, 5].map(fl => `<button class="${VL_STATE.entranceFloor === fl ? 'btn-green' : 'btn-blue'}" onclick="VL_STATE.entranceFloor=${fl};VL_STATE.player.x=window.innerWidth-210;VL_UI.toggleModal('ent_stairs')">${fl} этаж (Квартиры №${fl * 2 - 1} и №${fl * 2})</button>`).join('')}
            ${VL_STATE.entranceFloor === 1 ? `<button class="btn-gray" onclick="VL_STATE.location='svetlanskaya_street';VL_STATE.player.x=340;VL_UI.toggleModal('ent_stairs')">Выйти во двор / на ул. Светланскую</button>` : ''}
          </div>
        </div>`;
    }
    if (m === 'apt_door_menu') {
      const n = this.selectedDoorApt || 1;
      const meta = this.aptMeta.find(a => a.num === n);
      const st = VL_STATE.ownedApts[n];
      return `
        <div class="win-box" style="width:410px">
          <div class="win-head"><span>Квартира №${n} (${meta.floor} этаж)</span><button class="win-x" onclick="VL_UI.toggleModal('apt_door_menu')">${VL_ICONS.closeX}</button></div>
          <div style="display:flex;flex-direction:column;gap:8px;font-size:13px">
            <div>Статус: <b>${st ? (st.mode === 'buy' ? 'В вашей собственности' : 'Арендована (осталось ' + st.daysLeft + ' дн.)') : 'Свободна'}</b></div>
            <button class="${st ? 'btn-green' : 'btn-gray'}" ${!st ? 'disabled style="opacity:0.45;cursor:not-allowed"' : ''} onclick="VL_WB_APT.aptAction(${n}, 'enter')">Зайти в Квартиру №${n}</button>
            ${!st ? `
              <button class="btn-blue" onclick="VL_WB_APT.aptAction(${n}, 'buy')">Купить Квартиру №${n} (${meta.buy.toLocaleString('ru-RU')} ₽)</button>
              <button class="btn-green" onclick="VL_WB_APT.aptAction(${n}, 'rent')">Арендовать Квартиру №${n} на 30 дней (${meta.rent.toLocaleString('ru-RU')} ₽)</button>
            ` : ''}
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('apt_door_menu')">Отойти</button></div>
        </div>`;
    }
    if (m === 'pvz_pickup') {
      return `
        <div class="win-box" style="width:450px">
          <div class="win-head"><span>ПВЗ Wildberries — Выдача заказов</span><button class="win-x" onclick="VL_UI.toggleModal('pvz_pickup')">${VL_ICONS.closeX}</button></div>
          <div class="ph-list" style="max-height:300px">
            ${this.wbOrders.length === 0 ? '<p style="color:#CBD5E1;font-size:13px">У вас пока нет оплаченных заказов. Оформите заказ в приложении Wildberries на телефоне!</p>' : this.wbOrders.map((o, idx) => `
              <div class="ph-card col" style="background:#3B0764">
                <div style="display:flex;justify-content:space-between"><b>Заказ ${o.id}</b><span>${o.items.length} шт.</span></div>
                <small style="color:#E9D5FF">${o.items.map(x => x.name).join(', ')}</small>
                <button class="btn-green" style="margin-top:6px" onclick="VL_WB_APT.claimPvzOrder(${idx})">Забрать заказ в инвентарь</button>
              </div>
            `).join('')}
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('pvz_pickup')">Закрыть</button></div>
        </div>`;
    }
    return this.renderRoomDeviceModals(m);
  },
renderRoomDeviceModals: function(m) {
    if (m === 'apt_storage') {
      const arr = VL_STATE.aptStorages[this.activeStorageKey] || [];
      return `
        <div class="win-box" style="width:480px">
          <div class="win-head"><span>${this.activeStorageTitle} (${arr.length}/30)</span><button class="win-x" onclick="VL_UI.toggleModal('apt_storage')">${VL_ICONS.closeX}</button></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:11px">
            <div><b>Внутри:</b><div class="ph-list" style="max-height:220px">${arr.map((it, i) => `<div class="ph-card" style="background:#1E293B"><span>${VL_ITEMS_DB[it.id].name}</span><button class="btn-green" onclick="VL_WB_APT.storageTake(${i})">Взять</button></div>`).join('')}</div></div>
            <div><b>Ваш инвентарь:</b><div class="ph-list" style="max-height:220px">${VL_STATE.inventory.map((it, i) => `<div class="ph-card" style="background:#1E293B"><span>${VL_ITEMS_DB[it.id].name}</span><button class="btn-blue" onclick="VL_WB_APT.storagePut(${i})">Положить</button></div>`).join('')}</div></div>
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('apt_storage')">Закрыть</button></div>
        </div>`;
    }
    if (m === 'apt_oven') {
      const foods = VL_STATE.inventory.map((it, i) => ({ it, i, db: VL_ITEMS_DB[it.id] })).filter(x => x.db && x.db.category === 'food');
      return `
        <div class="win-box" style="width:440px">
          <div class="win-head"><span>Кухонная духовка и плита</span><button class="win-x" onclick="VL_UI.toggleModal('apt_oven')">${VL_ICONS.closeX}</button></div>
          <div class="ph-list" style="max-height:260px">
            ${foods.length === 0 ? '<p style="color:#CBD5E1;font-size:12px">В инвентаре нет продуктов для приготовления.</p>' : foods.map(f => `
              <div class="ph-card" style="background:#1E293B">
                <span>${f.db.name} ${f.it.cookedLabel ? '(' + f.it.cookedLabel + ')' : ''}</span>
                <div style="display:flex;gap:4px">
                  <button class="btn-green" onclick="VL_WB_APT.ovenCook(${f.i}, 'Приготовлено')">Приготовить</button>
                  <button class="btn-blue" onclick="VL_WB_APT.ovenCook(${f.i}, 'Разогрето')">Разогреть</button>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('apt_oven')">Закрыть</button></div>
        </div>`;
    }
    if (m === 'apt_washer') {
      const w = VL_STATE.washer;
      const clothes = VL_STATE.inventory.map((it, i) => ({ it, i, db: VL_ITEMS_DB[it.id] })).filter(x => x.db && x.db.category === 'clothes');
      return `
        <div class="win-box" style="width:440px">
          <div class="win-head"><span>Стиральная машина</span><button class="win-x" onclick="VL_UI.toggleModal('apt_washer')">${VL_ICONS.closeX}</button></div>
          ${w.item ? `
            <div style="padding:10px;background:#1E293B;border-radius:8px;font-size:13px">
              <div>Загружено: <b>${VL_ITEMS_DB[w.item.id].name}</b> (износ: ${Math.round(w.item.wear || 0)}%)</div>
              <div style="margin-top:6px;color:${w.done ? '#4ADE80' : '#38BDF8'}">${w.done ? 'Стирка завершена! Можно забрать.' : 'Идёт стирка... Осталось: ' + Math.ceil(w.minsLeft) + ' мин.'}</div>
              ${w.done ? `<button class="btn-green" style="margin-top:8px" onclick="VL_WB_APT.washerTake()">Забрать чистую одежду (-10% износа)</button>` : ''}
            </div>
          ` : `
            <div class="ph-list" style="max-height:240px">
              ${clothes.length === 0 ? '<p style="color:#CBD5E1;font-size:12px">В инвентаре нет одежды для стирки.</p>' : clothes.map(c => `
                <div class="ph-card" style="background:#1E293B">
                  <span>${c.db.name} (износ ${Math.round(c.it.wear || 0)}%)</span>
                  <button class="btn-blue" onclick="VL_WB_APT.washerStart(${c.i})">Стирать (35 мин)</button>
                </div>
              `).join('')}
            </div>
          `}
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('apt_washer')">Закрыть</button></div>
        </div>`;
    }
    if (m === 'bag_storage') {
      const bag = VL_STATE.inventory[this.activeBagIdx];
      const db = bag && VL_ITEMS_DB[bag.id];
      if (!bag || !db) return '';
      if (!bag.bagItems) bag.bagItems = [];
      const cap = db.bagSlots || 10;
      return `
        <div class="win-box" style="width:480px">
          <div class="win-head"><span>${db.name} (${bag.bagItems.length}/${cap})</span><button class="win-x" onclick="VL_UI.toggleModal('bag_storage')">${VL_ICONS.closeX}</button></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:11px">
            <div><b>В сумке:</b><div class="ph-list" style="max-height:210px">${bag.bagItems.map((it, i) => `<div class="ph-card" style="background:#1E293B"><span>${VL_ITEMS_DB[it.id].name}</span><button class="btn-green" onclick="if(VL_STATE.inventory.length<48){VL_STATE.inventory.push(VL_STATE.inventory[VL_WB_APT.activeBagIdx].bagItems.splice(${i},1)[0]);VL_UI.renderModals()}">Достать</button></div>`).join('')}</div></div>
            <div><b>В инвентаре:</b><div class="ph-list" style="max-height:210px">${VL_STATE.inventory.map((it, i) => i === this.activeBagIdx ? '' : `<div class="ph-card" style="background:#1E293B"><span>${VL_ITEMS_DB[it.id].name}</span><button class="btn-blue" onclick="const b=VL_STATE.inventory[VL_WB_APT.activeBagIdx];if(b.bagItems.length<${cap}){b.bagItems.push(VL_STATE.inventory.splice(${i},1)[0]);if(${i}<VL_WB_APT.activeBagIdx)VL_WB_APT.activeBagIdx--;VL_UI.renderModals()}">Убрать</button></div>`).join('')}</div></div>
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('bag_storage')">Закрыть</button></div>
        </div>`;
    }
    return '';
  },
   getNearbyAction: function(w) {
    const loc = VL_STATE.location;
    const px = VL_STATE.player.x;
    if (loc === 'svetlanskaya_street') {
      const bw = w - 36;
      const entDoor = 18 + bw * 0.28 + 24;
      const wbDoor = 18 + bw * 0.56 + 36;
      if (Math.abs(px - entDoor) < 60) return { label: 'Войти в Подъезд №1 [E / Enter]', action: () => { VL_STATE.location = 'svetlanskaya_entrance'; VL_STATE.entranceFloor = 1; VL_STATE.player.x = 70; } };
      if (Math.abs(px - wbDoor) < 65) return { label: 'Войти в ПВЗ Wildberries [E / Enter]', action: () => { VL_STATE.location = 'svetlanskaya_pvz'; VL_STATE.player.x = 70; } };
    } else if (loc === 'svetlanskaya_pvz') {
      if (Math.abs(px - 69) < 55) return { label: 'Выйти на ул. Светланскую [E / Enter]', action: () => { VL_STATE.location = 'svetlanskaya_street'; VL_STATE.player.x = 18 + (w - 36) * 0.56 + 36; } };
      if (Math.abs(px - w * 0.5) < 95) return { label: 'Стойка выдачи заказов WB [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'pvz_pickup'; VL_UI.renderModals(); } };
    } else if (loc === 'svetlanskaya_entrance') {
      const fl = VL_STATE.entranceFloor || 1;
      if (fl === 1 && Math.abs(px - 67) < 55) return { label: 'Выйти на ул. Светланскую [E / Enter]', action: () => { VL_STATE.location = 'svetlanskaya_street'; VL_STATE.player.x = 18 + (w - 36) * 0.28 + 24; } };
      if (Math.abs(px - (w * 0.34 + 35)) < 48) return { label: `Дверь Квартиры №${fl * 2 - 1} [E / Enter]`, action: () => { this.selectedDoorApt = fl * 2 - 1; VL_STATE.ui.activeModal = 'apt_door_menu'; VL_UI.renderModals(); } };
      if (Math.abs(px - (w * 0.56 + 35)) < 48) return { label: `Дверь Квартиры №${fl * 2} [E / Enter]`, action: () => { this.selectedDoorApt = fl * 2; VL_STATE.ui.activeModal = 'apt_door_menu'; VL_UI.renderModals(); } };
      if (px > w - 210) return { label: 'Лестница • Выбор этажа [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'ent_stairs'; VL_UI.renderModals(); } };
    } else if (loc === 'apt_hall') {
      if (Math.abs(px - 67) < 50) return { label: 'Выйти в подъезд [E / Enter]', action: () => { VL_STATE.location = 'svetlanskaya_entrance'; VL_STATE.player.x = w * 0.34 + 35; } };
      if (Math.abs(px - 190) < 48) return { label: 'Пройти через арку в Зал [E / Enter]', action: () => { VL_STATE.location = 'apt_living'; VL_STATE.player.x = 65; } };
      if (Math.abs(px - 318) < 56) return { label: 'Открыть шкаф-гардероб [E / Enter]', action: () => { this.openStorage('wardrobe', 'Гардеробный шкаф'); } };
      const dStart = Math.max(405, w - 340);
      if (Math.abs(px - (dStart + 37)) < 42) return { label: 'Войти в Спальню [E / Enter]', action: () => { VL_STATE.location = 'apt_bedroom'; VL_STATE.player.x = (w - Math.min(w - 80, 520)) * 0.5 + 65; } };
      if (Math.abs(px - (dStart + 141)) < 42) return { label: 'Войти на Кухню [E / Enter]', action: () => { VL_STATE.location = 'apt_kitchen'; VL_STATE.player.x = 65; } };
      if (Math.abs(px - (dStart + 245)) < 42) return { label: 'Войти в Санузел [E / Enter]', action: () => { VL_STATE.location = 'apt_bathroom'; VL_STATE.player.x = (w - Math.min(w - 80, 520)) * 0.5 + 188; } };
    }
    return this.getRoomInnerAction(w);
  },
    getRoomInnerAction: function(w) {
    const loc = VL_STATE.location;
    const px = VL_STATE.player.x;
    if (loc === 'apt_bedroom') {
      const roomW = Math.min(w - 80, 520);
      const rx = (w - roomW) * 0.5;
      const bedX = rx + roomW - 160 - 76;
      if (Math.abs(px - (rx + 61)) < 45) return { label: 'Выйти в прихожую [E / Enter]', action: () => { VL_STATE.isLying = false; VL_STATE.location = 'apt_hall'; VL_STATE.player.x = Math.max(405, w - 340) + 37; } };
      if (Math.abs(px - (bedX - 28)) < 35) return { label: 'Левая прикроватная тумбочка [E / Enter]', action: () => { this.openStorage('bed_left', 'Левая прикроватная тумбочка'); } };
      if (Math.abs(px - (bedX + 188)) < 35) return { label: 'Правая прикроватная тумбочка [E / Enter]', action: () => { this.openStorage('bed_right', 'Правая прикроватная тумбочка'); } };
      if (Math.abs(px - (bedX + 80)) < 75) return { label: VL_STATE.isLying ? 'Встать с кровати [E / Enter]' : 'Лечь на кровать [E / Enter]', action: () => { VL_STATE.isLying = !VL_STATE.isLying; VL_STATE.isSitting = false; } };
    } else if (loc === 'apt_kitchen') {
      const tx = Math.max(450, w - 235);
      if (Math.abs(px - 63) < 45) return { label: 'Выйти в прихожую [E / Enter]', action: () => { VL_STATE.isSitting = false; VL_STATE.location = 'apt_hall'; VL_STATE.player.x = Math.max(405, w - 340) + 141; } };
      if (Math.abs(px - 160) < 38) return { label: 'Открыть холодильник [E / Enter]', action: () => { this.openStorage('fridge', 'Холодильник (увеличенный срок годности)'); } };
      if (Math.abs(px - 237) < 35) return { label: 'Использовать духовку / плиту [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'apt_oven'; VL_UI.renderModals(); } };
      if (Math.abs(px - 350) < 55) return { label: 'Кухонные шкафчики [E / Enter]', action: () => { this.openStorage('kitchen_box', 'Кухонные ящики'); } };
      if (Math.abs(px - (tx + 52)) < 75) return { label: VL_STATE.isSitting ? 'Встать из-за стола [E / Enter]' : 'Сесть на стул за столом [E / Enter]', action: () => { VL_STATE.isSitting = !VL_STATE.isSitting; if (VL_STATE.isSitting) { VL_STATE.player.x = tx + 25; VL_STATE.player.facing = 1; } } };
    } else if (loc === 'apt_bathroom') {
      const roomW = Math.min(w - 80, 520);
      const rx = (w - roomW) * 0.5;
      const doorX = rx + 154;
      if (Math.abs(px - (rx + 76)) < 55) return { label: 'Помыться в ванне [E / Enter]', action: () => { VL_STATE.stats.energy = Math.min(100, VL_STATE.stats.energy + 6); VL_UI.showToast('Вы приняли тёплую ванну (+6% бодрости)'); } };
      if (Math.abs(px - (doorX + 34)) < 42) return { label: 'Выйти в прихожую [E / Enter]', action: () => { VL_STATE.location = 'apt_hall'; VL_STATE.player.x = Math.max(405, w - 340) + 245; } };
      if (Math.abs(px - (doorX + 173)) < 35) return { label: 'Стиральная машина [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'apt_washer'; VL_UI.renderModals(); } };
      if (Math.abs(px - (rx + roomW - 40)) < 42) return { label: 'Справить нужду (+8% бодрости) [E / Enter]', action: () => { VL_STATE.stats.energy = Math.min(100, VL_STATE.stats.energy + 8); VL_UI.showToast('Нужда справлена (+8% бодрости)'); } };
    } else if (loc === 'apt_living') {
      if (Math.abs(px - 61) < 45) return { label: 'Выйти в прихожую [E / Enter]', action: () => { VL_STATE.isSitting = false; VL_STATE.location = 'apt_hall'; VL_STATE.player.x = 190; } };
      if (Math.abs(px - 256) < 48) return { label: VL_STATE.isSitting ? 'Встать с дивана [E / Enter]' : 'Сесть на диван в зале [E / Enter]', action: () => { VL_STATE.isSitting = !VL_STATE.isSitting; if (VL_STATE.isSitting) { VL_STATE.player.x = 256; VL_STATE.player.facing = 1; } } };
      if (Math.abs(px - 372) < 32 || Math.abs(px - (w - 88)) < 36) return { label: VL_STATE.isSitting ? 'Встать с кресла [E / Enter]' : 'Сесть в кресло [E / Enter]', action: () => { VL_STATE.isSitting = !VL_STATE.isSitting; if (VL_STATE.isSitting) { VL_STATE.player.x = px < w * 0.5 ? 372 : w - 88; VL_STATE.player.facing = -1; } } };
    }
    return null;
  }
};
(function() {
  VL_WB_APT.ensureState();

  // 1. Отрисовка новых локаций и лежачего/одетого персонажа поверх базового gameLoop
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const loc = VL_STATE.location;
    const w = window.innerWidth, h = window.innerHeight;
    if (loc === 'svetlanskaya_street' || loc === 'svetlanskaya_entrance' || loc === 'svetlanskaya_pvz') {
      VL_RESIDENTIAL.render(ctx, w, h);
    } else if (loc.indexOf('apt_') === 0) {
      VL_APARTMENT.render(ctx, w, h);
    }
    if (VL_STATE.isLying && loc === 'apt_bedroom') {
      VL_STATE.isLying = false;
      VL_APARTMENT.drawLyingPlayerOnBed(ctx, w, h);
      VL_STATE.isLying = true;
      return;
    }
    const floorY = loc === 'svetlanskaya_street' ? h * 0.56 + 14 : y;
    origDrawPerson(ctx, x, floorY, scale);
    if (window.VL_WB_CATALOG) VL_WB_CATALOG.drawEquippedOverlay(ctx, x, floorY, scale);
  };

  // Сброс лежания при начале ходьбы
  setInterval(function() {
    if (VL_STATE.player.walkFrame > 0 && VL_STATE.isLying) VL_STATE.isLying = false;
  }, 50);

  // 2. Взаимодействия [E / Enter] и рендер новых модальных окон + кнопка открытия переносной сумки в инвентаре
  const origGetInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    return VL_WB_APT.getNearbyAction(w) || origGetInteract(w);
  };

  const origRenderModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    const m = VL_STATE.ui.activeModal;
    const custom = ['ent_stairs', 'apt_door_menu', 'pvz_pickup', 'apt_storage', 'apt_oven', 'apt_washer', 'bag_storage'];
    if (custom.indexOf(m) !== -1) {
      document.getElementById('vl-modal-layer').innerHTML = VL_WB_APT.renderModalsForAptAndPvz(m);
      return;
    }
    origRenderModals();
    if (m === 'inventory' && VL_STATE.ui.selectedSlot !== null) {
      const it = VL_STATE.inventory[VL_STATE.ui.selectedSlot];
      const db = it && VL_ITEMS_DB[it.id];
      const bar = document.querySelector('.inv-act-bar');
      if (db && db.bagSlots && bar) {
        bar.insertAdjacentHTML('afterbegin', `<button class="btn-blue" onclick="VL_WB_APT.activeBagIdx=${VL_STATE.ui.selectedSlot};VL_STATE.ui.activeModal='bag_storage';VL_UI.renderModals()">Открыть сумку (${(it.bagItems || []).length}/${db.bagSlots})</button>`);
      }
    }
  };

  // 3. Приложение Wildberries на телефоне + таймер стиральной машинки (35 мин) и напоминание за 7 дней до конца аренды квартиры
  if (window.VL_PHONE) {
    const origPhRender = VL_PHONE.render.bind(VL_PHONE);
    VL_PHONE.render = function() {
      if (this.isOpen && (this.activeApp === 'wb' || this.activeApp === 'wildberries')) {
        const scr = document.getElementById('vl-phone-screen');
        if (scr) { scr.innerHTML = VL_WB_APT.renderWbPhoneApp(); return; }
      }
      origPhRender();
    };
  }

  const origAdv = VL_WORLD.advanceGameMinutes.bind(VL_WORLD);
  VL_WORLD.advanceGameMinutes = function(mins) {
    origAdv(mins);
    if (VL_STATE.washer && VL_STATE.washer.item && !VL_STATE.washer.done) {
      VL_STATE.washer.minsLeft = Math.max(0, VL_STATE.washer.minsLeft - mins);
      if (VL_STATE.washer.minsLeft === 0) {
        VL_STATE.washer.done = true;
        VL_UI.showToast('Стиральная машина закончила стирку! Заберите одежду.');
      }
    }
  };

  const origDay = VL_WORLD.onGameDayPassed.bind(VL_WORLD);
  VL_WORLD.onGameDayPassed = function() {
    origDay();
    Object.keys(VL_STATE.ownedApts || {}).forEach(k => {
      const st = VL_STATE.ownedApts[k];
      const meta = VL_WB_APT.aptMeta.find(a => a.num === Number(k));
      if (!st || st.mode !== 'rent' || !meta) return;
      st.daysLeft = Math.max(0, st.daysLeft - 1);
      if (st.daysLeft <= 7 && st.daysLeft > 0 && !st.reminded7) {
        st.reminded7 = true;
        VL_STATE.phone.sms.unshift({
          id: 'sms_apt_' + Date.now() + '_' + k,
          sender: 'ДВБанк',
          short: `Аренда Квартиры №${k} истекает через ${st.daysLeft} дн.`,
          full: `Через ${st.daysLeft} дн. заканчивается аренда Квартиры №${k} (ул. Светланская). Продлить на 30 дней за ${meta.rent} ₽?`,
          time: VL_WORLD.formatDateTime(),
          unread: true,
          pendingPayment: { amount: meta.rent, title: `Продление аренды Квартиры №${k} (+30 дн.)`, onApprove: () => { st.daysLeft += 30; st.reminded7 = false; VL_WB_APT.syncApartmentsToBank(); } }
        });
      }
      if (st.daysLeft === 0) delete VL_STATE.ownedApts[k];
    });
    VL_WB_APT.syncApartmentsToBank();
  };
})();
