// district_egersheld_center_3d.js — Ультра-детализированные здания 1 в 1: Эгершельд и Центр Владивостока
window.VLDistrictCenter = (function() {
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
        ctx.fillStyle = frameHex; ctx.fillRect(x - 2, y - 2, w + 4, wh + 4);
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

  function addFlag(g, x, y, z) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.2, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8 }));
    pole.position.set(x, y + 2.6, z); g.add(pole);
    [0xffffff, 0x1d4ed8, 0xdc2626].forEach((col, i) => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.42, 0.06), new THREE.MeshStandardMaterial({ color: col }));
      s.position.set(x + 1.15, y + 4.8 - i * 0.42, z); g.add(s);
    });
  }

  // 1. МАЯК ТОКАРЕВСКОГО (крайняя южная точка Эгершельда на каменной косе)
  function buildTokarevskyLighthouse(scene, addCol) {
    const x = -45, z = 398;
    // Каменная коса, уходящая в воду (z = 340..405)
    const spit = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.65, 68), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 }));
    spit.position.set(x, 0.05, 372); spit.receiveShadow = true;
    // Вокруг вода пролива Босфор Восточный
    const bay = new THREE.Mesh(new THREE.BoxGeometry(340, 0.45, 160), new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.18, metalness: 0.65 }));
    bay.position.set(-45, -0.30, 390);

    // Восьмигранный каменный фундамент и белая башня маяка 1 в 1
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.0, 2.6, 8), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 }));
    base.position.set(x, 1.3, z);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 2.1, 12.5, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
    tower.position.set(x, 8.8, z); tower.castShadow = true;
    const redLantern = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 2.2, 12), new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 0.8 }));
    redLantern.position.set(x, 16.0, z);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.55, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    dome.position.set(x, 17.1, z);

    const sign = makeSign(6.5, 1.3, '#0f172a', '#ef4444', 'МАЯК ТОКАРЕВСКОГО', 'ЭГЕРШЕЛЬД • КРАЙ ЗЕМЛИ', '#ffffff');
    sign.position.set(x, 3.6, z - 3.6); sign.rotation.y = Math.PI;
    scene.add(spit, bay, base, tower, redLantern, dome, sign);
    addCol(x, z, 6.5, 6.5);
    addSpot(scene, 'Маяк Токаревского (Рыбалка / Встречи)', x, z - 5.5);
  }

  // 2. ЖК «АКВАМАРИН» (ул. Арсеньева, 2 — бирюзовый небоскрёб с вертолётной площадкой)
  function buildAquamarineTower(scene, addCol) {
    const x = -94, z = 255;
    const glassMat = new THREE.MeshStandardMaterial({ map: makeWindowTex('#0e7490', '#22d3ee', '#f8fafc', 12, 24, '#0891b2'), roughness: 0.12, metalness: 0.85 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });

    const tower = new THREE.Mesh(new THREE.BoxGeometry(24, 72, 24), glassMat);
    tower.position.set(x, 36, z); tower.castShadow = true;
    const podium = new THREE.Mesh(new THREE.BoxGeometry(30, 7, 30), whiteMat);
    podium.position.set(x, 3.5, z);
    // Вертолётная площадка H на крыше
    const heliPad = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 0.5, 24), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    heliPad.position.set(x, 72.3, z);
    const sign = makeSign(11, 2.0, '#0891b2', '#ffffff', 'ЖК «АКВАМАРИН»', 'УЛ. АРСЕНЬЕВА, 2 • ЭЛИТНЫЕ АПАРТАМЕНТЫ', '#ffffff');
    sign.position.set(x + 15.2, 6.0, z); sign.rotation.y = Math.PI / 2;

    scene.add(tower, podium, heliPad, sign);
    addCol(x, z, 31, 31);
    addSpot(scene, 'ЖК «Аквамарин» (Ресепшн / Лифт на крышу)', x + 17, z);
  }

  // 3. МОРСКОЙ ВОКЗАЛ (ул. Нижнепортовая, 1 — белый лайнер + пирс + теплоход)
  function buildMarineTerminal(scene, addCol) {
    const x = -96, z = 152;
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const blueGlass = new THREE.MeshStandardMaterial({ map: makeWindowTex('#f8fafc', '#0284c7', '#94a3b8', 12, 4), roughness: 0.2 });

    const lowerDeck = new THREE.Mesh(new THREE.BoxGeometry(26, 9, 54), blueGlass);
    lowerDeck.position.set(x, 4.5, z); lowerDeck.castShadow = true;
    const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(18, 5.5, 38), whiteMat);
    upperDeck.position.set(x - 2, 11.75, z);
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 6.5, 14), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
    funnel.position.set(x - 2, 17.5, z - 6);

    // Пирс и стоящий у причала морской лайнер
    const pier = new THREE.Mesh(new THREE.BoxGeometry(16, 1.1, 60), new THREE.MeshStandardMaterial({ color: 0x64748b }));
    pier.position.set(x - 22, 0.35, z);
    const shipHull = new THREE.Mesh(new THREE.BoxGeometry(11, 6.5, 48), whiteMat);
    shipHull.position.set(x - 36, 2.8, z);

    const sign = makeSign(13, 2.2, '#0284c7', '#ffffff', 'МОРСКОЙ ВОКЗАЛ ВЛАДИВОСТОКА', 'НИЖНЕПОРТОВАЯ, 1 • ПОРТ • АРЕНДА КАТЕРОВ', '#ffffff');
    sign.position.set(x + 13.2, 7.5, z); sign.rotation.y = Math.PI / 2;

    scene.add(lowerDeck, upperDeck, funnel, pier, shipHull, sign);
    addCol(x, z, 27, 55);
    addSpot(scene, 'Морской вокзал (Порт / Катера)', x + 15, z);
  }

  // 4. КИНОТЕАТР «ОКЕАН» (Набережная, 3) и СК «ОЛИМПИЕЦ» (Батарейная, 2)
  function buildOkeanAndOlimpiets(scene, addCol) {
    // Кинотеатр «Океан» — цилиндрический стеклянный фасад 1 в 1
    const kx = -94, kz = 84;
    const cylGlass = new THREE.MeshStandardMaterial({ map: makeWindowTex('#0f172a', '#38bdf8', '#e2e8f0', 18, 4), roughness: 0.15, metalness: 0.8 });
    const rotunda = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 13, 28), cylGlass);
    rotunda.position.set(kx, 6.5, kz); rotunda.castShadow = true;
    const roofCap = new THREE.Mesh(new THREE.CylinderGeometry(17.2, 17.2, 1.4, 28), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    roofCap.position.set(kx, 13.6, kz);
    const kSign = makeSign(11, 2.1, '#0f172a', '#38bdf8', 'КИНОТЕАТР «ОКЕАН» IMAX', 'УЛ. НАБЕРЕЖНАЯ, 3 • СПОРТИВНАЯ НАБЕРЕЖНАЯ', '#38bdf8');
    kSign.position.set(kx + 16.4, 10.5, kz); kSign.rotation.y = Math.PI / 2;
    scene.add(rotunda, roofCap, kSign);
    addCol(kx, kz, 32, 32);
    addSpot(scene, 'Кинотеатр «Океан» (Тусовка / Кино)', kx + 18, kz);

    // СК «Олимпиец» (ул. Батарейная, 2)
    const ox = -94, oz = 12;
    const hall = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 36), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 }));
    hall.position.set(ox, 6, oz); hall.castShadow = true;
    const arch = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 36, 18, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
    arch.rotation.x = Math.PI / 2; arch.position.set(ox, 12, oz);
    const oSign = makeSign(12, 2.0, '#1e3a8a', '#facc15', 'СК «ОЛИМПИЕЦ»', 'УЛ. БАТАРЕЙНАЯ, 2 • СПОРТЗАЛ • БОКС • ММА', '#facc15');
    oSign.position.set(ox + 14.2, 8.2, oz); oSign.rotation.y = Math.PI / 2;
    scene.add(hall, arch, oSign);
    addCol(ox, oz, 29, 37);
    addSpot(scene, 'СК «Олимпиец» (Спортзал / Тренировки)', ox + 16, oz);
  }

  // 5. ПРАВИТЕЛЬСТВО ПРИМОРСКОГО КРАЯ, УМВД, УФСБ, ПРОКУРАТУРА И СУД
  function buildGovQuarter(scene, addCol) {
    // Правительство Приморского края («Белый дом», x = 166, z = 4)
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const govGlass = new THREE.MeshStandardMaterial({ map: makeWindowTex('#f1f5f9', '#0f172a', '#cbd5e1', 10, 14), roughness: 0.25 });
    const gBase = new THREE.Mesh(new THREE.BoxGeometry(36, 7.5, 28), whiteMat); gBase.position.set(166, 3.75, 4); gBase.castShadow = true;
    const gTower = new THREE.Mesh(new THREE.BoxGeometry(24, 46, 16), govGlass); gTower.position.set(168, 23, 4); gTower.castShadow = true;
    addFlag(scene, 168, 46, 4);
    const gSign = makeSign(10, 1.9, '#0f172a', '#facc15', 'ПРАВИТЕЛЬСТВО ПРИМОРСКОГО КРАЯ', 'АДМИНИСТРАЦИЯ г. ВЛАДИВОСТОКА', '#ffffff');
    gSign.position.set(147.8, 5.4, 4); gSign.rotation.y = -Math.PI / 2;
    scene.add(gBase, gTower, gSign); addCol(166, 4, 37, 29); addSpot(scene, 'Правительство Приморского края', 145, 4);

    // УМВД России по г. Владивостоку / ГИБДД (x = 166, z = 82)
    const mvdBody = new THREE.Mesh(new THREE.BoxGeometry(30, 17, 24), new THREE.MeshStandardMaterial({ map: makeWindowTex('#e2e8f0', '#1e3a8a', '#94a3b8', 8, 5, '#1d4ed8'), roughness: 0.55 }));
    mvdBody.position.set(166, 8.5, 82); mvdBody.castShadow = true;
    addFlag(scene, 155, 17, 82);
    const mSign = makeSign(9.5, 1.8, '#1e3a8a', '#facc15', 'УМВД РОССИИ ПО г. ВЛАДИВОСТОКУ', 'ДЕЖУРНАЯ ЧАСТЬ • ГИБДД (102)', '#facc15');
    mSign.position.set(150.8, 6.2, 82); mSign.rotation.y = -Math.PI / 2;
    scene.add(mvdBody, mSign); addCol(166, 82, 31, 25); addSpot(scene, 'УМВД / ГИБДД Владивостока', 148, 82);

    // УФСБ по Приморскому краю (Алеутская, 44 — x = 74, z = 4)
    const fsbBody = new THREE.Mesh(new THREE.BoxGeometry(28, 19, 32), new THREE.MeshStandardMaterial({ map: makeWindowTex('#d6c7b2', '#1e293b', '#f8fafc', 9, 5), roughness: 0.65 }));
    fsbBody.position.set(74, 9.5, 4); fsbBody.castShadow = true;
    for (let cz = -7.5; cz <= 7.5; cz += 3.0) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 13.5, 12), new THREE.MeshStandardMaterial({ color: 0xe7dec8 }));
      col.position.set(89.2, 9.5, 4 + cz); scene.add(col);
    }
    addFlag(scene, 84, 19, 4);
    const fSign = makeSign(8.0, 1.6, '#1c1917', '#eab308', 'УФСБ РОССИИ', 'ПО ПРИМОРСКОМУ КРАЮ (АЛЕУТСКАЯ, 44)', '#facc15');
    fSign.position.set(88.3, 4.8, 4); fSign.rotation.y = Math.PI / 2;
    scene.add(fsbBody, fSign); addCol(74, 4, 29, 33); addSpot(scene, 'УФСБ по Приморскому краю', 91, 4);

    // Прокуратура (x = 74, z = 82) и Краевой суд (x = 74, z = 124)
    const procBody = new THREE.Mesh(new THREE.BoxGeometry(26, 15, 22), new THREE.MeshStandardMaterial({ map: makeWindowTex('#cbd5e1', '#0f172a', '#ffffff', 7, 4), roughness: 0.6 }));
    procBody.position.set(74, 7.5, 82); procBody.castShadow = true;
    const pSign = makeSign(8.0, 1.6, '#0f172a', '#38bdf8', 'ПРОКУРАТУРА', 'ПРИМОРСКОГО КРАЯ', '#ffffff');
    pSign.position.set(87.2, 5.2, 82); pSign.rotation.y = Math.PI / 2;
    scene.add(procBody, pSign); addCol(74, 82, 27, 23); addSpot(scene, 'Прокуратура Приморского края', 89, 82);

    const courtBody = new THREE.Mesh(new THREE.BoxGeometry(26, 16, 24), new THREE.MeshStandardMaterial({ map: makeWindowTex('#f1f5f9', '#1e293b', '#94a3b8', 8, 4), roughness: 0.5 }));
    courtBody.position.set(74, 8.0, 124); courtBody.castShadow = true;
    const cSign = makeSign(8.0, 1.6, '#334155', '#facc15', 'ПРИМОРСКИЙ КРАЕВОЙ СУД', 'СУДЕБНЫЙ ДЕПАРТАМЕНТ', '#facc15');
    cSign.position.set(87.2, 12.5, 124); cSign.rotation.y = Math.PI / 2;
    scene.add(courtBody, cSign); addCol(74, 124, 27, 25); addSpot(scene, 'Приморский краевой суд', 89, 124);
  }

  // 6. СБЕР / БАНК НА ОКЕАНСКОМ, БЦ «ФРЕШ ПЛАЗА» И РЕСТОРАН «СУПРА РОМАНИ»
  function buildBusinessAndSupra(scene, addCol) {
    // Сбер / Дальневосточный Банк на Океанском проспекте (x = 166, z = 124)
    const bankMat = new THREE.MeshStandardMaterial({ map: makeWindowTex('#065f46', '#10b981', '#ecfdf5', 8, 8), roughness: 0.14, metalness: 0.85 });
    const bank = new THREE.Mesh(new THREE.BoxGeometry(28, 22, 24), bankMat);
    bank.position.set(166, 11, 124); bank.castShadow = true;
    const bSign = makeSign(10, 2.0, '#064e3b', '#4ade80', 'СБЕР / ДВБАНК • ОКЕАНСКИЙ ПР.', 'СЧЕТА • КРЕДИТЫ • ИНКАССАЦИЯ', '#4ade80');
    bSign.position.set(151.8, 6.5, 124); bSign.rotation.y = -Math.PI / 2;
    scene.add(bank, bSign); addCol(166, 124, 29, 25); addSpot(scene, 'Банк на Океанском проспекте', 149, 124);

    // БЦ «Фреш Плаза» (Океанский пр., 17 — x = 74, z = -42) — стеклянный деловой небоскрёб
    const fpMat = new THREE.MeshStandardMaterial({ map: makeWindowTex('#0f172a', '#0284c7', '#38bdf8', 10, 18), roughness: 0.12, metalness: 0.9 });
    const fpTower = new THREE.Mesh(new THREE.BoxGeometry(24, 54, 24), fpMat);
    fpTower.position.set(74, 27, -42); fpTower.castShadow = true;
    const fpSign = makeSign(10, 1.9, '#0f172a', '#38bdf8', 'БЦ «ФРЕШ ПЛАЗА»', 'ОКЕАНСКИЙ ПР., 17 • ОФИСЫ • БИРЖА', '#38bdf8');
    fpSign.position.set(86.2, 6.2, -42); fpSign.rotation.y = Math.PI / 2;
    scene.add(fpTower, fpSign); addCol(74, -42, 25, 25); addSpot(scene, 'БЦ «Фреш Плаза» (Офисы / ЧОП)', 88, -42);

    // Ресторан «Супра Романи» (Океанский пр., 117 — x = 166, z = -42)
    const supraBody = new THREE.Mesh(new THREE.BoxGeometry(26, 9.5, 22), new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65 }));
    supraBody.position.set(166, 4.75, -42); supraBody.castShadow = true;
    const veranda = new THREE.Mesh(new THREE.BoxGeometry(6, 3.8, 20), new THREE.MeshStandardMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.75 }));
    veranda.position.set(150, 1.9, -42);
    const sSign = makeSign(11, 2.0, '#451a03', '#f59e0b', 'РЕСТОРАН «СУПРА РОМАНИ»', 'ОКЕАНСКИЙ ПР., 117 • ГРУЗИНСКАЯ КУХНЯ', '#fcd34d');
    sSign.position.set(152.8, 6.8, -42); sSign.rotation.y = -Math.PI / 2;
    scene.add(supraBody, veranda, sSign); addCol(166, -42, 27, 23); addSpot(scene, 'Ресторан «Супра Романи» (Банкеты / Еда)', 146, -42);
  }

  // 7. ТЕЛЕЦЕНТР ГТРК «ВЛАДИВОСТОК» С ТЕЛЕВЫШКОЙ (Уборевича, 20А — x = 74, z = -96)
  function buildTelecenter(scene, addCol) {
    const x = 74, z = -96;
    const studio = new THREE.Mesh(new THREE.BoxGeometry(26, 13, 22), new THREE.MeshStandardMaterial({ map: makeWindowTex('#e2e8f0', '#1e293b', '#38bdf8', 7, 3), roughness: 0.5 }));
    studio.position.set(x, 6.5, z); studio.castShadow = true;

    // Высокая красно-белая телевышка ГТРК
    for (let seg = 0; seg < 6; seg++) {
      const col = seg % 2 === 0 ? 0xdc2626 : 0xf8fafc;
      const rBot = 3.2 - seg * 0.42, rTop = 3.2 - (seg + 1) * 0.42;
      const part = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, 9, 4), new THREE.MeshStandardMaterial({ color: col, wireframe: true }));
      part.position.set(x - 6, 17.5 + seg * 9, z);
      scene.add(part);
    }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff0000, emissiveIntensity: 1.8 }));
    beacon.position.set(x - 6, 68, z);

    const sign = makeSign(10, 1.9, '#0f172a', '#ef4444', 'ГТРК «ВЛАДИВОСТОК» • ТЕЛЕЦЕНТР', 'УБОРЕВИЧА, 20А • СМИ • ПРЯМЫЕ ЭФИРЫ', '#ffffff');
    sign.position.set(x + 13.2, 6.5, z); sign.rotation.y = Math.PI / 2;

    scene.add(studio, beacon, sign);
    addCol(x, z, 27, 23);
    addSpot(scene, 'Телецентр ГТРК «Владивосток» (СМИ)', x + 15, z);
  }

  // 8. ДАЛЬЗАВОД И НАБЕРЕЖНАЯ ЦЕСАРЕВИЧА (Светланская, 72 — x = 290, z = 115..152)
  function buildDalzavodAndTsarevich(scene, addCol) {
    // Судоремонтные цеха Дальзавода
    const brickMat = new THREE.MeshStandardMaterial({ map: makeWindowTex('#7f1d1d', '#1e293b', '#f8fafc', 10, 3), roughness: 0.78 });
    const workshop = new THREE.Mesh(new THREE.BoxGeometry(44, 15, 26), brickMat);
    workshop.position.set(295, 7.5, 112); workshop.castShadow = true;
    const dSign = makeSign(13, 2.2, '#450a0a', '#facc15', 'ЦЕНТР СУДОРЕМОНТА «ДАЛЬЗАВОД»', 'СВЕТЛАНСКАЯ, 72 • ДОКИ • ПРОМЗОНА', '#facc15');
    dSign.position.set(272.8, 9.5, 112); dSign.rotation.y = -Math.PI / 2;
    scene.add(workshop, dSign); addCol(295, 112, 45, 27); addSpot(scene, 'Дальзавод (Цех / Промзона)', 270, 112);

    // Набережная Цесаревича у бухты Золотой Рог (x = 295, z = 148)
    const prom = new THREE.Mesh(new THREE.BoxGeometry(56, 0.3, 22), new THREE.MeshStandardMaterial(VLTextures.createCobbleSet(14, 6)));
    prom.position.set(295, 0.02, 148); prom.receiveShadow = true;
    const redArchMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.6, roughness: 0.4 });
    [278, 295, 312].forEach(ax => {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.35, 8, 18, Math.PI), redArchMat);
      arch.position.set(ax, 0.2, 152); scene.add(arch);
    });
    const nSign = makeSign(12, 2.0, '#0f172a', '#ef4444', 'НАБЕРЕЖНАЯ ЦЕСАРЕВИЧА', 'ПРОГУЛОЧНАЯ ЗОНА • ГРАФФИТИ • БУХТА', '#ffffff');
    nSign.position.set(272, 4.5, 144); nSign.rotation.y = -Math.PI / 2;
    scene.add(prom, nSign);
  }

  // 9. ГОРОДСКАЯ БОЛЬНИЦА №1, ВОЕНКОМАТ, МАГАЗИН 24/7 + АПТЕКА И МЧС
  function buildMedicalAndServices(scene, addCol) {
    // Городская больница №1 (x = 166, z = -96)
    const hosp = new THREE.Mesh(new THREE.BoxGeometry(32, 19, 24), new THREE.MeshStandardMaterial({ map: makeWindowTex('#f8fafc', '#0284c7', '#cbd5e1', 9, 5, '#38bdf8'), roughness: 0.5 }));
    hosp.position.set(166, 9.5, -96); hosp.castShadow = true;
    const hSign = makeSign(10, 2.0, '#ffffff', '#dc2626', 'ГОРОДСКАЯ БОЛЬНИЦА №1', 'ПРИЁМНОЕ ОТДЕЛЕНИЕ СМП (103)', '#dc2626');
    hSign.position.set(149.8, 6.2, -96); hSign.rotation.y = -Math.PI / 2;
    scene.add(hosp, hSign); addCol(166, -96, 33, 25); addSpot(scene, 'Городская больница №1', 147, -96);

    // Военный комиссариат (x = 290, z = 68)
    const voen = new THREE.Mesh(new THREE.BoxGeometry(26, 11.5, 20), new THREE.MeshStandardMaterial({ map: makeWindowTex('#9a3412', '#1e293b', '#f8fafc', 7, 3), roughness: 0.75 }));
    voen.position.set(290, 5.75, 68); voen.castShadow = true;
    const vSign = makeSign(9.0, 1.8, '#14532d', '#facc15', 'ВОЕННЫЙ КОМИССАРИАТ', 'ПРИЗЫВНОЙ ПУНКТ г. ВЛАДИВОСТОКА', '#facc15');
    vSign.position.set(276.8, 5.2, 68); vSign.rotation.y = -Math.PI / 2;
    scene.add(voen, vSign); addCol(290, 68, 27, 21); addSpot(scene, 'Военный комиссариат', 274, 68);

    // Супермаркет 24/7 + Аптека (x = -76, z = -34)
    const shop = new THREE.Mesh(new THREE.BoxGeometry(20, 6.2, 18), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 }));
    shop.position.set(-76, 3.1, -34); shop.castShadow = true;
    const sSign = makeSign(10.5, 1.8, '#0f172a', '#4ade80', 'СУПЕРМАРКЕТ 24/7 • АПТЕКА', 'ПРОДУКТЫ • ВОДА • АПТЕЧКИ • АДРЕНАЛИН', '#4ade80');
    sSign.position.set(-65.8, 4.8, -34); sSign.rotation.y = Math.PI / 2;
    scene.add(shop, sSign); addCol(-76, -34, 21, 19); addSpot(scene, 'Магазин 24/7 и Аптека', -63, -34);

    // Пожарная часть МЧС №1 (x = -76, z = -68)
    const mchs = new THREE.Mesh(new THREE.BoxGeometry(22, 9.5, 18), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 }));
    mchs.position.set(-76, 4.75, -68); mchs.castShadow = true;
    const fSign = makeSign(10, 1.8, '#0f172a', '#f97316', 'МЧС РОССИИ • ПОЖАРНАЯ ЧАСТЬ №1', 'СЛУЖБА СПАСЕНИЯ (01 / 101)', '#f97316');
    fSign.position.set(-64.8, 7.2, -68); fSign.rotation.y = Math.PI / 2;
    scene.add(mchs, fSign); addCol(-76, -68, 23, 19); addSpot(scene, 'Пожарная часть МЧС', -62, -68);
  }

  function init(world) {
    if (!world || !world.scene) return;
    const { scene, colliders } = world;
    const addCol = (cx, cz, w, d) => {
      if (colliders) colliders.push({ minX: cx - w * 0.5, maxX: cx + w * 0.5, minZ: cz - d * 0.5, maxZ: cz + d * 0.5 });
    };

    buildTokarevskyLighthouse(scene, addCol);
    buildAquamarineTower(scene, addCol);
    buildMarineTerminal(scene, addCol);
    buildOkeanAndOlimpiets(scene, addCol);
    buildGovQuarter(scene, addCol);
    buildBusinessAndSupra(scene, addCol);
    buildTelecenter(scene, addCol);
    buildDalzavodAndTsarevich(scene, addCol);
    buildMedicalAndServices(scene, addCol);
  }

  return { init, doorMarkers };
})();

