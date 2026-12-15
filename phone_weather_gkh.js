(function() {
  Game.gkhDebt = Game.gkhDebt || 0;
  let lastGkhMonth = Game.month;
  let lastAlertDay = Game.day;

  // Ежемесячное начисление ЖКХ и ежедневные напоминания об УМВД / ЖКХ
  Game.onTickHooks.push(function() {
    if (Game.month !== lastGkhMonth) {
      lastGkhMonth = Game.month;
      if (Game.houseOwned) {
        const bill = 2400;
        Game.gkhDebt += bill;
        Game.sms.unshift({
          id: 'gkh_' + Date.now(), from: 'УК «Владивосток-ЖКХ»', fav: true,
          text: `Начислена плата за ЖКХ (свет, вода, отопление): ${bill} ₽. Итого долг: ${Game.gkhDebt} ₽. Оплатите в ДВБанке.`
        });
        Game.notify('📩 Пришла квитанция ЖКХ! Проверьте СМС или ДВБанк.');
      }
    }

    if (Game.day !== lastAlertDay) {
      lastAlertDay = Game.day;
      if (Game.gkhDebt > 0) {
        Game.sms.unshift({
          id: 'gkh_rem_' + Date.now(), from: 'УК «Владивосток-ЖКХ»', fav: false,
          text: `⚠️ Напоминание: у вас неоплаченный счёт ЖКХ на сумму ${Game.gkhDebt} ₽.`
        });
      }
      if ((Game.probationDays || 0) > 0 || (Game.fines || 0) > 0) {
        Game.sms.unshift({
          id: 'umvd_rem_' + Date.now(), from: 'УМВД Приморского края', fav: false,
          text: `🚓 Уведомление УМВД: ${Game.probationDays > 0 ? 'Не забудьте отметиться в отделе! ' : ''}${Game.fines > 0 ? 'Неоплаченные штрафы ГИБДД: ' + Game.fines + ' ₽.' : ''}`
        });
      }
    }
  });

  // Обновляем оплату ЖКХ в ноутбуке/ДВБанке под реальный долг
  Game.laptopPayGKH = function() {
    if (!Game.houseOwned && Game.gkhDebt <= 0) return Game.notify('У вас нет квартиры или долгов по ЖКХ!');
    const sum = Game.gkhDebt > 0 ? Game.gkhDebt : 1800;
    if ((Game.money || 0) < sum) return Game.notify(`Недостаточно средств (нужно ${sum} ₽)!`);
    Game.money -= sum; Game.gkhDebt = 0;
    if (Game.logBank) Game.logBank('Оплата квитанции ЖКХ', -sum);
    Game.updateHUD(); if (Game.save) Game.save();
    Game.notify(`✅ Квитанция ЖКХ (${sum} ₽) полностью оплачена!`);
  };
  Game.phoneApps = Game.phoneApps || {};
  Game.phoneApps.weather = function(body, el, btn) {
    const season = Game.getSeason ? Game.getSeason() : 'Зима';
    const curT = Game.temp ?? -9;
    const tomT = curT + (Game.day % 2 === 0 ? 2 : -3);
    const tomW = season === 'Зима' ? (Game.day % 3 === 0 ? 'Снегопад' : 'Морозно') : (Game.day % 3 === 0 ? 'Дождь и туман' : 'Ясно');

    const card = el('div', 'background:linear-gradient(135deg,#0284c7,#1e3a8a);padding:12px;border-radius:12px;text-align:center;');
    card.append(
      el('div', 'font-size:11px;color:#bae6fd;', `Владивосток • ${season}`),
      el('div', 'font-size:28px;font-weight:900;margin:4px 0;', (curT > 0 ? '+' + curT : curT) + '°C'),
      el('div', 'font-size:12px;font-weight:700;', Game.weather || 'Ясно')
    );

    const tom = el('div', 'background:#1e293b;padding:9px;border-radius:9px;font-size:11px;line-height:1.45;');
    tom.innerHTML = `<b style="color:#38bdf8;">📅 Прогноз на завтра:</b><br>Ожидается: <b>${tomW}</b>, температура <b>${tomT > 0 ? '+' + tomT : tomT}°C</b>.`;

    const alerts = el('div', 'background:#1e293b;padding:9px;border-radius:9px;font-size:11px;line-height:1.45;');
    alerts.innerHTML = `<b style="color:#facc15;">🔔 Городские уведомления:</b><br>• ЖКХ долг: <b style="color:${Game.gkhDebt > 0 ? '#f87171' : '#4ade80'};">${Game.gkhDebt} ₽</b><br>• Штрафы УМВД/ГИБДД: <b style="color:${(Game.fines || 0) > 0 ? '#f87171' : '#4ade80'};">${Game.fines || 0} ₽</b>`;

    body.append(card, tom, alerts);
    if (Game.gkhDebt > 0) {
      body.appendChild(btn(`💳 Оплатить ЖКХ (${Game.gkhDebt} ₽)`, '#16a34a', () => { Game.laptopPayGKH(); Game.openPhone('weather'); }));
    }
  };

  // Добавляем иконку «🌤️ Погода» на главный экран смартфона
  setInterval(() => {
    const modal = document.getElementById('modal-layer');
    if (!modal || !modal.innerHTML || document.getElementById('phone-app-weather')) return;
    const divs = modal.querySelectorAll('div');
    for (let i = 0; i < divs.length; i++) {
      const d = divs[i];
      if (d.children.length >= 6 && d.textContent.includes('ДВБанк') && d.textContent.includes('Будильник')) {
        const it = document.createElement('div');
        it.id = 'phone-app-weather';
        it.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;';
        it.innerHTML = '<div style="width:48px;height:48px;border-radius:13px;background:#0284c7;color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;">🌤️</div><div style="font-size:10px;font-weight:600;">Погода</div>';
        it.onclick = () => Game.setPhoneScreen('weather');
        d.appendChild(it);
        break;
      }
    }
  }, 250);
})();
