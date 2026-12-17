window.VL_BANK_STREET = {
  routeMeta: {
    id: 'bank_plaza_street',
    name: 'ДВБанк и ТОЦ «PLAZMA» (Деловой центр)',
    price: 260,
    spawnX: 380,
    walkMins: 32,
    walkEnergy: 20,
    walkSatiety: 13,
    carParkingX: 690,
    roadLaneY: 60
  },

  drawGlassDoor: function(ctx, x, y, w, h, label, badgeColor) {
    ctx.save();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x - 4, y - 4, w + 8, h + 4);
    const gl = ctx.createLinearGradient(x, y, x + w, y + h);
    gl.addColorStop(0, '#BAE6FD');
    gl.addColorStop(0.5, '#38BDF8');
    gl.addColorStop(1, '#0284C7');
    ctx.fillStyle = gl;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y);
    ctx.lineTo(x + w * 0.5, y + h);
    ctx.stroke();
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x + w * 0.5 - 7, y + h * 0.45, 3, 18);
    ctx.fillRect(x + w * 0.5 + 4, y + h * 0.45, 3, 18);
    if (label) {
      ctx.fillStyle = badgeColor || '#0F172A';
      ctx.fillRect(x - 8, y - 22, w + 16, 17);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + w * 0.5, y - 10);
    }
    ctx.restore();
  },
  drawPlantPhoto3: function(ctx, x, y, sc) {
    const s = sc || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Белое квадратное кашпо (ФОТО 3)
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-14, -24, 28, 24);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-14, -24, 28, 24);
    // Широкие пятнистые зелёные листья диффенбахии
    const leaves = [
      { a: -0.7, rx: 14, ry: 6, col: '#15803D', spot: '#86EFAC' },
      { a: 0.7, rx: 14, ry: 6, col: '#166534', spot: '#BBF7D0' },
      { a: -0.35, rx: 16, ry: 7, col: '#22C55E', spot: '#DCFCE7' },
      { a: 0.35, rx: 16, ry: 7, col: '#15803D', spot: '#86EFAC' },
      { a: 0, rx: 15, ry: 7, col: '#16A34A', spot: '#BBF7D0' }
    ];
    leaves.forEach((lf, i) => {
      ctx.save();
      ctx.translate(0, -28 - (i % 2) * 5);
      ctx.rotate(lf.a);
      ctx.fillStyle = lf.col;
      ctx.beginPath();
      ctx.ellipse(lf.rx * 0.4, 0, lf.rx, lf.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lf.spot;
      ctx.beginPath();
      ctx.ellipse(lf.rx * 0.4, 0, lf.rx * 0.5, lf.ry * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  },

  drawPlantPhoto4: function(ctx, x, y, sc) {
    const s = sc || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Высокое узкое серо-белое кашпо с белыми камешками (ФОТО 4)
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(-11, -38); ctx.lineTo(11, -38);
    ctx.lineTo(8, 0); ctx.lineTo(-8, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-10, -40, 20, 4);
    // Три ствола драцены и пышные пучки узких листьев
    [-5, 0, 5].forEach((sx, idx) => {
      const topH = -62 - (idx === 1 ? 14 : idx * 4);
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx * 0.6, -38); ctx.lineTo(sx, topH); ctx.stroke();
      for (let a = -1.2; a <= 1.2; a += 0.4) {
        ctx.save();
        ctx.translate(sx, topH);
        ctx.rotate(a);
        ctx.fillStyle = idx === 1 ? '#22C55E' : '#15803D';
        ctx.beginPath();
        ctx.ellipse(0, -10, 2.8, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });
    ctx.restore();
  },
  drawSofa: function(ctx, x, y, w, color) {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x + 4, y - 8, 4, 8);
    ctx.fillRect(x + w - 8, y - 8, 4, 8);
    ctx.fillStyle = color || '#15803D';
    ctx.beginPath(); ctx.roundRect(x, y - 24, w, 16, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x, y - 40, w, 18, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(x + 6, y - 36, w - 12, 4);
  },

  drawCooler: function(ctx, x, y) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x, y - 54, 24, 54);
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y - 54, 24, 54);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(x + 5, y - 34, 5, 5);
    ctx.fillStyle = '#EF4444'; ctx.fillRect(x + 14, y - 34, 5, 5);
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath(); ctx.roundRect(x + 3, y - 78, 18, 24, 4); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ВОДА [E]', x + 12, y - 83);
  },

  drawBanker: function(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#0F172A';
    ctx.beginPath(); ctx.roundRect(-13, -52, 26, 36, 5); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(-5, -52); ctx.lineTo(5, -52); ctx.lineTo(0, -34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#15803D'; ctx.fillRect(-1.5, -50, 3, 14);
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, -63, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath(); ctx.arc(0, -65, 9.8, Math.PI, 0); ctx.fill();
    ctx.restore();
  },

  drawParkedCar: function(ctx, x, y, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(4, 20, 86, 5);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(0, 4, 94, 18, 5); ctx.fill();
    ctx.beginPath(); ctx.roundRect(18, -5, 54, 11, 4); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.fillRect(22, -2, 46, 7);
    [18, 76].forEach(wx => {
      ctx.fillStyle = '#090D16'; ctx.beginPath(); ctx.arc(wx, 22, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(wx, 22, 3, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  },
  drawStreet: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);
    const groundY = h * 0.65;
    const roadY = h - 78;
    const winCol = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#1E3A8A';

    // === 1. ЗДАНИЕ ДАЛЬНЕВОСТОЧНОГО БАНКА СЛЕВА (ФОТО 1) ===
    const bx = 24;
    const bw = Math.min(430, w * 0.44);
    const bh = 215;
    const bTop = groundY - bh;

    // Серо-бежевый фасад из композитных панелей и тёмно-серый цоколь
    ctx.fillStyle = '#D6D3D1';
    ctx.fillRect(bx, bTop, bw, bh);
    ctx.strokeStyle = '#A8A29E';
    ctx.lineWidth = 1;
    for (let gy = bTop; gy < groundY - 38; gy += 28) {
      ctx.beginPath(); ctx.moveTo(bx, gy); ctx.lineTo(bx + bw, gy); ctx.stroke();
    }
    for (let gx = bx; gx < bx + bw; gx += 46) {
      ctx.beginPath(); ctx.moveTo(gx, bTop); ctx.lineTo(gx, groundY - 38); ctx.stroke();
    }
    ctx.fillStyle = '#44403C';
    ctx.fillRect(bx, groundY - 38, bw, 38);

    // Белая вывеска с зелёной аркой «ДВБ ДАЛЬНЕВОСТОЧНЫЙ БАНК» (ФОТО 1)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bx + 14, bTop + 12, bw - 28, 34);
    ctx.strokeStyle = '#15803D'; ctx.lineWidth = 2;
    ctx.strokeRect(bx + 14, bTop + 12, bw - 28, 34);
    ctx.fillStyle = '#15803D';
    ctx.beginPath(); ctx.arc(bx + 36, bTop + 29, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ДВБ', bx + 36, bTop + 32);
    ctx.fillStyle = '#14532D'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('ДАЛЬНЕВОСТОЧНЫЙ БАНК', bx + 54, bTop + 33);

    // Панорамные окна 2-го и 1-го этажей
    for (let wx = bx + 22; wx < bx + bw - 48; wx += 56) {
      ctx.fillStyle = winCol;
      ctx.fillRect(wx, bTop + 58, 38, 46);
      ctx.strokeStyle = '#57534E'; ctx.lineWidth = 2;
      ctx.strokeRect(wx, bTop + 58, 38, 46);
    }

    // Широкая лестница с металлическими перилами и стеклянная входная дверь ДВБ
    const dvbDoorX = bx + bw * 0.44;
    this.drawGlassDoor(ctx, dvbDoorX, groundY - 84, 58, 70, 'ВХОД В ДВБ [E]', '#15803D');
    ctx.fillStyle = '#78716C';
    ctx.fillRect(dvbDoorX - 16, groundY - 14, 90, 14);
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2;
    ctx.strokeRect(dvbDoorX - 16, groundY - 18, 90, 18);
    // === 2. ВЫСОТНЫЙ ТОЦ «PLAZMA» СПРАВА (ФОТО 2) ===
    const px = bx + bw + 34;
    const pw = Math.max(300, w - px - 24);
    const ph = 310;
    const pTop = groundY - ph;

    // Корпус из синего тонированного стекла с вертикальными светлыми пилонами
    const glassG = ctx.createLinearGradient(px, pTop, px + pw, groundY);
    glassG.addColorStop(0, '#0369A1');
    glassG.addColorStop(0.5, '#0284C7');
    glassG.addColorStop(1, '#0F172A');
    ctx.fillStyle = glassG;
    ctx.fillRect(px, pTop, pw, ph);

    for (let fl = pTop + 26; fl < groundY - 68; fl += 28) {
      ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? 'rgba(254,240,138,0.45)' : 'rgba(186,230,253,0.28)';
      ctx.fillRect(px + 8, fl, pw - 16, 18);
    }
    for (let pilX = px; pilX <= px + pw; pilX += 48) {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(pilX - 3, pTop, 6, ph);
    }

    // Объёмная вывеска ТОЦ PLAZMA и колоннада 1-го этажа со стеклянной дверью
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(px + pw * 0.22, pTop + 14, pw * 0.56, 30);
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2;
    ctx.strokeRect(px + pw * 0.22, pTop + 14, pw * 0.56, 30);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ТОЦ «PLAZMA»', px + pw * 0.5, pTop + 34);

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(px, groundY - 68, pw, 68);
    const plazaDoorX = px + pw * 0.42;
    this.drawGlassDoor(ctx, plazaDoorX, groundY - 66, 62, 66, 'ВХОД PLAZMA [E]', '#0284C7');

    // === 3. ПЛОЩАДЬ ВОЗЛЕ БАНКА, ПАРКОВКА ВОЗЛЕ ПЛАЗМЫ И ДОРОГА ===
    VL_SCENE.drawBrickGround(ctx, w, groundY, roadY - groundY, season);

    // Площадь перед ДВБанком: лавочки и клумбы
    [bx + 45, bx + 260].forEach(lx => {
      ctx.fillStyle = '#78350F'; ctx.fillRect(lx, groundY + 14, 52, 6);
      ctx.fillRect(lx + 4, groundY + 20, 4, 10); ctx.fillRect(lx + 44, groundY + 20, 4, 10);
      ctx.fillStyle = '#92400E'; ctx.fillRect(lx + 62, groundY + 16, 28, 12);
      ctx.fillStyle = season === 'winter' ? '#F8FAFC' : '#16A34A';
      ctx.beginPath(); ctx.ellipse(lx + 76, groundY + 15, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
    });

    // Парковка перед ТОЦ PLAZMA со стоящими авто
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
    for (let slotX = px + 18; slotX < px + pw - 90; slotX += 118) {
      ctx.strokeRect(slotX, groundY + 8, 106, 36);
    }
    this.drawParkedCar(ctx, px + 24, groundY + 14, '#F8FAFC');
    if (pw > 340) this.drawParkedCar(ctx, px + 260, groundY + 14, '#1E293B');

    VL_SCENE.peds.filter(p => !p.indoor).forEach(p => VL_SCENE.drawNpcPed(ctx, p, groundY + 12));

    // Проезжая часть с живыми машинами внизу
    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
    ctx.fillRect(0, roadY, w, 78);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 39); ctx.lineTo(w, roadY + 39); ctx.stroke();
    ctx.setLineDash([]);
    VL_SCENE.cars.forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY, tod));
  },
  drawBankInterior: function(ctx, w, h) {
    const floorY = h * 0.74;
    // Градиентные стены: зелёно-бело-зелёные
    const wallG = ctx.createLinearGradient(0, 0, 0, floorY);
    wallG.addColorStop(0, '#15803D');
    wallG.addColorStop(0.28, '#DCFCE7');
    wallG.addColorStop(0.68, '#FFFFFF');
    wallG.addColorStop(1, '#16A34A');
    ctx.fillStyle = wallG;
    ctx.fillRect(0, 0, w, floorY);

    // Плиточный пол отделения банка
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1;
    for (let fx = 0; fx < w; fx += 48) {
      ctx.beginPath(); ctx.moveTo(fx, floorY); ctx.lineTo(fx, h); ctx.stroke();
    }

    // Фирменная вывеска ДВБАНК по центру вверху и стенды финансовой грамотности
    ctx.fillStyle = '#14532D';
    ctx.beginPath(); ctx.roundRect(w * 0.5 - 150, 18, 300, 34, 8); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ДАЛЬНЕВОСТОЧНЫЙ БАНК', w * 0.5, 40);

    // Стенды информации и финансовой грамотности
    [130, w - 265].forEach((sx, idx) => {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(sx, floorY - 165, 68, 86);
      ctx.strokeStyle = '#15803D'; ctx.lineWidth = 2.5; ctx.strokeRect(sx, floorY - 165, 68, 86);
      ctx.fillStyle = '#15803D'; ctx.fillRect(sx, floorY - 165, 68, 16);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 6.5px sans-serif';
      ctx.fillText(idx === 0 ? 'ФИН. ГРАМОТНОСТЬ' : 'ВКЛАД +10% В ДЕНЬ', sx + 34, floorY - 154);
      ctx.fillStyle = '#334155'; ctx.font = '6px sans-serif';
      ctx.fillText(idx === 0 ? 'Защита карт' : 'Бизнес-счета', sx + 34, floorY - 134);
      ctx.fillText(idx === 0 ? 'Кредиты ДВБ' : 'Аренда онлайн', sx + 34, floorY - 120);
    });

    // Слева: современная стеклянная дверь выхода, диванчики, кулер (+1% сытости) и цветы (ФОТО 3 и 4)
    this.drawGlassDoor(ctx, 28, floorY - 112, 78, 112, 'ВЫХОД [E]', '#15803D');
    this.drawSofa(ctx, 124, floorY, 82, '#15803D');
    this.drawCooler(ctx, 218, floorY);
    this.drawPlantPhoto3(ctx, 260, floorY, 0.95);
    // По центру: 3 окна обслуживания с банкирами и мониторами талончиков над ними
    const winW = 290;
    const wx = w * 0.5 - winW * 0.5;
    ctx.fillStyle = '#F0FDF4';
    ctx.fillRect(wx, floorY - 138, winW, 82);
    for (let b = 0; b < 3; b++) {
      const bxPos = wx + 48 + b * 96;
      this.drawBanker(ctx, bxPos, floorY - 38);
      // Монитор с номером талончика над каждым окном
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(bxPos - 26, floorY - 168, 52, 24);
      ctx.strokeStyle = '#22C55E'; ctx.lineWidth = 1.5;
      ctx.strokeRect(bxPos - 26, floorY - 168, 52, 24);
      ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`А0${b + 1} → №${b + 1}`, bxPos, floorY - 152);
    }

    // Стеклянная перегородка и стойка обслуживания
    ctx.strokeStyle = '#15803D'; ctx.lineWidth = 3;
    ctx.strokeRect(wx, floorY - 138, winW, 82);
    ctx.beginPath();
    ctx.moveTo(wx + 96, floorY - 138); ctx.lineTo(wx + 96, floorY - 56);
    ctx.moveTo(wx + 192, floorY - 138); ctx.lineTo(wx + 192, floorY - 56);
    ctx.stroke();

    ctx.fillStyle = '#14532D';
    ctx.beginPath(); ctx.roundRect(wx - 8, floorY - 56, winW + 16, 56, 4); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 11px sans-serif';
    ctx.fillText('ОБСЛУЖИВАНИЕ КЛИЕНТОВ И БИЗНЕСА [E / Enter]', wx + winW * 0.5, floorY - 26);

    // Растение (ФОТО 4) и банкоматы справа
    this.drawPlantPhoto4(ctx, w - 210, floorY, 0.9);
    [w - 175, w - 102].forEach((ax, i) => {
      ctx.fillStyle = '#14532D';
      ctx.beginPath(); ctx.roundRect(ax, floorY - 116, 58, 116, 6); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.fillRect(ax + 8, floorY - 102, 42, 34);
      ctx.fillStyle = '#4ADE80'; ctx.fillRect(ax + 11, floorY - 99, 36, 28);
      ctx.fillStyle = '#0F172A'; ctx.font = 'bold 7px sans-serif';
      ctx.fillText('ДВБ 24/7', ax + 29, floorY - 82);
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(ax + 12, floorY - 60, 34, 14);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 7px sans-serif';
      ctx.fillText(`ATM #${i + 1}`, ax + 29, floorY - 18);
    });
  },
  render: function(ctx, w, h) {
    VL_SCENE.updateTraffic(w);
    if (VL_STATE.location === 'bank_plaza_street') {
      this.drawStreet(ctx, w, h);
    } else if (VL_STATE.location === 'dvbank_interior') {
      this.drawBankInterior(ctx, w, h);
    }

    const wt = VL_STATE.weather.type;
    if (!VL_WORLD.isIndoors()) {
      if (wt === 'fog') {
        ctx.fillStyle = 'rgba(226,232,240,0.42)';
        ctx.fillRect(0, 0, w, h);
      } else if (wt === 'snow' || wt === 'rain') {
        ctx.fillStyle = wt === 'snow' ? '#FFFFFF' : 'rgba(147,197,253,0.75)';
        VL_SCENE.particles.forEach(pt => {
          if (wt === 'snow') {
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillRect(pt.x, pt.y, 1.5, 11);
          }
        });
      }
    }
  }
};

if (window.VL_TAXI && typeof VL_TAXI.registerDestination === 'function') {
  VL_TAXI.registerDestination(VL_BANK_STREET.routeMeta);
}
