(function() {
  const mk = (t, c, txt) => { const d = document.createElement(t); if (c) d.style.cssText = c; if (txt !== undefined) d.textContent = txt; return d; };

  Game.customScenes['gas_station'] = function(ctx, w, h) {
    const gY = h * 0.68;
    ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, gY, w, h - gY);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gY, w, 24);

    // Навес АЗС ННК
    const bx = 90, by = h * 0.24, bw = 360, bh = gY - by;
    ctx.fillStyle = '#dc2626'; rRect(bx, by, bw, 32, 5); ctx.fill();
    ctx.fillStyle = '#facc15'; ctx.fillRect(bx, by + 26, bw, 6);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('АЗС ННК • ПРИМОРНЕФТЕПРОДУКТ', bx + bw / 2, by + 20);

    // Опоры и топливные колонки
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(bx + 35, by + 32, 14, bh - 32); ctx.fillRect(bx + bw - 49, by + 32, 14, bh - 32);
    [bx + 115, bx + 225].forEach((px, idx) => {
      ctx.fillStyle = '#0f172a'; rRect(px, gY - 58, 34, 58, 4); ctx.fill();
      ctx.fillStyle = '#ef4444'; ctx.fillRect(px + 4, gY - 52, 26, 14);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(px + 6, gY - 32, 22, 12);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 8px sans-serif'; ctx.fillText('№' + (idx + 1), px + 17, gY - 42);
    });
  };

  Game.openGasStation = function() {
    const car = Game.activeCar || (Array.isArray(Game.cars) && Game.cars.find(x => x.loc === 'gas_station'));
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const box = mk('div', 'background:#0f172a;border:2px solid #dc2626;border-radius:14px;padding:16px;width:360px;color:#fff;');
    const top = mk('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;');
    const cl = mk('button', 'background:#7f1d1d;color:#fff;border:none;padding:4px 10px;border-radius:6px;cursor:pointer;', '✕');
    cl.onclick = () => Game.closeModal();
    top.append(mk('span', 'font-size:15px;font-weight:800;color:#facc15;', '⛽ АЗС ННК'), cl);
    box.appendChild(top);
    if (car) {
      const need = Math.max(0, +(car.maxFuel - (car.fuel || 0)).toFixed(1));
      box.append(mk('div', 'font-size:12px;margin-bottom:8px;color:#cbd5e1;', `Авто: ${car.name} • В баке: ${Math.max(0, car.fuel).toFixed(1)} / ${car.maxFuel} л`));

      const fill = (liters, pricePerL) => {
        const l = Math.min(liters, need);
        if (l <= 0.1) return Game.notify('✅ Бак уже полный!');
        const cost = Math.round(l * pricePerL);
        if ((Game.money || 0) < cost) return Game.notify('❌ Недостаточно денег!');
        Game.money -= cost; car.fuel = +(car.fuel + l).toFixed(1);
        if (typeof Game.updateHUD === 'function') Game.updateHUD();
        if (typeof Game.save === 'function') Game.save();
        Game.notify(`⛽ Заправлено +${l} л за ${cost} ₽!`); Game.openGasStation();
      };

      const b10 = mk('button', 'width:100%;background:#1e293b;border:1px solid #38bdf8;color:#fff;padding:8px;border-radius:8px;margin-bottom:6px;cursor:pointer;font-size:12px;', 'Залить 10 л (АИ-95 • 580 ₽)');
      b10.onclick = () => fill(10, 58);
      const bFull = mk('button', 'width:100%;background:#16a34a;border:none;color:#fff;padding:9px;border-radius:8px;font-weight:700;margin-bottom:10px;cursor:pointer;font-size:12px;', `До полного бака (+${need} л • ${Math.round(need * 58)} ₽)`);
      bFull.onclick = () => fill(need, 58);
      box.append(b10, bFull);
    } else {
      box.append(mk('div', 'font-size:12px;color:#94a3b8;margin-bottom:10px;', 'Подгоните авто к колонке, чтобы заправить бак.'));
    }

    const canBtn = mk('button', 'width:100%;background:#ca8a04;color:#0f172a;border:none;padding:9px;border-radius:8px;font-weight:800;cursor:pointer;font-size:12px;', '🛢️ Купить канистру бензина 20 л (1 200 ₽)');
    canBtn.onclick = () => {
      if ((Game.money || 0) < 1200) return Game.notify('❌ Нужно 1 200 ₽!');
      Game.money -= 1200;
      if (Array.isArray(Game.items)) Game.items.push({ id: 'canister', name: 'Канистра 20л', icon: '🛢️', type: 'item' });
      if (typeof Game.updateHUD === 'function') Game.updateHUD();
      if (typeof Game.save === 'function') Game.save();
      Game.notify('🛢️ Канистра 20л добавлена в инвентарь!');
    };
    box.appendChild(canBtn); layer.appendChild(box);
  };

  setInterval(() => {
    if (Array.isArray(Game.taxiRoutes)) {
      [
        { id: 'driving_school', name: 'Автошкола ВОА', price: 340, x: 240 },
        { id: 'car_salon', name: 'Автосалон', price: 420, x: 220 },
        { id: 'parking', name: 'Городская Парковка', price: 390, x: 260 },
        { id: 'gas_station', name: 'АЗС ННК', price: 360, x: 240 },
        { id: 'car_service', name: 'Автосервис', price: 400, x: 250 },
        { id: 'garages', name: 'Гаражный кооператив', price: 410, x: 260 }
      ].forEach(r => { if (!Game.taxiRoutes.some(x => x.id === r.id)) Game.taxiRoutes.push(r); });
    }
    const near = Game.location === 'gas_station' && Game.x >= 90 && Game.x <= 450;
    const btn = document.getElementById('btn-mod-ctx_azs');
    if (near && !btn) Game.addButton({ id: 'ctx_azs', icon: '⛽', label: 'Заправка ННК', color: 'green', onClick: () => Game.openGasStation() });
    else if (!near && btn) Game.removeButton('ctx_azs');
  }, 250);
})();
