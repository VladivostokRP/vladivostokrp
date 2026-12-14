(function() {
  Game.houseOwned = false;
  Game.houseRentDays = 0;
  Game.houseLight = true;

  function hash(n) {
    return Math.abs(Math.sin(n * 127.1 + 311.7) * 43758.5453) % 1;
  }

  function box(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r || 0);
    } else {
      ctx.rect(x, y, w, h);
    }
  }

  // 1. Детализированный Жилой Двор с пятиэтажкой
  Game.customScenes['yard'] = function(ctx, w, h) {
    const season = Game.getSeason ? Game.getSeason() : 'Зима';
    const isWinter = season === 'Зима';
    const isAutumn = season === 'Осень';
    const isNight = Game.hour >= 18 || Game.hour < 7;
    const isEvening = Game.hour >= 18 && Game.hour < 22;
    const groundY = h * 0.68;

    // --- 1. НЕБО ---
    let sky1 = '#060a14', sky2 = '#162038', sky3 = '#243454';
    if (Game.hour >= 7 && Game.hour < 11) {
      sky1 = '#1d4ed8'; sky2 = '#60a5fa'; sky3 = '#fde68a';
    } else if (Game.hour >= 11 && Game.hour < 17) {
      sky1 = '#0284c7'; sky2 = '#38bdf8'; sky3 = '#e0f2fe';
    } else if (Game.hour >= 17 && Game.hour < 20) {
      sky1 = '#1e1b4b'; sky2 = '#9d174d'; sky3 = '#fb923c';
    }
    const grad = ctx.createLinearGradient(0, 0, 0, groundY);
    grad.addColorStop(0, sky1);
    grad.addColorStop(0.65, sky2);
    grad.addColorStop(1, sky3);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, groundY);

    // Звёзды и луна ночью / Солнце днём
    if (isNight) {
      ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 36; i++) {
        const sx = hash(i + 10) * w;
        const sy = hash(i + 50) * h * 0.35;
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(w - 110, 68, 20, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
      ctx.beginPath();
      ctx.arc(w - 120, 74, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Сопки Владивостока на заднем плане
    ctx.fillStyle = isNight ? '#0f172a' : (isWinter ? '#94a3b8' : '#475569');
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(0, h * 0.48);
    ctx.quadraticCurveTo(w * 0.25, h * 0.36, w * 0.55, h * 0.49);
    ctx.quadraticCurveTo(w * 0.8, h * 0.39, w, h * 0.46);
    ctx.lineTo(w, groundY);
    ctx.fill();

    // --- 2. ДЕТАЛИЗИРОВАННАЯ ПАНЕЛЬНАЯ ПЯТИЭТАЖКА ---
    const bx = 42, by = h * 0.11, bw = 440, bh = groundY - by;
    const wallGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
    wallGrad.addColorStop(0, '#cbd5e1');
    wallGrad.addColorStop(0.5, '#d6dee8');
    wallGrad.addColorStop(1, '#b8c4d4');
    ctx.fillStyle = wallGrad;
    box(ctx, bx, by, bw, bh, 3);
    ctx.fill();

    // Панельные швы
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
    ctx.lineWidth = 1.2;
    for (let col = 1; col < 5; col++) {
      const lx = bx + col * (bw / 5);
      ctx.beginPath(); ctx.moveTo(lx, by); ctx.lineTo(lx, groundY); ctx.stroke();
    }
    for (let fl = 1; fl < 5; fl++) {
      const ly = by + fl * (bh / 5);
      ctx.beginPath(); ctx.moveTo(bx, ly); ctx.lineTo(bx + bw, ly); ctx.stroke();
    }

    // Крыша, антенны и сугроб
    ctx.fillStyle = '#334155';
    ctx.fillRect(bx - 6, by - 10, bw + 12, 11);
    if (isWinter) {
      ctx.fillStyle = '#f8fafc';
      box(ctx, bx - 6, by - 14, bw + 12, 6, 3);
      ctx.fill();
    }
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + 70, by - 10); ctx.lineTo(bx + 70, by - 36);
    ctx.moveTo(bx + 56, by - 28); ctx.lineTo(bx + 84, by - 28);
    ctx.moveTo(bx + 360, by - 10); ctx.lineTo(bx + 360, by - 32);
    ctx.stroke();

    // Водосточные трубы
    ctx.fillStyle = '#64748b';
    ctx.fillRect(bx + 6, by, 6, bh);
    ctx.fillRect(bx + bw - 12, by, 6, bh);

    // Окна, балконы, бельевые верёвки, снежинки и гирлянды
    const clothColors = ['#ef4444', '#38bdf8', '#facc15', '#ffffff', '#a855f7', '#22c55e'];
    for (let fl = 0; fl < 5; fl++) {
      for (let col = 0; col < 5; col++) {
        if (fl === 4 && col === 2) continue;

        const cellW = bw / 5;
        const cellH = bh / 5;
        const wx = bx + col * cellW + 20;
        const wy = by + fl * cellH + 12;
        const ww = 48, wh = 30;

        const isMyWin = fl === 2 && col === 3;
        const winSeed = fl * 11 + col * 5;
        const lit = isMyWin ? Game.houseLight : (isNight && hash(winSeed) > 0.38);

        ctx.fillStyle = lit ? '#fef08a' : '#1e293b';
        box(ctx, wx, wy, ww, wh, 2);
        ctx.fill();

        if (lit) {
          ctx.fillStyle = 'rgba(254, 240, 138, 0.16)';
          ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
        }

        // Рама окна
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath();
        ctx.moveTo(wx + ww * 0.55, wy); ctx.lineTo(wx + ww * 0.55, wy + wh);
        ctx.moveTo(wx + ww * 0.55, wy + wh * 0.4); ctx.lineTo(wx + ww, wy + wh * 0.4);
        ctx.stroke();

        // Зимой: снежинки и цветные гирлянды
        if (isWinter && hash(winSeed + 2) > 0.45) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('❄', wx + 13, wy + 18);
          const gColors = ['#ef4444', '#22c55e', '#38bdf8', '#facc15'];
          for (let g = 0; g < 5; g++) {
            ctx.fillStyle = gColors[(g + fl) % gColors.length];
            ctx.beginPath();
            ctx.arc(wx + 6 + g * 9, wy + 4 + (g % 2) * 2, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Подоконник
        ctx.fillStyle = isWinter ? '#f1f5f9' : '#64748b';
        ctx.fillRect(wx - 3, wy + wh, ww + 6, 4);

        // Балконы на 2-5 этажах
        if (fl < 4 && (col === 1 || col === 3)) {
          const balX = wx - 8;
          const balY = wy + 16;
          const balW = ww + 16;
          const balH = 22;

          // Бельевые верёвки с вещами
          if (hash(winSeed + 9) > 0.35) {
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(balX + 2, wy + 4);
            ctx.quadraticCurveTo(balX + balW / 2, wy + 9, balX + balW - 2, wy + 4);
            ctx.stroke();

            for (let item = 0; item < 3; item++) {
              const ix = balX + 10 + item * 16;
              const iy = wy + 6 + (item === 1 ? 2 : 0);
              ctx.fillStyle = clothColors[(winSeed + item) % clothColors.length];
              ctx.fillRect(ix, iy, 9, item === 1 ? 11 : 8);
            }
          }

          ctx.fillStyle = col === 1 ? '#64748b' : '#475569';
          box(ctx, balX, balY, balW, balH, 2);
          ctx.fill();
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(balX, balY, balW, balH);

          if (isWinter) {
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(balX - 1, balY - 2, balW + 2, 3);
          }
        }
      }
    }

    // Подъезд с козырьком, домофоном и табличкой адреса
    const px = bx + bw * 0.5 - 32, py = groundY - 64;
    ctx.fillStyle = '#334155';
    box(ctx, px - 6, py - 6, 76, 70, 3);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    box(ctx, px + 6, py + 6, 52, 58, 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 24, py + 14, 16, 18);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(px + 48, py + 32, 5, 8);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px - 14, py - 10, 92, 8);
    if (isWinter) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px - 14, py - 14, 92, 4);
    }
    ctx.fillStyle = '#0369a1';
    box(ctx, px - 22, py - 30, 108, 16, 3);
    ctx.fill();
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('СВЕТЛАНСКАЯ, 45', px + 32, py - 19);

    // --- 3. ДЕТАЛИЗИРОВАННЫЙ ДВОР И ДОРОГА ---
    ctx.fillStyle = isWinter ? '#cbd5e1' : '#64748b';
    ctx.fillRect(0, groundY, w, 26);
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
    ctx.lineWidth = 1;
    for (let tx = 0; tx < w; tx += 36) {
      ctx.beginPath(); ctx.moveTo(tx, groundY); ctx.lineTo(tx, groundY + 26); ctx.stroke();
    }

    // Бордюр
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, groundY + 26, w, 6);

    // Дворовая дорога
    const roadY = groundY + 32;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, roadY, w, h - roadY);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.fillRect(110, roadY + 18, 46, 12);
    ctx.fillRect(420, roadY + 42, 65, 14);
    ctx.fillRect(710, roadY + 24, 52, 10);

    // Канализационный люк
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(310, roadY + 48, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Дорожная разметка
    ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
    for (let rx = 20; rx < w; rx += 75) {
      ctx.fillRect(rx, roadY + (h - roadY) * 0.52, 42, 4);
    }

    // Припаркованный автомобиль
    const carX = 530, carY = groundY + 4;
    ctx.fillStyle = '#475569';
    box(ctx, carX, carY - 16, 108, 22, 5); ctx.fill();
    box(ctx, carX + 18, carY - 30, 66, 16, 6); ctx.fill();
    ctx.fillStyle = '#0f172a';
    box(ctx, carX + 23, carY - 27, 25, 11, 2); ctx.fill();
    box(ctx, carX + 52, carY - 27, 26, 11, 2); ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath(); ctx.arc(carX + 24, carY + 6, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(carX + 84, carY + 6, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(carX + 24, carY + 6, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(carX + 84, carY + 6, 4, 0, Math.PI * 2); ctx.fill();

    // Скамейка и урна
    const benchX = px + 88, benchY = groundY - 12;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(benchX, benchY, 44, 5);
