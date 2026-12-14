(function() {
  const mk = (t, c, txt) => { const d = document.createElement(t); if (c) d.style.cssText = c; if (txt !== undefined) d.textContent = txt; return d; };
  if (typeof Game.garagesOwned !== 'number') Game.garagesOwned = 0;

  Game.customScenes['garages'] = function(ctx, w, h) {
    const gY = h * 0.68;
    ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, gY, w, h - gY);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gY, w, 24);

    // Боксы ГСК
    const bx = 70, by = h * 0.25, bw = 420, bh = gY - by;
    ctx.fillStyle = '#334155'; rRect(bx, by, bw, bh, 5); ctx.fill();
    ctx.fillStyle = '#0f172a'; rRect(bx + 80, by - 22, bw - 160, 24, 4); ctx.fill();
    ctx.fillStyle = '#facc15'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ГСК «ПРИМОРЕЦ» • ГАРАЖИ', bx + bw / 2, by - 6);

    for (let i = 0; i < 3; i++) {
      const gx = bx + 25 + i * 130, owned = i < Game.garagesOwned;
      ctx.fillStyle = owned ? '#1e3a8a' : '#475569';
      rRect(gx, by + 24, 110, bh - 24, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif';
      ctx.fillText(owned ? `БОКС №${i + 1} (ВАШ)` : `БОКС №${i + 1} (ПРОДАЁТСЯ)`, gx + 55, by + 44);
    }
  };

  Game.openGarages = function() {
    if (!Array.isArray(Game.cars)) Game.cars = [];
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const box = mk('div', 'background:#0f172a;border:2px solid #eab308;border-radius:14px;padding:16px;width:390px;max-height:84vh;overflow-y:auto;color:#fff;');
    const top = mk('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;');
    const cl = mk('button', 'background:#7f1d1d;color:#fff;border:none;padding:4px 10px;border-radius:6px;cursor:pointer;', '✕');
    cl.onclick = () => Game.closeModal();
    top.append(mk('span', 'font-size:15px;font-weight:800;color:#facc15;', `🏠 ГСК • Гаражей: ${Game.garagesOwned} / 3`), cl);
    box.appendChild(top);
    if (Game.garagesOwned < 3) {
      const buyG = mk('button', 'width:100%;background:#16a34a;color:#fff;border:none;padding:9px;border-radius:8px;font-weight:700;cursor:pointer;margin-bottom:10px;font-size:12px;', `🔑 Купить гаражный бокс №${Game.garagesOwned + 1} (150 000 ₽)`);
      buyG.onclick = () => {
        if (typeof Game.requestPayment === 'function') {
          Game.requestPayment(`Покупка гаража №${Game.garagesOwned + 1}`, 150000, () => {
            Game.garagesOwned++;
            if (typeof Game.save === 'function') Game.save();
            Game.notify(`🎉 Поздравляем! Вы купили гаражный бокс №${Game.garagesOwned}!`);
          });
          Game.closeModal(); Game.setPhoneScreen('sms', 'all');
        } else {
          if ((Game.money || 0) < 150000) return Game.notify('❌ Недостаточно денег!');
          Game.money -= 150000; Game.garagesOwned++;
          if (typeof Game.updateHUD === 'function') Game.updateHUD();
          if (typeof Game.save === 'function') Game.save();
          Game.openGarages();
        }
      };
      box.appendChild(buyG);
    }

    const inGarage = Game.cars.filter(c => c.loc === 'in_garage');
    const outsideHere = Game.cars.filter(c => c.loc === 'garages');

    if (Game.garagesOwned > 0 && outsideHere.length > 0) {
      box.appendChild(mk('div', 'font-size:12px;font-weight:700;color:#38bdf8;margin-bottom:5px;', '📥 Загнать авто в гараж:'));
      outsideHere.forEach(c => {
        const b = mk('button', 'width:100%;text-align:left;background:#1e293b;color:#fff;border:1px solid #38bdf8;padding:7px 10px;border-radius:8px;margin-bottom:5px;cursor:pointer;font-size:12px;', `🚗 Загнать «${c.name}» в бокс`);
        b.onclick = () => {
          if (inGarage.length >= Game.garagesOwned) return Game.notify('❌ Все купленные боксы заняты! Купите ещё гараж или выгоните авто.');
          if (Game.activeCar && Game.activeCar.id === c.id) Game.exitCar();
          c.loc = 'in_garage';
          if (typeof Game.save === 'function') Game.save();
          Game.notify(`🏠 ${c.name} убран в гараж!`); Game.openGarages();
        };
        box.appendChild(b);
      });
    }

    box.appendChild(mk('div', 'font-size:12px;font-weight:700;color:#4ade80;margin:8px 0 5px 0;', `🚘 Машины в гараже (${inGarage.length} / ${Game.garagesOwned}):`));
    if (inGarage.length === 0) {
      box.appendChild(mk('div', 'font-size:11px;color:#94a3b8;', 'В гараже пока пусто.'));
    } else {
      inGarage.forEach((c, idx) => {
        const b = mk('button', 'width:100%;text-align:left;background:#1e293b;color:#fff;border:1px solid #4ade80;padding:7px 10px;border-radius:8px;margin-bottom:5px;cursor:pointer;font-size:12px;', `🔑 Выгнать на улицу: ${c.name} (⛽ ${Math.round(c.fuel)}л)`);
        b.onclick = () => {
          c.loc = 'garages'; c.x = 240 + idx * 130;
          if (typeof Game.save === 'function') Game.save();
          Game.closeModal(); Game.notify(`🚘 ${c.name} выгнан из гаража на площадку!`);
        };
        box.appendChild(b);
      });
    }
    layer.appendChild(box);
  };

  setInterval(() => {
    const near = Game.location === 'garages' && Game.x >= 70 && Game.x <= 490;
    const btn = document.getElementById('btn-mod-ctx_garage');
    if (near && !btn) Game.addButton({ id: 'ctx_garage', icon: '🏠', label: 'ГСК Гаражи', color: 'green', onClick: () => Game.openGarages() });
    else if (!near && btn) Game.removeButton('ctx_garage');
  }, 200);
})();
