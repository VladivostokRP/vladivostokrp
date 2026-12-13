(function() {
  // 1. Улица у Больницы (живое небо по времени суток, дорога с разметкой, здание ВКБ №1, скорая)
  Game.customScenes['hospital_street'] = function(ctx, w, h) {
    // Живое небо по времени суток
    let sky1 = '#0a0f1d', sky2 = '#1e293b';
    if (Game.hour >= 7 && Game.hour < 12) { sky1 = '#2563eb'; sky2 = '#93c5fd'; }
    else if (Game.hour >= 12 && Game.hour < 18) { sky1 = '#0284c7'; sky2 = '#e0f2fe'; }
    else if (Game.hour >= 18 && Game.hour < 23) { sky1 = '#1e1b4b'; sky2 = '#f97316'; }
    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.66);
    grad.addColorStop(0, sky1); grad.addColorStop(1, sky2);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h * 0.66);

    // Солнце или Луна
    ctx.fillStyle = (Game.hour >= 7 && Game.hour < 22) ? '#fef08a' : '#f8fafc';
    ctx.beginPath(); ctx.arc(w * 0.82, h * 0.22, 22, 0, Math.PI * 2); ctx.fill();

    // Тротуар (брусчатка) и бордюр
    const walkY = h * 0.66, roadY = h * 0.77;
    ctx.fillStyle = '#475569'; ctx.fillRect(0, walkY, w, roadY - walkY);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, roadY - 4, w, 4);

    // Детализированная дорога с разметкой
    const roadGrad = ctx.createLinearGradient(0, roadY, 0, h);
    roadGrad.addColorStop(0, '#1e293b'); roadGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = roadGrad; ctx.fillRect(0, roadY, w, h - roadY);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.75)';
    for (let rx = 20; rx < w; rx += 64) ctx.fillRect(rx, roadY + (h - roadY) * 0.48, 36, 3);

    // Здание КГБУЗ «ВКБ №1»
    const bx = 60, by = h * 0.20, bw = w - 280, bh = walkY - by;
    ctx.fillStyle = '#f8fafc'; rRect(bx, by, bw, bh, 6); ctx.fill();
    ctx.fillStyle = '#0284c7'; ctx.fillRect(bx, by, bw, 20);
    ctx.fillRect(bx, by + bh - 14, bw, 14);

    // Красный крест на крыше и вывеска
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(bx + bw / 2 - 14, by - 34, 28, 8);
    ctx.fillRect(bx + bw / 2 - 4, by - 44, 8, 28);
    ctx.fillStyle = '#0369a1'; rRect(bx + bw / 2 - 110, by + 26, 220, 22, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('КЛИНИЧЕСКАЯ БОЛЬНИЦА №1', bx + bw / 2, by + 41);

    // Окна и главный вход
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        if (r === 1 && c === 2) continue;
        ctx.fillStyle = '#bae6fd';
        rRect(bx + 28 + c * ((bw - 56) / 4.3), by + 58 + r * 52, 38, 32, 3); ctx.fill();
      }
    }
    ctx.fillStyle = '#0ea5e9'; rRect(bx + bw / 2 - 28, by + bh - 74, 56, 74, 4); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();

    // Машина Скорой Помощи на дороге
    const ax = w - 190, ay = roadY - 26;
    ctx.fillStyle = '#fff'; rRect(ax, ay, 130, 50, 8); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(ax, ay + 23, 130, 8);
    ctx.fillStyle = '#38bdf8'; rRect(ax + 8, ay + 6, 32, 17, 3); ctx.fill();
    ctx.fillStyle = '#2563eb'; ctx.fillRect(ax + 45, ay - 6, 16, 6);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(ax + 26, ay + 50, 11, 0, Math.PI * 2); ctx.arc(ax + 104, ay + 50, 11, 0, Math.PI * 2); ctx.fill();
  };

  // 2. Холл и регистратура
  Game.customScenes['hospital_hall'] = function(ctx, w, h) {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, w, h * 0.72);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.fillStyle = '#38bdf8'; rRect(24, h * 0.36, 64, h * 0.36, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ВЫХОД', 56, h * 0.34);

    const rx = w * 0.42, ry = h * 0.48;
    ctx.fillStyle = '#0284c7'; rRect(rx, ry, 180, h * 0.24, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText('РЕГИСТРАТУРА', rx + 90, ry + 26);

    ctx.fillStyle = '#94a3b8'; rRect(w - 110, h * 0.36, 64, h * 0.36, 4); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.fillText('ПАЛАТЫ', w - 78, h * 0.34);
  };

  // 3. Больничная палата
  Game.customScenes['hospital_ward'] = function(ctx, w, h) {
    ctx.fillStyle = '#f1f5f9'; ctx.fillRect(0, 0, w, h * 0.72);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.fillStyle = '#64748b'; rRect(24, h * 0.36, 64, h * 0.36, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('В ХОЛЛ', 56, h * 0.34);

    const bx = w - 260, by = h * 0.56;
    ctx.fillStyle = '#0284c7'; rRect(bx, by, 170, 26, 6); ctx.fill();
    ctx.fillStyle = '#fff'; rRect(bx + 10, by - 10, 40, 12, 4); ctx.fill();
    ctx.fillStyle = '#334155'; ctx.fillRect(bx + 10, by + 26, 6, 26); ctx.fillRect(bx + 154, by + 26, 6, 26);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(bx - 24, by - 60, 4, 112);
    ctx.fillStyle = '#38bdf8'; rRect(bx - 32, by - 55, 14, 24, 4); ctx.fill();
  };
})();
