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
    hipMesh.scale.set(1.18, 1, 0.76);
    hipMesh.castShadow = true;
    pelvis.add(hipMesh);

    const spine = new THREE.Group();
    spine.position.y = 0.08;
    pelvis.add(spine);

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.165, 0.50, 20), mats.top);
    chest.scale.set(1.18, 1, 0.74);
    chest.position.y = 0.25;
    chest.castShadow = true;
    spine.add(chest);

    const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.032, 12, 22), mats.topAccent);
    hoodCollar.rotation.x = Math.PI / 2.15;
    hoodCollar.position.set(0, 0.50, -0.01);
    spine.add(hoodCollar);

    const neck = new THREE.Group();
    neck.position.y = 0.50;
    spine.add(neck);
    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.11, 14), mats.skin);
    neckMesh.position.y = 0.05;
    neck.add(neckMesh);

    const head = new THREE.Group();
    head.position.y = 0.10;
    neck.add(head);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.118, 22, 22), mats.skin);
    cranium.scale.set(0.92, 1.08, 0.98);
    cranium.position.y = 0.115;
    cranium.castShadow = true;
    head.add(cranium);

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
    nose.rotation.x = Math.PI / 2.2;
    nose.position.set(0, 0.106, 0.121);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.008, 0.01), mats.lips);
    mouth.position.set(0, 0.072, 0.111);
    head.add(nose, mouth);
    function buildArm(side) {
      const shoulder = new THREE.Group();
      shoulder.rotation.order = 'YXZ';
      shoulder.position.set(side * 0.245, 0.455, 0);

      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), mats.top);
      deltoid.castShadow = true;
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.046, 0.27, 14), mats.top);
      upperArm.position.y = -0.135;
      upperArm.castShadow = true;
      shoulder.add(deltoid, upperArm);

      const elbow = new THREE.Group();
      elbow.rotation.order = 'YXZ';
      elbow.position.y = -0.27;
      shoulder.add(elbow);

      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), mats.top);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.24, 14), mats.top);
      forearm.position.y = -0.12;
      forearm.castShadow = true;
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.037, 0.03, 12), mats.topAccent);
      cuff.position.y = -0.235;
      elbow.add(elbowJoint, forearm, cuff);

      const handGroup = new THREE.Group();
      handGroup.position.y = -0.255;
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.088, 0.068), mats.skin);
      palm.position.y = -0.042;
      palm.castShadow = true;
      const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.042, 0.02), mats.skin);
      thumb.position.set(0, -0.03, 0.04);
      thumb.rotation.x = 0.45;
      handGroup.add(palm, thumb);
      elbow.add(handGroup);

      return { shoulder, elbow, hand: handGroup };
    }

    function buildLeg(side) {
      const hip = new THREE.Group();
      hip.rotation.order = 'YXZ';
      hip.position.set(side * 0.102, -0.04, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.068, 0.42, 16), mats.pants);
      thigh.position.y = -0.21;
      thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.42;
      hip.add(knee);
      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 12), mats.pants);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.052, 0.40, 16), mats.pants);
      shin.position.y = -0.20;
      shin.castShadow = true;
      knee.add(kneeCap, shin);

      const ankle = new THREE.Group();
      ankle.position.y = -0.40;
      knee.add(ankle);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.068, 0.235), mats.shoes);
      shoe.position.set(0, -0.022, 0.042);
      shoe.castShadow = true;
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.018, 0.24), mats.sole);
      sole.position.set(0, -0.058, 0.042);
      ankle.add(shoe, sole);

      return { hip, knee, ankle, shoe };
    }

    const leftArm = buildArm(1);
    const rightArm = buildArm(-1);
    spine.add(leftArm.shoulder, rightArm.shoulder);
    const leftLeg = buildLeg(1);
    const rightLeg = buildLeg(-1);
    pelvis.add(leftLeg.hip, rightLeg.hip);
    const ANIMATIONS = {
      salute: { cat: 'Служба', name: 'Воинское приветствие', fn: () => ({ rShX: -0.35, rShY: -0.45, rShZ: -1.58, rElX: -2.18, rElY: 0.65, lShZ: 0.03, lElX: -0.04, spX: -0.04 }) },
      attention: { cat: 'Служба', name: 'Смирно (по швам)', fn: () => ({ lShX: 0.02, lShZ: -0.03, lElX: -0.04, rShX: 0.02, rShZ: 0.03, rElX: -0.04, spX: -0.05, hdX: -0.03 }) },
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
      eat_burger: { cat: 'Действия', name: 'Есть перекус', fn: t => { const p = (Math.sin(t * 3.2) + 1) * 0.5; return { lShX: -0.9 - p * 0.6, lElX: -1.3 - p * 0.8 }; } },
      dj_dance: { cat: 'Танцы', name: 'Танец на набережной', fn: t => ({ pelY: 0.94 + Math.abs(Math.sin(t * 6)) * 0.06, spY: Math.sin(t * 3) * 0.35, lShX: -1.2, lElX: -1.4 + Math.sin(t * 6) * 0.4, rShX: -1.2, rElX: -1.4 - Math.sin(t * 6) * 0.4 }) },
      hands_air_dance: { cat: 'Танцы', name: 'Руки в воздух', fn: t => ({ pelY: 0.94 + Math.abs(Math.sin(t * 7)) * 0.07, lShZ: 2.6, lElX: -0.3 + Math.sin(t * 7) * 0.35, rShZ: 2.6, rElX: -0.3 - Math.sin(t * 7) * 0.35 }) },
      cossack_dance: { cat: 'Танцы', name: 'Присядка', fn: t => { const s = Math.sin(t * 6); return { pelY: 0.52, lShX: -0.65, lElX: -1.35, rShX: -0.65, rElX: -1.35, lHipX: s > 0 ? -1.45 : -1.1, lKneeX: s > 0 ? 0.1 : 2.1, rHipX: s < 0 ? -1.45 : -1.1, rKneeX: s < 0 ? 0.1 : 2.1 }; } },
      victory_pose: { cat: 'Танцы', name: 'Победная стойка', fn: () => ({ lShZ: 2.55, rShZ: 2.55, spX: -0.15 }) }
    };
    const rig = { root, pelvis, spine, neck, head, leftArm, rightArm, leftLeg, rightLeg, mats, ANIMATIONS, activeAnim: null, animTime: 0, walkPhase: 0, crouchLerp: 0, punchTimer: 0, punchSide: 1, aiming: false };
    rig.playAnim = function(id) { rig.activeAnim = ANIMATIONS[id] ? id : null; rig.animTime = 0; };
    rig.stopAnim = function() { rig.activeAnim = null; };
    rig.triggerPunch = function() { if (rig.punchTimer <= 0) { rig.punchTimer = 0.36; rig.punchSide *= -1; } };
    function lerpA(cur, tgt, a) { return cur + ((tgt || 0) - cur) * a; }

    rig.update = function(dt, state) {
      const { isMoving, isSprinting, isCrouching } = state;
      const a = Math.min(1, dt * 12);
      if (isMoving || isCrouching) rig.activeAnim = null;
      if (rig.punchTimer > 0) rig.punchTimer = Math.max(0, rig.punchTimer - dt);

      let p = { pelY: 0.94, pelZ: 0, pelRotX: 0, pelRotZ: 0, spX: 0.02, spY: 0, hdX: 0, hdY: 0, hdZ: 0, lShX: 0, lShY: 0, lShZ: -0.05, lElX: -0.12, lElY: 0, rShX: 0, rShY: 0, rShZ: 0.05, rElX: -0.12, rElY: 0, lHipX: 0, lHipZ: 0, lKneeX: 0.03, rHipX: 0, rHipZ: 0, rKneeX: 0.03 };

      if (rig.activeAnim && ANIMATIONS[rig.activeAnim]) {
        rig.animTime += dt;
        Object.assign(p, ANIMATIONS[rig.activeAnim].fn(rig.animTime));
      } else {
        rig.crouchLerp += ((isCrouching ? 1 : 0) - rig.crouchLerp) * a;
        const c = rig.crouchLerp;
        if (isMoving) rig.walkPhase += dt * (isSprinting ? 14.5 : (isCrouching ? 6.5 : 9.2));

        if (c > 0.05) {
          const sw = isMoving ? Math.sin(rig.walkPhase) * 0.16 : 0;
          p.pelY = 0.94 - 0.34 * c; p.spX = 0.14 * c; p.hdX = -0.1 * c;
          p.lHipX = -1.05 * c + sw; p.lKneeX = 1.15 * c - sw * 0.5;
          p.rHipX = 0.35 * c - sw; p.rKneeX = 1.38 * c + sw * 0.5;
          p.lShX = -0.25 * c; p.lElX = -0.45 * c; p.rShX = -0.25 * c; p.rElX = -0.45 * c;
        } else if (isMoving) {
          const amp = isSprinting ? 0.85 : 0.56;
          const s = Math.sin(rig.walkPhase), s2 = Math.sin(rig.walkPhase - 0.6);
          p.pelY = 0.94 + Math.abs(s) * 0.035; p.spX = isSprinting ? 0.16 : 0.04; p.hdX = -p.spX * 0.7;
          p.lHipX = s * amp; p.lKneeX = Math.max(0, -s2) * (isSprinting ? 1.15 : 0.72);
          p.rHipX = -s * amp; p.rKneeX = Math.max(0, s2) * (isSprinting ? 1.15 : 0.72);
          p.lShX = -s * amp * 0.72; p.lElX = -0.18 - Math.max(0, s) * (isSprinting ? 0.75 : 0.32);
          p.rShX = s * amp * 0.72; p.rElX = -0.18 - Math.max(0, -s) * (isSprinting ? 0.75 : 0.32);
        }
      }

      if (rig.punchTimer > 0) {
        const k = Math.sin((rig.punchTimer / 0.36) * Math.PI);
        p.spY = rig.punchSide * 0.45 * k;
        if (rig.punchSide > 0) { p.rShX = -1.55 * k; p.rElX = -0.15; p.lShX = -0.95 * k; p.lElX = -1.85 * k; }
        else { p.lShX = -1.55 * k; p.lElX = -0.15; p.rShX = -0.95 * k; p.rElX = -1.85 * k; }
      } else if (rig.aiming && VLState.weaponName !== 'Кулак') {
        p.rShX = -1.48; p.rElX = -0.1; p.lShX = -1.25; p.lShY = -0.45; p.lElX = -0.75;
      }

      pelvis.position.y = lerpA(pelvis.position.y, p.pelY, a);
      pelvis.position.z = lerpA(pelvis.position.z, p.pelZ, a);
      pelvis.rotation.x = lerpA(pelvis.rotation.x, p.pelRotX, a);
      pelvis.rotation.z = lerpA(pelvis.rotation.z, p.pelRotZ, a);
      spine.rotation.x = lerpA(spine.rotation.x, p.spX, a);
      spine.rotation.y = lerpA(spine.rotation.y, p.spY, a);
      head.rotation.x = lerpA(head.rotation.x, p.hdX, a);
      head.rotation.y = lerpA(head.rotation.y, p.hdY, a);
      head.rotation.z = lerpA(head.rotation.z, p.hdZ, a);

      leftArm.shoulder.rotation.x = lerpA(leftArm.shoulder.rotation.x, p.lShX, a);
      leftArm.shoulder.rotation.y = lerpA(leftArm.shoulder.rotation.y, p.lShY, a);
      leftArm.shoulder.rotation.z = lerpA(leftArm.shoulder.rotation.z, p.lShZ, a);
      leftArm.elbow.rotation.x = lerpA(leftArm.elbow.rotation.x, p.lElX, a);
      leftArm.elbow.rotation.y = lerpA(leftArm.elbow.rotation.y, p.lElY, a);

      rightArm.shoulder.rotation.x = lerpA(rightArm.shoulder.rotation.x, p.rShX, a);
      rightArm.shoulder.rotation.y = lerpA(rightArm.shoulder.rotation.y, p.rShY, a);
      rightArm.shoulder.rotation.z = lerpA(rightArm.shoulder.rotation.z, p.rShZ, a);
      rightArm.elbow.rotation.x = lerpA(rightArm.elbow.rotation.x, p.rElX, a);
      rightArm.elbow.rotation.y = lerpA(rightArm.elbow.rotation.y, p.rElY, a);

      leftLeg.hip.rotation.x = lerpA(leftLeg.hip.rotation.x, p.lHipX, a);
      leftLeg.hip.rotation.z = lerpA(leftLeg.hip.rotation.z, p.lHipZ, a);
      leftLeg.knee.rotation.x = lerpA(leftLeg.knee.rotation.x, p.lKneeX, a);
      rightLeg.hip.rotation.x = lerpA(rightLeg.hip.rotation.x, p.rHipX, a);
      rightLeg.hip.rotation.z = lerpA(rightLeg.hip.rotation.z, p.rHipZ, a);
      rightLeg.knee.rotation.x = lerpA(rightLeg.knee.rotation.x, p.rKneeX, a);
    };

    rig.toggleAnimMenu = function() {
      let box = document.getElementById('vl-anim-menu');
      if (box) { box.remove(); return; }
      if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
      box = document.createElement('div');
      box.id = 'vl-anim-menu';
      box.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:50;width:540px;max-width:94vw;max-height:78vh;background:rgba(15,23,42,0.95);border:1.5px solid #38bdf8;border-radius:12px;padding:14px;color:#f8fafc;display:flex;flex-direction:column;box-shadow:0 20px 50px rgba(0,0,0,0.85);';
      const keys = Object.keys(ANIMATIONS);
      const listHtml = keys.map((k, idx) => `<button data-anim="${k}" style="background:#1e293b;border:1px solid #334155;border-radius:7px;padding:7px 9px;color:#e2e8f0;font-size:11px;font-weight:600;text-align:left;cursor:pointer;display:flex;justify-content:space-between;align-items:center;"><span><b style="color:#38bdf8;">${idx + 1}.</b> ${ANIMATIONS[k].name}</span><span style="font-size:9px;color:#94a3b8;text-transform:uppercase;">${ANIMATIONS[k].cat}</span></button>`).join('');
      box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:9px;"><div style="font-weight:800;font-size:14px;color:#38bdf8;">АНИМАЦИИ ПЕРСОНАЖА (${keys.length})</div><div style="display:flex;gap:6px;"><button id="vl-anim-stop" style="background:#475569;color:#fff;border:none;border-radius:6px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;">Остановить</button><button id="vl-anim-close" style="background:#dc2626;color:#fff;border:none;border-radius:6px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;">Закрыть</button></div></div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;overflow-y:auto;padding-right:4px;">${listHtml}</div>`;
      document.body.appendChild(box);
      box.querySelectorAll('[data-anim]').forEach(btn => { btn.onclick = () => { rig.playAnim(btn.getAttribute('data-anim')); box.remove(); }; });
      document.getElementById('vl-anim-stop').onclick = () => { rig.stopAnim(); box.remove(); };
      document.getElementById('vl-anim-close').onclick = () => box.remove();
    };
    return rig;
  }
  return { createCharacter };
})();
