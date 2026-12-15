(function() {
  Game.hasMilitaryId = Game.hasMilitaryId || false;
  Game.workBook = Game.workBook || [];
  Game.govBanDays = Game.govBanDays || 0;

  function ensureWorkBookDoc() {
    if (!Array.isArray(Game.items)) return;
    if (!Game.items.some(i => i.id === 'workbook')) {
      Game.items.push({ id: 'workbook', name: 'Трудовая книжка', icon: '📘', type: 'doc' });
    }
  }

  Game.addWorkRecord = function(org, role, action) {
    ensureWorkBookDoc();
    const dd = String(Game.day).padStart(2, '0'), mm = String(Game.month).padStart(2, '0');
    Game.workBook.push({
      date: `${dd}.${mm}.${Game.year}`,
      org, role, action
    });
    if (Game.save) Game.save();
  };

  // Автоматическая запись в Трудовую книжку при устройстве и увольнении из РЖД
  const origRzdHire = Game.rzdHire;
  Game.rzdHire = function() {
    if (origRzdHire) origRzdHire();
    Game.addWorkRecord('ДВЖД ОАО «РЖД»', Game.rzd ? Game.rzd.rank : 'Машинист', 'Принят на работу');
  };

  const origRzdFire = Game.rzdFire;
  Game.rzdFire = function() {
    const byArticle = Game.rzd && (Game.rzd.reprimands || 0) >= 3;
    if (origRzdFire) origRzdFire();
    if (byArticle) {
      Game.govBanDays = 7;
      Game.addWorkRecord('ДВЖД ОАО «РЖД»', 'Машинист', 'Уволен по статье (3/3 выговора • бан госслужбы 7 дн.)');
    } else {
      Game.addWorkRecord('ДВЖД ОАО «РЖД»', 'Машинист', 'Уволен по собственному желанию');
    }
  };
  Game.renderWorkBook = function() {
    ensureWorkBookDoc();
    const rows = Game.workBook.length ? Game.workBook.map((r, i) => `
      <div style="border-bottom:1px dashed #94a3b8;padding:5px 0;font-size:11px;">
        <b>№${i + 1} • ${r.date}</b> — ${r.org}<br>
        Должность: <b>${r.role}</b> • <i>${r.action}</i>
      </div>`).join('') : '<div style="color:#475569;font-size:11px;padding:10px 0;">Записей о трудовом стаже пока нет.</div>';

    Game.openModal(`<div style="background:linear-gradient(135deg,#dbeafe,#bfdbfe);color:#0f172a;width:490px;max-width:95vw;border-radius:12px;padding:16px;border:3px solid #1e3a8a;font-family:Times New Roman,serif;">
      <div style="text-align:center;font-weight:bold;font-size:13px;color:#1e3a8a;border-bottom:1.5px solid #1e3a8a;padding-bottom:6px;margin-bottom:8px;">ТРУДОВАЯ КНИЖКА • ТК-IV № 4829104</div>
      <div style="font-size:11px;margin-bottom:8px;">Владелец: <b>БАРБАРИС ДЁСА ГРИГОРЬЕВИЧ</b> (31.05.2006 г.р.)</div>
      <div style="background:#f8fafc;border:1px solid #93c5fd;border-radius:8px;padding:8px 10px;max-height:220px;overflow-y:auto;font-family:sans-serif;">${rows}</div>
      <div style="margin-top:10px;text-align:right;"><button onclick="Game.openInventory()" style="background:#1e3a8a;color:#fff;border:none;padding:6px 14px;border-radius:6px;cursor:pointer;font-family:sans-serif;">Закрыть</button></div>
    </div>`);
  };

  Game.renderMilitaryId = function() {
    Game.openModal(`<div style="background:linear-gradient(135deg,#7f1d1d,#991b1b);color:#fff;width:460px;max-width:95vw;border-radius:12px;padding:16px;border:2.5px solid #fca5a5;font-family:Times New Roman,serif;">
      <div style="text-align:center;font-weight:bold;font-size:13px;color:#fef08a;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:6px;margin-bottom:10px;">МИНИСТЕРСТВО ОБОРОНЫ РФ • ВОЕННЫЙ БИЛЕТ</div>
      <div style="background:#f8fafc;color:#0f172a;border-radius:8px;padding:12px;font-size:12px;line-height:1.55;">
        <div>ФИО: <b>БАРБАРИС ДЁСА ГРИГОРЬЕВИЧ</b></div>
        <div>Военный комиссариат: <b>ВК г. Владивостока Приморского края</b></div>
        <div>Категория годности: <b style="color:#16a34a;">А — Годен к военной службе</b></div>
        <div>Воинское звание: <b>Рядовой запаса</b></div>
      </div>
      <div style="margin-top:10px;text-align:right;"><button onclick="Game.openInventory()" style="background:#fff;color:#7f1d1d;border:none;padding:6px 14px;border-radius:6px;font-weight:800;cursor:pointer;font-family:sans-serif;">Закрыть</button></div>
    </div>`);
  };

  const prevDocRender = Game.renderDocument;
  Game.renderDocument = function(docId) {
    if (docId === 'workbook') return Game.renderWorkBook();
    if (docId === 'military_id') return Game.renderMilitaryId();
    if (prevDocRender) prevDocRender(docId);
  };
  Game.obtainMilitaryId = function() {
    if (Game.hasMilitaryId) return Game.notify('У вас уже есть Военный билет!');
    if ((Game.health || 100) < 75 || Game.hasCold) {
      return Game.notify('⛔ Для получения военного билета нужно быть здоровым (≥75% ХП и без простуды)!');
    }
    Game.hasMilitaryId = true;
    if (!Game.items.some(i => i.id === 'military_id')) {
      Game.items.push({ id: 'military_id', name: 'Военный билет', icon: '🎖️', type: 'doc' });
    }
    ensureWorkBookDoc();
    if (Game.save) Game.save();
    Game.notify('🎖️ Военный билет и Трудовая книжка выданы в Военкомате Владивостока!');
  };

  let milBtnOn = false, lastBanDay = Game.day;
  Game.onTickHooks.push(function() {
    ensureWorkBookDoc();
    if (Game.day !== lastBanDay) {
      lastBanDay = Game.day;
      if (Game.govBanDays > 0) Game.govBanDays--;
    }
    const nearVoenkomat = Game.location === 'police' && Math.abs(Game.x - 260) < 85 && !Game.hasMilitaryId;
    if (nearVoenkomat && !milBtnOn) {
      milBtnOn = true;
      Game.addButton({ id: 'get_military_btn', icon: '🎖️', label: 'Военкомат (Воен. билет)', color: 'green', onClick: () => Game.obtainMilitaryId() });
    } else if (!nearVoenkomat && milBtnOn) {
      milBtnOn = false;
      Game.removeButton('get_military_btn');
    }
  });
})();
