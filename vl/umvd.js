window.VL_UMVD = {
  drawOfficer: function(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    // Форменный темно-синий китель МВД
    ctx.fillStyle = '#1E293B';
    ctx.beginPath(); ctx.roundRect(-14, -78, 28, 48, 5); ctx.fill();
    ctx.fillStyle = '#BAE6FD';
    ctx.beginPath(); ctx.moveTo(-5, -78); ctx.lineTo(5, -78); ctx.lineTo(0, -60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.fillRect(-1.5, -75, 3, 14); // галстук

    // Погоны младшего лейтенанта (красный просвет и 1 золотая звезда)
    [-13, 5].forEach(px => {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(px, -81, 8, 4);
      ctx.fillStyle = '#DC2626'; ctx.fillRect(px, -79.5, 8, 1.2);
      ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(px + 4, -79, 1.5, 0, Math.PI * 2); ctx.fill();
    });

    // Голова и фуражка полиции с красным кантом и кокардой
    ctx.fillStyle = '#F3C6A5'; ctx.beginPath(); ctx.arc(0, -90, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(-4, -91, 1.3, 0, Math.PI * 2); ctx.arc(4, -91, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath(); ctx.moveTo(-15, -104); ctx.lineTo(15, -104); ctx.lineTo(11, -96); ctx.lineTo(-11, -96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#DC2626'; ctx.fillRect(-11, -98, 22, 2);
    ctx.fillStyle = '#020617'; ctx.fillRect(-12, -96, 24, 2.5);
    ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(0, -100, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  drawPrisoner: function(ctx, x, y, sitting, phase) {
    const sw = sitting ? 0 : Math.sin(Date.now() * 0.005 + phase) * 7;
    ctx.save();
    ctx.translate(x, y);
    // Ноги в полосатой робе
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    if (sitting) {
      ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(10, -24); ctx.lineTo(10, -3); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-3, -42); ctx.lineTo(-4 - sw, -3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3, -42); ctx.lineTo(4 + sw, -3); ctx.stroke();
    }
    // Полосатая роба
    const ty = sitting ? -62 : -76;
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath(); ctx.roundRect(-10, ty, 20, 34, 5); ctx.fill();
    ctx.fillStyle = '#1E293B';
    for (let sy = ty + 5; sy < ty + 30; sy += 7) ctx.fillRect(-10, sy, 20, 3);
    // Голова
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, ty - 11, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(0, ty - 13, 9.5, Math.PI, 0); ctx.fill();
    ctx.restore();
  },
  drawStreet: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);
    const groundY = h * 0.65;
    const roadY = h - 78;
    const bx = Math.max(40, w * 0.12);
    const bw = Math.min(w - 80, 920);
    const bh = 250;
    const topY = groundY - bh;

    // Современное здание УМВД (1-в-1 как на 1-м фото: графит + белые вертикальные пилоны)
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(bx, topY + 25, bw, bh - 25);

    // Левая стеклянная секция и высокая белая башня лестничного блока
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(bx, topY + 25, bw * 0.18, bh - 25);
    const towerX = bx + bw * 0.18;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(towerX, topY, 84, bh);
    const winCol = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#38BDF8';
    for (let ty = topY + 18; ty < groundY - 40; ty += 52) {
      ctx.fillStyle = winCol; ctx.fillRect(towerX + 16, ty, 52, 42);
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2; ctx.strokeRect(towerX + 16, ty, 52, 42);
    }
    // Правый основной корпус с белыми вертикальными рёбрами-пилонами (как на 1-м фото)
    const mainX = towerX + 104;
    const mainW = bx + bw - mainX;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(mainX, topY + 25, mainW, bh - 25);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(mainX + 8, topY + 32, mainW - 16, bh - 32);

    for (let px = mainX + 58; px < mainX + mainW - 24; px += 34) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(px, topY + 32, 9, bh - 92);
      ctx.fillStyle = winCol;
      ctx.fillRect(px + 13, topY + 44, 16, 36);
      ctx.fillRect(px + 13, topY + 94, 16, 36);
      ctx.fillRect(px + 13, topY + 144, 16, 36);
    }
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(mainX + 58, topY + 188, mainW - 66, 8);

    // 3 служебных гаражных бокса внизу и главный вход с вывеской УМВД
    for (let g = 0; g < 3; g++) {
      const gx = mainX + 35 + g * 125;
      ctx.fillStyle = '#0F172A'; ctx.fillRect(gx, groundY - 54, 102, 54);
      ctx.strokeStyle = '#475569'; ctx.strokeRect(gx, groundY - 54, 102, 54);
    }
    const doorX = bx + 36;
    ctx.fillStyle = '#0284C7'; ctx.fillRect(doorX, groundY - 64, 58, 64);
    ctx.fillStyle = '#1E3A8A'; ctx.fillRect(doorX - 18, groundY - 86, 94, 18);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('УМВД ВЛАДИВОСТОК', doorX + 29, groundY - 74);

    if (season === 'winter') {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(towerX, topY - 4, 84, 5); ctx.fillRect(mainX, topY + 21, mainW, 5);
    }
    // Тротуар, фонари, лавочки, пешеходы и дорога внизу
    VL_SCENE.drawBrickGround(ctx, w, groundY, roadY - groundY, season);
    [w * 0.22, w * 0.76].forEach(lx => {
      ctx.fillStyle = '#334155'; ctx.fillRect(lx - 3, groundY - 82, 6, 82);
      ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#F8FAFC';
      ctx.beginPath(); ctx.arc(lx, groundY - 86, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78350F'; ctx.fillRect(lx + 20, groundY - 18, 54, 6);
      ctx.fillRect(lx + 24, groundY - 12, 4, 12); ctx.fillRect(lx + 66, groundY - 12, 4, 12);
    });

    VL_SCENE.peds.filter(p => !p.indoor).forEach(p => VL_SCENE.drawNpcPed(ctx, p, groundY + 12));

    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
    ctx.fillRect(0, roadY, w, 78);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 39); ctx.lineTo(w, roadY + 39); ctx.stroke();
    ctx.setLineDash([]);
    VL_SCENE.cars.forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY, tod));
  },
  drawInterior: function(ctx, w, h) {
    const floorY = h * 0.74;
    ctx.fillStyle = '#E7E5E4'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#78716C'; ctx.fillRect(0, floorY - 85, w, 85);
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(0, floorY, w, h - floorY);

    // Выход на улицу слева
    ctx.fillStyle = '#0F172A'; ctx.fillRect(36, floorY - 102, 72, 102);
    ctx.fillStyle = '#22C55E'; ctx.fillRect(36, floorY - 120, 72, 16);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ВЫХОД', 72, floorY - 108);

    // Кабинеты слева (Участковый, Следственный отдел)
    [{ x: 135, t: 'УЧАСТКОВЫЙ' }, { x: 235, t: 'КАБ. 104 • ОУР' }].forEach(d => {
      ctx.fillStyle = '#78350F'; ctx.fillRect(d.x, floorY - 105, 72, 105);
      ctx.fillStyle = '#1E3A8A'; ctx.fillRect(d.x - 4, floorY - 122, 80, 15);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 8px sans-serif'; ctx.fillText(d.t, d.x + 36, floorY - 112);
    });

    // Дежурная часть по центру (1-в-1 как на 2-м фото)
    const dx = w * 0.5 - 135;
    ctx.fillStyle = '#FEF3C7'; ctx.fillRect(dx, floorY - 145, 270, 88);
    this.drawOfficer(ctx, dx + 95, floorY - 40);
    this.drawOfficer(ctx, dx + 185, floorY - 40);
    // Тройная рама окна и бордовая вывеска ДЕЖУРНАЯ ЧАСТЬ
    ctx.strokeStyle = '#78350F'; ctx.lineWidth = 4;
    ctx.strokeRect(dx, floorY - 145, 270, 88);
    ctx.beginPath(); ctx.moveTo(dx + 90, floorY - 145); ctx.lineTo(dx + 90, floorY - 57);
    ctx.moveTo(dx + 180, floorY - 145); ctx.lineTo(dx + 180, floorY - 57); ctx.stroke();
    ctx.fillStyle = '#57534E'; ctx.fillRect(dx - 6, floorY - 57, 282, 57);
    ctx.fillStyle = '#7F1D1D'; ctx.fillRect(dx - 6, floorY - 182, 282, 36);
    ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 8px sans-serif'; ctx.fillText('УМВД России по г. Владивостоку', dx + 135, floorY - 168);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 14px sans-serif'; ctx.fillText('ДЕЖУРНАЯ ЧАСТЬ', dx + 135, floorY - 152);

    // Камеры КПЗ справа с решётками и заключёнными в полосатой одежде
    const kpzX = w - 235;
    ctx.fillStyle = '#334155'; ctx.fillRect(kpzX, floorY - 135, 195, 135);
    ctx.fillStyle = '#78350F'; ctx.fillRect(kpzX + 14, floorY - 26, 48, 6);
    this.drawPrisoner(ctx, kpzX + 35, floorY, true, 0);
    const walkP = kpzX + 125 + Math.sin(Date.now() * 0.002) * 32;
    this.drawPrisoner(ctx, walkP, floorY, false, 1.5);
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 3;
    for (let rx = kpzX + 8; rx < kpzX + 192; rx += 16) {
      ctx.beginPath(); ctx.moveTo(rx, floorY - 135); ctx.lineTo(rx, floorY); ctx.stroke();
    }
    ctx.fillStyle = '#DC2626'; ctx.fillRect(kpzX + 45, floorY - 156, 105, 18);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('КАМЕРЫ КПЗ', kpzX + 97, floorY - 143);
  },

  render: function(ctx, w, h) {
    VL_SCENE.updateTraffic(w);
    if (VL_STATE.location === 'umvd_street') this.drawStreet(ctx, w, h);
    else this.drawInterior(ctx, w, h);

    const wt = VL_STATE.weather.type;
    if (!VL_WORLD.isIndoors()) {
      if (wt === 'fog') { ctx.fillStyle = 'rgba(226,232,240,0.42)'; ctx.fillRect(0, 0, w, h); }
      else if (wt === 'snow' || wt === 'rain') {
        ctx.fillStyle = wt === 'snow' ? '#FFFFFF' : 'rgba(147,197,253,0.75)';
        VL_SCENE.particles.forEach(pt => {
          if (wt === 'snow') { ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); }
          else { ctx.fillRect(pt.x, pt.y, 1.5, 11); }
        });
      }
    }
  }
};
