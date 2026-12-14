(function() {
  Game.rzd = Game.rzd || {
    hired: false,
    rank: 'Машинист',
    tripsDone: 0,
    reprimands: 0,
    reprimandLog: [],
    weekTrips: 0,
    fines: [],
    selectedRouteId: 'vl_khab',
    onShift: false,
    kpkLoggedIn: false,
    toPassed: false,
    trainHealth: 98,
    crewReady: 'Не готовы',
    driverAdmitted: 'Не допущено'
  };

  Game.rzdRoutes = [
    {
      id: 'vl_khab',
      title: 'Владивосток — Хабаровск-1 — Владивосток',
      pay: 65000,
      distKm: 1532,
      passengers: 680,
      durationText: '11 ч. 40 мин.',
      stops: ['Владивосток (Депо)', 'Угольная', 'Артём-Приморский', 'Уссурийск', 'Спасск-Дальний', 'Ружино', 'Бикин', 'Вяземская', 'Хабаровск-1', 'Вяземская', 'Уссурийск', 'Владивосток']
    },
    {
      id: 'vl_kms',
      title: 'Владивосток — Комсомольск-на-Амуре — Владивосток',
      pay: 84000,
      distKm: 2280,
      passengers: 740,
      durationText: '16 ч. 20 мин.',
      stops: ['Владивосток (Депо)', 'Артём', 'Уссурийск', 'Сибирцево', 'Дальнереченск', 'Лучегорск', 'Хабаровск-1', 'Литовко', 'Комсомольск-на-Амуре', 'Хабаровск-1', 'Уссурийск', 'Владивосток']
    },
    {
      id: 'vl_ruz',
      title: 'Владивосток — Ружино (Лесозаводск) — Владивосток',
      pay: 52000,
      distKm: 718,
      passengers: 540,
      durationText: '6 ч. 15 мин.',
      stops: ['Владивосток (Депо)', 'Первая Речка', 'Вторая Речка', 'Угольная', 'Надеждинская', 'Уссурийск', 'Озёрная Падь', 'Спасск-Дальний', 'Ружино', 'Уссурийск', 'Владивосток']
    }
  ];
  Game.rzdHire = function() {
    const r = Game.rzd;
    r.hired = true;
    r.rank = (r.tripsDone >= 5 && r.reprimands === 0) ? 'Старший машинист' : 'Машинист';
    if (!Game.items.some(i => i.id === 'rzd_id')) {
      Game.items.push({ id: 'rzd_id', name: 'Удостоверение РЖД', icon: '🪪', type: 'doc' });
    }
    if (Game.save) Game.save();
    Game.notify('🚆 Вы приняты в ДВЖД ОАО «РЖД»: ' + r.rank + '!');
    Game.refreshRzdUI();
  };

  Game.rzdFire = function() {
    const r = Game.rzd;
    r.hired = false; r.onShift = false; r.kpkLoggedIn = false;
    Game.items = (Game.items || []).filter(i => i.id !== 'rzd_id');
    if (Game.save) Game.save();
    Game.notify('📄 Вы уволились из ОАО «РЖД». Удостоверение сдано.');
    Game.refreshRzdUI();
  };

  Game.rzdAddReprimand = function(reason) {
    const r = Game.rzd;
    if (!r.hired) return;
    r.reprimands = (r.reprimands || 0) + 1;
    r.reprimandLog.push({ day: Game.day, month: Game.month, reason });
    if (r.reprimands >= 3) {
      Game.notify('🚨 3/3 ВЫГОВОРА! Вы уволены из ОАО «РЖД» за нарушения!');
      Game.rzdFire();
    } else {
      Game.notify(`⚠️ Выговор (${r.reprimands}/3): ${reason}. Снять: 1 рейс без нарушений.`);
      Game.refreshRzdUI();
    }
  };

  Game.rzdCheckPromotion = function() {
    const r = Game.rzd;
    if (r.hired && r.rank === 'Машинист' && r.tripsDone >= 5 && r.reprimands === 0) {
      r.rank = 'Старший машинист';
      Game.notify('🎖️ ПОВЫШЕНИЕ! Ваша новая должность: Старший машинист!');
    }
  };

  Game.renderRzdDoc = function() {
    const r = Game.rzd;
    Game.openModal(`
      <div style="background:linear-gradient(135deg,#991b1b,#dc2626,#7f1d1d);color:#fff;width:480px;max-width:95vw;border-radius:12px;padding:16px;border:2.5px solid #fca5a5;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid rgba(255,255,255,0.35);padding-bottom:6px;margin-bottom:10px;">
          <span style="font-weight:900;font-size:13px;">ОАО «РОССИЙСКИЕ ЖЕЛЕЗНЫЕ ДОРОГИ»</span>
          <span style="background:#fff;color:#b91c1c;font-weight:900;padding:1px 6px;border-radius:4px;font-size:11px;">р/д</span>
        </div>
        <div style="background:#f8fafc;color:#0f172a;border-radius:8px;padding:12px;display:flex;gap:12px;align-items:center;">
          <div style="width:74px;height:94px;background:#cbd5e1;border:2px solid #b91c1c;border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0;">
            <div style="width:24px;height:24px;border-radius:50%;background:#f1c27d;"></div>
            <div style="width:44px;height:32px;border-radius:8px 8px 0 0;background:#1e3a8a;margin-top:4px;"></div>
          </div>
          <div style="font-size:11px;line-height:1.55;flex:1;">
            <div style="color:#b91c1c;font-weight:900;font-size:12px;">СЛУЖЕБНОЕ УДОСТОВЕРЕНИЕ № 25-0419</div>
            <div>ФИО: <b>Барбарис Дёса Григорьевич</b></div>
            <div>Филиал: <b>Дальневосточная ж.д. (ТЧЭ-2)</b></div>
            <div>Должность: <b style="color:#1d4ed8;">${r.rank}</b></div>
            <div>Допуск: <b>Электропоезда ЭП3Д-0033</b></div>
          </div>
        </div>
        <div style="margin-top:10px;text-align:right;"><button onclick="Game.openInventory()" style="background:#fff;color:#991b1b;border:none;padding:6px 14px;border-radius:6px;font-weight:800;cursor:pointer;">Закрыть</button></div>
      </div>`);
  };

  const origDoc = Game.renderDocument;
  Game.renderDocument = function(docId) {
    if (docId === 'rzd_id') return Game.renderRzdDoc();
    if (origDoc) origDoc(docId);
  };
  let checkedWeek = Math.floor((Game.day || 1) / 7);
  Game.onTickHooks.push(function() {
    const curWeek = Math.floor((Game.day || 1) / 7);
    if (curWeek > checkedWeek) {
      checkedWeek = curWeek;
      if (Game.rzd && Game.rzd.hired) {
        if ((Game.rzd.weekTrips || 0) < 1) Game.rzdAddReprimand('Невыход на работу (0 рейсов за неделю)');
        Game.rzd.weekTrips = 0;
      }
    }

    if (!Game.rzd || !Game.rzd.hired || !Game.rzd.onShift) return;
    const isSenior = Game.rzd.rank === 'Старший машинист';
    const bgCol = isSenior ? '#3b5998' : '#3b82f6';

    for (let p = 0; p < 2; p++) {
      const px = 16 + p * 34, py = 46, pw = 28, ph = 52;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px, py + ph); ctx.lineTo(px, py + 11);
      ctx.quadraticCurveTo(px + pw / 2, py, px + pw, py + 11);
      ctx.lineTo(px + pw, py + ph); ctx.closePath();
      ctx.fillStyle = bgCol; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#facc15'; ctx.stroke();

      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.2;
      for (let s = 0; s < 2; s++) {
        const sy = py + 32 + s * 8;
        ctx.beginPath(); ctx.moveTo(px + 5, sy); ctx.lineTo(px + pw / 2, sy + 6); ctx.lineTo(px + pw - 5, sy); ctx.stroke();
      }

      const starsX = isSenior ? [px + 6.5, px + 14, px + 21.5] : [px + 9, px + 19];
      ctx.fillStyle = '#facc15';
      starsX.forEach(sx => {
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i * 4 * Math.PI) / 5 - Math.PI / 2, r = 3.2;
          if (i === 0) ctx.moveTo(sx + Math.cos(a) * r, py + 21 + Math.sin(a) * r);
          else ctx.lineTo(sx + Math.cos(a) * r, py + 21 + Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
      });
      ctx.restore();
    }
  });
  let rzdTab = 1, openedRouteDetail = null;
  Game.setRzdTab = function(t) { rzdTab = t; openedRouteDetail = null; Game.refreshRzdUI(); };
  Game.viewRzdRoute = function(id) { openedRouteDetail = id; Game.refreshRzdUI(); };
    Game.selectRzdRoute = function(id) {
    Game.rzd.selectedRouteId = id;
    Game.rzd.routeAssigned = true;
    Game.notify('✅ Рейс назначен! Идите в Депо и пройдите ТО в КПК.');
    Game.refreshRzdUI();
  };

  Game.buildRzdAppHTML = function() {
    const r = Game.rzd;
    const tabsHtml = r.hired ? `<div style="display:flex;gap:5px;margin-bottom:7px;">
      <button onclick="Game.setRzdTab(1)" style="flex:1;background:${rzdTab === 1 ? '#dc2626' : '#1e293b'};color:#fff;border:none;padding:6px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">Кадры</button>
      <button onclick="Game.setRzdTab(2)" style="flex:1;background:${rzdTab === 2 ? '#dc2626' : '#1e293b'};color:#fff;border:none;padding:6px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">Рейсы</button>
      <button onclick="Game.setRzdTab(3)" style="flex:1;background:${rzdTab === 3 ? '#dc2626' : '#1e293b'};color:#fff;border:none;padding:6px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">Пульт / КПК</button>
    </div>` : '';

    let content = '';
    if (!r.hired || rzdTab === 1) {
      content = !r.hired ? `<div style="background:#1e293b;padding:12px;border-radius:8px;text-align:center;">
        <div style="font-size:13px;font-weight:800;margin-bottom:6px;">Дальневосточная железная дорога</div>
        <div style="font-size:11px;color:#cbd5e1;margin-bottom:10px;">Вакансия: Машинист электропоезда ЭП3Д.</div>
        <button onclick="Game.rzdHire()" style="width:100%;background:#16a34a;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">🚆 Устроиться машинистом</button>
      </div>` : `
        <div style="background:#1e293b;padding:9px;border-radius:8px;font-size:11px;">Должность: <b style="color:#38bdf8;">${r.rank}</b> • Рейсов: <b>${r.tripsDone}</b> • Выговоры: <b style="color:${r.reprimands ? '#ef4444' : '#4ade80'};">${r.reprimands}/3</b></div>
        <div style="background:#0f172a;border:1px solid #facc15;padding:9px;border-radius:8px;font-size:11px;">
          <div style="font-weight:800;color:#facc15;">🎖️ ЗАДАЧИ НА ПОВЫШЕНИЕ</div>
          <div>Цель 1: <b>5 успешных рейсов и 0 выговоров</b> (${Math.min(5, r.tripsDone)}/5) → <b>Старший машинист</b></div>
        </div>
        <div style="background:#1e293b;padding:9px;border-radius:8px;font-size:11px;">
          <div style="font-weight:800;color:#4ade80;">📅 ГРАФИК: 1 рейс в неделю (сделано: ${r.weekTrips})</div>
          <div>Все рейсы сверх нормы: <b>премия +15 000 ₽</b> в неделю</div>
        </div>
        <button onclick="Game.rzdFire()" style="width:100%;background:#dc2626;color:#fff;border:none;padding:8px;border-radius:7px;font-weight:700;font-size:11px;cursor:pointer;">🚪 Уволиться</button>`;
    } else if (rzdTab === 2) {
      if (openedRouteDetail) {
        const rt = Game.rzdRoutes.find(x => x.id === openedRouteDetail);
        content = `<div style="background:#1e293b;padding:10px;border-radius:8px;font-size:11px;line-height:1.5;">
          <div style="font-weight:800;color:#facc15;font-size:12px;">${rt.title}</div>
          <div>💰 Оплата: <b style="color:#4ade80;">${rt.pay.toLocaleString('ru-RU')} ₽</b> • Расстояние: <b>${rt.distKm} км</b></div>
          <div>👥 Пассажиров в вагонах: <b>${rt.passengers} чел.</b></div>
          <div style="margin-top:5px;color:#93c5fd;"><b>Остановки:</b> ${rt.stops.join(' → ')}</div>
          <div style="display:flex;gap:6px;margin-top:9px;">
            <button onclick="Game.selectRzdRoute('${rt.id}')" style="flex:1;background:#16a34a;color:#fff;border:none;padding:7px;border-radius:6px;font-weight:800;cursor:pointer;">Назначить рейс</button>
            <button onclick="Game.viewRzdRoute(null)" style="background:#475569;color:#fff;border:none;padding:7px 11px;border-radius:6px;cursor:pointer;">Назад</button>
          </div></div>`;
      } else {
        content = Game.rzdRoutes.map(rt => `<div onclick="Game.viewRzdRoute('${rt.id}')" style="background:#1e293b;border:1.5px solid ${r.selectedRouteId === rt.id ? '#22c55e' : '#334155'};padding:8px;border-radius:8px;cursor:pointer;font-size:11px;">
          <div style="font-weight:800;">${r.selectedRouteId === rt.id ? '✅ ' : '🚆 '}${rt.title}</div>
          <div style="display:flex;justify-content:space-between;margin-top:3px;color:#94a3b8;"><span>${rt.distKm} км • ${rt.passengers} пасс.</span><b style="color:#4ade80;">${rt.pay.toLocaleString('ru-RU')} ₽</b></div>
        </div>`).join('');
      }
    } else {
      const finesHtml = r.fines.length ? r.fines.map(f => `<div style="color:#fca5a5;">• ${f.reason}: −${f.sum} ₽</div>`).join('') : '<div style="color:#4ade80;">Штрафов нет</div>';
      const repHtml = r.reprimandLog.length ? r.reprimandLog.slice(-3).map(x => `<div style="color:#fca5a5;">• ${x.reason}</div>`).join('') : '<div style="color:#4ade80;">Выговоров нет (0/3)</div>';
      content = `<div style="background:#1e293b;padding:8px;border-radius:8px;font-size:11px;">
          <div>Логин КПК: <b style="color:#38bdf8;">${r.rank}</b> • Пароль: <b style="color:#facc15;">123qwe</b> • Исправность ЭП3Д: <b style="color:#4ade80;">${r.trainHealth}%</b></div>
          <div style="display:flex;gap:6px;margin-top:6px;">
            <button onclick="Game.renderRzdDoc()" style="flex:1;background:#dc2626;color:#fff;border:none;padding:6px;border-radius:6px;font-weight:700;cursor:pointer;">🪪 Удостоверение</button>
            <button onclick="Game.notify('📻 Диспетчер: Состав ЭП3Д-0033 на канаве №1 в Депо.')" style="flex:1;background:#0284c7;color:#fff;border:none;padding:6px;border-radius:6px;font-weight:700;cursor:pointer;">📻 Диспетчер</button>
          </div>
        </div>
        <div style="background:#1e293b;padding:8px;border-radius:8px;font-size:11px;"><b style="color:#f87171;">⚠️ Штрафы РЖД:</b>${finesHtml}</div>
        <div style="background:#1e293b;padding:8px;border-radius:8px;font-size:11px;"><b style="color:#facc15;">📋 Выговоры (${r.reprimands}/3, 1 чистый рейс = −1 выговор):</b>${repHtml}</div>`;
    }

    return `<div style="display:flex;flex-direction:column;gap:6px;"><div style="background:#dc2626;color:#fff;padding:6px 10px;border-radius:7px;font-weight:900;font-size:12px;">🚆 ОАО «РЖД» • Кабинет сотрудника</div>${tabsHtml}${content}</div>`;
  };

  Game.refreshRzdUI = function() {
    const box = document.getElementById('rzd-app-container');
    if (box) box.innerHTML = Game.buildRzdAppHTML();
  };

  setInterval(() => {
    if (!document.getElementById('btn-mod-inventory') && Game.openInventory) Game.addButton({ id: 'inventory', icon: '🎒', label: 'Инвентарь', onClick: () => Game.openInventory() });
    if (!document.getElementById('btn-mod-phone') && Game.openPhone) Game.addButton({ id: 'phone', icon: '📱', label: 'Телефон', onClick: () => Game.openPhone() });
  }, 500);
})();
