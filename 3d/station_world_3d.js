// station_world_3d.js — Детализированная площадь (часы, фонари, клумбы, урны, стенды), скутер (поворотники [ / ]) и физика (v7)
(function() {
  const container = document.getElementById('game-container');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x7dd3fc);
  scene.fog = new THREE.FogExp2(0xbae6fd, 0.003);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 700);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.72));
  const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.38);
  sunLight.position.set(55, 80, 60);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  const d = 85;
  sunLight.shadow.camera.left = -d; sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d; sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const colliders = [];
  function addBoxCollider(cx, cz, width, depth) {
    colliders.push({ minX: cx - width * 0.5, maxX: cx + width * 0.5, minZ: cz - depth * 0.5, maxZ: cz + depth * 0.5 });
  }

  const baseGround = new THREE.Mesh(new THREE.BoxGeometry(340, 0.5, 240), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }));
  baseGround.position.set(10, -0.32, 20); baseGround.receiveShadow = true; scene.add(baseGround);

  const plaza = new THREE.Mesh(new THREE.BoxGeometry(82, 0.24, 52), new THREE.MeshStandardMaterial(VLTextures.createCobbleSet(24, 16)));
  plaza.position.set(-14, -0.08, 1); plaza.receiveShadow = true; scene.add(plaza);

  const roadMat = new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(32, 6));
  const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(280, 0.22, 28), roadMat);
  mainRoad.position.set(10, -0.09, 41); mainRoad.receiveShadow = true; scene.add(mainRoad);

  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
  [-0.22, 0.22].forEach(dz => {
    const dbl = new THREE.Mesh(new THREE.BoxGeometry(280, 0.02, 0.18), yellowMat);
    dbl.position.set(10, 0.03, 41 + dz); scene.add(dbl);
  });
  [-10.5, -7.0, -3.5, 3.5, 7.0, 10.5].forEach(lz => {
    for (let rx = -125; rx <= 145; rx += 7.5) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.02, 0.16), stripeMat);
      dash.position.set(rx, 0.03, 41 + lz); scene.add(dash);
    }
  });

  const parkingLot = new THREE.Mesh(new THREE.BoxGeometry(37, 0.24, 35), roadMat);
  parkingLot.position.set(45.5, -0.08, 9.5); parkingLot.receiveShadow = true; scene.add(parkingLot);

  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 });
  function addFenceSeg(x, z, w, dep) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(w, 0.75, dep), fenceMat);
    f.position.set(x, 0.37, z); f.castShadow = true; scene.add(f);
    addBoxCollider(x, z, w, dep);
  }
  addFenceSeg(45.5, -8, 37, 0.35);
  addFenceSeg(27.2, 9.5, 0.35, 35);
  addFenceSeg(63.8, 9.5, 0.35, 35);
  addFenceSeg(29.0, 26.8, 3.6, 0.35);
  addFenceSeg(45.5, 26.8, 17.5, 0.35);
  addFenceSeg(62.0, 26.8, 3.6, 0.35);

  for (let pz = -4; pz <= 20; pz += 4) {
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.02, 0.16), stripeMat);
    m1.position.set(31.2, 0.045, pz); scene.add(m1);
    const m2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.02, 0.16), stripeMat);
    m2.position.set(59.8, 0.045, pz); scene.add(m2);
  }
  const stGrp = new THREE.Group();
  const creamWall = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.65 });
  const bordeauxMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.72 });
  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.45, metalness: 0.2 });
  const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.4, metalness: 0.35 });
  const whiteTrim = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.12, metalness: 0.85 });
  const woodDoorMat = new THREE.MeshStandardMaterial(VLTextures.createWoodSet('#451a03'));

  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(52, 11.5, 14), creamWall);
  mainBody.position.set(-14, 5.75, -16); mainBody.castShadow = true; mainBody.receiveShadow = true;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(52.3, 1.8, 14.3), bordeauxMat);
  plinth.position.set(-14, 0.9, -16);
  const greenBand = new THREE.Mesh(new THREE.BoxGeometry(52.2, 1.1, 14.2), emeraldMat);
  greenBand.position.set(-14, 7.6, -16);
  stGrp.add(mainBody, plinth, greenBand);
  addBoxCollider(-14, -16, 52.0, 14.0);

  const centerRisalit = new THREE.Mesh(new THREE.BoxGeometry(15, 13.5, 15.6), creamWall);
  centerRisalit.position.set(-14, 6.75, -15.6); centerRisalit.castShadow = true;
  const mainPitchedRoof = new THREE.Mesh(new THREE.BoxGeometry(53.5, 2.6, 15.2), darkRoofMat);
  mainPitchedRoof.position.set(-14, 12.6, -16);
  const centerTent = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 8.6, 6.2, 4), darkRoofMat);
  centerTent.position.set(-14, 16.4, -15.6); centerTent.rotation.y = Math.PI / 4; centerTent.castShadow = true;
  stGrp.add(centerRisalit, mainPitchedRoof, centerTent);

  [-22.2, -5.8].forEach(tx => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(3.4, 14.8, 4.2), creamWall);
    tower.position.set(tx, 7.4, -7.8); tower.castShadow = true;
    const tPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.55, 1.8, 4.35), bordeauxMat);
    tPlinth.position.set(tx, 0.9, -7.8);
    const tSpire = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.4, 4), darkRoofMat);
    tSpire.position.set(tx, 17.5, -7.8); tSpire.rotation.y = Math.PI / 4;
    stGrp.add(tower, tPlinth, tSpire);
    addBoxCollider(tx, -7.8, 3.4, 4.2);
  });

  for (let s = 0; s < 4; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(13.2 - s * 0.4, 0.16, 3.2 - s * 0.45), whiteTrim);
    step.position.set(-14, 0.08 + s * 0.16, -6.2 - s * 0.25); step.receiveShadow = true;
    stGrp.add(step);
  }
  const porchArch = new THREE.Mesh(new THREE.BoxGeometry(12.6, 6.2, 2.2), creamWall);
  porchArch.position.set(-14, 3.6, -7.5);
  const archCrown = new THREE.Mesh(new THREE.CylinderGeometry(6.3, 6.3, 2.3, 24, 1, false, 0, Math.PI), whiteTrim);
  archCrown.rotation.z = Math.PI / 2; archCrown.rotation.y = Math.PI / 2;
  archCrown.position.set(-14, 6.6, -7.5);
  stGrp.add(porchArch, archCrown);

  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.35, 32), goldMat);
  clockRim.rotation.x = Math.PI / 2; clockRim.position.set(-14, 9.2, -6.3);
  const clockDial = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.38, 32), whiteTrim);
  clockDial.rotation.x = Math.PI / 2; clockDial.position.set(-14, 9.2, -6.28);
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.85, 0.08), darkRoofMat);
  hourHand.position.set(-14, 9.5, -6.06);
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 0.08), darkRoofMat);
  minHand.position.set(-13.6, 9.2, -6.05); minHand.rotation.z = -Math.PI / 2.2;
  stGrp.add(clockRim, clockDial, hourHand, minHand);

  [-17.4, -14.0, -10.6].forEach(dx => {
    const dFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.2, 0.35), whiteTrim);
    dFrame.position.set(dx, 2.7, -6.35);
    const dLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.8, 0.25), woodDoorMat);
    dLeaf.position.set(dx, 2.6, -6.28);
    const dGlass = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 0.28), glassMat);
    dGlass.position.set(dx, 3.0, -6.27);
    stGrp.add(dFrame, dLeaf, dGlass);
  });

  const vSignCan = document.createElement('canvas'); vSignCan.width = 1024; vSignCan.height = 160;
  const vsctx = vSignCan.getContext('2d');
  vsctx.fillStyle = '#dc2626'; vsctx.font = '900 94px Georgia, serif'; vsctx.textAlign = 'center';
  vsctx.strokeStyle = '#ffffff'; vsctx.lineWidth = 6;
  vsctx.strokeText('ВЛАДИВОСТОК', 512, 114); vsctx.fillText('ВЛАДИВОСТОК', 512, 114);
  const roofSign = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 1.8), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(vSignCan), transparent: true }));
  roofSign.position.set(-14, 15.2, -9.8); roofSign.rotation.x = -0.35;
  stGrp.add(roofSign);
  scene.add(stGrp);

  const woodBenchMat = new THREE.MeshStandardMaterial(VLTextures.createWoodSet('#78350f'));
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.85 });
  function spawnDetailedBench(x, z, rotY) {
    const b = new THREE.Group();
    [-0.24, -0.08, 0.08, 0.24].forEach(sz => {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 0.12), woodBenchMat);
      plank.position.set(0, 0.48, sz); plank.castShadow = true; b.add(plank);
    });
    [0.68, 0.84, 1.0].forEach(by => {
      const bPlank = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.10, 0.04), woodBenchMat);
      bPlank.position.set(0, by, -0.32); bPlank.rotation.x = -0.16; b.add(bPlank);
    });
    [-1.15, 0, 1.15].forEach(lx => {
      const fLeg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.48, 0.07), ironMat);
      fLeg.position.set(lx, 0.24, 0.24);
      const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.05, 0.07), ironMat);
      bLeg.position.set(lx, 0.52, -0.28); bLeg.rotation.x = -0.12;
      b.add(fLeg, bLeg);
    });
    b.position.set(x, 0, z); b.rotation.y = rotY; scene.add(b);
    addBoxCollider(x, z, 2.45, 0.52);

    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.65, 12), ironMat);
    bin.position.set(x + (rotY === 0 ? 1.65 : -1.65), 0.32, z); bin.castShadow = true;
    scene.add(bin);
  }
  [-30, -21, -7, 2].forEach(bx => { spawnDetailedBench(bx, 5.5, 0); spawnDetailedBench(bx, 18.5, Math.PI); });

  const lampGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 1.0 });
  [[-36, 2], [-36, 22], [8, 2], [8, 22], [-14, 22]].forEach(pos => {
    const l = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 5.0, 12), ironMat);
    pole.position.y = 2.5; pole.castShadow = true;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 14), lampGlowMat);
    globe.position.y = 5.1;
    l.add(pole, globe); l.position.set(pos[0], 0, pos[1]); scene.add(l);
    addBoxCollider(pos[0], pos[1], 0.35, 0.35);
  });

  const flowerMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 });
  const redBloom = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 });
  [[-26, 12], [-2, 12]].forEach(fp => {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 2.2), whiteTrim);
    bed.position.set(fp[0], 0.22, fp[1]); bed.castShadow = true;
    const bush = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.35, 1.8), flowerMat);
    bush.position.set(fp[0], 0.52, fp[1]);
    scene.add(bed, bush);
    for (let bx = -1.5; bx <= 1.5; bx += 0.75) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), redBloom);
      fl.position.set(fp[0] + bx, 0.72, fp[1]); scene.add(fl);
    }
    addBoxCollider(fp[0], fp[1], 4.2, 2.0);
  });

  function spawnAdStand(x, z, title, sub, accent) {
    const adCan = document.createElement('canvas'); adCan.width = 256; adCan.height = 384;
    const actx = adCan.getContext('2d');
    actx.fillStyle = '#0f172a'; actx.fillRect(0, 0, 256, 384);
    actx.fillStyle = accent; actx.fillRect(16, 20, 224, 180);
    actx.fillStyle = '#ffffff'; actx.font = 'bold 28px Arial'; actx.textAlign = 'center';
    actx.fillText(title, 128, 255);
    actx.fillStyle = '#94a3b8'; actx.font = '18px Arial';
    actx.fillText(sub, 128, 295);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 0.22), ironMat);
    frame.position.set(x, 1.45, z); frame.castShadow = true;
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.2), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(adCan) }));
    poster.position.set(x, 1.48, z + 0.12);
    scene.add(frame, poster);
    addBoxCollider(x, z, 1.4, 0.25);
  }
  spawnAdStand(-38, 12, 'ДВБАНК 125', 'Кэшбэк во Владивостоке', '#0284c7');
  spawnAdStand(14, 10, 'ЗЕЛЁНЫЙ УГОЛ', 'Авто из Японии в наличии', '#dc2626');
  const boothPos = { x: 23.5, z: 18 };
  const booth = new THREE.Group();
  const boothBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 2.4), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }));
  boothBody.position.y = 1.3; boothBody.castShadow = true;
  const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 2.8), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35 }));
  boothRoof.position.y = 2.75; boothRoof.castShadow = true;
  const boothWin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.1, 0.15), glassMat);
  boothWin.position.set(0, 1.55, 1.2);
  const bCan = document.createElement('canvas'); bCan.width = 512; bCan.height = 96;
  const bctx = bCan.getContext('2d');
  bctx.fillStyle = '#0f172a'; bctx.fillRect(0, 0, 512, 96);
  bctx.strokeStyle = '#facc15'; bctx.lineWidth = 6; bctx.strokeRect(4, 4, 504, 88);
  bctx.fillStyle = '#facc15'; bctx.font = 'bold 36px Arial'; bctx.textAlign = 'center';
  bctx.fillText('АРЕНДА СКУТЕРОВ', 256, 60);
  const boothSign = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.52, 0.16), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(bCan) }));
  boothSign.position.set(0, 2.38, 1.22);
  booth.add(boothBody, boothRoof, boothWin, boothSign);
  booth.position.set(boothPos.x, 0, boothPos.z); scene.add(booth);
  addBoxCollider(boothPos.x, boothPos.z, 2.8, 2.4);

  let activeScooter = null, rentDialogOpen = false, rentPromptCooldown = 0;

  function buildScooterMesh() {
    const g = new THREE.Group();
    const shellMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.2 });
    const trimDark = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.75 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.82), trimDark);
    floor.position.set(0, 0.28, 0.05); floor.castShadow = true;
    const rearShell = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.44, 0.76), shellMat);
    rearShell.position.set(0, 0.54, -0.38); rearShell.castShadow = true;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.68), trimDark);
    seat.position.set(0, 0.81, -0.34); seat.castShadow = true;
    const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.74, 0.22), shellMat);
    frontShield.position.set(0, 0.64, 0.48); frontShield.rotation.x = -0.24; frontShield.castShadow = true;
    const fender = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.22, 16, 1, false, -0.6, 1.8), shellMat);
    fender.rotation.z = Math.PI / 2; fender.position.set(0, 0.26, 0.66);

    const headUnit = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.26), shellMat);
    headUnit.position.set(0, 1.04, 0.42);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.68, 10), trimDark);
    bar.rotation.z = Math.PI / 2; bar.position.set(0, 1.04, 0.38);
    [-0.26, 0.26].forEach(mx => {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 8), chromeMat);
      stalk.position.set(mx, 1.22, 0.38); stalk.rotation.z = mx > 0 ? -0.22 : 0.22;
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.02), trimDark);
      mirror.position.set(mx * 1.15, 1.35, 0.37);
      g.add(stalk, mirror);
    });

    const headLampMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 1.0 });
    const headLamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.05), headLampMat);
    headLamp.position.set(0, 1.04, 0.55);
    const spotLight = new THREE.SpotLight(0xfffbeb, 2.2, 26, Math.PI / 4, 0.45);
    spotLight.position.set(0, 1.02, 0.58); spotLight.target.position.set(0, 0.1, 8.0);
    g.add(spotLight, spotLight.target);

    const tailLampMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 0.9 });
    const tailLamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.05), tailLampMat);
    tailLamp.position.set(0, 0.62, -0.76);

    const leftBlinkMats = [], rightBlinkMats = [];
    [[0.20, 0.82, 0.53], [0.21, 0.62, -0.75]].forEach(pos => {
      const m = new THREE.MeshStandardMaterial({ color: 0x9a3412, emissive: 0xf97316, emissiveIntensity: 0 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.05), m);
      b.position.set(pos[0], pos[1], pos[2]); g.add(b); leftBlinkMats.push(m);
    });
    [[-0.20, 0.82, 0.53], [-0.21, 0.62, -0.75]].forEach(pos => {
      const m = new THREE.MeshStandardMaterial({ color: 0x9a3412, emissive: 0xf97316, emissiveIntensity: 0 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.05), m);
      b.position.set(pos[0], pos[1], pos[2]); g.add(b); rightBlinkMats.push(m);
    });

    function makeWheel(z) {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 12, 22), trimDark);
      tire.rotation.y = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 14), rimMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim); wg.position.set(0, 0.23, z); return wg;
    }
    const fWheel = makeWheel(0.66), rWheel = makeWheel(-0.56);
    g.add(floor, rearShell, seat, frontShield, fender, headUnit, bar, headLamp, tailLamp, fWheel, rWheel);
    return { group: g, fWheel, rWheel, headLampMat, tailLampMat, spotLight, leftBlinkMats, rightBlinkMats };
  }

  function spawnRentedScooter() {
    if (activeScooter) scene.remove(activeScooter.mesh.group);
    const mesh = buildScooterMesh();
    mesh.group.position.set(31.2, 0, 16); mesh.group.rotation.y = Math.PI;
    scene.add(mesh.group);
    activeScooter = { mesh, speed: 0, fuel: 100, hp: 100, odo: 12.4, lightsOn: true, turnLeft: false, turnRight: false, unoccupiedSec: 0 };
  }

  function openScooterRentModal() {
    if (rentDialogOpen || document.getElementById('vl-scooter-modal')) return;
    rentDialogOpen = true; VLState.isModalOpen = true;
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    const modal = document.createElement('div');
    modal.id = 'vl-scooter-modal';
    modal.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:60;width:390px;max-width:92vw;background:#334155;border:2px solid #64748b;border-radius:10px;padding:18px;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,0.85);text-align:center;';
    modal.innerHTML = `<div style="font-size:17px;font-weight:900;margin-bottom:8px;color:#ffffff;">Арендовать скутер за 150 рублей?</div><div style="font-size:12px;color:#cbd5e1;line-height:1.45;margin-bottom:16px;">Если вы слезете со скутера, через <b>10 игровых минут</b> он пропадёт.</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;"><button id="btn-rent-yes" style="padding:10px;border-radius:7px;border:none;background:#facc15;color:#0f172a;font-size:13px;font-weight:900;cursor:pointer;">Арендовать</button><button id="btn-rent-no" style="padding:10px;border-radius:7px;border:none;background:#64748b;color:#ffffff;font-size:13px;font-weight:800;cursor:pointer;">Выйти</button></div>`;
    document.body.appendChild(modal);
    document.getElementById('btn-rent-yes').onclick = () => { modal.remove(); rentDialogOpen = false; VLState.isModalOpen = false; rentPromptCooldown = 4.0; if (VLState.cash < 150) { VLHud.addChatMessage('[Аренда] Недостаточно наличных (нужно 150 ₽)!', '#f87171'); return; } VLState.cash -= 150; spawnRentedScooter(); VLHud.addChatMessage('[Аренда] Скутер подан на парковку справа (F — сесть, L — фары, [ и ] — поворотники).', '#facc15'); };
    document.getElementById('btn-rent-no').onclick = () => { modal.remove(); rentDialogOpen = false; VLState.isModalOpen = false; rentPromptCooldown = 4.0; };
  }
  const charRig = VLPlayerRig.createCharacter();
  const player = charRig.root;
  player.position.set(-14, 0, 8);
  scene.add(player);

  function canMoveTo(nx, nz) {
    const r = 0.22;
    if (nx < -65 || nx > 130 || nz < -22 || nz > 54) return false;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) return false;
    }
    return true;
  }

  const keys = {};
  let camYaw = 0, camPitch = 0.22, camDist = 5.2, blinkTimer = 0;
  let playerVelY = 0, isGrounded = true;

  window.addEventListener('keydown', e => {
    if (VLState.chatOpen || VLState.isModalOpen) return;
    if (['ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight', 'Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'KeyU' && !e.repeat) { charRig.toggleAnimMenu(); return; }
    if (e.code === 'Space' && !e.repeat && isGrounded && !VLState.inVehicle) {
      playerVelY = 6.2;
      isGrounded = false;
      charRig.stopAnim();
    }
    if (e.code === 'KeyF' && !e.repeat && activeScooter) {
      const scPos = activeScooter.mesh.group.position;
      if (!VLState.inVehicle && player.position.distanceTo(scPos) < 2.6) {
        VLState.inVehicle = true; VLState.vehicle = activeScooter; activeScooter.unoccupiedSec = 0;
      } else if (VLState.inVehicle) {
        VLState.inVehicle = false; VLState.vehicle = null;
        player.position.set(scPos.x + 0.9, 0, scPos.z);
        VLHud.addChatMessage('[Транспорт] Вы слезли со скутера (пропадёт через 10 игровых минут).', '#facc15');
      }
    }
    if (VLState.inVehicle && activeScooter && !e.repeat) {
      if (e.code === 'KeyL') {
        activeScooter.lightsOn = !activeScooter.lightsOn;
        activeScooter.mesh.headLampMat.emissiveIntensity = activeScooter.lightsOn ? 1.0 : 0;
        activeScooter.mesh.tailLampMat.emissiveIntensity = activeScooter.lightsOn ? 0.9 : 0.15;
        activeScooter.mesh.spotLight.intensity = activeScooter.lightsOn ? 2.2 : 0;
      }
      if (e.code === 'BracketLeft') { activeScooter.turnLeft = !activeScooter.turnLeft; if (activeScooter.turnLeft) activeScooter.turnRight = false; }
      if (e.code === 'BracketRight') { activeScooter.turnRight = !activeScooter.turnRight; if (activeScooter.turnRight) activeScooter.turnLeft = false; }
    }
    keys[e.code] = true;
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  function lockCursorIfGameplay() {
    if (VLState.chatOpen || VLState.isModalOpen || document.getElementById('vl-anim-menu')) return;
    if (document.pointerLockElement !== renderer.domElement && renderer.domElement.requestPointerLock) renderer.domElement.requestPointerLock();
  }
  renderer.domElement.addEventListener('mousedown', e => {
    if (document.pointerLockElement !== renderer.domElement) {
      lockCursorIfGameplay();
      return;
    }
    if (VLState.inVehicle) return;
    if (e.button === 0) charRig.triggerPunch();
    if (e.button === 2 && VLState.weaponName !== 'Кулак') charRig.aiming = true;
  });
  window.addEventListener('mouseup', e => { if (e.button === 2) charRig.aiming = false; });
  window.addEventListener('contextmenu', e => e.preventDefault());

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
    blinkTimer += dt;
    if (rentPromptCooldown > 0) rentPromptCooldown -= dt;

    const distBooth = Math.hypot(player.position.x - boothPos.x, player.position.z - (boothPos.z + 1.4));
    if (!VLState.inVehicle && distBooth < 2.2 && rentPromptCooldown <= 0 && !rentDialogOpen) openScooterRentModal();

    if (activeScooter) {
      const blinkOn = Math.floor(blinkTimer * 3.2) % 2 === 0;
      activeScooter.mesh.leftBlinkMats.forEach(m => m.emissiveIntensity = (activeScooter.turnLeft && blinkOn) ? 1.4 : 0);
      activeScooter.mesh.rightBlinkMats.forEach(m => m.emissiveIntensity = (activeScooter.turnRight && blinkOn) ? 1.4 : 0);
    }

    if (VLState.inVehicle && activeScooter) {
      const sc = activeScooter;
      const throttle = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0);
      const steerInput = (keys['KeyA'] ? 1 : 0) - (keys['KeyD'] ? 1 : 0);
      if (throttle > 0) sc.speed = Math.min(16.5, sc.speed + 11 * dt);
      else if (throttle < 0) sc.speed = Math.max(-5.0, sc.speed - 14 * dt);
      else sc.speed *= Math.pow(0.25, dt);

      if (Math.abs(sc.speed) > 0.2) sc.mesh.group.rotation.y += steerInput * 2.1 * dt * Math.sign(sc.speed);
      const dir = sc.mesh.group.rotation.y;
      const nx = sc.mesh.group.position.x + Math.sin(dir) * sc.speed * dt;
      const nz = sc.mesh.group.position.z + Math.cos(dir) * sc.speed * dt;
      if (canMoveTo(nx, nz)) {
        sc.mesh.group.position.set(nx, 0, nz);
        sc.odo += Math.abs(sc.speed) * dt * 0.001;
        sc.fuel = Math.max(0, sc.fuel - Math.abs(sc.speed) * dt * 0.015);
      } else sc.speed = 0;

      sc.mesh.fWheel.rotation.x += sc.speed * dt * 4;
      sc.mesh.rWheel.rotation.x += sc.speed * dt * 4;
      player.position.set(sc.mesh.group.position.x, 0.28, sc.mesh.group.position.z - Math.cos(dir) * 0.08);
      player.rotation.y = dir;
      charRig.playAnim('sit_bench');
      charRig.update(dt, { isMoving: false, isSprinting: false, isCrouching: false });
      VLHud.setActionHint('F — Слезть • L — Фары • [ и ] (Х/Ъ) — Поворотники');
    } else {
      if (!isGrounded || player.position.y > 0) {
        player.position.y += playerVelY * dt;
        playerVelY -= 17.5 * dt;
        if (player.position.y <= 0) {
          player.position.y = 0;
          playerVelY = 0;
          isGrounded = true;
        }
      }

      const isCrouching = isGrounded && !!(keys['ShiftLeft'] || keys['ShiftRight']);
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
      VLHud.setActionHint(activeScooter && player.position.distanceTo(activeScooter.mesh.group.position) < 2.6 ? 'Нажмите F, чтобы сесть на скутер' : null);
    }

    if (activeScooter && !VLState.inVehicle) {
      activeScooter.unoccupiedSec += dt;
      if (activeScooter.unoccupiedSec >= 10) {
        scene.remove(activeScooter.mesh.group); activeScooter = null;
        VLHud.addChatMessage('[Аренда] Время ожидания истекло (10 игровых минут) — скутер эвакуирован.', '#94a3b8');
      }
    }

    const targetDist = (charRig.aiming ? 1.8 : (keys['KeyC'] ? 2.0 : 5.2));
    camDist += (targetDist - camDist) * Math.min(1, dt * 10);
    const lookY = 1.48 - 0.34 * charRig.crouchLerp;
    const targetPos = new THREE.Vector3(player.position.x, player.position.y + lookY, player.position.z);
    camera.position.x = targetPos.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
    camera.position.y = Math.max(0.35, targetPos.y + Math.sin(camPitch) * camDist);
    camera.position.z = targetPos.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
    camera.lookAt(targetPos);

    VLHud.updateHud(dt, player.position, camYaw, activeScooter ? activeScooter.mesh.group.position : null);
    renderer.render(scene, camera);
  }
  window.VLWorld = { scene, colliders, player, canMoveTo, getScooter: () => activeScooter };
  if (window.VLDpsSystem) window.VLDpsSystem.init(window.VLWorld);
  animate();
})();

