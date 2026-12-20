window.VL_DEPTH_WORLD = {
  getObstaclesForLocation: function(loc, w, h) {
    const list = [];

    // 1. Набережная ДВФУ (координаты строятся относительно parapetY = h * 0.56)
    if (loc === 'dvfu_embankment' && window.VL_DVFU_SCENE) {
      const cam = VL_DVFU_SCENE.cameraX || 0;
      const parapetY = h * 0.56;

      // Остановка в начале набережной (основание на parapetY + 105)
      list.push({ id: 'bus_stop', x: 170 - cam - 48, footY: parapetY + 94, w: 96, footH: 16, type: 'stop' });

      // 3 больших фудтрака (основание колёс на parapetY + 112) и столики с зонтиками
      (VL_DVFU_SCENE.foodTrucks || []).forEach((ft, idx) => {
        const fx = ft.worldX - cam;
        list.push({ id: 'ft_' + idx, x: fx - 92, footY: parapetY + 94, w: 184, footH: 22, type: 'truck', meta: ft, sx: fx, sy: parapetY + 112 });
        list.push({ id: 'tbl_' + idx, x: fx + 94, footY: parapetY + 98, w: 44, footH: 16, type: 'umbrella', meta: ft, sx: fx + 116, sy: parapetY + 112 });
      });

      // Огромный 3-ярусный гранитный фонтан (основание чаши на parapetY + 132)
      const fountX = 950 - cam;
      list.push({ id: 'fountain', x: fountX - 150, footY: parapetY + 110, w: 300, footH: 24, type: 'fountain', sx: fountX, sy: parapetY + 132 });

      // Парковые лавочки (основание на parapetY + 28)
      (VL_DVFU_SCENE.benchesWorldX || []).forEach((bWx, i) => {
        const bx = bWx - cam;
        list.push({ id: 'bench_' + i, x: bx - 30, footY: parapetY + 18, w: 60, footH: 12, type: 'bench', sx: bx, sy: parapetY + 28 });
      });
    }

    // 2. Автобусные остановки на всех остальных уличных локациях
    if (!VL_WORLD.isIndoors() && loc !== 'dvfu_embankment' && window.VL_BUS_NETWORK) {
      const pos = VL_BUS_NETWORK.getStopPosition(loc, w, h);
      if (pos) {
        list.push({ id: 'stop_' + loc, x: pos.x - 48, footY: pos.groundY - 12, w: 96, footH: 16, type: 'stop' });
      }
    }

    // 3. Припаркованные личные автомобили игрока на текущей улице
    if (!VL_WORLD.isIndoors() && window.VL_STATE && Array.isArray(VL_STATE.cars)) {
      VL_STATE.cars.forEach(car => {
        if (car.worldLoc !== loc) return;
        if (window.VL_LTS_FX && VL_LTS_FX.isDrivingStreet && VL_LTS_FX.activeCarUid === car.uid) return;
        const cy = (car.isParked && loc === 'jak_autosalon_street')
          ? h * 0.56 + 42
          : (window.VL_LTS_FX ? VL_LTS_FX.getStreetRoadY(loc, h) : h - 44);
        list.push({ id: 'car_' + car.uid, x: car.worldX - 60, footY: cy + 8, w: 120, footH: 18, type: 'car', car: car, sy: cy });
      });
    }

    // 4. Стойки и диваны в помещениях
    const floorY = h * 0.74;
    if (loc === 'plaza_hall') list.push({ id: 'plaza_desk', x: w * 0.5 - 115, footY: floorY - 14, w: 230, footH: 20, type: 'indoor' });
    else if (loc === 'dvbank_interior') list.push({ id: 'dvb_desk', x: w * 0.5 - 140, footY: floorY - 14, w: 280, footH: 20, type: 'indoor' });
    else if (loc === 'hospital_hall') list.push({ id: 'hosp_desk', x: w * 0.5 - 105, footY: floorY - 14, w: 210, footH: 20, type: 'indoor' });
    else if (loc === 'umvd_interior') list.push({ id: 'umvd_desk', x: w * 0.5 - 135, footY: floorY - 14, w: 270, footH: 20, type: 'indoor' });

    return list;
  },
  collidesAt: function(screenX, feetY, loc, w, h) {
    const obs = this.getObstaclesForLocation(loc, w, h);
    const halfW = 14;
    for (let i = 0; i < obs.length; i++) {
      const o = obs[i];
      if (screenX + halfW > o.x && screenX - halfW < o.x + o.w && feetY > o.footY && feetY < o.footY + o.footH) {
        return true;
      }
    }
    return false;
  },

  redrawForegroundObstacles: function(ctx, w, h, feetY) {
    // Если стопы персонажа ВЫШЕ основания объекта (feetY <= o.footY), значит персонаж стоит ЗА объектом — рисуем объект поверх него!
    const loc = VL_STATE.location || '';
    const obs = this.getObstaclesForLocation(loc, w, h);
    const tod = VL_WORLD.getTimeOfDay();

    obs.forEach(o => {
      if (feetY > o.footY) return; // персонаж перед объектом — он должен быть виден целиком

      if (o.type === 'truck' && window.VL_DVFU_SCENE && VL_DVFU_SCENE.drawLargeFoodTruck) {
        VL_DVFU_SCENE.drawLargeFoodTruck(ctx, o.sx, o.sy, o.meta, tod);
      } else if (o.type === 'fountain' && window.VL_DVFU_SCENE && VL_DVFU_SCENE.drawGrandFountain) {
        VL_DVFU_SCENE.drawGrandFountain(ctx, o.sx, o.sy, tod);
      } else if (o.type === 'bench') {
        ctx.fillStyle = '#78350F';
        ctx.fillRect(o.sx - 28, o.sy - 14, 56, 6);
        ctx.fillRect(o.sx - 28, o.sy - 24, 56, 5);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(o.sx - 24, o.sy - 8, 4, 8);
        ctx.fillRect(o.sx + 20, o.sy - 8, 4, 8);
      } else if (o.type === 'stop' && window.VL_BUS_NETWORK) {
        VL_BUS_NETWORK.drawPhysicalBusStop(ctx, w, h);
      } else if (o.type === 'car' && o.car && window.VL_JAK_CARS) {
        VL_JAK_CARS.drawDetailedCar(ctx, o.car.modelId || 'toyota_lc300', o.car.worldX, o.sy, 1.0, o.car.worldDir || 1, o.car.plate || 'БЕЗ НОМЕРОВ');
      }
    });
  }
};
(function() {
  if (!window.VL_CHAR) return;

  let lastSafeWorldX = null;

  // 1. Чистая анимация шага без дёрганий + горизонтальные коллизии + перекрытие по глубине (Y-sorting)
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, groundY, scale) {
    const p = VL_STATE.player;
    const w = window.innerWidth, h = window.innerHeight;
    const loc = VL_STATE.location || '';
    const dy = (window.VL_MOVEMENT_25D && VL_MOVEMENT_25D.depthOffset) || 0;
    const feetY = groundY + dy;

    const isDvfu = (loc === 'dvfu_embankment' && window.VL_DVFU_SCENE);
    const curWorldX = isDvfu ? VL_DVFU_SCENE.worldPlayerX : p.x;
    if (lastSafeWorldX === null) lastSafeWorldX = curWorldX;

    // Проверка горизонтальной коллизии по основанию объекта
    const screenX = isDvfu ? (curWorldX - VL_DVFU_SCENE.cameraX) : curWorldX;
    if (!VL_STATE.isSitting && !(window.VL_LTS_FX && VL_LTS_FX.isDrivingStreet)) {
      if (VL_DEPTH_WORLD.collidesAt(screenX, feetY, loc, w, h)) {
        if (isDvfu) {
          VL_DVFU_SCENE.worldPlayerX = lastSafeWorldX;
          VL_DVFU_SCENE.updateCamera(w);
        } else {
          p.x = lastSafeWorldX;
        }
      } else {
        lastSafeWorldX = isDvfu ? VL_DVFU_SCENE.worldPlayerX : p.x;
      }
    }

    // Если нажаты ТОЛЬКО W/S (вверх/вниз) без A/D, плавно двигаем ноги без сброса фазы
    const horizKeys = VL_UI.keys['KeyA'] || VL_UI.keys['ArrowLeft'] || VL_UI.keys['KeyD'] || VL_UI.keys['ArrowRight'];
    const vertKeys = VL_UI.keys['KeyW'] || VL_UI.keys['ArrowUp'] || VL_UI.keys['KeyS'] || VL_UI.keys['ArrowDown'];
    if (!horizKeys && vertKeys && !VL_STATE.isSitting && !p.isUnconscious) {
      p.walkFrame = (p.walkFrame || 0) + (p.isRunning ? 0.22 : 0.15);
    }

    origDrawPerson(ctx, VL_STATE.player.x, groundY, scale);

    // Перерисовываем объекты переднего плана поверх персонажа, если он идёт за ними
    VL_DEPTH_WORLD.redrawForegroundObstacles(ctx, w, h, feetY);
  };

  // 2. Вертикальные коллизии (W / S) по точному основанию объектов
  if (window.VL_MOVEMENT_25D) {
    const origWall = VL_MOVEMENT_25D.checkWallObstacles.bind(VL_MOVEMENT_25D);
    VL_MOVEMENT_25D.checkWallObstacles = function(loc, nextX, nextDy, w, h) {
      if (origWall(loc, nextX, nextDy, w, h)) return true;

      let baseY = h * 0.74 + 16;
      if (['station_square', 'hospital_street', 'umvd_street', 'bank_plaza_street', 'autoschool_street'].includes(loc)) baseY = h * 0.64 + 14;
      else if (['sto_street', 'azs_wash_street', 'autorynok_street', 'impound_street', 'artem_bus_station'].includes(loc)) baseY = h * 0.62 + 12;
      else if (loc === 'svetlanskaya_street' || loc === 'dvfu_embankment') baseY = h * 0.56 + 14;
      else if (loc === 'jak_autosalon_street') baseY = h * 0.56 + 10;

      return VL_DEPTH_WORLD.collidesAt(nextX, baseY + nextDy, loc, w, h);
    };
  }
})();
