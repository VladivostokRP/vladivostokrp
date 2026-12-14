(function() {
  const SALON_CARS = [
    { id: 'lada', name: 'Lada Granta', price: 45000, tank: 50, body: 'sedan', color: '#e2e8f0', desc: 'Бюджетный седан' },
    { id: 'fielder', name: 'Toyota Corolla Fielder', price: 95000, tank: 50, body: 'wagon', color: '#cbd5e1', desc: 'Надёжный универсал' },
    { id: 'mark2', name: 'Toyota Mark II (90)', price: 120000, tank: 70, body: 'sedan', color: '#f8fafc', desc: 'Классика Владивостока' },
    { id: 'wish', name: 'Toyota Wish', price: 145000, tank: 60, body: 'wagon', color: '#1e3a8a', desc: 'Семейный минивэн' },
    { id: 'prius', name: 'Toyota Prius 30', price: 185000, tank: 45, body: 'sedan', color: '#38bdf8', desc: 'Экономичный гибрид' },
    { id: 'bmw', name: 'BMW M5 F90', price: 320000, tank: 68, body: 'sedan', color: '#1d4ed8', desc: 'Спортивный бизнес-седан' },
    { id: 'merc', name: 'Mercedes-Benz E63', price: 350000, tank: 66, body: 'sedan', color: '#0f172a', desc: 'Немецкий премиум' },
    { id: 'cruiser', name: 'Toyota Land Cruiser 200', price: 480000, tank: 93, body: 'suv', color: '#334155', desc: 'Мощный внедорожник' },
    { id: 'rolls', name: 'Rolls-Royce Phantom', price: 950000, tank: 90, body: 'lux', color: '#f1f5f9', desc: 'Люкс-флагман' }
  ];

  const mk = (t, c, txt) => {
    const d = document.createElement(t);
    if (c) d.style.cssText = c;
    if (txt !== undefined) d.textContent = txt;
    return d;
  };

  Game.customScenes['car_salon'] = function(ctx, w, h) {
    const gY = h * 0.68;
    ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, gY, w, h - gY);
    ctx.fillStyle = '#475569'; ctx.fillRect(0, gY, w, 22);
    const bx = 65, by = h * 0.18, bw = 390, bh = gY - by;
    ctx.fillStyle = '#0f172a'; rRect(bx, by, bw, bh, 6); ctx.fill();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.32)'; rRect(bx + 14, by + 48, bw - 28, bh - 56, 4); ctx.fill();
    ctx.fillStyle = '#dc2626'; rRect(bx + 40, by + 10, bw - 80, 28, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ВЛАДИВОСТОК АВТО • САЛОН', bx + bw / 2, by + 29);
    ctx.fillStyle = '#ef4444'; rRect(bx + 135, gY - 34, 120, 22, 6); ctx.fill();
    ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.arc(bx + 162, gY - 12, 10, 0, Math.PI * 2); ctx.arc(bx + 228, gY - 12, 10, 0, Math.PI * 2); ctx.fill();
    const sx = w - 185, sy = gY - 72;
    ctx.fillStyle = '#334155'; ctx.fillRect(sx + 68, sy + 38, 6, 36);
    ctx.fillStyle = '#0369a1'; rRect(sx, sy, 142, 40, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('ПАРКОВКА ->', sx + 71, sy + 16);
    ctx.font = '9px sans-serif'; ctx.fillStyle = '#bae6fd'; ctx.fillText('40 минут пешком', sx + 71, sy + 30);
  };
  Game.openCarSalon = function() {
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const box = mk('div', 'background:#0f172a;border:2px solid #38bdf8;border-radius:14px;padding:16px;width:380px;max-height:82vh;overflow-y:auto;color:#fff;');
    const top = mk('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;');
    const closeB = mk('button', 'background:#7f1d1d;color:#fff;border:none;padding:4px 10px;border-radius:6px;cursor:pointer;', '✕');
    closeB.onclick = () => Game.closeModal();
    top.append(mk('span', 'font-size:15px;font-weight:800;color:#38bdf8;', '🏢 Автосалон Владивосток'), closeB);
    box.appendChild(top);

    SALON_CARS.forEach(car => {
      const row = mk('div', 'background:#1e293b;border:1px solid #334155;border-radius:10px;padding:10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;');
      const info = mk('div', '');
      info.append(
        mk('div', 'font-weight:700;font-size:13px;', '🚘 ' + car.name),
        mk('div', 'font-size:11px;color:#94a3b8;', `${car.desc} • Бак ${car.tank}л`),
        mk('div', 'font-size:12px;font-weight:700;color:#4ade80;', car.price.toLocaleString('ru-RU') + ' ₽')
      );
      const buy = mk('button', 'background:#16a34a;color:#fff;border:none;padding:7px 12px;border-radius:8px;font-weight:700;cursor:pointer;font-size:11px;', 'Купить');
      buy.onclick = () => {
        if (!Array.isArray(Game.cars)) Game.cars = [];
        const onPark = Game.cars.filter(x => x.loc === 'parking').length;
        if (onPark >= 4) return Game.notify('❌ На парковке нет мест (макс. 4 авто)! Перегоните машины.');
        Game.requestPayment('Покупка авто: ' + car.name, car.price, () => {
          const spotX = 270 + onPark * 135;
          Game.cars.push({ id: Date.now(), modelId: car.id, name: car.name, price: car.price, body: car.body, color: car.color, fuel: car.tank, maxFuel: car.tank, hp: 100, loc: 'parking', x: spotX, regDays: 7, reg: false, tuning: {} });
          if (typeof Game.save === 'function') Game.save();
          Game.notify(`🎉 ${car.name} доставлен на Парковку! Всего авто: ${Game.cars.length}`);
        });
        Game.closeModal(); Game.setPhoneScreen('sms', 'all');
      };
      row.append(info, buy); box.appendChild(row);
    });
    layer.appendChild(box);
  };

  setInterval(() => {
    const cEl = document.querySelector('canvas');
    const maxW = (typeof canvas !== 'undefined' && canvas.width) ? canvas.width : (cEl ? cEl.width : 800);
    const nearS = Game.location === 'car_salon' && Game.x >= 65 && Game.x <= 455;
    if (nearS && !document.getElementById('btn-mod-ctx_salon')) Game.addButton({ id: 'ctx_salon', icon: '🚘', label: 'Автосалон', color: 'green', onClick: () => Game.openCarSalon() });
    else if (!nearS && document.getElementById('btn-mod-ctx_salon')) Game.removeButton('ctx_salon');

    const nearP = Game.location === 'car_salon' && Game.x >= maxW - 240;
    if (nearP && !document.getElementById('btn-mod-ctx_walk_park')) Game.addButton({ id: 'ctx_walk_park', icon: '🚶', label: 'На Парковку (40м)', onClick: () => {
      Game.minute = (Game.minute || 0) + 40;
      while (Game.minute >= 60) { Game.minute -= 60; Game.hour = (Game.hour + 1) % 24; }
      if (typeof Game.hunger === 'number') Game.hunger = Math.max(0, Game.hunger - 3);
      if (typeof Game.updateHUD === 'function') Game.updateHUD();
      Game.setLocation('parking', 'Городская Парковка', false, 180);
      Game.notify('🚶 Вы дошли пешком до Парковки (40 мин.)');
    }});
    else if (!nearP && document.getElementById('btn-mod-ctx_walk_park')) Game.removeButton('ctx_walk_park');
  }, 200);
})();
