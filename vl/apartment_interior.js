window.VL_APARTMENT = {
  drawRoomDoorWithIcon: function(ctx, x, y, w, h, iconType) {
    ctx.save();
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x - 4, y - 4, w + 8, h + 4);
    ctx.fillStyle = '#B45309';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#92400E'; ctx.lineWidth = 2;
    ctx.strokeRect(x + 7, y + 8, w - 14, h * 0.42);
    ctx.strokeRect(x + 7, y + h * 0.54, w - 14, h * 0.38);
    // Ручка двери
    ctx.fillStyle = '#FACC15';
    ctx.beginPath(); ctx.arc(x + w - 11, y + h * 0.52, 3.5, 0, Math.PI * 2); ctx.fill();

    // Квадратная табличка-пиктограмма на двери (без слов — только чистая графика)
    const bx = x + w * 0.5 - 15;
    const by = y + 18;
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath(); ctx.roundRect(bx, by, 30, 30, 5); ctx.fill();
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, 30, 30);

    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#0F172A';
    if (iconType === 'bed') {
      ctx.fillRect(bx + 5, by + 16, 20, 6);
      ctx.fillRect(bx + 5, by + 11, 4, 13);
      ctx.fillRect(bx + 21, by + 14, 4, 10);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(bx + 10, by + 13, 6, 3);
    } else if (iconType === 'pot') {
      ctx.fillRect(bx + 7, by + 12, 16, 11);
      ctx.fillRect(bx + 4, by + 14, 3, 3);
      ctx.fillRect(bx + 23, by + 14, 3, 3);
      ctx.fillRect(bx + 6, by + 9, 18, 2);
      ctx.fillRect(bx + 13, by + 7, 4, 2);
    } else if (iconType === 'toilet') {
      ctx.fillRect(bx + 8, by + 7, 6, 10);
      ctx.beginPath(); ctx.roundRect(bx + 8, by + 16, 14, 6, 2); ctx.fill();
      ctx.fillRect(bx + 10, by + 22, 8, 4);
    }
    ctx.restore();
  },
  drawDamaskWallpaper: function(ctx, rx, rw, floorY) {
    // Тёплый бежево-золотистый фон с повторяющимся дамасским узором (ФОТО 3)
    ctx.fillStyle = '#E7DEC8';
    ctx.fillRect(rx, 0, rw, floorY);
    ctx.strokeStyle = 'rgba(120, 96, 56, 0.28)';
    ctx.lineWidth = 1.4;
    for (let wy = 24; wy < floorY - 12; wy += 46) {
      for (let wx = rx + 26; wx < rx + rw - 16; wx += 48) {
        ctx.beginPath();
        ctx.ellipse(wx, wy, 11, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(wx, wy - 8); ctx.lineTo(wx + 5, wy); ctx.lineTo(wx, wy + 8); ctx.lineTo(wx - 5, wy); ctx.closePath();
        ctx.stroke();
      }
    }
  },

  drawDoubleWindowWithYard: function(ctx, x, y, w, h, hasRadiator) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    // Вид из окна на двор (учитывает время суток и сезон)
    ctx.fillStyle = tod === 'night' ? '#0F172A' : (tod === 'sunset' ? '#FB923C' : '#38BDF8');
    ctx.fillRect(x, y, w, h);
    // Соседняя пятиэтажка и двор на заднем плане
    ctx.fillStyle = '#64748B';
    ctx.fillRect(x + 12, y + h * 0.28, w - 24, h * 0.42);
    ctx.fillStyle = season === 'winter' ? '#F8FAFC' : (season === 'autumn' ? '#EA580C' : '#16A34A');
    ctx.fillRect(x, y + h * 0.7, w, h * 0.3);
    if (season === 'winter') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(x + w * 0.3, y + h * 0.84, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + w * 0.3, y + h * 0.74, 5, 0, Math.PI * 2); ctx.fill();
    }
    // Пластиковая рама двойного окна и подоконник
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath(); ctx.moveTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.5, y + h); ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x - 8, y + h, w + 16, 6);

    // Шторы слева и справа
    ctx.fillStyle = '#7C2D12';
    ctx.fillRect(x - 14, y - 6, 18, h + 24);
    ctx.fillRect(x + w - 4, y - 6, 18, h + 24);
    ctx.fillStyle = '#451A03';
    ctx.fillRect(x - 18, y - 9, w + 36, 4);

    // Тепловой радиатор (батарея с секциями и трубами) под окном
    if (hasRadiator) {
      const ry = y + h + 14;
      const rw = w * 0.72;
      const rx = x + (w - rw) * 0.5;
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rx - 10, ry + 6); ctx.lineTo(rx, ry + 6);
      ctx.moveTo(rx - 10, ry + 26); ctx.lineTo(rx, ry + 26);
      ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      for (let sx = rx; sx < rx + rw; sx += 9) {
        ctx.fillRect(sx, ry, 7, 32);
        ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1;
        ctx.strokeRect(sx, ry, 7, 32);
      }
    }
  },
  drawAptHall: function(ctx, w, h) {
    const floorY = h * 0.74;
    ctx.fillStyle = '#F5F0E6'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#B45309'; ctx.fillRect(0, floorY, w, h - floorY);

    // 1. Входная металлическая дверь слева + антресоль сверху
    ctx.fillStyle = '#78350F';
    ctx.fillRect(24, floorY - 158, 86, 38);
    ctx.strokeStyle = '#451A03'; ctx.lineWidth = 2;
    ctx.strokeRect(24, floorY - 158, 86, 38);
    ctx.beginPath(); ctx.moveTo(67, floorY - 158); ctx.lineTo(67, floorY - 120); ctx.stroke();

    ctx.fillStyle = '#334155'; ctx.fillRect(28, floorY - 114, 78, 114);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2; ctx.strokeRect(32, floorY - 108, 70, 102);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(22, floorY - 178, 90, 16);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 8.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('В ПОДЪЕЗД [E]', 67, floorY - 167);

    // 2. Арка (открытый проход в Зал / Гостиную)
    const archX = 148;
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.moveTo(archX, floorY);
    ctx.lineTo(archX, floorY - 92);
    ctx.arc(archX + 42, floorY - 92, 42, Math.PI, 0);
    ctx.lineTo(archX + 84, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#92400E'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 9px sans-serif';
    ctx.fillText('ЗАЛ [E]', archX + 42, floorY - 62);

    // 3. Шкафы-гардеробы для одежды и вещей
    const wardX = 262;
    ctx.fillStyle = '#78350F'; ctx.fillRect(wardX, floorY - 154, 112, 154);
    ctx.strokeStyle = '#451A03'; ctx.lineWidth = 2;
    ctx.strokeRect(wardX, floorY - 154, 56, 154);
    ctx.strokeRect(wardX + 56, floorY - 154, 56, 154);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(wardX + 49, floorY - 86, 3, 18);
    ctx.fillRect(wardX + 60, floorY - 86, 3, 18);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(wardX + 12, floorY - 174, 88, 16);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 8.5px sans-serif';
    ctx.fillText('ГАРДЕРОБ [E]', wardX + 56, floorY - 163);

    // 4. Три двери с квадратными табличками-пиктограммами (кровать, кастрюля, унитаз)
    const dStart = Math.max(405, w - 340);
    this.drawRoomDoorWithIcon(ctx, dStart, floorY - 112, 74, 112, 'bed');
    this.drawRoomDoorWithIcon(ctx, dStart + 104, floorY - 112, 74, 112, 'pot');
    this.drawRoomDoorWithIcon(ctx, dStart + 208, floorY - 112, 74, 112, 'toilet');
  },
  drawAptBedroom: function(ctx, w, h) {
    // Квадратная комната с серыми полями по бокам
    ctx.fillStyle = '#334155'; ctx.fillRect(0, 0, w, h);
    const roomW = Math.min(w - 80, 520);
    const rx = (w - roomW) * 0.5;
    const floorY = h * 0.74;

    this.drawDamaskWallpaper(ctx, rx, roomW, floorY);
    ctx.fillStyle = '#92400E'; ctx.fillRect(rx, floorY, roomW, h - floorY);

    // Двойное окно со шторами и видом на двор по центру
    const winW = 190;
    this.drawDoubleWindowWithYard(ctx, rx + (roomW - winW) * 0.5, 42, winW, 96, false);

    // Дверь выхода обратно в коридор по центру слева от кровати
    this.drawRoomDoorWithIcon(ctx, rx + 26, floorY - 110, 70, 110, null);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(rx + 22, floorY - 130, 78, 16);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('В КОРИДОР [E]', rx + 61, floorY - 119);

    // Двуспальная кровать и 2 тумбочки слева и справа от неё
    const bedW = 160;
    const bedX = rx + roomW - bedW - 76;
    // Левая и правая прикроватные тумбочки (хранение)
    [bedX - 48, bedX + bedW + 8].forEach(tx => {
      ctx.fillStyle = '#78350F'; ctx.fillRect(tx, floorY - 38, 40, 38);
      ctx.strokeStyle = '#451A03'; ctx.lineWidth = 1.5;
      ctx.strokeRect(tx + 3, floorY - 34, 34, 14);
      ctx.strokeRect(tx + 3, floorY - 18, 34, 14);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(tx + 17, floorY - 28, 6, 2);
      ctx.fillRect(tx + 17, floorY - 12, 6, 2);
    });

    // Спинка и каркас двуспальной кровати
    ctx.fillStyle = '#451A03';
    ctx.beginPath(); ctx.roundRect(bedX, floorY - 64, bedW, 64, 5); ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(bedX + 6, floorY - 36, bedW - 12, 26);
    // Подушки
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath(); ctx.roundRect(bedX + 14, floorY - 46, 56, 16, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(bedX + 90, floorY - 46, 56, 16, 4); ctx.fill();
    // Одеяло
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath(); ctx.roundRect(bedX + 6, floorY - 32, bedW - 12, 24, 4); ctx.fill();
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(bedX + 6, floorY - 32, bedW - 12, 6);
  },
  drawAptKitchen: function(ctx, w, h) {
    const floorY = h * 0.74;
    ctx.fillStyle = '#FEF3C7'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(0, floorY, w, h - floorY);

    // Дверь выхода в коридор слева
    this.drawRoomDoorWithIcon(ctx, 26, floorY - 112, 74, 112, null);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(22, floorY - 132, 82, 16);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('В КОРИДОР [E]', 63, floorY - 121);

    // Холодильник (замедляет порчу продуктов + хранилище)
    const fx = 128;
    ctx.fillStyle = '#F8FAFC'; ctx.beginPath(); ctx.roundRect(fx, floorY - 142, 64, 142, 5); ctx.fill();
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2; ctx.strokeRect(fx, floorY - 142, 64, 142);
    ctx.beginPath(); ctx.moveTo(fx, floorY - 94); ctx.lineTo(fx + 64, floorY - 94); ctx.stroke();
    ctx.fillStyle = '#64748B';
    ctx.fillRect(fx + 54, floorY - 124, 3, 20);
    ctx.fillRect(fx + 54, floorY - 82, 3, 28);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(fx - 4, floorY - 160, 72, 15);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 7.5px sans-serif';
    ctx.fillText('ХОЛОДИЛЬНИК [E]', fx + 32, floorY - 150);

    // Плита с духовкой (приготовить / разогреть продукт)
    const ox = 206;
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(ox, floorY - 62, 62, 62);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(ox + 8, floorY - 46, 46, 36);
    ctx.fillStyle = '#F97316'; ctx.fillRect(ox + 12, floorY - 42, 38, 28);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(ox - 4, floorY - 80, 70, 15);
    ctx.fillStyle = '#FFF'; ctx.fillText('ДУХОВКА [E]', ox + 31, floorY - 70);

    // Кухонная стойка с раковиной и ящичками хранения
    const kx = 274;
    ctx.fillStyle = '#92400E'; ctx.fillRect(kx, floorY - 62, 145, 62);
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(kx - 2, floorY - 66, 149, 6);
    // Смеситель раковины
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(kx + 32, floorY - 66); ctx.lineTo(kx + 32, floorY - 84); ctx.lineTo(kx + 44, floorY - 84); ctx.stroke();
    // Навесные шкафчики
    ctx.fillStyle = '#78350F'; ctx.fillRect(kx + 10, floorY - 156, 125, 48);
    ctx.strokeStyle = '#451A03'; ctx.strokeRect(kx + 10, floorY - 156, 62, 48); ctx.strokeRect(kx + 72, floorY - 156, 63, 48);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(kx + 68, floorY - 84, 76, 15);
    ctx.fillStyle = '#FFF'; ctx.fillText('ЯЩИКИ [E]', kx + 106, floorY - 74);

    // Справа: обеденный стол и 4 стула вокруг
    const tx = Math.max(450, w - 235);
    [tx - 24, tx + 14, tx + 68, tx + 106].forEach(cx => {
      ctx.fillStyle = '#451A03'; ctx.beginPath(); ctx.roundRect(cx, floorY - 56, 22, 28, 3); ctx.fill();
      ctx.fillRect(cx, floorY - 30, 22, 5);
      ctx.fillRect(cx + 3, floorY - 25, 3, 25); ctx.fillRect(cx + 16, floorY - 25, 3, 25);
    });
    ctx.fillStyle = '#B45309'; ctx.fillRect(tx, floorY - 44, 104, 7);
    ctx.fillRect(tx + 12, floorY - 37, 5, 37); ctx.fillRect(tx + 87, floorY - 37, 5, 37);
  },
  drawAptBathroom: function(ctx, w, h) {
    ctx.fillStyle = '#334155'; ctx.fillRect(0, 0, w, h);
    const roomW = Math.min(w - 80, 520);
    const rx = (w - roomW) * 0.5;
    const floorY = h * 0.74;

    // Белая глянцевая плитка на стенах
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(rx, 0, roomW, floorY);
    ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1;
    for (let py = 0; py < floorY; py += 26) {
      ctx.beginPath(); ctx.moveTo(rx, py); ctx.lineTo(rx + roomW, py); ctx.stroke();
    }
    for (let px = rx; px < rx + roomW; px += 34) {
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, floorY); ctx.stroke();
    }
    ctx.fillStyle = '#BAE6FD'; ctx.fillRect(rx, floorY, roomW, h - floorY);

    // Слева: ванна и полочки с шампунями/баночками
    const bx = rx + 14;
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(bx, floorY - 46, 126, 46, 8); ctx.fill();
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2; ctx.strokeRect(bx, floorY - 46, 126, 46);
    // Полочки с шампунями и баночками
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(bx + 18, floorY - 112, 74, 4);
    ['#38BDF8', '#F472B6', '#4ADE80', '#FACC15'].forEach((bc, i) => {
      ctx.fillStyle = bc; ctx.fillRect(bx + 24 + i * 16, floorY - 128, 10, 16);
    });
    ctx.fillStyle = '#0284C7'; ctx.fillRect(bx + 18, floorY - 64, 88, 15);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 7.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ВАННА [E]', bx + 62, floorY - 54);

    // По центру: дверь обратно в коридор, раковина с зеркалом и стиральная машинка правее
    const doorX = rx + 154;
    this.drawRoomDoorWithIcon(ctx, doorX, floorY - 110, 68, 110, null);

    const sx = doorX + 82;
    ctx.fillStyle = '#BAE6FD'; ctx.beginPath(); ctx.roundRect(sx + 4, floorY - 134, 44, 56, 6); ctx.fill();
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2; ctx.strokeRect(sx + 4, floorY - 134, 44, 56);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(sx, floorY - 62, 52, 14);
    ctx.fillRect(sx + 18, floorY - 48, 16, 48);

    // Стиральная машинка правее раковины
    const wx = sx + 64;
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(wx, floorY - 64, 54, 64, 4); ctx.fill();
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2; ctx.strokeRect(wx, floorY - 64, 54, 64);
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(wx + 27, floorY - 30, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.arc(wx + 27, floorY - 30, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.fillRect(wx - 4, floorY - 82, 62, 15);
    ctx.fillStyle = '#FFF'; ctx.fillText('СТИРКА [E]', wx + 27, floorY - 72);

    // Справа: унитаз (+8% бодрости)
    const tx = rx + roomW - 62;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(tx + 8, floorY - 66, 28, 30);
    ctx.beginPath(); ctx.roundRect(tx + 4, floorY - 36, 36, 14, 4); ctx.fill();
    ctx.fillRect(tx + 12, floorY - 22, 22, 22);
    ctx.fillStyle = '#15803D'; ctx.fillRect(tx - 4, floorY - 84, 52, 15);
    ctx.fillStyle = '#FFF'; ctx.fillText('ТУАЛЕТ [E]', tx + 22, floorY - 74);
  },
  drawAptLiving: function(ctx, w, h) {
    const floorY = h * 0.74;
    ctx.fillStyle = '#F5F0E6'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#B45309'; ctx.fillRect(0, floorY, w, h - floorY);

    // Мягкий ковёр по центру пола
    ctx.fillStyle = '#7F1D1D';
    ctx.beginPath(); ctx.roundRect(w * 0.25, floorY + 12, w * 0.5, h - floorY - 22, 10); ctx.fill();
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
    ctx.strokeRect(w * 0.27, floorY + 18, w * 0.46, h - floorY - 34);

    // Слева: арка/дверь обратно в коридор + ТВ-столик с телевизором + диванчик, кресло и журнальный столик
    this.drawRoomDoorWithIcon(ctx, 24, floorY - 112, 74, 112, null);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(20, floorY - 132, 82, 16);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('В КОРИДОР [E]', 61, floorY - 121);

    const tvX = 118;
    ctx.fillStyle = '#451A03'; ctx.fillRect(tvX, floorY - 34, 78, 34);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(tvX + 10, floorY - 82, 58, 38);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(tvX + 13, floorY - 79, 52, 32);
    ctx.fillStyle = '#334155'; ctx.fillRect(tvX + 35, floorY - 44, 8, 10);

    // Диванчик, журнальный столик и кресло
    VL_BANK_STREET.drawSofa(ctx, 214, floorY, 84, '#0284C7');
    ctx.fillStyle = '#78350F'; ctx.fillRect(306, floorY - 22, 36, 22);
    VL_BANK_STREET.drawSofa(ctx, 350, floorY, 44, '#0369A1');

    // По середине: двойное окно, шторы и радиатор отопления с трубами
    const winW = 175;
    this.drawDoubleWindowWithYard(ctx, w * 0.5 - winW * 0.5 + 35, 42, winW, 96, true);

    // Справа: книжные стеллажи, картины и отдельное кресло
    const sx = w - 210;
    ctx.fillStyle = '#78350F'; ctx.fillRect(sx, floorY - 144, 82, 144);
    for (let r = 0; r < 3; r++) {
      ctx.fillStyle = '#FDE68A'; ctx.fillRect(sx + 6, floorY - 122 + r * 40, 70, 4);
      ctx.fillStyle = '#DC2626'; ctx.fillRect(sx + 12, floorY - 138 + r * 40, 10, 16);
      ctx.fillStyle = '#2563EB'; ctx.fillRect(sx + 25, floorY - 138 + r * 40, 10, 16);
      ctx.fillStyle = '#16A34A'; ctx.fillRect(sx + 38, floorY - 138 + r * 40, 10, 16);
    }
    // Картина на стене
    ctx.fillStyle = '#FACC15'; ctx.fillRect(sx - 56, 62, 44, 54);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(sx - 52, 66, 36, 46);
    // Отдельное кресло справа
    VL_BANK_STREET.drawSofa(ctx, w - 112, floorY, 48, '#7C2D12');
  },
  render: function(ctx, w, h) {
    const loc = VL_STATE.location;
    if (loc === 'apt_hall') this.drawAptHall(ctx, w, h);
    else if (loc === 'apt_bedroom') this.drawAptBedroom(ctx, w, h);
    else if (loc === 'apt_kitchen') this.drawAptKitchen(ctx, w, h);
    else if (loc === 'apt_bathroom') this.drawAptBathroom(ctx, w, h);
    else if (loc === 'apt_living') this.drawAptLiving(ctx, w, h);
  },

  drawLyingPlayerOnBed: function(ctx, w, h) {
    // Полноценная отрисовка лежащего персонажа на кровати в спальне
    const roomW = Math.min(w - 80, 520);
    const rx = (w - roomW) * 0.5;
    const floorY = h * 0.74;
    const bedX = rx + roomW - 160 - 76;

    ctx.save();
    ctx.translate(bedX + 36, floorY - 40);
    ctx.rotate(Math.PI * 0.5);
    VL_CHAR.drawPerson(ctx, 0, 0, 0.96);
    ctx.restore();
  }
};
