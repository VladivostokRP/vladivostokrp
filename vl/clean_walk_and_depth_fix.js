(function() {
  if (!window.VL_CHAR || !window.VL_MOVEMENT_25D) return;

  let trackedLoc = '';
  let prevWorldX = null;
  let prevDy = null;
  let cleanPhase = 0;
  let stillFrames = 0;

  function getExactFeetY(loc, h) {
    const dy = VL_MOVEMENT_25D.depthOffset || 0;
    if (loc === 'dvfu_embankment' || loc === 'svetlanskaya_street') return h * 0.56 + 14 + dy;
    if (loc === 'jak_autosalon_street') return h * 0.56 + 10 + dy;
    if (['station_square', 'hospital_street', 'umvd_street', 'bank_plaza_street', 'autoschool_street'].includes(loc)) return h * 0.64 + 14 + dy;
    if (['sto_street', 'azs_wash_street', 'autorynok_street', 'impound_street', 'artem_bus_station'].includes(loc)) return h * 0.62 + 12 + dy;
    return h * 0.74 + 16 + dy;
  }

  function getSolidObjects(loc, w, h) {
    const items = [];
    if (loc === 'dvfu_embankment' && window.VL_DVFU_SCENE) {
      const cam = VL_DVFU_SCENE.cameraX || 0;
      const parapetY = h * 0.56;

      items.push({ x1: 170 - cam - 48, x2: 170 - cam + 48, y1: parapetY + 90, y2: parapetY + 112, type: 'stop' });

      (VL_DVFU_SCENE.foodTrucks || []).forEach(ft => {
        const fx = ft.worldX - cam;
        items.push({ x1: fx - 94, x2: fx + 94, y1: parapetY + 86, y2: parapetY + 118, type: 'truck', meta: ft, sx: fx, sy: parapetY + 112 });
        items.push({ x1: fx + 96, x2: fx + 138, y1: parapetY + 94, y2: parapetY + 116, type: 'umbrella', meta: ft, sx: fx + 116, sy: parapetY + 112 });
      });

      const fountX = 950 - cam;
      items.push({ x1: fountX - 152, x2: fountX + 152, y1: parapetY + 104, y2: parapetY + 138, type: 'fountain', sx: fountX, sy: parapetY + 132 });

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
  if (window.VL_DVFU_SCENE) {
    const origUpdateCam = VL_DVFU_SCENE.updateCamera.bind(VL_DVFU_SCENE);
    VL_DVFU_SCENE.updateCamera = function(w) {
      const h = window.innerHeight;
      const fy = getExactFeetY('dvfu_embankment', h);
      const testSx = this.worldPlayerX - this.cameraX;
      if (isBlocked(testSx, fy, 'dvfu_embankment', w, h)) {
        const dir = (VL_UI.keys['KeyD'] || VL_UI.keys['ArrowRight']) ? 1 : -1;
        this.worldPlayerX -= dir * 5;
      }
      origUpdateCam(w);
    };
  }

  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, groundY, scale) {
    const p = VL_STATE.player;
    const w = window.innerWidth, h = window.innerHeight;
    const loc = VL_STATE.location || '';
    const isDvfu = (loc === 'dvfu_embankment' && window.VL_DVFU_SCENE);

    if (trackedLoc !== loc) {
      trackedLoc = loc;
      prevWorldX = null;
      prevDy = null;
      cleanPhase = 0;
      stillFrames = 0;
    }

    // Берём МИРОВОЙ X (на Набережной ДВФУ это worldPlayerX, на других улицах — player.x)
    const curWorldX = isDvfu ? VL_DVFU_SCENE.worldPlayerX : p.x;
    const curDy = VL_MOVEMENT_25D.depthOffset || 0;
    const curFeetY = getExactFeetY(loc, h);

    if (prevWorldX === null) {
      prevWorldX = curWorldX;
      prevDy = curDy;
    }

    const keysHeld = VL_UI.keys['KeyA'] || VL_UI.keys['ArrowLeft'] ||
                     VL_UI.keys['KeyD'] || VL_UI.keys['ArrowRight'] ||
                     VL_UI.keys['KeyW'] || VL_UI.keys['ArrowUp'] ||
                     VL_UI.keys['KeyS'] || VL_UI.keys['ArrowDown'];

    const movedDist = Math.hypot(curWorldX - prevWorldX, curDy - prevDy);
    const canAnimate = keysHeld && !VL_STATE.isSitting && !p.isUnconscious && !(window.VL_LTS_FX && VL_LTS_FX.isDrivingStreet);

    if (canAnimate && movedDist > 0.05) {
      stillFrames = 0;
      cleanPhase += p.isRunning ? 0.24 : 0.16;
    } else if (canAnimate && stillFrames < 4) {
      // Буфер на 4 кадра между тиками setInterval(16ms) и requestAnimationFrame, чтобы шаг не прерывался!
      stillFrames++;
      cleanPhase += p.isRunning ? 0.24 : 0.16;
    } else {
      cleanPhase = 0;
    }

    p.walkFrame = cleanPhase;
    prevWorldX = curWorldX;
    prevDy = curDy;

    origDrawPerson(ctx, VL_STATE.player.x, groundY, scale);

    if (isDvfu) {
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
