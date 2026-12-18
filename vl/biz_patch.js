(function() {
  // 1. Гарантированное визуальное сидение на диванах и в кресле директора
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    if (VL_STATE.isSitting) {
      VL_STATE.player.activeAnim = 'sit_chair';
      VL_STATE.player.walkFrame = 0;
    }
    return origDrawPerson(ctx, x, y, scale);
  };

  const origGetInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    const res = origGetInteract(w);
    if (res && res.label && (res.label.indexOf('диван') !== -1 || res.label.indexOf('кресло директора') !== -1)) {
      const oldAct = res.action;
      res.action = function() {
        oldAct();
        if (VL_STATE.isSitting) {
          VL_STATE.player.activeAnim = 'sit_chair';
          if (VL_STATE.location === 'dvbank_interior') { VL_STATE.player.x = 165; VL_STATE.player.facing = 1; }
          else if (VL_STATE.location === 'plaza_hall') { VL_STATE.player.x = 186; VL_STATE.player.facing = 1; }
          else if (VL_STATE.location.indexOf('plaza_director_') === 0) { VL_STATE.player.x = w * 0.54 + 58; VL_STATE.player.facing = -1; }
        } else {
          VL_STATE.player.activeAnim = null;
        }
      };
    }
    return res;
  };

  // 2. Живая финка каждые 6 игровых минут (~12 реальных секунд)
  let npcBuyMins = 0;
  const origAdvance = VL_WORLD.advanceGameMinutes.bind(VL_WORLD);
  VL_WORLD.advanceGameMinutes = function(mins) {
    origAdvance(mins);
    npcBuyMins += mins;
    if (npcBuyMins < 6) return;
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
  // 3. Кнопка "Удалить слот" + полностью пересобранный Рабочий Компьютер с обоями и кликабельными иконками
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
        html = html.replace('Сохранить</button>', `Сохранить</button> <button class="btn-red" onclick="VL_BIZ.deleteCatalogSlot(${this.editingSlotIdx})">Удалить слот</button>`);
      }
      return html;
    };

    VL_BIZ.renderDirectorPc = function() {
      const biz = this.getActiveBiz();
      if (!biz) return '';
      const wp = encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0C4A6E"/><stop offset="55%" stop-color="#0284C7"/><stop offset="100%" stop-color="#0F172A"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="640" cy="95" r="42" fill="#FDE047" opacity="0.3"/><path d="M0 320 Q200 300 400 320 T800 315 L800 450 L0 450 Z" fill="#0369A1"/><path d="M230 330 L275 110 L320 330 M480 330 L525 110 L570 330" stroke="#F8FAFC" stroke-width="8" fill="none"/><line x1="80" y1="265" x2="720" y2="265" stroke="#E2E8F0" stroke-width="6"/><path d="M275 120 L110 265 M275 140 L150 265 M275 120 L400 265 M525 120 L400 265 M525 120 L690 265 M525 140 L650 265" stroke="#BAE6FD" stroke-width="2"/></svg>');
      const ico = (d, col) => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
      const apps = [
        { id: 'stats', name: 'Фин. статистика', svg: ico('<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>', '#4ADE80'), fn: "VL_BIZ.pcApp='stats';VL_UI.renderModals()" },
        { id: 'balance', name: 'Баланс бизнеса', svg: ico('<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>', '#38BDF8'), fn: "VL_BIZ.pcApp='balance';VL_UI.renderModals()" },
        { id: 'assembly', name: 'Общий сбор', svg: ico('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>', '#FACC15'), fn: "VL_BIZ.pcApp='assembly';VL_UI.renderModals()" },
        { id: 'end_asm', name: 'Закончить сбор', svg: ico('<polyline points="20 6 9 17 4 12"/>', '#A3E635'), fn: "VL_BIZ.endAssembly()" },
        { id: 'toggle', name: biz.isOpen ? 'Закрыть БИЗНЕС' : 'Открыть БИЗНЕС', svg: ico('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', biz.isOpen ? '#F87171' : '#4ADE80'), fn: "VL_BIZ.toggleBizOpenState()" }
      ];
      return `
        <div style="pointer-events:auto;position:fixed;inset:0;background:#0F172A url('data:image/svg+xml,${wp}') center/cover no-repeat;z-index:9500;display:flex;flex-direction:column;justify-content:space-between;font-family:sans-serif">
          <div style="display:flex;flex:1;padding:18px;gap:18px;overflow:hidden">
            <div style="width:136px;display:flex;flex-direction:column;gap:10px">
              ${apps.map(a => `<button onclick="${a.fn}" style="pointer-events:auto;background:${this.pcApp === a.id ? 'rgba(2,132,199,0.85)' : 'rgba(15,23,42,0.75)'};border:1px solid #38BDF8;border-radius:10px;padding:8px 6px;color:#FFF;display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;text-align:center">${a.svg}<span style="font-size:11px;font-weight:700">${a.name}</span></button>`).join('')}
            </div>
            <div style="flex:1;background:rgba(15,23,42,0.88);border:1px solid rgba(56,189,248,0.45);border-radius:14px;padding:16px;color:#F8FAFC;display:flex;flex-direction:column">
              <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:12px">
                <b>РАБОЧИЙ КОМПЬЮТЕР ДИРЕКТОРА — «${biz.name}» (Офис ${biz.officeId})</b>
                <button class="btn-red" style="pointer-events:auto;padding:4px 12px" onclick="clearInterval(VL_BIZ.pcClockTimer);VL_UI.toggleModal('director_pc')">Выйти из ПК</button>
              </div>
              ${this.pcApp === 'stats' ? `<div style="font-size:13px"><b>Финансовая статистика (Финка по дням):</b><div class="ph-list" style="margin-top:8px;max-height:320px">${biz.dailyStats.length === 0 ? '<div style="color:#94A3B8">Записей пока нет. Держите магазин открытым и с товарами в каталоге!</div>' : biz.dailyStats.map(s => `<div class="ph-card" style="background:#1E293B"><span>${s.date}</span><b style="color:#4ADE80">+${s.profit.toLocaleString('ru-RU')} ₽</b><span>Покупателей: ${s.buyers}</span></div>`).join('')}</div></div>`
              : this.pcApp === 'balance' ? `<div style="padding:14px;background:#1E293B;border-radius:10px"><div style="font-size:13px;color:#94A3B8">Текущий расчётный счёт бизнеса:</div><div style="font-size:28px;font-weight:900;color:#4ADE80;margin:8px 0">${biz.balance.toLocaleString('ru-RU')} ₽</div><div style="font-size:12px">Статус помещения: <b>${biz.isOpen ? 'ОТКРЫТО (НПС покупают товары)' : 'ЗАКРЫТО'}</b></div></div>`
              : `<div style="display:flex;flex-direction:column;gap:10px;font-size:13px;max-width:420px"><b>Назначение общего сбора сотрудников:</b><label>Место сбора:<select id="dpc-asm-place" style="width:100%;padding:6px;margin-top:4px"><option value="cabinet">Кабинет директора (Офис ${biz.officeId})</option><option value="briefing">Брифинг-зал (301 / 302)</option></select></label><label>Время сбора:<input id="dpc-asm-time" type="time" value="${VL_WORLD.formatTime()}" style="width:100%;padding:6px;margin-top:4px"></label><button class="btn-green" style="padding:9px" onclick="VL_BIZ.startAssembly()">Объявить общий сбор</button></div>`}
            </div>
          </div>
          <div style="height:44px;background:rgba(241,245,249,0.92);border-top:1px solid #CBD5E1;display:flex;align-items:center;justify-content:space-between;padding:0 16px;color:#0F172A">
            <div style="width:120px;font-size:11px;font-weight:900;color:#0284C7">PLAZMA OS</div>
            <div style="display:flex;gap:10px;align-items:center"><span style="background:#2563EB;color:#FFF;padding:4px 10px;border-radius:6px;font-size:11px;font-weight:700">Пуск</span><span style="background:#E2E8F0;padding:4px 10px;border-radius:6px;font-size:11px;font-weight:600">Проводник</span><span style="background:#DBEAFE;border-bottom:2px solid #2563EB;padding:4px 10px;border-radius:6px;font-size:11px;font-weight:700">Управление бизнесом</span></div>
            <div style="display:flex;align-items:center;gap:10px;font-size:11px;font-weight:700"><span>РУС</span><span>98%</span><div style="text-align:right;line-height:1.15"><div id="dpc-live-time">${VL_WORLD.formatTime()}</div><div id="dpc-live-date">${VL_WORLD.formatDate()}</div></div></div>
          </div>
        </div>`;
    };
  }
})();
