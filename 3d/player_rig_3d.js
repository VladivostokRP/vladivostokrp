// player_rig_3d.js — Нормальное лицо/причёска, воинское приветствие к виску, сидеть со сдвигом назад, удары и прыжок (v5)
window.VLPlayerRig = (function() {
  function createCharacter() {
    const root = new THREE.Group();
    const mats = {
      skin: new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.52 }),
      hair: new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 }),
      eyeWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 }),
      pupil: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 }),
      lips: new THREE.MeshStandardMaterial({ color: 0xc2786b, roughness: 0.65 }),
      top: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 }),
      topAccent: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 }),
      pants: new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 }),
      shoes: new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.4 }),
      sole: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 })
    };

    const pelvis = new THREE.Group();
    pelvis.position.y = 0.94;
    root.add(pelvis);

    const hipMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.155, 0.18, 18), mats.pants);
    hipMesh.scale.set(1.18, 1, 0.76); hipMesh.castShadow = true;
    pelvis.add(hipMesh);

    const spine = new THREE.Group();
    spine.position.y = 0.08;
    pelvis.add(spine);

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.165, 0.50, 20), mats.top);
    chest.scale.set(1.18, 1, 0.74); chest.position.y = 0.25; chest.castShadow = true;
    spine.add(chest);

    const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.032, 12, 22), mats.topAccent);
    hoodCollar.rotation.x = Math.PI / 2.15; hoodCollar.position.set(0, 0.50, -0.01);
    spine.add(hoodCollar);

    const neck = new THREE.Group();
    neck.position.y = 0.50;
    spine.add(neck);
    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.11, 14), mats.skin);
    neckMesh.position.y = 0.05; neck.add(neckMesh);

    const head = new THREE.Group();
    head.position.y = 0.10;
    neck.add(head);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.118, 22, 22), mats.skin);
    cranium.scale.set(0.92, 1.08, 0.98); cranium.position.y = 0.115; cranium.castShadow = true;
    head.add(cranium);

    // Причёска сдвинута назад и наклонена так, чтобы полностью открыть лоб, глаза и нос!
    const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.123, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.54), mats.hair);
    hairTop.scale.set(0.95, 1.04, 1.04);
    hairTop.position.set(0, 0.132, -0.024);
    hairTop.rotation.x = -0.38;
    const hairBang = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.026, 0.045), mats.hair);
    hairBang.position.set(0, 0.195, 0.082);
    hairBang.rotation.x = 0.18;
    head.add(hairTop, hairBang);

    [-0.036, 0.036].forEach(ex => {
      const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 10), mats.eyeWhite);
      eyeW.position.set(ex, 0.126, 0.105);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), mats.pupil);
      pupil.position.set(ex, 0.126, 0.115);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.007, 0.012), mats.hair);
      brow.position.set(ex, 0.145, 0.108);
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.042, 0.025), mats.skin);
      ear.position.set(ex * 2.95, 0.115, -0.005);
      head.add(eyeW, pupil, brow, ear);
    });
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.034, 8), mats.skin);
    nose.rotation.x = Math.PI / 2.2; nose.position.set(0, 0.106, 0.121);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.008, 0.01), mats.lips);
    mouth.position.set(0, 0.072, 0.111);
    head.add(nose, mouth);
    function buildArm(side) {
      // В системе координат Three.js (персонаж смотрит по +Z): side = +1 это ЛЕВАЯ рука, side = -1 это ПРАВАЯ рука!
      const shoulder = new THREE.Group();
      shoulder.rotation.order = 'YXZ';
      shoulder.position.set(side * 0.245, 0.455, 0);

      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), mats.top);
      deltoid.castShadow = true;
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.046, 0.27, 14), mats.top);
      upperArm.position.y = -0.135; upperArm.castShadow = true;
      shoulder.add(deltoid, upperArm);

      const elbow = new THREE.Group();
      elbow.rotation.order = 'YXZ';
      elbow.position.y = -0.27;
      shoulder.add(elbow);

      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), mats.top);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.24, 14), mats.top);
      forearm.position.y = -0.12; forearm.castShadow = true;
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.037, 0.03, 12), mats.topAccent);
      cuff.position.y = -0.235;
      elbow.add(elbowJoint, forearm, cuff);

      const handGroup = new THREE.Group();
      handGroup.position.y = -0.255;
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.088, 0.068), mats.skin);
      palm.position.y = -0.042; palm.castShadow = true;
      const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.042, 0.02), mats.skin);
      thumb.position.set(0, -0.03, 0.04); thumb.rotation.x = 0.45;
      handGroup.add(palm, thumb);
      elbow.add(handGroup);

      return { shoulder, elbow, hand: handGroup };
    }

    function buildLeg(side) {
      const hip = new THREE.Group();
      hip.rotation.order = 'YXZ';
      hip.position.set(side * 0.102, -0.04, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.068, 0.42, 16), mats.pants);
      thigh.position.y = -0.21; thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.42;
      hip.add(knee);
      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 12), mats.pants);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.052, 0.40, 16), mats.pants);
      shin.position.y = -0.20; shin.castShadow = true;
      knee.add(kneeCap, shin);

      const ankle = new THREE.Group();
      ankle.position.y = -0.40;
      knee.add(ankle);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.068, 0.235), mats.shoes);
      shoe.position.set(0, -0.022, 0.042); shoe.castShadow = true;
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.018, 0.24), mats.sole);
      sole.position.set(0, -0.058, 0.042);
      ankle.add(shoe, sole);

      return { hip, knee, ankle, shoe };
    }

    // side = +1 (левая сторона персонажа), side = -1 (правая сторона персонажа)
    const leftArm = buildArm(1), rightArm = buildArm(-1);
    spine.add(leftArm.shoulder, rightArm.shoulder);
    const leftLeg = buildLeg(1), rightLeg = buildLeg(-1);
    pelvis.add(leftLeg.hip, rightLeg.hip);
    const ANIMATIONS = {
      // Воинское приветствие: правое плечо отведено ВПРАВО вбок (rShZ: +1.72) и чуть вперёд (rShX: -0.65), локоть согнут (-2.15) — ладонь чётко у правого виска!
      salute: { cat: 'Служба', name: 'Воинское приветствие', fn: () => ({ rShX: -0.65, rShZ: 1.72, rShY: -0.25, rElX: -2.15, lShZ: -0.02, lElX: -0.04, spX: -0.04 }) },
      // Смирно: руки строго по швам, пятки вместе, корпус выпрямлен
      attention: { cat: 'Служба', name: 'Смирно (по швам)', fn: () => ({ lShX: 0.02, lShZ: -0.03, lElX: -0.04, rShX: 0.02, rShZ: 0.03, rElX: -0.04, spX: -0.05, hdX: -0.03 }) },
      // Вольно: ноги на ширине плеч, руки за спиной
      at_ease: { cat: 'Служба', name: 'Вольно (руки за спину)', fn: () => ({ lShX: 0.42, lShZ: -0.22, lElX: -0.78, rShX: 0.42, rShZ: 0.22, rElX: -0.78, lHipZ: 0.10, rHipZ: -0.10 }) },
      hands_up: { cat: 'Служба', name: 'Руки вверх (задержание)', fn: () => ({ lShX: -2.85, lShZ: 0.25, lElX: -0.25, rShX: -2.85, rShZ: -0.25, rElX: -0.25 }) },
      surrender_knees: { cat: 'Служба', name: 'На колени, руки за голову', fn: () => ({ pelY: 0.54, lHipX: 0.25, lKneeX: 1.48, rHipX: 0.25, rKneeX: 1.48, lShX: -2.4, lShZ: 0.35, lElX: -1.9, rShX: -2.4, rShZ: -0.35, rElX: -1.9 }) },
      stop_traffic: { cat: 'Служба', name: 'Жест регулировщика (Стой)', fn: () => ({ rShX: -2.75, rElX: -0.08, lShZ: 1.35, lElX: -0.1 }) },
      cpr_pump: { cat: 'Служба', name: 'Реанимация СЛР (30:2)', fn: t => ({ pelY: 0.56, spX: 0.55, lHipX: 0.2, lKneeX: 1.45, rHipX: 0.2, rKneeX: 1.45, lShX: -1.1 + Math.sin(t * 11) * 0.14, rShX: -1.1 + Math.sin(t * 11) * 0.14 }) },
      inspect_ground: { cat: 'Служба', name: 'Осмотр пациента / улик', fn: () => ({ pelY: 0.58, spX: 0.35, lHipX: -1.05, lKneeX: 1.15, rHipX: 0.35, rKneeX: 1.38, rShX: -0.85, rElX: -0.45 }) },
      guard_cross: { cat: 'Стойки', name: 'Руки скрещены на груди', fn: () => ({ lShX: -0.65, lShZ: -0.15, lShY: -0.45, lElX: -1.45, rShX: -0.65, rShZ: 0.15, rShY: 0.45, rElX: -1.45 }) },
      hands_hips: { cat: 'Стойки', name: 'Руки на поясе', fn: () => ({ lShZ: 0.55, lElX: -1.15, rShZ: -0.55, rElX: -1.15 }) },
      lean_wall: { cat: 'Стойки', name: 'Опереться спиной', fn: () => ({ spX: -0.14, pelZ: -0.15, lShX: -0.5, lElX: -1.2, rShX: -0.5, rElX: -1.2, lHipX: -0.25, lKneeX: 0.45 }) },
      think: { cat: 'Стойки', name: 'Задуматься', fn: () => ({ rShX: -1.15, rShZ: 0.15, rShY: -0.35, rElX: -1.95, lShX: -0.45, lElX: -1.25, hdX: 0.12 }) },
      look_watch: { cat: 'Стойки', name: 'Посмотреть на часы', fn: () => ({ lShX: -0.95, lShY: -0.45, lElX: -1.55, hdX: 0.28, hdY: 0.25 }) },
      phone_call: { cat: 'Стойки', name: 'Разговор по телефону', fn: () => ({ rShX: -0.75, rShZ: 1.35, rShY: -0.3, rElX: -2.05, hdZ: 0.06 }) },
      phone_text: { cat: 'Стойки', name: 'Печатать в смартфоне', fn: () => ({ lShX: -0.75, lShY: -0.35, lElX: -1.35, rShX: -0.75, rShY: 0.35, rElX: -1.35, hdX: 0.32 }) },
      take_photo: { cat: 'Стойки', name: 'Сделать фото', fn: () => ({ rShX: -1.45, rElX: -0.85, lShX: -1.2, lElX: -1.0 }) },
      // Сидеть на скамье: таз сдвигается НАЗАД (pelZ: -0.26), чтобы сесть прямо на лавочку!
      sit_bench: { cat: 'Сидеть/Лежать', name: 'Сидеть на скамье', fn: () => ({ pelY: 0.50, pelZ: -0.26, lHipX: -1.52, lKneeX: 1.52, rHipX: -1.52, rKneeX: 1.52, lElX: -0.45, rElX: -0.45 }) },
      sit_relaxed: { cat: 'Сидеть/Лежать', name: 'Сидеть откинувшись', fn: () => ({ pelY: 0.48, pelZ: -0.26, spX: -0.22, lHipX: -1.38, lKneeX: 1.25, rHipX: -1.38, rKneeX: 1.25, lShZ: 0.25, rShZ: -0.25 }) },
      sit_ground: { cat: 'Сидеть/Лежать', name: 'Сидеть на земле', fn: () => ({ pelY: 0.14, pelZ: -0.15, lHipX: -1.45, lKneeX: 0.25, rHipX: -1.45, rKneeX: 0.25, lShX: 0.35, rShX: 0.35 }) },
      gopnik_squat: { cat: 'Сидеть/Лежать', name: 'Сидеть на корточках', fn: () => ({ pelY: 0.44, pelZ: -0.12, spX: 0.24, lHipX: -1.45, lKneeX: 2.35, rHipX: -1.45, rKneeX: 2.35, lShX: -0.95, lElX: -0.75, rShX: -0.95, rElX: -0.75 }) },
      kneel_one: { cat: 'Сидеть/Лежать', name: 'Присесть на одно колено', fn: () => ({ pelY: 0.60, spX: 0.14, lHipX: -1.05, lKneeX: 1.15, rHipX: 0.35, rKneeX: 1.38 }) },
      lie_back: { cat: 'Сидеть/Лежать', name: 'Лежать на спине', fn: () => ({ pelY: 0.14, pelRotX: -1.55, lElX: -0.2, rElX: -0.2 }) },
      lie_stomach: { cat: 'Сидеть/Лежать', name: 'Лежать на животе', fn: () => ({ pelY: 0.14, pelRotX: 1.55, hdX: -0.6, lShX: -2.6, rShX: -2.6 }) },
      sleep_side: { cat: 'Сидеть/Лежать', name: 'Спать на боку', fn: () => ({ pelY: 0.15, pelRotZ: 1.5, lHipX: -0.5, lKneeX: 0.8, rHipX: -0.7, rKneeX: 1.0, rShX: -1.3, rElX: -1.7 }) },
      pushups: { cat: 'Спорт', name: 'Отжимания', fn: t => { const p = (Math.sin(t * 4.2) + 1) * 0.5; return { pelY: 0.22 + p * 0.22, pelRotX: 1.38, hdX: -0.7, lShX: -1.35, lElX: -0.2 - (1 - p) * 1.1, rShX: -1.35, rElX: -0.2 - (1 - p) * 1.1 }; } },
      squats: { cat: 'Спорт', name: 'Приседания', fn: t => { const p = (Math.sin(t * 3.6) + 1) * 0.5; return { pelY: 0.94 - p * 0.42, lHipX: -1.15 * p, lKneeX: 2.1 * p, rHipX: -1.15 * p, rKneeX: 2.1 * p, lShX: -1.3 * p, rShX: -1.3 * p }; } },
      plank: { cat: 'Спорт', name: 'Планка на локтях', fn: () => ({ pelY: 0.26, pelRotX: 1.48, hdX: -0.5, lShX: -1.45, lElX: -1.5, rShX: -1.45, rElX: -1.5 }) },
      abs_crunch: { cat: 'Спорт', name: 'Качать пресс', fn: t => { const p = (Math.sin(t * 3.8) + 1) * 0.5; return { pelY: 0.14, pelRotX: -1.55, spX: p * 1.1, lHipX: -1.2, lKneeX: 1.6, rHipX: -1.2, rKneeX: 1.6, lShX: -2.2, lElX: -1.8, rShX: -2.2, rElX: -1.8 }; } },
      jumping_jacks: { cat: 'Спорт', name: 'Прыжки с разминкой', fn: t => { const p = Math.abs(Math.sin(t * 5)); return { pelY: 0.94 + p * 0.16, lShZ: 0.1 + p * 2.6, rShZ: -0.1 - p * 2.6, lHipZ: 0.08 + p * 0.35, rHipZ: -0.08 - p * 0.35 }; } },
      boxing_guard: { cat: 'Спорт', name: 'Боксёрская стойка', fn: t => ({ lShX: -1.15, lElX: -1.85, rShX: -1.25, rElX: -2.05, spY: -0.35 + Math.sin(t * 5) * 0.08, lHipX: -0.25, rHipX: 0.25 }) },
      punch_combo: { cat: 'Спорт', name: 'Бой с тенью', fn: t => { const s = Math.sin(t * 9); return { lShX: s > 0 ? -1.55 : -0.9, lElX: s > 0 ? -0.15 : -1.8, rShX: s < 0 ? -1.55 : -0.9, rElX: s < 0 ? -0.15 : -1.8 }; } },
      stretch_arms: { cat: 'Спорт', name: 'Потянуться вверх', fn: () => ({ lShX: -2.95, rShX: -2.95, spX: -0.12 }) },
      wave_hi: { cat: 'Эмоции', name: 'Помахать рукой', fn: t => ({ rShZ: 2.55 + Math.sin(t * 8) * 0.35, rElX: -0.35 }) },
      wave_both: { cat: 'Эмоции', name: 'Махать двумя руками', fn: t => ({ lShZ: 2.55 + Math.sin(t * 8) * 0.3, rShZ: 2.55 - Math.sin(t * 8) * 0.3 }) },
      clap: { cat: 'Эмоции', name: 'Аплодисменты', fn: t => { const c = Math.abs(Math.sin(t * 9)); return { lShX: -0.95, lShY: -0.35 + c * 0.2, lElX: -1.1, rShX: -0.95, rShY: 0.35 - c * 0.2, rElX: -1.1 }; } },
      facepalm: { cat: 'Эмоции', name: 'Рука-лицо (фейспалм)', fn: () => ({ rShX: -1.5, rShY: -0.25, rElX: -2.15, hdX: 0.22 }) },
      shrug: { cat: 'Эмоции', name: 'Пожать плечами', fn: () => ({ lShZ: 0.55, lElX: -1.25, rShZ: 0.55, rElX: -1.25, hdZ: 0.12 }) },
      nod_yes: { cat: 'Эмоции', name: 'Кивать головой (Да)', fn: t => ({ hdX: Math.sin(t * 7) * 0.28 }) },
      shake_no: { cat: 'Эмоции', name: 'Качать головой (Нет)', fn: t => ({ hdY: Math.sin(t * 7) * 0.38 }) },
      bow: { cat: 'Эмоции', name: 'Вежливый поклон', fn: () => ({ spX: 0.65, hdX: 0.25 }) },
      laugh: { cat: 'Эмоции', name: 'Смеяться', fn: t => ({ spX: 0.22 + Math.sin(t * 14) * 0.08, hdX: -0.2, lShX: -0.55, lElX: -1.45, rShX: -0.55, rElX: -1.45 }) },
      cry: { cat: 'Эмоции', name: 'Закрыть лицо руками', fn: () => ({ spX: 0.18, hdX: 0.25, lShX: -1.5, lElX: -2.05, rShX: -1.5, rElX: -2.05 }) },
      point_forward: { cat: 'Действия', name: 'Указать пальцем вперёд', fn: () => ({ rShX: -1.52, rElX: -0.05 }) },
      call_over: { cat: 'Действия', name: 'Позвать жестом к себе', fn: t => ({ rShX: -1.35, rElX: -0.6 - Math.abs(Math.sin(t * 6)) * 1.1 }) },
      check_pockets: { cat: 'Действия', name: 'Проверить карманы', fn: t => ({ lShZ: 0.32, lElX: -0.8 + Math.sin(t * 6) * 0.2, rShZ: 0.32, rElX: -0.8 - Math.sin(t * 6) * 0.2 }) },
      warm_hands: { cat: 'Действия', name: 'Греть руки на морозе', fn: t => ({ lShX: -0.85, lElX: -1.35, rShX: -0.85, rElX: -1.35, spY: Math.sin(t * 10) * 0.05 }) },
      drink_coffee: { cat: 'Действия', name: 'Пить горячий кофе', fn: t => { const p = (Math.sin(t * 2.5) + 1) * 0.5; return { rShX: -0.8 - p * 0.7, rElX: -1.2 - p * 0.9, hdX: -p * 0.25 }; } },
      eat_burger: { cat: 'Действия', name: 'Есть перекус', fn: t => { const p = (Math.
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
  animate();
})();
