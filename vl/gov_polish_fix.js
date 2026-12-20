window.VL_GOV_FIX = {
  dbSearch: '',
  dbSelectedUid: null,

  ensureCleanState: function() {
    if (!window.VL_STATE) return;
    if (!VL_STATE.govOrg) {
      VL_STATE.govOrg = {
        name: 'Правительство Приморского края',
        stockOpen: true,
        leaderName: 'Аркадий Воронцов',
        departments: ['ФСО (Охрана)', 'Аппарат Правительства', 'Министерство Финансов', 'Министерство Юстиции'],
        ranks: [
          { level: 1, title: 'Водитель', outfit: 1, perms: {} },
          { level: 2, title: 'Охранник ФСО', outfit: 2, perms: { cuff: true } },
          { level: 3, title: 'Секретарь', outfit: 3, perms: {} },
          { level: 4, title: 'Советник', outfit: 3, perms: { dept: true } },
          { level: 5, title: 'Депутат', outfit: 4, perms: { dept: true } },
          { level: 6, title: 'Начальник отдела', outfit: 4, perms: { warn: true, dept: true, tagDept: true } },
          { level: 7, title: 'Министр', outfit: 4, perms: { warn: true, rankChange: true, dept: true, tagDept: true, spawnAllCars: true } },
          { level: 8, title: 'Председатель Правительства', outfit: 5, perms: { warn: true, rankChange: true, hireFire: true, outfitChange: true, dept: true, govNews: true, tagDept: true, spawnAllCars: true } },
          { level: 9, title: 'Вице-губернатор', outfit: 5, perms: { cuff: true, wanted: true, warn: true, rankChange: true, hireFire: true, outfitChange: true, dept: true, govNews: true, tagDept: true, spawnAllCars: true } },
          { level: 10, title: 'Губернатор Приморского края', outfit: 5, perms: { cuff: true, wanted: true, warn: true, rankChange: true, hireFire: true, outfitChange: true, dept: true, govNews: true, tagDept: true, spawnAllCars: true } }
        ],
        members: [
          { uid: 'npc_gov_10', name: 'Аркадий Воронцов', firstName: 'Аркадий', lastName: 'Воронцов', gender: 'male', rank: 10, warns: 0, tag: 'ГУБЕРНАТОР', dept: 'Аппарат Правительства', outfit: 5, onDuty: true, loc: 'government_floor_4', x: 460, y: 520, facing: -1 },
          { uid: 'npc_gov_9', name: 'Елена Соколова', firstName: 'Елена', lastName: 'Соколова', gender: 'female', hairStyle: 'bun', rank: 9, warns: 0, tag: 'ВИЦЕ', dept: 'Аппарат Правительства', outfit: 9, onDuty: true, loc: 'government_floor_4', x: 310, y: 520, facing: 1 },
          { uid: 'npc_gov_7', name: 'Дмитрий Архипов', firstName: 'Дмитрий', lastName: 'Архипов', gender: 'male', rank: 7, warns: 0, tag: 'МИНФИН', dept: 'Министерство Финансов', outfit: 4, onDuty: true, loc: 'government_floor_3', x: 380, y: 520, facing: 1 },
          { uid: 'npc_gov_3', name: 'Виктория Белова', firstName: 'Виктория', lastName: 'Белова', gender: 'female', hairStyle: 'ponytail', rank: 3, warns: 0, tag: '', dept: 'Аппарат Правительства', outfit: 6, onDuty: true, loc: 'government_floor_1', x: 480, y: 310, facing: 1 },
          { uid: 'npc_gov_2', name: 'Игорь Сидоров', firstName: 'Игорь', lastName: 'Сидоров', gender: 'male', rank: 2, warns: 0, tag: 'ФСО', dept: 'ФСО (Охрана)', outfit: 2, onDuty: true, loc: 'government_floor_1', x: 390, y: 950, facing: 1 }
        ]
      };
    }
    if (!VL_STATE.liveCitizens) {
      VL_STATE.liveCitizens = [
        { uid: 'cit_1', name: 'Максим Громов', gender: 'male', outfit: 0, loc: 'government_street', x: 360, y: 410, facing: 1, coat: '#1D4ED8', wanted: 0, wantedReason: '', cuffed: false, following: false },
        { uid: 'cit_2', name: 'Алина Морозова', gender: 'female', hairStyle: 'long', outfit: 0, loc: 'government_floor_1', x: 520, y: 640, facing: -1, coat: '#BE185D', wanted: 0, wantedReason: '', cuffed: false, following: false },
        { uid: 'cit_3', name: 'Кирилл Зайцев', gender: 'male', outfit: 0, loc: 'government_floor_1', x: 430, y: 480, facing: 1, coat: '#0F766E', wanted: 0, wantedReason: '', cuffed: false, following: false },
        { uid: 'cit_4', name: 'Дарья Лебедева', gender: 'female', hairStyle: 'braid', outfit: 0, loc: 'government_street', x: 610, y: 910, facing: -1, coat: '#7C3AED', wanted: 0, wantedReason: '', cuffed: false, following: false }
      ];
    }
  },
  getPlayerMember: function() {
    this.ensureCleanState();
    return VL_STATE.govOrg.members.find(m => m.isPlayer) || null;
  },

  isPlayerInGov: function() {
    const pl = this.getPlayerMember();
    return !!(pl && pl.rank > 0);
  },

  getAllWorldPeople: function() {
    this.ensureCleanState();
    const list = [];
    VL_STATE.govOrg.members.forEach(m => {
      if (!m.isPlayer) list.push(m);
    });
    VL_STATE.liveCitizens.forEach(c => list.push(c));
    return list;
  },

  getPeopleOnCurrentLocation: function() {
    const loc = (VL_STATE && VL_STATE.location) || '';
    return this.getAllWorldPeople().filter(p => p.loc === loc);
  },

  // Прямая смена ранга с мгновенной перерисовкой UI и автосменой формы
  changeMemberRank: function(uid, delta) {
    this.ensureCleanState();
    const org = VL_STATE.govOrg;
    const m = org.members.find(x => x.uid === uid);
    if (!m) return;
    const maxLvl = org.ranks.length;
    const nextLvl = Math.max(1, Math.min(maxLvl, m.rank + delta));
    if (nextLvl === m.rank) return;
    m.rank = nextLvl;
    const rMeta = org.ranks.find(r => r.level === nextLvl);
    if (rMeta && m.onDuty) {
      m.outfit = rMeta.outfit || 1;
    }
    const word = delta > 0 ? 'повысил' : 'понизил';
    if (window.VL_CRMP_CHAT) {
      VL_CRMP_CHAT.addRadioRedSystem(`Руководитель ${word} сотрудника ${m.name} до ранга «${rMeta ? rMeta.title : nextLvl}» (${nextLvl} ранг)!`);
    }
    if (window.VL_UI) VL_UI.renderModals();
  },
  giveOrRemoveWarn: function(uid, delta) {
    this.ensureCleanState();
    const org = VL_STATE.govOrg;
    const idx = org.members.findIndex(x => x.uid === uid);
    if (idx === -1) return;
    const m = org.members[idx];
    m.warns = Math.max(0, (m.warns || 0) + delta);

    if (m.warns >= 3) {
      this.fireMemberInstant(uid, 'получил 3/3 выговоров');
      return;
    }
    const act = delta > 0 ? 'выдал выговор' : 'снял выговор';
    if (window.VL_CRMP_CHAT) {
      VL_CRMP_CHAT.addRadioRedSystem(`Руководитель ${act} сотруднику ${m.name} (Выговоры: ${m.warns}/3).`);
    }
    if (window.VL_UI) VL_UI.renderModals();
  },

  fireMemberInstant: function(uid, reasonText) {
    this.ensureCleanState();
    const org = VL_STATE.govOrg;
    const idx = org.members.findIndex(x => x.uid === uid);
    if (idx === -1) return;
    const m = org.members[idx];
    org.members.splice(idx, 1);

    if (m.isPlayer) {
      VL_STATE.govOnDuty = false;
      VL_STATE.govOutfitId = 0;
    } else {
      m.onDuty = false;
      m.outfit = 0;
      m.rank = 0;
      if (!VL_STATE.liveCitizens.some(c => c.uid === m.uid)) {
        VL_STATE.liveCitizens.push(Object.assign({}, m, { coat: '#334155', wanted: 0, cuffed: false, following: false }));
      }
    }
    if (window.VL_CRMP_CHAT) {
      VL_CRMP_CHAT.addRadioRedSystem(`Сотрудник ${m.name} уволен из Правительства (${reasonText || 'по решению руководства'}).`);
    }
    if (window.VL_UI) {
      VL_UI.showToast(`${m.name} уволен, форма сброшена на гражданскую.`);
      VL_UI.renderModals();
    }
  },
  hireCitizenInstant: function(uid) {
    this.ensureCleanState();
    const org = VL_STATE.govOrg;
    const cIdx = VL_STATE.liveCitizens.findIndex(x => x.uid === uid);
    if (cIdx === -1) return;
    const c = VL_STATE.liveCitizens[cIdx];
    VL_STATE.liveCitizens.splice(cIdx, 1);

    const r1 = org.ranks.find(r => r.level === 1);
    const parts = c.name.split(' ');
    org.members.push({
      uid: c.uid,
      name: c.name,
      firstName: parts[0] || c.name,
      lastName: parts[1] || '',
      gender: c.gender || 'male',
      hairStyle: c.hairStyle || 'ponytail',
      rank: 1,
      warns: 0,
      tag: '',
      dept: 'Отсутствует',
      outfit: r1 ? r1.outfit : 1,
      onDuty: true,
      loc: c.loc || 'government_floor_1',
      x: c.x || 460,
      y: c.y || 340,
      facing: 1
    });
    if (window.VL_CRMP_CHAT) {
      VL_CRMP_CHAT.addRadioRedSystem(`Гражданин ${c.name} принят на службу в Правительство Приморского края (1 ранг)!`);
    }
    if (window.VL_UI) VL_UI.renderModals();
  },

  toggleWardrobeDuty: function() {
    this.ensureCleanState();
    const pl = this.getPlayerMember();
    if (!pl) {
      if (window.VL_UI) VL_UI.showToast('Вы не состоите в Правительстве Приморского края!');
      return;
    }
    const onDuty = !VL_STATE.govOnDuty;
    VL_STATE.govOnDuty = onDuty;
    pl.onDuty = onDuty;
    if (onDuty) {
      const rMeta = VL_STATE.govOrg.ranks.find(r => r.level === pl.rank);
      VL_STATE.govOutfitId = (pl.customOutfit || (rMeta && rMeta.outfit) || 1);
      if (window.VL_UI) VL_UI.showToast('Вы переоделись в рабочую форму и начали рабочий день!');
    } else {
      VL_STATE.govOutfitId = 0;
      if (window.VL_UI) VL_UI.showToast('Вы переоделись в гражданскую одежду и завершили рабочий день.');
    }
    VL_STATE.ui.activeModal = null;
    if (window.VL_UI) VL_UI.renderModals();
  },
  drawUniformOnPlayer: function(ctx, x, groundY, scale) {
    const outId = Number(VL_STATE.govOutfitId || 0);
    if (!outId || !VL_STATE.govOnDuty) return;

    const p = VL_STATE.player;
    const f = p.facing || 1;
    const crouch = (p.isCrouching || VL_STATE.isSitting || p.activeAnim === 'sit_chair') ? 26 : 0;
    const hipY = -54 + crouch;
    const shoulderY = hipY - 38;
    const headY = shoulderY - 18;
    const swing = p.walkFrame ? Math.sin(p.walkFrame) * (p.isRunning ? 18 : 11) : 0;

    ctx.save();
    ctx.translate(x, groundY - (p.y || 0));
    ctx.scale(scale, scale);

    const isBlue = outId === 3;
    const isGuard = outId === 2 || outId === 7;
    const isRedTie = outId === 5 || outId === 9;
    const hasJacket = [2, 3, 4, 5, 7, 8, 9].includes(outId);

    // Брюки / юбка по ногам
    const legCol = isBlue ? '#1E3A8A' : '#090D16';
    ctx.strokeStyle = legCol;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, hipY); ctx.lineTo(-6 - swing, -3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, hipY); ctx.lineTo(6 + swing, -3); ctx.stroke();

    // Рубашка или пиджак
    ctx.fillStyle = hasJacket ? (isBlue ? '#1D4ED8' : '#111827') : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-14, shoulderY, 28, 40, 7);
    ctx.fill();

    // Белый вырез рубашки и галстук
    if (hasJacket) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-5, shoulderY); ctx.lineTo(5, shoulderY); ctx.lineTo(0, shoulderY + 18);
      ctx.closePath(); ctx.fill();
    }
    if (outId === 4 || isRedTie) {
      ctx.fillStyle = isRedTie ? '#DC2626' : '#0F172A';
      ctx.fillRect(-1.5, shoulderY + 3, 3, 15);
    }
    // Бронежилет и рация для ФСО (комплекты 2 и 7)
    if (isGuard) {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-13, shoulderY + 4, 26, 28);
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5;
      ctx.strokeRect(-13, shoulderY + 4, 26, 28);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(6, shoulderY + 8, 4, 7);
    }
    // Золотые часы на запястье (комплект 5)
    if (outId === 5) {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(f === 1 ? 12 : -16, hipY + 1, 5, 4);
    }
    // Очки (комплекты 1, 2, 4)
    if ([1, 2, 4].includes(outId)) {
      ctx.fillStyle = outId === 2 ? '#020617' : '#334155';
      ctx.fillRect(f === 1 ? 2 : -10, headY - 3, 8, 3.5);
    }

    ctx.restore();
  },
  drawWorldNpcWithNick: function(ctx, npc, drawY) {
    const f = npc.facing || 1;
    const isFem = npc.gender === 'female';
    const outId = Number(npc.outfit || 0);
    const sw = Math.sin(Date.now() * 0.006 + (npc.x || 0) * 0.05) * (npc.moving ? 8 : 0);

    ctx.save();
    ctx.translate(npc.x, drawY);

    // Тень
    ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 4, 0, 0, Math.PI * 2); ctx.fill();

    // Ноги
    const legCol = outId === 3 ? '#1E3A8A' : '#0F172A';
    ctx.strokeStyle = legCol;
    ctx.lineWidth = isFem ? 6 : 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-3.5, -42); ctx.lineTo(-4 - sw, -3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3.5, -42); ctx.lineTo(4 + sw, -3); ctx.stroke();

    // Юбка до голени для комплекта 6
    if (outId === 6) {
      ctx.fillStyle = '#090D16';
      ctx.beginPath();
      ctx.moveTo(-9, -44); ctx.lineTo(9, -44); ctx.lineTo(11, -14); ctx.lineTo(-11, -14);
      ctx.closePath(); ctx.fill();
    }

    // Торс (с женской талией и выраженным объёмом груди для девушек!)
    const topCol = outId === 0 ? (npc.coat || '#2563EB') : ([1, 6].includes(outId) ? '#FFFFFF' : (outId === 3 ? '#1D4ED8' : '#111827'));
    ctx.fillStyle = topCol;
    if (isFem) {
      ctx.beginPath();
      ctx.moveTo(-10, -76);
      ctx.lineTo(10, -76);
      ctx.lineTo(7, -58);
      ctx.lineTo(10, -42);
      ctx.lineTo(-10, -42);
      ctx.lineTo(-7, -58);
      ctx.closePath();
      ctx.fill();
      // Женский бюст с мягкой светотенью
      ctx.fillStyle = topCol;
      ctx.beginPath(); ctx.ellipse(f * 5, -66, 5.5, 4.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)'; ctx.lineWidth = 1; ctx.stroke();
    } else {
      ctx.beginPath(); ctx.roundRect(-11, -78, 22, 36, 5); ctx.fill();
    }
    // Рубашка и галстук
    if ([2, 3, 4, 5, 7, 8, 9].includes(outId)) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(-4, -76); ctx.lineTo(4, -76); ctx.lineTo(0, -60); ctx.closePath(); ctx.fill();
    }
    if ([4, 5, 9].includes(outId)) {
      ctx.fillStyle = (outId === 5 || outId === 9) ? '#DC2626' : '#0F172A';
      ctx.fillRect(-1.2, -74, 2.4, 13);
    }

    // Наручники на руках, если задержан
    if (npc.cuffed) {
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(f * 6, -46, 4, 0, Math.PI * 2); ctx.stroke();
    }

    // Голова и женские причёски (хвостик, косичка, распущенные, волнистые)
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, -88, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isFem ? '#78350F' : '#1C1917';
    ctx.beginPath(); ctx.arc(0, -90, 9.8, Math.PI, 0); ctx.fill();
    if (isFem) {
      const hs = npc.hairStyle || 'ponytail';
      if (hs === 'ponytail') {
        ctx.beginPath(); ctx.ellipse(-f * 9, -88, 4.5, 11, -f * 0.3, 0, Math.PI * 2); ctx.fill();
      } else if (hs === 'braid') {
        ctx.fillRect(-f * 8 - 2, -88, 4, 24);
      } else {
        ctx.fillRect(-10, -90, 4, 22);
        ctx.fillRect(6, -90, 4, 22);
      }
    }

    // Ник ИмяФамилия и статус наручников/розыска над головой
    ctx.font = 'bold 10.5px sans-serif';
    ctx.textAlign = 'center';
    const nickW = ctx.measureText(npc.name).width + 12;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath(); ctx.roundRect(-nickW * 0.5, -118, nickW, 16, 4); ctx.fill();
    ctx.fillStyle = outId > 0 ? '#4ADE80' : '#F8FAFC';
    ctx.fillText(npc.name, 0, -106);

    if (npc.cuffed || (npc.wanted || 0) > 0) {
      const stTxt = npc.cuffed ? 'В НАРУЧНИКАХ' : `РОЗЫСК ${npc.wanted}★`;
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-44, -134, 88, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 8.5px sans-serif';
      ctx.fillText(stTxt, 0, -124);
    }

    ctx.restore();
  },
  drawCleanFloor1Hall: function(ctx, w, h) {
    const gScene = window.VL_GOV_INTERIORS;
    const maxCam = Math.max(0, gScene.HALL_HEIGHT - h);
    const target = Math.max(0, Math.min(maxCam, gScene.hallPlayerY - h * 0.58));
    gScene.hallCameraY += (target - gScene.hallCameraY) * 0.16;

    ctx.save();
    ctx.translate(0, -gScene.hallCameraY);

    // Благородный тёплый мраморный пол (кремово-золотистый камень вместо сетки)
    const floorG = ctx.createLinearGradient(0, 200, 0, gScene.HALL_HEIGHT);
    floorG.addColorStop(0, '#E7E5E4');
    floorG.addColorStop(0.5, '#D6D3D1');
    floorG.addColorStop(1, '#A8A29E');
    ctx.fillStyle = floorG;
    ctx.fillRect(0, 0, w, gScene.HALL_HEIGHT);

    // Аккуратные мраморные плиты с золотистой расшивкой
    ctx.strokeStyle = 'rgba(120, 113, 108, 0.24)';
    ctx.lineWidth = 1;
    for (let fy = 215; fy < gScene.HALL_HEIGHT; fy += 72) {
      ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(w, fy); ctx.stroke();
    }
    for (let fx = 0; fx < w; fx += 96) {
      ctx.beginPath(); ctx.moveTo(fx, 215); ctx.lineTo(fx, gScene.HALL_HEIGHT); ctx.stroke();
    }

    // Статусные стены холла (изумрудно-кремово-золотой дизайн)
    gScene.drawDesignerWalls(ctx, w, 0, 215);
    [w * 0.24, w * 0.5, w * 0.76].forEach(lx => gScene.drawGrandChandelier(ctx, lx, 16));

    // Красные ковровые дорожки к приёмной стойке
    const cx = w * 0.5;
    [cx - 82, cx + 82].forEach(rx => {
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(rx - 26, 225, 52, 735);
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
      ctx.strokeRect(rx - 26, 225, 52, 735);
    });
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(150, 232, w - 300, 44);
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
    ctx.strokeRect(150, 232, w - 300, 44);
    // Дверь «РАЗДЕВАЛКА И СКЛАД» с чёткой табличкой без обрезания
    VL_PLAZA_INTERIORS.drawWhiteModernDoor(ctx, 42, 105, 74, 110, 'РАЗДЕВАЛКА', true);

    // Слева — Лестница, справа — Лифт (с аккуратными табличками)
    const stX = cx - 245;
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(stX + s * 10, 145 + s * 13, 86 - s * 10, 13);
    }
    ctx.fillStyle = '#064E3B'; ctx.fillRect(stX - 4, 116, 94, 18);
    ctx.fillStyle = '#FACC15'; ctx.font = 'bold 8.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ЛЕСТНИЦА [E]', stX + 43, 128);

    const liftX = cx + 160;
    ctx.fillStyle = '#334155'; ctx.fillRect(liftX, 102, 82, 113);
    ctx.fillStyle = '#94A3B8'; ctx.fillRect(liftX + 6, 108, 33, 107); ctx.fillRect(liftX + 43, 108, 33, 107);
    ctx.fillStyle = '#064E3B'; ctx.fillRect(liftX - 4, 82, 90, 18);
    ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 8.5px sans-serif';
    ctx.fillText('ЛИФТ (1-4 ЭТ.) [E]', liftX + 41, 94);

    // Центральная стойка приёма граждан
    VL_PLAZA_INTERIORS.drawBusinessWoman(ctx, cx - 42, 182);
    VL_BANK_STREET.drawBanker(ctx, cx + 42, 182);
    ctx.fillStyle = '#064E3B';
    ctx.beginPath(); ctx.roundRect(cx - 125, 165, 250, 50, 6); ctx.fill();
    ctx.fillStyle = '#FACC15'; ctx.fillRect(cx - 125, 165, 250, 5);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9.5px sans-serif';
    ctx.fillText('ПРИЁМНАЯ ПРАВИТЕЛЬСТВА ПК [E]', cx, 195);

    // Входная зона: гардероб слева, герб Приморья справа, металлорамки и охрана ФСО
    ctx.fillStyle = '#78350F'; ctx.fillRect(28, 935, 135, 120);
    ctx.fillStyle = '#064E3B'; ctx.fillRect(36, 915, 118, 17);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px sans-serif';
    ctx.fillText('ГАРДЕРОБ', 95, 927);

    ctx.fillStyle = '#ECFDF5'; ctx.fillRect(w - 175, 935, 145, 120);
    ctx.strokeStyle = '#D97706'; ctx.lineWidth = 2.5; ctx.strokeRect(w - 175, 935, 145, 120);
    if (window.VL_GOV_STREET) VL_GOV_STREET.drawPrimoryeEmblem(ctx, w - 102, 995);

    [cx - 65, cx + 65].forEach(gx => gScene.drawMetalDetectorGate(ctx, gx, 965, false));
    VL_BANK_STREET.drawGlassDoor(ctx, cx - 40, gScene.HALL_HEIGHT - 68, 80, 68, 'ВЫХОД НА ПЛОЩАДЬ [E]', '#15803D');

    ctx.restore();
  },
  renderGovDatabaseApp: function() {
    this.ensureCleanState();
    const q = this.dbSearch.toLowerCase().trim();
    const allPeople = this.getAllWorldPeople().filter(p => !q || p.name.toLowerCase().includes(q));
    const sel = allPeople.find(p => p.uid === this.dbSelectedUid) || allPeople[0] || null;
    if (sel) this.dbSelectedUid = sel.uid;

    return `
      <div style="display:flex;flex-direction:column;height:100%;gap:8px;font-size:12px">
        <div style="display:flex;gap:8px">
          <input value="${this.dbSearch}" placeholder="Поиск гражданина по Имени и Фамилии..." oninput="VL_GOV_FIX.dbSearch=this.value;VL_UI.renderModals()" style="flex:1;padding:7px 10px;border-radius:7px;border:none;background:#1E293B;color:#FFF">
        </div>
        <div style="display:grid;grid-template-columns:220px 1fr;gap:10px;flex:1;overflow:hidden">
          <div class="ph-list" style="background:#090D16;padding:6px;border-radius:8px;border:1px solid #334155">
            ${allPeople.map(p => `
              <div onclick="VL_GOV_FIX.dbSelectedUid='${p.uid}';VL_UI.renderModals()" style="padding:6px 8px;border-radius:6px;cursor:pointer;background:${sel && sel.uid === p.uid ? '#0284C7' : '#1E293B'};margin-bottom:4px">
                <b>${p.name}</b><br>
                <small style="color:#CBD5E1">${p.rank > 0 ? 'Правительство (' + p.rank + ' ранг)' : 'Гражданин'} • ${p.wanted || 0}★</small>
              </div>
            `).join('')}
          </div>
          ${!sel ? '<div style="color:#94A3B8">Гражданин не найден</div>' : `
            <div style="background:#1E293B;padding:12px;border-radius:8px;display:flex;flex-direction:column;gap:8px">
              <div style="font-size:15px;font-weight:900;color:#38BDF8">Досье: ${sel.name}</div>
              <div>Статус: <b>${sel.rank > 0 ? 'Сотрудник Правительства ПК (Ранг ' + sel.rank + ')' : 'Гражданин РФ'}</b></div>
              <div>Уровень розыска: <b style="color:${(sel.wanted || 0) > 0 ? '#EF4444' : '#4ADE80'}">${sel.wanted || 0} из 5 ★</b> ${sel.wantedReason ? '(' + sel.wantedReason + ')' : ''}</div>
              <div style="background:#0F172A;padding:8px;border-radius:7px;display:flex;flex-direction:column;gap:6px">
                <b>Управление розыском (База МВД / Правительства):</b>
                <div style="display:flex;gap:6px">
                  <select id="db-wanted-stars" style="padding:5px;border-radius:5px">
                    <option value="0">0★ (Снять розыск)</option>
                    <option value="1">1★</option><option value="2">2★</option><option value="3">3★</option><option value="4">4★</option><option value="5">5★</option>
                  </select>
                  <input id="db-wanted-reason" placeholder="Причина розыска (например: ст. 318 УК РФ)" style="flex:1;padding:5px;border-radius:5px">
                </div>
                <button class="btn-blue" onclick="VL_GOV_FIX.applyDbWanted('${sel.uid}')">Применить розыск</button>
              </div>
              ${sel.rank > 0 ? `<button class="btn-red" onclick="VL_GOV_FIX.fireMemberInstant('${sel.uid}', 'уволен через Базу Данных Правительства')">Уволить из организации</button>` : ''}
            </div>
          `}
        </div>
      </div>`;
  },

  applyDbWanted: function(uid) {
    const p = this.getAllWorldPeople().find(x => x.uid === uid);
    if (!p) return;
    const stars = Number(document.getElementById('db-wanted-stars').value || 0);
    const reason = (document.getElementById('db-wanted-reason').value || '').trim();
    p.wanted = stars;
    p.wantedReason = stars > 0 ? (reason || 'По ориентировке Правительства') : '';
    if (window.VL_CRMP_CHAT) {
      VL_CRMP_CHAT.addMessage('dept', `<span style="color:#38BDF8;font-weight:800">[D] База данных: Гражданину ${p.name} установлен розыск ${stars}★ (${p.wantedReason || 'розыск снят'}).</span>`);
    }
    if (window.VL_UI) {
      VL_UI.showToast(`База данных обновлена: ${p.name} (${stars}★)`);
      VL_UI.renderModals();
    }
  }
};
(function() {
  VL_GOV_FIX.ensureCleanState();

  // 1. Конвой задержанного в наручниках за игроком в реальном времени
  setInterval(function() {
    const loc = (VL_STATE && VL_STATE.location) || '';
    VL_GOV_FIX.getAllWorldPeople().forEach(npc => {
      if (npc.following && npc.cuffed) {
        npc.loc = loc;
        const targetX = VL_STATE.player.x - (VL_STATE.player.facing || 1) * 38;
        npc.x += (targetX - npc.x) * 0.14;
        npc.facing = VL_STATE.player.facing || 1;
        if (loc === 'government_floor_1' && window.VL_GOV_INTERIORS) {
          npc.y += (VL_GOV_INTERIORS.hallPlayerY - npc.y) * 0.14;
        } else if (loc === 'government_street' && window.VL_GOV_STREET) {
          npc.y += (VL_GOV_STREET.worldPlayerY - npc.y) * 0.14;
        }
      }
    });
  }, 30);

  // 2. Переопределение 1-го этажа без чёрного экрана + отрисовка всех НПС с никами и 9 комплектов формы
  if (window.VL_GOV_INTERIORS) {
    VL_GOV_INTERIORS.drawFloor1Hall = function(ctx, w, h) {
      VL_GOV_FIX.drawCleanFloor1Hall(ctx, w, h);
    };
  }

  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const loc = (VL_STATE && VL_STATE.location) || '';
    const w = window.innerWidth, h = window.innerHeight;

    origDrawPerson(ctx, x, y, scale);

    // Отрисовка рабочей формы на персонаже игрока без чёрного экрана
    if (VL_STATE.govOnDuty && VL_STATE.govOutfitId) {
      const py = (loc === 'government_floor_1' && window.VL_GOV_INTERIORS && !VL_GOV_INTERIORS.activeRoom)
        ? (VL_GOV_INTERIORS.hallPlayerY - VL_GOV_INTERIORS.hallCameraY)
        : (loc === 'government_street' && window.VL_GOV_STREET ? (VL_GOV_STREET.worldPlayerY - VL_GOV_STREET.cameraY) : y);
      VL_GOV_FIX.drawUniformOnPlayer(ctx, x, py, scale);
    }

    // Отрисовка всех сотрудников и живых граждан с никами ИмяФамилия на текущей локации
    const people = VL_GOV_FIX.getPeopleOnCurrentLocation();
    if (people.length > 0 && !(window.VL_GOV_INTERIORS && VL_GOV_INTERIORS.activeRoom)) {
      ctx.save();
      if (loc === 'government_floor_1' && window.VL_GOV_INTERIORS) ctx.translate(0, -VL_GOV_INTERIORS.hallCameraY);
      if (loc === 'government_street' && window.VL_GOV_STREET) ctx.translate(0, -VL_GOV_STREET.cameraY);
      people.forEach(npc => {
        const ny = (loc === 'government_floor_1' || loc === 'government_street') ? (npc.y || 480) : (h * 0.74 + 12);
        VL_GOV_FIX.drawWorldNpcWithNick(ctx, npc, ny);
      });
      ctx.restore();
    }
  };
  // 3. Скрываем кнопки организации у обычных граждан без фракции + центрируем меню «Организация» + База данных в ПК
  const origRenderModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    const m = VL_STATE.ui.activeModal;

    if (m === 'gov_wardrobe_modal') {
      const inForm = !!VL_STATE.govOnDuty;
      document.getElementById('vl-modal-layer').innerHTML = `
        <div class="win-box" style="width:410px;text-align:center">
          <div class="win-head"><span>Раздевалка Правительства ПК</span><button class="win-x" onclick="VL_UI.toggleModal('gov_wardrobe_modal')">${VL_ICONS.closeX}</button></div>
          <p style="font-size:13px;color:#CBD5E1;margin-bottom:14px">${inForm ? 'Вы находитесь на рабочей смене в форме.' : 'Желаете переодеться в рабочую форму и начать рабочий день?'}</p>
          <button class="${inForm ? 'btn-red' : 'btn-green'}" style="width:100%;padding:10px;font-weight:800" onclick="VL_GOV_FIX.toggleWardrobeDuty()">
            ${inForm ? 'Переодеться в гражданскую одежду и закончить рабочий день' : 'Переодеться в рабочую форму и начать рабочий день'}
          </button>
        </div>`;
      return;
    }

    origRenderModals();

    // Убираем кнопки организации из [Q] у обычного гражданина без фракции!
    if (m === 'radial' && !VL_GOV_FIX.isPlayerInGov()) {
      document.querySelectorAll('.rad-sec').forEach(btn => {
        if (btn.textContent.includes('МЕНЮ ОРГ') || btn.textContent.includes('Организация')) {
          btn.outerHTML = '<div class="rad-sec rad-bottom empty">Пусто</div>';
        }
      });
    }

    // Добавляем приложение «База данных» в Рабочий Компьютер Правительства
    if (m === 'gov_pc_modal') {
      const topBar = document.querySelector('#vl-modal-layer div[style*="gap:8px"]');
      if (topBar && !document.getElementById('btn-gov-pc-db')) {
        topBar.insertAdjacentHTML('beforeend', `<button id="btn-gov-pc-db" class="btn-blue" onclick="VL_GOV_FIX.openPcDb()">База данных</button>`);
      }
      if (VL_GOV_FIX.pcDbActive) {
        const bodyCard = document.querySelector('#vl-modal-layer div[style*="flex:1;background:rgba(15,23,42"]');
        if (bodyCard) {
          bodyCard.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:10px"><b style="color:#38BDF8">ЕДИНАЯ БАЗА ДАННЫХ ПРАВИТЕЛЬСТВА И МВД</b><button class="btn-gray" style="padding:4px 10px" onclick="VL_GOV_FIX.pcDbActive=false;VL_UI.renderModals()">На главный экран ПК</button></div>` + VL_GOV_FIX.renderGovDatabaseApp();
        }
      }
    }
  };

  VL_GOV_FIX.openPcDb = function() {
    this.pcDbActive = true;
    VL_UI.renderModals();
  };

  // Гарантированный показ КРМП-чата поверх всех слоёв (z-index: 9000)
  setTimeout(function() {
    if (window.VL_CRMP_CHAT) {
      VL_CRMP_CHAT.ensureDom();
      const wrap = document.getElementById('vl-crmp-chat-wrap');
      if (wrap) wrap.style.zIndex = '9000';
      VL_CRMP_CHAT.renderChatBox();
    }
  }, 200);
})();
