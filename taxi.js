(function() {
  Game.taxiShift = false;
  let activeOrder = null;

  const routes = [
    { id: 'station_square', name: 'Вокзал Владивосток', price: 250, x: 340 },
    { id: 'hospital_street', name: 'Больница ВКБ №1', price: 320, x: 300 },
    { id: 'yard', name: 'Жилой Двор (Светланская)', price: 380, x: 240 },
    { id: 'police', name: 'УМВД / ГИБДД', price: 350, x: 260 },
    { id: 'autoschool', name: 'Автошкола ДОСААФ', price: 400, x: 260 },
    { id: 'autosalon', name: 'Автосалон «Зелёный Угол»', price: 450, x: 260 },
    { id: 'parking', name: 'Городская Парковка', price: 300, x: 260 }
  ];

  // Добавляем иконку «Максим» на главный экран телефона
  const origOpenPhone = Game.openPhone;
  Game.openPhone = function(force) {
    origOpenPhone(force);
    const grid = document.querySelector('#modal-layer div[style*="grid-template-columns:repeat(3,1fr)"]');
    if (!grid) return;
    const it = document.createElement('div');
    it.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;';
    it.innerHTML = '<div style="width:48px;height:48px;border-radius:13px;background:#eab308;color:#0f172a;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:900;">🚕</div><div style="font-size:10px;font-weight:600;">Максим</div>';
    it.onclick = () => Game.setPhoneScreen('taxi', 'order');
    grid.appendChild(it);
  };

  // Звонок на 444 открывает Такси Максим
  const origCall = Game.startCall;
  Game.startCall = function(num) {
    origCall(num);
    const n = num || (Game.getPhoneState ? Game.getPhoneState().dial : '');
    if (n === '444') {
      setTimeout(() => { Game.endCall(); Game.setPhoneScreen('taxi', 'order'); }, 1600);
    }
  };

  Game.phoneApps = Game.phoneApps || {};
  Game.phoneApps.taxi = function(body, el, btn, tab) {
    const head = el('div', 'background:#eab308;color:#0f172a;padding:8px 10px;border-radius:10px;font-weight:800;font-size:13px;display:flex;justify-content:space-between;align-items:center;');
    head.append(el('span', '', '🚕 Такси Максим'), el('span', 'font-size:10px;', Game.taxiShift ? '🟢 НА ЛИНИИ' : '⚪ НЕ НА СМЕНЕ'));

    const tabs = el('div', 'display:flex;gap:4px;');
    const t1 = btn('Заказать', tab === 'order' ? '#eab308' : '#1e293b', () => Game.setPhoneScreen('taxi', 'order'));
    const t2 = btn('Работа', tab === 'work' ? '#eab308' : '#1e293b', () => Game.setPhoneScreen('taxi', 'work'));
    if (tab === 'order') t1.style.color = '#0f172a';
    if (tab === 'work') t2.style.color = '#0f172a';
    t1.style.flex = '1'; t2.style.flex = '1';
    tabs.append(t1, t2);
    body.append(head, tabs);

    if (tab === 'work') {
      const hasCar = !!Game.carName;
      const hasVU = Game.items.some(i => i.id === 'vu');
      const hasSTS = Game.items.some(i => i.id === 'sts');

      if (!hasCar || !hasVU || !hasSTS) {
        const warn = el('div', 'background:#1e293b;padding:10px;border-radius:8px;font-size:11px;line-height:1.5;color:#f87171;');
        warn.textContent = 'Для работы в такси требуются: личный автомобиль (' + (hasCar ? '✅' : '❌') + '), В/У (' + (hasVU ? '✅' : '❌') + ') и СТС из УМВД (' + (hasSTS ? '✅' : '❌') + ').';
        body.appendChild(warn);
        return;
      }

      if (!Game.taxiShift) {
        body.appendChild(btn('🟢 Начать смену (установить шашку)', '#16a34a', () => {
          Game.taxiShift = true;
          Game.notify('🚕 Вы вышли на линию! На крыше установлена шашка такси.');
          Game.openPhone();
        }));
      } else {
        body.appendChild(btn('🔴 Завершить смену (снять шашку)', '#dc2626', () => {
          Game.taxiShift = false; activeOrder = null;
          Game.notify('Смена таксиста завершена, шашка снята.');
          Game.openPhone();
        }));

        if (!activeOrder) {
          body.appendChild(btn('🔎 Взять заказ пассажира', '#0284c7', () => {
            const r = routes[Math.floor(Math.random() * routes.length)];
            const pay = r.price + Math.floor(Math.random() * 250);
            activeOrder = { dest: r.name, pay: pay };
            Game.openPhone();
          }));
        } else {
          const card = el('div', 'background:#1e293b;padding:10px;border-radius:8px;border:1px solid #eab308;font-size:11px;');
          card.append(el('div', 'font-weight:bold;color:#fef08a;', '📍 Заказ: ' + activeOrder.dest), el('div', 'margin:4px 0;', 'Оплата: +' + activeOrder.pay + ' ₽'));
          card.appendChild(btn('✅ Доставить пассажира', '#16a34a', () => {
            const earned = activeOrder.pay;
            Game.money += earned;
            if (Game.logBank) Game.logBank('Такси Максим (заказ)', earned);
            Game.hour = (Game.hour + 1) % 24;
            Game.updateHUD();
            activeOrder = null;
            Game.notify('💰 Пассажир доставлен! Зачислено +' + earned + ' ₽');
            Game.openPhone();
          }));
          body.appendChild(card);
        }
      }
    } else {
      body.appendChild(el('div', 'font-size:11px;color:#94a3b8;', 'Выберите пункт назначения (подача за 5 сек):'));
      routes.forEach(r => {
        if (r.id === Game.location) return;
        const b = btn('🚕 ' + r.name + ' • ' + r.price + ' ₽', '#1e293b', () => {
          Game.closeModal();
          Game.requestPayment('Поездка на Такси Максим (' + r.name + ')', r.price, () => {
            Game.setLocation(r.id, r.name, false, r.x);
            Game.notify('🚕 Вы приехали: ' + r.name);
          });
        });
        body.appendChild(b);
      });
    }
  };
})();
