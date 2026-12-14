(function() {
  Game.houseOwned = false;
  Game.houseRentDays = 0;
  Game.houseLight = true;

  // 1. Жилой Двор с пятиэтажкой
  Game.customScenes['yard'] = function(ctx, w, h) {
    let sky1 = '#0a0f1d', sky2 = '#1e293b';
    if (Game.hour >= 7 && Game.hour < 12) { sky1 = '#2563eb'; sky2 = '#93c5fd'; }
    else if (Game.hour >= 12 && Game.hour < 18) { sky1 = '#0284c7'; sky2 = '#e0f2fe'; }
    else if (Game.hour >= 18 && Game.hour < 23) { sky1 = '#1e1b4b'; sky2 = '#f97316'; }
    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.68);
    grad.addColorStop(0, sky1); grad.addColorStop(1, sky2);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h * 0.68);

    // Асфальт и тротуар двора
    const groundY = h * 0.68;
    ctx.fillStyle = '#334155'; ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = '#475569'; ctx.fillRect(0, groundY, w, 18);

    // Панельная пятиэтажка
    const bx = 50, by = h * 0.14, bw = 390, bh = groundY - by;
    ctx.fillStyle = '#cbd5e1'; rRect(bx, by, bw, bh, 4); ctx.fill();
    ctx.fillStyle = '#475569'; ctx.fillRect(bx - 6, by - 8, bw + 12, 10);

    const isNight = Game.hour >= 18 || Game.hour < 7;
    for (let fl = 0; fl < 5; fl++) {
      for (let col = 0; col < 5; col++) {
        if (fl === 4 && col === 2) continue; // место под подъезд
        const wx = bx + 22 + col * 72, wy = by + 16 + fl * 46;
        const isMyWin = fl === 2 && col === 3;
        let lit = isMyWin ? Game.houseLight : (isNight && ((fl * 7 + col * 3) % 2 === 0));
        ctx.fillStyle = lit ? '#fef08a' : '#1e293b';
        rRect(wx, wy, 42, 28, 2); ctx.fill();
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.stroke();
        // Балкон на 2-5 этажах
        if (fl < 4 && (col === 1 || col === 3)) {
          ctx.fillStyle = '#94a3b8'; ctx.fillRect(wx - 4, wy + 18, 50, 14);
        }
      }
    }

    // Подъезд с козырьком и табличкой адреса
    const px = bx + 164, py = groundY - 56;
    ctx.fillStyle = '#1e293b'; rRect(px, py, 56, 56, 3); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.fillRect(px - 8, py - 8, 72, 8);
    ctx.fillStyle = '#0284c7'; rRect(px - 18, py - 26, 92, 15, 3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('СВЕТЛАНСКАЯ, 45', px + 28, py - 15);

    // Детская площадка и дерево справа
    ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.arc(w - 140, groundY - 65, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#78350f'; ctx.fillRect(w - 145, groundY - 35, 10, 35);
    ctx.fillStyle = '#eab308'; rRect(w - 260, groundY - 42, 48, 42, 4); ctx.fill();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(w - 212, groundY - 26); ctx.lineTo(w - 175, groundY); ctx.stroke();
  };

  // 2. Интерьер Квартиры
  Game.customScenes['apartment'] = function(ctx, w, h) {
    const flY = h * 0.72;
    ctx.fillStyle = Game.houseLight ? '#fef3c7' : '#1e293b'; ctx.fillRect(0, 0, w, flY);
    ctx.fillStyle = Game.houseLight ? '#b45309' : '#0f172a'; ctx.fillRect(0, flY, w, h - flY);

    // Входная дверь слева
    ctx.fillStyle = '#78350f'; rRect(26, h * 0.34, 64, flY - h * 0.34, 4); ctx.fill();
    ctx.fillStyle = '#eab308'; ctx.beginPath(); ctx.arc(80, h * 0.54, 4, 0, Math.PI * 2); ctx.fill();

    // Окно
    ctx.fillStyle = (Game.hour >= 7 && Game.hour < 20) ? '#7dd3fc' : '#0f172a';
    rRect(140, h * 0.28, 110, 85, 4); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();

    // Кровать справа
    const bx = w - 240, by = h * 0.56;
    ctx.fillStyle = '#78350f'; rRect(bx, by, 180, 36, 6); ctx.fill();
    ctx.fillStyle = '#38bdf8'; rRect(bx + 10, by - 8, 160, 18, 5); ctx.fill();
    ctx.fillStyle = '#fff'; rRect(bx + 130, by - 14, 36, 12, 4); ctx.fill();

    // Люстра и эффект темноты при выключенном свете
    ctx.fillStyle = Game.houseLight ? '#fef08a' : '#475569';
    ctx.beginPath(); ctx.arc(w * 0.5, 22, 14, 0, Math.PI * 2); ctx.fill();
    if (!Game.houseLight) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
      ctx.fillRect(0, 0, w, h);
    }
  };
})();
