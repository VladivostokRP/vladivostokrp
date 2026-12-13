(function() {
  // 1. Улица у Больницы (детализированное здание ВКБ №1, скорая, тротуар)
  Game.customScenes['hospital_street'] = function(ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h * 0.68);
    ctx.fillStyle = '#475569'; ctx.fillRect(0, h * 0.68, w, h * 0.32);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, h * 0.68, w, 5);

    // Здание больницы
    const bx = 60, by = h * 0.22, bw = w - 280, bh = h * 0.46;
    ctx.fillStyle = '#f8fafc'; rRect(bx, by, bw, bh, 6); ctx.fill();
    ctx.fillStyle = '#0284c7'; ctx.fillRect(bx, by, bw, 22);
    ctx.fillRect(bx, by + bh - 16, bw, 16);

    // Красный крест и вывеска
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(bx + bw / 2 - 14, by - 36, 28, 8);
    ctx.fillRect(bx + bw / 2 - 4, by - 46, 8, 28);
    ctx.fillStyle = '#0369a1'; rRect(bx + bw / 2 - 110, by + 28, 220, 22, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('КЛИНИЧЕСКАЯ БОЛЬНИЦА №1', bx + bw / 2, by + 43);

    // Окна и главный вход
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        if (r === 1 && c === 2) continue;
        ctx.fillStyle = '#bae6fd';
        rRect(bx + 28 + c * ((bw - 56) / 4.3), by + 62 + r * 54, 38, 34, 3); ctx.fill();
      }
    }
    ctx.fillStyle = '#0ea5e9'; rRect(bx + bw / 2 - 28, by + bh - 76, 56, 76, 4); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();

    // Машина Скорой Помощи справа
    const ax = w - 190, ay = h * 0.56;
    ctx.fillStyle = '#fff'; rRect(ax, ay, 130, 52, 8); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(ax, ay + 24, 130, 8);
    ctx.fillStyle = '#38bdf8'; rRect(ax + 8, ay + 6, 32, 18, 3); ctx.fill();
    ctx.fillStyle = '#2563eb'; ctx.fillRect(ax + 45, ay - 6, 16, 6);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(ax + 26, ay + 52, 12, 0, Math.PI * 2); ctx.arc(ax + 104, ay + 52, 12, 0, Math.PI * 2); ctx.fill();
  };

  // 2. Холл и регистратура
  Game.customScenes['hospital_hall'] = function(ctx, w, h) {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, w, h * 0.72);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.fillStyle = '#38bdf8'; rRect(24, h * 0.36, 64, h * 0.36, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ВЫХОД', 56, h * 0.34);

    // Стойка регистратуры
    const rx = w * 0.42, ry = h * 0.48;
    ctx.fillStyle = '#0284c7'; rRect(rx, ry, 180, h * 0.24, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText('РЕГИСТРАТУРА', rx + 90, ry + 26);

    // Дверь в палату справа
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

    // Больничная койка и капельница
    const bx = w - 260, by = h * 0.56;
    ctx.fillStyle = '#0284c7'; rRect(bx, by, 170, 26, 6); ctx.fill();
    ctx.fillStyle = '#fff'; rRect(bx + 10, by - 10, 40, 12, 4); ctx.fill();
    ctx.fillStyle = '#334155'; ctx.fillRect(bx + 10, by + 26, 6, 26); ctx.fillRect(bx + 154, by + 26, 6, 26);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(bx - 24, by - 60, 4, 112);
    ctx.fillStyle = '#38bdf8'; rRect(bx - 32, by - 55, 14, 24, 4); ctx.fill();
  };
})();
