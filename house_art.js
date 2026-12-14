(function() {
  Game.houseOwned = false;
  Game.houseRentDays = 0;
  Game.houseLight = true;

  function isWinterSeason() {
    const m = Game.month || 1;
    const w = String(Game.weather || '').toLowerCase();
    const t = typeof Game.temp === 'number' ? Game.temp : 0;
    return m === 12 || m === 1 || m === 2 || w.includes('снег') || w.includes('snow') || t <= 0;
  }

  function isAutumnSeason() {
    const m = Game.month || 1;
    return m === 9 || m === 10 || m === 11;
  }

  function isRaining() {
    const w = String(Game.weather || '').toLowerCase();
    return w.includes('дожд') || w.includes('rain') || w.includes('ливень');
  }

  function isSnowing() {
    const w = String(Game.weather || '').toLowerCase();
    return w.includes('снег') || w.includes('snow') || w.includes('метель');
  }

  // 1. Детализированный Жилой Двор с пятиэтажкой
  Game.customScenes['yard'] = function(ctx, w, h) {
    const hr = typeof Game.hour === 'number' ? Game.hour : 12;
    const isNight = hr >= 19 || hr < 7;
    const isEvening = hr >= 17 && hr < 20;
    const isMorning = hr >= 6 && hr < 10;
    const winter = isWinterSeason();
    const autumn = isAutumnSeason();
    const groundY = h * 0.67;

    // --- НЕБО И АТМОСФЕРА ---
    let sky1 = '#060913', sky2 = '#172554';
    if (isMorning) { sky1 = '#3b82f6'; sky2 = '#fed7aa'; }
    else if (hr >= 10 && hr < 17) { sky1 = '#0284c7'; sky2 = '#bae6fd'; }
    else if (isEvening) { sky1 = '#1e1b4b'; sky2 = '#ea580c'; }

    if (isSnowing() || isRaining()) {
      sky1 = isNight ? '#0f172a' : '#475569';
      sky2 = isNight ? '#1e293b' : '#94a3b8';
    }

    const grad = ctx.createLinearGradient(0, 0, 0, groundY);
    grad.addColorStop(0, sky1);
    grad.addColorStop(1, sky2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, groundY);

    // Звёзды ночью (если ясно)
    if (isNight && !isSnowing() && !isRaining()) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      for (let i = 0; i < 28; i++) {
        const sx = (i * 97 + 19) % w;
        const sy = (i * 43 + 11) % (groundY * 0.45);
        ctx.fillRect(sx, sy, (i % 3 === 0) ? 2 : 1.2, (i % 3 === 0) ? 2 : 1.2);
      }
    }

    // Облака / сопки Владивостока на фоне
    ctx.fillStyle = isNight ? '#0f172a' : (winter ? '#cbd5e1' : '#64748b');
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(0, groundY - 55);
    ctx.quadraticCurveTo(w * 0.25, groundY - 95, w * 0.55, groundY - 48);
    ctx.quadraticCurveTo(w * 0.8, groundY - 82, w, groundY - 50);
    ctx.lineTo(w, groundY);
    ctx.fill();

    // --- ПАНЕЛЬНАЯ ПЯТИЭТАЖКА ---
    const bx = 42, by = h * 0.12, bw = 406, bh = groundY - by;

    // Основной фасад (тёплый бетонно-песочный оттенок)
    const wallGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
    wallGrad.addColorStop(0, isNight ? '#475569' : '#d6d3d1');
    wallGrad.addColorStop(1, isNight ? '#334155' : '#a8a29e');
    ctx.fillStyle = wallGrad;
    rRect(bx, by, bw, bh, 3);
    ctx.fill();

    // Панельные швы (сетка плит)
    ctx.strokeStyle = isNight ? 'rgba(15, 23, 42, 0.55)' : 'rgba(87, 83, 78, 0.35)';
    ctx.lineWidth = 1.2;
    for (let fl = 1; fl < 5; fl++) {
      const sy = by + (bh / 5) * fl;
      ctx.beginPath(); ctx.moveTo(bx, sy); ctx.lineTo(bx + bw, sy); ctx.stroke();
    }
    for (let col = 1; col < 5; col++) {
      const sx = bx + (bw / 5) * col;
      ctx.beginPath(); ctx.moveTo(sx, by); ctx.lineTo(sx, by + bh); ctx.stroke();
    }

    // Крыша, карниз, вентшахты и антенны
    ctx.fillStyle = isNight ? '#1e293b' : '#57534e';
    ctx.fillRect(bx - 7, by - 9, bw + 14, 10);
    // Вентиляционные будки на крыше
    ctx.fillRect(bx + 45, by - 22, 34, 13);
    ctx.fillRect(bx + bw - 95, by - 20, 28, 11);
    // ТВ-антенна
    ctx.strokeStyle = isNight ? '#64748b' : '#44403c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx + 150, by - 9); ctx.lineTo(bx + 150, by - 32);
    ctx.moveTo(bx + 138, by - 26); ctx.lineTo(bx + 162, by - 26);
    ctx.moveTo(bx + 142, by - 20); ctx.lineTo(bx + 158, by - 20);
    ctx.stroke();

    // Снежная шапка на крыше зимой
    if (winter) {
      ctx.fillStyle = '#f8fafc';
      rRect(bx - 8, by - 13, bw + 16, 6, 3);
      ctx.fill();
    }

    // Водосточные трубы по краям дома
    ctx.fillStyle = isNight ? '#334155' : '#78716c';
    ctx.fillRect(bx + 4, by, 5, bh);
    ctx.fillRect(bx + bw - 9, by, 5, bh);

    // --- ОКНА, БАЛКОНЫ, БЕЛЬЁ И ЗИМНИЙ ДЕКОР ---
    const winW = 44, winH = 30;
    for (let fl = 0; fl < 5; fl++) {
      for (let col = 0; col < 5; col++) {
        if (fl === 4 && col === 2) continue; // место под подъезд
        const wx = bx + 19 + col * 78;
        const wy = by + 13 + fl * ((bh - 10) / 5);
        const isMyWin = (fl === 2 && col === 3); // 3 этаж, 4 окно — квартира игрока

        // Определяем, горит ли свет в окне
        const hash = (fl * 13 + col * 7) % 5;
        let lit = false;
        let warmLight = true;
        if (isMyWin) {
          lit = Game.houseLight;
        } else if (isNight || isEvening) {
          lit = (hash === 0 || hash === 2 || (fl === 1 && col === 1));
          warmLight = (hash !== 2);
        }

        // Стекло окна
        ctx.fillStyle = lit ? (warmLight ? '#fef08a' : '#e0f2fe') : (isNight ? '#0f172a' : '#334155');
        rRect(wx, wy, winW, winH, 2);
        ctx.fill();

        // Шторы по бокам окна
        ctx.fillStyle = lit
          ? (warmLight ? 'rgba(217, 119, 6, 0.35)' : 'rgba(56, 189, 248, 0.3)')
          : 'rgba(15, 23, 42, 0.45)';
        ctx.fillRect(wx + 1, wy + 1, 8, winH - 2);
        ctx.fillRect(wx + winW - 9, wy + 1, 8, winH - 2);

        // Рама окна (переплёт)
        ctx.strokeStyle = isNight ? '#64748b' : '#f5f5f4';
        ctx.lineWidth = 1.6;
        rRect(wx, wy, winW, winH, 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(wx + winW * 0.58, wy);
        ctx.lineTo(wx + winW * 0.58, wy + winH);
        ctx.moveTo(wx + winW * 0.58, wy + winH * 0.42);
        ctx.lineTo(wx + winW, wy + winH * 0.42);
        ctx.stroke();

        // Подоконник
        ctx.fillStyle = isNight ? '#475569' : '#e7e5e4';
        ctx.fillRect(wx - 2, wy + winH, winW + 4, 3);

        // Зимой: снежинки и светящиеся гирлянды на части окон
        if (winter) {
          if ((fl + col) % 3 === 0) {
            // Снежинка в углу стекла
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.lineWidth = 1;
            const cx = wx + 13, cy = wy + 11;
            ctx.beginPath();
            ctx.moveTo(cx - 4, cy); ctx.lineTo(cx + 4, cy);
            ctx.moveTo(cx, cy - 4); ctx.lineTo(cx, cy + 4);
            ctx.moveTo(cx - 3, cy - 3); ctx.lineTo(cx + 3, cy + 3);
            ctx.moveTo(cx - 3, cy + 3); ctx.lineTo(cx + 3, cy - 3);
            ctx.stroke();
          }
          if ((fl * 3 + col) % 4 === 1) {
            // Новогодняя гирлянда по верху окна
            const colors = ['#ef4444', '#22c55e', '#3b82f6', '#eab308', '#ec4899'];
            for (let g = 0; g < 6; g++) {
              const gx = wx + 5 + g * 6.8;
              const gy = wy + 4 + (g % 2) * 2.5;
              ctx.fillStyle = colors[(g + fl) % colors.length];
              ctx.beginPath();
              ctx.arc(gx, gy, isNight ? 1.8 : 1.3, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Балконы на 2–5 этажах (колонки 1 и 3)
        if (fl < 4 && (col === 1 || col === 3)) {
          const balX = wx - 6, balY = wy + 16, balW = winW + 12, balH = 18;
          const isGlazed = (fl === 1 && col === 1) || (fl === 3 && col === 3);

          // Бельевые верёвки с вещами на открытых балконах
          if (!isGlazed) {
            ctx.strokeStyle = isNight ? '#94a3b8' : '#57534e';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(balX + 2, wy + 5);
            ctx.quadraticCurveTo(balX + balW / 2, wy + 9, balX + balW - 2, wy + 5);
            ctx.stroke();

            // Висящие вещи (футболка, полотенце, штаны)
            const clothes = ['#38bdf8', '#f87171', '#facc15', '#a78bfa'];
            ctx.fillStyle = clothes[(fl + col) % clothes.length];
            ctx.fillRect(balX + 7, wy + 6, 8, 9);
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(balX + 20, wy + 7, 10, 8);
            ctx.fillStyle = clothes[(fl + col + 2) % clothes.length];
            ctx.fillRect(balX + 35, wy + 6, 7, 10);
          } else {
            // Застеклённый балкон (верхняя рама)
            ctx.fillStyle = lit ? 'rgba(254, 240, 138, 0.5)' : 'rgba(148, 163, 184, 0.35)';
            ctx.fillRect(balX + 1, wy + 1, balW - 2, 15);
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1;
            ctx.strokeRect(balX + 1, wy + 1, balW - 2, 15);
          }

          // Ограждение балкона
          ctx.fillStyle = isNight ? '#475569' : '#94a3b8';
          rRect(balX, balY, balW, balH, 2);
          ctx.fill();
          ctx.strokeStyle = isNight ? '#1e293b' : '#64748b';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Вертикальные ребра плиты балкона
          ctx.beginPath();
          ctx.moveTo(balX + balW * 0.33, balY); ctx.lineTo(balX + balW * 0.33, balY + balH);
          ctx.moveTo(balX + balW * 0.66, balY); ctx.lineTo(balX + balW * 0.66, balY + balH);
          ctx.stroke();

          if (winter) {
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(balX - 1, balY - 2, balW + 2, 3);
          }
        }
      }
    }

    // --- ПОДЪЕЗД С КОЗЫРЬКОМ И ДОМОФОНОМ ---
    const px = bx + 174, py = groundY - 58;
    // Портал подъезда
    ctx.fillStyle = '#334155';
    rRect(px - 4, py - 4, 64, 62, 3);
    ctx.fill();
    // Металлическая дверь
    ctx.fillStyle = '#1e293b';
    rRect(px + 2, py + 2, 52, 56, 2);
    ctx.fill();
    // Домофон с зелёным индикатором
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px + 42, py + 26, 6, 11);
    ctx.fillStyle = '#22c55e';
