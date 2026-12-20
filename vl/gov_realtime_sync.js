(function() {
  'use strict';

  function ensureFiredTracking() {
    if (!window.VL_STATE || !VL_STATE.govOrg) return;
    if (!Array.isArray(VL_STATE.govOrg.firedNames)) {
      VL_STATE.govOrg.firedNames = [];
    }
  }

  // 1. Убираем воскрешение уволенных сотрудников в unifyMembersList
  if (window.VL_GOV_PC_OS && typeof VL_GOV_PC_OS.unifyMembersList === 'function') {
    const origUnify = VL_GOV_PC_OS.unifyMembersList.bind(VL_GOV_PC_OS);
    VL_GOV_PC_OS.unifyMembersList = function() {
      ensureFiredTracking();
      const list = origUnify();
      const fired = VL_STATE.govOrg.firedNames || [];
      VL_STATE.govOrg.members = list.filter(m => m && !fired.includes(m.name));
      return VL_STATE.govOrg.members;
    };
  }

  // 2. Увольнение в реальном времени: удаление из списка, сброс формы на гражданскую и запрет возврата
  if (window.VL_GOV_FIX) {
    VL_GOV_FIX.fireMemberInstant = function(uid, reasonText) {
      VL_GOV_FIX.ensureCleanState();
      ensureFiredTracking();
      const org = VL_STATE.govOrg;
      const idx = org.members.findIndex(x => x && x.uid === uid);
      if (idx === -1) return;

      const m = org.members[idx];
      org.members.splice(idx, 1);
      if (!m.isPlayer && !org.firedNames.includes(m.name)) {
        org.firedNames.push(m.name);
      }

      if (m.isPlayer) {
        VL_STATE.govRank = 0;
        VL_STATE.govOnDuty = false;
        VL_STATE.govOutfitId = 0;
      } else {
        m.rank = 0;
        m.onDuty = false;
        m.outfit = 0;
        m.tag = '';
        m.dept = 'Отсутствует';
        if (!VL_STATE.liveCitizens.some(c => c.uid === m.uid || c.name === m.name)) {
          VL_STATE.liveCitizens.push({
            uid: m.uid,
            name: m.name,
            gender: m.gender || 'male',
            hairStyle: m.hairStyle || 'ponytail',
            outfit: 0,
            rank: 0,
            onDuty: false,
            loc: m.loc || 'government_floor_1',
            room: m.room || null,
            x: m.x || 450,
            y: m.y || 360,
            facing: m.facing || 1,
            coat: '#334155',
            wanted: 0,
            wantedReason: '',
            cuffed: false,
            following: false
          });
        }
      }

      if (window.VL_GOV_PC_OS && VL_GOV_PC_OS.selectedMemberUid === uid) {
        VL_GOV_PC_OS.selectedMemberUid = org.members[0] ? org.members[0].uid : null;
      }
      if (window.VL_CRMP_CHAT) {
        VL_CRMP_CHAT.addRadioRedSystem(`Сотрудник ${m.name} уволен (${reasonText || 'решение руководства'}). Форма и рация изъяты.`);
        VL_CRMP_CHAT.renderChatBox();
      }
      if (window.VL_UI) {
        VL_UI.showToast(`${m.name} уволен и переодет в гражданскую одежду.`);
        VL_UI.renderModals();
      }
    };
    // 3. Приём гражданина в реальном времени через круговое меню [Q] -> «Организация» -> «Принять в орг.»
    VL_GOV_FIX.hireCitizenInstant = function(uid) {
      VL_GOV_FIX.ensureCleanState();
      ensureFiredTracking();
      const org = VL_STATE.govOrg;
      const cIdx = (VL_STATE.liveCitizens || []).findIndex(x => x && x.uid === uid);
      if (cIdx === -1) {
        if (window.VL_UI) VL_UI.showToast('Гражданин уже принят или не найден на локации.');
        return;
      }

      const c = VL_STATE.liveCitizens[cIdx];
      VL_STATE.liveCitizens.splice(cIdx, 1);
      org.firedNames = org.firedNames.filter(n => n !== c.name);

      const r1 = org.ranks.find(r => r.level === 1);
      const parts = c.name.split(' ');
      const newMember = {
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
        loc: c.loc || (VL_STATE && VL_STATE.location) || 'government_floor_1',
        room: c.room || null,
        x: c.x || 460,
        y: c.y || 340,
        facing: c.facing || 1
      };
      org.members.push(newMember);

      if (window.VL_GOV_TOTAL) {
        VL_GOV_TOTAL.selectedRadialTargetUid = newMember.uid;
      }
      if (window.VL_CRMP_CHAT) {
        VL_CRMP_CHAT.addRadioRedSystem(`Гражданин ${c.name} принят в Правительство Приморского края на 1 ранг!`);
      }
      if (window.VL_UI) {
        VL_UI.showToast(`${c.name} принят в Правительство и переодет в форму 1-го ранга!`);
        VL_UI.renderModals();
      }
    };
  }
  // 4. Гарантированная привязка кнопки «Принять в орг.» / «Уволить из орг.» в круговом меню
  if (window.VL_GOV_TOTAL) {
    const origRadialAction = VL_GOV_TOTAL.radialAction.bind(VL_GOV_TOTAL);
    VL_GOV_TOTAL.radialAction = function(type) {
      if (type === 'hire_fire') {
        const target = this.getVisiblePeopleHere().find(p => p.uid === this.selectedRadialTargetUid);
        if (!target) {
          if (window.VL_UI) VL_UI.showToast('Сначала выберите человека в центре меню!');
          return;
        }
        if ((target.rank || 0) > 0) {
          VL_GOV_FIX.fireMemberInstant(target.uid, 'уволен руководителем');
        } else {
          VL_GOV_FIX.hireCitizenInstant(target.uid);
        }
        return;
      }
      origRadialAction(type);
    };
  }
})();
