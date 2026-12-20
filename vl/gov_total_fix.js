(function() {
  'use strict';

  window.VL_GOV_TOTAL = {
    selectedRadialTargetUid: null,

    // 1. Получение всех людей на текущей сцене (с учётом того, в общем холле мы или в конкретном кабинете)
    getVisiblePeopleHere: function() {
      if (!window.VL_GOV_FIX) return [];
      VL_GOV_FIX.ensureCleanState();
      const loc = (VL_STATE && VL_STATE.location) || '';
      const room = (window.VL_GOV_INTERIORS && VL_GOV_INTERIORS.activeRoom) || null;
      return VL_GOV_FIX.getAllWorldPeople().filter(p => {
        if (p.loc !== loc) return false;
        const pRoom = p.room || null;
        return pRoom === room;
      });
    },

    // 2. Пополнение блока «Действия с сотрудником» в МЕНЮ ОРГ в реальном времени
    injectOrgMemberActions: function() {
      const box = document.querySelector('#vl-modal-layer div[style*="Действия с сотрудником"]') ||
                  Array.from(document.querySelectorAll('#vl-modal-layer div')).find(d => d.textContent.trim().startsWith('Действия с сотрудником:'));
      if (!box) return;

      const titleText = box.textContent.trim();
      const empName = titleText.replace('Действия с сотрудником:', '').trim();
      const org = VL_STATE.govOrg;
      const emp = (org.members || []).find(m => m.name === empName);
      if (!emp) return;

      if (emp.isPlayer) {
        box.innerHTML = `<div style="font-weight:800;color:#93C5FD;margin-bottom:6px">Действия с сотрудником: ${emp.name} (Вы)</div>
          <div style="font-size:11px;color:#CBD5E1">Используйте Меню Лидера слева для настройки рангов, подразделений и автопарка.</div>`;
        return;
      }

      const depts = ['Отсутствует'].concat(org.departments || []);
      box.innerHTML = `
        <div style="font-weight:800;color:#38BDF8;margin-bottom:8px">Действия с сотрудником: ${emp.name} (Ранг ${emp.rank} • Выговоры: ${emp.warns || 0}/3)</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">
          <button class="btn-green" style="padding:5px 9px;font-size:11px" onclick="VL_GOV_FIX.changeMemberRank('${emp.uid}', 1)">Повысить (+1)</button>
          <button class="btn-blue" style="padding:5px 9px;font-size:11px" onclick="VL_GOV_FIX.changeMemberRank('${emp.uid}', -1)">Понизить (-1)</button>
          <button class="btn-red" style="padding:5px 9px;font-size:11px" onclick="VL_GOV_FIX.giveOrRemoveWarn('${emp.uid}', 1)">Выговор (+1)</button>
          <button class="btn-gray" style="padding:5px 9px;font-size:11px" onclick="VL_GOV_FIX.giveOrRemoveWarn('${emp.uid}', -1)">Снять выговор</button>
          <button class="btn-red" style="padding:5px 9px;font-size:11px" onclick="VL_GOV_FIX.fireMemberInstant('${emp.uid}', 'уволен руководителем')">Уволить</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
          <button class="btn-blue" style="padding:4px 8px;font-size:11px" onclick="const t=prompt('Введите особый ТЭГ (оставьте пустым чтобы убрать):', '${emp.tag || ''}');if(t!==null){VL_GOV_TOTAL.setMemberTag('${emp.uid}', t);}">Выдать [ТЭГ]</button>
          <select style="padding:4px 6px;border-radius:6px;font-size:11px;background:#0F172A;color:#FFF;border:1px solid #475569" onchange="VL_GOV_TOTAL.setMemberDept('${emp.uid}', this.value)">
            ${depts.map(d => `<option value="${d}" ${(emp.dept || 'Отсутствует') === d ? 'selected' : ''}>Отдел: ${d}</option>`).join('')}
          </select>
          <select style="padding:4px 6px;border-radius:6px;font-size:11px;background:#0F172A;color:#FFF;border:1px solid #475569" onchange="VL_GOV_TOTAL.setMemberOutfit('${emp.uid}', this.value)">
            ${[1,2,3,4,5,6,7,8,9].map(n => `<option value="${n}" ${Number(emp.outfit) === n ? 'selected' : ''}>Форма №${n}</option>`).join('')}
          </select>
        </div>`;
    },
    setMemberTag: function(uid, rawTag) {
      const m = (VL_STATE.govOrg.members || []).find(x => x.uid === uid);
      if (!m) return;
      m.tag = String(rawTag || '').trim();
      if (window.VL_CRMP_CHAT) {
        VL_CRMP_CHAT.addRadioRedSystem(`Руководитель ${m.tag ? 'установил ТЭГ [' + m.tag + ']' : 'снял ТЭГ'} сотруднику ${m.name}.`);
      }
      VL_UI.renderModals();
    },

    setMemberDept: function(uid, dept) {
      const m = (VL_STATE.govOrg.members || []).find(x => x.uid === uid);
      if (!m) return;
      m.dept = dept;
      if (window.VL_CRMP_CHAT) {
        VL_CRMP_CHAT.addRadioRedSystem(`Руководитель перевёл сотрудника ${m.name} в подразделение «${dept}».`);
      }
      VL_UI.renderModals();
    },

    setMemberOutfit: function(uid, outNum) {
      const m = (VL_STATE.govOrg.members || []).find(x => x.uid === uid);
      if (!m) return;
      m.outfit = Number(outNum);
      m.onDuty = true;
      VL_UI.showToast(`Форма сотрудника ${m.name} изменена на Комплект №${outNum}`);
      VL_UI.renderModals();
    },

    // 3. Полноценное второе круговое меню [Q] -> «Организация» с 6 секторами вокруг цели
    renderOrgRadialMenu: function() {
      const people = this.getVisiblePeopleHere();
      if (!people.some(p => p.uid === this.selectedRadialTargetUid)) {
        this.selectedRadialTargetUid = people[0] ? people[0].uid : null;
      }
      const target = people.find(p => p.uid === this.selectedRadialTargetUid) || null;
      const isEmp = target && target.rank > 0;

      return `
        <div class="radial-wrap" onclick="VL_UI.toggleModal('gov_org_radial')">
          <div class="radial-ring" style="width:410px;height:410px;border-color:#FACC15" onclick="event.stopPropagation()">
            <div style="position:absolute;top:155px;left:115px;width:180px;height:100px;background:#0F172A;border:2px solid #38BDF8;border-radius:16px;padding:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;z-index:5">
              <span style="font-size:9.5px;color:#38BDF8;font-weight:800">ЦЕЛЬ НА ЛОКАЦИИ:</span>
              <select style="width:100%;padding:5px;border-radius:6px;font-size:11px;font-weight:700" onchange="VL_GOV_TOTAL.selectedRadialTargetUid=this.value;VL_UI.renderModals()">
                ${people.length === 0 ? '<option value="">Никого нет рядом</option>' : people.map(p => `<option value="${p.uid}" ${target && target.uid === p.uid ? 'selected' : ''}>${p.name} ${p.rank > 0 ? '(' + p.rank + ' р.)' : ''}</option>`).join('')}
              </select>
              <button class="btn-gray" style="padding:2px 8px;font-size:10px" onclick="VL_UI.toggleModal('gov_org_radial')">Закрыть [Q]</button>
            </div>

            <button class="rad-sec" style="top:18px;left:152px;width:106px;border-color:#38BDF8" ${!target ? 'disabled' : ''} onclick="VL_GOV_TOTAL.radialAction('cuff')">
              <span>${target && target.cuffed ? 'Снять наручники' : 'Надеть наручники'}</span>
            </button>
            <button class="rad-sec" style="top:78px;right:18px;width:106px;border-color:#4ADE80" ${!target ? 'disabled' : ''} onclick="VL_GOV_TOTAL.radialAction('follow')">
              <span>${target && target.following ? 'Отпустить' : 'Вести за собой'}</span>
            </button>
            <button class="rad-sec" style="bottom:78px;right:18px;width:106px;border-color:#EF4444" ${!target ? 'disabled' : ''} onclick="VL_GOV_TOTAL.radialAction('wanted')">
              <span>Розыск (★)</span>
            </button>
            <button class="rad-sec" style="bottom:18px;left:152px;width:106px;border-color:#FACC15" ${!target ? 'disabled' : ''} onclick="VL_GOV_TOTAL.radialAction('hire_fire')">
              <span>${isEmp ? 'Уволить из орг.' : 'Принять в орг.'}</span>
            </button>
            <button class="rad-sec" style="bottom:78px;left:18px;width:106px;border-color:#F472B6" ${!isEmp ? 'disabled' : ''} onclick="VL_GOV_TOTAL.radialAction('warn')">
              <span>Выговор / Снять</span>
            </button>
            <button class="rad-sec" style="top:78px;left:18px;width:106px;border-color:#A855F7" ${!isEmp ? 'disabled' : ''} onclick="VL_GOV_TOTAL.radialAction('rank_outfit')">
              <span>Ранг / Форма</span>
            </button>
          </div>
        </div>`;
    },
    radialAction: function(type) {
      const target = this.getVisiblePeopleHere().find(p => p.uid === this.selectedRadialTargetUid);
      if (!target) return;

      if (type === 'cuff') {
        target.cuffed = !target.cuffed;
        if (!target.cuffed) target.following = false;
        if (window.VL_CRMP_CHAT) {
          VL_CRMP_CHAT.addMessage('me', `<span style="color:#F472B6">* ${VL_CRMP_CHAT.getPlayerFullName()} ${target.cuffed ? 'надёжно защёлкнул наручники на запястьях' : 'снял наручники с'} ${target.name}</span>`);
        }
        VL_UI.renderModals();
      } else if (type === 'follow') {
        if (!target.cuffed) target.cuffed = true;
        target.following = !target.following;
        VL_UI.showToast(target.following ? `Вы ведёте ${target.name} за собой.` : `Вы отпустили ${target.name}.`);
        VL_UI.renderModals();
      } else if (type === 'wanted') {
        const stars = prompt(`Укажите уровень розыска для ${target.name} (от 0 до 5):`, String(target.wanted || 2));
        if (stars === null) return;
        const n = Math.max(0, Math.min(5, Number(stars) || 0));
        const reason = n > 0 ? (prompt('Причина розыска:', 'Нарушение общественного порядка') || 'По требованию Правительства') : '';
        target.wanted = n;
        target.wantedReason = reason;
        if (window.VL_CRMP_CHAT) {
          VL_CRMP_CHAT.addMessage('dept', `<span style="color:#38BDF8;font-weight:800">[D] Правительство: ${target.name} объявлен в розыск (${n}★) — ${reason || 'снят'}.</span>`);
        }
        VL_UI.renderModals();
      } else if (type === 'hire_fire') {
        if (target.rank > 0) VL_GOV_FIX.fireMemberInstant(target.uid, 'уволен на месте');
        else VL_GOV_FIX.hireCitizenInstant(target.uid);
      } else if (type === 'warn') {
        const add = confirm(`Нажмите ОК — выдать выговор ${target.name} (${target.warns || 0}/3)\nНажмите Отмена — снять выговор`);
        VL_GOV_FIX.giveOrRemoveWarn(target.uid, add ? 1 : -1);
      } else if (type === 'rank_outfit') {
        const choice = prompt(`Управление ${target.name}:\n1 — Повысить ранг\n2 — Понизить ранг\n3 — Сменить форму (1-9)`, '1');
        if (choice === '1') VL_GOV_FIX.changeMemberRank(target.uid, 1);
        else if (choice === '2') VL_GOV_FIX.changeMemberRank(target.uid, -1);
        else if (choice === '3') {
          const out = prompt('Введите номер комплекта формы (1–9):', String(target.outfit || 1));
          if (out) this.setMemberOutfit(target.uid, out);
        }
      }
    },
    // 4. Меню служебного авто по [L] («Д») с возможностью выехать на трассу в любую точку карты
    openServiceCarMenu: function() {
      const sc = window.VL_GOV_ORG && VL_GOV_ORG.serviceCar;
      if (!sc) return false;
      const loc = (VL_STATE && VL_STATE.location) || '';
      const near = sc.isDriving || (sc.worldLoc === loc && Math.abs(VL_STATE.player.x - sc.worldX) < 110);
      if (!near) return false;
      VL_STATE.ui.activeModal = 'gov_service_car_menu';
      VL_UI.renderModals();
      return true;
    },

    driveServiceCarTo: function(destId) {
      const sc = window.VL_GOV_ORG && VL_GOV_ORG.serviceCar;
      const dest = (window.VL_TAXI && VL_TAXI.destinations || []).find(d => d.id === destId);
      if (!sc || !dest) return;
      VL_STATE.location = dest.id;
      sc.worldLoc = dest.id;
      sc.worldX = dest.spawnX || 360;
      VL_STATE.player.x = sc.worldX;
      if (dest.id === 'government_street' && window.VL_GOV_STREET) {
        VL_GOV_STREET.worldPlayerY = 585;
      }
      VL_WORLD.advanceGameMinutes(12);
      VL_STATE.ui.activeModal = null;
      VL_UI.renderModals();
      VL_UI.showToast(`Вы прибыли на служебном авто: ${dest.name}`);
    },

    renderServiceCarModal: function() {
      const sc = window.VL_GOV_ORG && VL_GOV_ORG.serviceCar;
      if (!sc) return '';
      const dests = (window.VL_TAXI && VL_TAXI.destinations || []).filter(d => d.id !== VL_STATE.location);
      return `
        <div class="win-box" style="width:460px;border:2px solid #38BDF8">
          <div class="win-head"><span>Служебный транспорт — ${sc.name}</span><button class="win-x" onclick="VL_UI.toggleModal('gov_service_car_menu')">${VL_ICONS.closeX}</button></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
            <button class="${sc.beaconOn ? 'btn-red' : 'btn-blue'}" onclick="VL_GOV_ORG.serviceCar.beaconOn=!VL_GOV_ORG.serviceCar.beaconOn;VL_UI.renderModals()">${sc.beaconOn ? 'Выкл. маячки и стробоскопы' : 'Вкл. маячки и стробоскопы'}</button>
            <button class="btn-gray" onclick="if(window.VL_GOV_ORG.playSguSiren)VL_GOV_ORG.playSguSiren('yelp')">Крякалка СГУ [J / О]</button>
          </div>
          <div style="font-size:12px;font-weight:700;color:#93C5FD;margin-bottom:6px">Выезд по маршруту (Навигатор спецтранспорта):</div>
          <div class="ph-list" style="max-height:210px">
            ${dests.map(d => `<div class="ph-card" style="background:#1E293B;padding:7px"><span>${d.name}</span><button class="btn-green" onclick="VL_GOV_TOTAL.driveServiceCarTo('${d.id}')">Поехать</button></div>`).join('')}
          </div>
          <div class="win-foot">
            <button class="btn-red" onclick="VL_GOV_ORG.serviceCar=null;VL_STATE.ui.activeModal=null;VL_UI.renderModals();VL_UI.showToast('Служебный автомобиль сдан в гараж.')">Убрать авто в гараж</button>
            <button class="btn-gray" onclick="VL_UI.toggleModal('gov_service_car_menu')">Закрыть</button>
          </div>
        </div>`;
    }
  };
  // 5. Разблокировка плавного движения ВВЕРХ и ВНИЗ (W/S) в кабинетах, коридорах и на крыше Правительства
  if (window.VL_MOVEMENT_25D) {
    const origBounds = VL_MOVEMENT_25D.getBoundsForLocation.bind(VL_MOVEMENT_25D);
    VL_MOVEMENT_25D.getBoundsForLocation = function(loc, w, h) {
      if (loc && (loc.startsWith('government_floor_') || loc === 'government_roof')) {
        return { minDy: -Math.round(h * 0.24), maxDy: Math.round(h * 0.22) };
      }
      return origBounds(loc, w, h);
    };
  }

  // 6. Переопределяем фильтрацию видимых НПС в VL_GOV_FIX, чтобы сотрудники и граждане были видны в зале и коридорах!
  if (window.VL_GOV_FIX) {
    VL_GOV_FIX.getPeopleOnCurrentLocation = function() {
      return VL_GOV_TOTAL.getVisiblePeopleHere();
    };
  }

  // Отрисовка НПС даже когда открыт кабинет (если в этом кабинете есть сотрудники)
  const prevDraw = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    prevDraw(ctx, x, y, scale);
    const loc = (window.VL_STATE && VL_STATE.location) || '';
    const room = (window.VL_GOV_INTERIORS && VL_GOV_INTERIORS.activeRoom) || null;
    if (loc.startsWith('government_floor_') && room && window.VL_GOV_FIX) {
      const inRoom = VL_GOV_TOTAL.getVisiblePeopleHere();
      inRoom.forEach(npc => {
        VL_GOV_FIX.drawWorldNpcWithNick(ctx, npc, window.innerHeight * 0.74 + 12);
      });
    }
  };
  // 7. Единый рендер круговых меню [Q], МЕНЮ ОРГ, меню служебного ТС и живого AI-ответа на диалоги
  if (window.VL_UI && typeof VL_UI.renderModals === 'function') {
    const prevModals = VL_UI.renderModals.bind(VL_UI);
    VL_UI.renderModals = function() {
      const m = VL_STATE.ui.activeModal;
      if (m === 'gov_org_radial') {
        document.getElementById('vl-modal-layer').innerHTML = VL_GOV_TOTAL.renderOrgRadialMenu();
        return;
      }
      if (m === 'gov_service_car_menu') {
        document.getElementById('vl-modal-layer').innerHTML = VL_GOV_TOTAL.renderServiceCarModal();
        return;
      }

      prevModals();

      if (m === 'gov_org_menu') {
        VL_GOV_TOTAL.injectOrgMemberActions();
      }

      // Чистое 4-секторное круговое меню [Q] без дублей и поломок
      if (m === 'radial') {
        const ring = document.querySelector('.radial-ring');
        const pl = window.VL_GOV_FIX ? VL_GOV_FIX.getPlayerMember() : null;
        const inGov = !!(pl && pl.rank > 0);
        const atGovDesk = VL_STATE.isSitting && VL_STATE.sittingChairType === 'gov_pc';
        const carSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2"><path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/></svg>';
        if (ring) {
          const rightBtn = atGovDesk
            ? `<button class="rad-sec rad-right" style="border-color:#38BDF8;background:#0284C7" onclick="VL_STATE.ui.activeModal='gov_pc_modal';VL_UI.renderModals()"><span>Рабочий ПК</span></button>`
            : (inGov ? `<button class="rad-sec rad-right" style="border-color:#38BDF8;background:#0369A1" onclick="VL_STATE.ui.activeModal='gov_org_menu';VL_UI.renderModals()"><span>МЕНЮ ОРГ</span></button>` : `<div class="rad-sec rad-right empty">Пусто</div>`);
          const botBtn = inGov
            ? `<button class="rad-sec rad-bottom" style="border-color:#FACC15;background:#854D0E" onclick="VL_STATE.ui.activeModal='gov_org_radial';VL_UI.renderModals()"><span>Организация</span></button>`
            : `<div class="rad-sec rad-bottom empty">Пусто</div>`;

          ring.innerHTML = `
            <button class="rad-sec rad-top" onclick="VL_STATE.ui.activeModal=null;VL_UI.renderModals();VL_PHONE.open()">${VL_ICONS.phone}<span>Телефон</span></button>
            ${rightBtn}
            ${botBtn}
            <button class="rad-sec rad-left" style="border-color:#4ADE80" onclick="VL_STATE.ui.activeModal='lts_garage';VL_UI.renderModals()">${carSvg}<span>Мой гараж</span></button>
            <button class="rad-center" onclick="VL_UI.toggleModal('radial')">Закрыть<br><small>[Q]</small></button>`;
        }
      }
    };
  }

  // Перехват клавиши [L] («Д») для открытия меню служебного ТС + живой диалог с людьми по [G] («П»)
  window.addEventListener('keydown', function(e) {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.code === 'KeyL' && !VL_STATE.ui.activeModal) {
      if (VL_GOV_TOTAL.openServiceCarMenu()) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
    if (e.code === 'KeyG' && !VL_STATE.ui.activeModal) {
      const near = VL_GOV_TOTAL.getVisiblePeopleHere()[0];
      if (near && window.VL_CRMP_CHAT) {
        const phrases = near.rank > 0
          ? ['Слушаю вас! Чем могу помочь по линии Правительства?', 'Здравия желаю! Все документы в порядке, готов к выполнению задач.', 'Добрый день! Подскажите, есть ли новые распоряжения от руководства?']
          : ['Добрый день! Я пришёл оформить документы в приёмную.', 'А вы тут из Правительства? Подскажите, куда обратиться по земельному вопросу?', 'Слушай, не мешай, я по своим делам пришёл!'];
        const reply = phrases[Math.floor(Math.random() * phrases.length)];
        VL_CRMP_CHAT.addMessage('rp', `<span style="color:#FFFFFF">${near.rank > 0 ? 'Сотрудник' : 'Гражданин'} ${near.name}: ${reply}</span>`);
      }
    }
  }, true);

  // Живая реакция сотрудников и граждан на сообщения игрока в РП-чат
  if (window.VL_CRMP_CHAT && typeof VL_CRMP_CHAT.sendPlayerMessage === 'function') {
    const origSend = VL_CRMP_CHAT.sendPlayerMessage.bind(VL_CRMP_CHAT);
    VL_CRMP_CHAT.sendPlayerMessage = function(rawText) {
      origSend(rawText);
      const text = String(rawText || '').trim();
      if (!text || this.activeChannel !== 'rp') return;
      const people = VL_GOV_TOTAL.getVisiblePeopleHere();
      if (!people.length) return;
      const responder = people.find(p => text.toLowerCase().includes((p.lastName || '').toLowerCase())) || people[0];
      setTimeout(() => {
        const isOrder = /ко мне|подойд|сюда|задерж|пост|строй/i.test(text);
        if (isOrder && responder.rank > 0) {
          responder.x = VL_STATE.player.x + 36;
          if (VL_STATE.location === 'government_floor_1' && window.VL_GOV_INTERIORS) responder.y = VL_GOV_INTERIORS.hallPlayerY;
          this.addMessage('rp', `<span style="color:#FFFFFF">Сотрудник ${responder.name}: Так точно! Уже подхожу к вам.</span>`);
        } else {
          const replies = responder.rank > 0
            ? ['Вас понял! Уточните, пожалуйста, детали по данному вопросу.', 'Принято, сейчас всё проверим по базе Правительства.', 'Слушаю внимательно, продолжайте!']
            : ['Понял тебя, спасибо за информацию!', 'Да-да, я как раз об этом и хотел спросить в приёмной.', 'Не особо понял, о чём ты, но ладно.'];
          this.addMessage('rp', `<span style="color:#FFFFFF">${responder.rank > 0 ? 'Сотрудник' : 'Гражданин'} ${responder.name}: ${replies[Math.floor(Math.random() * replies.length)]}</span>`);
        }
      }, 650);
    };
  }
})();
