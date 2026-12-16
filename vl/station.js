window.VL_SCENE = {
  cars: [
    { x: 120, speed: 2.4, dir: 1, color: '#E2E8F0', type: 'sedan' },
    { x: 640, speed: 3.1, dir: -1, color: '#1E293B', type: 'suv' },
    { x: 980, speed: 2.0, dir: 1, color: '#DC2626', type: 'bus' }
  ],
  peds: [
    { x: 240, speed: 0.7, dir: 1, coat: '#334155', pants: '#0F172A', hair: '#451A03', indoor: false },
    { x: 780, speed: 0.6, dir: -1, coat: '#7C2D12', pants: '#1E293B', hair: '#111827', indoor: false },
    { x: 310, speed: 0.55, dir: 1, coat: '#1D4ED8', pants: '#1E293B', hair: '#78350F', indoor: true },
    { x: 690, speed: 0.65, dir: -1, coat: '#065F46', pants: '#0F172A', hair: '#111827', indoor: true }
  ],
  particles: Array.from({ length: 90 }, () => ({
    x: Math.random() * 1400,
    y: Math.random() * 800,
    r: 1.5 + Math.random() * 2.5,
    sp: 1.5 + Math.random() * 3
  })),
  stars: Array.from({ length: 65 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.45,
    s: 1 + Math.random() * 1.8,
    p: Math.random() * Math.PI * 2
  })),
  updateTraffic: function(w) {
    this.cars.forEach(c => {
      c.x += c.speed * c.dir;
      if (c.dir === 1 && c.x > w + 180) c.x = -180;
      if (c.dir === -1 && c.x < -180) c.x = w + 180;
    });
    this.peds.forEach(p => {
      p.x += p.speed * p.dir;
      if (p.x > w - 80) p.dir = -1;
      if (p.x < 80) p.dir = 1;
    });
    const wt = VL_STATE.weather.type;
    if (wt === 'snow' || wt === 'rain') {
      this.particles.forEach(pt => {
        pt.y += wt === 'snow' ? pt.sp * 0.6 : pt.sp * 3.2;
        pt.x += wt === 'snow' ? Math.sin(pt.y * 0.03) * 0.6 : -1.5;
        if (pt.y > 850) { pt.y = -10; pt.x = Math.random() * (w + 100); }
      });
    }
  },

  drawSkyAndAtmosphere: function(ctx, w, h) {
    const tod = VL_WORLD.getTimeOfDay();
    const g = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    if (tod === 'day') {
      g.addColorStop(0, '#38BDF8'); g.addColorStop(1, '#BAE6FD');
    } else if (tod === 'dawn') {
      g.addColorStop(0, '#1E3A8A'); g.addColorStop(0.55, '#F472B6'); g.addColorStop(1, '#FDE68A');
    } else if (tod === 'sunset') {
      g.addColorStop(0, '#1E1B4B'); g.addColorStop(0.5, '#C2410C'); g.addColorStop(1, '#FDBA74');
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
      ctx.beginPath(); ctx.arc(w * 0.18, h * 0.16, 22, 0, Math.PI * 2); ctx.fill();
    } else if (tod === 'day' || tod === 'dawn') {
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath(); ctx.arc(w * 0.2, h * 0.17, 26, 0, Math.PI * 2); ctx.fill();
    }
  },
  drawBrickGround: function(ctx, w, yStart, height, season) {
    ctx.fillStyle = season === 'winter' ? '#64748B' : '#94A3B8';
    ctx.fillRect(0, yStart, w, height);
    ctx.strokeStyle = 'rgba(15,23,42,0.22)';
    ctx.lineWidth = 1;
    for (let y = yStart; y < yStart + height; y += 14) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      const shift = ((y / 14) % 2) * 18;
      for (let x = shift; x < w; x += 36) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 14); ctx.stroke();
      }
    }
    if (season === 'winter') {
      ctx.fillStyle = 'rgba(241,245,249,0.78)';
      ctx.fillRect(0, yStart, w, 12);
      ctx.fillRect(0, yStart + height - 10, w, 10);
    } else if (season === 'autumn') {
      for (let x = 20; x < w; x += 48) {
        ctx.fillStyle = x % 96 === 0 ? '#EA580C' : '#EAB308';
        ctx.beginPath(); ctx.ellipse(x, yStart + 18 + (x % 30), 6, 3, 0.4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (season === 'spring') {
      ctx.fillStyle = 'rgba(226,232,240,0.45)';
      ctx.fillRect(40, yStart + 4, 140, 8);
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(220, yStart + 2, 90, 5);
    }
  },

  drawStationSquare: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    this.drawSkyAndAtmosphere(ctx, w, h);
    const groundY = h * 0.64;

    // Здание ЖД Вокзала Владивостока на всю ширину
    const bTop = h * 0.2;
    const bH = groundY - bTop;
    ctx.fillStyle = '#F5E6C8';
    ctx.fillRect(20, bTop + 45, w - 40, bH - 45);
    ctx.strokeStyle = '#C8A97E';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, bTop + 45, w - 40, bH - 45);

    // Зелёные шатровые крыши и центральный терем
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.moveTo(10, bTop + 45); ctx.lineTo(w - 10, bTop + 45);
    ctx.lineTo(w - 40, bTop + 15); ctx.lineTo(40, bTop + 15); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.36, bTop + 45); ctx.lineTo(w * 0.5, bTop - 28); ctx.lineTo(w * 0.64, bTop + 45);
    ctx.closePath(); ctx.fill();
    if (season === 'winter') {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(35, bTop + 12, w - 70, 7);
    }
    // Вывеска ВЛАДИВОСТОК и арочные окна
    ctx.fillStyle = '#DC2626';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ВЛАДИВОСТОК', w * 0.5, bTop + 36);

    const winColor = (tod === 'night' || tod === 'sunset') ? '#FDE047' : '#1E3A8A';
    for (let wx = 70; wx < w - 180; wx += 75) {
      if (Math.abs(wx - w * 0.5) < 85) continue;
      ctx.fillStyle = winColor;
      ctx.beginPath();
      ctx.arc(wx + 18, bTop + 85, 18, Math.PI, 0);
      ctx.lineTo(wx + 36, bTop + 150); ctx.lineTo(wx, bTop + 150); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#92400E'; ctx.stroke();
    }

    // Главный вход в Вокзал (центр)
    const mainDoorX = w * 0.5 - 48;
    ctx.fillStyle = '#451A03';
    ctx.fillRect(mainDoorX, groundY - 82, 96, 82);
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(mainDoorX + 8, groundY - 74, 36, 68);
    ctx.fillRect(mainDoorX + 52, groundY - 74, 36, 68);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(mainDoorX + 10, groundY - 98, 76, 14);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText('ВОКЗАЛ • ВХОД', w * 0.5, groundY - 88);

    // Магазин 24/7 справа
    const shopX = w - 210;
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(shopX, groundY - 95, 175, 95);
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(shopX + 8, groundY - 88, 159, 22);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 13px sans-serif';
    ctx.fillText('МАГАЗИН 24/7', shopX + 87, groundY - 73);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(shopX + 62, groundY - 60, 50, 60);

    // Виадук слева
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, bTop + 10, 130, 14);
    ctx.fillRect(110, bTop + 10, 14, groundY - bTop - 10);
    // Привокзальная площадь из бетонной плитки, фонари, лавочки, проезжая часть внизу
    const roadY = h - 78;
    this.drawBrickGround(ctx, w, groundY, roadY - groundY, season);

    [w * 0.25, w * 0.72].forEach(lx => {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(lx - 3, groundY - 68, 6, 68);
      ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#E2E8F0';
      ctx.beginPath(); ctx.arc(lx, groundY - 72, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78350F';
      ctx.fillRect(lx + 24, groundY - 16, 48, 6);
      ctx.fillRect(lx + 28, groundY - 10, 4, 10);
      ctx.fillRect(lx + 64, groundY - 10, 4, 10);
    });

    // Проезжая часть в самом низу и трафик машин
    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
    ctx.fillRect(0, roadY, w, 78);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 39); ctx.lineTo(w, roadY + 39); ctx.stroke();
    ctx.setLineDash([]);

    this.cars.forEach(c => {
      ctx.fillStyle = c.color;
      ctx.beginPath(); ctx.roundRect(c.x, roadY + (c.dir === 1 ? 44 : 10), 86, 24, 6); ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(c.x + 18, roadY + (c.dir === 1 ? 68 : 34), 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(c.x + 68, roadY + (c.dir === 1 ? 68 : 34), 7, 0, Math.PI * 2); ctx.fill();
      if (tod === 'night' || tod === 'sunset') {
        ctx.fillStyle = 'rgba(254,240,138,0.5)';
        const lx = c.dir === 1 ? c.x + 86 : c.x - 45;
        ctx.fillRect(lx, roadY + (c.dir === 1 ? 48 : 14), 45, 14);
      }
    });
  },
  drawStationInterior: function(ctx, w, h) {
    const floorY = h * 0.72;
    ctx.fillStyle = '#FDE68A'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#D97706'; ctx.fillRect(0, 0, w, 34);
    // Узорчатый пол зала
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(0, floorY, w, h - floorY);
    for (let x = 0; x < w; x += 40) {
      ctx.fillStyle = (x / 40) % 2 === 0 ? '#94A3B8' : '#E2E8F0';
      ctx.fillRect(x, floorY, 40, h - floorY);
    }
    // Табло рейсов
    ctx.fillStyle = '#0F172A'; ctx.fillRect(w * 0.34, 65, w * 0.32, 68);
    ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left';
    ctx.fillText('001М ВЛАДИВОСТОК - МОСКВА  12:40', w * 0.35, 88);
    ctx.fillText('6305 ВЛАДИВОСТОК - АРТЁМ   13:15', w * 0.35, 108);
    ctx.fillText('7201 АЭРОЭКСПРЕСС КНЕВИЧИ 14:00', w * 0.35, 126);

    // Касса билетов и скамьи
    ctx.fillStyle = '#78350F'; ctx.fillRect(80, floorY - 110, 190, 110);
    ctx.fillStyle = '#BAE6FD'; ctx.fillRect(100, floorY - 92, 150, 48);
    ctx.fillStyle = '#FFF'; ctx.textAlign = 'center'; ctx.font = 'bold 12px sans-serif';
    ctx.fillText('КАССА БИЛЕТОВ', 175, floorY - 98);

    // Выход на площадь, Проход Платформа 1 и Дверь ДЕПО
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
    // Стоящий поезд на путях
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(160, platY - 95, w - 220, 88);
    ctx.fillStyle = '#DC2626'; ctx.fillRect(160, platY - 48, w - 220, 16);
    ctx.fillStyle = '#1E3A8A';
    for (let tx = 190; tx < w - 100; tx += 65) ctx.fillRect(tx, platY - 82, 42, 26);

    // Платформа из бетонной плитки и красная линия
    this.drawBrickGround(ctx, w, platY, h - platY, season);
    ctx.fillStyle = '#DC2626'; ctx.fillRect(0, platY + 6, w, 7);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(40, platY - 95, 78, 95);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('В ВОКЗАЛ', 79, platY - 102);
  },

  drawShop247: function(ctx, w, h) {
    const floorY = h * 0.74;
    ctx.fillStyle = '#F1F5F9'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(0, floorY, w, h - floorY);
    // Стеллажи с жёлтыми коробами и касса
    for (let sx = 180; sx < w - 260; sx += 170) {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(sx, floorY - 150, 140, 150);
      ctx.fillStyle = '#FACC15'; ctx.fillRect(sx, floorY - 172, 140, 22);
      for (let r = 0; r < 3; r++) {
        ctx.fillStyle = '#38BDF8'; ctx.fillRect(sx + 12, floorY - 135 + r * 42, 116, 18);
      }
    }
    // Касса справа
    ctx.fillStyle = '#15803D'; ctx.fillRect(w - 220, floorY - 75, 160, 75);
    ctx.fillStyle = '#111827'; ctx.fillRect(w - 180, floorY - 105, 42, 30);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('КАССА 24/7', w - 140, floorY - 40);
    // Выход слева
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
        ctx.fillStyle = 'rgba(226,232,240,0.42)';
        ctx.fillRect(0, 0, w, h);
      } else if (wt === 'snow' || wt === 'rain') {
        ctx.fillStyle = wt === 'snow' ? '#FFFFFF' : 'rgba(147,197,253,0.75)';
        this.particles.forEach(pt => {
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
