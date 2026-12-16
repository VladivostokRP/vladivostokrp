// city_roads_bridge_3d.js — Дорожная сеть, тротуары, зебры, светофоры со штрафами и Золотой мост к ДВФУ/ТГМУ
window.VLCityRoads = (function() {
  const trafficLights = [];
  const intersections = [];
  let fineCooldown = 0;

  function buildRoadSegment(scene, x1, z1, x2, z2, width) {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
    const angle = Math.atan2(dx, dz);

    const grp = new THREE.Group();
    const roadMat = new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(Math.max(2, Math.round(len / 8)), 4));
    const walkMat = new THREE.MeshStandardMaterial(VLTextures.createCobbleSet(Math.max(2, Math.round(len / 4)), 2));
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.7 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });

    const road = new THREE.Mesh(new THREE.BoxGeometry(width, 0.22, len), roadMat);
    road.position.y = -0.09; road.receiveShadow = true;
    grp.add(road);

    // Тротуары и бордюры по обеим сторонам дороги
    const walkW = 4.2;
    [-1, 1].forEach(side => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, len), curbMat);
      curb.position.set(side * (width * 0.5 + 0.16), 0.02, 0);
      const walk = new THREE.Mesh(new THREE.BoxGeometry(walkW, 0.30, len), walkMat);
      walk.position.set(side * (width * 0.5 + 0.32 + walkW * 0.5), 0.0, 0);
      walk.receiveShadow = true;
      grp.add(curb, walk);
    });

    // Двойная сплошная по центру
    [-0.2, 0.2].forEach(off => {
      const dbl = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.02, len - 6), yellowMat);
      dbl.position.set(off, 0.03, 0);
      grp.add(dbl);
    });

    // Прерывистая разметка полос
    const laneOffsets = width >= 22 ? [-7.5, -3.8, 3.8, 7.5] : [-4.2, 4.2];
    laneOffsets.forEach(lx => {
      for (let p = -len * 0.5 + 6; p <= len * 0.5 - 6; p += 7.5) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.02, 3.4), whiteMat);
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
    for (let x = -width * 0.5 + 1.2; x <= width * 0.5 - 1.2; x += 1.4) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.025, 3.8), whiteMat);
      stripe.position.set(x, 0.035, 0);
      g.add(stripe);
    }
    g.position.set(cx, 0, cz);
    g.rotation.y = rotY;
    scene.add(g);
  }

  function createTrafficLightPole(scene, x, z, rotY, groupAxis) {
    const g = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.35 });
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.6 });

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 5.8, 12), metal);
    pole.position.y = 2.9; pole.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 4.2), metal);
    arm.position.set(0, 5.65, 2.0);
    g.add(pole, arm);

    function makeSignalHead(px, py, pz, ry) {
      const head = new THREE.Group();
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.05, 0.32), boxMat);
      const rMat = new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0xef4444, emissiveIntensity: 0 });
      const yMat = new THREE.MeshStandardMaterial({ color: 0x422006, emissive: 0xfacc15, emissiveIntensity: 0 });
      const gMat = new THREE.MeshStandardMaterial({ color: 0x052e16, emissive: 0x22c55e, emissiveIntensity: 0 });

      const rL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), rMat); rL.position.set(0, 0.31, 0.14);
      const yL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), yMat); yL.position.set(0, 0.0, 0.14);
      const gL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), gMat); gL.position.set(0, -0.31, 0.14);

      head.add(housing, rL, yL, gL);
      head.position.set(px, py, pz);
      head.rotation.y = ry;
      g.add(head);
      trafficLights.push({ rMat, yMat, gMat, groupAxis });
    }

    makeSignalHead(0, 3.6, 0.22, 0);
    makeSignalHead(0, 5.3, 3.6, 0);

    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
  }


  function buildIntersection(scene, cx, cz) {
    const roadMat = new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(4, 4));
    const pad = new THREE.Mesh(new THREE.BoxGeometry(28, 0.225, 28), roadMat);
    pad.position.set(cx, -0.088, cz); pad.receiveShadow = true;
    scene.add(pad);

    // 4 пешеходных перехода по периметру перекрёстка
    buildCrosswalk(scene, cx, cz - 15.8, 22, 0);
    buildCrosswalk(scene, cx, cz + 15.8, 22, 0);
    buildCrosswalk(scene, cx - 15.8, cz, 22, Math.PI / 2);
    buildCrosswalk(scene, cx + 15.8, cz, 22, Math.PI / 2);

    // 4 светофора (ось X и ось Z работают в противофазе)
    createTrafficLightPole(scene, cx - 13.5, cz + 13.5, Math.PI * 0.5, 'X');
    createTrafficLightPole(scene, cx + 13.5, cz - 13.5, -Math.PI * 0.5, 'X');
    createTrafficLightPole(scene, cx - 13.5, cz - 13.5, 0, 'Z');
    createTrafficLightPole(scene, cx + 13.5, cz + 13.5, Math.PI, 'Z');

    intersections.push({ x: cx, z: cz, lastCrossSideX: 0, lastCrossSideZ: 0 });
  }

  function buildGoldenBridge(scene) {
    const bridgeX = 240;
    const zStart = 155, zEnd = 285;
    const bridgeLen = zEnd - zStart;
    const zMid = (zStart + zEnd) * 0.5;

    // Водная гладь бухты Золотой Рог
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0369a1, roughness: 0.18, metalness: 0.65
    });
    const bay = new THREE.Mesh(new THREE.BoxGeometry(680, 0.4, 108), waterMat);
    bay.position.set(180, -0.45, zMid);
    scene.add(bay);

    // Бетонные набережные берегов бухты
    const quayMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    [zStart + 8, zEnd - 8].forEach(qz => {
      const quay = new THREE.Mesh(new THREE.BoxGeometry(680, 1.2, 4), quayMat);
      quay.position.set(180, -0.2, qz);
      scene.add(quay);
    });

    const bridgeGrp = new THREE.Group();
    const deckMat = new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(6, 28));
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.15 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.3 });
    const cableMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.85, roughness: 0.25 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });

    // Полотно моста (чуть приподнято с плавными заездами)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(22, 0.75, bridgeLen), deckMat);
    deck.position.set(bridgeX, 0.35, zMid); deck.receiveShadow = true; deck.castShadow = true;
    bridgeGrp.add(deck);

    // Двойная сплошная и отбойники моста
    [-0.18, 0.18].forEach(dx => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, bridgeLen), yellowMat);
      line.position.set(bridgeX + dx, 0.74, zMid);
      bridgeGrp.add(line);
    });
    [-10.6, 10.6].forEach(rx => {
      const barrier = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.05, bridgeLen), railMat);
      barrier.position.set(bridgeX + rx, 1.15, zMid);
      bridgeGrp.add(barrier);
    });


    // Два легендарных V-образных пилона Золотого моста и ванты
    [zMid - 34, zMid + 34].forEach(pz => {
      const pylonH = 54;
      // Фундаментная опора в воде
      const pier = new THREE.Mesh(new THREE.BoxGeometry(26, 4.0, 9), quayMat);
      pier.position.set(bridgeX, -1.2, pz);
      bridgeGrp.add(pier);

      // Левая и правая наклонные ноги V-образного пилона
      [-1, 1].forEach(side => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(2.1, pylonH, 3.2), pylonMat);
        leg.position.set(bridgeX + side * 12.2, pylonH * 0.48, pz);
        leg.rotation.z = side * -0.14;
        leg.castShadow = true;
        bridgeGrp.add(leg);

        // Стальные ванты, веером расходящиеся от вершины пилона к полотну моста
        const topPos = new THREE.Vector3(bridgeX + side * 15.8, pylonH * 0.92, pz);
        for (let k = -4; k <= 4; k++) {
          if (k === 0) continue;
          const deckPos = new THREE.Vector3(bridgeX + side * 10.3, 0.9, pz + k * 7.2);
          const vec = new THREE.Vector3().subVectors(deckPos, topPos);
          const cableLen = vec.length();
          const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, cableLen, 6), cableMat);
          cable.position.copy(topPos).add(deckPos).multiplyScalar(0.5);
          cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec.normalize());
          bridgeGrp.add(cable);
        }
      });

      // Верхняя перемычка пилона
      const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(29, 2.2, 2.6), pylonMat);
      crossBeam.position.set(bridgeX, pylonH * 0.74, pz);
      bridgeGrp.add(crossBeam);
    });

    // Дорожные указатели перед заездом на Золотой мост
    const signCan = document.createElement('canvas'); signCan.width = 512; signCan.height = 192;
    const sctx = signCan.getContext('2d');
    sctx.fillStyle = '#0284c7'; sctx.fillRect(0, 0, 512, 192);
    sctx.strokeStyle = '#ffffff'; sctx.lineWidth = 8; sctx.strokeRect(8, 8, 496, 176);
    sctx.fillStyle = '#ffffff'; sctx.font = 'bold 34px Arial'; sctx.textAlign = 'center';
    sctx.fillText('ЗОЛОТОЙ МОСТ', 256, 68);
    sctx.font = 'bold 26px Arial';
    sctx.fillText('ДВФУ • ТГМУ (МЕД. УНИВЕР)', 256, 128);
    const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 2.5), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(signCan) }));
    signMesh.position.set(bridgeX - 13.5, 4.4, zStart - 6);
    signMesh.rotation.y = Math.PI;
    bridgeGrp.add(signMesh);

    scene.add(bridgeGrp);
  }


  function init(world) {
    if (!world || !world.scene) return;
    const { scene, worldBounds } = world;
    if (worldBounds) {
      worldBounds.minX = -130; worldBounds.maxX = 390;
      worldBounds.minZ = -130; worldBounds.maxZ = 420;
    }

    // 1. Продолжение центральной магистрали (Привокзальная -> Светланская -> Золотой мост)
    buildRoadSegment(scene, 145, 41, 340, 41, 24);

    // 2. Проспект Госструктур, ТЦ и жилых кварталов (x = 120, от z = -110 до z = 150)
    buildRoadSegment(scene, 120, -110, 120, 27, 22);
    buildRoadSegment(scene, 120, 55, 120, 150, 22);
    buildIntersection(scene, 120, 41);

    // 3. Северная объездная улица (ТЦ Седанка, ТЦ Море, Небоскрёбы, ТК) на z = -110
    buildRoadSegment(scene, -60, -110, 240, -110, 20);
    buildIntersection(scene, 120, -110);

    // 4. Магистраль на Золотой мост (x = 240, z = -110 -> z = 155)
    buildRoadSegment(scene, 240, -110, 240, 27, 22);
    buildRoadSegment(scene, 240, 55, 240, 155, 22);
    buildIntersection(scene, 240, 41);

    // 5. Золотой мост через бухту (z = 155 -> 285) и трасса кампусов ДВФУ / ТГМУ (z = 285 -> 395)
    buildGoldenBridge(scene);
    buildRoadSegment(scene, 240, 285, 240, 395, 22);
    buildRoadSegment(scene, 110, 340, 360, 340, 20);
    buildIntersection(scene, 240, 340);
  }

  function getSignalPhase() {
    // Полный цикл 28 секунд: 0..11 зелёный X, 11..14 жёлтый, 14..25 зелёный Z, 25..28 жёлтый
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
      const st = phase[tl.groupAxis];
      tl.rMat.emissiveIntensity = st === 'red' ? 1.6 : 0;
      tl.yMat.emissiveIntensity = st === 'yellow' ? 1.6 : 0;
      tl.gMat.emissiveIntensity = st === 'green' ? 1.6 : 0;
    }

    // Проверка проезда на красный сигнал светофора игроком на транспорте
    if (VLState.inVehicle && world && world.player && fineCooldown <= 0) {
      const px = world.player.position.x, pz = world.player.position.z;
      const spd = VLState.vehicle ? Math.abs(VLState.vehicle.speed) : 0;
      for (let i = 0; i < intersections.length; i++) {
        const it = intersections[i];
        const nearZ = Math.abs(pz - it.z) < 12;
        const nearX = Math.abs(px - it.x) < 12;
        if (nearZ && Math.abs(px - it.x) < 14 && spd > 2.0 && phase.X === 'red') {
          fineCooldown = 8.0;
          VLState.cash = Math.max(0, VLState.cash - 1000);
          VLHud.addChatMessage('[Камера ГИБДД] Штраф 1 000 ₽ за проезд перекрёстка на запрещающий красный сигнал!', '#f87171');
        } else if (nearX && Math.abs(pz - it.z) < 14 && spd > 2.0 && phase.Z === 'red') {
          fineCooldown = 8.0;
          VLState.cash = Math.max(0, VLState.cash - 1000);
          VLHud.addChatMessage('[Камера ГИБДД] Штраф 1 000 ₽ за проезд перекрёстка на запрещающий красный сигнал!', '#f87171');
        }
      }
    }
  }

  return { init, update, getSignalPhase, intersections };
})();



