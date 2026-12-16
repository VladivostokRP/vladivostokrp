// district_north_artem_3d.js — Ультра-детализированные 1 в 1: Первая/Вторая Речка, СТО/Разборки, Седанка, Шамора, Tigre de Cristal, Склады Угловое и Аэропорт Кневичи (г. Артём)
window.VLDistrictNorthArtem = (function() {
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
  // 1. ЖД ДЕПО / СТАНЦИЯ ПЕРВАЯ РЕЧКА (x = 68, z = -220) и АВТОВОКЗАЛ ВТОРАЯ РЕЧКА (x = 68, z = -310)
  function buildTransportHubs(scene, addCol) {
    // ЖД Депо Первая Речка + стоящая электричка ЭП3Д
    const dx = 68, dz = -220;
    const depot = new THREE.Mesh(new THREE.BoxGeometry(34, 10, 26), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.75 }));
    depot.position.set(dx, 5, dz); depot.castShadow = true;
    const trainBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 28), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    trainBody.position.set(dx + 22, 2.1, dz);
    const trainStripe = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.7, 28.05), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    trainStripe.position.set(dx + 22, 1.8, dz);
    const dSign = makeSign(12, 2.0, '#7f1d1d', '#ffffff', 'ЖД ДЕПО • СТ. ПЕРВАЯ РЕЧКА', 'РЖД • МАШИНИСТ ЭЛЕКТРИЧЕК И ПОЕЗДОВ', '#ffffff');
    dSign.position.set(dx + 17.2, 7.2, dz); dSign.rotation.y = Math.PI / 2;
    scene.add(depot, trainBody, trainStripe, dSign);
    addCol(dx, dz, 35, 27);
    addSpot(scene, 'ЖД Депо Первая Речка (Работа машинистом)', dx + 19, dz);

    // Автовокзал на Второй Речке (ул. Русская, 2А — x = 68, z = -310)
    const bx = 68, bz = -310;
    const terminal = new THREE.Mesh(new THREE.BoxGeometry(28, 7.5, 22), new THREE.MeshStandardMaterial({ map: makeWindowTex('#0284c7', '#e0f2fe', '#0f172a', 8, 2), roughness: 0.25 }));
    terminal.position.set(bx, 3.75, bz); terminal.castShadow = true;
    const platform = new THREE.Mesh(new THREE.BoxGeometry(10, 0.35, 26), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
    platform.position.set(bx + 18, 0.15, bz);
    const bSign = makeSign(11, 2.0, '#0f172a', '#38bdf8', 'АВТОВОКЗАЛ • ВТОРАЯ РЕЧКА', 'УЛ. РУССКАЯ, 2А • МЕЖГОРОД • АВТОБУСЫ', '#38bdf8');
    bSign.position.set(bx + 14.2, 6.0, bz); bSign.rotation.y = Math.PI / 2;
    scene.add(terminal, platform, bSign);
    addCol(bx, bz, 29, 23);
    addSpot(scene, 'Автовокзал Вторая Речка (Водитель автобуса)', bx + 16, bz);
  }

  // 2. СТО И ЯПОНСКИЕ АВТОРАЗБОРКИ (Снеговая / Выселковая — x = 175, z = -220)
  function buildServiceAndJunkyard(scene, addCol) {
    const x = 175, z = -220;
    const garage = new THREE.Mesh(new THREE.BoxGeometry(30, 8.5, 24), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
    garage.position.set(x, 4.25, z); garage.castShadow = true;
    [-6, 0, 6].forEach(gz => {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.4, 3.8), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
      bay.position.set(x - 15.1, 2.2, z + gz);
      scene.add(bay);
    });
    const sign = makeSign(12, 2.0, '#0f172a', '#f97316', 'СТО • ЯПОНСКИЕ АВТОРАЗБОРКИ', 'СНЕГОВАЯ • КОНТРАКТНЫЕ ЗАПЧАСТИ • ТЮНИНГ', '#f97316');
    sign.position.set(x - 15.2, 6.8, z); sign.rotation.y = -Math.PI / 2;
    scene.add(garage, sign);
    addCol(x, z, 31, 25);
    addSpot(scene, 'СТО и Японская авторазборка', x - 17, z);
  }
  // 3. ТЦ «СЕДАНКА СИТИ», КОТТЕДЖНЫЙ ПОСЁЛОК САДГОРОД И БОТАНИЧЕСКИЙ САД ДВО РАН
  function buildSedankaAndBotanical(scene, addCol) {
    // ТЦ «Седанка Сити» (x = 185, z = -425)
    const sx = 185, sz = -425;
    const body = new THREE.Mesh(new THREE.BoxGeometry(52, 15, 32), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }));
    body.position.set(sx, 7.5, sz); body.castShadow = true;
    const band = new THREE.Mesh(new THREE.BoxGeometry(52.4, 2.6, 32.4), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
    band.position.set(sx, 12.8, sz);
    const sSign = makeSign(16, 2.6, '#ea580c', '#ffffff', 'ТРЦ «СЕДАНКА СИТИ»', 'СЕДАНКА • МАГАЗИНЫ • КИНОТЕАТР', '#ffffff');
    sSign.position.set(sx - 26.2, 11.5, sz); sSign.rotation.y = -Math.PI / 2;
    scene.add(body, band, sSign);
    addCol(sx, sz, 53, 33);
    addSpot(scene, 'ТРЦ «Седанка Сити»', sx - 28, sz);

    // Элитный коттеджный посёлок Садгород / Седанка (x = 58, z = -425)
    const cx = 58, cz = -425;
    [[-14, -14], [14, -14], [-14, 14], [14, 14]].forEach(([ox, oz]) => {
      const villa = new THREE.Mesh(new THREE.BoxGeometry(13, 7.5, 11), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 }));
      villa.position.set(cx + ox, 3.75, cz + oz); villa.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(9.5, 3.2, 4), new THREE.MeshStandardMaterial({ color: 0x7c2d12 }));
      roof.position.set(cx + ox, 9.1, cz + oz); roof.rotation.y = Math.PI / 4;
      scene.add(villa, roof);
      addCol(cx + ox, cz + oz, 14, 12);
    });
    const cSign = makeSign(11, 1.9, '#14532d', '#facc15', 'КП «САДГОРОД • СЕДАНКА»', 'ЭЛИТНЫЕ КОТТЕДЖИ У МОРЯ • БАЗЫ СЕМЕЙ', '#facc15');
    cSign.position.set(cx + 28, 4.5, cz); cSign.rotation.y = Math.PI / 2;
    scene.add(cSign);
    addSpot(scene, 'Коттеджный посёлок Садгород (КПП)', cx + 30, cz);

    // Ботанический сад-институт ДВО РАН (ул. Маковского, 142 — x = 305, z = -395)
    const bx = 305, bz = -395;
    const glassDome = new THREE.Mesh(new THREE.CylinderGeometry(11, 12, 8, 16), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 }));
    glassDome.position.set(bx, 4, bz);
    const bSign = makeSign(12, 2.0, '#065f46', '#4ade80', 'БОТАНИЧЕСКИЙ САД ДВО РАН', 'МАКОВСКОГО, 142 • ЗАПОВЕДНЫЙ ЛЕС • ТРАВЫ', '#ffffff');
    bSign.position.set(bx - 16, 4.5, bz); bSign.rotation.y = -Math.PI / 2;
    scene.add(glassDome, bSign);
    addCol(bx, bz, 24, 24);
    addSpot(scene, 'Ботанический сад ДВО РАН (Оранжерея)', bx - 18, bz);

    const treeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03 });
    for (let i = 0; i < 45; i++) {
      const tx = bx - 35 + (i % 9) * 9.5;
      const tz = bz - 35 + Math.floor(i / 9) * 16;
      if (Math.hypot(tx - bx, tz - bz) < 16) continue;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 3, 6), trunkMat); tr.position.set(tx, 1.5, tz);
      const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 1), treeMat); cr.position.set(tx, 4.4, tz);
      scene.add(tr, cr);
    }
  }
  // 4. ПРИДОРОЖНЫЕ ПИТ-СТОПЫ НА ОБЪЕЗДНОЙ, ПЛЯЖ ШАМОРА И КАЗИНО TIGRE DE CRISTAL
  function buildResortAndCasino(scene, addCol) {
    // Два придорожных Пит-стопа вдоль скоростной объездной «Седанка — Патрокл» (x = 388)
    [-120, 140].forEach((pz, idx) => {
      const px = 388;
      const cafe = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 14), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
      cafe.position.set(px, 2.1, pz); cafe.castShadow = true;
      const pSign = makeSign(8.5, 1.6, '#0f172a', '#facc15', `ПИТ-СТОП АВТОКАФЕ №${idx + 1}`, 'КОФЕ И ЕДА ИЗ ОКНА АВТО • СБОР ГОНЩИКОВ', '#facc15');
      pSign.position.set(px + 5.2, 3.8, pz); pSign.rotation.y = Math.PI / 2;
      scene.add(cafe, pSign);
      addCol(px, pz, 11, 15);
      addSpot(scene, `Пит-стоп Автокафе №${idx + 1}`, px + 7.5, pz);
    });

    // Бухта Лазурная (Шамора — x = 548, z = -310)
    const shx = 548, shz = -310;
    const cafeDeck = new THREE.Mesh(new THREE.BoxGeometry(18, 4.5, 34), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 }));
    cafeDeck.position.set(shx, 2.25, shz); cafeDeck.castShadow = true;
    const shSign = makeSign(12, 2.1, '#0284c7', '#fde047', 'БУХТА ЛАЗУРНАЯ (ШАМОРА)', 'ПЛЯЖ • КАФЕ • АРЕНДА ГИДРОЦИКЛОВ', '#ffffff');
    shSign.position.set(shx - 9.2, 5.2, shz); shSign.rotation.y = -Math.PI / 2;
    scene.add(cafeDeck, shSign);
    addCol(shx, shz, 19, 35);
    addSpot(scene, 'Бухта Лазурная (Шамора — Пляж / Кафе)', shx - 11.5, shz);

    // Игорная зона «Приморье» / Tigre de Cristal (x = 535, z = -425)
    const cx = 535, cz = -425;
    const goldGlass = new THREE.MeshStandardMaterial({ map: makeWindowTex('#78350f', '#facc15', '#fef08a', 12, 7, '#f59e0b'), roughness: 0.14, metalness: 0.9 });
    const casino = new THREE.Mesh(new THREE.BoxGeometry(46, 22, 30), goldGlass);
    casino.position.set(cx, 11, cz); casino.castShadow = true;
    const cSign = makeSign(16, 2.6, '#1c1917', '#facc15', 'TIGRE DE CRISTAL • КАЗИНО', 'ИГОРНАЯ ЗОНА «ПРИМОРЬЕ» • VIP-КЛУБ • ОТЕЛЬ', '#facc15');
    cSign.position.set(cx, 18.5, cz + 15.2);
    scene.add(casino, cSign);
    addCol(cx, cz, 47, 31);
    addSpot(scene, 'Казино Tigre de Cristal (Главный вход)', cx, cz + 17.5);
  }
  // 5. СКЛАДСКОЙ КОМПЛЕКС УГЛОВОЕ / АРТЁМ И МЕЖДУНАРОДНЫЙ АЭРОПОРТ ВЛАДИВОСТОК (КНЕВИЧИ)
  function buildLogisticsAndAirport(scene, addCol) {
    // Крупный логистический терминал Угловое / Артём (x = 195, z = -535)
    const lx = 195, lz = -535;
    const hub = new THREE.Mesh(new THREE.BoxGeometry(48, 13, 34), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.4 }));
    hub.position.set(lx, 6.5, lz); hub.castShadow = true;
    const lSign = makeSign(15, 2.4, '#0f172a', '#facc15', 'ЛОГИСТИЧЕСКИЙ ХАБ «УГЛОВОЕ — АРТЁМ»', 'ГЛАВНАЯ БАЗА ДАЛЬНОБОЙЩИКОВ • СКЛАДЫ', '#facc15');
    lSign.position.set(lx - 24.2, 9.5, lz); lSign.rotation.y = -Math.PI / 2;
    scene.add(hub, lSign);
    addCol(lx, lz, 49, 35);
    addSpot(scene, 'Логистический терминал Угловое / Артём', lx - 26.5, lz);

    // МЕЖДУНАРОДНЫЙ АЭРОПОРТ ВЛАДИВОСТОК (КНЕВИЧИ, г. Артём — x = 120, z = -645)
    const ax = 120, az = -645;
    const termMat = new THREE.MeshStandardMaterial({ map: makeWindowTex('#0c4a6e', '#38bdf8', '#f8fafc', 16, 4), roughness: 0.15, metalness: 0.85 });
    const terminal = new THREE.Mesh(new THREE.BoxGeometry(74, 16, 26), termMat);
    terminal.position.set(ax, 8, az); terminal.castShadow = true;
    const waveRoof = new THREE.Mesh(new THREE.BoxGeometry(78, 1.8, 30), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    waveRoof.position.set(ax, 16.8, az);

    // Диспетчерская вышка КДП аэропорта
    const atcTower = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.0, 26, 12), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    atcTower.position.set(ax + 46, 13, az - 6);
    const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 3.2, 4.0, 12), termMat);
    atcCab.position.set(ax + 46, 27.5, az - 6);

    // Взлётно-посадочная полоса (ВПП) и припаркованный пассажирский лайнер
    const runway = new THREE.Mesh(new THREE.BoxGeometry(260, 0.2, 28), new THREE.MeshStandardMaterial(VLTextures.createAsphaltSet(26, 4)));
    runway.position.set(ax, -0.05, az - 52); runway.receiveShadow = true;
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 32, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    fuselage.rotation.z = Math.PI / 2; fuselage.position.set(ax - 28, 3.2, az - 28);
    const wings = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.35, 30), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
    wings.position.set(ax - 28, 3.0, az - 28);

    const aSign = makeSign(22, 3.0, '#0f172a', '#38bdf8', 'МЕЖДУНАРОДНЫЙ АЭРОПОРТ ВЛАДИВОСТОК (КНЕВИЧИ)', 'г. АРТЁМ • РЕГИСТРАЦИЯ • РАБОТА ПИЛОТОМ • АВИАЦИЯ', '#38bdf8');
    aSign.position.set(ax, 14.5, az + 13.2);

    scene.add(terminal, waveRoof, atcTower, atcCab, runway, fuselage, wings, aSign);
    addCol(ax, az, 75, 27);
    addSpot(scene, 'Аэропорт Владивосток (Кневичи — Вход в терминал)', ax, az + 15.5);
  }
  function init(world) {
    if (!world || !world.scene) return;
    const { scene, colliders } = world;
    const addCol = (cx, cz, w, d) => {
      if (colliders) colliders.push({ minX: cx - w * 0.5, maxX: cx + w * 0.5, minZ: cz - d * 0.5, maxZ: cz + d * 0.5 });
    };

    buildTransportHubs(scene, addCol);
    buildServiceAndJunkyard(scene, addCol);
    buildSedankaAndBotanical(scene, addCol);
    buildResortAndCasino(scene, addCol);
    buildLogisticsAndAirport(scene, addCol);
  }

  return { init, doorMarkers };
})();
