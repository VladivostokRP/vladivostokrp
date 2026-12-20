(function() {
  if (!window.VL_DVFU_SCENE || !window.VL_DVFU_LOGIC) return;

  // 1. Делаем набережную компактнее (2200 px вместо 3600 px) и насыщаем объектами по всей площади
  VL_DVFU_SCENE.WORLD_WIDTH = 2200;

  VL_DVFU_SCENE.foodTrucks = [
    { worldX: 720, title: 'МОРОЖЕНОЕ ПРИМОРЬЯ', sub: 'Пломбир • Рожки • Сорбет', color: '#EC4899', roof: '#F472B6', menuType: 'icecream' },
    { worldX: 1260, title: 'КОФЕ И ПЯН-СЕ', sub: 'Горячий раф • Пян-се • Слойки', color: '#D97706', roof: '#FBBF24', menuType: 'coffee' },
    { worldX: 1960, title: 'БУРГЕРЫ И ШАУРМА', sub: 'Гриль • Хот-доги • Лимонад', color: '#DC2626', roof: '#F87171', menuType: 'fastfood' }
  ];

  VL_DVFU_SCENE.benchesWorldX = [420, 880, 1100, 1440, 1680, 1840];

  // 2. Привязываем автобусную остановку и прибытие автобуса строго к мировым координатам (worldX = 170), чтобы они НЕ ездили за камерой!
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
  // 3. Отрисовка узнаваемых архитектурных объектов Набережной ДВФУ (корпус кампуса, каскадный фонтан-амфитеатр, пирс, велодорожка, музыкант)
  VL_DVFU_SCENE.drawDvfuDetails = function(ctx, w, h, cam, parapetY, tod, season) {
    // А. Красная велодорожка с белой разметкой вдоль всей набережной
    const bikeY = parapetY + 38;
    ctx.fillStyle = season === 'winter' ? 'rgba(185, 28, 28, 0.35)' : 'rgba(220, 38, 38, 0.55)';
    ctx.fillRect(0, bikeY, w, 18);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.setLineDash([16, 12]);
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, bikeY + 9); ctx.lineTo(w, bikeY + 9); ctx.stroke();
    ctx.setLineDash([]);

    // Б. Наклонный стеклянный корпус кампуса ДВФУ (worldX = 480)
    const corpX = 480 - cam;
    if (corpX > -260 && corpX < w + 260) {
      const cy = parapetY + 115;
      ctx.fillStyle = '#0369A1';
      ctx.beginPath();
      ctx.moveTo(corpX - 110, cy);
      ctx.lineTo(corpX - 88, cy - 86);
      ctx.lineTo(corpX + 110, cy - 86);
      ctx.lineTo(corpX + 92, cy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2; ctx.stroke();

      // Стеклянные панели фасада ДВФУ
      ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#BAE6FD';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.fillRect(corpX - 82 + c * 28, cy - 74 + r * 22, 20, 14);
        }
      }
      ctx.fillStyle = '#0F172A'; ctx.fillRect(corpX - 58, cy - 102, 116, 16);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 8.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('КАМПУС ДВФУ • КОРПУС А', corpX, cy - 91);
    }

    // В. Каскадный фонтан-амфитеатр ДВФУ с деревянными настилами и подсветкой воды (worldX = 990)
    const fountX = 990 - cam;
    if (fountX > -220 && fountX < w + 220) {
      const fy = parapetY + 112;
      // Деревянный амфитеатр-терраса
      ctx.fillStyle = '#92400E';
      ctx.fillRect(fountX - 95, fy - 42, 190, 42);
      ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 1;
      for (let sy = fy - 34; sy < fy; sy += 8) {
        ctx.beginPath(); ctx.moveTo(fountX - 95, sy); ctx.lineTo(fountX + 95, sy); ctx.stroke();
      }
      // Чаша фонтана со струями воды и голубой LED-подсветкой
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(fountX - 54, fy - 24, 108, 22);
      const spray = Math.sin(Date.now() * 0.008) * 4;
      ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 2;
      for (let j = -36; j <= 36; j += 18) {
        ctx.beginPath();
        ctx.moveTo(fountX + j, fy - 20);
        ctx.quadraticCurveTo(fountX + j * 1.15, fy - 48 - spray, fountX + j * 1.3, fy - 16);
        ctx.stroke();
      }
      ctx.fillStyle = '#0F172A'; ctx.fillRect(fountX - 52, fy - 58, 104, 14);
      ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 7.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('КАСКАДНЫЙ ФОНТАН', fountX, fy - 48);
    }
    // Г. Деревянный причальный пирс с кнехтами, уходящий в море (worldX = 1520)
    const pierX = 1520 - cam;
    if (pierX > -140 && pierX < w + 140) {
      ctx.fillStyle = '#78350F';
      ctx.fillRect(pierX - 38, parapetY - 58, 76, 58);
      ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 1;
      for (let py = parapetY - 54; py < parapetY; py += 7) {
        ctx.beginPath(); ctx.moveTo(pierX - 38, py); ctx.lineTo(pierX + 38, py); ctx.stroke();
      }
      // Швартовочные кнехты и спасательный круг
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(pierX - 34, parapetY - 54, 6, 8);
      ctx.fillRect(pierX + 28, parapetY - 54, 6, 8);
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(pierX + 22, parapetY - 24, 6, 0, Math.PI * 2); ctx.stroke();
    }

    // Д. Смотровой бинокль у парапета (worldX = 1380) и уличный музыкант с гитарой (worldX = 1760)
    const binoX = 1380 - cam;
    if (binoX > -60 && binoX < w + 60) {
      ctx.fillStyle = '#334155'; ctx.fillRect(binoX - 2, parapetY - 28, 4, 28);
      ctx.fillStyle = '#0F172A'; ctx.fillRect(binoX - 8, parapetY - 32, 16, 6);
    }

    const musX = 1760 - cam;
    if (musX > -90 && musX < w + 90 && window.VL_SCENE) {
      VL_SCENE.drawNpcPed(ctx, { x: musX, coat: '#7C3AED', pants: '#0F172A', hair: '#451A03' }, parapetY + 72);
      // Гитара и чехол с нотами
      ctx.fillStyle = '#D97706';
      ctx.beginPath(); ctx.ellipse(musX + 6, parapetY + 26, 7, 5, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#451A03'; ctx.fillRect(musX + 18, parapetY + 62, 22, 10);
    }

    // Е. Цветочные клумбы и декоративные кустарники вдоль променада
    [320, 610, 1150, 1620, 2080].forEach(flWx => {
      const fx = flWx - cam;
      if (fx < -60 || fx > w + 60) return;
      const fy = parapetY + 135;
      ctx.fillStyle = '#78350F'; ctx.fillRect(fx - 22, fy - 10, 44, 10);
      ctx.fillStyle = season === 'winter' ? '#F8FAFC' : '#16A34A';
      ctx.beginPath(); ctx.ellipse(fx, fy - 12, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
      if (season !== 'winter') {
        ['#F43F5E', '#FACC15', '#38BDF8'].forEach((col, ci) => {
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(fx - 10 + ci * 10, fy - 14, 2.5, 0, Math.PI * 2); ctx.fill();
        });
      }
    });
  };

  // 4. Подключаем отрисовку новых объектов ДВФУ поверх базовой набережной (чтобы вагончики и остановка не накладывались)
  const origDrawEmb = VL_DVFU_SCENE.drawEmbankment.bind(VL_DVFU_SCENE);
  VL_DVFU_SCENE.drawEmbankment = function(ctx, w, h) {
    origDrawEmb(ctx, w, h);
    const parapetY = h * 0.56;
    this.drawDvfuDetails(ctx, w, h, this.cameraX, parapetY, VL_WORLD.getTimeOfDay(), VL_WORLD.getSeason());
    // Повторно рисуем фудтраки поверх велодорожки и клумб для правильной 2.5D-глубины
    this.foodTrucks.forEach(ft => {
      const fx = ft.worldX - this.cameraX;
      if (fx >= -140 && fx <= w + 140) {
        this.drawFoodWagon(ctx, fx, parapetY + 95, ft, VL_WORLD.getTimeOfDay());
      }
    });
  };
})();
