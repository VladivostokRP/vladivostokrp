(function() {
  const hallNPCs = [
    { x: 140, dir: 1, spd: 0.65, coat: '#2563eb', bag: '#0f172a' },
    { x: 320, dir: -1, spd: 0.55, coat: '#dc2626', bag: '#78350f' },
    { x: 490, dir: 1, spd: 0.75, coat: '#059669', bag: null },
    { x: 620, dir: -1, spd: 0.6, coat: '#7c3aed', bag: '#334155' }
  ];

  const depoMechs = [
    { x: 160, dir: 1, spd: 0.5 },
    { x: 460, dir: -1, spd: 0.45 },
    { x: 650, dir: -1, spd: 0.55 }
  ];

  // 1. ИНТЕРЬЕР ЗАЛА ВОКЗАЛА ВЛАДИВОСТОК
  Game.customScenes['station_hall'] = function(ctx, w, h) {
    const gY = h * 0.84;
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, gY - 80, w, h - (gY - 80));

    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, w, 36);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ЖЕЛЕЗНОДОРОЖНЫЙ ВОКЗАЛ ВЛАДИВОСТОК • ЗАЛ ОЖИДАНИЯ', w * 0.5, 23);

    // Большое электронное табло с рейсами
    const tbX = w * 0.28, tbW = w * 0.36;
    ctx.fillStyle = '#0f172a';
    rRect(tbX, 46, tbW, 76, 6); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.strokeRect(tbX, 46, tbW, 76);
    ctx.fillStyle = '#facc15'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'left';
    ctx.fillText('001Э ВЛАДИВОСТОК - ХАБАРОВСК  ПЛ.1', tbX + 10, 65);
    ctx.fillStyle = '#4ade80';
    ctx.fillText('007Э ВЛАДИВОСТОК - КОМСОМОЛЬСК ПЛ.1', tbX + 10, 84);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('6305 ВЛАДИВОСТОК - РУЖИНО     ПЛ.1', tbX + 10, 103);

    // Билетная касса слева
    ctx.fillStyle = '#1e293b';
    rRect(24, gY - 190, 135, 110, 6); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(32, gY - 182, 119, 20);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('БИЛЕТНЫЕ КАССЫ', 91, gY - 168);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(42, gY - 154, 42, 40); ctx.fillRect(98, gY - 154, 42, 40);

    // Ряды сидений в зале ожидания
    for (let row = 0; row < 2; row++) {
      const sx = 185 + row * 175, sy = gY - 108;
      ctx.fillStyle = '#475569'; ctx.fillRect(sx, sy + 14, 145, 6);
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = '#1d4ed8'; rRect(sx + 6 + c * 35, sy - 6, 28, 22, 4); ctx.fill();
      }
    }

    // СПРАВА 2 ДВЕРИ: 1) ПЛАТФОРМА 1  2) ДЕПО (ВХОД ТОЛЬКО СОТРУДНИКАМ)
    const d1X = w - 210, d2X = w - 105, dY = gY - 175;
    ctx.fillStyle = '#0f172a'; ctx.fillRect(d1X, dY, 72, 95);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(d1X + 6, dY + 6, 60, 89);
    ctx.fillStyle = '#16a34a'; rRect(d1X - 4, dY - 24, 80, 18, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 9px sans-serif';
    ctx.fillText('ПЛАТФОРМА 1', d1X + 36, dY - 12);

    ctx.fillStyle = '#334155'; ctx.fillRect(d2X, dY, 72, 95);
    ctx.fillStyle = '#dc2626'; rRect(d2X - 8, dY - 32, 88, 26, 4); ctx.fill();
    ctx.fillStyle = '#fef08a'; ctx.font = 'bold 8px sans-serif';
    ctx.fillText('ДЕПО', d2X + 36, dY - 21);
    ctx.fillStyle = '#fff'; ctx.font = '7px sans-serif';
    ctx.fillText('ТОЛЬКО СОТРУДНИКАМ', d2X + 36, dY - 11);

    // Трафик пассажиров
    hallNPCs.forEach(npc => {
      npc.x += npc.spd * npc.dir;
      if (npc.x < 70) { npc.x = 70; npc.dir = 1; }
      if (npc.x > w - 80) { npc.x = w - 80; npc.dir = -1; }
      ctx.save(); ctx.translate(npc.x, gY);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(-8, -28, 6, 24); ctx.fillRect(2, -28, 6, 24);
      ctx.fillStyle = npc.coat; rRect(-12, -56, 24, 30, 5); ctx.fill();
      ctx.fillStyle = '#f1c27d'; ctx.beginPath(); ctx.arc(0, -65, 9, 0, Math.PI * 2); ctx.fill();
      if (npc.bag) { ctx.fillStyle = npc.bag; ctx.fillRect(npc.dir > 0 ? 11 : -24, -22, 13, 18); }
      ctx.restore();
    });
  };
  function drawEP3D(ctx, x, y, w) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#cbd5e1'; rRect(0, -76, w, 68, 8); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(0, -26, w, 18); ctx.fillRect(w - 58, -76, 58, 68);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.moveTo(w - 42, -68); ctx.lineTo(w - 6, -68); ctx.lineTo(w - 2, -36); ctx.lineTo(w - 42, -36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1e293b';
    for (let wx = 20; wx < w - 85; wx += 48) { rRect(wx, -62, 34, 22, 4); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('р/д', w - 28, -13);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText('ЭП3Д-0033', 65, -13);
    ctx.fillStyle = '#090d16';
    [45, 95, w - 95, w - 45].forEach(wx => { ctx.beginPath(); ctx.arc(wx, -4, 9, 0, Math.PI * 2); ctx.fill(); });
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(90, -76); ctx.lineTo(110, -94); ctx.lineTo(140, -94); ctx.lineTo(120, -76); ctx.stroke();
    ctx.restore();
  }

  // 2. ПЛАТФОРМА 1 (Кирпичная плитка, козырьки, табло, поезда на рельсах)
  Game.customScenes['station_platform1'] = function(ctx, w, h) {
    const gY = h * 0.84;
    const isNight = Game.hour >= 18 || Game.hour < 7;
    const gr = ctx.createLinearGradient(0, 0, 0, gY - 80);
    gr.addColorStop(0, isNight ? '#0f172a' : '#38bdf8');
    gr.addColorStop(1, isNight ? '#1e293b' : '#bae6fd');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, gY);

    ctx.fillStyle = '#475569'; ctx.fillRect(0, gY - 95, w, 18);
    drawEP3D(ctx, w * 0.25, gY - 86, 380);

    // Платформа из кирпичной плитки
    ctx.fillStyle = '#9a3412'; ctx.fillRect(0, gY - 80, w, h - (gY - 80));
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1;
    for (let py = gY - 72; py < h; py += 16) {
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
      for (let px = (py % 32 === 0 ? 0 : 18); px < w; px += 36) {
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + 16); ctx.stroke();
      }
    }

    // Козырьки и табло
    ctx.fillStyle = '#1e293b'; ctx.fillRect(40, gY - 220, w - 80, 14);
    [120, w * 0.5, w - 120].forEach(kx => { ctx.fillRect(kx - 5, gY - 206, 10, 126); });
    ctx.fillStyle = '#0f172a'; rRect(w * 0.5 - 115, gY - 198, 230, 38, 5); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.strokeRect(w * 0.5 - 115, gY - 198, 230, 38);
    ctx.fillStyle = '#facc15'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
    ctx.fillText('ПЛАТФОРМА 1 • ПОСАДКА ОТКРЫТА', w * 0.5, gY - 175);

    ctx.fillStyle = '#16a34a'; ctx.fillRect(22, gY - 175, 68, 95);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText('В ВОКЗАЛ', 56, gY - 182);
  };

  // 3. ДЕПО (Ангар, лампы, механики в мазуте, поезд ЭП3Д-0033)
  Game.customScenes['station_depo'] = function(ctx, w, h) {
    const gY = h * 0.84;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gY - 80, w, h - (gY - 80));

    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, 24);
    for (let lx = 110; lx < w - 80; lx += 180) {
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lx, 24); ctx.lineTo(lx, 48); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.moveTo(lx - 22, 56); ctx.lineTo(lx + 22, 56); ctx.lineTo(lx + 12, 46); ctx.lineTo(lx - 12, 46); ctx.closePath(); ctx.fill();
    }

    ctx.fillStyle = '#dc2626'; rRect(w * 0.5 - 150, 32, 300, 24, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('МОТОРВАГОННОЕ ДЕПО ТЧЭ-2 • ВЛАДИВОСТОК', w * 0.5, 48);

    ctx.fillStyle = '#0f172a'; ctx.fillRect(18, gY - 170, 64, 90);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(20, gY - 190, 60, 16);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 9px sans-serif'; ctx.fillText('В ВОКЗАЛ', 50, gY - 179);

    drawEP3D(ctx, w * 0.24, gY - 76, 420);

    // Механики в спецодежде с пятнами мазута
    depoMechs.forEach(m => {
      m.x += m.spd * m.dir;
      if (m.x < 100) { m.x = 100; m.dir = 1; }
      if (m.x > w - 80) { m.x = w - 80; m.dir = -1; }
      ctx.save(); ctx.translate(m.x, gY);
      ctx.fillStyle = '#1e3a8a'; ctx.fillRect(-8, -28, 6, 24); ctx.fillRect(2, -28, 6, 24);
      rRect(-12, -56, 24, 30, 5); ctx.fill();
      ctx.fillStyle = '#f97316'; ctx.fillRect(-12, -46, 24, 6);
      ctx.fillStyle = '#090d16';
      ctx.beginPath(); ctx.arc(-4, -36, 3.5, 0, Math.PI * 2); ctx.arc(5, -20, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f1c27d'; ctx.beginPath(); ctx.arc(0, -65, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -68, 9.5, Math.PI, 0); ctx.fill();
      ctx.restore();
    });
  };
  Game.onTickHooks.push(function() {
    if (!Game.rzd || !Game.rzd.onShift || Game.location === 'rzd_cab') return;
    const y = canvas.height * 0.84;
    ctx.save(); ctx.translate(Game.x, y);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(-11, -34, 9, 26); ctx.fillRect(2, -34, 9, 26);
    ctx.fillStyle = '#1e3a8a'; rRect(-15, -66, 30, 34, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-4, -66); ctx.lineTo(4, -66); ctx.lineTo(0, -52); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(-1.5, -64, 3, 14);
    ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.arc(0, -79, 11.5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#090d16'; ctx.fillRect(Game.dir > 0 ? 0 : -17, -81, 17, 3);
    ctx.restore();
  });

  const stBtns = {};
  const syncSt = (id, cond, icon, label, color, fn) => {
    if (cond && !stBtns[id]) { stBtns[id] = true; Game.addButton({ id, icon, label, color, onClick: fn }); }
    else if (!cond && stBtns[id]) { stBtns[id] = false; Game.removeButton(id); }
  };
  const clearSt = () => Object.keys(stBtns).forEach(k => { if (stBtns[k]) { stBtns[k] = false; Game.removeButton(k); } });

  Game.onTickHooks.push(function() {
    const w = canvas.width, loc = Game.location, x = Game.x;

    syncSt('enter_vokzal', loc === 'station_square' && Math.abs(x - 155) < 65, '🏛️', 'Войти в вокзал', 'green', () => {
      clearSt(); Game.setLocation('station_hall', 'Вокзал Владивосток', true, 120);
    });
    syncSt('hall_out_street', loc === 'station_hall' && x < 75, '🚪', 'На площадь', 'red', () => {
      clearSt(); Game.setLocation('station_square', 'Вокзал', false, 155);
    });
    syncSt('hall_to_plat1', loc === 'station_hall' && Math.abs(x - (w - 174)) < 50, '🚉', 'Платформа 1', 'green', () => {
      clearSt(); Game.setLocation('station_platform1', 'Платформа 1', false, 90);
    });
    syncSt('hall_to_depo', loc === 'station_hall' && Math.abs(x - (w - 69)) < 50, '🚆', 'В ДЕПО', 'blue', () => {
      if (!Game.rzd || !Game.rzd.hired) return Game.notify('⛔ Вход в ДЕПО только для сотрудников ОАО «РЖД»!');
      clearSt(); Game.setLocation('station_depo', 'Моторвагонное ДЕПО', true, 90);
    });
    syncSt('plat1_to_hall', loc === 'station_platform1' && x < 95, '🏛️', 'В зал вокзала', 'red', () => {
      clearSt(); Game.setLocation('station_hall', 'Вокзал Владивосток', true, w - 174);
    });
    syncSt('depo_to_hall', loc === 'station_depo' && x < 95, '🏛️', 'В зал вокзала', 'red', () => {
      clearSt(); Game.setLocation('station_hall', 'Вокзал Владивосток', true, w - 69);
    });
  });
})();
