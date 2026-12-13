(function() {
  Game.taxiShift = false;
  let activeOrder = null, taxiCar = null;

  const allRoutes = [
    { id: 'station_square', name: 'Вокзал Владивосток', price: 250, x: 220 },
    { id: 'shop_247_out', realLoc: 'station_square', name: 'Супермаркет 24/7', price: 200, x: 640 },
    { id: 'hospital_street', name: 'Больница ВКБ №1', price: 320, x: 300 },
    { id: 'yard', name: 'Жилой Двор', price: 380, x: 240 },
    { id: 'police', name: 'УМВД / ГИБДД', price: 350, x: 260 },
    { id: 'autoschool', name: 'Автошкола ДОСААФ', price: 400, x: 260 },
    { id: 'autosalon', name: 'Автосалон', price: 450, x: 260 }
  ];

  Game.onTickHooks.push(function() {
    if (!taxiCar) return;
    const y = canvas.height * 0.80;
    if (taxiCar.phase === 'arrive') {
      taxiCar.x += (taxiCar.targetX - taxiCar.x) * 0.08;
      if (Math.abs(taxiCar.x - taxiCar.targetX) < 8) {
        taxiCar.phase = 'wait';
        setTimeout(() => {
          if (!taxiCar) return;
          taxiCar.phase = 'leave';
          Game.notify('🚕 Вы сели в Такси Максим...');
          setTimeout(() => {
            if (!taxiCar) return;
            const d = taxiCar.dest; taxiCar = null;
            Game.setLocation(d.realLoc || d.id, d.name, false, d.x);
            Game.notify('✅ Вы прибыли: ' + d.name);
          }, 1000);
        }, 800);
      }
    } else if (taxiCar.phase === 'leave') {
      taxiCar.x += 14;
    }

    ctx.save(); ctx.translate(taxiCar.x, y);
    ctx.fillStyle = '#eab308'; rRect(-65, -36, 130, 30, 8); ctx.fill();
    ctx.fillStyle = '#ca8a04'; rRect(-40, -56, 80, 22, 6); ctx.fill();
    ctx.fillStyle = '#38bdf8'; rRect(-32, -52, 28, 15, 3); ctx.fill(); rRect(4, -52, 28, 15, 3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(-12, -63, 24, 7);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(-8, -63, 4, 4); ctx.fillRect(0, -63, 4, 4);
    ctx.beginPath(); ctx.arc(-38, -6, 12, 0, Math.PI * 2); ctx.arc(38, -6, 12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });

  const origOpenPhone = Game.openPhone;
  Game.openPhone = function(force) {
    origOpenPhone(force);
    const grid = document.querySelector('#modal-layer > div > div:nth-child(2) > div');
    if (!grid || grid.children.length !== 6) return;
    const it = document.createElement('div');
    it.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;';
    const ic = document.createElement('div');
    ic.style.cssText = 'width:48px;height:48px;border-radius:13px;background:#eab308;color:#0f172a;display:flex;align-items:center;justify-content:center;font-size:22px;';
    ic.textContent = '🚕';
    const lb = document.createElement('div');
    lb.style.cssText = 'font-size:10px;font-weight:600;'; lb.textContent = 'Максим';
    it.append(ic, lb);
    it.onclick = () => Game.setPhoneScreen('taxi', 'order');
    grid.appendChild(it);
  };

  const origCall = Game.startCall;
  Game.startCall = function(num) {
    origCall(num);
    const n = num || (Game.getPhoneState ? Game.getPhoneState().dial : '');
    if (n === '444') setTimeout(() => { Game.endCall(); Game.setPhoneScreen('taxi', 'order'); }, 1500);
  };

  Game.phoneApps = Game.phoneApps || {};
  Game.phoneApps.taxi = function(body, el, btn, tab) {
    const head = el('div', 'background:#eab308;color:#0f172a;padding:8px 10px;border-radius:10px;font-weight:800;font-size:13px;display:flex;justify-content:space-between;');
    head.append(el('span', '', '🚕 Такси Максим'), el('span', 'font-size:10px;', Game.taxiShift ? '🟢 НА ЛИНИИ' : '⚪ ОТДЫХ'));
    const tabs = el('div', 'display:flex;gap:4px;');
    const t1 = btn('Заказать', tab === 'order' ? '#eab308' : '#1e293b', () => Game.setPhoneScreen('taxi', 'order'));
    const t2 = btn('Работа', tab === 'work' ? '#eab308' : '#1e293b', () => Game.setPhoneScreen('taxi', 'work'));
    if (tab === 'order') t1.style.color = '#0f172a';
    if (tab === 'work') t2.style.color = '#0f172a';
    t1.style.flex = '1'; t2.style.flex = '1';
    tabs.append(t1, t2); body.append(head, tabs);

    if (tab === 'work') {
      const hasCar = !!Game.carName, hasVU = Game.items.some(i => i.id === 'vu'), hasSTS = Game.items.some(i => i.id === 'sts');
      if (!hasCar || !hasVU || !hasSTS) {
        body.appendChild(el('div', 'background:#1e293b;padding:10px;border-radius:8px;font-size:11px;color:#f87171;', 'Нужны: Авто (' + (hasCar ? '✅' : '❌') + '), В/У (' + (hasVU ? '✅' : '❌') + ') и СТС (' + (hasSTS ? '✅' : '❌') + ').'));
        return;
      }
      if (!Game.taxiShift) {
        body.appendChild(btn('🟢 Начать смену (шашка)', '#16a34a', () => { Game.taxiShift = true; Game.notify('🚕 Шашка установлена!'); Game.openPhone(); }));
      } else {
        body.appendChild(btn('🔴 Закончить смену', '#dc2626', () => { Game.taxiShift = false; activeOrder = null; Game.openPhone(); }));
        if (!activeOrder) {
          body.appendChild(btn('🔎 Взять заказ', '#0284c7', () => {
            const r = allRoutes[Math.floor(Math.random() * 3)];
            activeOrder = { dest: r.name, pay: r.price + Math.floor(Math.random() * 200) }; Game.openPhone();
          }));
        } else {
          const c = el('div', 'background:#1e293b;padding:10px;border-radius:8px;border:1px solid #eab308;font-size:11px;');
          c.append(el('div', 'font-weight:bold;color:#fef08a;', '📍 ' + activeOrder.dest), el('div', 'margin:4px 0;', 'Оплата: +' + activeOrder.pay + ' ₽'));
          c.appendChild(btn('✅ Выполнить заказ', '#16a34a', () => {
            Game.money += activeOrder.pay; if (Game.logBank) Game.logBank('Такси Максим', activeOrder.pay);
            Game.hour = (Game.hour + 1) % 24; Game.updateHUD();
            Game.notify('💰 +' + activeOrder.pay + ' ₽'); activeOrder = null; Game.openPhone();
          }));
          body.appendChild(c);
        }
      }
    } else {
      allRoutes.filter(r => r.id === 'station_square' || r.id === 'shop_247_out' || Game.customScenes[r.id]).forEach(r => {
        body.appendChild(btn('🚕 ' + r.name + ' • ' + r.price + ' ₽', '#1e293b', () => {
          if (Game.isIndoors) return Game.notify('Сначала выйдите на улицу!');
          Game.requestPayment('Такси Максим (' + r.name + ')', r.price, () => {
            Game.closeModal();
            Game.notify('🚕 Машина выехала к вам!');
            taxiCar = { x: -140, targetX: Game.x, phase: 'arrive', dest: r };
          });
          Game.setPhoneScreen('sms', 'all');
        }));
      });
    }
  };
})();
