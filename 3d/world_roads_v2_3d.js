// world_roads_v2_3d.js — Дорожная сеть Большого Владивостока, трасса Седанка-Патрокл, Золотой и Русский мосты, море и светофоры
window.VLCityRoads = (function() {
  const trafficLights = [];
  const intersections = [];
  let fineCooldown = 0;

  function buildRoad(scene, x1, z1, x2, z2, width, hasSidewalks) {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 1) return;
    const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
    const angle = Math.atan2(dx, dz);

    const grp = new THREE.Group();
    const roadMat = new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(Math.max(2, Math.round(len / 10)), 4));
    const walkMat = new THREE.MeshStandardMaterial(VLTextures.createCobbleSet(Math.max(2, Math.round(len / 5)), 2));
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.7 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });

    const road = new THREE.Mesh(new THREE.BoxGeometry(width, 0.22, len), roadMat);
    road.position.y = -0.09; road.receiveShadow = true;
    grp.add(road);

    if (hasSidewalks) {
      const walkW = 4.0;
      [-1, 1].forEach(side => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, len), curbMat);
        curb.position.set(side * (width * 0.5 + 0.15), 0.02, 0);
        const walk = new THREE.Mesh(new THREE.BoxGeometry(walkW, 0.30, len), walkMat);
        walk.position.set(side * (width * 0.5 + 0.3 + walkW * 0.5), 0.0, 0);
        walk.receiveShadow = true;
        grp.add(curb, walk);
      });
    } else {
      // Металлический барьерный отбойник на загородной трассе
      [-1, 1].forEach(side => {
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.75, len), curbMat);
        guard.position.set(side * (width * 0.5 + 0.2), 0.35, 0);
        grp.add(guard);
      });
    }

    [-0.18, 0.18].forEach(off => {
      const dbl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, len - 4), yellowMat);
      dbl.position.set(off, 0.03, 0);
      grp.add(dbl);
    });

    const lanes = width >= 22 ? [-7.2, -3.6, 3.6, 7.2] : [-4.0, 4.0];
    lanes.forEach(lx => {
      for (let p = -len * 0.5 + 6; p <= len * 0.5 - 6; p += 8.0) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 3.5), whiteMat);
        dash.position.set(lx, 0.03, p);
        grp.add(dash);
      }
    });

    grp.position.set(cx, 0, cz);
    grp.rotation.y = angle;
    scene.add(grp);
  }

  function buildCrosswalk(scene, cx, cz, width, rotY) {
    const g = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    for (let x = -width * 0.5 + 1.2; x <= width * 0.5 - 1.2; x += 1.45) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.025, 3.6), whiteMat);
      stripe.position.set(x, 0.035, 0);
      g.add(stripe);
    }
    g.position.set(cx, 0, cz);
    g.rotation.y = rotY;
    scene.add(g);
  }

  function createTrafficLightPole(scene, x, z, rotY, axis) {
    const g = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.35 });
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.6 });

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 5.8, 10), metal);
    pole.position.y = 2.9;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 4.0), metal);
    arm.position.set(0, 5.65, 1.9);
    g.add(pole, arm);

    [ [0, 3.6, 0.22], [0, 5.3, 3.5] ].forEach(([px, py, pz]) => {
      const head = new THREE.Group();
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.05, 0.32), boxMat);
      const rMat = new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0xef4444, emissiveIntensity: 0 });
      const yMat = new THREE.MeshStandardMaterial({ color: 0x422006, emissive: 0xfacc15, emissiveIntensity: 0 });
      const gMat = new THREE.MeshStandardMaterial({ color: 0x052e16, emissive: 0x22c55e, emissiveIntensity: 0 });

      const rL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), rMat); rL.position.set(0, 0.31, 0.14);
      const yL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), yMat); yL.position.set(0, 0.0, 0.14);
      const gL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), gMat); gL.position.set(0, -0.31, 0.14);
      head.add(housing, rL, yL, gL);
      head.position.set(px, py, pz);
      g.add(head);
      trafficLights.push({ rMat, yMat, gMat, axis });
    });

    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
  }

  function buildIntersection(scene, cx, cz) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(26, 0.225, 26), new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(4, 4)));
    pad.position.set(cx, -0.088, cz); pad.receiveShadow = true;
    scene.add(pad);

    buildCrosswalk(scene, cx, cz - 14.8, 20, 0);
    buildCrosswalk(scene, cx, cz + 14.8, 20, 0);
    buildCrosswalk(scene, cx - 14.8, cz, 20, Math.PI / 2);
    buildCrosswalk(scene, cx + 14.8, cz, 20, Math.PI / 2);

    createTrafficLightPole(scene, cx - 12.5, cz + 12.5, Math.PI * 0.5, 'X');
    createTrafficLightPole(scene, cx + 12.5, cz - 12.5, -Math.PI * 0.5, 'X');
    createTrafficLightPole(scene, cx - 12.5, cz - 12.5, 0, 'Z');
    createTrafficLightPole(scene, cx + 12.5, cz + 12.5, Math.PI, 'Z');

    intersections.push({ x: cx, z: cz });
  }

  function buildCableStayedBridge(scene, bridgeX, zStart, zEnd, pylonColorHex, labelTitle, labelSub) {
    const len = zEnd - zStart;
    const zMid = (zStart + zEnd) * 0.5;
    const grp = new THREE.Group();

    const deckMat = new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(6, 26));
    const pylonMat = new THREE.MeshStandardMaterial({ color: pylonColorHex, roughness: 0.35, metalness: 0.2 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.3 });
    const cableMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.85, roughness: 0.2 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(22, 0.75, len), deckMat);
    deck.position.set(bridgeX, 0.35, zMid); deck.receiveShadow = true; deck.castShadow = true;
    grp.add(deck);

    [-0.18, 0.18].forEach(dx => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, len), yellowMat);
      line.position.set(bridgeX + dx, 0.74, zMid);
      grp.add(line);
    });
    [-10.6, 10.6].forEach(rx => {
      const barrier = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.05, len), railMat);
      barrier.position.set(bridgeX + rx, 1.15, zMid);
      grp.add(barrier);
    });

    const pylonSpan = len * 0.28;
    [zMid - pylonSpan, zMid + pylonSpan].forEach(pz => {
      const pylonH = 56;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(26, 4.0, 9), new THREE.MeshStandardMaterial({ color: 0x64748b }));
      pier.position.set(bridgeX, -1.2, pz);
      grp.add(pier);

      [-1, 1].forEach(side => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(2.1, pylonH, 3.2), pylonMat);
        leg.position.set(bridgeX + side * 12.2, pylonH * 0.48, pz);
        leg.rotation.z = side * -0.13;
        leg.castShadow = true;
        grp.add(leg);

        const topPos = new THREE.Vector3(bridgeX + side * 15.6, pylonH * 0.92, pz);
        for (let k = -4; k <= 4; k++) {
          if (k === 0) continue;
          const deckPos = new THREE.Vector3(bridgeX + side * 10.3, 0.9, pz + k * 7.0);
          const vec = new THREE.Vector3().subVectors(deckPos, topPos);
          const cableLen = vec.length();
          const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, cableLen, 6), cableMat);
          cable.position.copy(topPos).add(deckPos).multiplyScalar(0.5);
          cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec.normalize());
          grp.add(cable);
        }
      });

      const beam = new THREE.Mesh(new THREE.BoxGeometry(29, 2.2, 2.6), pylonMat);
      beam.position.set(bridgeX, pylonH * 0.74, pz);
      grp.add(beam);
    });

    const can = document.createElement('canvas'); can.width = 512; can.height = 192;
    const ctx = can.getContext('2d');
    ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, 496, 176);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px Arial'; ctx.textAlign = 'center';
    ctx.fillText(labelTitle, 256, 70);
    ctx.font = 'bold 24px Arial';
    ctx.fillText(labelSub, 256, 128);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.6), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(can) }));
    sign.position.set(bridgeX - 13.5, 4.4, zStart - 5);
    sign.rotation.y = Math.PI;
    grp.add(sign);

    scene.add(grp);
  }

  function buildSeaAndTerrain(scene) {
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.18, metalness: 0.65 });
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.92 });
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.85 });

    // Огромная суша Приморского края
    const land = new THREE.Mesh(new THREE.BoxGeometry(1600, 0.4, 1800), groundMat);
    land.position.set(220, -0.36, 0); land.receiveShadow = true;
    scene.add(land);

    // Амурский залив (Западнее города и Эгершельда)
    const amurBay = new THREE.Mesh(new THREE.BoxGeometry(400, 0.45, 1600), waterMat);
    amurBay.position.set(-310, -0.30, -50);
    scene.add(amurBay);

    // Бухта Золотой Рог (между Центром и Чуркином, x > 10 .. 360, z = 165..275)
    const zolotoyRog = new THREE.Mesh(new THREE.BoxGeometry(360, 0.48, 106), waterMat);
    zolotoyRog.position.set(185, -0.28, 220);
    scene.add(zolotoyRog);

    // Пролив Босфор Восточный (между Чуркином и о. Русский, z = 445..555)
    const bosporus = new THREE.Mesh(new THREE.BoxGeometry(780, 0.48, 106), waterMat);
    bosporus.position.set(180, -0.28, 500);
    scene.add(bosporus);

    // Уссурийский залив и песчаный пляж бухты Лазурная (Шамора, x = 580..850, z = -450..-150)
    const ussuriBay = new THREE.Mesh(new THREE.BoxGeometry(320, 0.48, 900), waterMat);
    ussuriBay.position.set(740, -0.28, -220);
    const shamoraBeach = new THREE.Mesh(new THREE.BoxGeometry(38, 0.35, 160), sandMat);
    shamoraBeach.position.set(565, -0.15, -310);
    scene.add(ussuriBay, shamoraBeach);
  }

  function init(world) {
    if (!world || !world.scene) return;
    const { scene, worldBounds } = world;
    if (worldBounds) {
      worldBounds.minX = -150; worldBounds.maxX = 640;
      worldBounds.minZ = -680; worldBounds.maxZ = 720;
    }

    buildSeaAndTerrain(scene);

    // 1. Главная магистраль Центр (ул. Светланская, z = 41)
    buildRoad(scene, -45, 41, 410, 41, 24, true);

    // 2. Полуостров Эгершельд (x = -45, от Светланской на юг до Маяка Токаревского z = 340)
    buildRoad(scene, -45, 41, -45, 340, 18, true);
    buildIntersection(scene, -45, 41);

    // 3. Океанский проспект и ось Севера (x = 120, от z = 155 до Аэропорта Кневичи z = -620)
    buildRoad(scene, 120, -620, 120, 155, 22, true);
    buildIntersection(scene, 120, 41);
    buildIntersection(scene, 120, -140);
    buildIntersection(scene, 120, -340);

    // Поперечные улицы центра и севера
    buildRoad(scene, 120, -140, 410, -140, 20, true); // Ул. Нейбута / Выселковая
    buildRoad(scene, 120, -340, 555, -340, 20, false); // Трасса на Шамору и Tigre de Cristal

    // 4. Магистраль на Золотой мост и Чуркин (x = 240, z = -140 -> z = 435)
    buildRoad(scene, 240, -140, 240, 165, 22, true);
    buildIntersection(scene, 240, 41);
    buildIntersection(scene, 240, -140);
    buildCableStayedBridge(scene, 240, 165, 275, 0xf8fafc, 'ЗОЛОТОЙ МОСТ', 'ЧУРКИН • ПАТРОКЛ • О. РУССКИЙ');
    buildRoad(scene, 240, 275, 240, 435, 22, true);
    buildRoad(scene, 120, 360, 410, 360, 20, true); // Ул. Калинина / Патрокл
    buildIntersection(scene, 240, 360);

    // 5. Скоростная объездная трасса «Седанка — Патрокл» (x = 410, z = -460 -> z = 360, БЕЗ светофоров!)
    buildRoad(scene, 410, -460, 410, 360, 24, false);
    buildRoad(scene, 120, -460, 410, -460, 22, false); // Развязка Седанка

    // 6. Русский мост (x = 120, z = 445 -> 555) -> ДВФУ, ТГМУ и Тайга с Воинской частью
    buildRoad(scene, 120, 360, 120, 445, 22, true);
    buildCableStayedBridge(scene, 120, 445, 555, 0x38bdf8, 'РУССКИЙ МОСТ', 'КАМПУС ДВФУ • ТГМУ • ТАЙГА');
    buildRoad(scene, 120, 555, 120, 680, 20, false);
    buildRoad(scene, 40, 610, 260, 610, 18, false);
  }

  function getSignalPhase() {
    const cycle = ((VLState.gameMinutes || 0) * 2.0) % 28;
    if (cycle < 11) return { X: 'green', Z: 'red' };
    if (cycle < 14) return { X: 'yellow', Z: 'red' };
    if (cycle < 25) return { X: 'red', Z: 'green' };
    return { X: 'red', Z: 'yellow' };
  }

  function update(dt, world) {
    if (fineCooldown > 0) fineCooldown -= dt;
    const phase = getSignalPhase();

    for (let i = 0; i < trafficLights.length; i++) {
      const tl = trafficLights[i];
      const st = phase[tl.axis];
      tl.rMat.emissiveIntensity = st === 'red' ? 1.6 : 0;
      tl.yMat.emissiveIntensity = st === 'yellow' ? 1.6 : 0;
      tl.gMat.emissiveIntensity = st === 'green' ? 1.6 : 0;
    }

    if (VLState.inVehicle && world && world.player && fineCooldown <= 0) {
      const px = world.player.position.x, pz = world.player.position.z;
      const spd = VLState.vehicle ? Math.abs(VLState.vehicle.speed) : 0;
      for (let i = 0; i < intersections.length; i++) {
        const it = intersections[i];
        if (Math.abs(pz - it.z) < 11 && Math.abs(px - it.x) < 13 && spd > 2.0 && phase.X === 'red') {
          fineCooldown = 8.0;
          VLState.cash = Math.max(0, VLState.cash - 1000);
          VLHud.addChatMessage('[Камера ГИБДД] Штраф 1 000 ₽ за проезд на красный сигнал светофора!', '#f87171');
        } else if (Math.abs(px - it.x) < 11 && Math.abs(pz - it.z) < 13 && spd > 2.0 && phase.Z === 'red') {
          fineCooldown = 8.0;
          VLState.cash = Math.max(0, VLState.cash - 1000);
          VLHud.addChatMessage('[Камера ГИБДД] Штраф 1 000 ₽ за проезд на красный сигнал светофора!', '#f87171');
        }
      }
    }
  }

  return { init, update, getSignalPhase, intersections };
})();

