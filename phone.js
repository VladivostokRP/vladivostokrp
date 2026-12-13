(function() {
  let screen = 'home', tab = 'all', dial = '', activeCall = null, callTimer = null;
  Game.bankBlocked = false;
  Game.credit = 0;

  Game.requestPayment = function(title, amount, onConfirm) {
    if (Game.bankBlocked) return Game.notify('Карта ДВБанка заблокирована!');
    const id = 'pay_' + Date.now();
    Game.sms.unshift({
      id: id, from: 'ДВБанк', fav: false,
      text: 'Подтверждение оплаты: ' + title + ' на сумму ' + amount + ' ₽.',
      amount: amount, confirmed: false, callback: onConfirm
    });
    Game.notify('📩 Пришло СМС от ДВБанка! Откройте Телефон → СМС.');
  };

  Game.confirmSmsPay = function(id) {
    const msg = Game.sms.find(m => m.id === id);
    if (!msg || msg.confirmed) return;
    if (Game.money < msg.amount) return Game.notify('Недостаточно средств на карте!');
    Game.money -= msg.amount;
    msg.confirmed = true;
    msg.text += ' [ОПЛАЧЕНО]';
    Game.notify('✅ Оплата ' + msg.amount + ' ₽ подтверждена!');
    if (msg.callback) msg.callback();
    Game.openPhone('sms');
  };

  Game.setPhoneScreen = function(s, t = 'all') { screen = s; tab = t; Game.openPhone(); };
  Game.dialKey = function(k) { if (dial.length < 12) dial += k; Game.openPhone(); };
  Game.clearDial = function() { dial = dial.slice(0, -1); Game.openPhone(); };

  Game.startCall = function(num) {
    const target = num || dial;
    if (!target) return;
    const found = Game.contacts.find(c => c.num === target);
    const title = found ? found.name : 'Неизвестный Номер';
    const hh = String(Game.hour).padStart(2, '0'), mm = String(Game.minute).padStart(2, '0');
    Game.calls.unshift({ title: title, num: target, time: hh + ':' + mm });
    activeCall = { title: title, num: target, status: 'Вызов...' };
    screen = 'calling';
    Game.openPhone();

    clearTimeout(callTimer);
    callTimer = setTimeout(() => {
      if (!activeCall) return;
      if (target === '101' || target === '01') activeCall.status = 'Дежурная часть УМВД на связи';
      else if (target === '103' || target === '03') activeCall.status = 'Ожидайте, врачи уже в пути!';
      else if (target === '444') activeCall.status = 'Такси Максим: ожидайте подачи авто';
      else activeCall.status = 'Абонент не отвечает...';
      Game.openPhone();
    }, 1500);
  };

  Game.endCall = function() {
    clearTimeout(callTimer);
    activeCall = null;
    screen = 'calls';
    Game.openPhone();
  };

  Game.startSleep = function() {
    const targetH = parseInt(document.getElementById('alarm-hour').value, 10);
    Game.closeModal();
    Game.notify('💤 Вы легли спать до ' + String(targetH).padStart(2, '0') + ':00...');
    const sleepInt = setInterval(() => {
      Game.hour = (Game.hour + 1) % 24;
      Game.minute = 0;
      if (Game.hour === 0) Game.day++;
      Game.health = Math.min(100, Game.health + 4);
      Game.updateHUD();
      if (Game.hour === targetH) {
        clearInterval(sleepInt);
        Game.notify('⏰ Будильник! Вы проснулись.');
      }
    }, 140);
  };

  Game.adminAct = function(act) {
    if (act === 'addMoney') { const v = parseInt(prompt('Сколько выдать ₽?', '50000')); if (v > 0) { Game.money += v; Game.notify('Выдано +' + v + ' ₽'); } }
    if (act === 'subMoney') { const v = parseInt(prompt('Сколько снять ₽?', '10000')); if (v > 0) { Game.money = Math.max(0, Game.money - v); Game.notify('Снято -' + v + ' ₽'); } }
    if (act === 'setTime') { const v = parseInt(prompt('Введите час (0-23):', '12')); if (v >= 0 && v <= 23) { Game.hour = v; Game.minute = 0; Game.updateHUD(); } }
    if (act === 'weather') {
      const list = ['Ясно', 'Облачно', 'Дождь', 'Морозно', 'Туман'];
      Game.weather = list[(list.indexOf(Game.weather) + 1) % list.length];
      Game.updateHUD();
    }
    if (act === 'heal') { Game.health = 100; Game.hunger = 100; Game.updateHUD(); Game.notify('Здоровье и сытость 100%'); }
    if (act === 'giveMed') { if (!Game.items.some(i => i.id === 'medcard')) Game.items.push({ id: 'medcard', name: 'Мед. карта', icon: '🩺', type: 'doc' }); Game.notify('Медкарта выдана'); }
    if (act === 'delMed') { Game.items = Game.items.filter(i => i.id !== 'medcard'); Game.notify('Медкарта изъята'); }
    if (act === 'giveVU') { if (!Game.items.some(i => i.id === 'vu')) Game.items.push({ id: 'vu', name: 'Вод. удостоверение', icon: '🪪', type: 'doc' }); Game.notify('В/У выдано'); }
    if (act === 'delVU') { Game.items = Game.items.filter(i => i.id !== 'vu'); Game.notify('В/У изъято'); }
    Game.openPhone();
  };

  Game.openPhone = function(forceScreen) {
    if (forceScreen) screen = forceScreen;
    const hh = String(Game.hour).padStart(2, '0'), mm = String(Game.minute).padStart(2, '0');
    const layer = document.getElementById('modal-layer');
    layer.innerHTML = '';

    const el = (tag, css, text) => {
      const d = document.createElement(tag);
      if (css) d.style.cssText = css;
      if (text !== undefined) d.textContent = text;
      return d;
    };

    const mkBtn = (txt, bg, fn) => {
      const b = el('button', 'background:' + bg + ';color:#fff;border:1px solid rgba(255,255,255,0.12);padding:8px;border-radius:8px;cursor:pointer;font-size:11px;font-weight:600;', txt);
      b.onclick = fn;
      return b;
    };

    const box = el('div', 'width:275px;height:470px;background:#0b1120;border:4px solid #334155;border-radius:28px;box-shadow:0 20px 50px rgba(0,0,0,0.85);display:flex;flex-direction:column;overflow:hidden;color:#fff;');
    const top = el('div', 'background:#0f172a;padding:8px 14px;font-size:11px;display:flex;justify-content:space-between;border-bottom:1px solid #1e293b;');
    top.appendChild(el('span', '', hh + ':' + mm));
    top.appendChild(el('span', '', '📶 5G  🔋 98%'));
    box.appendChild(top);

    const content = el('div', 'flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;font-size:12px;');

    if (screen === 'home') {
      const grid = el('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:14px 4px;');
      [
        { id: 'calls', icon: '📞', name: 'Звонки', bg: '#16a34a' },
        { id: 'sms', icon: '💬', name: 'СМС', bg: '#2563eb' },
        { id: 'contacts', icon: '👤', name: 'Контакты', bg: '#d97706' },
        { id: 'bank', icon: '💳', name: 'ДВБанк', bg: '#059669' },
        { id: 'alarm', icon: '⏰', name: 'Будильник', bg: '#7c3aed' },
        { id: 'admin', icon: '⚙️', name: 'АДМИН', bg: '#dc2626' }
      ].forEach(a => {
        const item = el('div', 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;');
        item.appendChild(el('div', 'width:48px;height:48px;border-radius:13px;background:' + a.bg + ';display:flex;align-items:center;justify-content:center;font-size:22px;', a.icon));
        item.appendChild(el('div', 'font-size:10px;font-weight:600;', a.name));
        item.onclick = () => Game.setPhoneScreen(a.id);
        grid.appendChild(item);
      });
      content.appendChild(grid);
    } else if (screen === 'bank') {
      const card = el('div', 'background:linear-gradient(135deg,#059669,#047857);padding:12px;border-radius:10px;');
      card.appendChild(el('div', 'font-size:10px;', 'ДВБанк • ' + (Game.bankBlocked ? 'ЗАБЛОКИРОВАНА' : 'Активна')));
      card.appendChild(el('div', 'font-size:20px;font-weight:bold;margin:4px 0;', Game.money.toLocaleString() + ' ₽'));
      card.appendChild(el('div', 'font-size:10px;', 'Кредит: ' + Game.credit + ' ₽'));
      content.appendChild(card);
      content.appendChild(mkBtn('💸 Перевести по номеру', '#1e293b', () => {
        if (Game.bankBlocked) return;
        const s = parseInt(prompt('Сумма перевода ₽:', '1000'));
        if (s > 0 && Game.money >= s) { Game.money -= s; Game.notify('Переведено ' + s + ' ₽'); Game.openPhone(); }
      }));
      content.appendChild(mkBtn('🏦 Взять кредит (+15%)', '#1e293b', () => {
        const s = parseInt(prompt('Сумма кредита (до 100000):', '20000'));
        if (s > 0 && s <= 100000) { Game.money += s; Game.credit += Math.round(s * 1.15); Game.notify('Кредит зачислен!'); Game.openPhone(); }
      }));
      content.appendChild(mkBtn('✅ Погасить кредит', '#1e293b', () => {
        if (Game.credit <= 0) return;
        const s = parseInt(prompt('Сколько погасить ₽:', Game.credit));
        if (s > 0 && Game.money >= s) { const p = Math.min(s, Game.credit); Game.money -= p; Game.credit -= p; Game.openPhone(); }
      }));
      content.appendChild(mkBtn(Game.bankBlocked ? '🔓 Разблокировать карту' : '🔒 Заблокировать карту', '#7f1d1d', () => { Game.bankBlocked = !Game.bankBlocked; Game.openPhone(); }));
    } else if (screen === 'sms') {
      const row = el('div', 'display:flex;gap:4px;');
      row.appendChild(mkBtn('Сообщения', tab === 'all' ? '#2563eb' : '#1e293b', () => Game.setPhoneScreen('sms', 'all')));
      row.appendChild(mkBtn('Избранные', tab === 'fav' ? '#2563eb' : '#1e293b', () => Game.setPhoneScreen('sms', 'fav')));
      content.appendChild(row);
      const actRow = el('div', 'display:flex;gap:4px;');
      actRow.appendChild(mkBtn('+ Написать', '#059669', () => {
        const to = prompt('Кому:'); const tx = prompt('Текст:');
        if (to && tx) { Game.sms.unshift({ id: 'm' + Date.now(), from: 'Я → ' + to, text: tx, fav: false }); Game.openPhone(); }
      }));
      actRow.appendChild(mkBtn('Очистить', '#7f1d1d', () => { Game.sms = []; Game.openPhone(); }));
      content.appendChild(actRow);
      (tab === 'fav' ? Game.sms.filter(m => m.fav) : Game.sms).forEach(m => {
        const card = el('div', 'background:#1e293b;padding:8px;border-radius:8px;font-size:11px;');
        card.appendChild(el('div', 'color:#38bdf8;font-weight:bold;', m.from));
        card.appendChild(el('div', 'margin-top:3px;', m.text));
        if (m.amount && !m.confirmed) {
          const payB = mkBtn('Подтвердить оплату ' + m.amount + ' ₽', '#16a34a', () => Game.confirmSmsPay(m.id));
          payB.style.width = '100%'; payB.style.marginTop = '6px';
