window.VL_CRMP_CHAT = {
  isOpen: false,
  activeChannel: 'rp', // 'rp' | 'nonrp' | 'dept' | 'gov' | 'radio' | 'me' | 'do' | 'try'
  messages: [
    { channel: 'gov', html: '<span style="color:#4ADE80;font-weight:900">[ГОВ] Правительство Приморского края: Добро пожаловать в г. Владивосток!</span>' },
    { channel: 'rp', html: '<span style="color:#CBD5E1">Нажмите <b>[T]</b> (русскую <b>Е</b>), чтобы открыть чат и выбрать канал связи.</span>' }
  ],
  recruitment: {
    active: false,
    candidates: [],
    activeCandidateUid: null
  },

  channelsMeta: [
    { id: 'rp', label: 'РП-чат', color: '#F8FAFC' },
    { id: 'nonrp', label: 'НОН-РП', color: '#94A3B8' },
    { id: 'radio', label: 'Рация [R]', color: '#4ADE80' },
    { id: 'dept', label: 'Департамент [D]', color: '#38BDF8' },
    { id: 'gov', label: 'ГосВолна [ГОВ]', color: '#22C55E' },
    { id: 'me', label: '/me', color: '#F472B6' },
    { id: 'do', label: '/do', color: '#60A5FA' },
    { id: 'try', label: '/try', color: '#E879F9' }
  ],

  addMessage: function(channel, html) {
    this.messages.push({ channel: channel, html: html });
    if (this.messages.length > 85) this.messages.shift();
    this.renderChatBox();
  },

  addRadioRedSystem: function(text) {
    // Ярко-красное системное сообщение в рацию (видят только сотрудники госфракции)
    this.addMessage('radio', `<span style="color:#EF4444;font-weight:900">[R] СИСТЕМА: ${text}</span>`);
  },
  isPlayerInGov: function() {
    if (!window.VL_GOV_ORG) return false;
    const pl = VL_GOV_ORG.getPlayerMember();
    return !!(pl && pl.rank > 0);
  },

  canUseChannel: function(chId) {
    if (['rp', 'nonrp', 'me', 'do', 'try'].includes(chId)) return { ok: true };
    if (!this.isPlayerInGov()) {
      return { ok: false, reason: 'Этот канал связи недоступен для гражданских (нужна госфракция).' };
    }
    const pl = VL_GOV_ORG.getPlayerMember();
    if (chId === 'radio') return { ok: true };
    if (chId === 'dept') {
      if (!VL_GOV_ORG.hasPerm(pl.rank, 'dept')) {
        return { ok: false, reason: 'Доступ к волне Департамента [D] закрыт для вашего ранга!' };
      }
      return { ok: true };
    }
    if (chId === 'gov') {
      if (!VL_GOV_ORG.hasPerm(pl.rank, 'govNews')) {
        return { ok: false, reason: 'Доступ к ГосВолне [ГОВ] закрыт для вашего ранга!' };
      }
      return { ok: true };
    }
    return { ok: true };
  },

  getPlayerFullName: function() {
    const p = (window.VL_STATE && VL_STATE.player) || {};
    return `${p.firstName || 'Денис'} ${p.lastName || 'Вишневский'}`;
  },
  sendPlayerMessage: function(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    const ch = this.activeChannel;
    const check = this.canUseChannel(ch);
    if (!check.ok) {
      if (window.VL_UI) VL_UI.showToast(check.reason);
      return;
    }

    const name = this.getPlayerFullName();
    if (ch === 'rp') {
      this.addMessage('rp', `<span style="color:#FFFFFF">Гражданин ${name}: ${text}</span>`);
      this.handleRpTriggers(text);
    } else if (ch === 'nonrp') {
      this.addMessage('nonrp', `<span style="color:#94A3B8">(( ${name}: ${text} ))</span>`);
    } else if (ch === 'me') {
      this.addMessage('me', `<span style="color:#F472B6">* ${name} ${text}</span>`);
    } else if (ch === 'do') {
      this.addMessage('do', `<span style="color:#60A5FA">* ${text} (( ${name} ))</span>`);
    } else if (ch === 'try') {
      const ok = Math.random() < 0.5;
      const res = ok ? '<span style="color:#4ADE80">| Удачно</span>' : '<span style="color:#EF4444">| Неудачно</span>';
      this.addMessage('try', `<span style="color:#E879F9">* ${name} ${text}</span> ${res}`);
    } else if (ch === 'radio') {
      const pl = VL_GOV_ORG.getPlayerMember();
      const rTitle = VL_GOV_ORG.getRankTitle(pl.rank);
      const dept = pl.dept || 'Без подразделения';
      const tagHtml = pl.tag ? ` <span style="color:#38BDF8;border:1px solid #38BDF8;padding:0 4px;border-radius:4px">[${pl.tag}]</span>` : '';
      this.addMessage('radio', `<span style="color:#22C55E;font-weight:700">[R] ${name} | ${rTitle} | ${dept}${tagHtml}: ${text}</span>`);
      this.handleRadioOrders(text);
    } else if (ch === 'dept') {
      const pl = VL_GOV_ORG.getPlayerMember();
      const rTitle = VL_GOV_ORG.getRankTitle(pl.rank);
      this.addMessage('dept', `<span style="color:#38BDF8;font-weight:800">[D] [Правительство ПК] ${rTitle} ${name}: ${text}</span>`);
    } else if (ch === 'gov') {
      const pl = VL_GOV_ORG.getPlayerMember();
      const rTitle = VL_GOV_ORG.getRankTitle(pl.rank);
      this.addMessage('gov', `<span style="color:#4ADE80;font-weight:900">[ГОВ] Правительство ПК (${rTitle} ${name}): ${text}</span>`);
      if (/набор|собеседован|приём|ваканс/i.test(text)) {
        this.startGovRecruitment();
      }
    }
  },
  handleRpTriggers: function(text) {
    if (window.VL_GOV_NPCS && typeof VL_GOV_NPCS.onPlayerSay === 'function') {
      VL_GOV_NPCS.onPlayerSay(text, false);
    }
    this.handleRadioOrders(text);
  },

  handleRadioOrders: function(text) {
    if (!window.VL_GOV_ORG || !window.VL_GOV_NPCS) return;
    const low = text.toLowerCase();
    const members = VL_GOV_ORG.getSave().members || [];
    const targetEmp = members.find(m => !m.isPlayer && low.includes(m.lastName.toLowerCase()));
    if (!targetEmp) return;

    const rTitle = VL_GOV_ORG.getRankTitle(targetEmp.rank);
    const dept = targetEmp.dept || 'Без подразделения';
    const tagHtml = targetEmp.tag ? ` <span style="color:#38BDF8;border:1px solid #38BDF8;padding:0 4px;border-radius:4px">[${targetEmp.tag}]</span>` : '';

    if (/ко мне|подойд|сюда|явит/i.test(low)) {
      if (window.VL_GOV_NPCS.summonEmployee) {
        VL_GOV_NPCS.summonEmployee(targetEmp.uid);
      }
      setTimeout(() => {
        this.addMessage('radio', `<span style="color:#22C55E;font-weight:700">[R] ${targetEmp.name} | ${rTitle} | ${dept}${tagHtml}: Принял, выдвигаюсь к вам!</span>`);
      }, 900);
    } else if (/задерж|наручник|арест|вывед/i.test(low)) {
      const canCuff = VL_GOV_ORG.hasPerm(targetEmp.rank, 'cuff');
      setTimeout(() => {
        if (!canCuff) {
          this.addMessage('radio', `<span style="color:#22C55E;font-weight:700">[R] ${targetEmp.name} | ${rTitle} | ${dept}${tagHtml}: Виноват, у меня ${targetEmp.rank} ранг, спецсредства и наручники мне не положены по доступу!</span>`);
        } else {
          if (VL_GOV_NPCS.detainNearestViolator) VL_GOV_NPCS.detainNearestViolator(targetEmp.uid);
          this.addMessage('radio', `<span style="color:#22C55E;font-weight:700">[R] ${targetEmp.name} | ${rTitle} | ${dept}${tagHtml}: Принял приказ! Задерживаю нарушителя!</span>`);
        }
      }, 1000);
    }
  },
  startGovRecruitment: function() {
    this.recruitment.active = true;
    this.recruitment.candidates = [];
    const firstNamesM = ['Артём', 'Кирилл', 'Максим', 'Егор', 'Никита', 'Илья', 'Роман'];
    const lastNamesM = ['Ковалёв', 'Морозов', 'Волков', 'Соловьёв', 'Зайцев', 'Белов', 'Орлов'];
    const firstNamesF = ['Алина', 'Дарья', 'Виктория', 'Полина', 'Ксения', 'Валерия'];
    const lastNamesF = ['Смирнова', 'Кузнецова', 'Попова', 'Лебедева', 'Новикова', 'Егорова'];

    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const isFem = Math.random() < 0.45;
      const fn = isFem ? firstNamesF[Math.floor(Math.random() * firstNamesF.length)] : firstNamesM[Math.floor(Math.random() * firstNamesM.length)];
      const ln = isFem ? lastNamesF[Math.floor(Math.random() * lastNamesF.length)] : lastNamesM[Math.floor(Math.random() * lastNamesM.length)];

      // Рандомный набор документов: могут быть все, часть или ни одного!
      const roll = Math.random();
      let hasPass = true, hasMed = true, hasLic = true;
      if (roll < 0.22) {
        hasPass = false; hasMed = false; hasLic = false;
      } else if (roll < 0.55) {
        hasPass = Math.random() < 0.85;
        hasMed = Math.random() < 0.55;
        hasLic = Math.random() < 0.55;
      }

      const manners = [
        { style: 'polite', phrase: 'Здравствуйте! Я по объявлению на собеседование в Правительство. Готов служить на благо Приморского края!' },
        { style: 'rude', phrase: 'Алло, быстрее принимайте меня, мне некогда тут в очереди стоять!' },
        { style: 'nervous', phrase: 'Добрый день... Я немного волнуюсь, вот мои документы, проверьте пожалуйста.' },
        { style: 'slang', phrase: 'Салам, я на набор, короче хочу в мэрии двигаться, чё по зарплате?' }
      ];
      const m = manners[Math.floor(Math.random() * manners.length)];

      this.recruitment.candidates.push({
        uid: 'cand_' + Date.now() + '_' + i,
        name: `${fn} ${ln}`,
        firstName: fn,
        lastName: ln,
        gender: isFem ? 'female' : 'male',
        hasPass: hasPass,
        hasMed: hasMed,
        hasLic: hasLic,
        manner: m.style,
        greeting: m.phrase,
        docsChecked: false,
        queueIdx: i
      });
    }

    if (window.VL_UI) {
      VL_UI.showToast(`Набор объявлен! На 1-й этаж Правительства пришли кандидаты (${count} чел.) и встали в очередь.`);
    }
  },
  inspectCandidate: function(uid) {
    const c = this.recruitment.candidates.find(x => x.uid === uid);
    if (!c) return;
    c.docsChecked = true;
    this.recruitment.activeCandidateUid = uid;
    VL_STATE.ui.activeModal = 'gov_recruit_check';
    VL_UI.renderModals();
  },

  acceptCandidate: function(uid) {
    const idx = this.recruitment.candidates.findIndex(x => x.uid === uid);
    if (idx === -1) return;
    const c = this.recruitment.candidates[idx];
    this.recruitment.candidates.splice(idx, 1);

    if (window.VL_GOV_ORG && typeof VL_GOV_ORG.hireNpcCandidate === 'function') {
      VL_GOV_ORG.hireNpcCandidate(c);
    }
    this.addRadioRedSystem(`Сотрудник принял гражданина ${c.name} на 1 ранг в Правительство Приморского края!`);
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
  },

  rejectCandidate: function(uid) {
    const idx = this.recruitment.candidates.findIndex(x => x.uid === uid);
    if (idx === -1) return;
    const c = this.recruitment.candidates[idx];
    this.recruitment.candidates.splice(idx, 1);
    this.addMessage('rp', `<span style="color:#FFFFFF">${c.name}: Понял, извините за беспокойство... *уходит из здания*</span>`);
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
  },

  renderRecruitModal: function() {
    const c = this.recruitment.candidates.find(x => x.uid === this.recruitment.activeCandidateUid);
    if (!c) return '';
    return `
      <div class="win-box" style="width:460px;border:2px solid #22C55E">
        <div class="win-head"><span>Собеседование в Правительство — ${c.name}</span><button class="win-x" onclick="VL_UI.toggleModal('gov_recruit_check')">${VL_ICONS.closeX}</button></div>
        <div style="background:#1E293B;padding:10px;border-radius:8px;font-size:12px;margin-bottom:10px">
          <div style="color:#93C5FD;font-weight:700">Реплика кандидата:</div>
          <div style="color:#F8FAFC;margin-top:4px">«${c.greeting}»</div>
        </div>
        <div style="background:#0F172A;padding:10px;border-radius:8px;font-size:12px;display:flex;flex-direction:column;gap:5px;margin-bottom:12px">
          <b>Результат проверки документов:</b>
          <div>1. Паспорт гражданина РФ: <b style="color:${c.hasPass ? '#4ADE80' : '#EF4444'}">${c.hasPass ? 'ПРЕДЪЯВЛЕН (Действителен)' : 'ОТСУТСТВУЕТ'}</b></div>
          <div>2. Медицинская карта (ККБ): <b style="color:${c.hasMed ? '#4ADE80' : '#EF4444'}">${c.hasMed ? 'ПРЕДЪЯВЛЕНА (Годен)' : 'ОТСУТСТВУЕТ'}</b></div>
          <div>3. Водительское удостоверение (Кат. B): <b style="color:${c.hasLic ? '#4ADE80' : '#EF4444'}">${c.hasLic ? 'ПРЕДЪЯВЛЕНО (Кат. B)' : 'ОТСУТСТВУЕТ'}</b></div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn-green" style="flex:1;padding:9px;font-weight:800" onclick="VL_CRMP_CHAT.acceptCandidate('${c.uid}')">Принять во фракцию (1 ранг)</button>
          <button class="btn-red" style="flex:1;padding:9px;font-weight:800" onclick="VL_CRMP_CHAT.rejectCandidate('${c.uid}')">Отказать в приёме</button>
        </div>
      </div>`;
  },
  ensureDom: function() {
    if (document.getElementById('vl-crmp-chat-wrap')) return;
    const wrap = document.createElement('div');
    wrap.id = 'vl-crmp-chat-wrap';
    wrap.style.cssText = 'position:fixed;top:12px;left:12px;width:430px;max-width:48vw;z-index:75;font-family:sans-serif;pointer-events:none';
    wrap.innerHTML = `
      <div id="vl-crmp-chat-log" style="max-height:175px;overflow-y:auto;background:rgba(2,6,23,0.48);border-radius:8px;padding:7px 9px;font-size:11.5px;line-height:1.38;text-shadow:0 1px 2px #000;display:flex;flex-direction:column;gap:3px"></div>
      <div id="vl-crmp-chat-input-box" style="display:none;margin-top:6px;background:rgba(15,23,42,0.95);border:1px solid #38BDF8;border-radius:8px;padding:6px;pointer-events:auto">
        <div style="display:flex;gap:5px">
          <input id="vl-crmp-chat-field" type="text" maxlength="160" placeholder="Введите сообщение... (Enter — отправить, Esc — закрыть)" style="flex:1;padding:6px 8px;border-radius:6px;border:none;font-size:12px;background:#1E293B;color:#FFF">
          <button id="vl-crmp-chat-send" class="btn-green" style="padding:5px 10px;font-size:11px">Отправить</button>
        </div>
        <div id="vl-crmp-chat-tabs" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px"></div>
      </div>`;
    document.body.appendChild(wrap);

    const field = document.getElementById('vl-crmp-chat-field');
    const sendBtn = document.getElementById('vl-crmp-chat-send');
    sendBtn.onclick = () => {
      this.sendPlayerMessage(field.value);
      field.value = '';
      this.closeInput();
    };
    field.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.code === 'Enter') {
        e.preventDefault();
        this.sendPlayerMessage(field.value);
        field.value = '';
        this.closeInput();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        this.closeInput();
      }
    });
  },
  openInput: function() {
    this.ensureDom();
    this.isOpen = true;
    const box = document.getElementById('vl-crmp-chat-input-box');
    const field = document.getElementById('vl-crmp-chat-field');
    if (box) box.style.display = 'block';
    this.renderChannelTabs();
    if (field) {
      field.focus();
    }
  },

  closeInput: function() {
    this.isOpen = false;
    const box = document.getElementById('vl-crmp-chat-input-box');
    const field = document.getElementById('vl-crmp-chat-field');
    if (field) field.blur();
    if (box) box.style.display = 'none';
  },

  renderChannelTabs: function() {
    const tabsEl = document.getElementById('vl-crmp-chat-tabs');
    if (!tabsEl) return;
    tabsEl.innerHTML = this.channelsMeta.map(ch => {
      const check = this.canUseChannel(ch.id);
      const act = this.activeChannel === ch.id;
      const opacity = check.ok ? '1' : '0.38';
      const bg = act ? '#0284C7' : '#1E293B';
      return `<button style="background:${bg};color:${ch.color};opacity:${opacity};border:1px solid ${act ? '#38BDF8' : '#334155'};border-radius:5px;padding:3px 6px;font-size:10px;font-weight:700;cursor:pointer" onclick="const ck=VL_CRMP_CHAT.canUseChannel('${ch.id}');if(!ck.ok){VL_UI.showToast(ck.reason);return;}VL_CRMP_CHAT.activeChannel='${ch.id}';VL_CRMP_CHAT.renderChannelTabs();document.getElementById('vl-crmp-chat-field').focus()">${ch.label}</button>`;
    }).join('');
  },

  renderChatBox: function() {
    this.ensureDom();
    const log = document.getElementById('vl-crmp-chat-log');
    if (!log) return;
    const inGov = this.isPlayerInGov();
    const visible = this.messages.filter(m => m.channel !== 'radio' || inGov);
    log.innerHTML = visible.slice(-18).map(m => `<div>${m.html}</div>`).join('');
    log.scrollTop = log.scrollHeight;
  }
};
(function() {
  VL_CRMP_CHAT.ensureDom();
  VL_CRMP_CHAT.renderChatBox();

  // Открытие КРМП-чата на клавишу T (русская Е)
  window.addEventListener('keydown', function(e) {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.code === 'KeyT' && !VL_CRMP_CHAT.isOpen) {
      e.preventDefault();
      VL_CRMP_CHAT.openInput();
    }
  });

  // Живое общение сотрудников Правительства в рации [R] по рабочим вопросам
  const radioTopics = [
    'Коллеги, подскажите, кто сейчас дежурит на 1-м этаже у металлорамок?',
    'Товарищи министры, проверьте входящие документы в канцелярии на 2-м этаже.',
    'На центральную площадь подъехала делегация, охране ФСО усилить контроль!',
    'Кто свободен, подойдите пожалуйста в общественную приёмную — там очередь граждан.',
    'Подскажите, когда планируем следующее общее собрание в Большом зале заседаний?',
    'На служебной парковке проверили все автомобили с маячками, всё исправно.'
  ];
  let lastTopicIdx = -1;

  setInterval(function() {
    if (!window.VL_GOV_ORG) return;
    const members = (VL_GOV_ORG.getSave().members || []).filter(m => !m.isPlayer && m.onDuty);
    if (members.length === 0) return;

    const emp = members[Math.floor(Math.random() * members.length)];
    let idx = Math.floor(Math.random() * radioTopics.length);
    if (idx === lastTopicIdx) idx = (idx + 1) % radioTopics.length;
    lastTopicIdx = idx;

    const rTitle = VL_GOV_ORG.getRankTitle(emp.rank);
    const dept = emp.dept || 'Без подразделения';
    const tagHtml = emp.tag ? ` <span style="color:#38BDF8;border:1px solid #38BDF8;padding:0 4px;border-radius:4px">[${emp.tag}]</span>` : '';
    VL_CRMP_CHAT.addMessage('radio', `<span style="color:#22C55E;font-weight:700">[R] ${emp.name} | ${rTitle} | ${dept}${tagHtml}: ${radioTopics[idx]}</span>`);
  }, 28000);

  // Отрисовка очереди кандидатов на 1-м этаже во время набора + взаимодействие [E / Enter]
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    origDrawPerson(ctx, x, y, scale);
    if (VL_STATE.location === 'government_floor_1' && !VL_GOV_INTERIORS.activeRoom && VL_CRMP_CHAT.recruitment.candidates.length > 0) {
      ctx.save();
      ctx.translate(0, -VL_GOV_INTERIORS.hallCameraY);
      const cx = window.innerWidth * 0.5;
      VL_CRMP_CHAT.recruitment.candidates.forEach((cand, i) => {
        const qx = cx - 45;
        const qy = 265 + i * 42;
        if (window.VL_GOV_NPCS && VL_GOV_NPCS.drawDetailedNpc) {
          VL_GOV_NPCS.drawDetailedNpc(ctx, { name: cand.name + ' (Кандидат)', gender: cand.gender, x: qx, y: qy, facing: 1 });
        } else {
          VL_SCENE.drawNpcPed(ctx, { x: qx, coat: '#2563EB', pants: '#0F172A', hair: '#1C1917' }, qy);
        }
      });
      ctx.restore();
    }
  };

  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    if (VL_STATE.location === 'government_floor_1' && !VL_GOV_INTERIORS.activeRoom && VL_CRMP_CHAT.recruitment.candidates.length > 0) {
      const firstCand = VL_CRMP_CHAT.recruitment.candidates[0];
      if (VL_GOV_INTERIORS.hallPlayerY < 320 && Math.abs(VL_STATE.player.x - (w * 0.5 - 45)) < 75) {
        return {
          label: `Проверить документы кандидата: ${firstCand.name} [E / Enter]`,
          action: () => VL_CRMP_CHAT.inspectCandidate(firstCand.uid)
        };
      }
    }
    return origInteract(w);
  };

  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    if (VL_STATE.ui.activeModal === 'gov_recruit_check') {
      document.getElementById('vl-modal-layer').innerHTML = VL_CRMP_CHAT.renderRecruitModal();
      return;
    }
    origModals();
  };
})();
