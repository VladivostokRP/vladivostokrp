(function() {
  // 1. Тёплая температура (+22°C) во всех новых помещениях
  if (window.VL_WORLD) {
    const origIsIndoors = VL_WORLD.isIndoors.bind(VL_WORLD);
    VL_WORLD.isIndoors = function() {
      const loc = VL_STATE.location || '';
      if (
        loc === 'dvbank_interior' ||
        loc === 'svetlanskaya_entrance' ||
        loc === 'svetlanskaya_pvz' ||
        loc.indexOf('plaza_') === 0 ||
        loc.indexOf('apt_') === 0
      ) {
        return true;
      }
      return origIsIndoors();
    };
  }

  // 2. Синхронизация места жительства в Паспорте РФ и Госуслугах
  function syncResidenceInPassport() {
    if (!window.VL_STATE || !VL_STATE.passport) return;
    const owned = VL_STATE.ownedApts || {};
    const activeNum = VL_STATE.activeAptNum;
    const nums = Object.keys(owned).map(Number);
    const chosen = owned[activeNum] ? activeNum : nums[0];
    const addr = chosen ? `г. Владивосток, ул. Светланская, д. 6, кв. №${chosen}` : 'Отсутствует';

    VL_STATE.passport.residence = addr;
    VL_STATE.passport.address = addr;
    VL_STATE.passport.registration = addr;
    if (VL_STATE.gosuslugi) {
      VL_STATE.gosuslugi.residence = addr;
      VL_STATE.gosuslugi.address = addr;
    }
  }
  // 3. Корректная отрисовка шапок/кепок WB
  if (window.VL_WB_CATALOG) {
    const origDrawEq = VL_WB_CATALOG.drawEquippedOverlay.bind(VL_WB_CATALOG);
    VL_WB_CATALOG.drawEquippedOverlay = function(ctx, x, y, scale) {
      if (VL_STATE.equipped && VL_STATE.equipped.hat && !VL_STATE.equipped.head) {
        VL_STATE.equipped.head = VL_STATE.equipped.hat;
        origDrawEq(ctx, x, y, scale);
        delete VL_STATE.equipped.head;
        return;
      }
      origDrawEq(ctx, x, y, scale);
    };
  }

    // 4. Управление предметами WB (надеть, снять, использовать, открыть сумку) и Меню Дома
  window.VL_WB_FIX = {
    syncResidence: syncResidenceInPassport,

    handleSelectedWbItem: function(invIdx) {
      const idx = invIdx !== undefined && invIdx !== null ? invIdx : VL_STATE.ui.selectedSlot;
      const it = VL_STATE.inventory[idx];
      const db = it && window.VL_ITEMS_DB && VL_ITEMS_DB[it.id];
      if (!db || !db.wbMeta) return false;

      // 1. Канцелярия — использовать
      if (db.wbMeta.wbCat === 'Канцелярия' || db.category === 'stationery') {
        VL_STATE.stats.energy = Math.min(100, VL_STATE.stats.energy + 3);
        VL_UI.showToast(`Вы использовали: ${db.name} (+3% бодрости)`);
        VL_UI.renderModals();
        return true;
      }

      // 2. Одежда, обувь, шапка, аксессуар или рюкзак/сумка — надеть на персонажа
      const slotMap = { top: 'top', bottom: 'bottom', shoes: 'shoes', head: 'hat', acc: 'acc', bag: 'bag' };
      const eqKey = slotMap[db.wbMeta.slot] || db.wbMeta.slot || 'top';
      if (!VL_STATE.equipped) VL_STATE.equipped = {};
      const prev = VL_STATE.equipped[eqKey];
      VL_STATE.equipped[eqKey] = it;
      VL_STATE.inventory.splice(idx, 1);
      if (prev) VL_STATE.inventory.push(prev);
      VL_STATE.ui.selectedSlot = null;
      VL_UI.showToast(`Надето: ${db.name}`);
      VL_UI.renderModals();
      return true;
    },

    useOrEquipWbItem: function(invIdx) {
      this.handleSelectedWbItem(invIdx);
    },

    unequipExtraSlot: function(eqKey) {
      if (!VL_STATE.equipped || !VL_STATE.equipped[eqKey]) return;
      if (VL_STATE.inventory.length >= 48) {
        VL_UI.showToast('Освободите место в инвентаре!');
        return;
      }
      const it = VL_STATE.equipped[eqKey];
      delete VL_STATE.equipped[eqKey];
      VL_STATE.inventory.push(it);
      VL_UI.showToast('Вещь снята в инвентарь');
      VL_UI.renderModals();
    },
    endAptRentEarly: function(num) {
      const n = Number(num);
      if (!VL_STATE.ownedApts || !VL_STATE.ownedApts[n]) return;
      delete VL_STATE.ownedApts[n];
      if (window.VL_WB_APT) VL_WB_APT.syncApartmentsToBank();
      syncResidenceInPassport();
      VL_STATE.isSitting = false;
      VL_STATE.isLying = false;
      VL_STATE.location = 'svetlanskaya_entrance';
      VL_STATE.player.x = window.innerWidth * 0.34 + 35;
      VL_STATE.ui.activeModal = null;
      VL_UI.showToast(`Аренда Квартиры №${n} завершена. Место жительства в паспорте: Отсутствует.`);
      VL_UI.renderModals();
    },

    sellApartment: function(num) {
      const n = Number(num);
      const st = VL_STATE.ownedApts && VL_STATE.ownedApts[n];
      const meta = window.VL_WB_APT && VL_WB_APT.aptMeta.find(a => a.num === n);
      if (!st || st.mode !== 'buy' || !meta) return;
      const refund = Math.round(meta.buy * 0.75);
      delete VL_STATE.ownedApts[n];
      VL_STATE.bank.balance += refund;
      VL_STATE.bank.history.unshift({
        title: `Продажа Квартиры №${n} (ул. Светланская)`,
        amount: refund,
        date: VL_WORLD.formatDateTime()
      });
      if (window.VL_WB_APT) VL_WB_APT.syncApartmentsToBank();
      syncResidenceInPassport();
      VL_STATE.isSitting = false;
      VL_STATE.isLying = false;
      VL_STATE.location = 'svetlanskaya_entrance';
      VL_STATE.player.x = window.innerWidth * 0.34 + 35;
      VL_STATE.ui.activeModal = null;
      VL_UI.showToast(`Квартира №${n} продана за ${refund.toLocaleString('ru-RU')} ₽! Прописка снята.`);
      VL_UI.renderModals();
    },

    registerTenant: function(num) {
      const n = Number(num);
      const st = VL_STATE.ownedApts && VL_STATE.ownedApts[n];
      const inp = document.getElementById('house-tenant-name');
      const fullName = inp ? inp.value.trim() : '';
      if (!st) return;
      if (fullName.split(/\s+/).length < 2) {
        VL_UI.showToast('Введите Имя и Фамилию жильца!');
        return;
      }
      if (!st.tenants) st.tenants = [];
      st.tenants.push({ name: fullName, date: VL_WORLD.formatDate() });
      VL_UI.showToast(`В Квартиру №${n} прописан жилец: ${fullName}`);
      VL_UI.renderModals();
    },

    removeTenant: function(num, idx) {
      const st = VL_STATE.ownedApts && VL_STATE.ownedApts[Number(num)];
      if (!st || !st.tenants) return;
      st.tenants.splice(idx, 1);
      VL_UI.showToast('Жилец выписан из квартиры.');
      VL_UI.renderModals();
    },
    renderHouseMenu: function() {
      const n = VL_STATE.activeAptNum || 1;
      const st = (VL_STATE.ownedApts && VL_STATE.ownedApts[n]) || {};
      const meta = window.VL_WB_APT && VL_WB_APT.aptMeta.find(a => a.num === n);
      const sellSum = meta ? Math.round(meta.buy * 0.75) : 0;
      const tenants = st.tenants || [];
      return `
        <div class="win-box" style="width:450px">
          <div class="win-head"><span>МЕНЮ ДОМА — Квартира №${n}</span><button class="win-x" onclick="VL_UI.toggleModal('house_menu')">${VL_ICONS.closeX}</button></div>
          <div style="display:flex;flex-direction:column;gap:10px;font-size:12px">
            <div style="background:#1E293B;padding:8px 10px;border-radius:8px">
              <div>Адрес: <b>г. Владивосток, ул. Светланская, д. 6, кв. №${n}</b></div>
              <div style="margin-top:3px">Статус: <b>${st.mode === 'buy' ? 'В собственности' : 'Аренда (осталось ' + (st.daysLeft || 0) + ' дн.)'}</b></div>
            </div>

            ${st.mode === 'rent' ? `
              <button class="btn-red" onclick="VL_WB_FIX.endAptRentEarly(${n})">1. Закончить аренду (досрочно)</button>
            ` : `
              <button class="btn-gray" disabled style="opacity:0.45;cursor:not-allowed">1. Закончить аренду (квартира в собственности)</button>
            `}

            ${st.mode === 'buy' ? `
              <button class="btn-red" onclick="VL_WB_FIX.sellApartment(${n})">2. Продать квартиру (+${sellSum.toLocaleString('ru-RU')} ₽)</button>
            ` : `
              <button class="btn-gray" disabled style="opacity:0.45;cursor:not-allowed">2. Продать квартиру (доступно только собственнику)</button>
            `}

            <div style="background:#1E293B;padding:9px;border-radius:8px">
              <b>3. Прописать в квартиру нового жильца:</b>
              <div style="display:flex;gap:6px;margin-top:6px">
                <input id="house-tenant-name" placeholder="Имя и Фамилия жильца" style="flex:1;padding:6px;border-radius:6px;border:none">
                <button class="btn-green" onclick="VL_WB_FIX.registerTenant(${n})">Прописать</button>
              </div>
              <div style="margin-top:8px">
                ${tenants.length === 0 ? '<span style="color:#94A3B8">Прописанных жильцов пока нет</span>' : tenants.map((t, i) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;border-top:1px solid #334155">
                    <span>${t.name} <small style="color:#94A3B8">(с ${t.date})</small></span>
                    <button class="btn-red" style="padding:2px 7px;font-size:10px" onclick="VL_WB_FIX.removeTenant(${n}, ${i})">Выписать</button>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('house_menu')">Закрыть</button></div>
        </div>`;
    }
  };
    // 5. Перехват стандартной кнопки использования в инвентаре + автообновление кнопок при выборе слота
  function injectWbInventoryButtons() {
    if (VL_STATE.ui.activeModal !== 'inventory') return;
    const idx = VL_STATE.ui.selectedSlot;
    if (idx === null || idx === undefined) return;
    const it = VL_STATE.inventory[idx];
    const db = it && window.VL_ITEMS_DB && VL_ITEMS_DB[it.id];
    const bar = document.querySelector('.inv-act-bar');
    if (!db || !db.wbMeta || !bar) return;

    const oldBtn = document.getElementById('btn-wb-act');
    if (oldBtn) oldBtn.remove();
    const oldBagBtn = document.getElementById('btn-wb-bag');
    if (oldBagBtn) oldBagBtn.remove();

    const isStat = db.wbMeta.wbCat === 'Канцелярия' || db.category === 'stationery';
    const btnText = isStat ? 'Использовать' : 'Надеть';
    bar.insertAdjacentHTML(
      'afterbegin',
      `<button id="btn-wb-act" class="btn-green" onclick="VL_WB_FIX.handleSelectedWbItem(${idx})">${btnText}</button>`
    );

    if (db.bagSlots) {
      bar.insertAdjacentHTML(
        'afterbegin',
        `<button id="btn-wb-bag" class="btn-blue" onclick="VL_WB_APT.activeBagIdx=${idx};VL_STATE.ui.activeModal='bag_storage';VL_UI.renderModals()">Открыть сумку (${(it.bagItems || []).length}/${db.bagSlots})</button>`
      );
    }
  }

  // Перехват стандартного метода VL_UI.useSelectedItem (если он есть в базовом ui_systems.js)
  if (window.VL_UI && typeof VL_UI.useSelectedItem === 'function') {
    const origUseSel = VL_UI.useSelectedItem.bind(VL_UI);
    VL_UI.useSelectedItem = function() {
      if (VL_WB_FIX.handleSelectedWbItem(VL_STATE.ui.selectedSlot)) return;
      return origUseSel();
    };
  }

  // Авто-подстановка кнопок при любом клике по слоту в инвентаре
  document.addEventListener('click', function() {
    setTimeout(injectWbInventoryButtons, 10);
  });

  const prevRenderModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    const m = VL_STATE.ui.activeModal;
    if (m === 'house_menu') {
      document.getElementById('vl-modal-layer').innerHTML = VL_WB_FIX.renderHouseMenu();
      return;
    }

    prevRenderModals();
    injectWbInventoryButtons();

    if (m === 'radial' && (VL_STATE.location || '').indexOf('apt_') === 0) {
      const bottomSlot = document.querySelector('.rad-bottom');
      if (bottomSlot) {
        const houseSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>';
        bottomSlot.outerHTML = `<button class="rad-sec rad-bottom" style="border-color:#38BDF8" onclick="VL_STATE.ui.activeModal='house_menu';VL_UI.renderModals()">${houseSvg}<span>Меню дома</span></button>`;
      }
    }

    if (m === 'clothes' && VL_STATE.equipped) {
      const slotsWrap = document.querySelector('.clothes-slots');
      if (slotsWrap && !document.getElementById('wb-extra-slots')) {
        const extras = [
          { key: 'acc', label: 'Аксессуар' },
          { key: 'bag', label: 'Рюкзак / Сумка' }
        ];
        const html = `
          <div id="wb-extra-slots" style="margin-top:6px">
            <div class="cl-g-title">Дополнительные слоты (Wildberries)</div>
            <div class="cl-row">
              ${extras.map(ex => {
                const eqIt = VL_STATE.equipped[ex.key];
                const eqDb = eqIt && VL_ITEMS_DB[eqIt.id];
                return `<div class="slot-cell" title="${eqDb ? eqDb.name + ' (нажмите, чтобы снять)' : ex.label}" onclick="VL_WB_FIX.unequipExtraSlot('${ex.key}')">
                  ${eqIt ? VL_ICONS.getItemSvg(eqIt.id) : ''}
                  <span>${ex.label}</span>
                </div>`;
              }).join('')}
            </div>
          </div>`;
        slotsWrap.insertAdjacentHTML('beforeend', html);
      }
    }
  };
  // 6. Перехватываем покупку/аренду/окончание срока квартиры для мгновенного обновления Паспорта и Госуслуг
  if (window.VL_WB_APT && typeof VL_WB_APT.syncApartmentsToBank === 'function') {
    const origSync = VL_WB_APT.syncApartmentsToBank.bind(VL_WB_APT);
    VL_WB_APT.syncApartmentsToBank = function() {
      origSync();
      syncResidenceInPassport();
    };
  }

  // Также синхронизируем прописку при открытии документа Паспорта или Госуслуг
  if (window.VL_DOCS && typeof VL_DOCS.openDocument === 'function') {
    const origOpenDoc = VL_DOCS.openDocument.bind(VL_DOCS);
    VL_DOCS.openDocument = function(docType, extra) {
      syncResidenceInPassport();
      return origOpenDoc(docType, extra);
    };
  }

  syncResidenceInPassport();
})();
