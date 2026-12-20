window.VL_GOV_ORG = {
  sirenLoopTimer: null,
  sirenMode: null,
  serviceCar: null,
  drivingServiceCar: false,
  selectedRadialTargetId: null,
  leaderView: false,
  selectedMemberId: null,
  pcApp: 'menu',
  pcWallpaper: 0,

  defaultVehicles: [
    { id: 'camry_gov', modelId: 'corolla_axio', name: 'Toyota Camry (Служебный седан)', minRank: 1 },
    { id: 'eclass_gov', modelId: 'mb_eclass', name: 'Mercedes-Benz E-Class (Аппарат ПК)', minRank: 4 },
    { id: 'lc300_gov', modelId: 'toyota_lc300', name: 'Toyota Land Cruiser 300 (Кортеж)', minRank: 6 },
    { id: 'g63_fso', modelId: 'mb_g63', name: 'Mercedes-Benz G63 AMG (Сопровождение ФСО)', minRank: 2 }
  ],

  ensureState: function() {
    if (!VL_STATE.govOrg) {
      VL_STATE.govOrg = {
        inOrg: false,
        orgName: 'Правительство Приморского края',
        rank: 1,
        warns: 0,
        playerTag: '',
        playerDept: 'Отсутствует',
        onDuty: false,
        activeOutfitId: 1,
        stockOpen: false,
        departments: ['Отсутствует', 'Служба безопасности ФСО', 'Аппарат Правительства', 'Министерство финансов', 'Приёмная Губернатора'],
        laws: [
          { id: 'law_1', title: 'КоАП Приморского края (Базовый)', text: 'Статья 1.1: Нарушение общественного порядка в зданиях госорганов — штраф 5 000 ₽ или задержание.' }
        ],
        announcements: [
          { id: 'ann_1', title: 'Плановое совещание', text: 'Всем сотрудникам собраться в Большом зале заседаний на 3 этаже.', time: '11:00' }
        ],
        pcNotes: ['Проверить отчёты министерств за неделю.'],
        ranks: [
          { lvl: 1, name: 'Водитель', outfitId: 1, perms: { cuffs: false, wanted: false, hire: false, rank: false, warn: false, outfit: false, tagDept: false, deptChat: false, govWave: false, spawnAll: false, cars: ['camry_gov'] } },
          { lvl: 2, name: 'Охранник ФСО', outfitId: 2, perms: { cuffs: true, wanted: false, hire: false, rank: false, warn: false, outfit: false, tagDept: false, deptChat: false, govWave: false, spawnAll: false, cars: ['camry_gov', 'g63_fso'] } },
          { lvl: 3, name: 'Секретарь', outfitId: 6, perms: { cuffs: false, wanted: false, hire: false, rank: false, warn: false, outfit: false, tagDept: false, deptChat: false, govWave: false, spawnAll: false, cars: ['camry_gov'] } },
          { lvl: 4, name: 'Советник', outfitId: 3, perms: { cuffs: false, wanted: false, hire: false, rank: false, warn: false, outfit: false, tagDept: false, deptChat: true, govWave: false, spawnAll: false, cars: ['camry_gov', 'eclass_gov'] } },
          { lvl: 5, name: 'Депутат', outfitId: 4, perms: { cuffs: false, wanted: false, hire: false, rank: false, warn: false, outfit: false, tagDept: false, deptChat: true, govWave: false, spawnAll: false, cars: ['camry_gov', 'eclass_gov'] } },
          { lvl: 6, name: 'Начальник отдела', outfitId: 4, perms: { cuffs: true, wanted: false, hire: false, rank: false, warn: true, outfit: false, tagDept: true, deptChat: true, govWave: false, spawnAll: false, cars: ['camry_gov', 'eclass_gov', 'lc300_gov'] } },
          { lvl: 7, name: 'Министр', outfitId: 5, perms: { cuffs: true, wanted: true, hire: true, rank: true, warn: true, outfit: true, tagDept: true, deptChat: true, govWave: false, spawnAll: true, cars: ['camry_gov', 'eclass_gov', 'lc300_gov', 'g63_fso'] } },
          { lvl: 8, name: 'Председатель Правительства', outfitId: 5, perms: { cuffs: true, wanted: true, hire: true, rank: true, warn: true, outfit: true, tagDept: true, deptChat: true, govWave: true, spawnAll: true, cars: ['camry_gov', 'eclass_gov', 'lc300_gov', 'g63_fso'] } },
          { lvl: 9, name: 'Вице-губернатор', outfitId: 5, perms: { cuffs: true, wanted: true, hire: true, rank: true, warn: true, outfit: true, tagDept: true, deptChat: true, govWave: true, spawnAll: true, cars: ['camry_gov', 'eclass_gov', 'lc300_gov', 'g63_fso'] } },
          { lvl: 10, name: 'Губернатор Приморского края', outfitId: 5, perms: { cuffs: true, wanted: true, hire: true, rank: true, warn: true, outfit: true, tagDept: true, deptChat: true, govWave: true, spawnAll: true, cars: ['camry_gov', 'eclass_gov', 'lc300_gov', 'g63_fso'] } }
        ]
      };
    }
    return VL_STATE.govOrg;
  },
  getMyRankObj: function() {
    const g = this.ensureState();
    return g.ranks.find(r => r.lvl === g.rank) || g.ranks[0];
  },

  isLeader: function() {
    const g = this.ensureState();
    return g.inOrg && g.rank === g.ranks.length;
  },

  hasPerm: function(permKey) {
    const g = this.ensureState();
    if (!g.inOrg) return false;
    if (this.isLeader()) return true;
    const r = this.getMyRankObj();
    return !!(r && r.perms && r.perms[permKey]);
  },

  playRealSguHorn: function(type) {
    // Реалистичная двухтональная крякалка СГУ (О / KeyJ) и спецсигнал (Р / KeyH) как у спецслужб
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!this._ac) this._ac = new AC();
      const ctx = this._ac;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sawtooth';
      osc2.type = 'square';

      if (type === 'kryak') {
        // Короткий жёсткий импульс крякалки СГУ Элина/Премьер
        osc1.frequency.setValueAtTime(195, now);
        osc1.frequency.linearRampToValueAtTime(148, now + 0.14);
        osc2.frequency.setValueAtTime(390, now);
        osc2.frequency.linearRampToValueAtTime(296, now + 0.14);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
        osc1.start(now); osc2.start(now);
        osc1.stop(now + 0.16); osc2.stop(now + 0.16);
      } else {
        // Мощный двухтональный сигнал спецслужб (Hi-Lo)
        osc1.frequency.setValueAtTime(520, now);
        osc1.frequency.setValueAtTime(390, now + 0.18);
        osc2.frequency.setValueAtTime(525, now);
        osc2.frequency.setValueAtTime(394, now + 0.18);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
        osc1.start(now); osc2.start(now);
        osc1.stop(now + 0.36); osc2.stop(now + 0.36);
      }
    } catch (e) {}
  },
  spawnServiceVehicle: function(vehId) {
    const g = this.ensureState();
    const meta = this.defaultVehicles.find(v => v.id === vehId);
    if (!meta) return;
    this.serviceCar = {
      uid: 'gov_car_' + Date.now(),
      modelId: meta.modelId,
      name: meta.name,
      loc: 'government_street',
      x: Math.max(120, window.innerWidth * 0.46 - 155),
      y: 358,
      dir: 1,
      sirenOn: true
    };
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
    VL_UI.showToast(`Служебный транспорт «${meta.name}» подан к зданию Правительства! ([F] сесть, [О] крякалка, [Р] сигнал)`);
  },

  drawServiceVehicleWithStrobes: function(ctx, w, h) {
    const sc = this.serviceCar;
    if (!sc || sc.loc !== VL_STATE.location || VL_WORLD.isIndoors()) return;

    const camY = (sc.loc === 'government_street' && window.VL_GOV_STREET) ? VL_GOV_STREET.cameraY : 0;
    const drawY = sc.loc === 'government_street' ? (sc.y - camY) : (h - 44);
    const d = sc.dir || 1;
    const blink = Math.floor(Date.now() / 110) % 2 === 0;

    if (window.VL_JAK_CARS) {
      VL_JAK_CARS.drawDetailedCar(ctx, {
        ...VL_JAK_CARS.getById(sc.modelId),
        color: '#090D16',
        accent: '#1E293B'
      }, sc.x, drawY, 0.98, d, 'А 001 АА 125');
    }

    // Глухая тонировка стёкол + проблесковый маячок на крыше + стробоскопы в решётке радиатора
    ctx.save();
    ctx.translate(sc.x, drawY);
    ctx.scale(d, 1);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.fillRect(-30, -16, 62, 12);

    // Маячок на крыше
    ctx.fillStyle = blink ? '#2563EB' : '#EF4444';
    ctx.fillRect(-6, -24, 12, 4);
    // Стробоскопы в решётке радиатора
    ctx.fillStyle = blink ? '#38BDF8' : '#FFFFFF';
    ctx.fillRect(58, 3, 4, 3);
    ctx.fillStyle = blink ? '#EF4444' : '#38BDF8';
    ctx.fillRect(58, 7, 4, 3);
    ctx.restore();
  },
  toggleWardrobeDuty: function() {
    const g = this.ensureState();
    if (!g.inOrg) {
      VL_UI.showToast('Вы не состоите в Правительстве Приморского края!');
      return;
    }
    const rObj = this.getMyRankObj();
    g.onDuty = !g.onDuty;
    if (g.onDuty) {
      g.activeOutfitId = rObj.outfitId || 1;
      VL_UI.showToast(`Вы переоделись в рабочую форму (${rObj.name}) и начали рабочий день!`);
    } else {
      VL_UI.showToast('Вы переоделись в гражданскую одежду и закончили рабочий день.');
    }
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();
  },

  takeStockItem: function(itemId, label) {
    const g = this.ensureState();
    if (!g.inOrg || !g.onDuty) { VL_UI.showToast('Сначала начните рабочий день в раздевалке!'); return; }
    if (!g.stockOpen) { VL_UI.showToast('Склад организации закрыт руководством!'); return; }
    VL_UI.giveItemById(itemId, 1);
    VL_UI.showToast(`Вы взяли со склада Правительства: ${label}`);
  },

  applyMemberAction: function(targetId, actType, extraVal) {
    const g = this.ensureState();
    const npc = VL_LIVE_PLAYERS.citizens.find(c => c.id === targetId);
    if (!npc) return;
    const pName = `${VL_STATE.player.firstName} ${VL_STATE.player.lastName}`;

    if (actType === 'warn_add') {
      npc.warns = (npc.warns || 0) + 1;
      if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.pushSystemRadio(`${pName} выдал выговор сотруднику ${npc.name} (${npc.warns}/3)`);
      if (npc.warns >= 3) {
        npc.role = 'civil'; npc.rank = 0; npc.onDuty = false; npc.warns = 0; npc.tag = '';
        if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.pushSystemRadio(`${npc.name} уволен за достижение 3/3 выговоров! Форма сброшена на гражданскую.`);
      }
    } else if (actType === 'warn_rem') {
      npc.warns = Math.max(0, (npc.warns || 0) - 1);
      if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.pushSystemRadio(`${pName} снял выговор сотруднику ${npc.name} (${npc.warns}/3)`);
    } else if (actType === 'rank_up' || actType === 'rank_down') {
      const nextR = Math.max(1, Math.min(g.ranks.length, npc.rank + (actType === 'rank_up' ? 1 : -1)));
      npc.rank = nextR;
      const rMeta = g.ranks.find(r => r.lvl === nextR);
      if (rMeta && npc.onDuty) npc.outfitId = rMeta.outfitId;
      if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.pushSystemRadio(`${pName} ${actType === 'rank_up' ? 'повысил' : 'понизил'} ${npc.name} до ранга ${nextR} (${rMeta ? rMeta.name : ''})`);
    } else if (actType === 'fire') {
      npc.role = 'civil'; npc.rank = 0; npc.onDuty = false; npc.warns = 0; npc.tag = ''; npc.dept = 'Отсутствует';
      if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.pushSystemRadio(`${pName} уволил сотрудника ${npc.name} из Правительства. Гражданская форма возвращена.`);
    } else if (actType === 'hire') {
      npc.role = 'gov'; npc.rank = 1; npc.onDuty = true; npc.warns = 0; npc.outfitId = g.ranks[0].outfitId; npc.dept = 'Отсутствует';
      if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.pushSystemRadio(`${pName} принял ${npc.name} на службу в Правительство (1 ранг).`);
    } else if (actType === 'set_tag') {
      npc.tag = extraVal || '';
      if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.pushSystemRadio(`${pName} установил сотруднику ${npc.name} тэг: ${npc.tag ? '[' + npc.tag + ']' : 'Без тэга'}`);
    } else if (actType === 'set_dept') {
      npc.dept = extraVal || 'Отсутствует';
      if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.pushSystemRadio(`${pName} перевёл ${npc.name} в подразделение: ${npc.dept}`);
    } else if (actType === 'set_outfit') {
      npc.outfitId = Number(extraVal || 1);
      if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.pushSystemRadio(`${pName} выдал сотруднику ${npc.name} комплект формы №${npc.outfitId}`);
    }
    VL_UI.renderModals();
  },
  renderOrgMenuModal: function(insidePc) {
    const g = this.ensureState();
    const staff = VL_LIVE_PLAYERS.citizens.filter(c => c.role === 'gov');
    const myRankObj = this.getMyRankObj();
    const pName = `${VL_STATE.player.firstName} ${VL_STATE.player.lastName}`;
    const selNpc = staff.find(s => s.id === this.selectedMemberId);

    const stockSvg = `<svg viewBox="0 0 48 48" width="44" height="44"><path d="M6 20L24 8L42 20V40H6V20Z" fill="#334155" stroke="#0F172A" stroke-width="2"/><rect x="14" y="24" width="20" height="16" fill="#94A3B8"/><line x1="14" y1="29" x2="34" y2="29" stroke="#1E293B" stroke-width="1.5"/><line x1="14" y1="34" x2="34" y2="34" stroke="#1E293B" stroke-width="1.5"/></svg>`;

    return `
      <div class="win-box" style="width:${insidePc ? '100%' : '760px'};height:${insidePc ? '100%' : '510px'};background:linear-gradient(135deg,#0C4A6E 0%,#1E3A8A 50%,#0F172A 100%);border:2px solid #38BDF8;display:flex;flex-direction:column">
        <div class="win-head" style="border-bottom-color:rgba(56,189,248,0.4)">
          <span style="color:#E0F2FE">МЕНЮ ОРГАНИЗАЦИИ — ${g.orgName}</span>
          ${insidePc ? `<button class="btn-red" style="padding:4px 10px" onclick="VL_GOV_ORG.pcApp='desktop';VL_UI.renderModals()">Выйти в главное меню</button>` : `<button class="win-x" onclick="VL_UI.toggleModal('gov_org_menu')">${VL_ICONS.closeX}</button>`}
        </div>
        <div style="display:flex;gap:12px;flex:1;overflow:hidden">
          <!-- Левая панель в желтовато-тёмной рамочке -->
          <div style="width:195px;background:rgba(41,37,24,0.88);border:2px solid #EAB308;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:10px">
            <div style="background:linear-gradient(180deg,#F8FAFC,#CBD5E1);border-radius:14px;padding:10px;color:#0F172A;box-shadow:0 6px 14px rgba(0,0,0,0.45)">
              <div style="display:flex;align-items:center;gap:8px">
                ${stockSvg}
                <div style="font-weight:900;font-size:16px;color:#FFFFFF;text-shadow:0 1px 4px #0F172A">СКЛАД</div>
              </div>
              <div onclick="if(VL_GOV_ORG.isLeader()){VL_STATE.govOrg.stockOpen=!VL_STATE.govOrg.stockOpen;VL_UI.renderModals();}else{VL_UI.showToast('Открывать/закрывать склад может только Лидер!');}" style="margin-top:8px;background:#1E293B;border-radius:99px;padding:4px 8px;display:flex;align-items:center;justify-content:space-between;cursor:pointer">
                <span style="width:18px;height:18px;border-radius:50%;background:${g.stockOpen ? '#22C55E' : '#EF4444'};display:inline-block"></span>
                <span style="font-size:11px;font-weight:900;color:${g.stockOpen ? '#4ADE80' : '#F87171'}">${g.stockOpen ? 'ОТКРЫТ' : 'ЗАКРЫТ'}</span>
              </div>
            </div>
            ${this.isLeader() ? `
              <button style="background:#FACC15;color:#0F172A;border:none;border-radius:10px;padding:11px 8px;font-weight:900;font-size:12px;cursor:pointer" onclick="VL_GOV_ORG.leaderView=!VL_GOV_ORG.leaderView;VL_UI.renderModals()">
                ${this.leaderView ? 'НА ГЛАВНУЮ' : 'МЕНЮ ЛИДЕРА'}
              </button>
            ` : ''}
            <div style="margin-top:auto;font-size:10.5px;color:#FDE68A;line-height:1.35">
              Ваш ранг: <b>${myRankObj.name} (${g.rank})</b><br>
              Смена: <b>${g.onDuty ? 'В форме' : 'Гражданка'}</b>
            </div>
          </div>

          <!-- Центральная и правая зона: Список сотрудников ИЛИ Меню Лидера -->
          <div style="flex:1;background:rgba(2,6,23,0.78);border:1px solid #334155;border-radius:12px;padding:10px;overflow-y:auto;display:flex;flex-direction:column;gap:8px">
            ${this.leaderView && this.isLeader() ? this.renderLeaderPanelInner() : `
              <div style="font-size:12px;font-weight:800;color:#93C5FD">Список сотрудников организации (${staff.length + (g.inOrg ? 1 : 0)}):</div>
              ${g.inOrg ? `
                <div style="background:#1E293B;border:1px solid #38BDF8;border-radius:8px;padding:7px 10px;font-size:11.5px">
                  <b>${pName} (Вы)</b> / ${myRankObj.name} (${g.rank}) / Выговоры: ${g.warns}/3 / ${g.playerTag ? `<span style="color:#60A5FA">[${g.playerTag}]</span>` : 'Без тэга'} / ${g.playerDept}
                </div>
              ` : ''}
              ${staff.map(s => {
                const rM = g.ranks.find(x => x.lvl === s.rank) || g.ranks[0];
                const isSel = selNpc && selNpc.id === s.id;
                return `
                  <div onclick="VL_GOV_ORG.selectedMemberId='${s.id}';VL_UI.renderModals()" style="background:${isSel ? '#1D4ED8' : '#0F172A'};border:1px solid ${isSel ? '#60A5FA' : '#334155'};border-radius:8px;padding:7px 10px;font-size:11.5px;cursor:pointer">
                    <b>${s.name}</b> / ${rM.name} (${s.rank}) / Выговоры: ${s.warns}/3 / ${s.tag ? `<span style="color:#60A5FA;font-weight:800">[${s.tag}]</span>` : 'Без тэга'} / <span style="color:#A7F3D0">${s.dept || 'Отсутствует'}</span>
                  </div>`;
              }).join('')}
              ${selNpc ? this.renderMemberActionsBar(selNpc) : '<div style="font-size:11px;color:#94A3B8;margin-top:auto">Нажмите на любого сотрудника в списке, чтобы управлять им.</div>'}
            `}
          </div>
        </div>
      </div>`;
  },
  renderMemberActionsBar: function(npc) {
    const g = this.ensureState();
    return `
      <div style="margin-top:auto;background:#1E293B;border:1px solid #38BDF8;border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:6px;font-size:11px">
        <b>Действия с сотрудником: ${npc.name}</b>
        <div style="display:flex;flex-wrap:wrap;gap:5px">
          ${this.hasPerm('rank') ? `<button class="btn-green" style="padding:4px 8px" onclick="VL_GOV_ORG.applyMemberAction('${npc.id}','rank_up')">Повысить</button>` : ''}
          ${this.hasPerm('rank') ? `<button class="btn-gray" style="padding:4px 8px" onclick="VL_GOV_ORG.applyMemberAction('${npc.id}','rank_down')">Понизить</button>` : ''}
          ${this.hasPerm('warn') ? `<button class="btn-red" style="padding:4px 8px" onclick="VL_GOV_ORG.applyMemberAction('${npc.id}','warn_add')">Выдать выговор</button>` : ''}
          ${this.hasPerm('warn') ? `<button class="btn-blue" style="padding:4px 8px" onclick="VL_GOV_ORG.applyMemberAction('${npc.id}','warn_rem')">Снять выговор</button>` : ''}
          ${this.hasPerm('hire') ? `<button class="btn-red" style="padding:4px 8px" onclick="VL_GOV_ORG.applyMemberAction('${npc.id}','fire')">Уволить</button>` : ''}
          ${this.hasPerm('tagDept') ? `<button class="btn-blue" style="padding:4px 8px" onclick="const t=prompt('Введите [ТЭГ] сотрудника (пусто — убрать):', '${npc.tag || ''}');if(t!==null)VL_GOV_ORG.applyMemberAction('${npc.id}','set_tag',t.trim())">Выдать [ТЭГ]</button>` : ''}
        </div>
        ${this.hasPerm('tagDept') ? `
          <div style="display:flex;gap:6px;align-items:center">
            <span>Подразделение:</span>
            <select style="flex:1;padding:4px;border-radius:6px" onchange="VL_GOV_ORG.applyMemberAction('${npc.id}','set_dept',this.value)">
              ${g.departments.filter(d => d !== 'Отсутствует').map(d => `<option value="${d}" ${npc.dept === d ? 'selected' : ''}>${d}</option>`).join('')}
              <option value="Отсутствует" ${(!npc.dept || npc.dept === 'Отсутствует') ? 'selected' : ''}>Отсутствует</option>
            </select>
          </div>
        ` : ''}
      </div>`;
  },
  renderLeaderPanelInner: function() {
    const g = this.ensureState();
    const subRank = VL_LIVE_PLAYERS.citizens.find(c => c.role === 'gov' && c.rank === g.rank - 1);
    return `
      <div style="display:flex;flex-direction:column;gap:8px;font-size:11.5px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b style="color:#FACC15">ПАНЕЛЬ УПРАВЛЕНИЯ ЛИДЕРА (Ранги, Форма, Права, Подразделения)</b>
          <div style="display:flex;gap:5px">
            <button class="btn-green" style="padding:3px 8px" onclick="const n=VL_STATE.govOrg.ranks.length+1;VL_STATE.govOrg.ranks.push({lvl:n,name:'Должность '+n,outfitId:1,perms:{cuffs:false,wanted:false,hire:false,rank:false,warn:false,outfit:false,tagDept:false,deptChat:false,govWave:false,spawnAll:false,cars:['camry_gov']}});VL_STATE.govOrg.rank=n;VL_UI.renderModals()">+ Ранг</button>
            ${g.ranks.length > 2 ? `<button class="btn-red" style="padding:3px 8px" onclick="VL_STATE.govOrg.ranks.pop();VL_STATE.govOrg.rank=VL_STATE.govOrg.ranks.length;VL_UI.renderModals()">- Ранг</button>` : ''}
          </div>
        </div>

        <!-- Настройка рангов: название, авто-форма, галочки прав -->
        ${g.ranks.map((r, idx) => `
          <div style="background:#0F172A;border:1px solid #334155;border-radius:8px;padding:7px;display:flex;flex-direction:column;gap:5px">
            <div style="display:flex;gap:6px;align-items:center">
              <b style="color:#38BDF8">Ранг ${r.lvl}:</b>
              <input value="${r.name}" onchange="VL_STATE.govOrg.ranks[${idx}].name=this.value" style="flex:1;padding:4px;border-radius:5px">
              <select onchange="VL_STATE.govOrg.ranks[${idx}].outfitId=Number(this.value)" style="padding:4px;border-radius:5px">
                ${VL_GOV_OUTFITS.catalog.map(of => `<option value="${of.id}" ${r.outfitId === of.id ? 'selected' : ''}>Форма №${of.id}</option>`).join('')}
              </select>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:10px;color:#CBD5E1">
              ${[
                ['cuffs', 'Наручники'], ['wanted', 'Розыск'], ['hire', 'Приём/Увол'], ['rank', 'Повыш/Пониж'],
                ['warn', 'Выговоры'], ['outfit', 'Смена формы'], ['tagDept', 'ТЭГ/Отдел'],
                ['deptChat', 'Департамент'], ['govWave', 'ГосВолна'], ['spawnAll', 'Все авто']
              ].map(([pk, lbl]) => `
                <label style="cursor:pointer"><input type="checkbox" ${r.perms[pk] ? 'checked' : ''} onchange="VL_STATE.govOrg.ranks[${idx}].perms['${pk}']=this.checked"> ${lbl}</label>
              `).join('')}
            </div>
          </div>
        `).join('')}

        <!-- Подразделения: создание / удаление -->
        <div style="background:#1E293B;padding:8px;border-radius:8px">
          <b>Подразделения организации:</b>
          <div style="display:flex;gap:5px;margin-top:5px">
            <input id="gov-new-dept" placeholder="Название нового подразделения" style="flex:1;padding:4px">
            <button class="btn-green" onclick="const v=document.getElementById('gov-new-dept').value.trim();if(v){VL_STATE.govOrg.departments.push(v);VL_UI.renderModals()}">Создать</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px">
            ${g.departments.filter(d => d !== 'Отсутствует').map((d, di) => `
              <span style="background:#0F172A;border:1px solid #38BDF8;padding:3px 7px;border-radius:6px;font-size:10px">
                ${d} <b style="color:#F87171;cursor:pointer;margin-left:4px" onclick="VL_STATE.govOrg.departments=VL_STATE.govOrg.departments.filter(x=>x!=='${d}');VL_UI.renderModals()">×</b>
              </span>
            `).join('')}
          </div>
        </div>

        <!-- Передача прав лидера на 1 ранг ниже -->
        <div style="background:#451A03;border:1px solid #F59E0B;padding:8px;border-radius:8px;display:flex;justify-content:space-between;align-items:center">
          <span>Передать права лидера (на 1 ранг ниже — ${g.rank - 1} ранг):</span>
          <button class="btn-red" ${!subRank ? 'disabled style="opacity:0.45"' : ''} onclick="if(confirm('Передать лидерку сотруднику ${subRank ? subRank.name : ''}?')){const old=VL_STATE.govOrg.rank;VL_STATE.govOrg.rank=subRank.rank;subRank.rank=old;VL_GOV_ORG.leaderView=false;VL_UI.showToast('Права лидера переданы!');VL_UI.renderModals()}">
            ${subRank ? `Передать (${subRank.name})` : 'Нет сотрудника на 1 ранг ниже'}
          </button>
        </div>
      </div>`;
  },
  renderRadialOrgSubmenu: function() {
    const g = this.ensureState();
    const loc = VL_STATE.location || '';
    const nearby = VL_LIVE_PLAYERS.citizens.filter(c => c.loc === loc);
    if (!this.selectedRadialTargetId && nearby[0]) this.selectedRadialTargetId = nearby[0].id;
    const target = nearby.find(c => c.id === this.selectedRadialTargetId) || nearby[0];

    return `
      <div class="radial-wrap" onclick="VL_UI.toggleModal('gov_radial_org')">
        <div class="radial-ring" style="width:340px;height:340px" onclick="event.stopPropagation()">
          <!-- Центр круга: выбор ИмяФамилия на текущей локации -->
          <div style="position:absolute;top:115px;left:95px;width:150px;height:110px;border-radius:16px;background:#0F172A;border:2px solid #38BDF8;padding:8px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;z-index:4">
            <span style="font-size:9px;color:#93C5FD;font-weight:700">ЦЕЛЬ НА ЛОКАЦИИ:</span>
            <select style="width:100%;margin-top:4px;padding:4px;border-radius:6px;font-size:11px;font-weight:800" onchange="VL_GOV_ORG.selectedRadialTargetId=this.value;VL_UI.renderModals()">
              ${nearby.length === 0 ? '<option value="">Никого рядом</option>' : nearby.map(n => `<option value="${n.id}" ${target && target.id === n.id ? 'selected' : ''}>${n.name}</option>`).join('')}
            </select>
            <button class="btn-gray" style="margin-top:6px;padding:3px 10px;font-size:10px" onclick="VL_UI.toggleModal('gov_radial_org')">Закрыть</button>
          </div>

          ${target ? `
            ${this.hasPerm('cuffs') ? `<button class="rad-sec" style="top:14px;left:127px" onclick="target.cuffed=!target.cuffed;VL_UI.showToast(target.cuffed?'Надеты наручники на ${target.name}':'Сняты наручники с ${target.name}');VL_UI.renderModals()"><span>${target.cuffed ? 'Снять наручники' : 'Наручники'}</span></button>` : ''}
            ${this.hasPerm('cuffs') ? `<button class="rad-sec" style="top:72px;right:14px" onclick="target.escorted=!target.escorted;VL_UI.showToast(target.escorted?'Вы ведёте за собой ${target.name}':'Конвой прекращён');VL_UI.renderModals()"><span>${target.escorted ? 'Отпустить' : 'Вести за собой'}</span></button>` : ''}
            ${this.hasPerm('wanted') ? `<button class="rad-sec" style="bottom:72px;right:14px" onclick="const st=prompt('Уровень розыска (1-5, 0 — снять):','3');if(st!==null){target.wanted=Math.max(0,Math.min(5,Number(st)));target.wantedReason=target.wanted>0?(prompt('Причина розыска:','Нарушение закона')||''):'';VL_UI.renderModals()}"><span>Розыск (${target.wanted}★)</span></button>` : ''}
            ${this.hasPerm('hire') ? `<button class="rad-sec" style="bottom:14px;left:127px" onclick="VL_GOV_ORG.applyMemberAction('${target.id}', '${target.role === 'gov' ? 'fire' : 'hire'}')"><span>${target.role === 'gov' ? 'Уволить из ПК' : 'Принять в ПК'}</span></button>` : ''}
            ${this.hasPerm('outfit') && target.role === 'gov' ? `<button class="rad-sec" style="bottom:72px;left:14px" onclick="const oid=prompt('Номер комплекта формы (1-9):','${target.outfitId}');if(oid)VL_GOV_ORG.applyMemberAction('${target.id}','set_outfit',oid)"><span>Сменить форму</span></button>` : ''}
            ${this.hasPerm('warn') && target.role === 'gov' ? `<button class="rad-sec" style="top:72px;left:14px" onclick="VL_GOV_ORG.applyMemberAction('${target.id}','warn_add')"><span>Выговор (${target.warns}/3)</span></button>` : ''}
          ` : ''}
        </div>
      </div>`;
  },
  renderGovDesktopPc: function() {
    const g = this.ensureState();
    const walls = [
      'linear-gradient(135deg,#064E3B 0%,#0F172A 60%,#1E3A8A 100%)',
      'linear-gradient(135deg,#1E3A8A 0%,#0284C7 55%,#0F172A 100%)',
      'linear-gradient(135deg,#451A03 0%,#78350F 50%,#090D16 100%)'
    ];
    const bgStyle = walls[this.pcWallpaper % walls.length];

    return `
      <div style="pointer-events:auto;position:fixed;inset:0;background:${bgStyle};z-index:9999;display:flex;flex-direction:column;justify-content:space-between;font-family:sans-serif">
        <div style="display:flex;flex:1;padding:18px;gap:18px;overflow:hidden">
          <!-- Ярлыки рабочего стола Правительственного ПК -->
          <div style="width:132px;display:flex;flex-direction:column;gap:9px">
            ${[
              ['menu', 'Меню фракции'],
              ['laws', 'Законодательство'],
              ['board', 'Доска объявлений'],
              ['calc', 'Калькулятор'],
              ['notes', 'Заметки'],
              ['wall', 'Сменить фон']
            ].map(([id, lbl]) => `
              <button onclick="if('${id}'==='wall'){VL_GOV_ORG.pcWallpaper++;}else{VL_GOV_ORG.pcApp='${id}';}VL_UI.renderModals()" style="background:${this.pcApp === id ? '#0284C7' : 'rgba(15,23,42,0.85)'};border:1px solid #38BDF8;border-radius:10px;padding:9px 6px;color:#FFF;font-size:11px;font-weight:800;cursor:pointer">${lbl}</button>
            `).join('')}
            <button class="btn-red" style="margin-top:auto" onclick="VL_UI.toggleModal('gov_pc')">Выключить ПК</button>
          </div>

          <div style="flex:1;background:rgba(15,23,42,0.92);border:1px solid #38BDF8;border-radius:14px;padding:14px;color:#F8FAFC;overflow-y:auto;display:flex;flex-direction:column">
            ${this.pcApp === 'menu' ? this.renderOrgMenuModal(true) : this.renderGovPcAppInner()}
          </div>
        </div>

        <!-- Системная панель слева снизу: звук, дата, живое время, батарея, сеть Pravitelstvo_5G -->
        <div style="height:42px;background:rgba(2,6,23,0.94);border-top:1px solid #334155;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-size:11px;color:#E2E8F0">
          <div style="display:flex;align-items:center;gap:12px">
            <span style="color:#4ADE80;font-weight:800">Wi-Fi: Pravitelstvo_5G</span>
            <span>Звук: 85%</span>
            <span>Батарея: 100%</span>
            <span>${VL_WORLD.formatDate()} • <b>${VL_WORLD.formatTime()}</b></span>
          </div>
          <div style="font-weight:900;color:#FACC15">GOV-OS • АДМИНИСТРАЦИЯ ПРИМОРСКОГО КРАЯ</div>
        </div>
      </div>`;
  },
  renderGovPcAppInner: function() {
    const g = this.ensureState();
    if (this.pcApp === 'laws') {
      return `
        <div style="display:flex;flex-direction:column;gap:8px;font-size:12px">
          <b>ЗАКОНОДАТЕЛЬСТВО ПРИМОРСКОГО КРАЯ (Создание и редактирование законов)</b>
          <div style="display:flex;gap:6px">
            <input id="gov-law-title" placeholder="Название закона (например: КоАП ПК)" style="width:220px;padding:6px;border-radius:6px">
            <input id="gov-law-text" placeholder="Текст статьи или правила..." style="flex:1;padding:6px;border-radius:6px">
            <button class="btn-green" onclick="const t=document.getElementById('gov-law-title').value.trim();const b=document.getElementById('gov-law-text').value.trim();if(t&&b){VL_STATE.govOrg.laws.unshift({id:'law_'+Date.now(),title:t,text:b});VL_UI.showToast('Новый закон принят и обязателен к соблюдению!');VL_UI.renderModals()}">Принять закон</button>
          </div>
          <div class="ph-list">
            ${g.laws.map((lw, i) => `
              <div class="ph-card col" style="background:#1E293B">
                <div style="display:flex;justify-content:space-between"><b>${lw.title}</b><button class="btn-blue" style="padding:2px 7px;font-size:10px" onclick="const nt=prompt('Редактировать текст закона:', '${lw.text.replace(/'/g, '')}');if(nt){VL_STATE.govOrg.laws[${i}].text=nt;VL_UI.renderModals()}">Редактировать</button></div>
                <small style="color:#CBD5E1;margin-top:4px">${lw.text}</small>
              </div>
            `).join('')}
          </div>
        </div>`;
    }
    if (this.pcApp === 'board') {
      return `
        <div style="display:flex;flex-direction:column;gap:8px;font-size:12px">
          <b>ДОСКА ОБЪЯВЛЕНИЙ СОТРУДНИКОВ (Отправка приказов на телефон и построение)</b>
          <div style="display:flex;gap:6px">
            <input id="gov-ann-text" placeholder="Текст приказа (например: Всем строй на 1 этаже!)" style="flex:1;padding:6px;border-radius:6px">
            <button class="btn-green" onclick="const txt=document.getElementById('gov-ann-text').value.trim();if(txt){VL_STATE.govOrg.announcements.unshift({id:'a_'+Date.now(),title:'Приказ руководства',text:txt,time:VL_WORLD.formatTime()});VL_LIVE_PLAYERS.citizens.filter(c=>c.role==='gov').forEach(c=>{c.loc=VL_STATE.location;c.followPlayer=true;});VL_UI.showToast('Объявление разослано сотрудникам на телефон! Они идут выполнять приказ.');VL_UI.renderModals()}">Опубликовать</button>
          </div>
          <div class="ph-list">
            ${g.announcements.map(a => `<div class="ph-card col" style="background:#1E293B"><b>${a.title} (${a.time})</b><small>${a.text}</small></div>`).join('')}
          </div>
        </div>`;
    }
    if (this.pcApp === 'calc') {
      return `
        <div style="max-width:260px;display:flex;flex-direction:column;gap:8px">
          <b>Калькулятор бюджета</b>
          <input id="gov-calc-inp" placeholder="Например: 150000 * 0.13" style="padding:8px;font-size:15px;border-radius:8px">
          <button class="btn-green" onclick="try{const r=Function('return '+document.getElementById('gov-calc-inp').value)();document.getElementById('gov-calc-inp').value=r;}catch(e){VL_UI.showToast('Ошибка выражения')}">Вычислить (=)</button>
        </div>`;
    }
    return `
      <div style="display:flex;flex-direction:column;gap:8px;font-size:12px">
        <b>Рабочие заметки Губернатора</b>
        <div style="display:flex;gap:6px">
          <input id="gov-note-inp" placeholder="Новая заметка..." style="flex:1;padding:6px;border-radius:6px">
          <button class="btn-green" onclick="const v=document.getElementById('gov-note-inp').value.trim();if(v){VL_STATE.govOrg.pcNotes.unshift(v);VL_UI.renderModals()}">Сохранить</button>
        </div>
        ${g.pcNotes.map((n, i) => `<div class="ph-card" style="background:#1E293B"><span>${n}</span><button class="btn-red" style="padding:2px 7px" onclick="VL_STATE.govOrg.pcNotes.splice(${i},1);VL_UI.renderModals()">×</button></div>`).join('')}
      </div>`;
  }
};
(function() {
  VL_GOV_ORG.ensureState();

  // 1. Красная метка спавна служебного авто у здания Правительства на улице + управление служебным авто и СГУ (О / Р)
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const w = window.innerWidth, h = window.innerHeight;
    if (VL_STATE.location === 'government_street' && window.VL_GOV_STREET) {
      const markerX = Math.max(110, w * 0.46 - 155);
      const markerY = 365 - VL_GOV_STREET.cameraY;
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
      ctx.beginPath(); ctx.ellipse(markerX, markerY, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 8.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('СЛУЖЕБНЫЙ ГАРАЖ [E]', markerX, markerY - 15);
      ctx.restore();
    }

    if (VL_GOV_ORG.drivingServiceCar && VL_GOV_ORG.serviceCar) {
      const sc = VL_GOV_ORG.serviceCar;
      const spd = 6.2;
      if (VL_UI.keys['KeyA'] || VL_UI.keys['ArrowLeft']) { sc.x = Math.max(60, sc.x - spd); sc.dir = -1; VL_STATE.player.x = sc.x; }
      if (VL_UI.keys['KeyD'] || VL_UI.keys['ArrowRight']) { sc.x = Math.min(w - 60, sc.x + spd); sc.dir = 1; VL_STATE.player.x = sc.x; }
      VL_GOV_ORG.drawServiceVehicleWithStrobes(ctx, w, h);
      return;
    }

    VL_GOV_ORG.drawServiceVehicleWithStrobes(ctx, w, h);
    origDrawPerson(ctx, x, y, scale);
  };

  window.addEventListener('keydown', function(e) {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.code === 'KeyF' && VL_GOV_ORG.serviceCar && VL_GOV_ORG.serviceCar.loc === VL_STATE.location) {
      if (VL_GOV_ORG.drivingServiceCar) {
        VL_GOV_ORG.drivingServiceCar = false;
        VL_UI.showToast('Вы вышли из служебного автомобиля.');
      } else if (Math.abs(VL_STATE.player.x - VL_GOV_ORG.serviceCar.x) < 95) {
        VL_GOV_ORG.drivingServiceCar = true;
        VL_UI.showToast('Вы сели в служебный авто! [О / J] — крякалка СГУ, [Р / H] — спецсигнал.');
      }
    }
    if (VL_GOV_ORG.drivingServiceCar) {
      if (e.code === 'KeyJ') VL_GOV_ORG.playRealSguHorn('kryak'); // Русская О
      if (e.code === 'KeyH') VL_GOV_ORG.playRealSguHorn('signal'); // Русская Р
    }
  });
  // 2. Взаимодействия на красной метке гаража на улице, в раздевалке, на складе, лестнице, лифте и за столом Губернатора
  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    const loc = VL_STATE.location || '';
    const px = VL_STATE.player.x;

    if (loc === 'government_street' && window.VL_GOV_STREET) {
      const markerX = Math.max(110, w * 0.46 - 155);
      if (Math.abs(px - markerX) < 55 && Math.abs(VL_GOV_STREET.worldPlayerY - 365) < 42) {
        return {
          label: 'Служебный гараж Правительства (Спавн т/с по рангу) [E / Enter]',
          action: () => {
            if (!VL_STATE.govOrg.inOrg || !VL_STATE.govOrg.onDuty) { VL_UI.showToast('Доступно только сотрудникам Правительства на смене!'); return; }
            VL_STATE.ui.activeModal = 'gov_garage_spawn';
            VL_UI.renderModals();
          }
        };
      }
    }

    if (loc.startsWith('government_floor_') && window.VL_GOV_INTERIORS && VL_GOV_INTERIORS.activeRoom === 'gov_wardrobe_stock') {
      if (Math.abs(px - 245) < 52) {
        return {
          label: VL_STATE.govOrg.onDuty ? 'Переодеться в гражданскую одежду и закончить рабочий день [E]' : 'Переодеться в рабочую форму и начать рабочий день [E]',
          action: () => VL_GOV_ORG.toggleWardrobeDuty()
        };
      }
      if (Math.abs(px - (w - 152)) < 75) {
        return { label: 'Склад фракции Правительства [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'gov_stock_take'; VL_UI.renderModals(); } };
      }
    }

    return origInteract(w);
  };

  // 3. Круговое меню [Q] (кнопки Организация, МЕНЮ ОРГ, Рабочий компьютер) + Админ-панель в телефоне
  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    const m = VL_STATE.ui.activeModal;
    const g = VL_GOV_ORG.ensureState();

    if (m === 'gov_org_menu') { document.getElementById('vl-modal-layer').innerHTML = VL_GOV_ORG.renderOrgMenuModal(false); return; }
    if (m === 'gov_radial_org') { document.getElementById('vl-modal-layer').innerHTML = VL_GOV_ORG.renderRadialOrgSubmenu(); return; }
    if (m === 'gov_pc') { document.getElementById('vl-modal-layer').innerHTML = VL_GOV_ORG.renderGovDesktopPc(); return; }
    if (m === 'gov_garage_spawn') {
      const rObj = VL_GOV_ORG.getMyRankObj();
      const avail = VL_GOV_ORG.defaultVehicles.filter(v => VL_GOV_ORG.hasPerm('spawnAll') || (rObj.perms.cars || []).includes(v.id));
      document.getElementById('vl-modal-layer').innerHTML = `<div class="win-box" style="width:430px"><div class="win-head"><span>Служебный автопарк Правительства</span><button class="win-x" onclick="VL_UI.toggleModal('gov_garage_spawn')">${VL_ICONS.closeX}</button></div><div class="ph-list">${avail.map(v => `<div class="ph-card" style="background:#1E293B"><b>${v.name}</b><button class="btn-green" onclick="VL_GOV_ORG.spawnServiceVehicle('${v.id}')">Заспавнить</button></div>`).join('')}</div></div>`;
      return;
    }
    if (m === 'gov_stock_take') {
      document.getElementById('vl-modal-layer').innerHTML = `<div class="win-box" style="width:420px"><div class="win-head"><span>Склад Правительства (${g.stockOpen ? 'ОТКРЫТ' : 'ЗАКРЫТ'})</span><button class="win-x" onclick="VL_UI.toggleModal('gov_stock_take')">${VL_ICONS.closeX}</button></div><div class="ph-list"><div class="ph-card" style="background:#1E293B"><span>Аптечка первой помощи</span><button class="btn-green" onclick="VL_GOV_ORG.takeStockItem(28,'Аптечка')">Взять</button></div><div class="ph-card" style="background:#1E293B"><span>Бронежилет / Спецжилет</span><button class="btn-green" onclick="VL_GOV_ORG.takeStockItem(38,'Спецжилет')">Взять</button></div><div class="ph-card" style="background:#1E293B"><span>Адреналин (экстренный)</span><button class="btn-green" onclick="VL_GOV_ORG.takeStockItem(6,'Адреналин')">Взять</button></div></div></div>`;
      return;
    }
    if (m === 'gov_stairs' || m === 'gov_lift') {
      const isStairs = m === 'gov_stairs';
      const floors = isStairs ? [1, 2, 3, 4, 'roof'] : [1, 2, 3, 4];
      document.getElementById('vl-modal-layer').innerHTML = `<div class="win-box" style="width:360px"><div class="win-head"><span>${isStairs ? 'Лестница Правительства' : 'Лифт Правительства'}</span><button class="win-x" onclick="VL_UI.toggleModal('${m}')">${VL_ICONS.closeX}</button></div><div style="display:flex;flex-direction:column;gap:6px">${floors.map(fl => `<button class="btn-green" onclick="if(${isStairs}){VL_WORLD.advanceGameMinutes(3);VL_STATE.stats.energy=Math.max(0,VL_STATE.stats.energy-3);VL_STATE.stats.satiety=Math.max(0,VL_STATE.stats.satiety-2);}VL_GOV_INTERIORS.activeRoom=null;VL_STATE.location='${fl === 'roof' ? 'government_roof' : 'government_floor_' + fl}';VL_STATE.player.x=140;VL_UI.toggleModal('${m}')">${fl === 'roof' ? 'Крыша (Вертолётная площадка)' : fl + ' этаж'}</button>`).join('')}</div></div>`;
      return;
    }

    origModals();

    if (m === 'radial') {
      const ring = document.querySelector('.radial-ring');
      if (ring) {
        if (g.inOrg) {
          ring.insertAdjacentHTML('beforeend', `<button class="rad-sec" style="top:18px;left:18px;border-color:#4ADE80" onclick="VL_STATE.ui.activeModal='gov_radial_org';VL_UI.renderModals()"><span>Организация</span></button>`);
        }
        ring.insertAdjacentHTML('beforeend', `<button class="rad-sec" style="top:18px;right:18px;border-color:#38BDF8" onclick="VL_GOV_ORG.leaderView=false;VL_STATE.ui.activeModal='gov_org_menu';VL_UI.renderModals()"><span>МЕНЮ ОРГ</span></button>`);
        if (VL_STATE.isSitting && VL_STATE.sittingChairType === 'gov_pc') {
          ring.insertAdjacentHTML('beforeend', `<button class="rad-sec" style="bottom:18px;right:18px;border-color:#FACC15;background:#064E3B" onclick="VL_STATE.ui.activeModal='gov_pc';VL_UI.renderModals()"><span>Рабочий ПК</span></button>`);
        }
      }
    }
  };

  if (window.VL_PHONE) {
    const origPh = VL_PHONE.render.bind(VL_PHONE);
    VL_PHONE.render = function() {
      origPh();
      if (!this.isOpen || this.activeApp !== 'admin') return;
      const list = document.querySelector('#vl-phone-screen .ph-list');
      if (!list || document.getElementById('adm-gov-org-card')) return;
      const g = VL_GOV_ORG.ensureState();
      list.insertAdjacentHTML('beforeend', `
        <div id="adm-gov-org-card" class="ph-card col" style="border:1px solid #38BDF8;background:rgba(12,74,110,0.55)">
          <b style="color:#7DD3FC">Управление организациями</b>
          <select id="adm-org-sel" style="margin-top:4px;padding:4px"><option value="gov">Правительство Приморского края</option></select>
          <div class="ph-row-btns" style="margin-top:5px">
            <button class="ph-sm-green" onclick="const g=VL_GOV_ORG.ensureState();g.inOrg=true;g.rank=g.ranks.length;g.activeOutfitId=g.ranks[g.ranks.length-1].outfitId;VL_UI.showToast('Вы назначены Лидером Правительства!');VL_PHONE.render()">Назначить лидером</button>
            <button class="ph-sm-green" onclick="const g=VL_GOV_ORG.ensureState();g.inOrg=true;g.rank=1;g.activeOutfitId=g.ranks[0].outfitId;VL_UI.showToast('Вы приняты в Правительство (1 ранг)');VL_PHONE.render()">Принять</button>
            <button class="ph-sm-gray" onclick="const r=Number(prompt('Введите номер ранга (1-'+VL_STATE.govOrg.ranks.length+'):','5'));if(r>=1){const g=VL_GOV_ORG.ensureState();g.inOrg=true;g.rank=Math.min(g.ranks.length,r);const rm=g.ranks.find(x=>x.lvl===g.rank);if(rm)g.activeOutfitId=rm.outfitId;VL_UI.showToast('Назначен ранг '+g.rank);}">Назначить ранг</button>
            <button class="ph-sm-red" onclick="const g=VL_GOV_ORG.ensureState();g.inOrg=false;g.onDuty=false;g.rank=1;VL_UI.showToast('Вы уволены из организации');VL_PHONE.render()">Уволить</button>
          </div>
        </div>`);
    };
  }
})();
