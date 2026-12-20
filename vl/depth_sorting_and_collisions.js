window.VL_DEPTH_WORLD = {
  smoothWalkPhase: 0,

  getObstaclesForLocation: function(loc, w, h) {
    const list = [];

    // 1. Набережная ДВФУ (длинный мир 2350 px с камерой)
    if (loc === 'dvfu_embankment' && window.VL_DVFU_SCENE) {
      const cam = VL_DVFU_SCENE.cameraX || 0;
      const parapetY = h * 0.56;

      // Остановка в начале набережной
      list.push({ id: 'bus_stop', x: 170 - cam - 46, y: parapetY + 95, w: 92, h: 18, type: 'stop' });

      // 3 больших фудтрака и столики с зонтиками
      (VL_DVFU_SCENE.foodTrucks || []).forEach((ft, idx) => {
        const fx = ft.worldX - cam;
        list.push({ id: 'ft_' + idx, x: fx - 82, y: parapetY + 98, w: 164, h: 22, type: 'truck', meta: ft, sx: fx, sy: parapetY + 112 });
        list.push({ id: 'tbl_' + idx, x: fx + 94, y: parapetY + 102, w: 44, h: 16, type: 'umbrella', meta: ft, sx: fx + 116, sy: parapetY + 112 });
      });

      // Огромный 3-ярусный гранитный фонтан
      const fountX = 950 - cam;
      list.push({ id: 'fountain', x: fountX - 148, y: parapetY + 112, w: 296, h: 24, type: 'fountain', sx: fountX, sy: parapetY + 132 });

      // Парковые лавочки
      (VL_DVFU_SCENE.benchesWorldX || []).forEach((bWx, i) => {
        const bx = bWx - cam;
        list.push({ id: 'bench_' + i, x: bx - 30, y: parapetY + 20, w: 60, h: 12, type: 'bench', sx: bx, sy: parapetY + 28 });
      });
    }

    // 2. Автобусные остановки на всех остальных уличных локациях
    if (!VL_WORLD.isIndoors() && loc !== 'dvfu_embankment' && window.VL_BUS_NETWORK) {
      const pos = VL_BUS_NETWORK.getStopPosition(loc, w, h);
      if (pos) {
        list.push({ id: 'stop_' + loc, x: pos.x - 46, y: pos.groundY - 12, w: 92, h: 16, type: 'stop' });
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
        list.push({ id: 'car_' + car.uid, x: car.worldX - 58, y: cy + 8, w: 116, h: 18, type: 'car', car: car, sy: cy });
      });
    }

    // 4. Внутренние стойки, столы, диваны и прилавки в помещениях
    const floorY = h * 0.74;
    if (loc === 'plaza_hall') {
      list.push({ id: 'plaza_desk', x: w * 0.5 - 115, y: floorY - 16, w: 230, h: 22, type: 'indoor_obj' });
      list.push({ id: 'plaza_sofa', x: 142, y: floorY - 12, w: 88, h: 18, type: 'indoor_obj' });
    } else if (loc === 'dvbank_interior') {
      list.push({ id: 'dvb_desk', x: w * 0.5 - 140, y: floorY - 16, w: 280, h: 22, type: 'indoor_obj' });
      list.push({ id: 'dvb_sofa', x: 120, y: floorY - 12, w: 88, h: 18, type: 'indoor_obj' });
    } else if (loc === 'hospital_hall') {
      list.push({ id: 'hosp_desk', x: w * 0.5 - 105, y: floorY - 16, w: 210, h: 22, type: 'indoor_obj' });
    } else if (loc === 'umvd_interior') {
      list.push({ id: 'umvd_desk', x: w * 0.5 - 135, y: floorY - 16, w: 270, h: 22, type: 'indoor_obj' });
    } else if (loc === 'jak_autosalon_interior') {
      const panW = Math.max(360, w - 310);
      list.push({ id: 'jak_desk', x: panW + 36, y: floorY - 16, w: Math.max(185, (w - panW) - 64), h: 22, type: 'indoor_obj' });
    } else if (loc === 'sto_interior') {
      list.push({ id: 'sto_desk', x: w - 195, y: floorY - 16, w: 155, h: 22, type: 'indoor_obj' });
    }

    return list;
  },
  collidesAt: function(px, py, loc, w, h) {
    const obs = this.getObstaclesForLocation(loc, w, h);
    const halfW = 13;
    for (let i = 0; i < obs.length; i++) {
      const o = obs[i];
      if (px + halfW > o.x && px - halfW < o.x + o.w && py > o.y && py < o.y + o.h) {
        return true;
      }
    }
    return false;
  },

  redrawForegroundObstacles: function(ctx, w, h, playerY) {
    // Если персонаж прошёл СВЕРХУ (за объектом), перерисовываем сам объект поверх персонажа для реального перекрытия!
    const loc = VL_STATE.location || '';
    const obs = this.getObstaclesForLocation(loc, w, h);
    const tod = VL_WORLD.getTimeOfDay();

    obs.forEach(o => {
      if (playerY >= o.y + o.h * 0.45) return; // персонаж впереди объекта — перекрытие не нужно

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

  let prevX = null;
  let prevDy = 0;

  // 1. Плавная анимация шага без «запинания» при ходьбе вверх/вниз (W/S) и по диагонали
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, groundY, scale) {
    const p = VL_STATE.player;
    const w = window.innerWidth, h = window.innerHeight;
    const loc = VL_STATE.location || '';
    const dy = (window.VL_MOVEMENT_25D && VL_MOVEMENT_25D.depthOffset) || 0;

    if (prevX === null) { prevX = x; prevDy = dy; }

    // Проверяем горизонтальную коллизию и откатываем X, если упёрлись в объект сбоку
    const curX = loc === 'dvfu_embankment' && window.VL_DVFU_SCENE ? VL_DVFU_SCENE.worldPlayerX : p.x;
    const screenX = loc === 'dvfu_embankment' && window.VL_DVFU_SCENE ? (curX - VL_DVFU_SCENE.cameraX) : curX;
    if (!VL_STATE.isSitting && !(window.VL_LTS_FX && VL_LTS_FX.isDrivingStreet)) {
      if (VL_DEPTH_WORLD.collidesAt(screenX, groundY + dy, loc, w, h)) {
        if (loc === 'dvfu_embankment' && window.VL_DVFU_SCENE) {
          VL_DVFU_SCENE.worldPlayerX = prevX;
          VL_DVFU_SCENE.updateCamera(w);
        } else {
          p.x = prevX;
        }
      }
    }

    const finalScreenX = VL_STATE.player.x;
    const movedDist = Math.hypot(finalScreenX - prevX, dy - prevDy);
    const isMovingKeys = VL_UI.keys['KeyA'] || VL_UI.keys['ArrowLeft'] || VL_UI.keys['KeyD'] || VL_UI.keys['ArrowRight'] || VL_UI.keys['KeyW'] || VL_UI.keys['ArrowUp'] || VL_UI.keys['KeyS'] || VL_UI.keys['ArrowDown'];

    if (isMovingKeys && movedDist > 0.1 && !VL_STATE.isSitting && !p.isUnconscious) {
      VL_DEPTH_WORLD.smoothWalkPhase += p.isRunning ? 0.24 : 0.15;
      p.walkFrame = VL_DEPTH_WORLD.smoothWalkPhase;
    } else if (!isMovingKeys) {
      VL_DEPTH_WORLD.smoothWalkPhase = 0;
      p.walkFrame = 0;
    }

    prevX = loc === 'dvfu_embankment' && window.VL_DVFU_SCENE ? VL_DVFU_SCENE.worldPlayerX : p.x;
    prevDy = dy;

    origDrawPerson(ctx, finalScreenX, groundY, scale);

    // 2. Перекрытие персонажа объектами переднего плана, если он обходит их СВЕРХУ (сзади)
    const actualPlayerY = groundY + ((window.VL_MOVEMENT_25D && VL_MOVEMENT_25D.depthOffset) || 0);
    VL_DEPTH_WORLD.redrawForegroundObstacles(ctx, w, h, actualPlayerY);
  };

  // 3. Проверка вертикальной коллизии (W / S) до сдвига персонажа, чтобы не заходить на объекты сверху и снизу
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
