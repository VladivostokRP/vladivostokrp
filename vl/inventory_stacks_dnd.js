window.VL_STACKS = {
  MAX_STACK: 20,
  dragFromSlot: null,
  splitTarget: null, // { container: 'inv'|'storage'|'bag'|'safe'|'trunk', index: number, qty: number }

  isStackable: function(itemId) {
    const db = window.VL_ITEMS_DB && VL_ITEMS_DB[Number(itemId)];
    if (!db) return false;
    if (['document', 'clothes', 'bag'].includes(db.category)) return false;
    if (db.bagSlots || db.slot !== undefined) return false;
    return true;
  },

  normalizeSlots: function() {
    if (!window.VL_STATE || !Array.isArray(VL_STATE.inventory)) return;
    const used = new Set();
    VL_STATE.inventory.forEach(it => {
      if (!it) return;
      if (it.count === undefined) it.count = 1;
      if (typeof it.slotIdx === 'number' && it.slotIdx >= 0 && it.slotIdx < 48 && !used.has(it.slotIdx)) {
        used.add(it.slotIdx);
      } else {
        it.slotIdx = -1;
      }
    });
    VL_STATE.inventory.forEach(it => {
      if (!it || it.slotIdx !== -1) return;
      for (let s = 0; s < 48; s++) {
        if (!used.has(s)) {
          it.slotIdx = s;
          used.add(s);
          break;
        }
      }
    });
  },

  getFirstFreeSlot: function() {
    this.normalizeSlots();
    const used = new Set(VL_STATE.inventory.map(it => it.slotIdx));
    for (let s = 0; s < 48; s++) {
      if (!used.has(s)) return s;
    }
    return -1;
  },
  pushToContainer: function(arr, itemObj, maxSlots) {
    if (!Array.isArray(arr) || !itemObj) return false;
    const stackable = this.isStackable(itemObj.id);
    let rem = Math.max(1, itemObj.count || 1);

    if (stackable) {
      for (let i = 0; i < arr.length && rem > 0; i++) {
        const cur = arr[i];
        if (cur && cur.id === itemObj.id && (cur.count || 1) < this.MAX_STACK && (cur.cookedLabel || '') === (itemObj.cookedLabel || '')) {
          const canAdd = this.MAX_STACK - (cur.count || 1);
          const take = Math.min(canAdd, rem);
          cur.count = (cur.count || 1) + take;
          rem -= take;
        }
      }
    }

    while (rem > 0) {
      if (arr.length >= maxSlots) return false;
      const chunk = stackable ? Math.min(this.MAX_STACK, rem) : 1;
      const copy = Object.assign({}, itemObj, {
        uid: 'st_' + Date.now() + '_' + Math.floor(Math.random() * 100000),
        count: chunk
      });
      if (arr === VL_STATE.inventory) {
        copy.slotIdx = this.getFirstFreeSlot();
      }
      arr.push(copy);
      rem -= chunk;
    }
    return true;
  },

  getContainerArray: function(type) {
    if (type === 'inv') return VL_STATE.inventory;
    if (type === 'storage' && window.VL_WB_APT) return VL_STATE.aptStorages[VL_WB_APT.activeStorageKey] || null;
    if (type === 'bag' && window.VL_WB_APT) {
      const b = VL_STATE.inventory[VL_WB_APT.activeBagIdx];
      return b ? (b.bagItems || (b.bagItems = [])) : null;
    }
    if (type === 'safe' && window.VL_BIZ) {
      const st = VL_STATE.plazaOffices[VL_BIZ.safeOpenId];
      return st ? (st.safeItems || (st.safeItems = [])) : null;
    }
    if (type === 'trunk' && window.VL_LTS_UI) {
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_UI.trunkCarUid);
      return car ? (car.trunk || (car.trunk = [])) : null;
    }
    return null;
  },
  openSplitDialog: function(containerType, idx) {
    const arr = this.getContainerArray(containerType);
    const it = arr && arr[idx];
    if (!it || (it.count || 1) <= 1) return;
    this.splitTarget = {
      container: containerType,
      index: idx,
      qty: Math.max(1, Math.floor((it.count || 1) / 2))
    };
    VL_UI.renderModals();
  },

  confirmSplit: function() {
    const sp = this.splitTarget;
    if (!sp) return;
    const arr = this.getContainerArray(sp.container);
    const it = arr && arr[sp.index];
    const maxSlots = sp.container === 'inv' ? 48 : (sp.container === 'storage' ? 30 : (sp.container === 'safe' ? 24 : 20));
    if (!it || arr.length >= maxSlots) {
      VL_UI.showToast('Нет свободной ячейки для разделения стака!');
      this.splitTarget = null;
      VL_UI.renderModals();
      return;
    }
    const curCount = it.count || 1;
    const splitAmt = Math.max(1, Math.min(curCount - 1, Number(sp.qty || 1)));
    it.count = curCount - splitAmt;

    const newStack = Object.assign({}, it, {
      uid: 'sp_' + Date.now() + '_' + Math.floor(Math.random() * 100000),
      count: splitAmt
    });
    if (sp.container === 'inv') {
      newStack.slotIdx = this.getFirstFreeSlot();
    }
    arr.push(newStack);
    this.splitTarget = null;
    VL_UI.showToast(`Отделено ${splitAmt} шт. (осталось ${it.count} шт.)`);
    VL_UI.renderModals();
  },

  handleDropOnCell: function(targetSlot) {
    const fromSlot = this.dragFromSlot;
    this.dragFromSlot = null;
    if (fromSlot === null || fromSlot === targetSlot) return;

    this.normalizeSlots();
    const srcIdx = VL_STATE.inventory.findIndex(x => x && x.slotIdx === fromSlot);
    if (srcIdx === -1) return;
    const srcItem = VL_STATE.inventory[srcIdx];
    const dstIdx = VL_STATE.inventory.findIndex(x => x && x.slotIdx === targetSlot);

    if (dstIdx === -1) {
      srcItem.slotIdx = targetSlot;
    } else {
      const dstItem = VL_STATE.inventory[dstIdx];
      if (this.isStackable(srcItem.id) && srcItem.id === dstItem.id && (srcItem.cookedLabel || '') === (dstItem.cookedLabel || '')) {
        const total = (dstItem.count || 1) + (srcItem.count || 1);
        if (total <= this.MAX_STACK) {
          dstItem.count = total;
          VL_STATE.inventory.splice(srcIdx, 1);
          VL_UI.selectedInvIdx = null;
        } else {
          dstItem.count = this.MAX_STACK;
          srcItem.count = total - this.MAX_STACK;
        }
      } else {
        dstItem.slotIdx = fromSlot;
        srcItem.slotIdx = targetSlot;
      }
    }
    VL_UI.renderModals();
  },
  renderSplitPanelHtml: function() {
    const sp = this.splitTarget;
    if (!sp) return '';
    const arr = this.getContainerArray(sp.container);
    const it = arr && arr[sp.index];
    if (!it || (it.count || 1) <= 1) return '';
    const maxSplit = (it.count || 1) - 1;
    const db = VL_ITEMS_DB[it.id];

    return `
      <div style="background:#0F172A;border:1px solid #38BDF8;border-radius:10px;padding:9px;margin-top:8px;font-size:12px">
        <div style="display:flex;justify-content:space-between;margin-bottom:5px">
          <b>Разделить: ${db ? db.name : 'Предмет'} (всего ${it.count} шт.)</b>
          <span style="color:#4ADE80;font-weight:800">Отделить: ${sp.qty} шт.</span>
        </div>
        <input type="range" min="1" max="${maxSplit}" value="${sp.qty}" oninput="VL_STACKS.splitTarget.qty=Number(this.value);this.nextElementSibling.querySelector('b').textContent=this.value+' шт.'" style="width:100%;accent-color:#38BDF8;cursor:pointer">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
          <span>Новому стаку: <b>${sp.qty} шт.</b></span>
          <div style="display:flex;gap:6px">
            <button class="btn-green" style="padding:4px 10px" onclick="VL_STACKS.confirmSplit()">Разъединить</button>
            <button class="btn-gray" style="padding:4px 10px" onclick="VL_STACKS.splitTarget=null;VL_UI.renderModals()">Отмена</button>
          </div>
        </div>
      </div>`;
  }
};

(function() {
  if (!window.VL_UI) return;

  // 1. Стаканье при выдаче/покупке предметов + расход 1 штуки из стака при использовании
  const origGive = VL_UI.giveItemById.bind(VL_UI);
  VL_UI.giveItemById = function(id, count) {
    const db = VL_ITEMS_DB[id];
    if (!db || db.category === 'document') return origGive(id, count);
    const qty = Math.max(1, count || 1);
    const item = { id: id, count: qty };
    if (db.category === 'clothes') item.wear = 0;
    if (db.category === 'food') {
      item.boughtAtMin = VL_STATE.time.totalGameMinutes;
      item.shelfMinutes = (db.shelfHours || 48) * 60;
      item.status = db.status || 'Готово к употреблению';
    }
    return VL_STACKS.pushToContainer(VL_STATE.inventory, item, 48);
  };

  const origUse = VL_UI.useInventoryItem.bind(VL_UI);
  VL_UI.useInventoryItem = function(idx) {
    const it = VL_STATE.inventory[idx];
    const db = it && VL_ITEMS_DB[it.id];
    if (it && db && (db.category === 'food' || db.category === 'medicine') && (it.count || 1) > 1 && db.id !== 6) {
      const copy = Object.assign({}, it, { count: 1 });
      VL_STATE.inventory.push(copy);
      const tempIdx = VL_STATE.inventory.length - 1;
      origUse(tempIdx);
      if (VL_STATE.inventory[tempIdx] === copy) VL_STATE.inventory.splice(tempIdx, 1);
      it.count -= 1;
      VL_UI.selectedInvIdx = idx;
      VL_UI.renderModals();
      return;
    }
    origUse(idx);
  };
  // 2. Сетка инвентаря 6x8 с Drag & Drop перетаскиванием, счётчиками стаков и кнопкой «Разъединить»
  VL_UI.renderInventoryModal = function() {
    VL_STACKS.normalizeSlots();
    const cells = Array.from({ length: 48 }, (_, slotNum) => {
      const invIdx = VL_STATE.inventory.findIndex(x => x && x.slotIdx === slotNum);
      if (invIdx === -1) {
        return `<div class="slot-cell empty" ondragover="event.preventDefault()" ondrop="VL_STACKS.handleDropOnCell(${slotNum})"></div>`;
      }
      const it = VL_STATE.inventory[invIdx];
      const db = VL_ITEMS_DB[it.id];
      const cnt = it.count || 1;
      let tip = `${db.name}${cnt > 1 ? ' (' + cnt + ' шт.)' : ''}`;
      if (db.category === 'clothes') tip += `\nИзнос: ${it.wear}%`;
      if (db.category === 'food') tip += `\nСытость: +${db.satiety}\nСрок годности: ${this.getShelfText(it)}\nСтатус: ${it.status}`;

      return `
        <div class="slot-cell ${this.selectedInvIdx === invIdx ? 'sel' : ''}"
             draggable="true"
             ondragstart="VL_STACKS.dragFromSlot=${slotNum}"
             ondragover="event.preventDefault()"
             ondrop="VL_STACKS.handleDropOnCell(${slotNum})"
             title="${tip}"
             onclick="VL_UI.selectedInvIdx=${invIdx};VL_UI.selectedDocIdx=null;VL_STACKS.splitTarget=null;VL_UI.renderModals()">
          ${VL_ICONS.getItemSvg(it.id)}
          ${cnt > 1 ? `<span style="position:absolute;bottom:2px;right:4px;background:#0F172A;color:#4ADE80;font-weight:900;font-size:9px;padding:0 3px;border-radius:4px">x${cnt}</span>` : ''}
        </div>`;
    }).join('');

    const docCells = Array.from({ length: 15 }, (_, i) => {
      const d = VL_STATE.documents[i];
      if (!d) return `<div class="slot-cell empty"></div>`;
      const db = VL_ITEMS_DB[d.id];
      const lbl = d.plate ? `${db.name} (${d.plate})` : db.name;
      return `<div class="slot-cell ${this.selectedDocIdx === i ? 'sel' : ''}" title="${lbl}" onclick="VL_UI.selectedDocIdx=${i};VL_UI.selectedInvIdx=null;VL_UI.renderModals()">${VL_ICONS.getItemSvg(d.id)}</div>`;
    }).join('');

    const selItem = this.selectedInvIdx !== null ? VL_STATE.inventory[this.selectedInvIdx] : null;
    const canSplit = selItem && (selItem.count || 1) > 1;

    return `
      <div class="win-box win-inv">
        <div class="win-head"><span>Инвентарь (48 слотов • Перетаскивание и стаки до 20) и Документы</span><button class="win-x" onclick="VL_STACKS.splitTarget=null;VL_UI.toggleModal('inventory')">${VL_ICONS.closeX}</button></div>
        <div class="inv-split">
          <div>
            <div class="inv-sub">Предметы (6×8) — зажмите и перетащите для объединения</div>
            <div class="inv-grid-48">${cells}</div>
            ${selItem ? `
              <div class="inv-act-bar">
                <button class="btn-green" onclick="VL_UI.useInventoryItem(${this.selectedInvIdx})">ИСПОЛЬЗОВАТЬ</button>
                ${canSplit ? `<button class="btn-blue" onclick="VL_STACKS.openSplitDialog('inv', ${this.selectedInvIdx})">РАЗЪЕДИНИТЬ</button>` : ''}
                <button class="btn-red" onclick="VL_STATE.inventory.splice(${this.selectedInvIdx},1);VL_UI.selectedInvIdx=null;VL_STACKS.splitTarget=null;VL_UI.renderModals()">ВЫКИНУТЬ</button>
              </div>
            ` : ''}
            ${VL_STACKS.renderSplitPanelHtml()}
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
        <div class="win-foot"><button class="btn-gray" onclick="VL_STACKS.splitTarget=null;VL_UI.toggleModal('inventory')">Закрыть</button></div>
      </div>`;
  };
  // 3. Поддержка стаков до 20 шт. и кнопки «Разъединить» во всех хранилищах (холодильник, шкафы, сумки, сейфы, багажники)
  if (window.VL_WB_APT) {
    VL_WB_APT.storagePut = function(invIdx) {
      const arr = VL_STATE.aptStorages[this.activeStorageKey];
      const item = VL_STATE.inventory[invIdx];
      if (!arr || !item) return;
      if (VL_STACKS.pushToContainer(arr, item, 30)) {
        VL_STATE.inventory.splice(invIdx, 1);
        VL_UI.renderModals();
      } else {
        VL_UI.showToast('Хранилище заполнено!');
      }
    };
    VL_WB_APT.storageTake = function(stIdx) {
      const arr = VL_STATE.aptStorages[this.activeStorageKey];
      const item = arr && arr[stIdx];
      if (!item) return;
      if (VL_STACKS.pushToContainer(VL_STATE.inventory, item, 48)) {
        arr.splice(stIdx, 1);
        VL_UI.renderModals();
      } else {
        VL_UI.showToast('В инвентаре нет места!');
      }
    };
  }

  if (window.VL_BIZ) {
    VL_BIZ.safePutItem = function(invIdx) {
      const st = VL_STATE.plazaOffices[this.safeOpenId];
      const item = VL_STATE.inventory[invIdx];
      if (!st || !item) return;
      if (VL_STACKS.pushToContainer(st.safeItems, item, 24)) {
        VL_STATE.inventory.splice(invIdx, 1);
        VL_UI.renderModals();
      } else {
        VL_UI.showToast('Сейф заполнен!');
      }
    };
    VL_BIZ.safeTakeItem = function(safeIdx) {
      const st = VL_STATE.plazaOffices[this.safeOpenId];
      const item = st && st.safeItems[safeIdx];
      if (!item) return;
      if (VL_STACKS.pushToContainer(VL_STATE.inventory, item, 48)) {
        st.safeItems.splice(safeIdx, 1);
        VL_UI.renderModals();
      } else {
        VL_UI.showToast('В инвентаре нет места!');
      }
    };
  }

  if (window.VL_LTS_UI) {
    VL_LTS_UI.trunkPut = function(invIdx) {
      const car = VL_STATE.cars.find(c => c.uid === this.trunkCarUid);
      const it = VL_STATE.inventory[invIdx];
      if (!car || !it) return;
      if (VL_STACKS.pushToContainer(car.trunk, it, 20)) {
        VL_STATE.inventory.splice(invIdx, 1);
        VL_UI.renderModals();
      } else {
        VL_UI.showToast('Багажник заполнен!');
      }
    };
    VL_LTS_UI.trunkTake = function(trIdx) {
      const car = VL_STATE.cars.find(c => c.uid === this.trunkCarUid);
      const it = car && car.trunk[trIdx];
      if (!it) return;
      if (VL_STACKS.pushToContainer(VL_STATE.inventory, it, 48)) {
        car.trunk.splice(trIdx, 1);
        VL_UI.renderModals();
      } else {
        VL_UI.showToast('В инвентаре нет места!');
      }
    };
  }

  // Добавляем отображение количества (xN) и кнопки «Разъединить» в окнах всех хранилищ, сейфов, багажников и сумок
  const origRenderModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    origRenderModals();
    const m = VL_STATE.ui.activeModal;
    const mapType = { apt_storage: 'storage', bag_storage: 'bag', office_safe: 'safe', lts_trunk: 'trunk' };
    const cType = mapType[m];
    if (!cType) return;

    const lists = document.querySelectorAll('#vl-modal-layer .ph-list');
    if (lists.length < 2) return;
    const leftArr = VL_STACKS.getContainerArray(cType) || [];
    const rightArr = VL_STATE.inventory || [];

    [
      { el: lists[0], arr: leftArr, type: cType },
      { el: lists[1], arr: rightArr, type: 'inv' }
    ].forEach(side => {
      const cards = side.el.querySelectorAll('.ph-card');
      cards.forEach((card, idx) => {
        const it = side.arr[idx];
        if (!it || (it.count || 1) <= 1) return;
        const span = card.querySelector('span');
        if (span) span.textContent += ` (x${it.count})`;
        card.insertAdjacentHTML('beforeend', `<button class="btn-gray" style="padding:3px 6px;font-size:10px;margin-left:4px" onclick="VL_STACKS.openSplitDialog('${side.type}', ${idx})">Разъединить</button>`);
      });
    });

    const foot = document.querySelector('#vl-modal-layer .win-foot');
    if (foot && VL_STACKS.splitTarget) {
      foot.insertAdjacentHTML('beforebegin', VL_STACKS.renderSplitPanelHtml());
    }
  };
})();
