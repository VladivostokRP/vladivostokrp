(function() {
  if (window.VL_WORLD) {
    const origIsIndoors = VL_WORLD.isIndoors.bind(VL_WORLD);
    VL_WORLD.isIndoors = function() {
      const loc = VL_STATE.location || '';
      if (loc === 'dvbank_interior' || loc === 'svetlanskaya_entrance' || loc === 'svetlanskaya_pvz' || loc.indexOf('plaza_') === 0 || loc.indexOf('apt_') === 0) return true;
      return origIsIndoors();
    };
  }

  function syncResidenceInPassport() {
    if (!window.VL_STATE || !VL_STATE.passport) return;
    const owned = VL_STATE.ownedApts || {};
    const nums = Object.keys(owned).map(Number);
    const chosen = owned[VL_STATE.activeAptNum] ? VL_STATE.activeAptNum : nums[0];
    const addr = chosen ? `г. Владивосток, ул. Светланская, д. 6, кв. №${chosen}` : 'Отсутствует';
    VL_STATE.passport.residence = addr;
    VL_STATE.passport.address = addr;
    VL_STATE.passport.registration = addr;
    if (VL_STATE.gosuslugi) { VL_STATE.gosuslugi.residence = addr; VL_STATE.gosuslugi.address = addr; }
  }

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
  window.VL_WB_FIX = {
    syncResidence: syncResidenceInPassport,

    getSelectedInvIndex: function() {
      const cells = Array.from(document.querySelectorAll('.inv-grid-48 .slot-cell'));
      const sel = document.querySelector('.inv-grid-48 .slot-cell.sel');
      return sel ? cells.indexOf(sel) : -1;
    },

    handleWbItem: function(invIdx) {
      const idx = invIdx >= 0 ? invIdx : this.getSelectedInvIndex();
      const it = VL_STATE.inventory[idx];
      const db = it && window.VL_ITEMS_DB && VL_ITEMS_DB[it.id];
      if (!db || !db.wbMeta) return;

      if (db.wbMeta.wbCat === 'Канцелярия' || db.category === 'stationery') {
        VL_STATE.stats.energy = Math.min(100, VL_STATE.stats.energy + 3);
        VL_UI.showToast(`Вы использовали: ${db.name} (+3% бодрости)`);
        return;
      }

      const slotMap = { top: 'top', bottom: 'bottom', shoes: 'shoes', head: 'hat', acc: 'acc', bag: 'bag' };
      const eqKey = slotMap[db.wbMeta.slot] || db.wbMeta.slot || 'top';
      if (!VL_STATE.equipped) VL_STATE.equipped = {};
      const prev = VL_STATE.equipped[eqKey];
      VL_STATE.equipped[eqKey] = it;
      VL_STATE.inventory.splice(idx, 1);
      if (prev) VL_STATE.inventory.push(prev);
      VL_UI.showToast(`Надето: ${db.name}`);
      VL_UI.renderModals();
    },

    unequipExtraSlot: function(eqKey) {
      if (!VL_STATE.equipped || !VL_STATE.equipped[eqKey]) return;
      if (VL_STATE.inventory.length >= 48) { VL_UI.showToast('Освободите место в инвентаре!'); return; }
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
      VL_STATE.isSitting = false; VL_STATE.isLying = false;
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
      VL_STATE.bank.history.unshift({ title: `Продажа Квартиры №${n} (ул. Светланская)`, amount: refund, date: VL_WORLD.formatDateTime() });
      if (window.VL_WB_APT) VL_WB_APT.syncApartmentsToBank();
      syncResidenceInPassport();
      VL_STATE.isSitting = false; VL_STATE.isLying = false;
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
      if (!st || fullName.split(/\s+/).length < 2) { VL_UI.showToast('Введите Имя и Фамилию жильца!'); return; }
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
            ${st.mode === 'rent' ? `<button class="btn-red" onclick="VL_WB_FIX.endAptRentEarly(${n})">1. Закончить аренду (досрочно)</button>` : `<button class="btn-gray" disabled style="opacity:0.45">1. Закончить аренду (квартира в собственности)</button>`}
            ${st.mode === 'buy' ? `<button class="btn-red" onclick="VL_WB_FIX.sellApartment(${n})">2. Продать квартиру (+${sellSum.toLocaleString('ru-RU')} ₽)</button>` : `<button class="btn-gray" disabled style="opacity:0.45">2. Продать квартиру (только для собственника)</button>`}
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
                  </div>`).join('')}
              </div>
            </div>
          </div>
          <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('house_menu')">Закрыть</button></div>
        </div>`;
    }
  };
  Object.values(window.VL_ITEMS_DB || {}).forEach(db => {
    if (db && db.wbMeta && !db.actions) db.actions = ['Использовать'];
  });

  if (window.VL_UI && typeof VL_UI.useInventoryItem === 'function') {
    const origUseInvItem = VL_UI.useInventoryItem.bind(VL_UI);
    VL_UI.useInventoryItem = function(idx) {
      const targetIdx = idx !== undefined && idx !== null ? idx : VL_WB_FIX.getSelectedInvIndex();
      const it = VL_STATE.inventory[targetIdx];
      const db = it && window.VL_ITEMS_DB && VL_ITEMS_DB[it.id];
      if (db && db.wbMeta) {
        VL_WB_FIX.handleWbItem(targetIdx);
        return;
      }
      return origUseInvItem(idx);
    };
  }

  setInterval(function() {
    if (VL_STATE.ui.activeModal !== 'inventory') return;
    const idx = VL_WB_FIX.getSelectedInvIndex();
    const bar = document.querySelector('.inv-act-bar');
    if (!bar) return;

    const oldBag = document.getElementById('btn-wb-bag');
    if (idx < 0) { if (oldBag) oldBag.remove(); return; }

    const it = VL_STATE.inventory[idx];
    const db = it && window.VL_ITEMS_DB && VL_ITEMS_DB[it.id];
    if (!db || !db.bagSlots) { if (oldBag) oldBag.remove(); return; }

    if (!oldBag || oldBag.dataset.idx !== String(idx)) {
      if (oldBag) oldBag.remove();
      bar.insertAdjacentHTML('afterbegin', `<button id="btn-wb-bag" data-idx="${idx}" class="btn-blue" onclick="VL_WB_APT.activeBagIdx=${idx};VL_STATE.ui.activeModal='bag_storage';VL_UI.renderModals()">Открыть сумку (${(it.bagItems || []).length}/${db.bagSlots})</button>`);
    }
  }, 100);
  const prevRenderModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    const m = VL_STATE.ui.activeModal;
    if (m === 'house_menu') { document.getElementById('vl-modal-layer').innerHTML = VL_WB_FIX.renderHouseMenu(); return; }
    prevRenderModals();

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
        const extras = [{ key: 'acc', label: 'Аксессуар' }, { key: 'bag', label: 'Рюкзак / Сумка' }];
        slotsWrap.insertAdjacentHTML('beforeend', `
          <div id="wb-extra-slots" style="margin-top:6px">
            <div class="cl-g-title">Дополнительные слоты (Wildberries)</div>
            <div class="cl-row">
              ${extras.map(ex => {
                const eqIt = VL_STATE.equipped[ex.key];
                const eqDb = eqIt && VL_ITEMS_DB[eqIt.id];
                return `<div class="slot-cell" title="${eqDb ? eqDb.name + ' (снять)' : ex.label}" onclick="VL_WB_FIX.unequipExtraSlot('${ex.key}')">${eqIt ? VL_ICONS.getItemSvg(eqIt.id) : ''}<span>${ex.label}</span></div>`;
              }).join('')}
            </div>
          </div>`);
      }
    }
  };

  if (window.VL_WB_APT && typeof VL_WB_APT.syncApartmentsToBank === 'function') {
    const origSync = VL_WB_APT.syncApartmentsToBank.bind(VL_WB_APT);
    VL_WB_APT.syncApartmentsToBank = function() { origSync(); syncResidenceInPassport(); };
  }
  if (window.VL_DOCS && typeof VL_DOCS.openDocument === 'function') {
    const origOpenDoc = VL_DOCS.openDocument.bind(VL_DOCS);
    VL_DOCS.openDocument = function(docType, extra) { syncResidenceInPassport(); return origOpenDoc(docType, extra); };
  }
  syncResidenceInPassport();
    if (window.VL_WB_CATALOG) {
    VL_WB_CATALOG.drawEquippedOverlay = function(ctx, x, y, scale) {
      if (!window.VL_STATE || !VL_STATE.equipped) return;
      const eq = VL_STATE.equipped;
      const p = VL_STATE.player;
      const sc = scale || 1;
      const getMeta = (k) => { const it = eq[k]; const db = it && VL_ITEMS_DB[it.id]; return db && db.wbMeta ? db.wbMeta : null; };
      const topM = getMeta('top'), botM = getMeta('bottom'), shoeM = getMeta('shoes');
      const headM = getMeta('hat') || getMeta('head'), accM = getMeta('acc'), bagM = getMeta('bag');
      if (!topM && !botM && !shoeM && !headM && !accM && !bagM) return;

      ctx.save();
      ctx.translate(x, y - (p.y || 0));
      ctx.scale(sc, sc);
      const dir = p.facing || 1;
      const cr = (p.isCrouching || VL_STATE.isSitting || p.activeAnim === 'sit_chair') ? 12 : 0;
      const swing = Math.sin(p.walkFrame || 0) * 5;

      // Рюкзак / сумка за спиной
      if (bagM) {
        ctx.fillStyle = bagM.color; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(dir === 1 ? -19 : 7, -96 + cr, 12, 28, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = bagM.trim; ctx.fillRect(dir === 1 ? -17 : 9, -82 + cr, 8, 9);
      }
      // Штаны / джинсы (с анимацией шага)
      if (botM) {
        ctx.fillStyle = botM.color;
        ctx.fillRect(-9 + swing * 0.5, -54 + cr, 8, 44 - cr * 0.6);
        ctx.fillRect(1 - swing * 0.5, -54 + cr, 8, 44 - cr * 0.6);
        if (botM.sub === 'cargo') { ctx.fillStyle = botM.trim; ctx.fillRect(-10 + swing * 0.5, -38 + cr, 4, 8); ctx.fillRect(6 - swing * 0.5, -38 + cr, 4, 8); }
      }
      // Обувь
      if (shoeM) {
        ctx.fillStyle = shoeM.color;
        ctx.beginPath(); ctx.roundRect(-10 + swing * 0.6, -11, 11, 11, 2.5); ctx.fill();
        ctx.beginPath(); ctx.roundRect(0 - swing * 0.6, -11, 11, 11, 2.5); ctx.fill();
        ctx.fillStyle = shoeM.trim; ctx.fillRect(-10 + swing * 0.6, -3, 11, 2.5); ctx.fillRect(0 - swing * 0.6, -3, 11, 2.5);
      }
      // Верхняя одежда (полностью закрывает плечи, грудь и рукава)
      if (topM) {
        const bulk = (topM.sub === 'puffer' || topM.sub === 'parka') ? 2.5 : 0;
        ctx.fillStyle = topM.color;
        // Рукава
        ctx.beginPath(); ctx.roundRect(-17 - bulk, -98 + cr - swing * 0.4, 7 + bulk, 36, 3.5); ctx.fill();
        ctx.beginPath(); ctx.roundRect(10, -98 + cr + swing * 0.4, 7 + bulk, 36, 3.5); ctx.fill();
        // Торс от шеи (-100) до пояса (-52)
        ctx.beginPath(); ctx.roundRect(-12 - bulk, -100 + cr, 24 + bulk * 2, 48, 5); ctx.fill();
        if (topM.sub === 'puffer') {
          ctx.strokeStyle = topM.trim; ctx.lineWidth = 1.2;
          for (let py = -90 + cr; py < -56 + cr; py += 9) { ctx.beginPath(); ctx.moveTo(-12, py); ctx.lineTo(12, py); ctx.stroke(); }
        } else if (topM.sub === 'suit') {
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-4, -100 + cr); ctx.lineTo(4, -100 + cr); ctx.lineTo(0, -78 + cr); ctx.closePath(); ctx.fill();
          ctx.fillStyle = topM.trim; ctx.fillRect(-1.2, -98 + cr, 2.4, 18);
        } else if (topM.sub === 'tracksuit' || topM.sub === 'hoodie') {
          ctx.fillStyle = topM.trim; ctx.fillRect(-11, -98 + cr, 2.5, 44); ctx.fillRect(8.5, -98 + cr, 2.5, 44);
        }
      }
      // Аксессуары и головные уборы
      if (accM) {
        if (accM.sub === 'scarf') { ctx.fillStyle = accM.color; ctx.fillRect(-11, -102 + cr, 22, 6); ctx.fillRect(dir === 1 ? 2 : -7, -96 + cr, 5, 16); }
        else if (accM.sub === 'glasses') { ctx.fillStyle = '#0F172A'; ctx.fillRect(dir === 1 ? 1 : -9, -114 + cr, 8, 4); }
      }
      if (headM) {
        ctx.fillStyle = headM.color; ctx.beginPath(); ctx.arc(0, -116 + cr, 11, Math.PI, 0); ctx.fill();
        if (headM.sub === 'cap') ctx.fillRect(dir === 1 ? 0 : -15, -117 + cr, 15, 3.5);
        if (headM.sub === 'ushanka') { ctx.fillRect(-12, -116 + cr, 4.5, 11); ctx.fillRect(7.5, -116 + cr, 4.5, 11); }
      }
      ctx.restore();
    };
  }
    // 8. Совместимость VL_STATE.equipped с массивами слотов базового движка (top, bottom, shoes, hat)
  ['top', 'bottom', 'shoes', 'hat'].forEach(k => {
    if (VL_STATE.equipped && VL_STATE.equipped[k] && !Array.isArray(VL_STATE.equipped[k])) {
      VL_STATE.equipped[k] = [VL_STATE.equipped[k]];
    }
  });

  VL_WB_FIX.handleWbItem = function(invIdx) {
    const idx = invIdx >= 0 ? invIdx : this.getSelectedInvIndex();
    const it = VL_STATE.inventory[idx];
    const db = it && window.VL_ITEMS_DB && VL_ITEMS_DB[it.id];
    if (!db || !db.wbMeta) return;

    if (db.wbMeta.wbCat === 'Канцелярия' || db.category === 'stationery') {
      VL_STATE.stats.energy = Math.min(100, VL_STATE.stats.energy + 3);
      VL_UI.showToast(`Вы использовали: ${db.name} (+3% бодрости)`);
      return;
    }

    const slotMap = { top: 'top', bottom: 'bottom', shoes: 'shoes', head: 'hat', acc: 'acc', bag: 'bag' };
    const eqKey = slotMap[db.wbMeta.slot] || db.wbMeta.slot || 'top';
    const isArraySlot = ['top', 'bottom', 'shoes', 'hat'].includes(eqKey);
    if (!VL_STATE.equipped) VL_STATE.equipped = {};

    VL_STATE.inventory.splice(idx, 1);
    if (isArraySlot) {
      if (!Array.isArray(VL_STATE.equipped[eqKey])) VL_STATE.equipped[eqKey] = [];
      while (VL_STATE.equipped[eqKey].length > 0) {
        VL_STATE.inventory.push(VL_STATE.equipped[eqKey].pop());
      }
      VL_STATE.equipped[eqKey].push(it);
    } else {
      const prev = VL_STATE.equipped[eqKey];
      VL_STATE.equipped[eqKey] = it;
      if (prev) VL_STATE.inventory.push(prev);
    }
    VL_UI.showToast(`Надето: ${db.name}`);
    VL_UI.renderModals();
  };

  if (window.VL_WB_CATALOG) {
    const origOverlay = VL_WB_CATALOG.drawEquippedOverlay.bind(VL_WB_CATALOG);
    VL_WB_CATALOG.drawEquippedOverlay = function(ctx, x, y, scale) {
      if (!VL_STATE.equipped) return;
      const unwrap = (k) => Array.isArray(VL_STATE.equipped[k]) ? VL_STATE.equipped[k][VL_STATE.equipped[k].length - 1] : VL_STATE.equipped[k];
      const saved = { top: VL_STATE.equipped.top, bottom: VL_STATE.equipped.bottom, shoes: VL_STATE.equipped.shoes, hat: VL_STATE.equipped.hat };
      VL_STATE.equipped.top = unwrap('top');
      VL_STATE.equipped.bottom = unwrap('bottom');
      VL_STATE.equipped.shoes = unwrap('shoes');
      VL_STATE.equipped.hat = unwrap('hat');
      origOverlay(ctx, x, y, scale);
      Object.assign(VL_STATE.equipped, saved);
    };
  }
    // 9. Точная анатомическая подгонка всей одежды WB по костям рук, ног, торса и головы персонажа
  if (window.VL_WB_CATALOG) {
    VL_WB_CATALOG.drawEquippedOverlay = function(ctx, x, y, scale) {
      if (!window.VL_STATE || !VL_STATE.equipped) return;
      const unwrap = (k) => Array.isArray(VL_STATE.equipped[k]) ? VL_STATE.equipped[k][VL_STATE.equipped[k].length - 1] : VL_STATE.equipped[k];
      const getMeta = (k) => { const it = unwrap(k); const db = it && VL_ITEMS_DB[it.id]; return db && db.wbMeta ? db.wbMeta : null; };
      const topM = getMeta('top'), botM = getMeta('bottom'), shoeM = getMeta('shoes');
      const headM = getMeta('hat') || getMeta('head'), accM = getMeta('acc'), bagM = getMeta('bag');
      if (!topM && !botM && !shoeM && !headM && !accM && !bagM) return;

      const p = VL_STATE.player;
      const sc = scale || 1;
      const dir = p.facing || 1;
      const cr = (p.isCrouching || VL_STATE.isSitting || p.activeAnim === 'sit_chair') ? 14 : 0;
      const step = Math.sin(p.walkFrame || 0) * 9;

      ctx.save();
      ctx.translate(x, y - (p.y || 0));
      ctx.scale(sc, sc);

      // 1. Рюкзак / сумка за спиной
      if (bagM) {
        ctx.fillStyle = bagM.color; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(dir === 1 ? -17 : 5, -90 + cr, 12, 26, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = bagM.trim; ctx.fillRect(dir === 1 ? -15 : 7, -77 + cr, 8, 8);
      }

      // 2. Штаны / джинсы (строго вдоль левой и правой ноги при шаге)
      if (botM) {
        ctx.strokeStyle = botM.color;
        ctx.lineWidth = 8.5;
        ctx.lineCap = 'round';
        // Левая и правая штанины от пояса (-52) до щиколотки (-9)
        ctx.beginPath(); ctx.moveTo(-4, -52 + cr); ctx.lineTo(-5 - step, -9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(4, -52 + cr); ctx.lineTo(5 + step, -9); ctx.stroke();
        // Пояс
        ctx.fillStyle = botM.color;
        ctx.fillRect(-9, -56 + cr, 18, 7);
      }

      // 3. Обувь (строго на стопах левой и правой ноги)
      if (shoeM) {
        [
          { fx: -5 - step, fy: -9 },
          { fx: 5 + step, fy: -9 }
        ].forEach(ft => {
          ctx.fillStyle = shoeM.color;
          ctx.beginPath();
          ctx.roundRect(dir === 1 ? ft.fx - 4 : ft.fx - 8, ft.fy - 2, 12, 9, 2.5);
          ctx.fill();
          ctx.fillStyle = shoeM.trim;
          ctx.fillRect(dir === 1 ? ft.fx - 4 : ft.fx - 8, ft.fy + 5, 12, 2.5);
        });
      }

      // 4. Верх (пуховик, куртка, костюм, худи, футболка — ровно по плечам -92 и до пояса -50)
      if (topM) {
        const bulk = (topM.sub === 'puffer' || topM.sub === 'parka') ? 2 : 0;
        // Рукава по траектории рук
        ctx.strokeStyle = topM.color;
        ctx.lineWidth = 7 + bulk;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-11, -89 + cr); ctx.lineTo(-13 + step * 0.6, -58 + cr); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(11, -89 + cr); ctx.lineTo(13 - step * 0.6, -58 + cr); ctx.stroke();

        // Торс
        ctx.fillStyle = topM.color;
        ctx.beginPath(); ctx.roundRect(-10 - bulk, -93 + cr, 20 + bulk * 2, 43, 4.5); ctx.fill();

        if (topM.sub === 'puffer') {
          ctx.strokeStyle = topM.trim; ctx.lineWidth = 1.1;
          for (let py = -84 + cr; py < -54 + cr; py += 8) {
            ctx.beginPath(); ctx.moveTo(-10 - bulk, py); ctx.lineTo(10 + bulk, py); ctx.stroke();
          }
        } else if (topM.sub === 'suit') {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.moveTo(-3.5, -93 + cr); ctx.lineTo(3.5, -93 + cr); ctx.lineTo(0, -74 + cr); ctx.closePath(); ctx.fill();
          ctx.fillStyle = topM.trim; ctx.fillRect(-1, -91 + cr, 2, 15);
        } else if (topM.sub === 'tracksuit' || topM.sub === 'hoodie') {
          ctx.fillStyle = topM.trim;
          ctx.fillRect(-9, -91 + cr, 2, 39);
          ctx.fillRect(7, -91 + cr, 2, 39);
        }
      }

      // 5. Аксессуары и головной убор (строго на макушке, не закрывая глаза)
      if (accM) {
        if (accM.sub === 'scarf') {
          ctx.fillStyle = accM.color;
          ctx.fillRect(-9, -95 + cr, 18, 5);
          ctx.fillRect(dir === 1 ? 2 : -6, -90 + cr, 4.5, 14);
        } else if (accM.sub === 'glasses') {
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(dir === 1 ? 1 : -8, -108 + cr, 7, 3.5);
        }
      }
      if (headM) {
        ctx.fillStyle = headM.color;
        ctx.beginPath(); ctx.arc(0, -113 + cr, 10.2, Math.PI, 0); ctx.fill();
        if (headM.sub === 'cap') ctx.fillRect(dir === 1 ? 0 : -14, -114 + cr, 14, 3);
        if (headM.sub === 'ushanka') {
          ctx.fillRect(-11, -113 + cr, 4, 10);
          ctx.fillRect(7, -113 + cr, 4, 10);
        }
      }
      ctx.restore();
    };
  }
})();
