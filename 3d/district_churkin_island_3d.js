// district_churkin_island_3d.js — Ультра-детализированные 1 в 1: ТРЦ Калина Молл, Зелёный Угол, ГСК, Маяк Басаргина, ДВФУ, ТГМУ и Воинская часть в тайге
window.VLDistrictChurkinIsland = (function() {
  const doorMarkers = [];

  function makeSign(w, h, bg, border, t1, t2, col1) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = border; ctx.lineWidth = 10; ctx.strokeRect(8, 8, 1008, 240);
    ctx.fillStyle = col1 || '#ffffff'; ctx.font = '900 44px Arial'; ctx.textAlign = 'center';
    ctx.fillText(t1, 512, t2 ? 112 : 146);
    if (t2) { ctx.fillStyle = '#e2e8f0'; ctx.font = '700 26px Arial'; ctx.fillText(t2, 512, 182); }
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c) }));
  }

  function makeWindowTex(wallHex, winHex, frameHex, cols, rows, stripeHex) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = wallHex; ctx.fillRect(0, 0, 512, 512);
    const px = 512 / cols, py = 512 / rows;
    for (let r = 0; r < rows; r++) {
      if (stripeHex && r % 2 === 0) { ctx.fillStyle = stripeHex; ctx.fillRect(0, r * py, 512, 5); }
      for (let col = 0; col < cols; col++) {
        const x = col * px + px * 0.16, y = r * py + py * 0.16;
        const w = px * 0.68, h = py * 0.68;
        ctx.fillStyle = frameHex; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
        ctx.fillStyle = winHex; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x + 2, y + 2, w * 0.35, h - 4);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function addSpot(scene, name, x, z) {
    doorMarkers.push({ name, x, z });
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.95, 24),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.1, transparent: true, opacity: 0.78 })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.04, z);
    scene.add(ring);
  }


  // 1. ТРЦ «КАЛИНА МОЛЛ» (ул. Калинина, 8 — Чуркин)
  function buildKalinaMall(scene, addCol) {
    const x = 180, z = 315;
    const wallMat = new THREE.MeshStandardMaterial({ map: makeWindowTex('#f8fafc', '#0284c7', '#38bdf8', 12, 4, '#0891b2'), roughness: 0.2, metalness: 0.65 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const tealMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.35 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(58, 18, 36), wallMat);
    body.position.set(x, 9, z); body.castShadow = true; body.receiveShadow = true;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(60, 2.2, 38), tealMat);
    crown.position.set(x, 19.1, z);
    const atrium = new THREE.Mesh(new THREE.BoxGeometry(20, 15, 6), trimMat);
    atrium.position.set(x, 7.5, z + 19.5);

    // Въезд в подземный паркинг ТРЦ «Калина Молл»
    const parkGate = new THREE.Mesh(new THREE.BoxGeometry(8, 3.6, 4), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    parkGate.position.set(x + 22, 1.8, z + 18.5);

    const sign = makeSign(18, 2.8, '#0f766e', '#ffffff', 'ТРЦ «КАЛИНА МОЛЛ»', 'УЛ. КАЛИНИНА, 8 • ШОПИНГ • ПОДЗЕМНЫЙ ПАРКИНГ', '#ffffff');
    sign.position.set(x, 16.5, z + 22.7);
    scene.add(body, crown, atrium, parkGate, sign);
    addCol(x, z, 59, 38);
    addSpot(scene, 'ТРЦ «Калина Молл» (Главный вход)', x, z + 24);
  }

  // 2. АВТОРЫНОК «ЗЕЛЁНЫЙ УГОЛ» (террасы на сопке + ряды японских авто)
  function buildGreenCornerMarket(scene, addCol) {
    const x = 318, z = 312;
    const lot = new THREE.Mesh(new THREE.BoxGeometry(56, 0.25, 46), new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(8, 8)));
    lot.position.set(x, -0.05, z); lot.receiveShadow = true;

    // Офис-павильон оформления ДКП и аукционов Японии
    const office = new THREE.Mesh(new THREE.BoxGeometry(16, 4.5, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    office.position.set(x, 2.25, z - 18); office.castShadow = true;
    const sign = makeSign(14, 2.3, '#dc2626', '#facc15', 'АВТОРЫНОК «ЗЕЛЁНЫЙ УГОЛ»', 'ЯПОНСКИЕ АВТО БЕЗ ПРОБЕГА • ПЕРЕКУПЫ • ДКП', '#ffffff');
    sign.position.set(x, 6.2, z - 12.8);

    // Ряды выставленных на продажу японских автомобилей разных цветов
    const carColors = [0xf8fafc, 0x0f172a, 0x94a3b8, 0xdc2626, 0x0284c7, 0xfacc15];
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.85 });
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        const cx = x - 18 + col * 9;
        const cz = z - 6 + row * 11;
        const bodyMat = new THREE.MeshStandardMaterial({ color: carColors[(row * 5 + col) % carColors.length], roughness: 0.3, metalness: 0.4 });
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.75, 4.3), bodyMat);
        chassis.position.set(cx, 0.55, cz); chassis.castShadow = true;
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 2.3), glassMat);
        cabin.position.set(cx, 1.2, cz - 0.15);
        scene.add(chassis, cabin);
      }
    }

    scene.add(lot, office, sign);
    addCol(x, z - 18, 17, 11);
    addSpot(scene, 'Авторынок «Зелёный угол» (Оформление авто)', x, z - 11);
  }


  // 3. ГАРАЖНЫЕ КООПЕРАТИВЫ (ГСК на сопках Нейбута / Баляева)
  function buildGarageCooperative(scene, addCol) {
    const x = 318, z = 402;
    const brickMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const gateColors = [0x1e3a8a, 0x14532d, 0x7f1d1d, 0x475569];

    // Два ряда гаражных боксов с проездом между ними
    [z - 10, z + 10].forEach((rz, rIdx) => {
      const block = new THREE.Mesh(new THREE.BoxGeometry(48, 3.6, 7.5), brickMat);
      block.position.set(x, 1.8, rz); block.castShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(49, 0.4, 8.2), roofMat);
      roof.position.set(x, 3.8, rz);
      scene.add(block, roof);
      addCol(x, rz, 49, 8.2);

      for (let b = 0; b < 8; b++) {
        const gx = x - 21 + b * 6;
        const gate = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 0.25), new THREE.MeshStandardMaterial({ color: gateColors[(b + rIdx) % 4], metalness: 0.5 }));
        gate.position.set(gx, 1.35, rz + (rIdx === 0 ? 3.8 : -3.8));
        scene.add(gate);
      }
    });

    const sign = makeSign(11, 1.9, '#1e293b', '#facc15', 'ГСК «БАЛЯЕВСКИЙ» • ГАРАЖИ', 'ПАРКОВКА • СКЛАДЫ • ПОДПОЛЬНЫЙ ТЮНИНГ', '#facc15');
    sign.position.set(x - 25.5, 4.2, z); sign.rotation.y = -Math.PI / 2;
    scene.add(sign);
    addSpot(scene, 'Гаражный кооператив ГСК (Бокс №14)', x - 15, z - 5.2);
  }

  // 4. МЫС И МАЯК БАСАРГИНА / БУХТА ПАТРОКЛ
  function buildBasarginAndPatrokl(scene, addCol) {
    const x = 468, z = 405;
    // Скалистый мыс и бухта Патрокл
    const cliff = new THREE.Mesh(new THREE.DodecahedronGeometry(16, 1), new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.95 }));
    cliff.scale.set(2.2, 0.45, 1.8); cliff.position.set(x, 1.5, z);
    const bay = new THREE.Mesh(new THREE.BoxGeometry(220, 0.48, 220), new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.18, metalness: 0.65 }));
    bay.position.set(x + 90, -0.28, z + 30);

    // Полосатый красно-белый маяк Басаргина на скале
    for (let ring = 0; ring < 4; ring++) {
      const col = ring % 2 === 0 ? 0xf8fafc : 0xdc2626;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(1.5 - ring * 0.12, 1.65 - ring * 0.12, 3.2, 12), new THREE.MeshStandardMaterial({ color: col }));
      seg.position.set(x, 6.2 + ring * 3.2, z); seg.castShadow = true;
      scene.add(seg);
    }
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 12), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfde047, emissiveIntensity: 1.4 }));
    lantern.position.set(x, 19.2, z);

    const sign = makeSign(9.5, 1.8, '#0f172a', '#38bdf8', 'МЫС БАСАРГИНА • БУХТА ПАТРОКЛ', 'МАЯК • СЕКРЕТНЫЕ ВСТРЕЧИ • РЫБАЛКА', '#38bdf8');
    sign.position.set(x - 16, 3.8, z - 12); sign.rotation.y = -Math.PI / 2;
    scene.add(cliff, bay, lantern, sign);
    addCol(x, z, 12, 12);
    addSpot(scene, 'Маяк Басаргина / Бухта Патрокл', x - 18, z - 8);
  }


  // 5. КАМПУС ДВФУ (о. Русский — синие волнообразные корпуса и белый козырёк 1 в 1)
  function buildDvfuCampus(scene, addCol) {
    const x = 195, z = 610;
    const dvfuGlass = new THREE.MeshStandardMaterial({ map: makeWindowTex('#0284c7', '#0c4a6e', '#7dd3fc', 14, 7, '#ffffff'), roughness: 0.14, metalness: 0.85 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });

    // Главный корпус A и студенческий кампус
    const mainCorp = new THREE.Mesh(new THREE.BoxGeometry(58, 20, 32), dvfuGlass);
    mainCorp.position.set(x, 10, z - 24); mainCorp.castShadow = true;
    const roofWave = new THREE.Mesh(new THREE.BoxGeometry(62, 1.6, 36), whiteMat);
    roofWave.position.set(x, 20.8, z - 24);

    // Колоннада главного входа
    for (let cx = -20; cx <= 20; cx += 5) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 18, 10), whiteMat);
      col.position.set(x + cx, 9, z - 7.5);
      scene.add(col);
    }

    const sign = makeSign(16, 2.6, '#0c4a6e', '#38bdf8', 'ДВФУ • КАМПУС НА О. РУССКИЙ', 'ДАЛЬНЕВОСТОЧНЫЙ ФЕДЕРАЛЬНЫЙ УНИВЕРСИТЕТ', '#ffffff');
    sign.position.set(x, 17.5, z - 5.8);
    scene.add(mainCorp, roofWave, sign);
    addCol(x, z - 24, 59, 34);
    addSpot(scene, 'Кампус ДВФУ (Главный корпус А)', x, z - 4);
  }

  // 6. ТГМУ — ТИХООКЕАНСКИЙ ГОСУДАРСТВЕННЫЙ МЕДИЦИНСКИЙ УНИВЕРСИТЕТ
  function buildTgmuUniversity(scene, addCol) {
    const x = 55, z = 655;
    const wallMat = new THREE.MeshStandardMaterial({ map: makeWindowTex('#fef3c7', '#1e293b', '#ffffff', 10, 4, '#d97706'), roughness: 0.55 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(44, 16, 26), wallMat);
    body.position.set(x, 8, z); body.castShadow = true;
    [-8, -3, 3, 8].forEach(cx => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 12, 12), whiteMat);
      col.position.set(x + cx, 6, z - 13.6);
      scene.add(col);
    });
    const sign = makeSign(15, 2.4, '#065f46', '#facc15', 'ТГМУ • МЕДИЦИНСКИЙ УНИВЕРСИТЕТ', 'ТИХООКЕАНСКИЙ ГОСУДАРСТВЕННЫЙ МЕДУНИВЕРСИТЕТ', '#ffffff');
    sign.position.set(x, 14.2, z - 13.2); sign.rotation.y = Math.PI;
    scene.add(body, sign);
    addCol(x, z, 45, 27);
    addSpot(scene, 'ТГМУ (Тихоокеанский мед. университет)', x, z - 15.5);
  }


  // 7. ВОИНСКАЯ ЧАСТЬ № 12540 В ГЛУШИ В ТАЙГЕ (КПП, вышки, плац, казарма, ангары и густой хвойный лес)
  function buildMilitaryBaseTaiga(scene, addCol) {
    const bx = 305, bz = 665;
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.85 });
    const camoMat = new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.75 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

    // Асфальтовый плац воинской части
    const parade = new THREE.Mesh(new THREE.BoxGeometry(68, 0.14, 56), new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(10, 10)));
    parade.position.set(bx, 0.02, bz); parade.receiveShadow = true;
    scene.add(parade);

    // Периметр бетонного забора с воротами КПП на севере (bz - 29)
    const fBack = new THREE.Mesh(new THREE.BoxGeometry(72, 3.4, 0.45), fenceMat); fBack.position.set(bx, 1.7, bz + 29);
    const fLeft = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.4, 58), fenceMat); fLeft.position.set(bx - 36, 1.7, bz);
    const fRight = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.4, 58), fenceMat); fRight.position.set(bx + 36, 1.7, bz);
    const fFrontL = new THREE.Mesh(new THREE.BoxGeometry(28, 3.4, 0.45), fenceMat); fFrontL.position.set(bx - 22, 1.7, bz - 29);
    const fFrontR = new THREE.Mesh(new THREE.BoxGeometry(28, 3.4, 0.45), fenceMat); fFrontR.position.set(bx + 22, 1.7, bz - 29);
    scene.add(fBack, fLeft, fRight, fFrontL, fFrontR);
    addCol(bx, bz + 29, 72, 0.6); addCol(bx - 36, bz, 0.6, 58); addCol(bx + 36, bz, 0.6, 58);

    // Наблюдательные вышки по углам части
    [[-34, -27], [34, -27], [-34, 27], [34, 27]].forEach(([wx, wz]) => {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(2.4, 7.5, 2.4), darkMat);
      tower.position.set(bx + wx, 3.75, bz + wz);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 3.2), camoMat);
      cabin.position.set(bx + wx, 8.6, bz + wz);
      scene.add(tower, cabin);
    });

    // КПП со шлагбаумом
    const kpp = new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.6, 5.0), camoMat);
    kpp.position.set(bx - 7.5, 1.8, bz - 29);
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.18, 0.18), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    barrier.position.set(bx, 1.2, bz - 29);
    const mSign = makeSign(11, 2.0, '#14532d', '#facc15', 'ВОИНСКАЯ ЧАСТЬ № 12540 • КПП-1', 'МИНОБОРОНЫ РФ • ВЪЕЗД ПО ПРОПУСКАМ', '#facc15');
    mSign.position.set(bx - 7.5, 4.6, bz - 31.6); mSign.rotation.y = Math.PI;
    scene.add(kpp, barrier, mSign);

    // Казарма, Штаб и Ангары военной техники
    const barracks = new THREE.Mesh(new THREE.BoxGeometry(32, 8.5, 14), camoMat);
    barracks.position.set(bx - 14, 4.25, bz + 14); barracks.castShadow = true;
    const hangar1 = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 24, 16, 1, false, 0, Math.PI), darkMat);
    hangar1.rotation.z = Math.PI / 2; hangar1.rotation.y = Math.PI / 2;
    hangar1.position.set(bx + 18, 0.2, bz + 10);
    scene.add(barracks, hangar1);
    addCol(bx - 14, bz + 14, 33, 15); addCol(bx + 18, bz + 10, 15, 24);
    addSpot(scene, 'Воинская часть № 12540 (КПП / Служба)', bx, bz - 31.5);

    // Густая приморская тайга вокруг воинской части (85 кедров и елей)
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.85 });
    const cedarMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.85 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });

    for (let t = 0; t < 85; t++) {
      const ang = (t / 85) * Math.PI * 2;
      const rad = 43 + (t % 6) * 9.5;
      const tx = bx + Math.cos(ang) * rad;
      const tz = bz + Math.sin(ang) * rad;
      if (Math.abs(tx - bx) < 11 && tz < bz - 28) continue;

      const hScale = 0.85 + (t % 4) * 0.22;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 3.5 * hScale, 6), trunkMat);
      tr.position.set(tx, 1.75 * hScale, tz);
      const cr1 = new THREE.Mesh(new THREE.ConeGeometry(2.5 * hScale, 5.5 * hScale, 8), t % 2 === 0 ? pineMat : cedarMat);
      cr1.position.set(tx, 4.8 * hScale, tz); cr1.castShadow = true;
      const cr2 = new THREE.Mesh(new THREE.ConeGeometry(1.8 * hScale, 4.2 * hScale, 8), pineMat);
      cr2.position.set(tx, 7.6 * hScale, tz);
      scene.add(tr, cr1, cr2);
    }
  }

  function init(world) {
    if (!world || !world.scene) return;
    const { scene, colliders } = world;
    const addCol = (cx, cz, w, d) => {
      if (colliders) colliders.push({ minX: cx - w * 0.5, maxX: cx + w * 0.5, minZ: cz - d * 0.5, maxZ: cz + d * 0.5 });
    };

    buildKalinaMall(scene, addCol);
    buildGreenCornerMarket(scene, addCol);
    buildGarageCooperative(scene, addCol);
    buildBasarginAndPatrokl(scene, addCol);
    buildDvfuCampus(scene, addCol);
    buildTgmuUniversity(scene, addCol);
    buildMilitaryBaseTaiga(scene, addCol);
  }

  return { init, doorMarkers };
})();


