(function() {
  Game.bankBlocked = false;
  Game.credit = 0;
  Game.bankHistory = [];
  Game.stocks = [
    { id: 'dvmp', name: 'ДВМП (Порт)', price: 1200, owned: 0 },
    { id: 'rzd', name: 'РЖД-Восток', price: 2500, owned: 0 },
    { id: 'dalzavod', name: 'Дальзавод', price: 850, owned: 0 }
  ];

  Game.logBank = function(title, amount) {
    const hh = String(Game.hour).padStart(2, '0'), mm = String(Game.minute).padStart(2, '0');
    const dd = String(Game.day).padStart(2, '0'), mo = String(Game.month).padStart(2, '0');
    Game.bankHistory.unshift({ title, amount, time: dd + '.' + mo + ' ' + hh + ':' + mm });
    if (Game.bankHistory.length > 30) Game.bankHistory.pop();
  };

  let lastHour = Game.hour;
  Game.onTickHooks.push(function() {
    if (Game.hour !== lastHour) {
      lastHour = Game.hour;
      Game.stocks.forEach(s => {
        const delta = Math.round((Math.random() - 0.48) * s.price * 0.14);
        s.price = Math.max(200, s.price + delta);
      });
    }
  });

  Game.requestPayment = function(title, amount, onConfirm) {
    if (Game.bankBlocked) return Game.notify('Карта ДВБанка заблокирована!');
    const id = 'pay_' + Date.now();
    Game.sms.unshift({ id, from: 'ДВБанк', fav: false, text: 'Оплата: ' + title + ' на ' + amount + ' ₽.', amount, confirmed: false, callback: onConfirm });
    Game.notify('📩 Пришло СМС от ДВБанка! Откройте Телефон → СМС.');
  };

  Game.confirmSmsPay = function(id) {
    const msg = Game.sms.find(m => m.id === id);
    if (!msg || msg.confirmed) return;
    if (Game.money < msg.amount) return Game.notify('Недостаточно средств на карте!');
    Game.money -= msg.amount;
    msg.confirmed = true;
    msg.text += ' [ОПЛАЧЕНО]';
    Game.logBank(msg.text.replace(' [ОПЛАЧЕНО]', ''), -msg.amount);
    Game.notify('✅ Оплата ' + msg.amount + ' ₽ подтверждена!');
    if (msg.callback) msg.callback();
    Game.openPhone('sms');
  };

  Game.startSleep = function() {
    const targetH = parseInt(document.getElementById('alarm-hour').value, 10);
    Game.closeModal();
    Game.notify('💤 Вы легли спать до ' + String(targetH).padStart(2, '0') + ':00...');
    const sleepInt = setInterval(() => {
      Game.hour = (Game.hour + 1) % 24; Game.minute = 0;
      if (Game.hour === 0) Game.day++;
      Game.health = Math.min(100, Game.health + 4);
      Game.updateHUD();
      if (Game.hour === targetH) { clearInterval(sleepInt); Game.notify('⏰ Будильник! Вы проснулись.'); }
    }, 140);
  };

  Game.adminAct = function(act) {
    if (act === 'addMoney') { const v = parseInt(prompt('Сколько выдать ₽?', '50000')); if (v > 0) { Game.money += v; Game.logBank('Пополнение (Админ)', v); Game.notify('+' + v + ' ₽'); } }
    if (act === 'subMoney') { const v = parseInt(prompt('Сколько снять ₽?', '10000')); if (v > 0) { Game.money = Math.max(0, Game.money - v); Game.logBank('Списание (Админ)', -v); Game.notify('-' + v + ' ₽'); } }
    if (act === 'setTime') { const v = parseInt(prompt('Введите час (0-23):', '12')); if (v >= 0 && v <= 23) { Game.hour = v; Game.minute = 0; Game.updateHUD(); } }
    if (act === 'weather') { const l = ['Ясно', 'Облачно', 'Дождь', 'Морозно', 'Туман']; Game.weather = l[(l.indexOf(Game.weather) + 1) % l.length]; Game.updateHUD(); }
    if (act === 'heal') { Game.health = 100; Game.hunger = 100; Game.updateHUD(); Game.notify('100% ХП и Сытость'); }
    if (act === 'giveMed') { if (!Game.items.some(i => i.id === 'medcard')) Game.items.push({ id: 'medcard', name: 'Мед. карта', icon: '🩺', type: 'doc' }); Game.notify('Медкарта выдана'); }
    if (act === 'delMed') { Game.items = Game.items.filter(i => i.id !== 'medcard'); Game.notify('Медкарта изъята'); }
    if (act === 'giveVU') { if (!Game.items.some(i => i.id === 'vu')) Game.items.push({ id: 'vu', name: 'Вод. удостоверение', icon: '🪪', type: 'doc' }); Game.notify('В/У выдано'); }
    if (act === 'delVU') { Game.items = Game.items.filter(i => i.id !== 'vu'); Game.notify('В/У изъято'); }
    Game.openPhone();
  };
})();
