// station_world_3d.js — Вокзал, 8-полосная дорога, Парковка, Аренда скутеров и 3D-скутер (v5)
(function() {
  const container = document.getElementById('game-container');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x7dd3fc);
  scene.fog = new THREE.FogExp2(0xbae6fd, 0.0035);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 700);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.68));
  const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.38);
  sunLight.position.set(55, 80, 60);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  const d = 80;
  sunLight.shadow.camera.left = -d; sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d; sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const colliders = [];
  function addBoxCollider(cx, cz, width, depth) {
    colliders.push({ minX: cx - width * 0.5, maxX: cx + width * 0.5, minZ: cz - depth * 0.5, maxZ: cz + depth * 0.5 });
  }

  // Привокзальная площадь
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(82, 0.4, 52), new THREE.MeshStandardMaterial(VLTextures.createCobbleSet(24, 16)));
  plaza.position.set(-14, -0.2, 1); plaza.receiveShadow = true; scene.add(plaza);

  // 8-ПОЛОСНЫЙ ПРОСПЕКТ (по 4 полосы в каждую сторону = 28 метров шириной, Z от 27 до 55)
  const roadMat = new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(32, 6));
  const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(240, 0.36, 28), roadMat);
  mainRoad.position.set(10, -0.22, 41); mainRoad.receiveShadow = true; scene.add(mainRoad);

  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
  // Двойная сплошная по центру (Z = 41)
  [-0.22, 0.22].forEach(dz => {
    const dbl = new THREE.Mesh(new THREE.BoxGeometry(240, 0.02, 0.18), yellowMat);
    dbl.position.set(10, -0.03, 41 + dz); scene.add(dbl);
  });
  // Прерывистая разметка 4 полос в каждую сторону
  [-10.5, -7.0, -3.5, 3.5, 7.0, 10.5].forEach(lz => {
    for (let rx = -105; rx <= 125; rx += 7.5) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.02, 0.16), stripeMat);
      dash.position.set(rx, -0.03, 41 + lz); scene.add(dash);
    }
  });

  // ПАРКОВКА РЯДОМ С ВОКЗАЛОМ (справа: X от 28 до 64, Z от -8 до 26) + ВЪЕЗД И ВЫЕЗД НА ПРОСПЕКТ
  const parkingLot = new THREE.Mesh(new THREE.BoxGeometry(36, 0.38, 34), roadMat);
  parkingLot.position.set(46, -0.21, 9); parkingLot.receiveShadow = true; scene.add(parkingLot);

  // Асфальтовые рукава въезда (X=34) и выезда (X=58) с парковки на 8-полосную дорогу
  [34, 58].forEach(gx => {
    const gate = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.37, 6), roadMat);
    gate.position.set(gx, -0.215, 26); gate.receiveShadow = true; scene.add(gate);
  });

  // Ограждение парковки с проёмами для въезда и выезда
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.4 });
  function addFenceSeg(x, z, w, dep) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(w, 0.75, dep), fenceMat);
    f.position.set(x, 0.37, z); f.castShadow = true; scene.add(f);
    addBoxCollider(x, z, w, dep);
  }
  addFenceSeg(46, -8, 36, 0.35);    // Задний борт
  addFenceSeg(28, 9, 0.35, 34);     // Левый борт (от площади)
  addFenceSeg(64, 9, 0.35, 34);     // Правый борт
  addFenceSeg(29.5, 25.8, 3.0, 0.35); // Передний сегмент слева от въезда
  addFenceSeg(46, 25.8, 17.5, 0.35);  // Центральный островок между въездом и выездом
  addFenceSeg(62.5, 25.8, 3.0, 0.35); // Передний сегмент справа от выезда

  // Разметка парковочных мест (2 ряда по 7 мест)
  for (let pz = -4; pz <= 20; pz += 4) {
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.02, 0.16), stripeMat);
    m1.position.set(31.5, -0.01, pz); scene.add(m1);
    const m2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.02, 0.16), stripeMat);
    m2.position.set(60.5, -0.01, pz); scene.add(m2);
  }
  const stationGroup = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial(VLTextures.createStationWallSet(6, 2));
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.42, metalness: 0.25 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.85 });
  const doorWoodMat = new THREE.MeshStandardMaterial(VLTextures.createWoodSet('#451a03'));
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.9 });

  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(46, 11.5, 14), wallMat);
  mainBody.position.set(-14, 5.75, -16); mainBody.castShadow = true; mainBody.receiveShadow = true;
  stationGroup.add(mainBody); addBoxCollider(-14, -16, 46.4, 14.4);

  const centerTower = new THREE.Mesh(new THREE.BoxGeometry(13, 16.5, 15.6), wallMat);
  centerTower.position.set(-14, 8.25, -16); centerTower.castShadow = true;
  stationGroup.add(centerTower); addBoxCollider(-14, -16, 13.4, 16.0);

  const spireRoof = new THREE.Mesh(new THREE.ConeGeometry(9.4, 8.2, 4), roofMat);
  spireRoof.position.set(-14, 20.5, -16); spireRoof.rotation.y = Math.PI / 4; spireRoof.castShadow = true;
  stationGroup.add(spireRoof);

  const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(47.2, 1.5, 15.2), roofMat);
  mainRoof.position.set(-14, 12.1, -16); stationGroup.add(mainRoof);

  [-15.15, -12.85].forEach(dx => {
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 4.7, 0.25), doorWoodMat);
    doorLeaf.position.set(dx, 2.75, -7.82); stationGroup.add(doorLeaf);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.8, 0.28), glassMat);
    doorGlass.position.set(dx, 3.25, -7.82); stationGroup.add(doorGlass);
  });
  scene.add(stationGroup);

  // МАЛЕНЬКАЯ БУДОЧКА «АРЕНДА СКУТЕРОВ» РЯДОМ С ПАРКОВКОЙ (X = 23.5, Z = 18)
  const boothPos = { x: 23.5, z: 18 };
  const booth = new THREE.Group();
  const boothBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 2.4), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }));
  boothBody.position.y = 1.3; boothBody.castShadow = true;
  const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 2.8), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35 }));
  boothRoof.position.y = 2.75; boothRoof.castShadow = true;
  const boothWin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.1, 0.15), glassMat);
  boothWin.position.set(0, 1.55, 1.2);

  // Вывеска на будке «АРЕНДА СКУТЕРОВ»
  const bCan = document.createElement('canvas'); bCan.width = 512; bCan.height = 96;
  const bctx = bCan.getContext('2d');
  bctx.fillStyle = '#0f172a'; bctx.fillRect(0, 0, 512, 96);
  bctx.strokeStyle = '#facc15'; bctx.lineWidth = 6; bctx.strokeRect(4, 4, 504, 88);
  bctx.fillStyle = '#facc15'; bctx.font = 'bold 36px Arial'; bctx.textAlign = 'center';
  bctx.fillText('АРЕНДА СКУТЕРОВ', 256, 60);
  const boothSign = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.52, 0.16), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(bCan) }));
  boothSign.position.set(0, 2.38, 1.22);

  booth.add(boothBody, boothRoof, boothWin, boothSign);
  booth.position.set(boothPos.x, 0, boothPos.z);
  scene.add(booth);
  addBoxCollider(boothPos.x, boothPos.z, 2.9, 2.5);

  // Скамьи и фонари
  const woodBenchMat = new THREE.MeshStandardMaterial(VLTextures.createWoodSet('#92400e'));
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.85 });
  [-28, -18, -8, 2].forEach(bx => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 0.85), woodBenchMat);
    b.position.set(bx, 0.28, 6); b.castShadow = true; scene.add(b);
    addBoxCollider(bx, 6, 3.25, 0.9);
  });
  // Создание детализированного 3D-скутера
  let activeScooter = null;
  let rentDialogOpen = false;
  let rentPromptCooldown = 0;

  function buildScooterMesh() {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.35 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 1.45), bodyMat);
    deck.position.y = 0.34; deck.castShadow = true;
    const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.68), bodyMat);
    rearBody.position.set(0, 0.56, -0.36); rearBody.castShadow = true;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.64), darkMat);
    seat.position.set(0, 0.80, -0.32);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.88, 12), bodyMat);
    stem.position.set(0, 0.72, 0.54); stem.rotation.x = -0.22;
    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.68, 10), chromeMat);
    handleBar.rotation.z = Math.PI / 2; handleBar.position.set(0, 1.12, 0.46);
    const headLight = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 0.8 }));
    headLight.position.set(0, 0.96, 0.64);

    const wGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.16, 18);
    wGeo.rotateZ(Math.PI / 2);
    const fWheel = new THREE.Mesh(wGeo, darkMat); fWheel.position.set(0, 0.22, 0.64);
    const rWheel = new THREE.Mesh(wGeo, darkMat); rWheel.position.set(0, 0.22, -0.58);

    g.add(deck, rearBody, seat, stem, handleBar, headLight, fWheel, rWheel);
    return { group: g, fWheel, rWheel, headLight };
  }

  function spawnRentedScooter() {
    if (activeScooter) scene.remove(activeScooter.mesh.group);
    const mesh = buildScooterMesh();
    mesh.group.position.set(31.5, 0, 16);
    mesh.group.rotation.y = Math.PI;
    scene.add(mesh.group);

    activeScooter = {
      mesh,
      speed: 0,
      steer: 0,
      fuel: 100,
      hp: 100,
      odo: 12.4,
      lightsOn: true,
      turnLeft: false,
      turnRight: false,
      unoccupiedSec: 0 // Таймер простоя: 10 игровых минут = 10 реальных секунд (1 мин = 1 сек)
    };
  }

  // Серая прямоугольная плашка «Арендовать скутер за 150 рублей?» (Жёлтая «Арендовать» + Серая «Выйти»)
  function openScooterRentModal() {
    if (rentDialogOpen || document.getElementById('vl-scooter-modal')) return;
    rentDialogOpen = true;
    VLState.isModalOpen = true;
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();

    const modal = document.createElement('div');
    modal.id = 'vl-scooter-modal';
    modal.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:60;width:390px;max-width:92vw;background:#334155;border:2px solid #64748b;border-radius:10px;padding:18px;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,0.85);text-align:center;';
    modal.innerHTML = `
      <div style="font-size:17px;font-weight:900;margin-bottom:8px;color:#ffffff;">Арендовать скутер за 150 рублей?</div>
      <div style="font-size:12px;color:#cbd5e1;line-height:1.45;margin-bottom:16px;">
        Если вы слезете со скутера, через <b>10 игровых минут</b> он пропадёт.
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <button id="btn-rent-yes" style="padding:10px;border-radius:7px;border:none;background:#facc15;color:#0f172a;font-size:13px;font-weight:900;cursor:pointer;">Арендовать</button>
        <button id="btn-rent-no" style="padding:10px;border-radius:7px;border:none;background:#64748b;color:#ffffff;font-size:13px;font-weight:800;cursor:pointer;">Выйти</button>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('btn-rent-yes').onclick = () => {
      modal.remove();
      rentDialogOpen = false;
      VLState.isModalOpen = false;
      rentPromptCooldown = 4.0;
      if (VLState.cash < 150) {
        VLHud.addChatMessage('[Аренда] Недостаточно наличных (нужно 150 ₽)!', '#f87171');
        return;
      }
      VLState.cash -= 150;
      spawnRentedScooter();
      VLHud.addChatMessage('[Аренда] Вы арендовали скутер за 150 ₽! Он ждёт на парковке справа (нажмите F чтобы сесть).', '#facc15');
    };

    document.getElementById('btn-rent-no').onclick = () => {
      modal.remove();
      rentDialogOpen = false;
      VLState.isModalOpen = false;
      rentPromptCooldown = 4.0;
    };
  }
  const charRig = VLPlayerRig.createCharacter();
  const player = charRig.root;
  player.position.set(-14, 0, 8);
  scene.add(player);

  function canMoveTo(nx, nz) {
    const r = 0.38;
    if (nx < -55 || nx > 110 || nz < -22 || nz > 56) return false;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) return false;
    }
    return true;
  }

  const keys = {};
  let camYaw = 0, camPitch = 0.22, camDist = 5.4;

  window.addEventListener('keydown', e => {
    if (VLState.chatOpen || VLState.isModalOpen) return;
    if (['ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight'].includes(e.code)) e.preventDefault();
    if (e.code === 'KeyU' && !e.repeat) { charRig.toggleAnimMenu(); return; }
    if (e.code === 'KeyF' && !e.repeat && activeScooter) {
      const scPos = activeScooter.mesh.group.position;
      if (!VLState.inVehicle && player.position.distanceTo(scPos) < 2.6) {
        VLState.inVehicle = true;
        VLState.vehicle = activeScooter;
        activeScooter.unoccupiedSec = 0;
        VLHud.addChatMessage('[Транспорт] Вы сели на арендованный скутер (WASD — езда, L — фары, F — слезть).', '#38bdf8');
      } else if (VLState.inVehicle) {
        VLState.inVehicle = false;
        VLState.vehicle = null;
        player.position.set(scPos.x - 0.9, 0, scPos.z);
        VLHud.addChatMessage('[Транспорт] Вы слезли со скутера. Если не вернуться через 10 игровых минут, он пропадёт.', '#facc15');
      }
    }
    if (e.code === 'KeyL' && !e.repeat && VLState.inVehicle && activeScooter) {
      activeScooter.lightsOn = !activeScooter.lightsOn;
      activeScooter.mesh.headLight.material.emissiveIntensity = activeScooter.lightsOn ? 0.9 : 0;
    }
    keys[e.code] = true;
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  // Скрытый курсор всегда в игре (появляется только в меню, чате или по Esc)
  function lockCursorIfGameplay() {
    if (VLState.chatOpen || VLState.isModalOpen || document.getElementById('vl-anim-menu')) return;
    if (document.pointerLockElement !== renderer.domElement && renderer.domElement.requestPointerLock) {
      renderer.domElement.requestPointerLock();
    }
  }
  renderer.domElement.addEventListener('click', lockCursorIfGameplay);
  renderer.domElement.addEventListener('mousedown', lockCursorIfGameplay);

  window.addEventListener('mousemove', e => {
    if (document.pointerLockElement === renderer.domElement) {
      camYaw -= e.movementX * 0.0028;
      camPitch = Math.max(-0.1, Math.min(1.05, camPitch + e.movementY * 0.0024));
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (rentPromptCooldown > 0) rentPromptCooldown -= dt;

    // Проверка приближения к будочке «Аренда скутеров»
    const distBooth = Math.hypot(player.position.x - boothPos.x, player.position.z - (boothPos.z + 1.4));
    if (!VLState.inVehicle && distBooth < 2.2 && rentPromptCooldown <= 0 && !rentDialogOpen) {
      openScooterRentModal();
    }

    // Управление скутером или пешком
    if (VLState.inVehicle && activeScooter) {
      const sc = activeScooter;
      const throttle = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0);
      const steerInput = (keys['KeyA'] ? 1 : 0) - (keys['KeyD'] ? 1 : 0);
      sc.turnLeft = steerInput > 0; sc.turnRight = steerInput < 0;

      if (throttle > 0) sc.speed = Math.min(16.5, sc.speed + 11 * dt);
      else if (throttle < 0) sc.speed = Math.max(-5.0, sc.speed - 14 * dt);
      else sc.speed *= Math.pow(0.25, dt);

      if (Math.abs(sc.speed) > 0.2) {
        sc.mesh.group.rotation.y += steerInput * 2.1 * dt * Math.sign(sc.speed);
      }
      const dir = sc.mesh.group.rotation.y;
      const nx = sc.mesh.group.position.x + Math.sin(dir) * sc.speed * dt;
      const nz = sc.mesh.group.position.z + Math.cos(dir) * sc.speed * dt;
      if (canMoveTo(nx, nz)) {
        sc.mesh.group.position.set(nx, 0, nz);
        sc.odo += Math.abs(sc.speed) * dt * 0.001;
        sc.fuel = Math.max(0, sc.fuel - Math.abs(sc.speed) * dt * 0.015);
      } else {
        sc.speed = 0;
      }
      sc.mesh.fWheel.rotation.x += sc.speed * dt * 4;
      sc.mesh.rWheel.rotation.x += sc.speed * dt * 4;

      player.position.set(sc.mesh.group.position.x, 0.28, sc.mesh.group.position.z - Math.cos(dir) * 0.22);
      player.rotation.y = dir;
      charRig.playAnim('sit_bench');
      charRig.update(dt, { isMoving: false, isSprinting: false, isCrouching: false });
      VLHud.setActionHint('F — Слезть со скутера • L — Фары');
    } else {
      const isCrouching = !!(keys['ShiftLeft'] || keys['ShiftRight']);
      const isSprinting = !isCrouching && !!(keys['ControlLeft'] || keys['ControlRight']);
      const forward = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0);
      const strafe = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
      const isMoving = (forward !== 0 || strafe !== 0);
      const speed = isCrouching ? 1.7 : (isSprinting ? 7.8 : 4.1);

      if (isMoving) {
        const moveAngle = camYaw + Math.atan2(-strafe, -forward);
        const dx = Math.sin(moveAngle) * speed * dt;
        const dz = Math.cos(moveAngle) * speed * dt;
        if (canMoveTo(player.position.x + dx, player.position.z)) player.position.x += dx;
        if (canMoveTo(player.position.x, player.position.z + dz)) player.position.z += dz;
        player.rotation.y = moveAngle;
      }
      charRig.update(dt, { isMoving, isSprinting, isCrouching });

      if (activeScooter && player.position.distanceTo(activeScooter.mesh.group.position) < 2.6) {
        VLHud.setActionHint('Нажмите F, чтобы сесть на арендованный скутер');
      } else {
        VLHud.setActionHint(null);
      }
    }

    // Таймер исчезновения скутера через 10 игровых минут (= 10 секунд реального времени без водителя)
    if (activeScooter && !VLState.inVehicle) {
      activeScooter.unoccupiedSec += dt;
      if (activeScooter.unoccupiedSec >= 10) {
        scene.remove(activeScooter.mesh.group);
        activeScooter = null;
        VLHud.addChatMessage('[Аренда] Время ожидания истекло (10 игровых минут) — арендованный скутер эвакуирован.', '#94a3b8');
      }
    }

    const targetDist = keys['KeyC'] ? 2.1 : 5.4;
    camDist += (targetDist - camDist) * Math.min(1, dt * 10);
    const lookY = 1.48 - 0.34 * charRig.crouchLerp;
    const targetPos = new THREE.Vector3(player.position.x, player.position.y + lookY, player.position.z);
    camera.position.x = targetPos.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
    camera.position.y = Math.max(0.35, targetPos.y + Math.sin(camPitch) * camDist);
    camera.position.z = targetPos.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
    camera.lookAt(targetPos);

    VLHud.updateHud(player.position, camYaw, activeScooter ? activeScooter.mesh.group.position : null);
    renderer.render(scene, camera);
  }
  animate();
})();
