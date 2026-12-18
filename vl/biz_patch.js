(function() {
  // 1. Авто-анимация сидения 'sit_chair' при посадке на любой диван или кресло
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    if (VL_STATE.isSitting && !VL_STATE.player.activeAnim) {
      VL_STATE.player.activeAnim = 'sit_chair';
    }
    return origDrawPerson(ctx, x, y, scale);
  };

  // Выравнивание персонажа по центру дивана/кресла при посадке
  const origGetInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    const res = origGetInteract(w);
    if (res && res.label && (res.label.includes('диван') || res.label.includes('кресло директора'))) {
      const oldAct = res.action;
      res.action = function() {
        oldAct();
        VL_STATE.player.activeAnim = VL_STATE.isSitting ? 'sit_chair' : null;
        if (VL_STATE.isSitting) {
          if (VL_STATE.location === 'dvbank_interior') { VL_STATE.player.x = 165; VL_STATE.player.facing = 1; }
          else if (VL_STATE.location === 'plaza_hall') { VL_STATE.player.x = 186; VL_STATE.player.facing = 1; }
          else if (VL_STATE.location.startsWith('plaza_director_')) { VL_STATE.player.x = w * 0.54 + 58; VL_STATE.player.facing = -1; }
        }
      };
    }
    return res;
  };

  // 2. Живая финка и реальные покупки НПС каждые 12 игровых минут
  let npcBuyMins = 0;
  const origAdvance = VL_WORLD.advanceGameMinutes.bind(VL_WORLD);
  VL_WORLD.advanceGameMinutes = function(mins) {
    origAdvance(mins);
    npcBuyMins += mins;
    if (npcBuyMins < 12) return;
    npcBuyMins = 0;
    const todayStr = VL_WORLD.formatDate();
    (VL_STATE.businesses || []).forEach(biz => {
      if (!biz.isOpen || !biz.catalog || biz.catalog.length === 0) return;
      const avail = biz.catalog.filter(s => s.qty > 0);
      if (avail.length === 0) return;
      const slot = avail[Math.floor(Math.random() * avail.length)];
      const qty = Math.min(slot.qty, 1 + Math.floor(Math.random() * 2));
      const sum = slot.price * qty;
      slot.qty -= qty;
      biz.balance += sum;
      let st = biz.dailyStats.find(d => d.date === todayStr);
      if (!st) { st = { date: todayStr, profit: 0, buyers: 0 }; biz.dailyStats.unshift(st); }
      st.profit += sum;
      st.buyers += 1;
    });
  };

  // 3. Кнопка "Удалить слот" + кликабельность и обои Рабочего ПК
  if (window.VL_BIZ) {
    VL_BIZ.deleteCatalogSlot = function(idx) {
      const biz = this.getActiveBiz();
      if (!biz || !biz.catalog[idx]) return;
      biz.catalog.splice(idx, 1);
      this.editingSlotIdx = null;
      VL_UI.showToast('Слот товара удалён из каталога!');
      VL_UI.renderModals();
    };
    const origSubModals = VL_BIZ.renderDvbSubModals.bind(VL_BIZ);
    VL_BIZ.renderDvbSubModals = function(m) {
      let html = origSubModals(m);
      if (this.editingSlotIdx !== null) {
        html = html.replace(
          `onclick="VL_BIZ.saveCatalogSlot(${this.editingSlotIdx})">Сохранить</button>`,
          `onclick="VL_BIZ.saveCatalogSlot(${this.editingSlotIdx})">Сохранить</button><button class="btn-red" onclick="VL_BIZ.deleteCatalogSlot(${this.editingSlotIdx})">Удалить слот</button>`
        );
      }
      return html;
    };
    const origRenderPc = VL_BIZ.renderDirectorPc.bind(VL_BIZ);
    VL_BIZ.renderDirectorPc = function() {
      const wp = encodeURIComponent(`<svg xmlns="http://w3.org" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0C4A6E"/><stop offset="55%" stop-color="#0284C7"/><stop offset="100%" stop-color="#0F172A"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="640" cy="95" r="42" fill="#FDE047" opacity="0.28"/><path d="M0 320 Q200 300 400 320 T800 315 L800 450 L0 450 Z" fill="#0369A1"/><path d="M230 330 L275 110 L320 330 M480 330 L525 110 L570 330" stroke="#F8FAFC" stroke-width="8" fill="none"/><line x1="80" y1="265" x2="720" y2="265" stroke="#E2E8F0" stroke-width="6"/><path d="M275 120 L110 265 M275 140 L150 265 M275 120 L400 265 M525 120 L400 265 M525 120 L690 265 M525 140 L650 265" stroke="#BAE6FD" stroke-width="1.8"/></svg>`);
      return origRenderPc().replace(
        'position:fixed;inset:0;background:linear-gradient(135deg,#0284C7,#1E3A8A,#0F172A);',
        `pointer-events:auto;position:fixed;inset:0;background:#0F172A url('data:image/svg+xml,${wp}') center/cover no-repeat;`
      );
    };
  }
})();
