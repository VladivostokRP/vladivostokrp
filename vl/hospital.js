window.VL_HOSPITAL = {
  drawNurseOrDoctor: function(ctx, x, y, isNurse, facing) {
    ctx.save();
    ctx.translate(x, y);
    // Ноги и медицинская обувь
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(-8, -42, 6, 38);
    ctx.fillRect(2, -42, 6, 38);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.ellipse(-5, -2, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, -2, 7, 3, 0, 0, Math.PI * 2); ctx.fill();

    // Белый медицинский халат с воротником и карманами
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.roundRect(-13, -82, 26, 48, 6); ctx.fill();
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -82); ctx.lineTo(0, -34); ctx.stroke();
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(4, -72, 6, 4); // бейдж

    // Руки и кисти
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-12, -76); ctx.lineTo(-15, -48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -76); ctx.lineTo(15, -48); ctx.stroke();
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(-15, -46, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(15, -46, 3.8, 0, Math.PI * 2); ctx.fill();

    // Голова, лицо, причёска и медицинский колпак с красным крестом
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, -94, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isNurse ? '#78350F' : '#1E293B';
    ctx.beginPath(); ctx.arc(0, -96, 11.3, Math.PI, 0); ctx.fill();
    if (isNurse) {
      ctx.fillRect(-12, -96, 4, 14);
      ctx.fillRect(8, -96, 4, 14);
    }
    ctx.fillStyle = '#0F172A';
    ctx.beginPath(); ctx.arc(facing * 4, -95, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-9, -111, 18, 8);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-1, -109, 2, 5);
    ctx.fillRect(-2.5, -107.5, 5, 2);
    ctx.restore();
  },
  drawPharmacyExterior: function(ctx, x, groundY) {
    // Здание Аптеки (1-в-1 как на 2-м фото)
    ctx.fillStyle = '#F5F5F4';
    ctx.fillRect(x, groundY - 122, 188, 122);
    ctx.strokeStyle = '#D6D3D1'; ctx.lineWidth = 2;
    ctx.strokeRect(x, groundY - 122, 188, 122);

    // Кирпичный цоколь слева
    ctx.fillStyle = '#B45309';
    ctx.fillRect(x + 8, groundY - 26, 98, 26);

    // Большая витрина с зелёной рамой
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(x + 12, groundY - 82, 90, 52);
    ctx.strokeStyle = '#15803D'; ctx.lineWidth = 3;
    ctx.strokeRect(x + 12, groundY - 82, 90, 52);

    // Пандус с металлическими перилами и ступеньки справа
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath(); ctx.moveTo(x - 6, groundY); ctx.lineTo(x + 114, groundY - 14);
    ctx.lineTo(x + 114, groundY); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 4, groundY - 18); ctx.lineTo(x + 112, groundY - 32); ctx.stroke();
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x + 114, groundY - 14, 66, 7);
    ctx.fillRect(x + 110, groundY - 7, 74, 7);

    // Зелёная входная дверь и зелёная урна
    ctx.fillStyle = '#15803D';
    ctx.fillRect(x + 122, groundY - 84, 48, 70);
    ctx.fillStyle = '#86EFAC';
    ctx.fillRect(x + 131, groundY - 72, 30, 34);
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(x + 174, groundY - 28, 12, 22);

    // Полукруглый тёмно-зелёный козырёк АПТЕКА
    ctx.fillStyle = '#14532D';
    ctx.beginPath(); ctx.roundRect(x - 8, groundY - 150, 204, 34, [18, 18, 2, 2]); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 18px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('АПТЕКА', x + 94, groundY - 127);

    // Зелёный крест с красным сердцем слева
    const kx = x - 28, ky = groundY - 78;
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(kx - 7, ky - 20, 14, 40);
    ctx.fillRect(kx - 20, ky - 7, 40, 14);
    ctx.fillStyle = '#EF4444';
    ctx.beginPath(); ctx.arc(kx, ky, 5.5, 0, Math.PI * 2); ctx.fill();
  },
  drawHospitalBuilding: function(ctx, bx, bw, groundY, season, tod) {
    const bh = 265;
    const topY = groundY - bh;
    // Основной корпус ККБ (бело-красные фасадные панели, 1-в-1 как на 1-м фото)
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(bx, topY, bw, bh);

    // Красные горизонтальные фасадные пояса
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(bx, topY, bw, 16);
    ctx.fillRect(bx, topY + 115, bw, 36);
    ctx.fillRect(bx, groundY - 62, bw, 16);

    // Тёмно-серый цокольный этаж
    ctx.fillStyle = '#334155';
    ctx.fillRect(bx, groundY - 46, bw, 46);

    // Вертикальные синие витражи по углам секций
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(bx + 76, topY + 16, 18, bh - 62);
    ctx.fillRect(bx + bw - 34, topY + 16, 18, bh - 62);

    // Сетка фасадных кассет и окна по 5 этажам
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1;
    for (let gx = bx; gx < bx + bw; gx += 26) {
      ctx.beginPath(); ctx.moveTo(gx, topY); ctx.lineTo(gx, groundY - 46); ctx.stroke();
    }
    const winCol = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#1E293B';
    for (let row = 0; row < 4; row++) {
      const wy = topY + 32 + row * 46;
      for (let wx = bx + 110; wx < bx + bw - 60; wx += 44) {
        if (Math.abs(wx - (bx + bw * 0.48)) < 68) continue;
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(wx - 2, wy - 2, 24, 28);
        ctx.fillStyle = winCol; ctx.fillRect(wx, wy, 20, 24);
      }
    }
    // Центральная секция с 4 балконами и металлическими перилами (как на 1-м фото)
    const balX = bx + bw * 0.48 - 46;
    for (let b = 0; b < 4; b++) {
      const by = topY + 56 + b * 46;
      ctx.fillStyle = '#E2E8F0'; ctx.fillRect(balX, by, 92, 6);
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.4;
      ctx.strokeRect(balX + 2, by - 14, 88, 14);
      for (let rx = balX + 8; rx < balX + 88; rx += 10) {
        ctx.beginPath(); ctx.moveTo(rx, by - 14); ctx.lineTo(rx, by); ctx.stroke();
      }
    }

    // Вывеска КРАЕВАЯ КЛИНИЧЕСКАЯ БОЛЬНИЦА и центральный вход
    ctx.fillStyle = '#0F172A'; ctx.fillRect(balX - 18, groundY - 60, 128, 16);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('КРАЕВАЯ КЛИНИЧЕСКАЯ БОЛЬНИЦА', balX + 46, groundY - 49);

    ctx.fillStyle = '#0284C7'; ctx.fillRect(balX + 16, groundY - 44, 60, 44);
    ctx.strokeStyle = '#BAE6FD'; ctx.strokeRect(balX + 16, groundY - 44, 60, 44);

    // Чёрный кованый забор по краям и припаркованные машины
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx + bw - 190, groundY - 22); ctx.lineTo(bx + bw, groundY - 22); ctx.stroke();
    for (let fx = bx + bw - 188; fx < bx + bw; fx += 10) {
      ctx.beginPath(); ctx.moveTo(fx, groundY - 24); ctx.lineTo(fx, groundY); ctx.stroke();
    }

    if (season === 'winter') {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx, topY - 5, bw, 6);
    }
  },
  drawStreet: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);
    const groundY = h * 0.65;
    const roadY = h - 78;

    // Здание ККБ справа и Аптека слева
    this.drawHospitalBuilding(ctx, 285, w - 310, groundY, season, tod);
    this.drawPharmacyExterior(ctx, 52, groundY);

    // Дорожный знак "Въезд запрещён" у больницы
    const sx = 264;
    ctx.fillStyle = '#64748B'; ctx.fillRect(sx - 1.5, groundY - 46, 3, 46);
    ctx.fillStyle = '#DC2626'; ctx.beginPath(); ctx.arc(sx, groundY - 48, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(sx - 6, groundY - 50, 12, 4);

    // Тротуар, пешеходы и дорога
    VL_SCENE.drawBrickGround(ctx, w, groundY, roadY - groundY, season);
    VL_SCENE.peds.filter(p => !p.indoor).forEach(p => VL_SCENE.drawNpcPed(ctx, p, groundY + 12));

    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
    ctx.fillRect(0, roadY, w, 78);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 39); ctx.lineTo(w, roadY + 39); ctx.stroke();
    ctx.setLineDash([]);
    VL_SCENE.cars.forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY, tod));
  },
  drawHall: function(ctx, w, h) {
    const floorY = h * 0.73;
    // Светлые больничные стены и глянцевый плиточный пол
    ctx.fillStyle = '#F1F5F9'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#BAE6FD'; ctx.fillRect(0, floorY - 95, w, 95);
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(0, floorY, w, h - floorY);
    for (let x = 0; x < w; x += 48) {
      ctx.fillStyle = (x / 48) % 2 === 0 ? '#CBD5E1' : '#F8FAFC';
      ctx.fillRect(x, floorY, 48, h - floorY);
    }

    // Двери кабинетов слева (Терапевт, Хирург) и справа (Процедурная, УЗИ)
    const doors = [
      { x: 55, title: 'КАБ. 101 • ТЕРАПЕВТ' },
      { x: 175, title: 'КАБ. 102 • ХИРУРГ' },
      { x: w - 310, title: 'КАБ. 103 • ПРОЦЕДУРНАЯ' }
    ];
    doors.forEach(d => {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(d.x, floorY - 108, 74, 108);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2; ctx.strokeRect(d.x, floorY - 108, 74, 108);
      ctx.fillStyle = '#0284C7'; ctx.fillRect(d.x - 6, floorY - 126, 86, 14);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(d.title, d.x + 37, floorY - 116);
    });

    // Лифт справа (подняться в палату)
    const liftX = w - 150;
    ctx.fillStyle = '#475569'; ctx.fillRect(liftX, floorY - 116, 92, 116);
    ctx.fillStyle = '#94A3B8'; ctx.fillRect(liftX + 6, floorY - 110, 38, 110);
    ctx.fillRect(liftX + 48, floorY - 110, 38, 110);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(liftX + 18, floorY - 136, 56, 16);
    ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 9px sans-serif';
    ctx.fillText('ЛИФТ ▲ 2 ЭТ.', liftX + 46, floorY - 125);
    // Стойка регистратуры по центру и старшая медсестра за ней
    const rx = w * 0.5;
    this.drawNurseOrDoctor(ctx, rx, floorY - 8, true, 1);

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.roundRect(rx - 105, floorY - 56, 210, 56, [10, 10, 0, 0]); ctx.fill();
    ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(rx - 105, floorY - 56, 210, 14);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('РЕГИСТРАТУРА ККБ', rx, floorY - 46);

    // Монитор компьютера на стойке
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(rx + 42, floorY - 80, 32, 20);
    ctx.fillRect(rx + 55, floorY - 60, 6, 4);

    // Выход на улицу слева от регистратуры
    ctx.fillStyle = '#0F172A'; ctx.fillRect(rx - 220, floorY - 100, 74, 100);
    ctx.fillStyle = '#22C55E'; ctx.fillRect(rx - 220, floorY - 118, 74, 16);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText('ВЫХОД', rx - 183, floorY - 106);
  },
  drawWard: function(ctx, w, h) {
    const floorY = h * 0.73;
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#E0F2FE'; ctx.fillRect(0, floorY - 90, w, 90);
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(0, floorY, w, h - floorY);

    // Больничное окно с занавесками по центру
    const wx = w * 0.44;
    ctx.fillStyle = '#38BDF8'; ctx.fillRect(wx, floorY - 190, 130, 95);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.strokeRect(wx, floorY - 190, 130, 95);
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(wx - 10, floorY - 194, 28, 104);
    ctx.fillRect(wx + 112, floorY - 194, 28, 104);

    // Больничные койки, капельницы и пациенты
    [130, 320, w - 340].forEach((bx, idx) => {
      // Штатив капельницы
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(bx - 12, floorY); ctx.lineTo(bx - 12, floorY - 95); ctx.stroke();
      ctx.fillStyle = '#E0F2FE'; ctx.fillRect(bx - 18, floorY - 92, 12, 18);

      // Койка и матрас
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(bx, floorY - 46, 8, 46); ctx.fillRect(bx + 102, floorY - 36, 8, 36);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx + 6, floorY - 30, 98, 12);
      ctx.fillStyle = '#38BDF8'; ctx.fillRect(bx + 24, floorY - 32, 76, 12);
      ctx.fillStyle = '#F1F5F9'; ctx.fillRect(bx + 8, floorY - 36, 18, 8);

      // На средней койке лежит пациент
      if (idx === 1) {
        ctx.fillStyle = '#F3C6A5'; ctx.beginPath(); ctx.arc(bx + 18, floorY - 40, 8, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Дежурный врач в палате
    this.drawNurseOrDoctor(ctx, w * 0.62, floorY, false, -1);

    // Лифт обратно в регистратуру справа
    const liftX = w - 150;
    ctx.fillStyle = '#475569'; ctx.fillRect(liftX, floorY - 116, 92, 116);
    ctx.fillStyle = '#94A3B8'; ctx.fillRect(liftX + 6, floorY - 110, 38, 110);
    ctx.fillRect(liftX + 48, floorY - 110, 38, 110);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(liftX + 14, floorY - 136, 64, 16);
    ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ЛИФТ ▼ 1 ЭТ.', liftX + 46, floorY - 125);
  },

  render: function(ctx, w, h) {
    VL_SCENE.updateTraffic(w);
    const loc = VL_STATE.location;
    if (loc === 'hospital_street') this.drawStreet(ctx, w, h);
    else if (loc === 'hospital_hall') this.drawHall(ctx, w, h);
    else if (loc === 'hospital_ward') this.drawWard(ctx, w, h);

    const wt = VL_STATE.weather.type;
    if (!VL_WORLD.isIndoors()) {
      if (wt === 'fog') {
        ctx.fillStyle = 'rgba(226,232,240,0.42)'; ctx.fillRect(0, 0, w, h);
      } else if (wt === 'snow' || wt === 'rain') {
        ctx.fillStyle = wt === 'snow' ? '#FFFFFF' : 'rgba(147,197,253,0.75)';
        VL_SCENE.particles.forEach(pt => {
          if (wt === 'snow') { ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); }
          else { ctx.fillRect(pt.x, pt.y, 1.5, 11); }
        });
      }
    }
  }
};
