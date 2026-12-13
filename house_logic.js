(function() {
  let lastDay = Game.day;
  const shown = {};
  const sync = (id, cond, icon, label, color) => {
    if (cond && !shown[id]) { shown[id] = true; Game.addButton({ id, icon, label, color, onClick: () => {} }); }
    else if (!cond && shown[id]) { shown[id] = false; Game.removeButton(id); }
  };
  const clear = () => Object.keys(shown).forEach(k => { if (shown[k]) { shown[k] = false; Game.removeButton(k); } });

  document.getElementById('panel').addEventListener('click', e => {
    const it = e.target.closest('.neon-item');
    if (!it) return;
    if (it.id === 'btn-mod-to_yard') { clear(); Game.setLocation('yard', 'Жилой Двор', false, canvas.width - 100); }
    if (it.id === 'btn-mod-yard_hosp') { clear(); Game.setLocation('hospital_street', 'Улица Больницы', false, 90); }
    if (it.id === 'btn-mod-porch') Game.openPorchMenu();
    if (it.id === 'btn-mod-apt_light') Game.houseLight = !Game.houseLight;
    if (it.id === 'btn-mod-apt_sleep') Game.openPhone('alarm');
    if (it.id === 'btn-mod-apt_exit') { clear(); Game.setLocation('yard', 'Жилой Двор', false, 242); }
  });

  Game.onTickHooks.push(() => {
    if (Game.day !== lastDay) {
      lastDay = Game.day;
      if (Game.houseRentDays > 0 && --Game.houseRentDays === 0) Game.notify('⏳ Аренда закончилась!');
    }
    const w = canvas.width, loc = Game.location;
    sync('to_yard', loc === 'hospital_street' && Game.x < 75, '🏘️', 'Во Двор', 'blue');
    sync('yard_hosp', loc === 'yard' && Game.x > w - 85, '🏥', 'К Больнице', 'blue');
    sync('porch', loc === 'yard' && Math.abs(Game.x - 242) < 65, '🏢', 'Подъезд', 'green');
    sync('apt_light', loc === 'apartment', '💡', 'Свет', 'blue');
    sync('apt_sleep', loc === 'apartment', '🛏️', 'Спать', 'blue');
    sync('apt_exit', loc === 'apartment' && Game.x < 115, '🚪', 'Выйти', 'red');
  });

  Game.openPorchMenu = () => {
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const el = (t, c, txt) => { const d = document.createElement(t); if (c) d.style.cssText = c; if (txt !== undefined) d.textContent = txt; return d; };
    const btn = (txt, bg, fn) => { const b = el('button', 'background:'+bg+';color:#fff;border:none;padding:9px;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;', txt); b.onclick = fn; return b; };
    const box = el('div', 'background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:350px;max-width:94vw;padding:16px;color:#fff;display:flex;flex-direction:column;gap:9px;');
    box.appendChild(el('div', 'font-weight:700;font-size:15px;', '🏢 Подъезд • Светланская, 45'));

    if (Game.houseOwned || Game.houseRentDays > 0) {
      box.appendChild(el('div', 'font-size:12px;color:#38bdf8;', Game.houseOwned ? 'Статус: В собственности (есть прописка)' : 'Аренда: осталось ' + Game.houseRentDays + ' дн.'));
      if (Game.location === 'yard') box.appendChild(btn('🚪 Войти в квартиру №12', '#16a34a', () => { Game.closeModal(); clear(); Game.setLocation('apartment', 'Квартира №12', true, 95); }));
      box.appendChild(btn(Game.houseOwned ? '💰 Продать за 280 000 ₽' : '❌ Отменить аренду', '#dc2626', () => {
        if (Game.houseOwned) { Game.houseOwned = false; Game.money += 280000; if (Game.logBank) Game.logBank('Продажа квартиры', 280000); }
        else Game.houseRentDays = 0;
        Game.closeModal(); if (Game.location === 'apartment') { clear(); Game.setLocation('yard', 'Жилой Двор', false, 242); }
      }));
    } else {
      box.appendChild(btn('🔑 Купить квартиру • 350 000 ₽', '#16a34a', () => { Game.closeModal(); Game.requestPayment('Покупка квартиры', 350000, () => { Game.houseOwned = true; Game.notify('🎉 Квартира куплена!'); }); Game.setPhoneScreen('sms', 'all'); }));
      box.appendChild(btn('📝 Арендовать (7 дн.) • 12 000 ₽', '#0284c7', () => { Game.closeModal(); Game.requestPayment('Аренда квартиры', 12000, () => { Game.houseRentDays = 7; Game.notify('🔑 Квартира арендована!'); }); Game.setPhoneScreen('sms', 'all'); }));
    }
    box.appendChild(btn('Закрыть', '#334155', () => Game.closeModal()));
    layer.appendChild(box);
  };
})();
