window.VL_AUTOSCHOOL_SCENE = {
  routeMeta: {
    id: 'autoschool_street',
    name: 'Автошкола «ШЕЛЛ» (ул. Снеговая)',
    price: 240,
    spawnX: 340,
    walkMins: 28,
    walkEnergy: 18,
    walkSatiety: 11,
    carParkingX: 680,
    roadLaneY: 66
  },

  drawShell3DLogo: function(ctx, cx, y, text, scale) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, y);
    ctx.scale(s, s);
    ctx.font = '900 italic 17px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    // Глубокая тень объёмных крышных букв
    ctx.fillStyle = '#0F172A';
    ctx.fillText(text, 2.5, 2.5);
    // Белая объёмная подложка-окантовка как на Фото 1
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineJoin = 'round';
    ctx.strokeText(text, 0, 0);
    // Градиентная красная лицевая грань букв
    const grad = ctx.createLinearGradient(0, -14, 0, 4);
    grad.addColorStop(0, '#FF4D4D');
    grad.addColorStop(0.5, '#DC2626');
    grad.addColorStop(1, '#991B1B');
    ctx.fillStyle = grad;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  },
  drawShellTrainingCar: function(ctx, x, y, scale, dir) {
    const s = scale || 1;
    const d = dir || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * d, s);

    // Контактная тень под днищем
    ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
    ctx.beginPath(); ctx.ellipse(0, 26, 66, 7, 0, 0, Math.PI * 2); ctx.fill();

    // Силуэт современного белого седана (KIA Rio / Solaris) с рельефом кузова
    const bodyG = ctx.createLinearGradient(0, -16, 0, 22);
    bodyG.addColorStop(0, '#FFFFFF');
    bodyG.addColorStop(0.65, '#F1F5F9');
    bodyG.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.moveTo(-62, 18);
    ctx.lineTo(-64, 4);
    ctx.bezierCurveTo(-60, -2, -46, -4, -34, -5);
    ctx.lineTo(-14, -20);
    ctx.lineTo(24, -20);
    ctx.lineTo(46, -5);
    ctx.bezierCurveTo(58, -4, 64, 1, 64, 10);
    ctx.lineTo(62, 19);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.2; ctx.stroke();

    // Тонированное остекление салона и стойки
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(-29, -5); ctx.lineTo(-12, -17); ctx.lineTo(22, -17); ctx.lineTo(40, -5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
    ctx.beginPath(); ctx.moveTo(-24, -6); ctx.lineTo(-11, -15); ctx.lineTo(4, -15); ctx.lineTo(4, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1E293B'; ctx.fillRect(3, -18, 3, 13);

    // Фирменная красно-синяя диагональная ливрея «ШЕЛЛ» по борту (как на Фото 2)
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-28, 15); ctx.lineTo(36, -3); ctx.lineTo(44, 6); ctx.lineTo(-14, 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.moveTo(-12, 16); ctx.lineTo(44, 7); ctx.lineTo(48, 13); ctx.lineTo(4, 17);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 italic 7px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ШЕЛЛ', 10, 6);

    // Передняя линзованная фара с ДХО и задний фонарь
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath(); ctx.ellipse(57, 2, 6, 3.2, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath(); ctx.ellipse(-59, 2, 4.5, 3, 0.2, 0, Math.PI * 2); ctx.fill();

    // Двойное зеркало инструктора и учебный треугольный знак «У» на крыше
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(19, -7, 6, 4); ctx.fillRect(19, -11, 5, 3);
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -29); ctx.lineTo(7, -20); ctx.lineTo(-7, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0F172A'; ctx.font = 'bold 6px sans-serif'; ctx.fillText('У', 0, -21.5);

    // Колёса с многоспицевыми литыми дисками (как на Фото 2)
    [-38, 38].forEach(wx => {
      ctx.fillStyle = '#090D16'; ctx.beginPath(); ctx.arc(wx, 18, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E2E8F0'; ctx.beginPath(); ctx.arc(wx, 18, 6.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 1;
      for (let a = 0; a < Math.PI; a += Math.PI / 4) {
        ctx.beginPath();
        ctx.moveTo(wx + Math.cos(a) * 6, 18 + Math.sin(a) * 6);
        ctx.lineTo(wx - Math.cos(a) * 6, 18 - Math.sin(a) * 6);
        ctx.stroke();
      }
    });
    ctx.restore();
  },
  drawRoadSign: function(ctx, x, y, type, radius) {
    const r = radius || 13;
    ctx.save();
    ctx.translate(x, y);
    if (type === 'yield') {
      // Знак «Уступи дорогу»
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-r, -r * 0.8); ctx.lineTo(r, -r * 0.8); ctx.lineTo(0, r); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (type === 'main') {
      // Знак «Главная дорога»
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-r * 0.78, -r * 0.78, r * 1.56, r * 1.56);
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.2; ctx.strokeRect(-r * 0.78, -r * 0.78, r * 1.56, r * 1.56);
      ctx.fillStyle = '#FACC15'; ctx.fillRect(-r * 0.52, -r * 0.52, r * 1.04, r * 1.04);
    } else if (type === 'ped') {
      // Знак «Пешеходный переход»
      ctx.fillStyle = '#0284C7'; ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.8; ctx.strokeRect(-r + 1.5, -r + 1.5, r * 2 - 3, r * 2 - 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(-r * 0.75, r * 0.75); ctx.lineTo(0, -r * 0.65); ctx.lineTo(r * 0.75, r * 0.75); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(0, -2, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-1.5, 1, 3, 6);
    } else if (type === 'speed40') {
      // Знак «Ограничение скорости 40»
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0F172A'; ctx.font = `900 ${Math.round(r * 0.95)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('40', 0, 1);
    } else if (type === 'stop') {
      // Знак «Движение без остановки запрещено (STOP)»
      ctx.fillStyle = '#DC2626'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.font = `900 ${Math.round(r * 0.6)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('STOP', 0, 1);
    }
    ctx.restore();
  },
  drawPddWallPoster: function(ctx, x, y, w, h, variant) {
    ctx.save();
    ctx.fillStyle = '#0F172A'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#15803D'; ctx.fillRect(x, y, w, 14);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(variant === 0 ? 'ЗНАКИ ПРИОРИТЕТА' : (variant === 1 ? 'СХЕМА ПРОЕЗДА' : 'ПРАВИЛА ПДД РФ'), x + w * 0.5, y + 10);

    if (variant === 0) {
      this.drawRoadSign(ctx, x + w * 0.28, y + 34, 'main', 11);
      this.drawRoadSign(ctx, x + w * 0.72, y + 34, 'yield', 11);
      this.drawRoadSign(ctx, x + w * 0.28, y + 66, 'stop', 11);
      this.drawRoadSign(ctx, x + w * 0.72, y + 66, 'speed40', 11);
    } else if (variant === 1) {
      // Отрисованный перекрёсток со светофором, разметкой и машинками на плакате
      ctx.fillStyle = '#334155';
      ctx.fillRect(x + 8, y + 40, w - 16, 22);
      ctx.fillRect(x + w * 0.5 - 11, y + 20, 22, h - 26);
      ctx.strokeStyle = '#FACC15'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x + 10, y + 51); ctx.lineTo(x + w - 10, y + 51); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#DC2626'; ctx.fillRect(x + 16, y + 43, 12, 6);
      ctx.fillStyle = '#2563EB'; ctx.fillRect(x + w * 0.5 + 2, y + 26, 6, 12);
    } else {
      this.drawRoadSign(ctx, x + w * 0.5, y + 34, 'ped', 12);
      // Разметка «Зебра» снизу на плакате
      ctx.fillStyle = '#334155'; ctx.fillRect(x + 10, y + 56, w - 20, 24);
      ctx.fillStyle = '#FFFFFF';
      for (let zx = x + 14; zx < x + w - 18; zx += 8) ctx.fillRect(zx, y + 59, 4, 18);
    }
    ctx.restore();
  },

  drawWoodenDoorWithPlaque: function(ctx, x, y, w, h, titleText, subText) {
    ctx.save();
    // Наличник и массивное деревянное полотно с текстурой дуба
    ctx.fillStyle = '#451A03'; ctx.fillRect(x - 5, y - 5, w + 10, h + 5);
    const woodG = ctx.createLinearGradient(x, y, x + w, y);
    woodG.addColorStop(0, '#78350F'); woodG.addColorStop(0.5, '#92400E'); woodG.addColorStop(1, '#78350F');
    ctx.fillStyle = woodG; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#451A03'; ctx.lineWidth = 2;
    ctx.strokeRect(x + 8, y + 10, w - 16, h * 0.4);
    ctx.strokeRect(x + 8, y + h * 0.54, w - 16, h * 0.38);
    // Латунная ручка
    ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(x + w - 11, y + h * 0.52, 3.8, 0, Math.PI * 2); ctx.fill();

    // Полноценная табличка справа от двери (строго по ТЗ)
    const px = x + w + 8;
    const py = y + 22;
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.roundRect(px, py, 64, 34, 5); ctx.fill();
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.5; ctx.strokeRect(px, py, 64, 34);
    ctx.fillStyle = '#FACC15'; ctx.font = '900 7.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(titleText, px + 32, py + 14);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 6.5px sans-serif';
    ctx.fillText(subText, px + 32, py + 26);
    ctx.restore();
  },
  drawStreet: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);

    const groundY = h * 0.64;
    const roadY = h - 78;
    const winCol = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#1E293B';

    // === 1. ЗДАНИЕ АВТОШКОЛЫ «ШЕЛЛ» СЛЕВА/ПО ЦЕНТРУ (1-в-1 по Фото 1) ===
    const bx = 26;
    const bw = Math.min(480, w * 0.52);
    const wallH = 148;
    const roofH = 62;
    const wallTop = groundY - wallH;
    const roofTop = wallTop - roofH;

    // Тёмно-зелёная мансардная крыша с рельефом фальцевой кровли
    const roofG = ctx.createLinearGradient(0, roofTop, 0, wallTop);
    roofG.addColorStop(0, '#14532D'); roofG.addColorStop(0.5, '#15803D'); roofG.addColorStop(1, '#166534');
    ctx.fillStyle = roofG;
    ctx.beginPath();
    ctx.moveTo(bx + 24, roofTop);
    ctx.lineTo(bx + bw - 24, roofTop);
    ctx.lineTo(bx + bw + 6, wallTop);
    ctx.lineTo(bx - 6, wallTop);
    ctx.closePath();
    ctx.fill();

    // Снег на крыше зимой / листва осенью
    if (season === 'winter') {
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath(); ctx.roundRect(bx + 26, roofTop - 3, bw - 52, 14, 5); ctx.fill();
    }

    // Мансардные окна 3-го этажа и белые номера телефонов в овалах (как на Фото 1)
    for (let mw = 0; mw < 7; mw++) {
      const mwx = bx + 28 + mw * ((bw - 76) / 6);
      ctx.fillStyle = winCol; ctx.fillRect(mwx, roofTop + 12, 24, 24);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.strokeRect(mwx, roofTop + 12, 24, 24);
    }
    [bx + 54, bx + 108].forEach((ox, idx) => {
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(ox, wallTop - 10, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#DC2626'; ctx.font = 'bold 6.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(idx === 0 ? '73-999' : '952-000', ox, wallTop - 8);
    });

    // Объёмная крышная вывеска «АВТОШКОЛА ШЕЛЛ» (1-в-1 как на Фото 1)
    this.drawShell3DLogo(ctx, bx + bw * 0.62, wallTop - 6, 'АВТОШКОЛА ШЕЛЛ', 1.0);
    // Мятно-зелёный фасад 1–2 этажей с угловыми рустовыми пилястрами и карнизом
    const wallG = ctx.createLinearGradient(bx, wallTop, bx, groundY);
    wallG.addColorStop(0, '#BBF7D0'); wallG.addColorStop(1, '#86EFAC');
    ctx.fillStyle = wallG;
    ctx.fillRect(bx, wallTop, bw, wallH);
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(bx - 6, wallTop, bw + 12, 6);
    // Рустовые пилястры по краям здания
    for (let py = wallTop + 8; py < groundY; py += 14) {
      ctx.fillStyle = '#F0FDF4';
      ctx.fillRect(bx - 2, py, 12, 10);
      ctx.fillRect(bx + bw - 10, py, 12, 10);
    }

    // Окна 1 и 2 этажей с белыми рамами
    for (let row = 0; row < 2; row++) {
      const wy = wallTop + 22 + row * 64;
      for (let col = 0; col < 5; col++) {
        if (row === 1 && col === 2) continue; // В центре 1 этажа — главный вход
        const wx = bx + 26 + col * ((bw - 88) / 4);
        const ww = col === 1 ? 44 : 30;
        ctx.fillStyle = winCol; ctx.fillRect(wx, wy, ww, 36);
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.strokeRect(wx, wy, ww, 36);
      }
    }

    // Полукруглый зелёный козырёк, наружная лестница слева и современная стеклянная дверь входа
    const doorX = bx + bw * 0.44;
    ctx.fillStyle = '#15803D';
    ctx.beginPath(); ctx.ellipse(doorX + 28, groundY - 72, 38, 12, 0, Math.PI, 0); ctx.fill();
    VL_BANK_STREET.drawGlassDoor(ctx, doorX, groundY - 70, 56, 70, 'ВХОД ШЕЛЛ [E]', '#15803D');

    // === 2. АВТОДРОМ СПРАВА ЗА МЕТАЛЛИЧЕСКИМ ПРУТЯНЫМ ЗАБОРОМ ===
    const adX = bx + bw + 24;
    const adW = Math.max(260, w - adX - 20);
    // Асфальтовая площадка автодрома с разметкой, конусами и светофором
    ctx.fillStyle = '#334155'; ctx.fillRect(adX, groundY - 68, adW, 68);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([12, 10]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(adX + 12, groundY - 34); ctx.lineTo(adX + adW - 12, groundY - 34); ctx.stroke();
    ctx.setLineDash([]);
    // Оранжевые учебные конусы и арка «АВТОДРОМ»
    for (let cx = adX + 24; cx < adX + adW - 30; cx += 48) {
      ctx.fillStyle = '#F97316';
      ctx.beginPath(); ctx.moveTo(cx, groundY - 16); ctx.lineTo(cx + 5, groundY - 30); ctx.lineTo(cx + 10, groundY - 16); ctx.fill();
    }
    this.drawShellTrainingCar(ctx, adX + adW * 0.55, groundY - 40, 0.85, -1);

    // Металлический забор из вертикальных прутьев вдоль автодрома
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2;
    ctx.strokeRect(adX, groundY - 44, adW, 44);
    for (let px = adX; px <= adX + adW; px += 10) {
      ctx.beginPath(); ctx.moveTo(px, groundY - 44); ctx.lineTo(px, groundY); ctx.stroke();
    }

    // Тротуар с живыми пешеходами и проезжая часть внизу с живым трафиком
    VL_SCENE.drawBrickGround(ctx, w, groundY, roadY - groundY, season);
    VL_SCENE.peds.filter(p => !p.indoor).forEach(p => VL_SCENE.drawNpcPed(ctx, p, groundY + 12));
    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
    ctx.fillRect(0, roadY, w, 78);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([24, 18]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 39); ctx.lineTo(w, roadY + 39); ctx.stroke();
    ctx.setLineDash([]);
    VL_SCENE.cars.forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY, tod));
  },
  drawSchoolHall: function(ctx, w, h) {
    const floorY = h * 0.74;
    const paid = !!VL_STATE.autoschoolPaid;

    // Светлые современные стены с декоративными панелями и плиточный пол
    const bg = ctx.createLinearGradient(0, 0, 0, floorY);
    bg.addColorStop(0, '#DCFCE7'); bg.addColorStop(0.5, '#F8FAFC'); bg.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1;
    for (let fx = 0; fx < w; fx += 54) { ctx.beginPath(); ctx.moveTo(fx, floorY); ctx.lineTo(fx, h); ctx.stroke(); }

    // Слева: стеклянная дверь выхода, диванчики, цветы в горшках и деревянная дверь «Класс Категории В»
    VL_BANK_STREET.drawGlassDoor(ctx, 22, floorY - 112, 74, 112, 'ВЫХОД [E]', '#15803D');
    VL_BANK_STREET.drawSofa(ctx, 110, floorY, 72, '#15803D');
    VL_BANK_STREET.drawPlantPhoto3(ctx, 196, floorY, 0.85);

    this.drawWoodenDoorWithPlaque(ctx, 220, floorY - 112, 70, 112, 'КЛАСС', paid ? 'КАТЕГОРИЯ В' : 'ЗАКРЫТО');

    // Настоящие графические плакаты с дорожными знаками на стенах
    this.drawPddWallPoster(ctx, 112, floorY - 178, 72, 86, 0);
    this.drawPddWallPoster(ctx, w - 340, floorY - 178, 72, 86, 1);

    // По центру: объёмная вывеска «ШЕЛЛ» на стене + стойка регистрации с сотрудником
    const rx = w * 0.5 - 85;
    this.drawShell3DLogo(ctx, rx + 85, floorY - 135, 'АВТОШКОЛА ШЕЛЛ', 1.15);
    VL_PLAZA_INTERIORS.drawBusinessWoman(ctx, rx + 85, floorY - 14);
    ctx.fillStyle = '#14532D'; ctx.beginPath(); ctx.roundRect(rx, floorY - 54, 170, 54, 5); ctx.fill();
    ctx.fillStyle = '#4ADE80'; ctx.fillRect(rx, floorY - 56, 170, 4);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('РЕГИСТРАЦИЯ И ВЫДАЧА В/У [E]', rx + 85, floorY - 25);

    // Справа: деревянная дверь с табличкой «ПРАКТИКА», диванчики и кулер воды в самом конце
    this.drawWoodenDoorWithPlaque(ctx, w - 250, floorY - 112, 70, 112, 'ПРАКТИКА', paid ? 'АВТОДРОМ' : 'ЗАКРЫТО');
    VL_BANK_STREET.drawSofa(ctx, w - 112, floorY, 64, '#15803D');
    VL_BANK_STREET.drawCooler(ctx, w - 38, floorY);
  },
  drawTheoryClass: function(ctx, w, h) {
    const floorY = h * 0.74;
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#B45309'; ctx.fillRect(0, floorY, w, h - floorY);

    // Дверь выхода в холл слева
    this.drawWoodenDoorWithPlaque(ctx, 24, floorY - 112, 72, 112, 'ВЫХОД', 'В ХОЛЛ [E]');

    // Настоящие плакаты со знаками ПДД и схемами на стенах
    this.drawPddWallPoster(ctx, 185, floorY - 185, 84, 92, 0);
    this.drawPddWallPoster(ctx, w - 290, floorY - 185, 84, 92, 1);
    this.drawPddWallPoster(ctx, w - 185, floorY - 185, 84, 92, 2);

    // Учебная магнитно-маркерная доска с разметкой перекрёстка по центру
    const bx = w * 0.5 - 115;
    ctx.fillStyle = '#14532D'; ctx.fillRect(bx, floorY - 178, 230, 96);
    ctx.strokeStyle = '#78350F'; ctx.lineWidth = 5; ctx.strokeRect(bx, floorY - 178, 230, 96);
    // Схема дороги на доске
    ctx.fillStyle = '#334155'; ctx.fillRect(bx + 24, floorY - 142, 182, 28);
    ctx.strokeStyle = '#FFFFFF'; ctx.setLineDash([8, 6]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx + 28, floorY - 128); ctx.lineTo(bx + 202, floorY - 128); ctx.stroke();
    ctx.setLineDash([]);
    this.drawRoadSign(ctx, bx + 48, floorY - 156, 'main', 11);
    this.drawRoadSign(ctx, bx + 182, floorY - 156, 'ped', 11);

    // Учебные парты со стульями и преподаватель ПДД
    [200, 340, 480].forEach(px => {
      if (px < w - 240) {
        ctx.fillStyle = '#92400E'; ctx.fillRect(px, floorY - 36, 78, 6);
        ctx.fillStyle = '#334155'; ctx.fillRect(px + 8, floorY - 30, 4, 30); ctx.fillRect(px + 66, floorY - 30, 4, 30);
      }
    });

    const tx = w - 155;
    VL_BANK_STREET.drawBanker(ctx, tx + 38, floorY - 34);
    ctx.fillStyle = '#78350F'; ctx.fillRect(tx, floorY - 46, 86, 46);
    ctx.fillStyle = '#15803D'; ctx.fillRect(tx - 6, floorY - 64, 98, 16);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 8.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ЗАЧЁТ ПДД (20 БИЛЕТОВ) [E]', tx + 43, floorY - 53);
  },

  drawAutodromeField: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);
    const floorY = h * 0.72;

    // Асфальтированная площадка автодрома с разметкой, эстакадой, конусами и светофором
    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
    ctx.fillRect(0, floorY - 42, w, h - floorY + 42);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([22, 16]); ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, floorY + 26); ctx.lineTo(w, floorY + 26); ctx.stroke();
    ctx.setLineDash([]);

    // Дверь возврата в здание автошколы слева
    VL_BANK_STREET.drawGlassDoor(ctx, 24, floorY - 112, 74, 112, 'В АВТОШКОЛУ [E]', '#15803D');

    // Светофор автодрома и дорожные знаки
    ctx.fillStyle = '#0F172A'; ctx.fillRect(220, floorY - 118, 16, 44);
    ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(228, floorY - 108, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(228, floorY - 96, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22C55E'; ctx.beginPath(); ctx.arc(228, floorY - 84, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#64748B'; ctx.fillRect(226, floorY - 74, 4, 46);
    this.drawRoadSign(ctx, 280, floorY - 62, 'stop', 13);

    // Детализированный учебный автомобиль «ШЕЛЛ АВТОШКОЛА» 1-в-1 по Фото 2 и 2-й инструктор
    this.drawShellTrainingCar(ctx, w * 0.62, floorY - 14, 1.35, -1);
    VL_PLAZA_INTERIORS.drawConsultant(ctx, w * 0.44, floorY + 8, '#FACC15');
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.roundRect(w * 0.44 - 72, floorY - 116, 144, 20, 5); ctx.fill();
    ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ИНСТРУКТОР • ПРАКТИКА [E]', w * 0.44, floorY - 103);
  },
  render: function(ctx, w, h) {
    VL_SCENE.updateTraffic(w);
    const loc = VL_STATE.location;
    if (loc === 'autoschool_street') this.drawStreet(ctx, w, h);
    else if (loc === 'autoschool_hall') this.drawSchoolHall(ctx, w, h);
    else if (loc === 'autoschool_class') this.drawTheoryClass(ctx, w, h);
    else if (loc === 'autoschool_practice') this.drawAutodromeField(ctx, w, h);
  }
};

if (window.VL_TAXI && typeof VL_TAXI.registerDestination === 'function') {
  VL_TAXI.registerDestination(VL_AUTOSCHOOL_SCENE.routeMeta);
}
