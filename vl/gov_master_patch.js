(function() {
  'use strict';

  function syncPlayerRecord() {
    if (!window.VL_STATE) return null;
    if (window.VL_GOV_FIX && VL_GOV_FIX.ensureCleanState) {
      VL_GOV_FIX.ensureCleanState();
    }
    const org = VL_STATE.govOrg;
    if (!org || !Array.isArray(org.members)) return null;

    let pl = org.members.find(m => m && m.isPlayer);
    const legacyRank = Number(VL_STATE.govRank || (org.playerRank) || 0);

    if (!pl && legacyRank > 0) {
      const p = VL_STATE.player || {};
      const fullName = `${p.firstName || 'Денис'} ${p.lastName || 'Вишневский'}`;
      pl = {
        uid: 'player_gov_uid',
        isPlayer: true,
        name: fullName,
        firstName: p.firstName || 'Денис',
        lastName: p.lastName || 'Вишневский',
        gender: 'male',
        rank: legacyRank,
        warns: 0,
        tag: '',
        dept: 'Аппарат Правительства',
        outfit: 5,
        onDuty: !!VL_STATE.govOnDuty
      };
      org.members.unshift(pl);
    }
    if (pl && pl.rank <= 0) {
      const idx = org.members.indexOf(pl);
      if (idx !== -1) org.members.splice(idx, 1);
      return null;
    }
    return pl || null;
  }
  // 1. Гарантируем наличие методов VL_GOV_ORG до и после загрузки всех скриптов
  if (!window.VL_GOV_ORG) window.VL_GOV_ORG = {};
  VL_GOV_ORG.getPlayerMember = function() {
    return syncPlayerRecord();
  };
  VL_GOV_ORG.getRankTitle = function(lvl) {
    syncPlayerRecord();
    const r = (VL_STATE.govOrg && VL_STATE.govOrg.ranks || []).find(x => x.level === Number(lvl));
    return r ? r.title : `Ранг ${lvl}`;
  };
  VL_GOV_ORG.hasPerm = function(lvl, permKey) {
    syncPlayerRecord();
    const n = Number(lvl || 0);
    const ranks = (VL_STATE.govOrg && VL_STATE.govOrg.ranks) || [];
    if (n >= ranks.length && n > 0) return true;
    const r = ranks.find(x => x.level === n);
    return !!(r && r.perms && r.perms[permKey]);
  };

  // 2. Прямое управление фракцией из Админ-панели (Назначить лидером / Принять / Назначить ранг / Уволить)
  window.VL_GOV_ADMIN = {
    setPlayerRank: function(newRank) {
      if (!window.VL_STATE) return;
      if (window.VL_GOV_FIX && VL_GOV_FIX.ensureCleanState) VL_GOV_FIX.ensureCleanState();
      const org = VL_STATE.govOrg;
      const lvl = Number(newRank || 0);

      if (lvl <= 0) {
        org.members = org.members.filter(m => !m.isPlayer);
        VL_STATE.govRank = 0;
        VL_STATE.govOnDuty = false;
        VL_STATE.govOutfitId = 0;
        if (window.VL_UI) VL_UI.showToast('Вы уволены из Правительства Приморского края.');
      } else {
        let pl = org.members.find(m => m.isPlayer);
        const p = VL_STATE.player || {};
        const fullName = `${p.firstName || 'Денис'} ${p.lastName || 'Вишневский'}`;
        if (!pl) {
          pl = {
            uid: 'player_gov_uid',
            isPlayer: true,
            name: fullName,
            firstName: p.firstName || 'Денис',
            lastName: p.lastName || 'Вишневский',
            gender: 'male',
            rank: lvl,
            warns: 0,
            tag: lvl >= 10 ? 'ГУБЕРНАТОР' : '',
            dept: 'Аппарат Правительства',
            outfit: 5,
            onDuty: !!VL_STATE.govOnDuty
          };
          org.members.unshift(pl);
        } else {
          pl.rank = lvl;
          if (lvl >= 10 && !pl.tag) pl.tag = 'ГУБЕРНАТОР';
        }
        VL_STATE.govRank = lvl;
        const rMeta = org.ranks.find(r => r.level === lvl);
        if (VL_STATE.govOnDuty && rMeta) {
          VL_STATE.govOutfitId = rMeta.outfit || 1;
        }
        if (window.VL_UI) VL_UI.showToast(`Назначен ранг: ${rMeta ? rMeta.title : lvl} (${lvl}/10)`);
      }
      if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.renderChatBox();
      if (window.VL_PHONE && VL_PHONE.isOpen) VL_PHONE.render();
    }
  };
  // 3. Железная защита от чёрного экрана при переодевании в рабочую форму
  if (window.VL_CHAR && typeof VL_CHAR.drawPerson === 'function') {
    const prevDraw = VL_CHAR.drawPerson.bind(VL_CHAR);
    VL_CHAR.drawPerson = function(ctx, x, y, scale) {
      const loc = (window.VL_STATE && VL_STATE.location) || '';
      const w = window.innerWidth, h = window.innerHeight;

      if (loc === 'government_street' && window.VL_GOV_STREET) {
        VL_GOV_STREET.render(ctx, w, h);
      } else if (loc.startsWith('government_floor_') && window.VL_GOV_INTERIORS) {
        const fl = Number(loc.replace('government_floor_', ''));
        if (VL_GOV_INTERIORS.activeRoom) {
          VL_GOV_INTERIORS.drawCabinetInterior(ctx, w, h, VL_GOV_INTERIORS.activeRoom);
        } else if (fl === 1 && window.VL_GOV_FIX) {
          VL_GOV_FIX.drawCleanFloor1Hall(ctx, w, h);
        } else if (fl === 1) {
          VL_GOV_INTERIORS.drawFloor1Hall(ctx, w, h);
        } else {
          VL_GOV_INTERIORS.drawCorridorFloor(ctx, w, h, fl);
        }
      } else if (loc === 'government_roof' && window.VL_GOV_INTERIORS) {
        VL_GOV_INTERIORS.drawRoofScene(ctx, w, h);
      }

      prevDraw(ctx, x, y, scale);

      if (loc === 'government_floor_1' && window.VL_GOV_INTERIORS && !VL_GOV_INTERIORS.activeRoom) {
        VL_GOV_INTERIORS.drawFloor1Foreground(ctx, w);
      }
    };
  }
  // 4. Кнопки «МЕНЮ ОРГ» и «Организация» в круговом меню [Q] + панель управления в Админке
  if (window.VL_UI && typeof VL_UI.renderModals === 'function') {
    const prevModals = VL_UI.renderModals.bind(VL_UI);
    VL_UI.renderModals = function() {
      prevModals();
      const m = VL_STATE.ui.activeModal;
      const pl = syncPlayerRecord();

      if (m === 'radial' && pl && pl.rank > 0) {
        const rightSlot = document.querySelector('.rad-right');
        const bottomSlot = document.querySelector('.rad-bottom');
        if (rightSlot && !rightSlot.textContent.includes('Рабочий Компьютер')) {
          rightSlot.outerHTML = `<button class="rad-sec rad-right" style="border-color:#38BDF8;background:#0369A1" onclick="VL_STATE.ui.activeModal='gov_org_menu';VL_UI.renderModals()"><span>МЕНЮ ОРГ</span></button>`;
        }
        if (bottomSlot && !bottomSlot.textContent.includes('Меню дома')) {
          bottomSlot.outerHTML = `<button class="rad-sec rad-bottom" style="border-color:#FACC15;background:#854D0E" onclick="VL_STATE.ui.activeModal='gov_org_radial';VL_UI.renderModals()"><span>Организация</span></button>`;
        }
      }
    };
  }

  if (window.VL_PHONE && typeof VL_PHONE.renderAdmin === 'function') {
    const prevAdmin = VL_PHONE.renderAdmin.bind(VL_PHONE);
    VL_PHONE.renderAdmin = function() {
      const baseHtml = prevAdmin();
      const pl = syncPlayerRecord();
      const curRank = pl ? pl.rank : 0;
      const govAdminCard = `
        <div class="ph-card col" style="border:1px solid #38BDF8;background:rgba(2,132,199,0.2)">
          <b>Оф. организации (Правительство ПК)</b>
          <div style="font-size:11px;color:#BAE6FD;margin:2px 0">Текущий статус: ${curRank > 0 ? 'Ранг ' + curRank + '/10' : 'Гражданин (не во фракции)'}</div>
          <div class="ph-row-btns">
            <button class="ph-sm-green" onclick="VL_GOV_ADMIN.setPlayerRank(10)">Назначить лидером</button>
            <button class="ph-sm-green" onclick="VL_GOV_ADMIN.setPlayerRank(1)">Принять (1 ранг)</button>
            <button class="ph-sm-red" onclick="VL_GOV_ADMIN.setPlayerRank(0)">Уволить</button>
          </div>
          <div class="ph-row-btns" style="margin-top:4px">
            <input id="adm-gov-rank-inp" type="number" min="1" max="10" value="${curRank || 5}" style="width:65px">
            <button class="ph-sm-gray" onclick="VL_GOV_ADMIN.setPlayerRank(document.getElementById('adm-gov-rank-inp').value)">Назначить ранг</button>
          </div>
        </div>`;
      return baseHtml.replace('<div class="ph-list">', '<div class="ph-list">' + govAdminCard);
    };
  }
  // 5. Надёжное открытие КРМП-чата по клавише T (русская Е)
  window.addEventListener('keydown', function(e) {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.code === 'KeyT' && window.VL_CRMP_CHAT) {
      e.preventDefault();
      e.stopImmediatePropagation();
      VL_CRMP_CHAT.openInput();
      const wrap = document.getElementById('vl-crmp-chat-wrap');
      if (wrap) wrap.style.zIndex = '9995';
    }
  }, true);

  setTimeout(function() {
    syncPlayerRecord();
    if (window.VL_CRMP_CHAT) {
      VL_CRMP_CHAT.ensureDom();
      const wrap = document.getElementById('vl-crmp-chat-wrap');
      if (wrap) wrap.style.zIndex = '9995';
      VL_CRMP_CHAT.renderChatBox();
    }
  }, 150);
})();
