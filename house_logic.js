(function() {
  let lastDay = Game.day;
  const shown = {};
  const syncBtn = (id, cond, icon, label, color) => {
    if (cond && !shown[id]) {
      shown[id] = true;
      Game.addButton({ id, icon, label, color, onClick: () => {} });
    } else if (!cond && shown[id]) {
      shown[id] = false;
      Game.removeButton(id);
    }
  };
  const clearAll = () => Object.keys(shown).forEach(k => { if (shown[k]) { shown[k] = false; Game.removeButton(k); } });

  document.getElementById('panel').addEventListener('click', function(e) {
    const item = e.target.closest('.neon-item');
    if (!item) return;
    const id = item.id;
    if (id === 'btn-mod-to_yard') {
      clearAll(); Game.setLocation('yard', 'Жилой Двор', false, canvas.width - 100);
    } else if (id === 'btn-mod-yard_hosp') {
      clearAll(); Game.setLocation('hospital_street', 'Улица Больницы', false, 90);
    } else if (id === 'btn-mod-porch') {
      Game.openPorchMenu();
    } else if (id === 'btn-mod-apt_light') {
      Game.houseLight = !Game.houseLight;
    } else if (id === 'btn-mod-apt_sleep') {
      Game.openPhone('alarm');
    } else if (id === 'btn-mod-apt_deal') {
      Game.openPorchMenu();
    } else if (id === 'btn-mod-apt_exit') {
      clearAll(); Game.setLocation('yard', 'Жилой Двор', false, 242);
    }
  });

  Game.onTickHooks.push(function() {
    if (Game.day !== lastDay) {
      lastDay = Game.day;
      if (Game.houseRentDays > 0) {
        Game.houseRentDays--;
        if (Game.houseRentDays === 0) Game.notify('⏳ Срок аренды квартиры закончился!');
      }
    }

    const w = canvas.width, loc = Game.location;
    syncBtn('to_yard', loc === 'hospital_street' && Game.x < 75, '🏘️', 'Во Двор', 'blue');
    syncBtn('yard_hosp', loc === 'yard' && Game.x > w - 85, '🏥', 'К Больнице', 'blue');
    syncBtn('porch', loc === 'yard' && Math.abs(Game.x - 242) < 65, '🏢', 'Подъезд', 'green');

    syncBtn('apt_light', loc === 'apartment', '💡', 'Свет Вкл/Выкл', 'blue');
    syncBtn('apt_sleep', loc === 'apartment', '🛏️', 'Спать', 'blue');
    syncBtn('apt_deal', loc === 'apartment', '📋', 'Договор', 'blue');
    syncBtn('apt_exit', loc === 'apartment' && Game.x < 115, '🚪', 'Выйти', 'red');
  });

  Game.openPorchMenu = function() {
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const el = (t, c, txt) => { const d = document.createElement(t); if (c) d.style.cssText = c; if (txt !== undefined) d.textContent = txt; return d; };
    const mkBtn = (txt, bg, fn) => { const b = el('button', 'background:' + bg + ';color:#fff;border:none;padding:9px;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;', txt); b.onclick = fn; return b; };

    const box = el('div', 'background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:360px;max-width:94vw;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.85);color:#fff;display:flex;flex-direction:column;gap:10px;');
    box.appendChild(el('div', 'font-weight:700;font-size:15px;', '🏢 Подъезд №1 • ул. Светланская, 45'));

    if (Game.houseOwned || Game.houseRentDays > 0) {
      const st = Game.houseOwned ? 'В собственности (есть прописка в паспорте)' : ('Арендована (осталось дней: ' + Game.houseRentDays + ')');
      box.appendChild(el('div', 'font-size:12px;color:#38bdf8;', 'Статус: ' + st));
      if (Game.location === 'yard') {
        box.appendChild(mkBtn('🚪 Войти в квартиру №12', '#16a34a', () => { Game.closeModal(); clearAll(); Game.setLocation('apartment', 'Квартира №12', true, 95); }));
      }
      if (Game.houseOwned) {
        box.appendChild(mkBtn('💰 Продать квартиру (280 000 ₽)', '#dc2626', () => {
          Game.houseOwned = false; Game.money += 280000;
          if (Game.logBank) Game.logBank('Продажа квартиры', 280000);
          Game.closeModal(); Game.notify('Вы продали квартиру за 280 000 ₽!');
          if (Game.location === 'apartment') { clearAll(); Game.setLocation('yard', 'Жилой Двор', false, 242); }
        }));
      } else {
        box.appendChild(mkBtn('❌ Прекратить аренду', '#dc2626', () => {
          Game.houseRentDays = 0; Game.closeModal(); Game.notify('Аренда прекращена.');
          if (Game.location === 'apartment') { clearAll(); Game.setLocation('yard', 'Жилой Двор', false, 242); }
        }));
      }
    } else {
      box.appendChild(el('div', 'font-size:12px;color:#94a3b8;', 'Свободна квартира №12 (1-комнатная, с ремонтом):'));
      box.appendChild(mkBtn('🔑 Купить квартиру • 350 000 ₽ (+Прописка)', '#16a34a', () => {
        Game.closeModal();
        Game.requestPayment('Покупка квартиры (Светланская, 45)', 350000, () => {
          Game.houseOwned = true; Game.notify('🎉 Поздравляем! Вы купили квартиру и получили прописку!');
        });
        Game.setPhoneScreen('sms', 'all');
      }));
      box.appendChild(mkBtn('📝 Арендовать на 7 дней • 12 000 ₽', '#0284c7', () => {
        Game.closeModal();
        Game.requestPayment('Аренда квартиры на 7 дней', 12000, () => {
          Game.houseRentDays = 7; Game.notify('🔑 Квартира арендована на 7 дней!');
        });
        Game.setPhoneScreen('sms', 'all');
      }));
    }
    box.appendChild(mkBtn('Закрыть', '#334155', () => Game.closeModal()));
    document.getElementById('modal-layer').appendChild(box);
  };
})();
