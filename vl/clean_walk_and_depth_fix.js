(function() {
  if (!window.VL_CHAR || !window.VL_MOVEMENT_25D) return;

  let trackedLoc = '';
  let prevScreenX = null;
  let prevFeetY = null;
  let cleanPhase = 0;

  // 1. Точный расчёт стоп персонажа на любой локации
  function getExactFeetY(loc, h) {
    const dy = VL_MOVEMENT_25D.depthOffset || 0;
    if (loc === 'dvfu_embankment' || loc === 'svetlanskaya_street') return h * 0.56 + 14 + dy;
    if (loc === 'jak_autosalon_street') return h * 0.56 + 10 + dy;
    if (['station_square', 'hospital_street', 'umvd_street', 'bank_plaza_street', 'autoschool_street'].includes(loc)) return h * 0.64 + 14 + dy;
    if (['sto_street', 'azs_wash_street', 'autorynok_street', 'impound_street', 'artem_bus_station'].includes(loc)) return h * 0.62 + 12 + dy;
    return h * 0.74 + 16 + dy;
  }

  // 2. Единая таблица твёрдых объектов (основание коллизии + высота перекрытия)
  function getSolidObjects(loc, w, h) {
    const items = [];
    if (loc === 'dvfu_embankment' && window.VL_DVFU_SCENE) {
      const cam = VL_DVFU_SCENE.cameraX || 0;
      const parapetY = h * 0.56;

      // Остановка
      items.push({ x1: 170 - cam - 48, x2: 170 - cam + 48, y1: parapetY + 90, y2: parapetY + 112, type: 'stop' });

      // 3 больших фудтрака и их столики с зонтиками
      (VL_DVFU_SCENE.foodTrucks || []).forEach(ft => {
        const fx = ft.worldX - cam;
        items.push({ x1: fx - 94, x2: fx + 94, y1: parapetY + 86, y2: parapetY + 118, type: 'truck', meta: ft, sx: fx, sy: parapetY + 112 });
        items.push({ x1: fx + 96, x2: fx + 138, y1: parapetY + 94, y2: parapetY + 116, type: 'umbrella', meta: ft, sx: fx + 116, sy: parapetY + 112 });
      });

      // Огромный 3-ярусный гранитный фонтан
      const fountX = 950 - cam;
      items.push({ x1: fountX - 152, x2: fountX + 152, y1: parapetY + 104, y2: parapetY + 138, type: 'fountain', sx: fountX, sy: parapetY + 132 });

      // Лавочки
      (VL_DVFU_SCENE.benchesWorldX || []).forEach(bWx => {
        const bx = bWx - cam;
        items.push({ x1: bx - 30, x2: bx + 30, y1: parapetY + 16, y2: parapetY + 32, type: 'bench', sx: bx, sy: parapetY + 28 });
      });
    }
    return items;
  }

  function isBlocked(sx, fy, loc, w, h) {
    const objs = getSolidObjects(loc, w, h);
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (sx + 13 > o.x1 && sx - 13 < o.x2 && fy > o.y1 && fy < o.y2) return true;
    }
    if (window.VL_DEPTH_WORLD && VL_DEPTH_WORLD.collidesAt(sx, fy, loc, w, h)) return true;
    return false;
  }
  // 3. Переопределяем движение на Набережной ДВФУ, чтобы персонаж не мог зайти внутрь фудтрака, фонтана или лавочки
  if (window.VL_DVFU_SCENE) {
    const origUpdateCam = VL_DVFU_SCENE.updateCamera.bind(VL_DVFU_SCENE);
    VL_DVFU_SCENE.updateCamera = function(w) {
      const h = window.innerHeight;
      const fy = getExactFeetY('dvfu_embankment', h);
      const testSx = this.worldPlayerX - this.cameraX;
      if (isBlocked(testSx, fy, 'dvfu_embankment', w, h)) {
        // Откатываем мировой X на шаг назад, если упёрлись сбоку
        const dir = (VL_UI.keys['KeyD'] || VL_UI.keys['ArrowRight']) ? 1 : -1;
        this.worldPlayerX -= dir * 5;
      }
      origUpdateCam(w);
    };
  }

  // 4. Финальный рендер персонажа: идеально плавный шаг только при реальном сдвиге + перекрытие объектами спереди
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, groundY, scale) {
    const p = VL_STATE.player;
    const w = window.innerWidth, h = window.innerHeight;
    const loc = VL_STATE.location || '';

    if (trackedLoc !== loc) {
      trackedLoc = loc;
      prevScreenX = null;
      prevFeetY = null;
      cleanPhase = 0;
    }

    const curX = VL_STATE.player.x;
    const curFeetY = getExactFeetY(loc, h);

    if (prevScreenX === null) { prevScreenX = curX; prevFeetY = curFeetY; }

    // Шаг ног тикает ТОЛЬКО если персонаж реально переместился по экрану/миру, иначе стоит ровно!
    const dist = Math.hypot(curX - prevScreenX, curFeetY - prevFeetY);
    if (dist > 0.25 && !VL_STATE.isSitting && !p.isUnconscious && !(window.VL_LTS_FX && VL_LTS_FX.isDrivingStreet)) {
      cleanPhase += p.isRunning ? 0.22 : 0.14;
      p.walkFrame = cleanPhase;
    } else {
      cleanPhase = 0;
      p.walkFrame = 0;
    }

    prevScreenX = curX;
    prevFeetY = curFeetY;

    origDrawPerson(ctx, curX, groundY, scale);

    // Если стопы персонажа ВЫШЕ основания объекта (curFeetY <= o.y1), объект рисуется поверх персонажа!
    if (loc === 'dvfu_embankment' && window.VL_DVFU_SCENE) {
      const tod = VL_WORLD.getTimeOfDay();
      const objs = getSolidObjects(loc, w, h);
      objs.forEach(o => {
        if (curFeetY > o.y1) return;
        if (o.type === 'truck') VL_DVFU_SCENE.drawLargeFoodTruck(ctx, o.sx, o.sy, o.meta, tod);
        else if (o.type === 'fountain') VL_DVFU_SCENE.drawGrandFountain(ctx, o.sx, o.sy, tod);
        else if (o.type === 'stop' && window.VL_BUS_NETWORK) VL_BUS_NETWORK.drawPhysicalBusStop(ctx, w, h);
        else if (o.type === 'bench') {
          ctx.fillStyle = '#78350F';
          ctx.fillRect(o.sx - 28, o.sy - 14, 56, 6);
          ctx.fillRect(o.sx - 28, o.sy - 24, 56, 5);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(o.sx - 24, o.sy - 8, 4, 8);
          ctx.fillRect(o.sx + 20, o.sy - 8, 4, 8);
        }
      });
    }
  };
})();
