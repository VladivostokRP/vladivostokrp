window.VL_GOV_INTERIORS = {
  HALL_HEIGHT: 1180,
  hallCameraY: 560,
  hallPlayerY: 1090,
  activeRoom: null, // null (коридор/холл) или ID кабинета

  floorsMeta: {
    1: {
      title: '1 ЭТАЖ • ПАРАДНЫЙ ХОЛЛ И СЛУЖБА ОБЕСПЕЧЕНИЯ',
      rooms: [
        { id: 'gov_wardrobe_stock', name: 'РАЗДЕВАЛКА И СКЛАД СОТРУДНИКОВ', xRatio: 0.16 }
      ]
    },
    2: {
      title: '2 ЭТАЖ • ПРИЁМ ГРАЖДАН И ОБЕСПЕЧЕНИЕ',
      rooms: [
        { id: 'gov_public_reception', name: 'ОБЩЕСТВЕННАЯ ПРИЁМНАЯ', xRatio: 0.15 },
        { id: 'gov_chancellery', name: 'КАНЦЕЛЯРИЯ И АРХИВ', xRatio: 0.32 },
        { id: 'gov_it_server', name: 'ОТДЕЛ IT И СПЕЦСВЯЗИ', xRatio: 0.50 },
        { id: 'gov_medroom', name: 'МЕДПУНКТ ПРАВИТЕЛЬСТВА', xRatio: 0.68 },
        { id: 'gov_canteen', name: 'СТОЛОВАЯ / БУФЕТ', xRatio: 0.85 }
      ]
    },
    3: {
      title: '3 ЭТАЖ • ПРОФИЛЬНЫЕ МИНИСТЕРСТВА И АППАРАТ',
      rooms: [
        { id: 'gov_grand_hall', name: 'БОЛЬШОЙ ЗАЛ ЗАСЕДАНИЙ', xRatio: 0.11 },
        { id: 'gov_min_fin', name: 'МИНФИН И ЭКОНОМИКИ', xRatio: 0.22 },
        { id: 'gov_min_stroy', name: 'МИНСТРОЙ, ЖКХ И ТРАНСПОРТ', xRatio: 0.33 },
        { id: 'gov_min_imush', name: 'МИНИМУЩЕСТВА И ЗЕМЛИ', xRatio: 0.44 },
        { id: 'gov_min_zdrav', name: 'МИНЗДРАВ И ОБРАЗОВАНИЯ', xRatio: 0.55 },
        { id: 'gov_dept_law', name: 'ДЕПАРТАМЕНТ ПРАВОПОРЯДКА', xRatio: 0.66 },
        { id: 'gov_hr_dept', name: 'ОТДЕЛ КАДРОВ И ГОССЛУЖБЫ', xRatio: 0.77 },
        { id: 'gov_legal_dept', name: 'ЮРИДИЧЕСКИЙ ОТДЕЛ', xRatio: 0.88 }
      ]
    },
    4: {
      title: '4 ЭТАЖ • ВЫСШЕЕ РУКОВОДСТВО КРАЯ (ЗАКРЫТЫЙ ЭТАЖ)',
      rooms: [
        { id: 'gov_gov_reception', name: 'ПРИЁМНАЯ ГУБЕРНАТОРА', xRatio: 0.16 },
        { id: 'gov_governor_office', name: 'КАБИНЕТ ГУБЕРНАТОРА ПК', xRatio: 0.34 },
        { id: 'gov_vice_gov', name: 'КАБИНЕТЫ ПРЕДСЕДАТЕЛЯ И ВИЦЕ-ГУБЕРНАТОРОВ', xRatio: 0.52 },
        { id: 'gov_situation_room', name: 'МАЛЫЙ СИТУАЦИОННЫЙ ЗАЛ', xRatio: 0.70 },
        { id: 'gov_press_center', name: 'ПРЕСС-ЦЕНТР / ЗАЛ БРИФИНГОВ', xRatio: 0.87 }
      ]
    }
  },
  drawDesignerWalls: function(ctx, w, topY, botY) {
    const h = botY - topY;
    const g = ctx.createLinearGradient(0, topY, w, botY);
    g.addColorStop(0, '#064E3B');
    g.addColorStop(0.28, '#ECFDF5');
    g.addColorStop(0.55, '#FEFCE8');
    g.addColorStop(0.82, '#D1FAE5');
    g.addColorStop(1, '#065F46');
    ctx.fillStyle = g;
    ctx.fillRect(0, topY, w, h);

    // Золотистые молдинги и классические узоры-завитушки на стенах
    ctx.strokeStyle = 'rgba(180, 130, 35, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, topY + 14, w - 36, h - 28);
    ctx.strokeRect(24, topY + 20, w - 48, h - 40);

    for (let px = 85; px < w - 85; px += 170) {
      ctx.strokeStyle = 'rgba(180, 130, 35, 0.32)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(px - 44, topY + 34, 88, Math.max(40, h - 76), 10);
      ctx.stroke();

      // Декоративная золотая завитушка в верхней части рамки
      const cy = topY + 46;
      ctx.beginPath();
      ctx.moveTo(px - 22, cy);
      ctx.bezierCurveTo(px - 12, cy - 12, px - 4, cy + 8, px, cy - 4);
      ctx.bezierCurveTo(px + 4, cy + 8, px + 12, cy - 12, px + 22, cy);
      ctx.stroke();
    }
  },

  drawGrandChandelier: function(ctx, cx, y) {
    ctx.save();
    ctx.translate(cx, y);
    const glow = ctx.createRadialGradient(0, 18, 4, 0, 18, 65);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 18, 65, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 18, 22, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 14, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

    [-20, -10, 0, 10, 20].forEach((lx, i) => {
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath(); ctx.arc(lx, 22 + (i % 2) * 4, 3.2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  },
  drawMarbleColumn: function(ctx, cx, botY, hgt) {
    const colW = 28;
    const topY = botY - hgt;
    const cg = ctx.createLinearGradient(cx - colW * 0.5, topY, cx + colW * 0.5, topY);
    cg.addColorStop(0, '#CBD5E1');
    cg.addColorStop(0.35, '#FFFFFF');
    cg.addColorStop(0.75, '#F1F5F9');
    cg.addColorStop(1, '#94A3B8');
    ctx.fillStyle = cg;
    ctx.fillRect(cx - colW * 0.5, topY + 12, colW, hgt - 24);

    // Золотые капитель и база колонны
    ctx.fillStyle = '#D97706';
    ctx.fillRect(cx - colW * 0.68, topY, colW * 1.36, 12);
    ctx.fillRect(cx - colW * 0.68, botY - 12, colW * 1.36, 12);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(cx - colW * 0.62, topY + 3, colW * 1.24, 3);
    ctx.fillRect(cx - colW * 0.62, botY - 9, colW * 1.24, 3);
  },

  drawMetalDetectorGate: function(ctx, cx, botY, drawFrontPostOnly) {
    const gw = 54;
    const gh = 92;
    const topY = botY - gh;

    if (!drawFrontPostOnly) {
      // Задняя стойка и верхняя перемычка металлорамки (персонаж проходит СКВОЗЬ неё!)
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - gw * 0.5, topY, 9, gh);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(cx - gw * 0.5, topY, gw, 12);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(cx - 14, topY + 3, 28, 5);
    } else {
      // Передняя стойка металлорамки (перекрывает персонажа при проходе через рамку)
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx + gw * 0.5 - 9, topY, 9, gh);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(cx + gw * 0.5 - 6, topY + 16, 3, gh - 24);
    }
  },
  drawFsoGuardNpc: function(ctx, x, y, facing) {
    ctx.save();
    ctx.translate(x, y);
    const f = facing || 1;
    // Чёрный строгий костюм охраны ФСО, белая рубашка, чёрный галстук, очки и гарнитура
    ctx.fillStyle = '#090D16';
    ctx.fillRect(-8, -42, 7, 42);
    ctx.fillRect(1, -42, 7, 42);
    ctx.beginPath(); ctx.roundRect(-12, -80, 24, 40, 5); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(-4, -80); ctx.lineTo(4, -80); ctx.lineTo(0, -60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-1.5, -77, 3, 15);
    // Рация на лацкане
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(5, -70, 4, 6);

    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, -91, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1C1917';
    ctx.beginPath(); ctx.arc(0, -93, 10.3, Math.PI, 0); ctx.fill();
    // Чёрные солнцезащитные очки и гарнитура в ухе
    ctx.fillStyle = '#020617';
    ctx.fillRect(f === 1 ? 1 : -8, -93, 7, 3.5);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-f * 4, -89); ctx.lineTo(-f * 2, -82); ctx.stroke();
    ctx.restore();
  },

  drawFloor1Hall: function(ctx, w, h) {
    const maxCam = Math.max(0, this.HALL_HEIGHT - h);
    const target = Math.max(0, Math.min(maxCam, this.hallPlayerY - h * 0.58));
    this.hallCameraY += (target - this.hallCameraY) * 0.14;

    ctx.save();
    ctx.translate(0, -this.hallCameraY);

    // Мраморный светлый пол по всей высоте парадного холла 1-го этажа
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, w, this.HALL_HEIGHT);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    for (let fy = 180; fy < this.HALL_HEIGHT; fy += 54) {
      ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(w, fy); ctx.stroke();
    }
    for (let fx = 0; fx < w; fx += 64) {
      ctx.beginPath(); ctx.moveTo(fx, 180); ctx.lineTo(fx, this.HALL_HEIGHT); ctx.stroke();
    }

    // Дизайнерская верхняя стена парадного зала
    this.drawDesignerWalls(ctx, w, 0, 215);
    // Красные ковровые дорожки с золотой каймой вдоль всего холла вверх к стойке
    const cx = w * 0.5;
    [cx - 85, cx + 85].forEach(rx => {
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(rx - 28, 220, 56, 740);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(rx - 28, 220, 3, 740);
      ctx.fillRect(rx + 25, 220, 3, 740);
    });
    // Поперечная ковровая дорожка перед стойкой приёма
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(140, 235, w - 280, 48);
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
    ctx.strokeRect(140, 235, w - 280, 48);

    // Дверь кабинета «РАЗДЕВАЛКА И СКЛАД СОТРУДНИКОВ» слева на 1 этаже
    VL_PLAZA_INTERIORS.drawWhiteModernDoor(ctx, 48, 105, 76, 110, 'РАЗДЕВАЛКА / СКЛАД [E]', true);

    // Слева от центральной стойки — ЛЕСТНИЦА (1–4 эт. + Крыша), справа — ЛИФТ (1–4 эт.)
    const stX = cx - 235;
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(stX + s * 10, 145 + s * 13, 86 - s * 10, 13);
    }
    ctx.fillStyle = '#064E3B'; ctx.fillRect(stX - 6, 116, 98, 18);
    ctx.fillStyle = '#FACC15'; ctx.font = 'bold 8.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ЛЕСТНИЦА (1-4 + КРЫША) [E]', stX + 43, 128);

    const liftX = cx + 155;
    ctx.fillStyle = '#334155'; ctx.fillRect(liftX, 102, 82, 113);
    ctx.fillStyle = '#94A3B8'; ctx.fillRect(liftX + 6, 108, 33, 107);
    ctx.fillRect(liftX + 43, 108, 33, 107);
    ctx.fillStyle = '#064E3B'; ctx.fillRect(liftX - 4, 82, 90, 18);
    ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 8.5px sans-serif';
    ctx.fillText('ЛИФТ (1-4 ЭТАЖИ) [E]', liftX + 41, 94);

    // Центральная стойка приёма граждан с компьютерами и сотрудниками Правительства
    VL_PLAZA_INTERIORS.drawBusinessWoman(ctx, cx - 42, 182);
    VL_BANK_STREET.drawBanker(ctx, cx + 42, 182);
    ctx.fillStyle = '#064E3B';
    ctx.beginPath(); ctx.roundRect(cx - 125, 165, 250, 50, 6); ctx.fill();
    ctx.fillStyle = '#FACC15'; ctx.fillRect(cx - 125, 165, 250, 5);
    [cx - 68, cx + 16].forEach(mx => {
      ctx.fillStyle = '#0F172A'; ctx.fillRect(mx, 143, 32, 20);
      ctx.fillStyle = '#38BDF8'; ctx.fillRect(mx + 3, 146, 26, 14);
    });
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ПРИЁМНАЯ ПРАВИТЕЛЬСТВА ПК [E]', cx, 195);
    // Гардероб слева в нижней входной зоне, оформленная стена справа и металлорамки по центру
    ctx.fillStyle = '#78350F'; ctx.fillRect(28, 935, 135, 120);
    ctx.fillStyle = '#FACC15'; ctx.fillRect(36, 975, 118, 4);
    ['#1E293B', '#DC2626', '#1D4ED8', '#0F766E'].forEach((jc, idx) => {
      ctx.fillStyle = jc; ctx.fillRect(44 + idx * 26, 980, 16, 38);
    });
    ctx.fillStyle = '#064E3B'; ctx.fillRect(36, 915, 118, 17);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ГАРДЕРОБ', 95, 927);

    // Оформленная стена с гербом Приморского края справа во входной зоне
    ctx.fillStyle = '#ECFDF5'; ctx.fillRect(w - 175, 935, 145, 120);
    ctx.strokeStyle = '#D97706'; ctx.lineWidth = 2.5; ctx.strokeRect(w - 175, 935, 145, 120);
    if (window.VL_GOV_STREET) VL_GOV_STREET.drawPrimoryeEmblem(ctx, w - 102, 995);

    // Металлорамки (задние стойки) + охрана ФСО
    const gateXs = [cx - 65, cx + 65];
    gateXs.forEach(gx => this.drawMetalDetectorGate(ctx, gx, 965, false));
    this.drawFsoGuardNpc(ctx, cx - 125, 968, 1);
    this.drawFsoGuardNpc(ctx, cx + 125, 968, -1);

    // Стеклянная дверь выхода на улицу в самом низу входной группы
    VL_BANK_STREET.drawGlassDoor(ctx, cx - 40, this.HALL_HEIGHT - 68, 80, 68, 'ВЫХОД НА ПЛОЩАДЬ [E]', '#15803D');

    ctx.restore();
  },

  drawFloor1Foreground: function(ctx, w) {
    // Передние стойки металлорамок и парадные колонны для Y-sorting перекрытия
    ctx.save();
    ctx.translate(0, -this.hallCameraY);
    const cx = w * 0.5;
    if (this.hallPlayerY <= 968) {
      [cx - 65, cx + 65].forEach(gx => this.drawMetalDetectorGate(ctx, gx, 965, true));
    }
    [340, 560, 780].forEach(cy => {
      if (this.hallPlayerY <= cy) {
        this.drawMarbleColumn(ctx, cx - 165, cy, 130);
        this.drawMarbleColumn(ctx, cx + 165, cy, 130);
      }
    });
    ctx.restore();
  },
  drawCorridorFloor: function(ctx, w, h, floorNum) {
    const floorY = h * 0.74;
    const meta = this.floorsMeta[floorNum];
    this.drawDesignerWalls(ctx, w, 0, floorY);

    // Полированный паркетный пол и длинная красная ковровая дорожка вдоль всех дверей
    ctx.fillStyle = '#92400E';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(24, floorY + 14, w - 48, 34);
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
    ctx.strokeRect(24, floorY + 14, w - 48, 34);

    // Табличка с названием этажа и величественные люстры
    ctx.fillStyle = '#064E3B';
    ctx.beginPath(); ctx.roundRect(w * 0.5 - 210, 14, 420, 28, 7); ctx.fill();
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(meta.title, w * 0.5, 32);

    [w * 0.22, w * 0.5, w * 0.78].forEach(lx => this.drawGrandChandelier(ctx, lx, 44));

    // Слева — лестница, справа — лифт
    ctx.fillStyle = '#064E3B'; ctx.fillRect(16, floorY - 128, 66, 18);
    ctx.fillStyle = '#FACC15'; ctx.font = 'bold 8px sans-serif';
    ctx.fillText('ЛЕСТНИЦА [E]', 49, floorY - 116);
    ctx.fillStyle = '#334155'; ctx.fillRect(20, floorY - 108, 58, 108);

    ctx.fillStyle = '#334155'; ctx.fillRect(w - 78, floorY - 108, 58, 108);
    ctx.fillStyle = '#064E3B'; ctx.fillRect(w - 82, floorY - 128, 66, 18);
    ctx.fillStyle = '#4ADE80'; ctx.fillText('ЛИФТ [E]', w - 49, floorY - 116);

    // Двери кабинетов на строго одинаковом расстоянии друг от друга с табличками и цветами в горшках
    const usableW = w - 210;
    const count = meta.rooms.length;
    meta.rooms.forEach((rm, idx) => {
      const dx = 105 + (usableW / count) * (idx + 0.5) - 32;
      VL_PLAZA_INTERIORS.drawWhiteModernDoor(ctx, dx, floorY - 106, 64, 106, rm.name, floorNum === 4);
      if (idx % 2 === 0 && dx - 18 > 90) {
        VL_BANK_STREET.drawPlantPhoto3(ctx, dx - 14, floorY, 0.75);
      }
    });

    // Серьёзная охрана ФСО вдоль коридора
    this.drawFsoGuardNpc(ctx, w * 0.28, floorY + 8, 1);
    this.drawFsoGuardNpc(ctx, w * 0.72, floorY + 8, -1);
  },
  drawCabinetInterior: function(ctx, w, h, roomId) {
    const floorY = h * 0.74;
    this.drawDesignerWalls(ctx, w, 0, floorY);
    ctx.fillStyle = '#78350F'; ctx.fillRect(0, floorY, w, h - floorY);
    this.drawGrandChandelier(ctx, w * 0.5, 16);

    // Дверь выхода в коридор слева
    VL_PLAZA_INTERIORS.drawWhiteModernDoor(ctx, 26, floorY - 110, 74, 110, 'В КОРИДОР [E]', false);

    if (roomId === 'gov_wardrobe_stock') {
      // 1-й этаж: Раздевалка (шкафчики + красная метка) и Склад снаряжения
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = '#334155'; ctx.fillRect(140 + i * 52, floorY - 135, 46, 135);
        ctx.strokeStyle = '#94A3B8'; ctx.strokeRect(144 + i * 52, floorY - 128, 38, 120);
      }
      // Красная метка раздевалки на полу
      const mx = 245, my = floorY + 28;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.beginPath(); ctx.ellipse(mx, my, 36, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('РАЗДЕВАЛКА / СМЕНА [E]', mx, my - 16);

      // Стойка склада снаряжения справа
      const sx = w - 240;
      ctx.fillStyle = '#1E293B'; ctx.fillRect(sx, floorY - 125, 175, 125);
      ctx.fillStyle = '#064E3B'; ctx.fillRect(sx, floorY - 145, 175, 20);
      ctx.fillStyle = '#FACC15'; ctx.font = 'bold 10px sans-serif';
      ctx.fillText('СКЛАД ФРАКЦИИ [E]', sx + 87, floorY - 131);
      return;
    }

    if (roomId === 'gov_governor_office') {
      // Кабинет Губернатора Приморского края: панорамное окно, флаги РФ и ПК, герб, стол с Рабочим ПК и зона переговоров
      VL_PLAZA_INTERIORS.drawVladivostokWindow(ctx, w * 0.28, 42, w * 0.44, floorY - 62);
      if (window.VL_GOV_STREET) {
        VL_GOV_STREET.drawFlagPole(ctx, w * 0.25, floorY, 130, 'rf');
        VL_GOV_STREET.drawFlagPole(ctx, w * 0.75, floorY, 130, 'prim');
        VL_GOV_STREET.drawPrimoryeEmblem(ctx, w * 0.5, 76);
      }
      // Большой деревянный стол Губернатора с Рабочим Компьютером
      const dx = w * 0.44;
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.roundRect(dx + 48, floorY - 94, 46, 56, 8); ctx.fill();
      ctx.fillStyle = '#451A03'; ctx.beginPath(); ctx.roundRect(dx, floorY - 50, 145, 50, 6); ctx.fill();
      ctx.fillStyle = '#FACC15'; ctx.fillRect(dx + 8, floorY - 46, 129, 3);
      ctx.fillStyle = '#0F172A'; ctx.fillRect(dx + 34, floorY - 82, 44, 28);
      ctx.fillStyle = '#38BDF8'; ctx.fillRect(dx + 37, floorY - 79, 38, 22);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('КРЕСЛО ГУБЕРНАТОРА • ПК [E]', dx + 72, floorY - 22);
      return;
    }
    // Детализированное оформление остальных кабинетов 2–4 этажей (столы переговоров, мониторы, трибуны, буфет)
    const isHall = ['gov_grand_hall', 'gov_situation_room', 'gov_press_center'].includes(roomId);
    if (isHall) {
      if (window.VL_GOV_STREET) {
        VL_GOV_STREET.drawFlagPole(ctx, 145, floorY, 125, 'rf');
        VL_GOV_STREET.drawFlagPole(ctx, w - 115, floorY, 125, 'prim');
      }
      ctx.fillStyle = '#451A03';
      ctx.beginPath(); ctx.roundRect(w * 0.24, floorY - 46, w * 0.52, 46, 6); ctx.fill();
      ctx.fillStyle = '#064E3B'; ctx.fillRect(w * 0.36, 56, w * 0.28, 68);
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2; ctx.strokeRect(w * 0.36, 56, w * 0.28, 68);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(roomId === 'gov_press_center' ? 'ПРЕСС-ЦЕНТР ПРАВИТЕЛЬСТВА ПК' : 'ЗАЛ ЗАСЕДАНИЙ ПРАВИТЕЛЬСТВА', w * 0.5, 94);
    } else if (roomId === 'gov_canteen') {
      ctx.fillStyle = '#78350F'; ctx.fillRect(w * 0.35, floorY - 52, 210, 52);
      ctx.fillStyle = '#15803D'; ctx.fillRect(w * 0.35, floorY - 70, 210, 18);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('БУФЕТ ПРАВИТЕЛЬСТВА • МЕНЮ [E]', w * 0.35 + 105, floorY - 58);
    } else {
      // Кабинеты министерств, отдела кадров, IT, медпункта, приёмной
      VL_PLAZA_INTERIORS.drawVladivostokWindow(ctx, w * 0.34, 48, w * 0.32, floorY - 68);
      const dx = w * 0.45;
      ctx.fillStyle = '#451A03'; ctx.fillRect(dx, floorY - 46, 130, 46);
      ctx.fillStyle = '#0F172A'; ctx.fillRect(dx + 32, floorY - 76, 38, 24);
      ctx.fillStyle = '#38BDF8'; ctx.fillRect(dx + 35, floorY - 73, 32, 18);
      VL_BANK_STREET.drawSofa(ctx, 145, floorY, 86, '#064E3B');
      VL_BANK_STREET.drawPlantPhoto4(ctx, w - 95, floorY, 0.9);
    }
  },
  drawRoofScene: function(ctx, w, h) {
    const tod = VL_WORLD.getTimeOfDay();
    const roofY = h * 0.72;
    const skyG = ctx.createLinearGradient(0, 0, 0, roofY);
    skyG.addColorStop(0, tod === 'night' ? '#020617' : '#0284C7');
    skyG.addColorStop(1, tod === 'night' ? '#0F172A' : '#BAE6FD');
    ctx.fillStyle = skyG; ctx.fillRect(0, 0, w, h);

    if (window.VL_GOV_STREET) {
      VL_GOV_STREET.drawModernVladivostokBg(ctx, w, roofY, tod);
    }

    // Покрытие крыши «Белого дома» и защитный парапет
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, roofY, w, h - roofY);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, roofY - 16, w, 16);

    // Маленькая надстройка-павильон с металлической дверью выхода на лестницу слева
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(36, roofY - 118, 128, 118);
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2; ctx.strokeRect(36, roofY - 118, 128, 118);
    ctx.fillStyle = '#334155'; ctx.fillRect(66, roofY - 94, 58, 94);
    ctx.fillStyle = '#064E3B'; ctx.fillRect(54, roofY - 112, 82, 15);
    ctx.fillStyle = '#FACC15'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('НА ЛЕСТНИЦУ [E]', 95, roofY - 101);

    // Вертолётная площадка (Helipad) и СВЕРХДЕТАЛИЗИРОВАННЫЙ ПРАВИТЕЛЬСТВЕННЫЙ ВЕРТОЛЁТ
    const hx = w * 0.62;
    const hy = roofY + 36;
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(hx, hy, 145, 24, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FACC15'; ctx.font = '900 18px sans-serif';
    ctx.fillText('H', hx, hy + 6);

    // Фюзеляж вертолёта Ми-8АМТ Правительства Приморского края
    ctx.save();
    ctx.translate(hx, roofY - 18);
    ctx.fillStyle = 'rgba(2,6,23,0.45)';
    ctx.beginPath(); ctx.ellipse(0, 32, 115, 10, 0, 0, Math.PI * 2); ctx.fill();

    // Хвостовая балка и рулевой винт
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath(); ctx.moveTo(-35, -16); ctx.lineTo(-132, -22); ctx.lineTo(-132, -8); ctx.lineTo(-35, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#DC2626'; ctx.fillRect(-132, -16, 95, 4);
    ctx.fillStyle = '#1D4ED8'; ctx.fillRect(-132, -20, 95, 4);
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-134, -36); ctx.lineTo(-134, 4); ctx.stroke();

    // Основной корпус, турбины и тонированная кабина пилотов
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath(); ctx.roundRect(-48, -28, 128, 46, [18, 28, 12, 12]); ctx.fill();
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#1D4ED8'; ctx.fillRect(-44, 2, 120, 6);
    ctx.fillStyle = '#DC2626'; ctx.fillRect(-44, 8, 120, 5);
    // Кабина пилотов и иллюминаторы салона
    ctx.fillStyle = '#0F172A';
    ctx.beginPath(); ctx.moveTo(46, -24); ctx.lineTo(76, -8); ctx.lineTo(76, 6); ctx.lineTo(46, 6); ctx.closePath(); ctx.fill();
    [-26, -8, 10, 28].forEach(wx => { ctx.fillRect(wx, -16, 12, 12); });
    // Стойки шасси и несущий винт
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-24, 18); ctx.lineTo(-28, 30); ctx.moveTo(44, 18); ctx.lineTo(48, 30); ctx.stroke();
    ctx.fillStyle = '#090D16';
    ctx.beginPath(); ctx.arc(-28, 30, 6, 0, Math.PI * 2); ctx.arc(48, 30, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#334155'; ctx.fillRect(6, -38, 12, 10);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(-115, -41, 254, 4);
    ctx.restore();
  }
};
(function() {
  if (VL_STATE.locationNames) {
    Object.assign(VL_STATE.locationNames, {
      government_floor_1: 'Правительство ПК • 1 этаж (Холл)',
      government_floor_2: 'Правительство ПК • 2 этаж',
      government_floor_3: 'Правительство ПК • 3 этаж (Министерства)',
      government_floor_4: 'Правительство ПК • 4 этаж (Руководство)',
      government_roof: 'Правительство ПК • Крыша (Вертолётная площадка)'
    });
  }

  if (window.VL_WORLD) {
    const origIndoors = VL_WORLD.isIndoors.bind(VL_WORLD);
    VL_WORLD.isIndoors = function() {
      const loc = VL_STATE.location || '';
      if (loc.startsWith('government_floor_')) return true;
      return origIndoors();
    };
  }

  // Вертикальный подъём вверх по парадному холлу 1-го этажа (W / S)
  setInterval(function() {
    if (VL_STATE.location !== 'government_floor_1' || VL_GOV_INTERIORS.activeRoom) return;
    const p = VL_STATE.player;
    const locked = p.isUnconscious || VL_STATE.ui.activeModal || (window.VL_DOCS && VL_DOCS.isOpen);
    if (locked) return;

    const spd = p.isCrouching ? 1.5 : (p.isRunning && VL_STATE.stats.energy > 2 ? 4.4 : 2.5);
    if (VL_UI.keys['KeyW'] || VL_UI.keys['ArrowUp']) {
      VL_GOV_INTERIORS.hallPlayerY = Math.max(225, VL_GOV_INTERIORS.hallPlayerY - spd);
      p.walkFrame += p.isRunning ? 0.24 : 0.15;
    }
    if (VL_UI.keys['KeyS'] || VL_UI.keys['ArrowDown']) {
      VL_GOV_INTERIORS.hallPlayerY = Math.min(VL_GOV_INTERIORS.HALL_HEIGHT - 30, VL_GOV_INTERIORS.hallPlayerY + spd);
      p.walkFrame += p.isRunning ? 0.24 : 0.15;
    }
    if (window.VL_MOVEMENT_25D) VL_MOVEMENT_25D.depthOffset = 0;
  }, 16);
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const loc = VL_STATE.location || '';
    const w = window.innerWidth, h = window.innerHeight;

    if (loc.startsWith('government_floor_')) {
      const fl = Number(loc.replace('government_floor_', ''));
      if (VL_GOV_INTERIORS.activeRoom) {
        VL_GOV_INTERIORS.drawCabinetInterior(ctx, w, h, VL_GOV_INTERIORS.activeRoom);
        origDrawPerson(ctx, x, h * 0.74 + 16, scale);
        return;
      }
      if (fl === 1) {
        VL_GOV_INTERIORS.drawFloor1Hall(ctx, w, h);
        origDrawPerson(ctx, x, VL_GOV_INTERIORS.hallPlayerY - VL_GOV_INTERIORS.hallCameraY, scale);
        VL_GOV_INTERIORS.drawFloor1Foreground(ctx, w);
        return;
      }
      VL_GOV_INTERIORS.drawCorridorFloor(ctx, w, h, fl);
      origDrawPerson(ctx, x, h * 0.74 + 16, scale);
      return;
    }

    if (loc === 'government_roof') {
      VL_GOV_INTERIORS.drawRoofScene(ctx, w, h);
      origDrawPerson(ctx, x, h * 0.72 + 16, scale);
      return;
    }

    origDrawPerson(ctx, x, y, scale);
  };

  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    const loc = VL_STATE.location || '';
    const px = VL_STATE.player.x;
    const h = window.innerHeight;

    if (loc === 'government_street') {
      const cx = w * 0.46;
      if (Math.abs(px - cx) < 70 && VL_GOV_STREET.worldPlayerY < 375) {
        return {
          label: 'Войти в Правительство Приморского края [E / Enter]',
          action: () => {
            VL_STATE.location = 'government_floor_1';
            VL_GOV_INTERIORS.activeRoom = null;
            VL_GOV_INTERIORS.hallPlayerY = 1090;
            VL_STATE.player.x = w * 0.5;
          }
        };
      }
    }

    if (loc.startsWith('government_floor_')) {
      const fl = Number(loc.replace('government_floor_', ''));
      if (VL_GOV_INTERIORS.activeRoom) {
        if (Math.abs(px - 63) < 55) {
          return { label: 'Выйти в коридор / холл [E / Enter]', action: () => { VL_GOV_INTERIORS.activeRoom = null; VL_STATE.isSitting = false; } };
        }
        if (VL_GOV_INTERIORS.activeRoom === 'gov_governor_office' && Math.abs(px - (w * 0.44 + 72)) < 75) {
          return {
            label: VL_STATE.isSitting ? 'Встать из-за стола Губернатора [E / Enter]' : 'Сесть за стол Губернатора (Рабочий ПК в [Q]) [E / Enter]',
            action: () => {
              VL_STATE.isSitting = !VL_STATE.isSitting;
              VL_STATE.sittingChairType = VL_STATE.isSitting ? 'gov_pc' : null;
              if (VL_STATE.isSitting) VL_STATE.player.x = w * 0.44 + 72;
            }
          };
        }
        return null;
      }

      if (fl === 1) {
        if (VL_GOV_INTERIORS.hallPlayerY > 1070 && Math.abs(px - w * 0.5) < 75) {
          return { label: 'Выйти на Центральную площадь [E / Enter]', action: () => { VL_STATE.location = 'government_street'; VL_GOV_STREET.worldPlayerY = 365; } };
        }
        if (VL_GOV_INTERIORS.hallPlayerY < 265) {
          if (Math.abs(px - 86) < 60) return { label: 'Войти в Раздевалку и Склад сотрудников [E / Enter]', action: () => { VL_GOV_INTERIORS.activeRoom = 'gov_wardrobe_stock'; VL_STATE.player.x = 75; } };
          if (Math.abs(px - (w * 0.5 - 192)) < 65) return { label: 'Лестница (1–4 этажи и Крыша) [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'gov_stairs'; VL_UI.renderModals(); } };
          if (Math.abs(px - (w * 0.5 + 196)) < 65) return { label: 'Лифт Правительства (1–4 этажи) [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'gov_lift'; VL_UI.renderModals(); } };
        }
      } else {
        if (Math.abs(px - 49) < 50) return { label: 'Лестница (1–4 этажи и Крыша) [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'gov_stairs'; VL_UI.renderModals(); } };
        if (Math.abs(px - (w - 49)) < 50) return { label: 'Лифт Правительства (1–4 этажи) [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'gov_lift'; VL_UI.renderModals(); } };
        const rooms = VL_GOV_INTERIORS.floorsMeta[fl].rooms;
        const usableW = w - 210;
        for (let i = 0; i < rooms.length; i++) {
          const rx = 105 + (usableW / rooms.length) * (i + 0.5);
          if (Math.abs(px - rx) < 38) {
            return { label: `Войти: ${rooms[i].name} [E / Enter]`, action: () => { VL_GOV_INTERIORS.activeRoom = rooms[i].id; VL_STATE.player.x = 75; } };
          }
        }
      }
    }

    if (loc === 'government_roof' && Math.abs(px - 95) < 60) {
      return { label: 'Спуститься по лестнице в здание [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'gov_stairs'; VL_UI.renderModals(); } };
    }

    return origInteract(w);
  };
})();
