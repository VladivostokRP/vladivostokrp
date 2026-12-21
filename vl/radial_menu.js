/* ============================================================
   RADIAL MENU — стиль Amazing RP (8 секторов)
   Клавиша Й (KeyY) — открыть/закрыть
   Стрелки / WASD — навигация
   Enter — подтвердить, Esc — закрыть
   ============================================================ */
(function () {
  'use strict';

  const RO = 150; // радиус секторов
  const RI = 75;  // внутренний радиус
  const SEC_W = 110; // ширина сектора
  const SEC_H = 68;  // высота сектора

  /* ---------- Иконки (SVG-строки, монохром) ---------- */
  const ICO = {
    phone: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',
    org:   '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg>',
    anim:  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></svg>',
    car:   '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/></svg>',
    interact:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="9" cy="7" r="3"/><path d="M3 21v-2a6 6 0 0 1 6-6h0a6 6 0 0 1 6 6v2"/><circle cx="17" cy="9" r="2.5"/><path d="M21 21v-1.5a4 4 0 0 0-3-3.87"/></svg>',
    follow:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M4 12h14M13 6l6 6-6 6"/></svg>',
    cuff:  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="7" cy="12" r="3"/><circle cx="17" cy="12" r="3"/><path d="M10 12h4"/></svg>',
    warn:  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17h.01"/></svg>',
    wanted:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>',
    outfit:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M8 3l4 2 4-2 4 4-3 3-1-1v11H8V10L7 11l-3-3z"/></svg>',
    rank:  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M6 9l6 6 6-6"/><path d="M6 15l6 6 6-6"/></svg>',
    hire:  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="10" cy="8" r="3.5"/><path d="M4 20a6 6 0 0 1 12 0"/><path d="M18 8v6M15 11h6"/></svg>',
    empty: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2"><circle cx="12" cy="12" r="9"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  /* ---------- Состояние меню ---------- */
  const RADIAL = {
    isOpen: false,
    mode: 'main',          // 'main' | 'select_npc' | 'actions'
    selectedIndex: 0,
    selectedNpc: null,
    items: [],
    mainItems: [],
    actionItems: [],

    /* ---------- Формирование главного меню ---------- */
    buildMainItems: function () {
      const g = VL_STATE.govOrg;
      const inOrg = g && g.inOrg && g.rank > 0;
      const pl = g ? g.members.find(m => m.isPlayer) : null;

      this.mainItems = [
        { label: 'Телефон',   icon: ICO.phone,    action: () => { if (window.VL_PHONE) VL_PHONE.open(); } },
        { label: inOrg ? 'Меню орг' : 'Организация', icon: ICO.org,
          action: () => {
            if (!inOrg) { VL_UI.showToast('Вы не состоите в организации!'); return; }
            VL_STATE.ui.activeModal = 'gov_org_menu';
            VL_UI.renderModals();
          },
          disabled: !inOrg },
        { label: 'Анимации',  icon: ICO.anim,     action: () => VL_UI.toggleModal('anims') },
        { label: 'Гараж',     icon: ICO.car,      action: () => VL_UI.toggleModal('lts_garage') },
        { label: 'Взаимодействия', icon: ICO.interact,
          action: () => RADIAL.openSelectNpc() },
        { label: 'Пусто',     icon: ICO.empty,    action: null, disabled: true },
        { label: 'Пусто',     icon: ICO.empty,    action: null, disabled: true },
        { label: 'Пусто',     icon: ICO.empty,    action: null, disabled: true }
      ];
    },

    /* ---------- Формирование меню действий над НПС ---------- */
    buildActionItems: function (npc) {
      const g = VL_STATE.govOrg;
      const pl = g ? g.members.find(m => m.isPlayer) : null;
      const myRank = pl ? pl.rank : 0;
      const isEmp = npc && npc.rank > 0; // сотрудник фракции
      const isCivil = npc && (npc.rank === 0 || !isEmp);

      // Права по рангу (берём из VL_GOV_ORG.ranks)
      const hasCuff    = myRank >= 2;
      const hasWarn    = myRank >= 6;
      const hasWanted  = myRank >= 9;
      const hasOutfit  = myRank >= 7;
      const hasRank    = myRank >= 7;
      const hasHire    = myRank >= 7;

      this.actionItems = [
        { label: 'Вести за собой', icon: ICO.follow,
          action: () => RADIAL.doFollow(npc),
          disabled: false },
        { label: 'Наручники', icon: ICO.cuff,
          action: () => RADIAL.doCuff(npc),
          disabled: !hasCuff },
        { label: isEmp ? 'Выговор' : 'Выговор', icon: ICO.warn,
          action: () => RADIAL.doWarn(npc),
          disabled: !hasWarn },
        { label: 'Розыск', icon: ICO.wanted,
          action: () => RADIAL.doWanted(npc),
          disabled: !hasWanted },
        { label: 'Сменить форму', icon: ICO.outfit,
          action: () => RADIAL.doOutfit(npc),
          disabled: !hasOutfit || !isEmp },
        { label: 'Повысить/Понизить', icon: ICO.rank,
          action: () => RADIAL.doRank(npc),
          disabled: !hasRank || !isEmp },
        { label: isEmp ? 'Уволить из орг.' : 'Принять в орг.', icon: ICO.hire,
          action: () => RADIAL.doHireFire(npc),
          disabled: !hasHire },
        { label: 'Отмена', icon: ICO.close,
          action: () => RADIAL.open('main') }
      ];
    },

    /* ---------- Открытие / закрытие ---------- */
    open: function (mode) {
      this.mode = mode || 'main';
      this.isOpen = true;
      this.selectedIndex = 0;
      this.selectedNpc = null;

      if (this.mode === 'main') {
        this.buildMainItems();
        this.items = this.mainItems;
      } else if (this.mode === 'actions' && this.selectedNpc) {
        this.buildActionItems(this.selectedNpc);
        this.items = this.actionItems;
      }

      VL_STATE.ui.activeModal = 'radial_menu';
      VL_UI.renderModals();
    },

    close: function () {
      this.isOpen = false;
      this.mode = 'main';
      this.selectedNpc = null;
      VL_STATE.ui.activeModal = null;
      VL_UI.renderModals();
    },

    openSelectNpc: function () {
      this.mode = 'select_npc';
      this.isOpen = true;
      this.selectedIndex = 0;
      VL_STATE.ui.activeModal = 'radial_select_npc';
      VL_UI.renderModals();
    },

    /* ---------- Навигация ---------- */
    selectNext: function () {
      this.selectedIndex = (this.selectedIndex + 1) % this.items.length;
      VL_UI.renderModals();
    },
    selectPrev: function () {
      this.selectedIndex = (this.selectedIndex - 1 + this.items.length) % this.items.length;
      VL_UI.renderModals();
    },
    activate: function () {
      const item = this.items[this.selectedIndex];
      if (!item) return;
      if (item.disabled) {
        VL_UI.showToast('Недоступно');
        return;
      }
      if (item.action) item.action();
    },

    /* ---------- Действия над НПС ---------- */
    doFollow: function (npc) {
      if (window.VL_GOV_TOTAL) {
        VL_GOV_TOTAL.selectedRadialTargetUid = npc.uid;
        VL_GOV_TOTAL.radialAction('follow');
      } else {
        npc.following = !npc.following;
        if (npc.following && !npc.cuffed) npc.cuffed = true;
        VL_UI.showToast(npc.following ? `Вы ведёте ${npc.name}` : `Вы отпустили ${npc.name}`);
      }
      this.close();
    },

    doCuff: function (npc) {
      if (window.VL_GOV_TOTAL) {
        VL_GOV_TOTAL.selectedRadialTargetUid = npc.uid;
        VL_GOV_TOTAL.radialAction('cuff');
      } else {
        npc.cuffed = !npc.cuffed;
        if (!npc.cuffed) npc.following = false;
        VL_UI.showToast(npc.cuffed ? `Наручники надеты на ${npc.name}` : `Наручники сняты с ${npc.name}`);
      }
      this.close();
    },

    doWarn: function (npc) {
      if (!npc || npc.rank <= 0) { VL_UI.showToast('Можно выдать выговор только сотруднику!'); return; }
      const add = confirm(`Выдать выговор ${npc.name}? (ОК — выдать, Отмена — снять)`);
      if (window.VL_GOV_FIX) VL_GOV_FIX.giveOrRemoveWarn(npc.uid, add ? 1 : -1);
      this.close();
    },

    doWanted: function (npc) {
      const stars = prompt(`Уровень розыска для ${npc.name} (0–5):`, String(npc.wanted || 2));
      if (stars === null) return;
      const n = Math.max(0, Math.min(5, Number(stars) || 0));
      const reason = n > 0 ? (prompt('Причина розыска:', 'Нарушение общественного порядка') || '') : '';
      npc.wanted = n;
      npc.wantedReason = reason;
      if (window.VL_CRMP_CHAT) {
        VL_CRMP_CHAT.addMessage('dept',
          `<span style="color:#38BDF8;font-weight:800">[D] Правительство: ${npc.name} — розыск ${n}★ ${reason ? '(' + reason + ')' : ''}.</span>`);
      }
      VL_UI.showToast(`${npc.name}: розыск ${n}★`);
      this.close();
    },

    doOutfit: function (npc) {
      if (!npc || npc.rank <= 0) { VL_UI.showToast('Только для сотрудников!'); return; }
      const out = prompt(`Номер формы для ${npc.name} (1–9):`, String(npc.outfit || 1));
      if (out && window.VL_GOV_TOTAL) VL_GOV_TOTAL.setMemberOutfit(npc.uid, out);
      this.close();
    },

    doRank: function (npc) {
      if (!npc || npc.rank <= 0) { VL_UI.showToast('Только для сотрудников!'); return; }
      const choice = prompt(`${npc.name}: 1 — повысить, 2 — понизить`, '1');
      if (choice === '1' && window.VL_GOV_FIX) VL_GOV_FIX.changeMemberRank(npc.uid, 1);
      else if (choice === '2' && window.VL_GOV_FIX) VL_GOV_FIX.changeMemberRank(npc.uid, -1);
      this.close();
    },

    doHireFire: function (npc) {
      if (!npc) return;
      if (npc.rank > 0) {
        if (window.VL_GOV_FIX) VL_GOV_FIX.fireMemberInstant(npc.uid, 'уволен через меню');
      } else {
        if (window.VL_GOV_FIX) VL_GOV_FIX.hireCitizenInstant(npc.uid);
      }
      this.close();
    },

    /* ---------- Получение НПС на локации ---------- */
    getNearbyNpcs: function () {
      const loc = VL_STATE.location || '';
      const room = (window.VL_GOV_INTERIORS && VL_GOV_INTERIORS.activeRoom) || null;
      const list = [];

      // Из VL_STATE.govOrg.members
      if (VL_STATE.govOrg && Array.isArray(VL_STATE.govOrg.members)) {
        VL_STATE.govOrg.members.forEach(m => {
          if (m.isPlayer) return;
          if (m.loc !== loc) return;
          if (room && (m.room || null) !== room) return;
          list.push({ uid: m.uid, name: m.name, rank: m.rank, outfit: m.outfit,
                      wanted: m.wanted || 0, cuffed: m.cuffed || false,
                      following: m.following || false, isEmployee: true });
        });
      }
      // Из VL_STATE.liveCitizens
      if (Array.isArray(VL_STATE.liveCitizens)) {
        VL_STATE.liveCitizens.forEach(c => {
          if (c.loc !== loc) return;
          if (room && (c.room || null) !== room) return;
          if (list.some(x => x.uid === c.uid)) return;
          list.push({ uid: c.uid, name: c.name, rank: 0, outfit: 0,
                      wanted: c.wanted || 0, cuffed: c.cuffed || false,
                      following: c.following || false, isEmployee: false });
        });
      }
      return list;
    },

    /* ---------- Рендер ---------- */
    render: function () {
      if (!this.isOpen) return '';

      if (this.mode === 'select_npc') {
        return this.renderNpcPicker();
      }

      const cx = 210, cy = 210;
      const R = 140;
      const N = this.items.length;

      let html = `<div class="radial-wrap" onclick="VL_RADIAL.close()">`;
      html += `<div class="radial-ring" style="width:420px;height:420px" onclick="event.stopPropagation()">`;

      // Центральный круг
      const cur = this.items[this.selectedIndex];
      html += `<div class="rad-center" style="top:160px;left:160px;width:100px;height:100px;display:flex;flex-direction:column;align-items:center;justify-content:center">`;
      if (cur) {
        html += `<div style="font-size:11px;font-weight:800;text-align:center;color:#FACC15">${cur.label}</div>`;
        if (cur.disabled) html += `<div style="font-size:9px;color:#94A3B8;margin-top:4px">недоступно</div>`;
      } else {
        html += `<div style="font-size:11px;color:#94A3B8">Выберите</div>`;
      }
      html += `</div>`;

      // 8 секторов
      this.items.forEach((item, idx) => {
        const angle = (idx * 45 - 90) * Math.PI / 180;
        const x = cx + Math.cos(angle) * R - SEC_W / 2;
        const y = cy + Math.sin(angle) * R - SEC_H / 2;
        const sel = idx === this.selectedIndex;
        const dis = item.disabled;

        const bg = dis ? '#1E293B' : (sel ? '#EAB308' : '#0F172A');
        const border = dis ? '#475569' : (sel ? '#F59E0B' : '#334155');
        const color = dis ? '#64748B' : (sel ? '#0F172A' : '#F8FAFC');

        html += `<button class="rad-sec" style="top:${y}px;left:${x}px;width:${SEC_W}px;height:${SEC_H}px;background:${bg};border-color:${border};color:${color};${sel ? 'transform:scale(1.08);box-shadow:0 0 18px rgba(234,179,8,0.6);' : ''}" onclick="VL_RADIAL.selectedIndex=${idx};VL_RADIAL.activate()">`;
        html += `<div style="font-size:20px">${item.icon}</div>`;
        html += `<div style="font-size:10px;font-weight:700">${item.label}</div>`;
        html += `</button>`;
      });

      html += `</div></div>`;
      return html;
    },

    renderNpcPicker: function () {
      const npcs = this.getNearbyNpcs();
      let html = `<div class="radial-wrap" onclick="VL_RADIAL.close()">`;
      html += `<div class="win-box" style="width:420px;max-height:520px" onclick="event.stopPropagation()">`;
      html += `<div class="win-head"><span>Выберите цель для взаимодействия</span><button class="win-x" onclick="VL_RADIAL.open('main')">${VL_ICONS.closeX}</button></div>`;
      html += `<div class="ph-list" style="max-height:420px">`;

      if (npcs.length === 0) {
        html += `<div class="ph-empty">Никого нет рядом на этой локации</div>`;
      } else {
        npcs.forEach(n => {
          const badge = n.rank > 0
            ? `<span style="color:#4ADE80;font-weight:800">${n.rank} ранг</span>`
            : `<span style="color:#94A3B8">Гражданин</span>`;
          const status = n.cuffed ? ' • <span style="color:#EF4444">наручники</span>' : '';
          const wanted = n.wanted > 0 ? ` • <span style="color:#FACC15">розыск ${n.wanted}★</span>` : '';

          html += `<div class="ph-card" style="background:#1E293B;cursor:pointer" onclick="VL_RADIAL.selectedNpc=VL_RADIAL.getNearbyNpcs().find(x=>x.uid==='${n.uid}');VL_RADIAL.open('actions')">`;
          html += `<div style="flex:1"><b>${n.name}</b> ${badge}${status}${wanted}</div>`;
          html += `<button class="btn-green" style="padding:4px 10px;font-size:11px">Выбрать</button>`;
          html += `</div>`;
        });
      }
      html += `</div></div></div>`;
      return html;
    }
  };

  window.VL_RADIAL = RADIAL;

  /* ---------- Горячие клавиши ---------- */
  window.addEventListener('keydown', function (e) {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

    // Й — открыть/закрыть
    if (e.code === 'KeyY') {
      e.preventDefault();
      if (RADIAL.isOpen) {
        RADIAL.close();
      } else {
        RADIAL.open('main');
      }
      return;
    }

    if (!RADIAL.isOpen) return;

    if (e.code === 'KeyW' || e.code === 'ArrowUp')    { e.preventDefault(); RADIAL.selectPrev(); }
    else if (e.code === 'KeyS' || e.code === 'ArrowDown')  { e.preventDefault(); RADIAL.selectNext(); }
    else if (e.code === 'KeyA' || e.code === 'ArrowLeft')  { e.preventDefault(); RADIAL.selectPrev(); }
    else if (e.code === 'KeyD' || e.code === 'ArrowRight') { e.preventDefault(); RADIAL.selectNext(); }
    else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); RADIAL.activate(); }
    else if (e.code === 'Escape') { e.preventDefault(); RADIAL.close(); }
  });

  /* ---------- Интеграция в рендер модалок ---------- */
  const origRenderModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function () {
    const m = VL_STATE.ui.activeModal;
    if (m === 'radial_menu') {
      document.getElementById('vl-modal-layer').innerHTML = RADIAL.render();
      return;
    }
    if (m === 'radial_select_npc') {
      document.getElementById('vl-modal-layer').innerHTML = RADIAL.render();
      return;
    }
    origRenderModals();
  };

  /* ---------- Инициализация ---------- */
  setTimeout(() => {
    if (window.VL_STATE && VL_STATE.govOrg) RADIAL.buildMainItems();
  }, 300);

})();
