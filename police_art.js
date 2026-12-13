(function() {
  // 1. Улица у здания УМВД
  Game.customScenes['police'] = function(ctx, w, h) {
    let sky1 = '#0a0f1d', sky2 = '#1e293b';
    if (Game.hour >= 7 && Game.hour < 12) { sky1 = '#2563eb'; sky2 = '#93c5fd'; }
    else if (Game.hour >= 12 && Game.hour < 18) { sky1 = '#0284c7'; sky2 = '#e0f2fe'; }
    else if (Game.hour >= 18 && Game.hour < 23) { sky1 = '#1e1b4b'; sky2 = '#f97316'; }
    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.66);
    grad.addColorStop(0, sky1); grad.addColorStop(1, sky2);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h * 0.66);

    const walkY = h * 0.66, roadY = h * 0.77;
    ctx.fillStyle = '#475569'; ctx.fillRect(0, walkY, w, roadY - walkY);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, roadY, w, h - roadY);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let rx = 20; rx < w; rx += 64) ctx.fillRect(rx, roadY + (h - roadY) * 0.48, 36, 3);

    // Здание УМВД
    const bx = 55, by = h * 0.22, bw = w - 280, bh = walkY - by;
    ctx.fillStyle = '#cbd5e1'; rRect(bx, by, bw, bh, 6); ctx.fill();
    ctx.fillStyle = '#1e3a8a'; ctx.fillRect(bx, by, bw, 22);
    ctx.fillRect(bx, by + bh - 16, bw, 16);

    ctx.fillStyle = '#1d4ed8'; rRect(bx + bw / 2 - 125, by + 28, 250, 22, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('УМВД / ГИБДД ВЛАДИВОСТОК', bx + bw / 2, by + 43);

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = '#0f172a';
        rRect(bx + 32 + c * ((bw - 64) / 3.4), by + 60 + r * 50, 42, 30, 3); ctx.fill();
      }
    }
    ctx.fillStyle = '#1e293b'; rRect(bx + bw / 2 - 28, by + bh - 74, 56, 74, 4); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.stroke();

    // Патрульный автомобиль ДПС справа
    const px = w - 195, py = roadY - 24;
    ctx.fillStyle = '#f8fafc'; rRect(px, py, 130, 46, 8); ctx.fill();
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(px, py + 22, 130, 8);
    ctx.fillStyle = '#dc2626'; ctx.fillRect(px + 52, py - 6, 12, 6);
    ctx.fillStyle = '#2563eb'; ctx.fillRect(px + 64, py - 6, 12, 6);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(px + 26, py + 46, 11, 0, Math.PI * 2); ctx.arc(px + 104, py + 46, 11, 0, Math.PI * 2); ctx.fill();
  };

  // 2. Дежурная часть УМВД
  Game.customScenes['police_hall'] = function(ctx, w, h) {
    ctx.fillStyle = '#334155'; ctx.fillRect(0, 0, w, h * 0.72);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.fillStyle = '#38bdf8'; rRect(24, h * 0.36, 64, h * 0.36, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ВЫХОД', 56, h * 0.34);

    // Стойка дежурного и окно ГИБДД
    const dx = w * 0.40, dy = h * 0.48;
    ctx.fillStyle = '#1e3a8a'; rRect(dx, dy, 210, h * 0.24, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText('ДЕЖУРНАЯ ЧАСТЬ / МРЭО', dx + 105, dy + 26);

    // Дверь в КПЗ справа
    ctx.fillStyle = '#0f172a'; rRect(w - 110, h * 0.36, 64, h * 0.36, 4); ctx.fill();
    ctx.fillStyle = '#f87171'; ctx.fillText('КПЗ', w - 78, h * 0.34);
  };

  // 3. Камера КПЗ
  Game.customScenes['police_kpz'] = function(ctx, w, h) {
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, h * 0.72);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, h * 0.72, w, h * 0.28);
    // Решётка
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
    for (let x = 40; x < w - 40; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, h * 0.72); ctx.stroke();
    }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ИЗОЛЯТОР ВРЕМЕННОГО СОДЕРЖАНИЯ (КПЗ)', w / 2, 30);
  };
})();
