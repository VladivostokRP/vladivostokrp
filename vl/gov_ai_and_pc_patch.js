(function() {
  'use strict';

  window.VL_GOV_PC_OS = {
    activeApp: 'desktop', // 'desktop' | 'org' | 'laws' | 'board' | 'db' | 'calc' | 'notes' | 'settings'
    selectedMemberUid: null,
    editLawIdx: -1,
    calcExpr: '',
    wallpapers: [
      { name: 'Официальный Изумруд ПК', bg: 'linear-gradient(135deg, #064E3B 0%, #0F172A 60%, #1E3A8A 100%)' },
      { name: 'Панорама Владивостока', bg: 'linear-gradient(135deg, #0284C7 0%, #1E3A8A 55%, #090D16 100%)' },
      { name: 'Кремлёвский Графит', bg: 'linear-gradient(135deg, #1E293B 0%, #090D16 100%)' },
      { name: 'Золотой Мост (Закат)', bg: 'linear-gradient(135deg, #7C2D12 0%, #1E1B4B 70%, #020617 100%)' }
    ],

    ensurePcData: function() {
      if (!window.VL_STATE) window.VL_STATE = {};
      if (!VL_STATE.govPcData) {
        VL_STATE.govPcData = {
          wallpaperIdx: 0,
          laws: [
            { title: 'КоАП Приморского края (Ст. 1–12)', text: 'Статья 1. Нарушение общественного порядка и хулиганство в госучреждениях — штраф 5 000 ₽ или задержание.\nСтатья 2. Неподчинение законному требованию сотрудника ФСО / Правительства — розыск 2★.' },
            { title: 'Указ Губернатора №14-УГ «О пропускном режиме»', text: 'Проход на 4-й этаж Правительства Приморского края разрешён только сотрудникам с 6-го ранга и приглашённым лицам.' }
          ],
          announcements: [
            { id: 'ann_1', author: 'Аппарат Правительства', time: '09:00', text: 'Всем сотрудникам на смене: проверить порядок на постах 1-го и 4-го этажей.' }
          ],
          notes: [
            { title: 'Повестка планёрки', text: '1. Бюджет на ремонт дорог.\n2. Набор новых сотрудников в отдел кадров.' }
          ]
        };
      }
    },
    unifyMembersList: function() {
      if (window.VL_GOV_FIX) VL_GOV_FIX.ensureCleanState();
      const org = VL_STATE.govOrg;
      if (!org) return [];

      // Дополняем список всеми живыми сотрудниками, чтобы в меню отображались ВСЕ без исключения
      const extraStaff = [
        { uid: 'npc_gov_8', name: 'Артём Архипов', firstName: 'Артём', lastName: 'Архипов', gender: 'male', rank: 7, warns: 0, tag: 'Минфин', dept: 'Министерство финансов', outfit: 4, onDuty: true, loc: 'government_floor_3', x: 340, y: 520, facing: 1 },
        { uid: 'npc_gov_6', name: 'Максим Громов', firstName: 'Максим', lastName: 'Громов', gender: 'male', rank: 5, warns: 0, tag: '', dept: 'Отдел кадров', outfit: 4, onDuty: true, loc: 'government_floor_3', x: 520, y: 520, facing: -1 },
        { uid: 'npc_gov_4', name: 'Елена Морозова', firstName: 'Елена', lastName: 'Морозова', gender: 'female', hairStyle: 'ponytail', rank: 3, warns: 0, tag: 'Секретарь', dept: 'Приёмная', outfit: 6, onDuty: true, loc: 'government_floor_1', x: 420, y: 310, facing: 1 }
      ];
      extraStaff.forEach(st => {
        if (!org.members.some(m => m && m.name === st.name)) {
          org.members.push(st);
        }
      });
      // Убираем дубликаты из гражданских, если они уже в сотрудниках
      if (Array.isArray(VL_STATE.liveCitizens)) {
        VL_STATE.liveCitizens = VL_STATE.liveCitizens.filter(c => !org.members.some(m => m.name === c.name));
      }
      return org.members;
    },

    renderFullOrgMenuHtml: function(insidePc) {
      const members = this.unifyMembersList();
      const org = VL_STATE.govOrg;
      if (!this.selectedMemberUid && members[0]) this.selectedMemberUid = members[0].uid;
      const sel = members.find(m => m.uid === this.selectedMemberUid) || members[0] || null;
      const pl = members.find(m => m.isPlayer);
      const depts = ['Отсутствует'].concat(org.departments || []);

      return `
        <div style="display:flex;flex-direction:column;height:100%;background:linear-gradient(160deg,#0F172A 0%,#1E3A8A 65%,#090D16 100%);border-radius:12px;padding:12px;color:#F8FAFC;font-size:12px">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.15);padding-bottom:8px;margin-bottom:10px">
            <b style="font-size:14px;color:#38BDF8">МЕНЮ ОРГАНИЗАЦИИ — ${org.name} (${members.length} чел.)</b>
            ${insidePc
              ? `<button class="btn-blue" style="padding:4px 10px" onclick="VL_GOV_PC_OS.activeApp='desktop';VL_UI.renderModals()">Выйти в главное меню ПК</button>`
              : `<button class="win-x" onclick="VL_UI.toggleModal('gov_org_menu')">${VL_ICONS.closeX}</button>`}
          </div>
          <div style="display:grid;grid-template-columns:185px 1fr;gap:12px;flex:1;overflow:hidden">
            <div style="background:rgba(15,23,42,0.85);border:2px solid #EAB308;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:10px">
              <div style="background:#E2E8F0;color:#0F172A;border-radius:12px;padding:10px;text-align:center;cursor:pointer" onclick="VL_STATE.govOrg.stockOpen=!VL_STATE.govOrg.stockOpen;VL_UI.renderModals()">
                <div style="font-weight:900;font-size:14px;letter-spacing:1px">СКЛАД</div>
                <div style="margin-top:6px;padding:4px;border-radius:99px;background:${org.stockOpen ? '#16A34A' : '#DC2626'};color:#FFF;font-weight:800;font-size:10px">
                  ${org.stockOpen ? '● ОТКРЫТ' : '● ЗАКРЫТ'}
                </div>
              </div>
              <button class="btn-blue" style="background:#FACC15;color:#0F172A;font-weight:900;padding:9px" onclick="VL_STATE.ui.activeModal='gov_leader_menu';VL_UI.renderModals()">МЕНЮ ЛИДЕРА</button>
              <div style="margin-top:auto;font-size:11px;color:#CBD5E1;background:#1E293B;padding:8px;border-radius:8px">
                Ваш ранг: <b style="color:#FACC15">${pl ? VL_GOV_ORG.getRankTitle(pl.rank) + ' (' + pl.rank + ')' : 'Не в орг.'}</b><br>
                Смена: <b style="color:${VL_STATE.govOnDuty ? '#4ADE80' : '#F87171'}">${VL_STATE.govOnDuty ? 'В форме' : 'Гражданка'}</b>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;overflow:hidden">
              <div class="ph-list" style="flex:1;background:rgba(2,6,23,0.65);border:1px solid #334155;border-radius:10px;padding:8px">
                ${members.map(m => {
                  const isSel = sel && sel.uid === m.uid;
                  const rTitle = VL_GOV_ORG.getRankTitle(m.rank);
                  const tagBadge = m.tag ? `<span style="color:#38BDF8;font-weight:800">[${m.tag}]</span>` : 'Без тэга';
                  return `
                    <div onclick="VL_GOV_PC_OS.selectedMemberUid='${m.uid}';VL_UI.renderModals()" style="padding:8px 10px;border-radius:8px;cursor:pointer;background:${isSel ? '#1D4ED8' : '#0F172A'};border:1px solid ${isSel ? '#60A5FA' : '#334155'};margin-bottom:5px">
                      <b>${m.name}${m.isPlayer ? ' (Вы)' : ''}</b> / ${rTitle} (${m.rank}) / Выговоры: ${m.warns || 0}/3 / ${tagBadge} / ${m.dept || 'Отсутствует'}
                    </div>`;
                }).join('')}
              </div>

              <div style="background:rgba(2,6,23,0.82);border:1px solid #475569;border-radius:10px;padding:10px">
                ${!sel ? 'Выберите сотрудника из списка' : (sel.isPlayer ? `<b>Выбран: ${sel.name} (Ваш профиль)</b>` : `
                  <div style="font-weight:800;color:#38BDF8;margin-bottom:6px">Действия с сотрудником: ${sel.name} (Ранг ${sel.rank} • Выговоры ${sel.warns || 0}/3)</div>
                  <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px">
                    <button class="btn-green" style="padding:4px 8px;font-size:11px" onclick="VL_GOV_FIX.changeMemberRank('${sel.uid}', 1)">Повысить (+1)</button>
                    <button class="btn-blue" style="padding:4px 8px;font-size:11px" onclick="VL_GOV_FIX.changeMemberRank('${sel.uid}', -1)">Понизить (-1)</button>
                    <button class="btn-red" style="padding:4px 8px;font-size:11px" onclick="VL_GOV_FIX.giveOrRemoveWarn('${sel.uid}', 1)">Выговор (+1)</button>
                    <button class="btn-gray" style="padding:4px 8px;font-size:11px" onclick="VL_GOV_FIX.giveOrRemoveWarn('${sel.uid}', -1)">Снять выговор</button>
                    <button class="btn-red" style="padding:4px 8px;font-size:11px" onclick="VL_GOV_FIX.fireMemberInstant('${sel.uid}', 'уволен руководителем')">Уволить</button>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">
                    <button class="btn-blue" style="padding:4px 8px;font-size:11px" onclick="const t=prompt('Особый ТЭГ (пусто — убрать):', '${sel.tag || ''}');if(t!==null)VL_GOV_TOTAL.setMemberTag('${sel.uid}', t)">Выдать [ТЭГ]</button>
                    <select style="padding:4px;border-radius:5px;font-size:11px;background:#1E293B;color:#FFF" onchange="VL_GOV_TOTAL.setMemberDept('${sel.uid}', this.value)">
                      ${depts.map(d => `<option value="${d}" ${(sel.dept || 'Отсутствует') === d ? 'selected' : ''}>Отдел: ${d}</option>`).join('')}
                    </select>
                    <select style="padding:4px;border-radius:5px;font-size:11px;background:#1E293B;color:#FFF" onchange="VL_GOV_TOTAL.setMemberOutfit('${sel.uid}', this.value)">
                      ${[1,2,3,4,5,6,7,8,9].map(n => `<option value="${n}" ${Number(sel.outfit) === n ? 'selected' : ''}>Форма №${n}</option>`).join('')}
                    </select>
                  </div>
                `)}
              </div>
            </div>
          </div>
        </div>`;
    },
    renderPcModal: function() {
      this.ensurePcData();
      const d = VL_STATE.govPcData;
      const wp = this.wallpapers[d.wallpaperIdx % this.wallpapers.length];
      const app = this.activeApp;

      let screenContent = '';
      if (app === 'desktop') {
        const icons = [
          { id: 'org', title: 'Меню фракции', col: '#2563EB' },
          { id: 'laws', title: 'Законодательство', col: '#16A34A' },
          { id: 'board', title: 'Доска объявлений', col: '#D97706' },
          { id: 'db', title: 'База данных', col: '#0284C7' },
          { id: 'calc', title: 'Калькулятор', col: '#7C3AED' },
          { id: 'notes', title: 'Заметки', col: '#CA8A04' },
          { id: 'settings', title: 'Настройки ПК', col: '#475569' }
        ];
        screenContent = `
          <div style="display:grid;grid-template-columns:repeat(4, 1fr);gap:14px;padding:18px">
            ${icons.map(ic => `
              <div onclick="VL_GOV_PC_OS.activeApp='${ic.id}';VL_UI.renderModals()" style="background:rgba(15,23,42,0.78);border:1px solid rgba(255,255,255,0.2);border-radius:12px;padding:14px 8px;text-align:center;cursor:pointer">
                <div style="width:42px;height:42px;border-radius:10px;background:${ic.col};margin:0 auto 8px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px">${ic.title.slice(0, 2).toUpperCase()}</div>
                <div style="font-size:11.5px;font-weight:700">${ic.title}</div>
              </div>
            `).join('')}
          </div>`;
      } else if (app === 'org') {
        screenContent = this.renderFullOrgMenuHtml(true);
      } else if (app === 'db') {
        screenContent = `
          <div style="padding:10px;height:100%;display:flex;flex-direction:column">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px">
              <b style="color:#38BDF8">ЕДИНАЯ БАЗА ДАННЫХ ГРАЖДАН И СОТРУДНИКОВ</b>
              <button class="btn-gray" style="padding:3px 10px" onclick="VL_GOV_PC_OS.activeApp='desktop';VL_UI.renderModals()">На рабочий стол</button>
            </div>
            <div style="flex:1;overflow:hidden">${VL_GOV_FIX.renderGovDatabaseApp()}</div>
          </div>`;
      } else if (app === 'laws') {
        screenContent = this.renderLawsApp();
      } else if (app === 'board') {
        screenContent = this.renderBoardApp();
      } else if (app === 'calc') {
        screenContent = this.renderCalcApp();
      } else if (app === 'notes') {
        screenContent = this.renderNotesApp();
      } else if (app === 'settings') {
        screenContent = `
          <div style="padding:14px">
            <div style="display:flex;justify-content:space-between;margin-bottom:12px"><b>Настройки рабочего стола Правительства</b><button class="btn-gray" style="padding:3px 10px" onclick="VL_GOV_PC_OS.activeApp='desktop';VL_UI.renderModals()">На рабочий стол</button></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              ${this.wallpapers.map((wItem, idx) => `<button class="btn-blue" style="padding:12px;text-align:left" onclick="VL_STATE.govPcData.wallpaperIdx=${idx};VL_UI.renderModals()">Фон ${idx + 1}: ${wItem.name}</button>`).join('')}
            </div>
          </div>`;
      }

      return `
        <div class="win-box" style="width:760px;height:520px;padding:8px;display:flex;flex-direction:column;border:3px solid #334155;background:#020617">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 8px;background:#0F172A;border-radius:8px 8px 0 0">
            <span style="font-size:11px;font-weight:800;color:#38BDF8">GOV-OS v4.2 • Рабочий компьютер Губернатора Приморского края</span>
            <button class="win-x" onclick="VL_GOV_PC_OS.activeApp='desktop';VL_UI.toggleModal('gov_pc_modal')">${VL_ICONS.closeX}</button>
          </div>
          <div style="flex:1;background:${wp.bg};overflow:hidden;position:relative">${screenContent}</div>
          <div style="height:32px;background:#090D16;border-top:1px solid #334155;display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-size:11px;border-radius:0 0 8px 8px">
            <div style="display:flex;align-items:center;gap:12px;color:#E2E8F0">
              <span>Звук: <b>100%</b></span>
              <span><b>${VL_WORLD.formatTime()}</b> | ${VL_WORLD.formatDate()}</span>
              <span style="color:#4ADE80">Батарея: 98%</span>
              <span style="color:#38BDF8">Wi-Fi: <b>Pravitelstvo_5G</b></span>
            </div>
            <button class="btn-gray" style="padding:2px 8px;font-size:10px" onclick="VL_GOV_PC_OS.activeApp='desktop';VL_UI.renderModals()">Пуск / Рабочий стол</button>
          </div>
        </div>`;
    },
    renderLawsApp: function() {
      const laws = VL_STATE.govPcData.laws || [];
      return `
        <div style="padding:12px;height:100%;display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between"><b>Законодательство Приморского края</b><button class="btn-gray" style="padding:3px 10px" onclick="VL_GOV_PC_OS.activeApp='desktop';VL_UI.renderModals()">На рабочий стол</button></div>
          <div style="display:flex;gap:6px">
            <input id="gov-law-title" placeholder="Название закона (например: КоАП ПК)" style="width:220px;padding:6px;border-radius:6px;border:none">
            <input id="gov-law-text" placeholder="Текст статей и санкций..." style="flex:1;padding:6px;border-radius:6px;border:none">
            <button class="btn-green" onclick="const t=document.getElementById('gov-law-title').value.trim();const tx=document.getElementById('gov-law-text').value.trim();if(t&&tx){VL_STATE.govPcData.laws.unshift({title:t,text:tx});if(window.VL_CRMP_CHAT)VL_CRMP_CHAT.addMessage('gov','<span style=color:#4ADE80;font-weight:900>[ГОВ] Губернатор подписал новый закон: '+t+'</span>');VL_UI.renderModals();}">Издать закон</button>
          </div>
          <div class="ph-list" style="flex:1">
            ${laws.map((l, idx) => `
              <div class="ph-card col" style="background:rgba(15,23,42,0.88);padding:9px">
                <div style="display:flex;justify-content:space-between"><b>${l.title}</b><button class="btn-blue" style="padding:2px 7px;font-size:10px" onclick="const nt=prompt('Редактировать текст закона:', \`${l.text.replace(/`/g, '')}\`);if(nt!==null){VL_STATE.govPcData.laws[${idx}].text=nt;VL_UI.renderModals();}">Редактировать</button></div>
                <div style="font-size:11px;color:#CBD5E1;margin-top:4px;white-space:pre-line">${l.text}</div>
              </div>
            `).join('')}
          </div>
        </div>`;
    },

    renderBoardApp: function() {
      const list = VL_STATE.govPcData.announcements || [];
      return `
        <div style="padding:12px;height:100%;display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between"><b>Доска объявлений и приказов сотрудникам</b><button class="btn-gray" style="padding:3px 10px" onclick="VL_GOV_PC_OS.activeApp='desktop';VL_UI.renderModals()">На рабочий стол</button></div>
          <div style="display:flex;gap:6px">
            <input id="gov-ann-inp" placeholder="Текст приказа (например: Всем сотрудникам собраться в холле 1 этажа!)" style="flex:1;padding:6px;border-radius:6px;border:none">
            <button class="btn-green" onclick="VL_GOV_PC_OS.publishOrder()">Опубликовать (на телефон сотрудникам)</button>
          </div>
          <div class="ph-list" style="flex:1">
            ${list.map(a => `<div class="ph-card col" style="background:rgba(15,23,42,0.88)"><b>${a.author} (${a.time})</b><div>${a.text}</div></div>`).join('')}
          </div>
        </div>`;
    },

    publishOrder: function() {
      const inp = document.getElementById('gov-ann-inp');
      const txt = inp ? inp.value.trim() : '';
      if (!txt) return;
      VL_STATE.govPcData.announcements.unshift({ id: 'a_' + Date.now(), author: 'Губернатор ПК', time: VL_WORLD.formatTime(), text: txt });
      if (window.VL_CRMP_CHAT) {
        VL_CRMP_CHAT.addRadioRedSystem(`ПРИКАЗ ПО АППАРАТУ (на телефон сотрудникам): ${txt}`);
      }
      // Все НПС-сотрудники получают приказ и выдвигаются на 1-й этаж или в кабинет Губернатора!
      const toGovOffice = /кабинет|губернатор/i.test(txt);
      (VL_STATE.govOrg.members || []).forEach((m, i) => {
        if (m.isPlayer) return;
        m.loc = toGovOffice ? 'government_floor_4' : 'government_floor_1';
        m.room = toGovOffice ? 'gov_governor_office' : null;
        m.x = 260 + i * 52;
        m.y = 320;
      });
      VL_UI.showToast('Объявление разослано сотрудникам на телефон! Они приступили к выполнению.');
      VL_UI.renderModals();
    },
    renderCalcApp: function() {
      const btns = ['7','8','9','/','4','5','6','*','1','2','3','-','C','0','=','+'];
      return `
        <div style="padding:14px;width:280px;margin:10px auto;background:#0F172A;border-radius:12px;border:1px solid #38BDF8">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px"><b>Калькулятор</b><button class="btn-gray" style="padding:2px 8px;font-size:10px" onclick="VL_GOV_PC_OS.activeApp='desktop';VL_UI.renderModals()">Выход</button></div>
          <div style="background:#1E293B;padding:10px;border-radius:8px;text-align:right;font-size:18px;font-weight:900;margin-bottom:8px;min-height:40px">${this.calcExpr || '0'}</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">
            ${btns.map(b => `<button class="btn-blue" style="padding:10px;font-size:14px" onclick="VL_GOV_PC_OS.pressCalc('${b}')">${b}</button>`).join('')}
          </div>
        </div>`;
    },

    pressCalc: function(b) {
      if (b === 'C') this.calcExpr = '';
      else if (b === '=') {
        try { this.calcExpr = String(Function('return ' + (this.calcExpr || '0'))()); } catch (e) { this.calcExpr = 'Ошибка'; }
      } else {
        this.calcExpr += b;
      }
      VL_UI.renderModals();
    },

    renderNotesApp: function() {
      const notes = VL_STATE.govPcData.notes || [];
      return `
        <div style="padding:12px;height:100%;display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between"><b>Служебные заметки</b><button class="btn-gray" style="padding:3px 10px" onclick="VL_GOV_PC_OS.activeApp='desktop';VL_UI.renderModals()">На рабочий стол</button></div>
          <div style="display:flex;gap:6px">
            <input id="gov-note-inp" placeholder="Новая заметка..." style="flex:1;padding:6px;border-radius:6px;border:none">
            <button class="btn-green" onclick="const v=document.getElementById('gov-note-inp').value.trim();if(v){VL_STATE.govPcData.notes.unshift({title:'Заметка '+VL_WORLD.formatTime(),text:v});VL_UI.renderModals();}">Сохранить</button>
          </div>
          <div class="ph-list" style="flex:1">
            ${notes.map((n, idx) => `<div class="ph-card" style="background:rgba(15,23,42,0.88)"><div><b>${n.title}</b><br><small>${n.text}</small></div><button class="btn-red" onclick="VL_STATE.govPcData.notes.splice(${idx},1);VL_UI.renderModals()">Удал.</button></div>`).join('')}
          </div>
        </div>`;
    }
  };

  // Подключаем прямую отрисовку Рабочего ПК и МЕНЮ ОРГ
  if (window.VL_UI && typeof VL_UI.renderModals === 'function') {
    const prevModals = VL_UI.renderModals.bind(VL_UI);
    VL_UI.renderModals = function() {
      const m = VL_STATE.ui.activeModal;
      if (m === 'gov_pc_modal') {
        document.getElementById('vl-modal-layer').innerHTML = VL_GOV_PC_OS.renderPcModal();
        return;
      }
      if (m === 'gov_org_menu') {
        document.getElementById('vl-modal-layer').innerHTML = `<div class="win-box" style="width:740px;height:510px;padding:0;overflow:hidden">${VL_GOV_PC_OS.renderFullOrgMenuHtml(false)}</div>`;
        return;
      }
      prevModals();
    };
  }

  // Умный живой AI-движок общения и исполнения приказов по именам (Вика, Елена, Артём, Дмитрий, Игорь) и по рации!
  if (window.VL_CRMP_CHAT && typeof VL_CRMP_CHAT.sendPlayerMessage === 'function') {
    const baseSend = VL_CRMP_CHAT.sendPlayerMessage.bind(VL_CRMP_CHAT);
    VL_CRMP_CHAT.sendPlayerMessage = function(rawText) {
      baseSend(rawText);
      const text = String(rawText || '').trim();
      if (!text) return;
      const ch = this.activeChannel;
      if (ch !== 'rp' && ch !== 'radio') return;

      const low = text.toLowerCase();
      const members = VL_GOV_PC_OS.unifyMembersList().filter(m => !m.isPlayer);
      const aliases = [
        { key: /вик|белов/i, name: 'Виктория Белова' },
        { key: /елен|лен|морозов/i, name: 'Елена Морозова' },
        { key: /соколов/i, name: 'Елена Соколова' },
        { key: /арт[её]м|архип/i, name: 'Артём Архипов' },
        { key: /сидор|игор/i, name: 'Игорь Сидоров' },
        { key: /макс|громов/i, name: 'Максим Громов' }
      ];

      let target = null;
      for (let i = 0; i < aliases.length; i++) {
        if (aliases[i].key.test(low)) {
          target = members.find(m => m.name === aliases[i].name);
          if (target) break;
        }
      }
      if (!target && /кто[- ]?нибудь|сотрудник|коллег|срочно|кабинет|сюда/i.test(low)) {
        target = members[0];
      }
      if (!target) return;

      setTimeout(() => {
        const rTitle = VL_GOV_ORG.getRankTitle(target.rank);
        const dept = target.dept || 'Отсутствует';
        const tagHtml = target.tag ? ` <span style="color:#38BDF8;border:1px solid #38BDF8;padding:0 4px;border-radius:4px">[${target.tag}]</span>` : '';
        const isSummon = /ко мне|кабинет|сюда|подойд|явит|срочно/i.test(low);

        if (isSummon) {
          target.loc = VL_STATE.location;
          target.room = (window.VL_GOV_INTERIORS && VL_GOV_INTERIORS.activeRoom) || null;
          target.x = Math.min(window.innerWidth - 80, VL_STATE.player.x + 58);
          if (VL_STATE.location === 'government_floor_1' && window.VL_GOV_INTERIORS) target.y = VL_GOV_INTERIORS.hallPlayerY;
          const ans = 'Так точно! Уже на месте, слушаю ваши распоряжения.';
          if (ch === 'radio') this.addMessage('radio', `<span style="color:#22C55E;font-weight:700">[R] ${target.name} | ${rTitle} | ${dept}${tagHtml}: ${ans}</span>`);
          else this.addMessage('rp', `<span style="color:#FFFFFF">Сотрудник ${target.name}: ${ans}</span>`);
        } else {
          const smartPool = [
            'Здравия желаю! По моему направлению все документы подготовлены, жду ваших указаний.',
            'Добрый день! Сейчас проверяем обращения граждан и отчёты министерств. Что-то конкретное нужно?',
            'Слушаю вас внимательно! Подскажите, какую задачу поставить в приоритет?',
            'Да-да, я на связи! Можем обсудить рабочие вопросы или провести проверку по этажам.'
          ];
          const ans = smartPool[Math.floor(Math.random() * smartPool.length)];
          if (ch === 'radio') this.addMessage('radio', `<span style="color:#22C55E;font-weight:700">[R] ${target.name} | ${rTitle} | ${dept}${tagHtml}: ${ans}</span>`);
          else this.addMessage('rp', `<span style="color:#FFFFFF">Сотрудник ${target.name}: ${ans}</span>`);
        }
      }, 650);
    };
  }
})();
