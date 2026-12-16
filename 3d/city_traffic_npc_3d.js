// city_traffic_npc_3d.js — Живой автотрафик по маршрутам со светофорами и ДТП + сезонные пешеходы с социальными сценками
window.VLCityTraffic = (function() {
  const vehicles = [];
  const walkers = [];
  const socialPairs = [];
  let accidentObj = null;
  let accidentTimer = 45;

  // Замкнутые маршруты движения по полосам дорог Большого Владивостока
  const ROUTES = [
    // Маршрут 1: Светланская -> Золотой мост -> Чуркин -> Объездная Седанка-Патрокл -> Седанка -> Океанский пр.
    [
      { x: -35, z: 45 }, { x: 115, z: 45 }, { x: 235, z: 45 },
      { x: 235, z: 165 }, { x: 235, z: 275 }, { x: 235, z: 364 },
      { x: 405, z: 364 }, { x: 405, z: -455 }, { x: 125, z: -455 },
      { x: 125, z: -140 }, { x: 125, z: 37 }, { x: -35, z: 37 }
    ],
    // Маршрут 2: Океанский пр. -> Вторая Речка -> Угловое/Артём -> Объездная -> Светланская
    [
      { x: 115, z: 145 }, { x: 115, z: -140 }, { x: 115, z: -455 },
      { x: 115, z: -580 }, { x: 125, z: -580 }, { x: 125, z: -465 },
      { x: 415, z: -465 }, { x: 415, z: 45 }, { x: 125, z: 45 }, { x: 125, z: 145 }
    ],
    // Маршрут 3: Чуркин -> Русский мост -> Кампус ДВФУ -> ТГМУ -> обратно
    [
      { x: 235, z: 356 }, { x: 115, z: 356 }, { x: 115, z: 445 },
      { x: 115, z: 555 }, { x: 115, z: 655 }, { x: 125, z: 655 },
      { x: 125, z: 555 }, { x: 125, z: 445 }, { x: 125, z: 364 }, { x: 235, z: 364 }
    ]
  ];

  function buildTrafficCar(colorHex, isBus) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28, metalness: 0.45 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.85 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 0 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0xef4444, emissiveIntensity: 0.7 });

    const w = isBus ? 2.45 : 1.95;
    const h = isBus ? 2.35 : 0.78;
    const len = isBus ? 8.2 : 4.35;

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), bodyMat);
    chassis.position.y = isBus ? 1.55 : 0.62; chassis.castShadow = true;
    g.add(chassis);

    if (!isBus) {
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.68, 2.25), glassMat);
      cabin.position.set(0, 1.32, -0.15); cabin.castShadow = true;
      g.add(cabin);
    }

    const fz = len * 0.5 + 0.02;
    [-w * 0.34, w * 0.34].forEach(lx => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.05), headMat);
      hl.position.set(lx, 0.68, fz);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.05), tailMat);
      tl.position.set(lx, 0.68, -fz);
      g.add(hl, tl);
    });

    const wz = isBus ? 2.7 : 1.38;
    [[-w * 0.5, wz], [w * 0.5, wz], [-w * 0.5, -wz], [w * 0.5, -wz]].forEach(([wx, pz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.26, 12), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.38, pz);
      g.add(wheel);
    });

    return { group: g, headMat, tailMat };
  }

  function spawnTrafficFleet(scene) {
    const palette = [0xf8fafc, 0x0f172a, 0x64748b, 0xdc2626, 0x0284c7, 0xeab308, 0x16a34a, 0x94a3b8];
    ROUTES.forEach((route, rIdx) => {
      const count = rIdx === 0 ? 5 : 4;
      for (let i = 0; i < count; i++) {
        const startIdx = (i * 2) % route.length;
        const nextIdx = (startIdx + 1) % route.length;
        const pA = route[startIdx], pB = route[nextIdx];
        const t = (i % 2) * 0.45;
        const isBus = (rIdx === 1 && i === 0);
        const mesh = buildTrafficCar(isBus ? 0xf59e0b : palette[(rIdx * 5 + i) % palette.length], isBus);
        mesh.group.position.set(pA.x + (pB.x - pA.x) * t, 0, pA.z + (pB.z - pA.z) * t);
        mesh.group.rotation.y = Math.atan2(pB.x - pA.x, pB.z - pA.z);
        scene.add(mesh.group);
        vehicles.push({
          mesh, route, wpIdx: nextIdx,
          speed: 0, maxSpeed: isBus ? 10.5 : (12.5 + (i % 3) * 1.8)
        });
      }
    });
  }

  function isBlockedByRedLight(carPos, moveAngle) {
    if (!window.VLCityRoads) return false;
    const phase = window.VLCityRoads.getSignalPhase();
    const list = window.VLCityRoads.intersections || [];
    const dirX = Math.sin(moveAngle), dirZ = Math.cos(moveAngle);

    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      const toX = it.x - carPos.x, toZ = it.z - carPos.z;
      const dist = Math.hypot(toX, toZ);
      if (dist > 14 && dist < 24) {
        const dot = (toX * dirX + toZ * dirZ) / dist;
        if (dot > 0.85) {
          const movingAlongX = Math.abs(dirX) > Math.abs(dirZ);
          const sig = movingAlongX ? phase.X : phase.Z;
          if (sig === 'red' || sig === 'yellow') return true;
        }
      }
    }
    return false;
  }

  function isBlockedAhead(car, playerPos) {
    const pos = car.mesh.group.position;
    const dirX = Math.sin(car.mesh.group.rotation.y);
    const dirZ = Math.cos(car.mesh.group.rotation.y);

    if (playerPos) {
      const px = playerPos.x - pos.x, pz = playerPos.z - pos.z;
      const pd = Math.hypot(px, pz);
      if (pd < 8.5 && (px * dirX + pz * dirZ) / (pd || 1) > 0.82) return true;
    }

    for (let i = 0; i < vehicles.length; i++) {
      const other = vehicles[i];
      if (other === car) continue;
      const ox = other.mesh.group.position.x - pos.x;
      const oz = other.mesh.group.position.z - pos.z;
      const od = Math.hypot(ox, oz);
      if (od < 9.5 && (ox * dirX + oz * dirZ) / (od || 1) > 0.86) return true;
    }
    return false;
  }

  // Редкие динамические ДТП на перекрёстках города (с аварийкой и знаком)
  function spawnRandomAccident(scene) {
    if (accidentObj) return;
    const spots = [
      { x: 120, z: 41, label: 'Перекрёсток Светланская / Океанский пр.' },
      { x: 240, z: 41, label: 'Съезд на Золотой мост' },
      { x: 120, z: -140, label: 'Район Первой Речки' }
    ];
    const sp = spots[Math.floor(Math.random() * spots.length)];
    const grp = new THREE.Group();

    const c1 = buildTrafficCar(0xdc2626, false);
    c1.group.position.set(sp.x - 2.2, 0, sp.z + 1.5); c1.group.rotation.y = 0.45;
    const c2 = buildTrafficCar(0xf8fafc, false);
    c2.group.position.set(sp.x + 1.6, 0, sp.z + 2.4); c2.group.rotation.y = -1.15;

    // Красный треугольник аварийной остановки
    const tri = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.7, 3),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.0 })
    );
    tri.position.set(sp.x - 6.5, 0.35, sp.z + 3.2);

    grp.add(c1.group, c2.group, tri);
    scene.add(grp);
    accidentObj = { group: grp, timer: 95, c1, c2 };
    VLHud.addChatMessage(`[ДПС 112] Внимание! Зафиксировано ДТП: ${sp.label}.`, '#facc15');
  }

  function applySeasonalClothing(rig, seed) {
    const sKey = window.VLClimate ? window.VLClimate.getState().seasonKey : 'winter';
    const winterTops = [0x1e293b, 0x0f172a, 0x1e3a8a, 0x7f1d1d, 0x14532d];
    const summerTops = [0xf8fafc, 0x38bdf8, 0xfacc15, 0xf97316, 0x4ade80];
    const autumnTops = [0x78350f, 0x9a3412, 0x334155, 0x475569, 0x854d0e];

    if (sKey === 'winter') {
      rig.mats.top.color.setHex(winterTops[seed % winterTops.length]);
      rig.mats.pants.color.setHex(0x09090b);
    } else if (sKey === 'summer') {
      rig.mats.top.color.setHex(summerTops[seed % summerTops.length]);
      rig.mats.pants.color.setHex(0x1e3a8a);
    } else {
      rig.mats.top.color.setHex(autumnTops[seed % autumnTops.length]);
      rig.mats.pants.color.setHex(0x18181b);
    }
  }

  // Живые пешеходы на тротуарах + пары, которые обнимаются или спорят
  function spawnPedestrians(scene) {
    const sidewalkLoops = [
      // Привокзальная площадь и Светланская
      [{ x: -34, z: 22 }, { x: 8, z: 22 }, { x: 102, z: 24 }, { x: 102, z: -120 }, { x: 102, z: 24 }, { x: 8, z: 22 }],
      // Океанский проспект (Правительство — Банк)
      [{ x: 138, z: -80 }, { x: 138, z: 140 }, { x: 138, z: -80 }],
      // Спортивная набережная и Эгершельд
      [{ x: -62, z: 55 }, { x: -62, z: 240 }, { x: -62, z: 55 }],
      // Чуркин (Калина Молл) и Кампус ДВФУ
      [{ x: 145, z: 342 }, { x: 222, z: 342 }, { x: 145, z: 342 }],
      [{ x: 145, z: 602 }, { x: 235, z: 602 }, { x: 145, z: 602 }]
    ];

    sidewalkLoops.forEach((loop, lIdx) => {
      for (let i = 0; i < 3; i++) {
        const rig = VLPlayerRig.createCharacter();
        const seed = lIdx * 4 + i;
        applySeasonalClothing(rig, seed);
        const start = loop[i % loop.length];
        rig.root.position.set(start.x + (i - 1) * 1.4, 0, start.z);
        scene.add(rig.root);
        walkers.push({ rig, loop, wpIdx: (i + 1) % loop.length, speed: 1.45 + (i % 3) * 0.22, seed });
      }
    });

    // Социальные сценки на тротуарах и набережных: объятия, тёплое общение и бурные споры
    const scenesCfg = [
      { x: -24, z: 14, mode: 'hug' },       // Обнимаются на Привокзальной площади
      { x: -72, z: 98, mode: 'hug' },       // Обнимаются на Спортивной набережной
      { x: 138, z: 12, mode: 'argue' },     // Спорят/ссорятся у Правительства
      { x: 282, z: 142, mode: 'hug' },      // Обнимаются на Набережной Цесаревича
      { x: 185, z: 600, mode: 'argue' }     // Спорят студенты у ДВФУ
    ];

    scenesCfg.forEach((sc, idx) => {
      const p1 = VLPlayerRig.createCharacter();
      const p2 = VLPlayerRig.createCharacter();
      applySeasonalClothing(p1, idx * 2 + 1);
      applySeasonalClothing(p2, idx * 2 + 2);

      const gap = sc.mode === 'hug' ? 0.34 : 0.88;
      p1.root.position.set(sc.x - gap * 0.5, 0, sc.z);
      p1.root.rotation.y = Math.PI / 2;
      p2.root.position.set(sc.x + gap * 0.5, 0, sc.z);
      p2.root.rotation.y = -Math.PI / 2;

      scene.add(p1.root, p2.root);
      socialPairs.push({ p1, p2, mode: sc.mode, phase: idx * 1.3 });
    });
  }

  function init(world) {
    if (!world || !world.scene) return;
    spawnTrafficFleet(world.scene);
    spawnPedestrians(world.scene);
  }

  function updateSocialPairs(dt) {
    for (let i = 0; i < socialPairs.length; i++) {
      const sp = socialPairs[i];
      sp.phase += dt;
      sp.p1.update(dt, { isMoving: false, isSprinting: false, isCrouching: false });
      sp.p2.update(dt, { isMoving: false, isSprinting: false, isCrouching: false });

      if (sp.mode === 'hug') {
        // Нежные объятия: руки обхватывают плечи/спину партнёра, лёгкое покачивание
        const sway = Math.sin(sp.phase * 1.6) * 0.05;
        sp.p1.spine.rotation.z = sway;
        sp.p2.spine.rotation.z = -sway;
        sp.p1.leftArm.shoulder.rotation.set(-1.15, -0.45, -0.25);
        sp.p1.leftArm.elbow.rotation.x = -1.25;
        sp.p1.rightArm.shoulder.rotation.set(-1.15, 0.45, 0.25);
        sp.p1.rightArm.elbow.rotation.x = -1.25;

        sp.p2.leftArm.shoulder.rotation.set(-1.15, -0.45, -0.25);
        sp.p2.leftArm.elbow.rotation.x = -1.25;
        sp.p2.rightArm.shoulder.rotation.set(-1.15, 0.45, 0.25);
        sp.p2.rightArm.elbow.rotation.x = -1.25;
      } else {
        // Эмоциональный спор/ссора на тротуаре с активной жестикуляцией
        const g1 = Math.sin(sp.phase * 6.5);
        const g2 = Math.cos(sp.phase * 5.8);
        sp.p1.rightArm.shoulder.rotation.set(-1.1 + g1 * 0.45, 0.2, 0.25);
        sp.p1.rightArm.elbow.rotation.x = -0.85 + g1 * 0.4;
        sp.p1.head.rotation.y = Math.sin(sp.phase * 8) * 0.22;

        sp.p2.leftArm.shoulder.rotation.set(-1.1 + g2 * 0.45, -0.2, -0.25);
        sp.p2.leftArm.elbow.rotation.x = -0.85 - g2 * 0.4;
        sp.p2.head.rotation.x = Math.sin(sp.phase * 7) * 0.18;
      }
    }
  }

  let lastSeasonRefresh = '';

  function update(dt, world) {
    if (!world || !world.scene) return;
    const playerPos = world.player ? world.player.position : null;

    // Определяем, ночь ли сейчас (для автоматического включения фар машин)
    const mins = ((Math.floor(VLState.gameMinutes || 540) % 1440) + 1440) % 1440;
    const hr = mins / 60;
    const isNight = (hr < 6.5 || hr > 19.5);

    // 1. Обновление автотрафика по маршрутам
    for (let i = 0; i < vehicles.length; i++) {
      const car = vehicles[i];
      const tgt = car.route[car.wpIdx];
      const pos = car.mesh.group.position;
      const dx = tgt.x - pos.x, dz = tgt.z - pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 3.2) {
        car.wpIdx = (car.wpIdx + 1) % car.route.length;
        continue;
      }

      const desiredYaw = Math.atan2(dx, dz);
      let diff = desiredYaw - car.mesh.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      car.mesh.group.rotation.y += diff * Math.min(1, dt * 5.5);

      const mustStop = isBlockedByRedLight(pos, car.mesh.group.rotation.y) || isBlockedAhead(car, playerPos);
      const targetSpd = mustStop ? 0 : (Math.abs(diff) > 0.45 ? car.maxSpeed * 0.55 : car.maxSpeed);
      car.speed += (targetSpd - car.speed) * Math.min(1, dt * (mustStop ? 7.5 : 3.2));

      pos.x += Math.sin(car.mesh.group.rotation.y) * car.speed * dt;
      pos.z += Math.cos(car.mesh.group.rotation.y) * car.speed * dt;
      car.mesh.headMat.emissiveIntensity = isNight ? 1.5 : 0;
    }

    // 2. Случайные ДТП на дорогах
    accidentTimer -= dt;
    if (accidentTimer <= 0 && !accidentObj) {
      spawnRandomAccident(world.scene);
      accidentTimer = 160;
    }
    if (accidentObj) {
      accidentObj.timer -= dt;
      const blink = Math.floor(accidentObj.timer * 4) % 2 === 0 ? 1.5 : 0.1;
      accidentObj.c1.tailMat.emissiveIntensity = blink;
      accidentObj.c2.tailMat.emissiveIntensity = blink;
      if (accidentObj.timer <= 0) {
        world.scene.remove(accidentObj.group);
        accidentObj = null;
      }
    }

    // 3. Обновление пешеходов на тротуарах и смена сезонной одежды
    const curSeason = window.VLClimate ? window.VLClimate.getState().seasonKey : 'winter';
    const seasonChanged = curSeason !== lastSeasonRefresh;
    if (seasonChanged) lastSeasonRefresh = curSeason;

    for (let i = 0; i < walkers.length; i++) {
      const w = walkers[i];
      if (seasonChanged) applySeasonalClothing(w.rig, w.seed);
      const tgt = w.loop[w.wpIdx];
      const pos = w.rig.root.position;
      const dx = tgt.x - pos.x, dz = tgt.z - pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.8) {
        w.wpIdx = (w.wpIdx + 1) % w.loop.length;
      } else {
        w.rig.root.rotation.y = Math.atan2(dx, dz);
        pos.x += (dx / dist) * w.speed * dt;
        pos.z += (dz / dist) * w.speed * dt;
      }
      w.rig.update(dt, { isMoving: true, isSprinting: false, isCrouching: false });
    }

    updateSocialPairs(dt);
  }

  return { init, update };
})();
