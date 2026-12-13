(function() {
  Game.fines = 0;
  Game.probationDays = 0;
  const shown = {};
  const sync = (id, cond, icon, label, color) => {
    if (cond && !shown[id]) { shown[id] = true; Game.addButton({ id, icon, label, color, onClick: () => {} }); }
    else if (!cond && shown[id]) { shown[id] = false; Game.removeButton(id); }
  };
  const clear = () => Object.keys(shown).forEach(k => { if (shown[k]) { shown[k] = false; Game.removeButton(k); } });

  // Надёжный перехват звонка 01 / 101 по экрану активного вызова
  let policeDelivered = false;
  Game.onTickHooks.push(() => {
    if (Game.getPhoneState) {
      const st = Game.getPhoneState();
      if (st.scr === 'calling' && st.call && (st.call.num === '01' || st.call.num === '101')) {
        if (!policeDelivered) {
          policeDelivered = true;
          setTimeout(() => {
            Game.endCall(); Game.closeModal(); clear();
            Game.setLocation('police_hall', 'Дежурная часть УМВД', true, 160);
            Game.notify('🚓 Наряд ППС доставил вас в дежурную часть УМВД.');
            policeDelivered = false;
          }, 2200);
        }
      }
    }
  });

  document.getElementById('panel').addEventListener('click', e => {
    const it = e.target.closest('.neon-item');
    if (!it) return;
    const w = canvas.width, doorX = 55 + (w - 280) / 2;
    if (it.id === 'btn-mod-to_pol') { clear(); Game.setLocation('police', 'Улица УМВД', false, w - 100); }
    if (it.id === 'btn-mod-pol_yard') { clear(); Game.setLocation('yard', 'Жилой Двор', false, 90); }
    if (it.id === 'btn-mod-in_pol') { clear(); Game.setLocation('police_hall', 'Дежурная часть УМВД', true, 90); }
    if (it.id === 'btn-mod-out_pol') { clear(); Game.setLocation('police', 'Улица УМВД', false, doorX); }
    if (it.id === 'btn-mod-pol_desk') Game.openPoliceDesk();
  });

  Game.onTickHooks.push(() => {
    const w = canvas.width, loc = Game.location, doorX = 55 + (w - 280) / 2;
    sync('to_pol', loc === 'yard' && Game.x < 65, '🚓', 'К УМВД', 'blue');
    sync('pol_yard', loc === 'police' && Game.x > w - 80, '🏘️', 'Во Двор', 'blue');
    sync('in_pol', loc === 'police' && Math.abs(Game.x - doorX) < 55, '🚪', 'Войти', 'green');
    sync('out_pol', loc === 'police_hall' && Game.x < 105, '🚪', 'Выйти', 'red');
    sync('pol_desk', loc === 'police_hall' && Math.abs(Game.x - (w * 0.40 + 105)) < 95, '👮', 'Инспектор', 'blue');
  });

  Game.putInKPZ = function(hours) {
    Game.closeModal(); clear();
    Game.setLocation('police_kpz', 'КПЗ (' + hours + ' ч.)', true, canvas.width / 2);
    Game.notify('🔒 Вы помещены в КПЗ на ' + hours + ' игровых часов.');
    let left = hours;
    const t = setInterval(() => {
      Game.hour = (Game.hour + 1) % 24;
      if (Game.hour === 0) Game.day++;
      Game.updateHUD();
      left--;
      document.getElementById('loc-title').textContent = 'КПЗ (' + left + ' ч.)';
      if (left <= 0) {
        clearInterval(t);
        Game.setLocation('police_hall', 'Дежурная часть УМВД', true, 180);
        Game.notify('🔓 Срок в КПЗ окончен, вы освобождены.');
      }
    }, 600);
  };

  Game.openPoliceDesk = function() {
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const el = (t, c, txt) => { const d = document.createElement(t); if (c) d.style.cssText = c; if (txt !== undefined) d.textContent = txt; return d; };
    const btn = (txt, bg, fn) => { const b = el('button', 'background:'+bg+';color:#fff;border:none;padding:9px;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;', txt); b.onclick = fn; return b; };
    const box = el('div', 'background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:380px;max-width:94vw;padding:16px;color:#fff;display:flex;flex-direction:column;gap:9px;');
    box.appendChild(el('div', 'font-weight:700;font-size:15px;', '👮 Дежурная часть и МРЭО ГИБДД'));

    box.appendChild(btn('🚘 Поставить авто на учёт (Номера 125 + СТС • 2 500 ₽)', '#16a34a', () => {
      if (!Game.carName) return Game.notify('У вас нет автомобиля для регистрации!');
      if (Game.items.some(i => i.id === 'sts')) return Game.notify('Автомобиль уже зарегистрирован: ' + Game.carPlate);
      Game.closeModal();
      Game.requestPayment('Госпошлина за номера 125 RUS и СТС', 2500, () => {
        const letters = 'АВЕКМНОРСТУХ';
        const rL = () => letters[Math.floor(Math.random() * letters.length)];
        const num = String(Math.floor(100 + Math.random() * 899));
        Game.carPlate = rL() + ' ' + num + ' ' + rL() + rL() + ' | 125 RUS';
        Game.items.push({ id: 'sts', name: 'СТС (' + Game.carPlate + ')', icon: '📋', type: 'doc' });
        Game.notify('✅ Выданы номера ' + Game.carPlate + ' и СТС!');
      });
      Game.setPhoneScreen('sms', 'all');
    }));

    box.appendChild(btn('💸 Оплатить штрафы ГИБДД (' + Game.fines + ' ₽)', '#0284c7', () => {
      if (Game.fines <= 0) return Game.notify('У вас нет неоплаченных штрафов!');
      const sum = Game.fines; Game.closeModal();
      Game.requestPayment('Оплата штрафов ГИБДД', sum, () => { Game.fines = 0; Game.notify('✅ Все штрафы оплачены!'); });
      Game.setPhoneScreen('sms', 'all');
    }));

        box.appendChild(btn('✍️ Отметиться у участкового', '#334155', () => {
      Game.notify('✅ Отметка в журнале УМВД поставлена!'); Game.closeModal();
    }));

    box.appendChild(btn('🚨 Явка с повинной (КПЗ 4 часа)', '#dc2626', () => Game.putInKPZ(4)));
    box.appendChild(btn('Закрыть', '#475569', () => Game.closeModal()));
    layer.appendChild(box);
  };
})();

