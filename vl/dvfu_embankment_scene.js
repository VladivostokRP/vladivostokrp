window.VL_DVFU_SCENE = {
  WORLD_WIDTH: 3600,
  cameraX: 0,
  worldPlayerX: 280,

  routeMeta: {
    id: 'dvfu_embankment',
    name: 'Набережная ДВФУ (о. Русский)',
    price: 490,
    spawnX: 280,
    walkMins: 62,
    walkEnergy: 38,
    walkSatiety: 24,
    carParkingX: 240,
    roadLaneY: 60
  },

  foodTrucks: [
    { worldX: 820, title: 'МОРОЖЕНОЕ ПРИМОРЬЯ', sub: 'Пломбир • Рожки • Сорбет', color: '#EC4899', roof: '#F472B6', menuType: 'icecream' },
    { worldX: 1580, title: 'КОФЕ И ПЯН-СЕ', sub: 'Горячий раф • Пян-се • Слойки', color: '#D97706', roof: '#FBBF24', menuType: 'coffee' },
    { worldX: 2380, title: 'БУРГЕРЫ И ШАУРМА', sub: 'Гриль • Хот-доги • Лимонад', color: '#DC2626', roof: '#F87171', menuType: 'fastfood' }
  ],

  benchesWorldX: [540, 1080, 1340, 1860, 2120, 2680, 3040],

  updateCamera: function(w) {
    // Плавное следование камеры за мировыми координатами персонажа по всей длине 3600 px
    const targetCam = Math.max(0, Math.min(this.WORLD_WIDTH - w, this.worldPlayerX - w * 0.48));
    this.cameraX += (targetCam - this.cameraX) * 0.14;
    if (Math.abs(targetCam - this.cameraX) < 0.4) this.cameraX = targetCam;
    VL_STATE.player.x = this.worldPlayerX - this.cameraX;
  },
  drawRussianBridgeParallax: function(ctx, w, waterY, tod) {
    // Плавный параллакс-сдвиг Русского моста через пролив Босфор Восточный
    const shift = this.cameraX * 0.18;
    const deckY = waterY - 46;
    const p1X = 360 - shift;
    const p2X = 980 - shift;
    const pylonTopY = deckY - 118;

    // Стальной пролёт моста
    ctx.fillStyle = tod === 'night' ? '#1E293B' : '#334155';
    ctx.fillRect(0, deckY, w, 7);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, deckY - 2, w, 2);

    // Два высоких А-образных пилона Русского моста с веерами вант
    [p1X, p2X].forEach(px => {
      if (px < -260 || px > w + 260) return;
      ctx.fillStyle = '#334155';
      ctx.fillRect(px - 20, waterY - 6, 40, 10);

      ctx.strokeStyle = tod === 'night' ? '#E2E8F0' : '#FFFFFF';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(px - 18, waterY - 4);
      ctx.lineTo(px, pylonTopY);
      ctx.lineTo(px + 18, waterY - 4);
      ctx.stroke();

      // Поперечные перемычки пилона
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px - 11, deckY - 34); ctx.lineTo(px + 11, deckY - 34);
      ctx.moveTo(px - 6, deckY - 76); ctx.lineTo(px + 6, deckY - 76);
      ctx.stroke();

      // Цветные ванты (бело-сине-красный триколор Русского моста!)
      for (let v = 1; v <= 10; v++) {
        const ay = pylonTopY + v * 6.8;
        const span = v * 24;
        ctx.strokeStyle = v <= 3 ? 'rgba(255,255,255,0.75)' : (v <= 7 ? 'rgba(56,189,248,0.75)' : 'rgba(248,113,113,0.75)');
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px, ay); ctx.lineTo(px - span, deckY);
        ctx.moveTo(px, ay); ctx.lineTo(px + span, deckY);
        ctx.stroke();
      }

      ctx.fillStyle = '#EF4444';
      ctx.beginPath(); ctx.arc(px, pylonTopY - 3, 2.5, 0, Math.PI * 2); ctx.fill();
    });
  },
  drawFoodWagon: function(ctx, sx, groundY, ft, tod) {
    // Детализированный вагончик (фудтрак) с маркизой, витриной, меню и продавцом
    const w = 148;
    const h = 88;
    const x = sx - w * 0.5;
    const y = groundY - h;

    // Тень и колёса фудтрака
    ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
    ctx.beginPath(); ctx.ellipse(sx, groundY + 2, 78, 7, 0, 0, Math.PI * 2); ctx.fill();

    // Кузов вагончика с вертикальной обшивкой
    ctx.fillStyle = ft.color;
    ctx.beginPath(); ctx.roundRect(x, y, w, h - 8, [10, 10, 4, 4]); ctx.fill();
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.5; ctx.stroke();

    // Объёмная крышная вывеска
    ctx.fillStyle = '#0F172A';
    ctx.beginPath(); ctx.roundRect(x + 8, y - 20, w - 16, 20, 5); ctx.fill();
    ctx.strokeStyle = ft.roof; ctx.lineWidth = 1.5; ctx.strokeRect(x + 8, y - 20, w - 16, 20);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 8.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(ft.title, sx, y - 7);

    // Открытое окно выдачи заказов с подсветкой внутри
    ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#E0F2FE';
    ctx.fillRect(x + 18, y + 18, w - 36, 36);
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2; ctx.strokeRect(x + 18, y + 18, w - 36, 36);

    // Полосатый козырёк-маркиза над окном
    for (let m = 0; m < 8; m++) {
      ctx.fillStyle = m % 2 === 0 ? ft.roof : '#FFFFFF';
      ctx.fillRect(x + 14 + m * 15, y + 12, 15, 9);
    }

    // Прилавок выдачи, стаканчики/рожки и табличка [E]
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x + 12, y + 54, w - 24, 5);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(sx - 44, y + 63, 88, 13);
    ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 7.5px sans-serif';
    ctx.fillText('КУПИТЬ ЕДУ [E]', sx, y + 72);

    // Колёса вагончика
    [x + 28, x + w - 28].forEach(wx => {
      ctx.fillStyle = '#090D16'; ctx.beginPath(); ctx.arc(wx, groundY - 6, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(wx, groundY - 6, 4, 0, Math.PI * 2); ctx.fill();
    });
  },
  drawEmbankment: function(ctx, w, h) {
    this.updateCamera(w);
    const cam = this.cameraX;
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();

    // 1. Небо с плавным градиентом
    const skyG = ctx.createLinearGradient(0, 0, 0, h * 0.56);
    if (tod === 'day') {
      skyG.addColorStop(0, '#0369A1'); skyG.addColorStop(0.6, '#38BDF8'); skyG.addColorStop(1, '#BAE6FD');
    } else if (tod === 'dawn') {
      skyG.addColorStop(0, '#1E3A8A'); skyG.addColorStop(0.5, '#F472B6'); skyG.addColorStop(1, '#FDE68A');
    } else if (tod === 'sunset') {
      skyG.addColorStop(0, '#1E1B4B'); skyG.addColorStop(0.45, '#C2410C'); skyG.addColorStop(1, '#FDBA74');
    } else {
      skyG.addColorStop(0, '#020617'); skyG.addColorStop(1, '#0F172A');
    }
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, w, h);

    const seaTopY = h * 0.34;
    const parapetY = h * 0.56;

    // 2. Дальние сопки полуострова Назимова и Русский мост над проливом
    ctx.fillStyle = tod === 'night' ? '#090D16' : (season === 'winter' ? '#CBD5E1' : '#166534');
    ctx.beginPath();
    ctx.moveTo(0, seaTopY + 6);
    ctx.quadraticCurveTo(w * 0.3, seaTopY - 38, w * 0.65, seaTopY - 18);
    ctx.lineTo(w, seaTopY - 32); ctx.lineTo(w, seaTopY + 6); ctx.closePath(); ctx.fill();

    this.drawRussianBridgeParallax(ctx, w, seaTopY + 12, tod);

    // 3. Детализированное море (бухта Аякс) с волнами, бликами, яхтами и катерами
    const seaG = ctx.createLinearGradient(0, seaTopY, 0, parapetY);
    if (tod === 'night') {
      seaG.addColorStop(0, '#020617'); seaG.addColorStop(1, '#0C4A6E');
    } else if (tod === 'sunset') {
      seaG.addColorStop(0, '#9A3412'); seaG.addColorStop(1, '#0369A1');
    } else {
      seaG.addColorStop(0, '#0284C7'); seaG.addColorStop(1, '#0EA5E9');
    }
    ctx.fillStyle = seaG;
    ctx.fillRect(0, seaTopY, w, parapetY - seaTopY);

    // Анимированные морские волны и солнечная/лунная дорожка
    const waveShift = (Date.now() * 0.02 + cam * 0.65) % 90;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.lineWidth = 1.4;
    for (let wy = seaTopY + 12; wy < parapetY - 8; wy += 13) {
      for (let wx = -waveShift; wx < w + 90; wx += 90) {
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 32, wy); ctx.stroke();
      }
    }

    // Яхты и прогулочные катера на воде (привязаны к мировым координатам)
    [620, 1450, 2240, 2980].forEach((boatWx, i) => {
      const bx = boatWx - cam * 0.72;
      if (bx < -80 || bx > w + 80) return;
      const by = seaTopY + 42 + (i % 2) * 26;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(bx - 24, by); ctx.lineTo(bx + 26, by); ctx.lineTo(bx + 18, by + 8); ctx.lineTo(bx - 18, by + 8); ctx.closePath(); ctx.fill();
      if (i % 2 === 0) {
        // Парусная яхта
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 28); ctx.lineTo(bx + 18, by - 4); ctx.closePath(); ctx.fill();
      } else {
        // Катер
        ctx.fillStyle = '#0284C7'; ctx.fillRect(bx - 8, by - 7, 16, 7);
      }
    });

    // 4. Гранитный бортик (парапет) набережной с коваными перилами и фонариками каждые 170 px
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, parapetY - 14, w, 14);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(0, parapetY - 16, w, 3);

    const firstPost = Math.floor(cam / 170) * 170;
    for (let wx = firstPost; wx < cam + w + 170; wx += 170) {
      const sx = wx - cam;
      // Чугунный фонарный столб с двойным плафоном и свечением
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(sx - 2.5, parapetY - 76, 5, 62);
      if (tod === 'night' || tod === 'sunset') {
        const lg = ctx.createRadialGradient(sx, parapetY - 78, 3, sx, parapetY - 78, 46);
        lg.addColorStop(0, 'rgba(254, 240, 138, 0.65)'); lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(sx, parapetY - 78, 46, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#F8FAFC';
      ctx.beginPath(); ctx.arc(sx - 6, parapetY - 78, 5, 0, Math.PI * 2); ctx.arc(sx + 6, parapetY - 78, 5, 0, Math.PI * 2); ctx.fill();
    }

    // 5. Широкий прогулочный променад (брусчатка) и зелёная парковая аллея внизу
    const walkH = h - parapetY;
    VL_SCENE.drawBrickGround(ctx, w, parapetY, walkH, season);

    // Парковые лавочки и урны вдоль променада
    this.benchesWorldX.forEach(bWx => {
      const bx = bWx - cam;
      if (bx < -80 || bx > w + 80) return;
      const by = parapetY + 28;
      ctx.fillStyle = '#78350F'; ctx.fillRect(bx - 28, by - 14, 56, 6);
      ctx.fillRect(bx - 28, by - 24, 56, 5);
      ctx.fillStyle = '#0F172A'; ctx.fillRect(bx - 24, by - 8, 4, 8); ctx.fillRect(bx + 20, by - 8, 4, 8);
      ctx.fillStyle = '#15803D'; ctx.fillRect(bx + 34, by - 16, 10, 16);
    });

    // Арт-объект «ВЛАДИВОСТОК • ДВФУ» на смотровой площадке (worldX = 1980)
    const signSx = 1980 - cam;
    if (signSx > -220 && signSx < w + 220) {
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.roundRect(signSx - 95, parapetY + 6, 190, 26, 6); ctx.fill();
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('НАБЕРЕЖНАЯ ДВФУ', signSx, parapetY + 23);
    }

    // Вагончики с мороженым, кофе и фастфудом (расставлены в глубине прогулочной зоны!)
    this.foodTrucks.forEach(ft => {
      const fx = ft.worldX - cam;
      if (fx < -140 || fx > w + 140) return;
      this.drawFoodWagon(ctx, fx, parapetY + 95, ft, tod);
    });
  }
};
