// station_world_3d.js — 3D Ж/Д Вокзал Владивостока, Привокзальная площадь, персонаж и управление
(function() {
  const container = document.getElementById('game-container');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x7dd3fc);
  scene.fog = new THREE.FogExp2(0xbae6fd, 0.0045);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 600);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  // Солнечное освещение Приморья + мягкий небесный свет
  const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.65);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
  sunLight.position.set(45, 70, 50);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 200;
  const d = 65;
  sunLight.shadow.camera.left = -d; sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d; sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  // Площадь из брусчатки, дорога и бордюры
  const plazaMat = new THREE.MeshStandardMaterial(VLTextures.createCobbleSet(26, 20));
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(90, 0.4, 70), plazaMat);
  plaza.position.set(0, -0.2, 8);
  plaza.receiveShadow = true;
  scene.add(plaza);

  const roadMat = new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(18, 4));
  const road = new THREE.Mesh(new THREE.BoxGeometry(140, 0.36, 16), roadMat);
  road.position.set(0, -0.22, 34);
  road.receiveShadow = true;
  scene.add(road);

  // Белая дорожная разметка
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  for (let rx = -60; rx <= 60; rx += 8) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.02, 0.35), stripeMat);
    st.position.set(rx, -0.03, 34);
    scene.add(st);
  }

  // Историческое здание Ж/Д Вокзала Владивостока (теремной стиль XIX в.)
  const stationGroup = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial(VLTextures.createStationWallSet(6, 2));
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.42, metalness: 0.25 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.12, metalness: 0.85 });

  // Центральный корпус и боковые крылья
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(46, 11, 14), wallMat);
  mainBody.position.set(0, 5.5, -16);
  mainBody.castShadow = true; mainBody.receiveShadow = true;
  stationGroup.add(mainBody);

  const centerTower = new THREE.Mesh(new THREE.BoxGeometry(12, 16, 15.5), wallMat);
  centerTower.position.set(0, 8, -16);
  centerTower.castShadow = true;
  stationGroup.add(centerTower);

  // Зелёная шатровая крыша терема и шпиль с двуглавым орлом
  const spireRoof = new THREE.Mesh(new THREE.ConeGeometry(8.8, 7.5, 4), roofMat);
  spireRoof.position.set(0, 19.7, -16);
  spireRoof.rotation.y = Math.PI / 4;
  spireRoof.castShadow = true;
  stationGroup.add(spireRoof);

  const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(47.2, 1.4, 15.2), roofMat);
  mainRoof.position.set(0, 11.6, -16);
  stationGroup.add(mainRoof);

  // Вокзальные часы и арочные окна фасада
  const clockFrame = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.4, 24), trimMat);
  clockFrame.rotation.x = Math.PI / 2;
  clockFrame.position.set(0, 13.2, -8.1);
  stationGroup.add(clockFrame);

  const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.45, 24), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0, 13.2, -8.08);
  stationGroup.add(clockFace);

  for (let wx = -20; wx <= 20; wx += 4) {
    if (Math.abs(wx) < 3) continue;
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.6, 0.3), glassMat);
    win.position.set(wx, 4.4, -8.9);
    stationGroup.add(win);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.9, 0.2), trimMat);
    frame.position.set(wx, 4.4, -8.95);
    stationGroup.add(frame);
  }

  // Главный арочный вход на вокзал
  const entranceArch = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.2, 0.6), glassMat);
  entranceArch.position.set(0, 2.6, -8.1);
  stationGroup.add(entranceArch);
  scene.add(stationGroup);
  // Кованые скамейки с деревянными рейками + чугунные фонари на площади
  const woodBenchMat = new THREE.MeshStandardMaterial(VLTextures.createWoodSet('#92400e'));
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.85 });
  const lampGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.9 });

  function spawnBench(x, z, rotY) {
    const b = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.85), woodBenchMat);
    seat.position.y = 0.55; seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 0.12), woodBenchMat);
    back.position.set(0, 0.95, -0.36); back.rotation.x = -0.18; back.castShadow = true;
    b.add(seat, back);
    [-1.3, 1.3].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.8), ironMat);
      leg.position.set(lx, 0.27, 0); b.add(leg);
    });
    b.position.set(x, 0, z); b.rotation.y = rotY;
    scene.add(b);
  }

  function spawnStreetLamp(x, z) {
    const l = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.8, 12), ironMat);
    base.position.y = 0.4;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 5.2, 12), ironMat);
    pole.position.y = 3.0; pole.castShadow = true;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 16), lampGlowMat);
    globe.position.y = 5.7;
    l.add(base, pole, globe);
    l.position.set(x, 0, z);
    scene.add(l);
  }

  [-18, -9, 9, 18].forEach(bx => {
    spawnBench(bx, 4, 0);
    spawnBench(bx, 18, Math.PI);
  });
  [-24, -12, 12, 24].forEach(lx => {
    spawnStreetLamp(lx, 2);
    spawnStreetLamp(lx, 24);
  });

  // Перрон, рельсы, электропоезд и море вдалеке
  const railBed = new THREE.Mesh(new THREE.BoxGeometry(120, 0.3, 12), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 }));
  railBed.position.set(0, -0.25, -30);
  scene.add(railBed);

  const trainBody = new THREE.Mesh(new THREE.BoxGeometry(32, 3.6, 3.1), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.3 }));
  trainBody.position.set(-4, 2.0, -29); trainBody.castShadow = true;
  const trainStripe = new THREE.Mesh(new THREE.BoxGeometry(32.1, 0.7, 3.16), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
  trainStripe.position.set(-4, 1.5, -29);
  scene.add(trainBody, trainStripe);

  const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2, metalness: 0.6 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, -1.2, -190);
  scene.add(sea);
    // 3D-персонаж Дёса Барбарис (спавн на Привокзальной площади)
  const player = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
  const jeansMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.55 });
  const beanieMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });

  const bodyPivot = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.85, 0.36), coatMat);
  torso.position.y = 1.18; torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 18), skinMat);
  head.position.y = 1.84; head.castShadow = true;
  const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), beanieMat);
  beanie.position.y = 1.87;

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.74, 0.22), coatMat);
  leftArm.position.set(-0.46, 1.18, 0); leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.74, 0.22), coatMat);
  rightArm.position.set(0.46, 1.18, 0); rightArm.castShadow = true;
  bodyPivot.add(torso, head, beanie, leftArm, rightArm);

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.76, 0.26), jeansMat);
  leftLeg.position.set(-0.17, 0.38, 0); leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.76, 0.26), jeansMat);
  rightLeg.position.set(0.17, 0.38, 0); rightLeg.castShadow = true;

  player.add(bodyPivot, leftLeg, rightLeg);
  player.position.set(0, 0, 10);
  scene.add(player);

  // Управление: WASD, Мышь (без клика!), Shift (на одно колено), Ctrl (спринт), C (зум)
  const keys = {};
  let camYaw = 0, camPitch = 0.22, camDist = 6.2, walkPhase = 0, crouchLerp = 0;
  let lastMouseX = null, lastMouseY = null;

  window.addEventListener('keydown', e => {
    if (['ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  window.addEventListener('mousemove', e => {
    if (document.pointerLockElement === renderer.domElement) {
      camYaw -= e.movementX * 0.0032;
      camPitch = Math.max(-0.12, Math.min(1.05, camPitch + e.movementY * 0.0028));
    } else {
      if (lastMouseX !== null) {
        camYaw -= (e.clientX - lastMouseX) * 0.0055;
        camPitch = Math.max(-0.12, Math.min(1.05, camPitch + (e.clientY - lastMouseY) * 0.0042));
      }
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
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

    const isCrouching = !!(keys['ShiftLeft'] || keys['ShiftRight']);
    const isSprinting = !isCrouching && !!(keys['ControlLeft'] || keys['ControlRight']);
    crouchLerp += ((isCrouching ? 1 : 0) - crouchLerp) * Math.min(1, dt * 12);

    let forward = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0);
    let strafe = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
    const isMoving = (forward !== 0 || strafe !== 0);
    const speed = isCrouching ? 1.8 : (isSprinting ? 8.8 : 4.4);

    if (isMoving) {
      const moveAngle = camYaw + Math.atan2(-strafe, -forward);
      player.position.x += Math.sin(moveAngle) * speed * dt;
      player.position.z += Math.cos(moveAngle) * speed * dt;
      player.rotation.y = moveAngle;
      walkPhase += dt * (isSprinting ? 15 : (isCrouching ? 6 : 9));
    }

    // Поза приседания на одно колено (Shift) и анимация ходьбы/спринта
    bodyPivot.position.y = -0.44 * crouchLerp;
    bodyPivot.rotation.x = isSprinting && isMoving ? 0.14 : 0.08 * crouchLerp;

    if (crouchLerp > 0.15) {
      // Левая нога впереди согнута в колене, правая опущена коленом к земле
      leftLeg.position.set(-0.17, 0.34, -0.22 * crouchLerp);
      leftLeg.rotation.x = -0.65 * crouchLerp;
      rightLeg.position.set(0.17, 0.22, 0.24 * crouchLerp);
      rightLeg.rotation.x = 1.25 * crouchLerp;
    } else {
      leftLeg.position.set(-0.17, 0.38, 0);
      rightLeg.position.set(0.17, 0.38, 0);
      const swing = isMoving ? Math.sin(walkPhase) * (isSprinting ? 0.85 : 0.62) : 0;
      leftLeg.rotation.x += (swing - leftLeg.rotation.x) * 0.25;
      rightLeg.rotation.x += (-swing - rightLeg.rotation.x) * 0.25;
      leftArm.rotation.x += (-swing * 0.8 - leftArm.rotation.x) * 0.25;
      rightArm.rotation.x += (swing * 0.8 - rightArm.rotation.x) * 0.25;
    }

    const targetDist = keys['KeyC'] ? 2.3 : 6.2;
    camDist += (targetDist - camDist) * Math.min(1, dt * 10);

    const lookHeight = 1.55 - 0.42 * crouchLerp;
    const targetPos = new THREE.Vector3(player.position.x, player.position.y + lookHeight, player.position.z);
    camera.position.x = targetPos.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
    camera.position.y = Math.max(0.35, targetPos.y + Math.sin(camPitch) * camDist);
    camera.position.z = targetPos.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
    camera.lookAt(targetPos);

    renderer.render(scene, camera);
  }
  animate();
})();
