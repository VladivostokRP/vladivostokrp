window.VL_SCENE = {
  cars: [
    { x: 90, speed: 2.3, dir: 1, color: '#F1F5F9', accent: '#94A3B8', type: 'sedan' },
    { x: 520, speed: 2.9, dir: -1, color: '#0F172A', accent: '#334155', type: 'suv' },
    { x: 910, speed: 1.9, dir: 1, color: '#DC2626', accent: '#F8FAFC', type: 'bus' },
    { x: 1260, speed: 2.5, dir: -1, color: '#1D4ED8', accent: '#93C5FD', type: 'sedan' }
  ],
  peds: [
    { x: 230, speed: 0.65, dir: 1, coat: '#334155', pants: '#0F172A', hair: '#451A03', indoor: false },
    { x: 760, speed: 0.55, dir: -1, coat: '#9A3412', pants: '#1E293B', hair: '#111827', indoor: false },
    { x: 470, speed: 0.72, dir: 1, coat: '#1E40AF', pants: '#0F172A', hair: '#78350F', indoor: false },
    { x: 310, speed: 0.55, dir: 1, coat: '#1D4ED8', pants: '#1E293B', hair: '#78350F', indoor: true },
    { x: 720, speed: 0.62, dir: -1, coat: '#065F46', pants: '#0F172A', hair: '#111827', indoor: true }
  ],
  particles: Array.from({ length: 120 }, () => ({
    x: Math.random() * 1600,
    y: Math.random() * 900,
    r: 1.5 + Math.random() * 2.5,
    sp: 1.5 + Math.random() * 3
  })),
  stars: Array.from({ length: 85 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.42,
    s: 1 + Math.random() * 1.8,
    p: Math.random() * Math.PI * 2
  })),
  updateTraffic: function(w) {
    this.cars.forEach(c => {
      c.x += c.speed * c.dir;
      if (c.dir === 1 && c.x > w + 200) c.x = -200;
      if (c.dir === -1 && c.x < -200) c.x = w + 200;
    });
    this.peds.forEach(p => {
      p.x += p.speed * p.dir;
      if (p.x > w - 70) p.dir = -1;
      if (p.x < 70) p.dir = 1;
    });
    const wt = VL_STATE.weather.type;
    if (wt === 'snow' || wt === 'rain') {
      this.particles.forEach(pt => {
        pt.y += wt === 'snow' ? pt.sp * 0.6 : pt.sp * 3.4;
        pt.x += wt === 'snow' ? Math.sin(pt.y * 0.03) * 0.6 : -1.5;
        if (pt.y > 900) { pt.y = -10; pt.x = Math.random() * (w + 100); }
      });
    }
  },

  drawSkyAndAtmosphere: function(ctx, w, h) {
    const tod = VL_WORLD.getTimeOfDay();
    const g = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    if (tod === 'day') {
      g.addColorStop(0, '#0369A1'); g.addColorStop(0.55, '#38BDF8'); g.addColorStop(1, '#E0F2FE');
    } else if (tod === 'dawn') {
      g.addColorStop(0, '#1E3A8A'); g.addColorStop(0.5, '#F472B6'); g.addColorStop(1, '#FDE68A');
    } else if (tod === 'sunset') {
      g.addColorStop(0, '#1E1B4B'); g.addColorStop(0.45, '#C2410C'); g.addColorStop(1, '#FDBA74');
    } else {
      g.addColorStop(0, '#020617'); g.addColorStop(1, '#0F172A');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (tod === 'night') {
      this.stars.forEach(st => {
        ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * Math.sin(Date.now() * 0.003 + st.p)})`;
        ctx.fillRect(st.x * w, st.y * h, st.s, st.s);
      });
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath(); ctx.arc(w * 0.14, h * 0.13, 20, 0, Math.PI * 2); ctx.fill();
    } else {
      const sunG = ctx.createRadialGradient(w * 0.16, h * 0.13, 6, w * 0.16, h * 0.13, 56);
      sunG.addColorStop(0, '#FEF9C3'); sunG.addColorStop(0.4, 'rgba(254,240,138,0.6)'); sunG.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = sunG;
      ctx.beginPath(); ctx.arc(w * 0.16, h * 0.13, 56, 0, Math.PI * 2); ctx.fill();
    }

    // Сопки Владивостока и силуэт Золотого моста на горизонте
    ctx.fillStyle = tod === 'night' ? '#0F172A' : '#64748B';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.25); ctx.quadraticCurveTo(w * 0.22, h * 0.12, w * 0.45, h * 0.24);
    ctx.quadraticCurveTo(w * 0.72, h * 0.14, w, h * 0.24); ctx.lineTo(w, h * 0.4); ctx.lineTo(0, h * 0.4);
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle = tod === 'night' ? 'rgba(148,163,184,0.35)' : 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    [w * 0.28, w * 0.72].forEach(px => {
      ctx.beginPath();
      ctx.moveTo(px - 10, h * 0.25); ctx.lineTo(px, h * 0.08); ctx.lineTo(px + 10, h * 0.25);
      ctx.stroke();
    });
  },
  drawNpcPed: function(ctx, p, groundY) {
    const sw = Math.sin(Date.now() * 0.007 + p.x * 0.05) * 9;
    ctx.save();
    ctx.translate(p.x, groundY);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.pants; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-3, -44); ctx.lineTo(-4 - sw, -3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -44); ctx.lineTo(4 + sw, -3); ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-8 - sw, -4, 11, 4); ctx.fillRect(1 + sw, -4, 11, 4);
    ctx.fillStyle = p.coat;
    ctx.beginPath(); ctx.roundRect(-11, -78, 22, 36, 6); ctx.fill();
    ctx.strokeStyle = p.coat; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, -73); ctx.lineTo(sw * 0.7, -48); ctx.stroke();
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, -89, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.hair;
    ctx.beginPath(); ctx.arc(0, -91, 10.3, Math.PI, 0); ctx.fill();
    ctx.restore();
  },

  drawCarDetailed: function(ctx, c, roadY, tod) {
    const y = roadY + (c.dir === 1 ? 42 : 8);
    const len = c.type === 'bus' ? 132 : 96;
    const hgt = c.type === 'bus' ? 30 : 24;
    ctx.save();
    ctx.translate(c.x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(4, hgt - 2, len - 8, 6);
    ctx.fillStyle = c.color;
    ctx.beginPath(); ctx.roundRect(0, 4, len, hgt - 4, 6); ctx.fill();
    if (c.type !== 'bus') {
      ctx.beginPath(); ctx.roundRect(18, -5, len - 38, 12, 5); ctx.fill();
    }
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(22, -2, len - 46, 8);
    ctx.fillStyle = c.accent;
    ctx.fillRect(6, 13, len - 12, 3);
    [20, len - 20].forEach(wx => {
      ctx.fillStyle = '#090D16'; ctx.beginPath(); ctx.arc(wx, hgt, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(wx, hgt, 3.5, 0, Math.PI * 2); ctx.fill();
    });
    const frontX = c.dir === 1 ? len : 0;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(c.dir === 1 ? len - 4 : 0, 10, 4, 5);
    if (tod === 'night' || tod === 'sunset') {
      const beam = ctx.createLinearGradient(frontX, 12, frontX + c.dir * 75, 12);
      beam.addColorStop(0, 'rgba(254,240,138,0.6)'); beam.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(frontX, 9); ctx.lineTo(frontX + c.dir * 75, 1);
      ctx.lineTo(frontX + c.dir * 75, 23); ctx.lineTo(frontX, 16); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },
  drawBrickGround: function(ctx, w, yStart, height, season) {
    const grd = ctx.createLinearGradient(0, yStart, 0, yStart + height);
    grd.addColorStop(0, season === 'winter' ? '#64748B' : '#94A3B8');
    grd.addColorStop(1, season === 'winter' ? '#475569' : '#64748B');
    ctx.fillStyle = grd;
    ctx.fillRect(0, yStart, w, height);
    ctx.strokeStyle = 'rgba(15,23,42,0.26)';
    ctx.lineWidth = 1;
    for (let y = yStart; y < yStart + height; y += 11) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      const shift = ((y / 11) % 2) * 15;
      for (let x = shift; x < w; x += 30) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 11); ctx.stroke();
      }
    }
    if (season === 'winter') {
      ctx.fillStyle = '#F8FAFC';
      for (let sx = 0; sx < w; sx += 90) {
        ctx.beginPath(); ctx.ellipse(sx + 45, yStart + 3, 50, 7, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(241,245,249,0.75)';
      ctx.fillRect(0, yStart + height - 8, w, 8);
    } else if (season === 'autumn') {
      for (let x = 18; x < w; x += 40) {
        ctx.fillStyle = x % 80 === 0 ? '#EA580C' : '#EAB308';
        ctx.beginPath(); ctx.ellipse(x, yStart + 14 + (x % 34), 6, 3, 0.4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (season === 'spring') {
      ctx.fillStyle = 'rgba(226,232,240,0.5)'; ctx.fillRect(50, yStart + 4, 130, 7);
      ctx.fillStyle = '#22C55E'; ctx.fillRect(210, yStart + 2, 110, 5);
    }
  },
  drawStationSquare: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    this.drawSkyAndAtmosphere(ctx, w, h);
    const groundY = h * 0.64;
    const bTop = h * 0.19;
    const bH = groundY - bTop;
    const cx = w * 0.5;

    // Основной корпус вокзала с многослойным рельефом, рустовкой и карнизами
    const wallG = ctx.createLinearGradient(0, bTop, 0, groundY);
    wallG.addColorStop(0, '#F7E7C8'); wallG.addColorStop(0.5, '#EDD5AC'); wallG.addColorStop(1, '#DFC190');
    ctx.fillStyle = wallG;
    ctx.fillRect(14, bTop + 40, w - 28, bH - 40);

    // Декоративные межэтажные пояски, белые пилястры и цоколь
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(14, bTop + 40, w - 28, 6);
    ctx.fillRect(14, bTop + 98, w - 28, 8);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(14, bTop + 106, w - 28, 3);
    ctx.fillStyle = '#78716C';
    ctx.fillRect(14, groundY - 18, w - 28, 18);

    // Зелёная скатная кровля с решёткой и водостоками
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.moveTo(6, bTop + 40); ctx.lineTo(w - 6, bTop + 40);
    ctx.lineTo(w - 34, bTop + 12); ctx.lineTo(34, bTop + 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#14532D'; ctx.lineWidth = 1.5;
    for (let rx = 44; rx < w - 44; rx += 22) {
      ctx.beginPath(); ctx.moveTo(rx, bTop + 12); ctx.lineTo(rx - 8, bTop + 40); ctx.stroke();
    }

    // Боковые башни-терема со шпилями и кокошниками
    [w * 0.16, w * 0.84].forEach(tx => {
      ctx.fillStyle = '#F5E6C8'; ctx.fillRect(tx - 38, bTop + 4, 76, bH - 4);
      ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3; ctx.strokeRect(tx - 36, bTop + 6, 72, bH - 6);
      ctx.fillStyle = '#166534';
      ctx.beginPath(); ctx.moveTo(tx - 44, bTop + 6); ctx.lineTo(tx, bTop - 32); ctx.lineTo(tx + 44, bTop + 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FACC15'; ctx.fillRect(tx - 1.5, bTop - 46, 3, 14);
      ctx.beginPath(); ctx.arc(tx, bTop - 47, 3.5, 0, Math.PI * 2); ctx.fill();
    });
    // Центральный парадный терем с кокошниками, балконом и часами
    ctx.fillStyle = '#F7E7C8'; ctx.fillRect(cx - 78, bTop + 2, 156, bH - 2);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.strokeRect(cx - 76, bTop + 4, 152, bH - 4);
    ctx.fillStyle = '#166534';
    ctx.beginPath(); ctx.moveTo(cx - 88, bTop + 4); ctx.lineTo(cx, bTop - 52); ctx.lineTo(cx + 88, bTop + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FACC15'; ctx.fillRect(cx - 2, bTop - 68, 4, 17);
    ctx.beginPath(); ctx.arc(cx, bTop - 69, 4.5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(cx, bTop - 10, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#78350F'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, bTop - 10); ctx.lineTo(cx, bTop - 20); ctx.moveTo(cx, bTop - 10); ctx.lineTo(cx + 8, bTop - 10); ctx.stroke();

    if (season === 'winter') {
      ctx.fillStyle = '#F8FAFC'; ctx.fillRect(26, bTop + 9, w - 52, 6);
    }

    // Объёмная вывеска ВЛАДИВОСТОК и арочные окна с резными наличниками
    ctx.fillStyle = '#7F1D1D'; ctx.font = '900 18px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ВЛАДИВОСТОК', cx + 1, bTop + 33);
    ctx.fillStyle = '#DC2626';
    ctx.fillText('ВЛАДИВОСТОК', cx, bTop + 32);

    const winColor = (tod === 'night' || tod === 'sunset') ? '#FDE047' : '#1E3A8A';
    for (let wx = 48; wx < w - 235; wx += 64) {
      if (Math.abs(wx - cx) < 96) continue;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(wx + 16, bTop + 66, 20, Math.PI, 0); ctx.lineTo(wx + 36, bTop + 126); ctx.lineTo(wx - 4, bTop + 126); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath(); ctx.arc(wx + 16, bTop + 56, 8, Math.PI, 0); ctx.fill();
      ctx.fillStyle = winColor;
      ctx.beginPath(); ctx.arc(wx + 16, bTop + 67, 15, Math.PI, 0); ctx.lineTo(wx + 31, bTop + 121); ctx.lineTo(wx + 1, bTop + 121); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(wx + 16, bTop + 52); ctx.lineTo(wx + 16, bTop + 121); ctx.moveTo(wx + 1, bTop + 84); ctx.lineTo(wx + 31, bTop + 84); ctx.stroke();
    }
    // Парадный вход с 4 колоннами, фонарями и козырьком
    [cx - 64, cx - 50, cx + 38, cx + 52].forEach(colX => {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(colX, groundY - 94, 10, 94);
      ctx.fillStyle = '#CBD5E1'; ctx.fillRect(colX - 2, groundY - 96, 14, 5);
    });
    ctx.fillStyle = '#451A03'; ctx.fillRect(cx - 42, groundY - 84, 84, 84);
    ctx.fillStyle = '#FEF3C7'; ctx.fillRect(cx - 35, groundY - 76, 32, 70); ctx.fillRect(cx + 3, groundY - 76, 32, 70);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(cx - 48, groundY - 108, 96, 16);
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 48, groundY - 108, 96, 16);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('ВОКЗАЛ • ВХОД', cx, groundY - 96);

    // Магазин 24/7 справа с витриной, козырьком и уличным холодильником
    const shopX = w - 218;
    ctx.fillStyle = '#1E293B'; ctx.fillRect(shopX, groundY - 102, 186, 102);
    ctx.fillStyle = '#16A34A'; ctx.fillRect(shopX + 6, groundY - 94, 174, 24);
    ctx.strokeStyle = '#4ADE80'; ctx.strokeRect(shopX + 6, groundY - 94, 174, 24);
    ctx.fillStyle = '#FFF'; ctx.font = '900 13px sans-serif'; ctx.fillText('МАГАЗИН 24/7', shopX + 93, groundY - 78);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(shopX + 66, groundY - 64, 54, 64);
    ctx.strokeStyle = '#BAE6FD'; ctx.strokeRect(shopX + 66, groundY - 64, 54, 64);
    ctx.fillStyle = '#E0F2FE'; ctx.fillRect(shopX + 14, groundY - 62, 42, 46);
    ctx.fillStyle = '#EF4444'; ctx.fillRect(shopX + 132, groundY - 58, 36, 58);

    // Виадук слева с перилами и опорой
    ctx.fillStyle = '#475569'; ctx.fillRect(0, bTop + 4, 142, 16);
    ctx.fillStyle = '#94A3B8'; ctx.fillRect(0, bTop - 8, 142, 4);
    for (let vx = 10; vx < 140; vx += 16) ctx.fillRect(vx, bTop - 8, 2, 12);
    ctx.fillStyle = '#334155'; ctx.fillRect(116, bTop + 4, 16, groundY - bTop - 4);
    // Брусчатка площади, фонари со свечением, клумбы, лавочки, пешеходы и проезжая часть
    const roadY = h - 78;
    this.drawBrickGround(ctx, w, groundY, roadY - groundY, season);

    [w * 0.24, w * 0.72].forEach(lx => {
      ctx.fillStyle = '#0F172A'; ctx.fillRect(lx - 3, groundY - 76, 6, 76);
      if (tod === 'night' || tod === 'sunset') {
        const lg = ctx.createRadialGradient(lx, groundY - 80, 4, lx, groundY - 80, 52);
        lg.addColorStop(0, 'rgba(254,240,138,0.65)'); lg.addColorStop(1, 'rgba(254,240,138,0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, groundY - 80, 52, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#F8FAFC';
      ctx.beginPath(); ctx.arc(lx, groundY - 80, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78350F'; ctx.fillRect(lx + 22, groundY - 18, 54, 6);
      ctx.fillRect(lx + 26, groundY - 12, 4, 12); ctx.fillRect(lx + 68, groundY - 12, 4, 12);
      ctx.fillStyle = '#92400E'; ctx.fillRect(lx - 40, groundY - 12, 28, 12);
      ctx.fillStyle = season === 'winter' ? '#F8FAFC' : '#16A34A';
      ctx.beginPath(); ctx.ellipse(lx - 26, groundY - 13, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
    });

    this.peds.filter(p => !p.indoor).forEach(p => this.drawNpcPed(ctx, p, groundY + 12));

    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
    ctx.fillRect(0, roadY, w, 78);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 39); ctx.lineTo(w, roadY + 39); ctx.stroke();
    ctx.setLineDash([]);
    this.cars.forEach(c => this.drawCarDetailed(ctx, c, roadY, tod));
  },

  drawStationInterior: function(ctx, w, h) {
    const floorY = h * 0.72;
    ctx.fillStyle = '#FDE68A'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#B45309'; ctx.fillRect(0, 0, w, 36);
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(0, floorY, w, h - floorY);
    for (let x = 0; x < w; x += 40) {
      ctx.fillStyle = (x / 40) % 2 === 0 ? '#94A3B8' : '#E2E8F0';
      ctx.fillRect(x, floorY, 40, h - floorY);
    }
    // Люстры и колонны
    [w * 0.25, w * 0.5, w * 0.75].forEach(lx => {
      ctx.strokeStyle = '#78350F'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lx, 36); ctx.lineTo(lx, 75); ctx.stroke();
      ctx.fillStyle = '#FEF08A'; ctx.beginPath(); ctx.arc(lx, 80, 14, 0, Math.PI * 2); ctx.fill();
    });
    // Табло рейсов и касса
    ctx.fillStyle = '#0F172A'; ctx.fillRect(w * 0.34, 105, w * 0.32, 68);
    ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left';
    ctx.fillText('001М ВЛАДИВОСТОК - МОСКВА  12:40', w * 0.35, 128);
    ctx.fillText('6305 ВЛАДИВОСТОК - АРТЁМ   13:15', w * 0.35, 148);
    ctx.fillText('7201 АЭРОЭКСПРЕСС КНЕВИЧИ 14:00', w * 0.35, 166);

    ctx.fillStyle = '#78350F'; ctx.fillRect(75, floorY - 115, 195, 115);
    ctx.fillStyle = '#BAE6FD'; ctx.fillRect(95, floorY - 95, 155, 50);
    ctx.fillStyle = '#FFF'; ctx.textAlign = 'center'; ctx.font = 'bold 12px sans-serif';
    ctx.fillText('КАССА БИЛЕТОВ', 172, floorY - 101);

    this.peds.filter(p => p.indoor).forEach(p => this.drawNpcPed(ctx, p, floorY + 14));

    ctx.fillStyle = '#1E293B'; ctx.fillRect(w * 0.46, floorY - 95, 80, 95);
    ctx.fillStyle = '#22C55E'; ctx.fillRect(w * 0.46, floorY - 115, 80, 18);
    ctx.fillStyle = '#FFF'; ctx.fillText('ВЫХОД', w * 0.46 + 40, floorY - 102);

    ctx.fillStyle = '#0284C7'; ctx.fillRect(w - 260, floorY - 100, 95, 100);
    ctx.fillStyle = '#FFF'; ctx.fillText('ПЛАТФОРМА 1', w - 212, floorY - 108);

    ctx.fillStyle = '#7F1D1D'; ctx.fillRect(w - 125, floorY - 95, 76, 95);
    ctx.fillStyle = '#EF4444'; ctx.fillRect(w - 135, floorY - 124, 96, 24);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px sans-serif';
    ctx.fillText('ДЕПО', w - 87, floorY - 114);
    ctx.fillText('ТОЛЬКО СОТРУДНИКАМ', w - 87, floorY - 104);
  },

  drawPlatform1: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    this.drawSkyAndAtmosphere(ctx, w, h);
    const platY = h * 0.62;
    // Детализированный поезд с кабиной и окнами
    ctx.fillStyle = '#F1F5F9'; ctx.beginPath(); ctx.roundRect(150, platY - 102, w - 210, 94, 12); ctx.fill();
    ctx.fillStyle = '#DC2626'; ctx.fillRect(150, platY - 52, w - 210, 18);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(158, platY - 90, 36, 30);
    for (let tx = 210; tx < w - 100; tx += 64) {
      ctx.fillStyle = '#1E3A8A'; ctx.fillRect(tx, platY - 88, 42, 26);
      ctx.strokeStyle = '#94A3B8'; ctx.strokeRect(tx, platY - 88, 42, 26);
    }
    this.drawBrickGround(ctx, w, platY, h - platY, season);
    ctx.fillStyle = '#DC2626'; ctx.fillRect(0, platY + 6, w, 7);
    ctx.fillStyle = '#FACC15'; ctx.fillRect(0, platY + 15, w, 3);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(40, platY - 95, 78, 95);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('В ВОКЗАЛ', 79, platY - 102);
  },

  drawShop247: function(ctx, w, h) {
    const floorY = h * 0.74;
    ctx.fillStyle = '#F1F5F9'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(0, floorY, w, h - floorY);
    for (let sx = 175; sx < w - 260; sx += 165) {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(sx, floorY - 155, 142, 155);
      ctx.fillStyle = '#FACC15'; ctx.fillRect(sx, floorY - 177, 142, 22);
      for (let r = 0; r < 3; r++) {
        ctx.fillStyle = '#38BDF8'; ctx.fillRect(sx + 10, floorY - 138 + r * 44, 122, 20);
      }
    }
    ctx.fillStyle = '#15803D'; ctx.fillRect(w - 220, floorY - 75, 160, 75);
    ctx.fillStyle = '#111827'; ctx.fillRect(w - 180, floorY - 105, 42, 30);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('КАССА 24/7', w - 140, floorY - 40);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(35, floorY - 105, 82, 105);
    ctx.fillStyle = '#22C55E'; ctx.fillText('ВЫХОД', 76, floorY - 112);
  },

  render: function(ctx, w, h) {
    this.updateTraffic(w);
    const loc = VL_STATE.location;
    if (loc === 'station_square') this.drawStationSquare(ctx, w, h);
    else if (loc === 'station_interior') this.drawStationInterior(ctx, w, h);
    else if (loc === 'station_platform_1') this.drawPlatform1(ctx, w, h);
    else if (loc === 'shop_247') this.drawShop247(ctx, w, h);

    const wt = VL_STATE.weather.type;
    if (!VL_WORLD.isIndoors()) {
      if (wt === 'fog') {
        ctx.fillStyle = 'rgba(226,232,240,0.42)'; ctx.fillRect(0, 0, w, h);
      } else if (wt === 'snow' || wt === 'rain') {
        ctx.fillStyle = wt === 'snow' ? '#FFFFFF' : 'rgba(147,197,253,0.75)';
        this.particles.forEach(pt => {
          if (wt === 'snow') { ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); }
          else { ctx.fillRect(pt.x, pt.y, 1.5, 11); }
        });
      }
    }
  }
};
