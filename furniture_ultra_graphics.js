// furniture_ultra_graphics.js — Сверхдетализированная мебель на Canvas + визуализация действий игрока
(function() {
  if (window._furnUltraGfxLoaded) return;
  window._furnUltraGfxLoaded = true;

  function shadeCol(hex, amt) {
    let c = String(hex || '#64748b').replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const num = parseInt(c, 16) || 0x64748b;
    const r = Math.min(255, Math.max(0, (num >> 16) + amt));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amt));
    const b = Math.min(255, Math.max(0, (num & 0xff) + amt));
    return `rgb(${r},${g},${b})`;
  }

  function getActiveHouseData() {
    const re = typeof window.getEstateState === 'function' ? window.getEstateState() : Game.realEstate;
    if (Game.location === 'custom_house' && re && re.activePlotId && re.houses[re.activePlotId]) {
      return { house: re.houses[re.activePlotId], floor: re.activeFloor || 1, roomIdx: re.activeRoomIdx || 0 };
    }
    if (Game.location === 'apartment') {
      Game.apartmentFurniture = Game.apartmentFurniture || [];
      return { house: { furniture: Game.apartmentFurniture }, floor: 1, roomIdx: 0 };
    }
    return null;
  }

  window.getActiveHouseData = getActiveHouseData;
  function drawUltraSofaOrBed(ctx, kind, col, sideView, nowMs) {
    if (kind === 'sofa' || kind === 'armchair') {
      const sw = kind === 'armchair' ? 54 : (sideView ? 62 : 118);
      // Ножки из тёмного дуба
      ctx.fillStyle = '#291509';
      ctx.fillRect(-sw / 2 + 6, -9, 7, 9);
      ctx.fillRect(sw / 2 - 13, -9, 7, 9);

      // Спинка дивана с объёмным градиентом и утяжкой
      const backGrad = ctx.createLinearGradient(0, -56, 0, -24);
      backGrad.addColorStop(0, shadeCol(col, 18));
      backGrad.addColorStop(1, shadeCol(col, -22));
      ctx.fillStyle = backGrad;
      ctx.beginPath(); ctx.roundRect(-sw / 2 + 4, -54, sw - 8, 30, [9, 9, 2, 2]); ctx.fill();
      ctx.strokeStyle = shadeCol(col, -38); ctx.lineWidth = 1.5; ctx.stroke();

      // Декоративные пуговицы спинки
      ctx.fillStyle = shadeCol(col, -45);
      for (let bx = -sw / 2 + 18; bx <= sw / 2 - 18; bx += 22) {
        ctx.beginPath(); ctx.arc(bx, -40, 2.2, 0, Math.PI * 2); ctx.fill();
      }

      // Мягкие подушки сиденья и подлокотники
      ctx.fillStyle = shadeCol(col, 10);
      ctx.beginPath(); ctx.roundRect(-sw / 2 + 6, -30, sw - 12, 16, 5); ctx.fill();
      ctx.fillStyle = shadeCol(col, -12);
      ctx.beginPath(); ctx.roundRect(-sw / 2 - 4, -38, 13, 30, 6); ctx.fill();
      ctx.beginPath(); ctx.roundRect(sw / 2 - 9, -38, 13, 30, 6); ctx.fill();

      // Контрастная диванная подушка сбоку
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.roundRect(-sw / 2 + 11, -43, 16, 15, 4); ctx.fill();
    } else {
      // Кровати (1-спальная, 2-спальная, двухъярусная)
      const bw = kind === 'bed1' ? 84 : 116;
      const tiers = kind === 'bunk' ? [0, -48] :;

      // Высокое деревянное изголовье с филёнками
      ctx.fillStyle = '#451a03';
      ctx.beginPath(); ctx.roundRect(-bw / 2, kind === 'bunk' ? -98 : -56, 9, kind === 'bunk' ? 98 : 56, 3); ctx.fill();
      ctx.beginPath(); ctx.roundRect(bw / 2 - 8, kind === 'bunk' ? -98 : -36, 8, kind === 'bunk' ? 98 : 36, 3); ctx.fill();

      tiers.forEach(ty => {
        // Царга (каркас)
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-bw / 2 + 6, ty - 20, bw - 12, 11);
        // Белый ортопедический матрас
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.roundRect(-bw / 2 + 8, ty - 28, bw - 16, 10, 4); ctx.fill();
        // Пышная подушка у изголовья
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.roundRect(-bw / 2 + 11, ty - 35, 22, 9, 4); ctx.fill();
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1; ctx.stroke();
        // Стёганое одеяло выбранной расцветки со складками
        const quiltGrad = ctx.createLinearGradient(0, ty - 31, 0, ty - 17);
        quiltGrad.addColorStop(0, shadeCol(col, 15));
        quiltGrad.addColorStop(1, shadeCol(col, -20));
        ctx.fillStyle = quiltGrad;
        ctx.beginPath(); ctx.roundRect(-bw / 2 + 30, ty - 30, bw - 38, 14, 4); ctx.fill();
      });

      if (kind === 'bunk') {
        // Приставная лесенка на 2-й ярус
        ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(bw / 2 - 22, 0); ctx.lineTo(bw / 2 - 22, -76);
        ctx.moveTo(bw / 2 - 10, 0); ctx.lineTo(bw / 2 - 10, -76); ctx.stroke();
        for (let sy = -16; sy >= -68; sy -= 16) {
          ctx.beginPath(); ctx.moveTo(bw / 2 - 22, sy); ctx.lineTo(bw / 2 - 10, sy); ctx.stroke();
        }
      }
    }
  }
  function drawUltraPcDesk(ctx, f, col, nowMs) {
    const dw = 114;
    // Левая и правая тумбы с выдвижными ящиками
    ctx.fillStyle = shadeCol(col, -12);
    ctx.fillRect(-dw / 2 + 4, -44, 28, 44);
    ctx.fillRect(dw / 2 - 32, -44, 28, 44);

    // Фасады ящиков с хромированными ручками
    ctx.strokeStyle = shadeCol(col, -35); ctx.lineWidth = 1.2;
    for (let y = -41; y <= -15; y += 14) {
      ctx.strokeRect(-dw / 2 + 6, y, 24, 12);
      ctx.strokeRect(dw / 2 - 30, y, 24, 12);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-dw / 2 + 14, y + 5, 8, 2);
      ctx.fillRect(dw / 2 - 22, y + 5, 8, 2);
    }

    // Толстая столешница
    ctx.fillStyle = shadeCol(col, 14);
    ctx.beginPath(); ctx.roundRect(-dw / 2, -49, dw, 6, 2); ctx.fill();

    // Если на стол установлен ПК (f.hasPc или Game.techState.installedPc)
    const hasPc = !!(f.hasPc || (Game.techState && Game.techState.installedPc));
    const isGaming = (f.pcTier === 'gaming') || (Game.techState && Game.techState.installedPc && Game.techState.installedPc.pcTier === 'gaming');

    if (hasPc) {
      // Системный блок со стеклянной стенкой и RGB-кулерами
      ctx.fillStyle = '#090d16';
      ctx.beginPath(); ctx.roundRect(24, -82, 24, 33, 3); ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.2; ctx.stroke();

      const rgbHue = Math.floor((nowMs / 15) % 360);
      const fanCol = isGaming ? `hsl(${rgbHue}, 90%, 60%)` : '#38bdf8';
      ctx.strokeStyle = fanCol; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(36, -72, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(36, -59, 5, 0, Math.PI * 2); ctx.stroke();

      // Изогнутый широкоформатный монитор на V-образной ножке
      ctx.fillStyle = '#475569';
      ctx.fillRect(-15, -55, 8, 6);
      ctx.fillRect(-23, -50, 24, 2.5);
      ctx.fillStyle = '#020617';
      ctx.beginPath(); ctx.roundRect(-42, -88, 60, 35, 4); ctx.fill();
      const scrGrad = ctx.createLinearGradient(-39, -85, 15, -56);
      scrGrad.addColorStop(0, isGaming ? '#312e81' : '#0284c7');
      scrGrad.addColorStop(1, isGaming ? '#be185d' : '#38bdf8');
      ctx.fillStyle = scrGrad;
      ctx.fillRect(-39, -85, 54, 29);

      // Коврик, механическая клавиатура с подсветкой и мышь
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-38, -48, 44, 2.5);
      ctx.fillStyle = fanCol;
      ctx.fillRect(-35, -49.5, 28, 1.5);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-2, -49.5, 6, 2);
    } else {
      // На пустом компьютерном столе лежит аккуратный блокнот с ручкой
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-22, -51, 18, 2.5);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(-1, -50.5, 11, 1.5);
    }
  }
  function drawUltraKitchenAndStorage(ctx, kind, col, nowMs) {
    if (kind === 'kitchen' || kind === 'stove' || kind === 'ksink' || kind === 'microwave') {
      const kw = kind === 'kitchen' ? 128 : 82;
      // Нижние модули с фасадами и цоколем
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-kw / 2 + 4, -6, kw - 8, 6);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(-kw / 2, -52, kw, 46, 3); ctx.fill();

      // Вертикальные дверцы и ящики со стальными ручками
      ctx.strokeStyle = shadeCol(col, -32); ctx.lineWidth = 1.4;
      const colsCount = kind === 'kitchen' ? 3 : 2;
      const cellW = kw / colsCount;
      for (let i = 0; i < colsCount; i++) {
        const cx = -kw / 2 + i * cellW;
        ctx.strokeRect(cx + 2, -49, cellW - 4, 40);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(cx + cellW - 7, -36, 2.5, 12);
      }

      // Столешница под мрамор
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(-kw / 2 - 2, -56, kw + 4, 5);

      if (kind === 'kitchen') {
        // Навесные шкафы со стеклянными витринами
        ctx.fillStyle = col;
        ctx.fillRect(-kw / 2, -138, kw, 44);
        ctx.fillStyle = 'rgba(186,230,253,0.45)';
        ctx.fillRect(-kw / 2 + 8, -132, 32, 32);
        ctx.fillRect(kw / 2 - 40, -132, 32, 32);
      }
      if (kind === 'stove') {
        // Духовой шкаф со стеклом, конфорки и купольная вытяжка
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-24, -44, 48, 30);
        ctx.fillStyle = '#334155';
        ctx.fillRect(-19, -39, 38, 20);
        // Кастрюля на плите с лёгким паром
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-16, -66, 20, 10);
        // Вытяжка сверху
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-12, -155, 24, 26);
        ctx.beginPath(); ctx.moveTo(-34, -114); ctx.lineTo(34, -114); ctx.lineTo(14, -129); ctx.lineTo(-14, -129); ctx.closePath(); ctx.fill();
      }
      if (kind === 'ksink') {
        // Высокий хромированный гусак смесителя
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(0, -72); ctx.arc(7, -72, 7, Math.PI, 0); ctx.stroke();
      }
      if (kind === 'microwave') {
        // Микроволновка с подсветкой и мультиварка рядом
        ctx.fillStyle = col;
        ctx.fillRect(-32, -78, 36, 22);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-29, -74, 22, 14);
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.roundRect(10, -74, 22, 18, 5); ctx.fill();
      }
    } else {
      // Шкаф-купе, холодильник, морозилка, комод, стеллаж
      const isTall = kind === 'wardrobe' || kind === 'fridge' || kind === 'rack';
      const sw = kind === 'wardrobe' ? 84 : 62;
      const sh = isTall ? 132 : 56;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(-sw / 2, -sh, sw, sh, 4); ctx.fill();
      ctx.strokeStyle = shadeCol(col, -35); ctx.lineWidth = 1.6;
      ctx.strokeRect(-sw / 2, -sh, sw, sh);

      if (kind === 'fridge') {
        // Двухкамерный холодильник с горизонтальным разделением и дисплеем
        ctx.beginPath(); ctx.moveTo(-sw / 2, -46); ctx.lineTo(sw / 2, -46); ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.fillRect(-8, -104, 16, 22);
        ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 8px sans-serif'; ctx.fillText('+4°', 0, -90);
        ctx.fillStyle = '#64748b'; ctx.fillRect(sw / 2 - 8, -96, 3, 28); ctx.fillRect(sw / 2 - 8, -38, 3, 22);
      } else if (kind === 'rack') {
        // Открытые полки с книгами и декором
        for (let py = -sh + 26; py < -10; py += 26) {
          ctx.fillStyle = shadeCol(col, -25); ctx.fillRect(-sw / 2 + 3, py, sw - 6, 4);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(-sw / 2 + 10, py - 14, 6, 14);
          ctx.fillStyle = '#38bdf8'; ctx.fillRect(-sw / 2 + 18, py - 16, 6, 16);
          ctx.fillStyle = '#eab308'; ctx.fillRect(-sw / 2 + 26, py - 12, 6, 12);
        }
      } else {
        ctx.beginPath(); ctx.moveTo(0, -sh); ctx.lineTo(0, 0); ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-6, -sh / 2 - 8, 2.5, 16);
        ctx.fillRect(4, -sh / 2 - 8, 2.5, 16);
      }
    }
  }
  function drawUltraBathAndDecor(ctx, f, col, w, x, nowMs) {
    const kind = f.item.kind;

    if (kind === 'bath' || kind === 'jacuzzi') {
      // Объёмная акриловая ванна / джакузи с экраном, смесителем и пузырьками
      const bw = 108;
      const bGrad = ctx.createLinearGradient(0, -38, 0, 0);
      bGrad.addColorStop(0, '#ffffff');
      bGrad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = bGrad;
      ctx.beginPath(); ctx.roundRect(-bw / 2, -36, bw, 36, [4, 4, 16, 16]); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.stroke();

      // Голубая вода и пузырьки джакузи
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-bw / 2 + 6, -34, bw - 12, 6);
      if (kind === 'jacuzzi') {
        ctx.fillStyle = '#ffffff';
        for (let b = 0; b < 8; b++) {
          const bx = -36 + b * 10 + Math.sin(nowMs / 200 + b) * 2;
          ctx.beginPath(); ctx.arc(bx, -35 - (b % 2) * 2, 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Хромированный смеситель с душем
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-bw / 2 + 12, -36); ctx.lineTo(-bw / 2 + 12, -52); ctx.lineTo(-bw / 2 + 22, -48); ctx.stroke();
    } else if (kind === 'shower') {
      // Душевая кабина с поддоном, стеклянной перегородкой и тропическим душем
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-34, -10, 68, 10);
      ctx.fillStyle = 'rgba(186,230,253,0.42)';
      ctx.fillRect(-32, -134, 64, 124);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5;
      ctx.strokeRect(-32, -134, 64, 124);
      // Верхняя лейка тропического душа
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-10, -130, 20, 4);
    } else if (kind === 'toilet') {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-18, -54, 15, 28, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-13, -57, 6, 3); // Кнопка слива
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(4, -22, 18, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillRect(-8, -22, 16, 22);
    } else if (kind === 'sink') {
      ctx.fillStyle = shadeCol(col, -10);
      ctx.fillRect(-18, -44, 36, 44);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.roundRect(-22, -52, 44, 9, 4); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(0, -64); ctx.arc(5, -64, 5, Math.PI, 0); ctx.stroke();
    } else if (kind === 'ac') {
      const re = typeof window.getEstateState === 'function' ? window.getEstateState() : Game.realEstate;
      const tVal = (re && re.activePlotId && re.houses[re.activePlotId] && re.houses[re.activePlotId].roomTemp !== undefined)
        ? re.houses[re.activePlotId].roomTemp : 22;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(-48, -172, 96, 26, 7); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#0284c7'; ctx.fillRect(-40, -151, 80, 3);
      ctx.fillStyle = '#4ade80'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`+${tVal}°C`, 26, -156);
    } else if (kind === 'tv') {
      ctx.fillStyle = '#020617';
      ctx.beginPath(); ctx.roundRect(-52, -116, 104, 58, 4); ctx.fill();
      const tvGrad = ctx.createLinearGradient(-48, -112, 48, -62);
      tvGrad.addColorStop(0, '#0284c7'); tvGrad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = tvGrad;
      ctx.fillRect(-48, -112, 96, 50);
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ОТВ ПРИМОРЬЕ • ПРЯМОЙ ЭФИР', 0, -84);
    } else if (kind === 'painting') {
      ctx.fillStyle = '#78350f'; ctx.fillRect(-38, -118, 76, 52);
      ctx.fillStyle = '#0284c7'; ctx.fillRect(-33, -113, 66, 42);
      // Силуэт Золотого моста Владивостока на картине
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-14, -71); ctx.lineTo(-10, -106); ctx.lineTo(-6, -71);
      ctx.moveTo(10, -71); ctx.lineTo(14, -106); ctx.lineTo(18, -71); ctx.stroke();
    } else if (kind === 'curtains') {
      ctx.fillStyle = '#451a03'; ctx.fillRect(-104, -162, 208, 4);
      ctx.fillStyle = col;
      if (f.curtainsOpen) {
        ctx.fillRect(-102, -158, 24, 132);
        ctx.fillRect(78, -158, 24, 132);
      } else {
        ctx.fillRect(-102, -158, 204, 132);
      }
    } else if (kind === 'mirror') {
      // Зеркало в объёмной раме с живым отражением Дёсы в реальном времени
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(-28, -120, 56, 114, 10); ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath(); ctx.roundRect(-23, -115, 46, 104, 7); ctx.fill();

      const px = typeof Game.x === 'number' ? Game.x : (typeof Game.playerX === 'number' ? Game.playerX : w * 0.5);
      const off = Math.max(-13, Math.min(13, (px - x) * 0.14));
      const o = Game.outfit || {};
      const bodyC = (o.body && o.body.color) ? o.body.color : '#dc2626';
      const legsC = (o.legs && o.legs.color) ? o.legs.color : '#1e3a8a';

      ctx.save();
      ctx.beginPath(); ctx.rect(-23, -115, 46, 104); ctx.clip();
      ctx.translate(off, -10);
      ctx.scale(0.84, 0.84);
      ctx.fillStyle = legsC; ctx.fillRect(-9, -34, 7, 26); ctx.fillRect(2, -34, 7, 26);
      ctx.fillStyle = bodyC; ctx.beginPath(); ctx.roundRect(-13, -64, 26, 32, 5); ctx.fill();
      ctx.fillStyle = '#f1c27d'; ctx.beginPath(); ctx.arc(0, -74, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-16, -102); ctx.lineTo(14, -58); ctx.stroke();
    }
  }
  function drawActiveActionEffects(ctx, w, h, groundY, nowMs) {
    const act = window._activeFurnAction;
    if (!act || nowMs > act.until) {
      window._activeFurnAction = null;
      return;
    }

    ctx.save();
    ctx.translate(act.x, groundY);

    if (act.type === 'lie' || act.type === 'sleep') {
      // Дёса реально лежит на кровати/диване с подушкой и одеялом
      ctx.fillStyle = '#f1c27d';
      ctx.beginPath(); ctx.arc(-28, -33, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1f2937';
      ctx.beginPath(); ctx.arc(-30, -35, 9, Math.PI * 0.7, Math.PI * 1.7); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.roundRect(-18, -34, 46, 12, 5); ctx.fill();

      ctx.fillStyle = 'rgba(15,23,42,0.88)';
      ctx.beginPath(); ctx.roundRect(-55, -72, 110, 22, 8); ctx.fill();
      ctx.fillStyle = '#4ade80'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(act.type === 'sleep' ? '😴 Спит... Zzz' : '🛋️ Отдыхает лёжа', 0, -57);
    } else if (act.type === 'wash') {
      // Струи тёплой воды и мыльная пена в реальном времени!
      ctx.strokeStyle = 'rgba(125,211,252,0.85)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 14; i++) {
        const sx = -22 + (i % 7) * 7;
        const sy = -124 + ((nowMs * 0.25 + i * 17) % 110);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + 11); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let b = 0; b < 9; b++) {
        ctx.beginPath(); ctx.arc(-26 + b * 7, -34 - (b % 3) * 4, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(15,23,42,0.88)';
      ctx.beginPath(); ctx.roundRect(-52, -154, 104, 22, 8); ctx.fill();
      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🚿 Моется...', 0, -139);
    }

    ctx.restore();
  }
  window.renderUltraFurnitureFrame = function() {
    const c = document.querySelector('canvas');
    if (!c || !window.Game) return;
    const ctxHouse = getActiveHouseData();
    if (!ctxHouse) return;

    const ctx = c.getContext('2d');
    if (!ctx) return;
    const w = c.width, h = c.height;
    const groundY = Math.round(h * 0.72);
    const nowMs = Date.now();
    const list = (ctxHouse.house.furniture || []).filter(f => f.floor === ctxHouse.floor && f.roomIdx === ctxHouse.roomIdx);

    list.forEach(f => {
      const fx = Math.round(w * ((f.xPercent || 50) / 100));
      const it = f.item || {};
      const kind = it.kind || 'sofa';
      const col = it.color || '#1e3a8a';
      const rot = f.rot || 0;
      const flip = (rot === 180 || rot === 270) ? -1 : 1;
      const sideView = (rot === 90 || rot === 270);

      ctx.save();
      ctx.translate(fx, groundY);
      ctx.scale(flip, 1);

      // Мягкая тень на паркете
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(0, 3, sideView ? 30 : 52, 7, 0, 0, Math.PI * 2); ctx.fill();

      if (['sofa', 'armchair', 'bed1', 'bed2', 'bunk'].includes(kind)) {
        drawUltraSofaOrBed(ctx, kind, col, sideView, nowMs);
      } else if (kind === 'pc_desk') {
        drawUltraPcDesk(ctx, f, col, nowMs);
      } else if (['kitchen', 'stove', 'ksink', 'microwave', 'wardrobe', 'fridge', 'freezer', 'rack', 'dresser', 'table'].includes(kind)) {
        drawUltraKitchenAndStorage(ctx, kind, col, nowMs);
      } else {
        drawUltraBathAndDecor(ctx, f, col, w, fx, nowMs);
      }

      ctx.restore();
    });

    drawActiveActionEffects(ctx, w, h, groundY, nowMs);
  };

  function ultraLoop() {
    window.renderUltraFurnitureFrame();
    requestAnimationFrame(ultraLoop);
  }
  requestAnimationFrame(ultraLoop);
})();
