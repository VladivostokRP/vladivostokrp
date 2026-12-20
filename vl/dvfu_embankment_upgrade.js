(function() {
  if (!window.VL_DVFU_SCENE || !window.VL_DVFU_LOGIC) return;

  VL_DVFU_SCENE.WORLD_WIDTH = 2350;

  // Крупные фудтраки с широким шагом, чтобы вокруг были зоны отдыха и столики
  VL_DVFU_SCENE.foodTrucks = [
    { worldX: 540, title: 'МОРОЖЕНОЕ ПРИМОРЬЯ', sub: 'Пломбир • Рожки • Сорбет', color: '#EC4899', roof: '#F472B6', menuType: 'icecream' },
    { worldX: 1320, title: 'КОФЕ И ПЯН-СЕ', sub: 'Горячий раф • Пян-се • Слойки', color: '#D97706', roof: '#FBBF24', menuType: 'coffee' },
    { worldX: 2060, title: 'БУРГЕРЫ И ШАУРМА', sub: 'Гриль • Хот-доги • Лимонад', color: '#DC2626', roof: '#F87171', menuType: 'fastfood' }
  ];

  VL_DVFU_SCENE.benchesWorldX = [360, 760, 1140, 1520, 1860];

  // Фиксация автобусной остановки строго в начале набережной (worldX = 170)
  if (window.VL_BUS_NETWORK) {
    const origGetStopPos = VL_BUS_NETWORK.getStopPosition.bind(VL_BUS_NETWORK);
    VL_BUS_NETWORK.getStopPosition = function(locId, w, h) {
      if (locId === 'dvfu_embankment') {
        const sx = Math.round(170 - (VL_DVFU_SCENE.cameraX || 0));
        return {
          x: sx,
          groundY: h * 0.56 + 105,
          cfg: { locId: 'dvfu_embankment', title: 'Ост. «Набережная ДВФУ»' }
        };
      }
      return origGetStopPos(locId, w, h);
    };

    const origBusArrival = VL_BUS_NETWORK.updateAndDrawBusArrival.bind(VL_BUS_NETWORK);
    VL_BUS_NETWORK.updateAndDrawBusArrival = function(ctx, w, h) {
      if (VL_STATE.location === 'dvfu_embankment') {
        const cam = VL_DVFU_SCENE.cameraX || 0;
        const pos = this.getStopPosition('dvfu_embankment', w, h);
        const routes = this.getRoutesForStop('dvfu_embankment');
        if (!pos || !routes.length) return;

        const nowMin = (VL_STATE.time && VL_STATE.time.totalGameMinutes) || 0;
        const bus = this.activeBus;
        const roadY = h - 42;

        if (bus.state === 'none') {
          const dueRoute = routes.find(r => (nowMin % r.intervalMin === 0) && nowMin !== bus.lastSpawnMin);
          if (dueRoute) {
            bus.lastSpawnMin = nowMin;
            bus.route = dueRoute;
            bus.worldX = -180;
            bus.state = 'arriving';
            bus.stayTicks = 0;
            VL_UI.showToast(`На остановку прибывает автобус №${dueRoute.num} (${dueRoute.name})!`);
          }
        }
        if (bus.state === 'arriving') {
          bus.worldX += 4.2;
          if (bus.worldX >= 170) { bus.worldX = 170; bus.state = 'boarding'; bus.stayTicks = 420; }
        } else if (bus.state === 'boarding') {
          bus.stayTicks--;
          if (bus.stayTicks <= 0) bus.state = 'leaving';
        } else if (bus.state === 'leaving') {
          bus.worldX += 5.4;
          if (bus.worldX > VL_DVFU_SCENE.WORLD_WIDTH + 220) { bus.state = 'none'; bus.route = null; }
        }

        bus.x = bus.worldX - cam;
        if (bus.state !== 'none' && bus.route && bus.x > -240 && bus.x < w + 240 && window.VL_ARTEM_STATION) {
          VL_ARTEM_STATION.drawBusDetailed(ctx, bus.x, roadY, 0.94, 1, bus.route.num, bus.route.name, bus.state === 'boarding');
        }
        return;
      }
      origBusArrival(ctx, w, h);
    };
  }
  // 1. Огромный многоярусный гранитный фонтан с подсветкой и водными каскадами (worldX = 950)
  VL_DVFU_SCENE.drawGrandFountain = function(ctx, fx, groundY, tod) {
    const t = Date.now() * 0.006;

    // Контактная тень под чашей фонтана
    ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
    ctx.beginPath(); ctx.ellipse(fx, groundY + 4, 158, 14, 0, 0, Math.PI * 2); ctx.fill();

    // Нижняя широкая гранитная чаша (ширина 300 px)
    const basinG = ctx.createLinearGradient(fx - 150, groundY - 34, fx + 150, groundY);
    basinG.addColorStop(0, '#475569');
    basinG.addColorStop(0.5, '#94A3B8');
    basinG.addColorStop(1, '#334155');
    ctx.fillStyle = basinG;
    ctx.beginPath(); ctx.roundRect(fx - 150, groundY - 30, 300, 30, [6, 6, 10, 10]); ctx.fill();
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2; ctx.stroke();

    // Бирюзовая вода в нижней чаше и подсветка
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(fx - 140, groundY - 34, 280, 8);
    if (tod === 'night' || tod === 'sunset') {
      const glow = ctx.createRadialGradient(fx, groundY - 40, 10, fx, groundY - 40, 155);
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
      glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(fx, groundY - 40, 155, 0, Math.PI * 2); ctx.fill();
    }

    // Второй и третий ярусы (постамент и верхняя чаша)
    ctx.fillStyle = '#64748B';
    ctx.fillRect(fx - 26, groundY - 72, 52, 42);
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath(); ctx.roundRect(fx - 84, groundY - 82, 168, 16, 6); ctx.fill();
    ctx.fillStyle = '#0EA5E9';
    ctx.fillRect(fx - 76, groundY - 85, 152, 5);

    ctx.fillStyle = '#475569';
    ctx.fillRect(fx - 14, groundY - 116, 28, 34);
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath(); ctx.roundRect(fx - 42, groundY - 124, 84, 12, 5); ctx.fill();

    // Живые параболические струи воды и брызги на всех 3 ярусах
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 2.4;
    const pulse = Math.sin(t) * 5;

    // Центральный гейзер вверх
    ctx.beginPath();
    ctx.moveTo(fx, groundY - 124);
    ctx.lineTo(fx, groundY - 166 - pulse);
    ctx.stroke();

    // Струи со 2-го яруса в нижнюю чашу
    [-68, -44, 44, 68].forEach((off, idx) => {
      const dir = off < 0 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(fx + off, groundY - 82);
      ctx.quadraticCurveTo(fx + off + dir * 32, groundY - 94 - (idx % 2) * 4, fx + off + dir * 56, groundY - 32);
      ctx.stroke();
    });

    // Струи с верхнего яруса на средний
    [-32, 32].forEach(off => {
      const dir = off < 0 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(fx + off, groundY - 122);
      ctx.quadraticCurveTo(fx + off + dir * 22, groundY - 132, fx + off + dir * 38, groundY - 84);
      ctx.stroke();
    });

    // Белая пена в местах падения воды
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    [-124, -100, 0, 100, 124].forEach((bx, i) => {
      ctx.beginPath();
      ctx.ellipse(fx + bx, groundY - 32, 12 + Math.sin(t + i) * 3, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  },
  // 2. Огромный детализированный деревянный пирс-причал с маяком и катером (worldX = 1660)
  VL_DVFU_SCENE.drawGrandPier = function(ctx, px, parapetY, tod) {
    const pierTop = parapetY - 92;
    const pierBot = parapetY + 6;

    // Массивные деревянные сваи в воде с отражениями
    [-76, -38, 0, 38, 76].forEach(sx => {
      ctx.fillStyle = '#291509';
      ctx.fillRect(px + sx - 4, pierTop + 8, 8, pierBot - pierTop);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(px + sx - 4, pierTop + 8, 8, 16);
    });

    // Широкий трапециевидный деревянный настил пирса в перспективе
    const deckG = ctx.createLinearGradient(0, pierTop, 0, pierBot);
    deckG.addColorStop(0, '#78350F');
    deckG.addColorStop(1, '#B45309');
    ctx.fillStyle = deckG;
    ctx.beginPath();
    ctx.moveTo(px - 62, pierTop);
    ctx.lineTo(px + 62, pierTop);
    ctx.lineTo(px + 86, pierBot);
    ctx.lineTo(px - 86, pierBot);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#451A03'; ctx.lineWidth = 2; ctx.stroke();

    // Поперечные доски настила и гвозди
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.65)';
    ctx.lineWidth = 1.4;
    for (let dy = pierTop + 8; dy < pierBot; dy += 9) {
      const ratio = (dy - pierTop) / (pierBot - pierTop);
      const halfW = 62 + ratio * 24;
      ctx.beginPath(); ctx.moveTo(px - halfW, dy); ctx.lineTo(px + halfW, dy); ctx.stroke();
    }

    // Столбики с провисающими швартовочными канатами по краям пирса
    const posts = [
      { x: -62, y: pierTop }, { x: -74, y: pierTop + 48 }, { x: -85, y: pierBot - 4 },
      { x: 62, y: pierTop }, { x: 74, y: pierTop + 48 }, { x: 85, y: pierBot - 4 }
    ];
    posts.forEach(pt => {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(px + pt.x - 3, pt.y - 22, 6, 22);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(px + pt.x - 3, pt.y - 22, 6, 4);
    });
    ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px - 62, pierTop - 16);
    ctx.quadraticCurveTo(px - 68, pierTop + 14, px - 74, pierTop + 32);
    ctx.quadraticCurveTo(px - 80, pierTop + 62, px - 85, pierBot - 20);
    ctx.moveTo(px + 62, pierTop - 16);
    ctx.quadraticCurveTo(px + 68, pierTop + 14, px + 74, pierTop + 32);
    ctx.quadraticCurveTo(px + 80, pierTop + 62, px + 85, pierBot - 20);
    ctx.stroke();

    // Красно-белый навигационный маяк на краю пирса слева
    const lx = px - 46;
    const ly = pierTop;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(lx - 8, ly - 48, 16, 48);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(lx - 8, ly - 40, 16, 10);
    ctx.fillRect(lx - 8, ly - 20, 16, 10);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(lx - 10, ly - 56, 20, 8);
    ctx.fillStyle = '#FEF08A'; ctx.fillRect(lx - 6, ly - 54, 12, 5);
    if (tod === 'night' || tod === 'sunset') {
      const beam = ctx.createRadialGradient(lx, ly - 52, 2, lx, ly - 52, 55);
      beam.addColorStop(0, 'rgba(254, 240, 138, 0.75)'); beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = beam; ctx.beginPath(); ctx.arc(lx, ly - 52, 55, 0, Math.PI * 2); ctx.fill();
    }

    // Пришвартованный бело-синий прогулочный катер справа от пирса
    const bx = px + 115;
    const by = pierTop + 34 + Math.sin(Date.now() * 0.004) * 2;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(bx - 38, by); ctx.lineTo(bx + 44, by); ctx.lineTo(bx + 32, by + 13); ctx.lineTo(bx - 30, by + 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0284C7'; ctx.fillRect(bx - 32, by + 4, 66, 4);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(bx - 16, by - 11, 30, 11);
    ctx.fillStyle = '#38BDF8'; ctx.fillRect(bx - 12, by - 9, 22, 6);
  },
  // 3. Крупные детализированные фудтраки (масштаб 1.25x со столиками-зонтиками и продавцом)
  VL_DVFU_SCENE.drawLargeFoodTruck = function(ctx, sx, groundY, ft, tod) {
    ctx.save();
    ctx.translate(sx, groundY);
    ctx.scale(1.24, 1.24);
    this.drawFoodWagon(ctx, 0, 0, ft, tod);

    // Продавец в окне фудтрака
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, -56, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ft.roof;
    ctx.beginPath(); ctx.arc(0, -58, 7.2, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-9, -49, 18, 15);
    ctx.restore();

    // Уличный столик с пляжным зонтиком рядом с фудтраком
    const tx = sx + 116;
    ctx.fillStyle = '#475569'; ctx.fillRect(tx - 2, groundY - 62, 4, 62);
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(tx - 22, groundY - 24, 44, 4);
    ctx.fillStyle = ft.color;
    ctx.beginPath(); ctx.moveTo(tx - 34, groundY - 56); ctx.lineTo(tx, groundY - 76); ctx.lineTo(tx + 34, groundY - 56); ctx.closePath(); ctx.fill();
  };

  // 4. Полная пересборка декора Набережной без лишнего кампуса, с крупным фонтаном, пирсом, велодорожкой и фотозоной
  const origDrawEmb = VL_DVFU_SCENE.drawEmbankment.bind(VL_DVFU_SCENE);
  VL_DVFU_SCENE.drawEmbankment = function(ctx, w, h) {
    origDrawEmb(ctx, w, h);
    const cam = this.cameraX;
    const parapetY = h * 0.56;
    const tod = VL_WORLD.getTimeOfDay();
    const season = VL_WORLD.getSeason();

    // Красная велодорожка с разметкой
    const bikeY = parapetY + 34;
    ctx.fillStyle = season === 'winter' ? 'rgba(185, 28, 28, 0.35)' : 'rgba(220, 38, 38, 0.55)';
    ctx.fillRect(0, bikeY, w, 20);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.setLineDash([18, 12]); ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, bikeY + 10); ctx.lineTo(w, bikeY + 10); ctx.stroke();
    ctx.setLineDash([]);

    // Крупный деревянный пирс с маяком и катером (worldX = 1660)
    const pierSx = 1660 - cam;
    if (pierSx > -220 && pierSx < w + 220) {
      this.drawGrandPier(ctx, pierSx, parapetY, tod);
    }

    // Огромный многоярусный гранитный фонтан (worldX = 950)
    const fountSx = 950 - cam;
    if (fountSx > -240 && fountSx < w + 240) {
      this.drawGrandFountain(ctx, fountSx, parapetY + 132, tod);
    }

    // Крупные фудтраки со столиками-зонтиками поверх велодорожки
    this.foodTrucks.forEach(ft => {
      const fx = ft.worldX - cam;
      if (fx >= -180 && fx <= w + 180) {
        this.drawLargeFoodTruck(ctx, fx, parapetY + 112, ft, tod);
      }
    });
  };
})();
