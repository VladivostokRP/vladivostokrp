(function() {
  let lastDay = Game.day;
  Game.onTickHooks.push(function() {
    if (Game.day !== lastDay) {
      lastDay = Game.day;
      if (Game.houseRentDays > 0) {
        Game.houseRentDays--;
        if (Game.houseRentDays === 0) Game.notify('⏳ Срок аренды квартиры закончился!');
      }
    }

    const w = canvas.width, loc = Game.location;
    if (loc === 'hospital_street' && Game.x < 65) {
      Game.addButton({ id: 'to_yard', icon: '🏘️', label: 'Во Двор', onClick: () => { Game.removeButton('to_yard'); Game.setLocation('yard', 'Жилой Двор', false, w - 100); } });
    } else {
      Game.removeButton('to_yard');
    }

    if (loc === 'yard') {
      if (Game.x > w - 75) {
        Game.addButton({ id: 'yard_hosp', icon: '🏥', label: 'К Больнице', onClick: () => { Game.removeButton('yard_hosp'); Game.removeButton('porch'); Game.setLocation('hospital_street', 'Улица Больницы', false, 90); } });
      } else {
        Game.removeButton('yard_hosp');
      }

      if (Math.abs(Game.x - 242) < 50) {
        Game.addButton({ id: 'porch', icon: '🏢', label: 'Подъезд', color: 'green', onClick: () => Game.openPorchMenu() });
      } else {
        Game.removeButton('porch');
      }
    } else {
      Game.removeButton('porch');
    }

    if (loc === 'apartment') {
      Game.addButton({ id: 'apt_light', icon: '💡', label: Game.houseLight ? 'Свет: Вкл' : 'Свет: Выкл', onClick: () => { Game.houseLight = !Game.houseLight; } });
      Game.addButton({ id: 'apt_sleep', icon: '🛏️', label: 'Спать', onClick: () => Game.openPhone('alarm') });
      Game.addButton({ id: 'apt_deal', icon: '📋', label: 'Договор', onClick: () => Game.openPorchMenu() });
      if (Game.x < 105) {
        Game.addButton({ id: 'apt_exit', icon: '🚪', label: 'Выйти', color: 'red', onClick: () => {
          ['apt_light','apt_sleep','apt_deal','apt_exit'].forEach(id => Game.removeButton(id));
          Game.setLocation('yard', 'Жилой Двор', false, 242);
        }});
      } else {
        Game.removeButton('apt_exit');
      }
    }
  });

  Game.openPorchMenu = function() {
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const el = (t, c, txt) => { const d = document.createElement(t); if (c) d.style.cssText = c; if (txt !== undefined) d.textContent = txt; return d; };
    const mkBtn = (txt, bg, fn) => { const b = el('button', 'background:' + bg + ';color:#fff;border:none;padding:9px;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;', txt); b.onclick = fn; return b; };

    const box = el('div', 'background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:360px;max-width:94vw;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.85);color:#fff;display:flex;flex-direction:column;gap:10px;');
    box.appendChild(el('div', 'font-weight:700;font-size:15px;', '🏢 Подъезд №1 • ул. Светланская, 45'));

    if (Game.houseOwned || Game.houseRentDays > 0) {
      const st = Game.houseOwned ? 'В вашей собственности (есть прописка в паспорте)' : ('Арендована (осталось дней: ' + Game.houseRentDays + ')');
      box.appendChild(el('div', 'font-size:12px;color:#38bdf8;', 'Статус: ' + st));
      if (Game.location === 'yard') {
        box.appendChild(mkBtn('🚪 Войти в квартиру №12', '#16a34a', () => { Game.closeModal(); Game.removeButton('porch'); Game.setLocation('apartment', 'Квартира №12', true, 95); }));
      }
      if (Game.houseOwned) {
        box.appendChild(mkBtn('💰 Продать квартиру (280 000 ₽)', '#dc2626', () => {
          Game.houseOwned = false; Game.money += 280000;
          if (Game.logBank) Game.logBank('Продажа квартиры', 280000);
          Game.closeModal(); Game.notify('Вы продали квартиру за 280 000 ₽!');
          if (Game.location === 'apartment') { ['apt_light','apt_sleep','apt_deal','apt_exit'].forEach(id => Game.removeButton(id)); Game.setLocation('yard', 'Жилой Двор', false, 242); }
        }));
      } else {
        box.appendChild(mkBtn('❌ Прекратить аренду', '#dc2626', () => {
          Game.houseRentDays = 0; Game.closeModal(); Game.notify('Аренда прекращена.');
          if (Game.location === 'apartment') { ['apt_light','apt_sleep','apt_deal','apt_exit'].forEach(id => Game.removeButton(id)); Game.setLocation('yard', 'Жилой Двор', false, 242); }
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
