window.VL_BUS_NETWORK = {
  stops: {},
  routes: [
    {
      num: '107',
      name: 'Владивосток — Трасса — Артём',
      price: 65,
      intervalMin: 6,
      stops: ['station_square', 'bank_plaza_street', 'jak_autosalon_street', 'azs_wash_street', 'artem_bus_station']
    },
    {
      num: '15',
      name: 'ЖД Вокзал — Светланская — Зелёный Угол',
      price: 40,
      intervalMin: 7,
      stops: ['station_square', 'svetlanskaya_street', 'bank_plaza_street', 'hospital_street', 'umvd_street', 'autorynok_street']
    },
    {
      num: '54',
      name: 'ЖД Вокзал — Штраф-стоянка — Снеговая СТО',
      price: 40,
      intervalMin: 8,
      stops: ['station_square', 'impound_street', 'autoschool_street', 'sto_street']
    }
  ],

  // Расширяемый API: в любом будущем обновлении можно добавить новую остановку и маршрут одной строкой!
  registerStop: function(locId, config) {
    this.stops[locId] = Object.assign({
      locId: locId,
      title: (VL_STATE.locationNames && VL_STATE.locationNames[locId]) || locId,
      xRatio: 0.84,
      offsetY: 0
    }, config || {});
  },

  registerRoute: function(routeObj) {
    if (!routeObj || !routeObj.num) return;
    const idx = this.routes.findIndex(r => r.num === routeObj.num);
    if (idx !== -1) this.routes[idx] = routeObj;
    else this.routes.push(routeObj);
  },

  initDefaultStops: function() {
    const defaults = [
      { locId: 'station_square', title: 'Ост. «ЖД Вокзал»', xRatio: 0.76 },
      { locId: 'svetlanskaya_street', title: 'Ост. «ул. Светланская»', xRatio: 0.86 },
      { locId: 'bank_plaza_street', title: 'Ост. «ДВБанк / PLAZMA»', xRatio: 0.85 },
      { locId: 'hospital_street', title: 'Ост. «Краевая Больница»', xRatio: 0.86 },
      { locId: 'umvd_street', title: 'Ост. «УМВД Владивостока»', xRatio: 0.86 },
      { locId: 'autoschool_street', title: 'Ост. «Автошкола ШЕЛЛ»', xRatio: 0.86 },
      { locId: 'sto_street', title: 'Ост. «СТО Гипер Авто»', xRatio: 0.86 },
      { locId: 'autorynok_street', title: 'Ост. «Зелёный Угол»', xRatio: 0.86 },
      { locId: 'impound_street', title: 'Ост. «Штраф-стоянка»', xRatio: 0.86 },
      { locId: 'jak_autosalon_street', title: 'Ост. «Автосалон JAK»', xRatio: 0.86 },
      { locId: 'azs_wash_street', title: 'Ост. «АЗС ННК»', xRatio: 0.86 },
      { locId: 'artem_bus_station', title: 'Ост. «Автовокзал Артём»', xRatio: 0.82 }
    ];
    defaults.forEach(d => {
      if (!this.stops[d.locId]) this.registerStop(d.locId, d);
    });
  },
  activeBus: {
    state: 'none', // 'none', 'arriving', 'boarding', 'leaving'
    x: -240,
    targetX: 0,
    route: null,
    stayTicks: 0,
    lastSpawnMin: -100
  },

  getRoutesForStop: function(locId) {
    return this.routes.filter(r => r.stops.includes(locId));
  },

  getNextArrivalInfo: function(locId) {
    const list = this.getRoutesForStop(locId);
    if (!list.length) return null;
    const nowMin = (VL_STATE.time && VL_STATE.time.totalGameMinutes) || 0;
    let bestRoute = list[0];
    let minWait = 99;
    list.forEach(r => {
      const rem = r.intervalMin - (nowMin % r.intervalMin);
      if (rem < minWait) { minWait = rem; bestRoute = r; }
    });
    return { route: bestRoute, waitMins: minWait };
  },

  getStopPosition: function(locId, w, h) {
    this.initDefaultStops();
    const cfg = this.stops[locId];
    if (!cfg) return null;
    const x = Math.round(w * (cfg.xRatio || 0.85));
    let groundY = h * 0.64;
    if (locId === 'svetlanskaya_street') groundY = h * 0.56;
    else if (locId === 'jak_autosalon_street') groundY = h * 0.56;
    else if (['sto_street', 'azs_wash_street', 'autorynok_street', 'impound_street', 'artem_bus_station'].includes(locId)) groundY = h * 0.62;
    else if (['hospital_street', 'umvd_street', 'bank_plaza_street'].includes(locId)) groundY = h * 0.65;
    return { x: x, groundY: groundY + (cfg.offsetY || 0), cfg: cfg };
  },
  drawPhysicalBusStop: function(ctx, w, h) {
    const loc = VL_STATE.location;
    if (VL_WORLD.isIndoors()) return;
    const pos = this.getStopPosition(loc, w, h);
    if (!pos) return;

    const sx = pos.x;
    const gy = pos.groundY;
    const routes = this.getRoutesForStop(loc);
    const nextInfo = this.getNextArrivalInfo(loc);

    ctx.save();
    // 1. Асфальтовый/плиточный карман и жёлтая зигзагообразная разметка остановки 1.17
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let zx = sx - 58; zx < sx + 58; zx += 16) {
      ctx.moveTo(zx, gy + 18); ctx.lineTo(zx + 8, gy + 26); ctx.lineTo(zx + 16, gy + 18);
    }
    ctx.stroke();

    // 2. Сверхдетализированный остановочный павильон (опоры, стеклянная задняя стенка, козырёк, скамья, урна)
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(sx - 44, gy - 76, 5, 76);
    ctx.fillRect(sx + 39, gy - 76, 5, 76);
    // Закалённое стекло павильона с бликом
    ctx.fillStyle = 'rgba(186, 230, 253, 0.34)';
    ctx.fillRect(sx - 39, gy - 72, 78, 56);
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.5;
    ctx.strokeRect(sx - 39, gy - 72, 78, 56);

    // Деревянная скамья внутри павильона и урна сбоку
    ctx.fillStyle = '#92400E'; ctx.fillRect(sx - 32, gy - 20, 64, 5);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(sx - 28, gy - 15, 4, 15); ctx.fillRect(sx + 24, gy - 15, 4, 15);
    ctx.fillStyle = '#15803D'; ctx.fillRect(sx + 48, gy - 24, 12, 24);

    // Крыша-козырёк павильона со светодиодной подсветкой
    ctx.fillStyle = '#0284C7';
    ctx.beginPath(); ctx.roundRect(sx - 50, gy - 84, 100, 10, 4); ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sx - 42, gy - 74, 84, 2);

    // 3. Стойка дорожного знака 5.16 «Автобусная остановка» и электронное табло прибытия
    const signX = sx - 56;
    ctx.fillStyle = '#64748B'; ctx.fillRect(signX - 1.5, gy - 96, 3, 96);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(signX - 10, gy - 96, 20, 26);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.strokeRect(signX - 10, gy - 96, 20, 26);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(signX - 6, gy - 90, 12, 10);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(signX - 4, gy - 88, 8, 5);

    // Табло расписания и таймера до ближайшего рейса
    ctx.fillStyle = '#090D16'; ctx.fillRect(sx - 36, gy - 68, 72, 28);
    ctx.fillStyle = '#FACC15'; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center';
    const numsStr = routes.map(r => '№' + r.num).join(' ');
    ctx.fillText(numsStr || 'НЕТ РЕЙСОВ', sx, gy - 57);
    ctx.fillStyle = '#4ADE80';
    if (this.activeBus.state === 'boarding') {
      ctx.fillText(`ПОСАДКА №${this.activeBus.route.num}`, sx, gy - 46);
    } else if (nextInfo) {
      ctx.fillText(`№${nextInfo.route.num} ЧЕРЕЗ ${nextInfo.waitMins} МИН`, sx, gy - 46);
    }
    ctx.restore();
  },
  updateAndDrawBusArrival: function(ctx, w, h) {
    const loc = VL_STATE.location;
    if (VL_WORLD.isIndoors()) {
      this.activeBus.state = 'none';
      return;
    }
    const pos = this.getStopPosition(loc, w, h);
    if (!pos) return;
    const routes = this.getRoutesForStop(loc);
    if (!routes.length) return;

    const nowMin = (VL_STATE.time && VL_STATE.time.totalGameMinutes) || 0;
    const bus = this.activeBus;
    const roadY = loc === 'svetlanskaya_street' ? h * 0.56 + 52 : h - 68;

    // Раз в 5–10 игровых минут к остановке прибывает рейсовый автобус
    if (bus.state === 'none') {
      const dueRoute = routes.find(r => (nowMin % r.intervalMin === 0) && nowMin !== bus.lastSpawnMin);
      if (dueRoute) {
        bus.lastSpawnMin = nowMin;
        bus.route = dueRoute;
        bus.x = -220;
        bus.targetX = Math.max(160, Math.min(w - 150, pos.x - 10));
        bus.state = 'arriving';
        bus.stayTicks = 0;
        VL_UI.showToast(`На остановку прибывает автобус №${dueRoute.num} (${dueRoute.name})!`);
      }
    }

    if (bus.state === 'arriving') {
      bus.x += 4.2;
      if (bus.x >= bus.targetX) {
        bus.x = bus.targetX;
        bus.state = 'boarding';
        bus.stayTicks = 420; // ~7 секунд стоянки с открытыми дверями
      }
    } else if (bus.state === 'boarding') {
      bus.stayTicks--;
      if (bus.stayTicks <= 0) {
        bus.state = 'leaving';
      }
    } else if (bus.state === 'leaving') {
      bus.x += 5.4;
      if (bus.x > w + 240) {
        bus.state = 'none';
        bus.route = null;
      }
    }

    if (bus.state !== 'none' && bus.route && window.VL_ARTEM_STATION) {
      VL_ARTEM_STATION.drawBusDetailed(ctx, bus.x, roadY, 0.98, 1, bus.route.num, bus.route.name, bus.state === 'boarding');
    }
  }
};

(function() {
  VL_BUS_NETWORK.initDefaultStops();

  // Отрисовка физических павильонов остановок и подъезжающих рейсовых автобусов на всех улицах
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const w = window.innerWidth, h = window.innerHeight;
    VL_BUS_NETWORK.drawPhysicalBusStop(ctx, w, h);
    VL_BUS_NETWORK.updateAndDrawBusArrival(ctx, w, h);
    origDrawPerson(ctx, x, y, scale);
  };
})();
