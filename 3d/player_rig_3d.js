// player_rig_3d.js — Реалистичный анатомический персонаж + 52 РП-анимации и векторное меню (v3)
window.VLPlayerRig = (function() {
  function createCharacter() {
    const root = new THREE.Group();
    const mats = {
      skin: new THREE.MeshStandardMaterial({ color: 0xebb894, roughness: 0.55 }),
      hair: new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.85 }),
      top: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 }),
      topAccent: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 }),
      pants: new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.82 }),
      shoes: new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.45 })
    };

    const pelvis = new THREE.Group();
    pelvis.position.y = 0.94;
    root.add(pelvis);

    const hipMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.16, 0.18, 16), mats.pants);
    hipMesh.scale.set(1.15, 1, 0.75); hipMesh.castShadow = true;
    pelvis.add(hipMesh);

    const spine = new THREE.Group();
    spine.position.y = 0.08;
    pelvis.add(spine);

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.52, 18), mats.top);
    chest.scale.set(1.15, 1, 0.72); chest.position.y = 0.26; chest.castShadow = true;
    spine.add(chest);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.025, 10, 20), mats.topAccent);
    collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.52, 0.01);
    spine.add(collar);

    const neck = new THREE.Group();
    neck.position.y = 0.52;
    spine.add(neck);

    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.11, 14), mats.skin);
    neckMesh.position.y = 0.05;
    neck.add(neckMesh);

    const head = new THREE.Group();
    head.position.y = 0.11;
    neck.add(head);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 20), mats.skin);
    cranium.scale.set(0.92, 1.08, 0.98); cranium.position.y = 0.11; cranium.castShadow = true;
    head.add(cranium);

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.131, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), mats.hair);
    hairCap.scale.set(0.94, 1.06, 1.02); hairCap.position.set(0, 0.12, -0.01);
    head.add(hairCap);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.045, 8), mats.skin);
    nose.rotation.x = Math.PI / 2.2; nose.position.set(0, 0.105, 0.125);
    head.add(nose);
    function buildArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.255, 0.47, 0);
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.048, 0.29, 12), mats.top);
      upperArm.position.y = -0.14; upperArm.castShadow = true;
      shoulder.add(upperArm);

      const elbow = new THREE.Group();
      elbow.position.y = -0.29;
      shoulder.add(elbow);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.26, 12), mats.top);
      forearm.position.y = -0.13; forearm.castShadow = true;
      elbow.add(forearm);

      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.095, 0.075), mats.skin);
      hand.position.y = -0.28; hand.castShadow = true;
      elbow.add(hand);
      return { shoulder, elbow, hand };
    }

    function buildLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.105, -0.04, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.43, 14), mats.pants);
      thigh.position.y = -0.21; thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.43;
      hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.056, 0.41, 14), mats.pants);
      shin.position.y = -0.20; shin.castShadow = true;
      knee.add(shin);

      const ankle = new THREE.Group();
      ankle.position.y = -0.41;
      knee.add(ankle);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.075, 0.24), mats.shoes);
      shoe.position.set(0, -0.025, 0.045); shoe.castShadow = true;
      ankle.add(shoe);
      return { hip, knee, ankle, shoe };
    }

    const leftArm = buildArm(-1), rightArm = buildArm(1);
    spine.add(leftArm.shoulder, rightArm.shoulder);
    const leftLeg = buildLeg(-1), rightLeg = buildLeg(1);
    pelvis.add(leftLeg.hip, rightLeg.hip);

    // 52 процедурные РП-анимации (Служба, Стойки, Сидеть/Лежать, Спорт, Эмоции)
    const ANIMATIONS = {
      salute: { cat: 'Служба', name: 'Воинское приветствие', fn: () => ({ rShX: -1.45, rShZ: -0.35, rElX: -1.85, spX: -0.04 }) },
      attention: { cat: 'Служба', name: 'Стойка смирно', fn: () => ({ lShZ: 0.02, rShZ: -0.02, spX: -0.05 }) },
      at_ease: { cat: 'Служба', name: 'Вольно (руки за спину)', fn: () => ({ lShX: 0.35, lShZ: -0.24, lElX: -0.68, rShX: 0.35, rShZ: 0.24, rElX: -0.68 }) },
      hands_up: { cat: 'Служба', name: 'Руки вверх (задержание)', fn: () => ({ lShX: -2.85, lShZ: 0.2, lElX: -0.3, rShX: -2.85, rShZ: -0.2, rElX: -0.3 }) },
      surrender_knees: { cat: 'Служба', name: 'На колени, руки за голову', fn: () => ({ pelY: 0.54, lHipX: 0.25, lKneeX: 1.48, rHipX: 0.25, rKneeX: 1.48, lShX: -2.5, lElX: -1.7, rShX: -2.5, rElX: -1.7 }) },
      stop_traffic: { cat: 'Служба', name: 'Жест регулировщика (Стой)', fn: () => ({ rShX: -2.7, rElX: -0.1, lShX: -1.3, lShZ: 1.1 }) },
      cpr_pump: { cat: 'Служба', name: 'Реанимация СЛР (30:2)', fn: t => ({ pelY: 0.56, spX: 0.55, lHipX: 0.2, lKneeX: 1.45, rHipX: 0.2, rKneeX: 1.45, lShX: -1.1 + Math.sin(t * 11) * 0.15, rShX: -1.1 + Math.sin(t * 11) * 0.15 }) },
      inspect_ground: { cat: 'Служба', name: 'Осмотр пациента / улик', fn: () => ({ pelY: 0.58, spX: 0.35, lHipX: -1.05, lKneeX: 1.15, rHipX: 0.35, rKneeX: 1.38, rShX: -0.85, rElX: -0.45 }) },
      guard_cross: { cat: 'Стойки', name: 'Руки скрещены на груди', fn: () => ({ lShX: -0.65, lShZ: -0.35, lElX: -1.35, rShX: -0.65, rShZ: 0.35, rElX: -1.35 }) },
      hands_hips: { cat: 'Стойки', name: 'Руки на поясе', fn: () => ({ lShZ: 0.48, lElX: -1.15, rShZ: -0.48, rElX: -1.15 }) },
      lean_wall: { cat: 'Стойки', name: 'Опереться спиной', fn: () => ({ spX: -0.14, lShX: -0.5, lElX: -1.2, rShX: -0.5, rElX: -1.2, lHipX: -0.25, lKneeX: 0.45 }) },
      think: { cat: 'Стойки', name: 'Задуматься (рука у подбородка)', fn: () => ({ rShX: -1.15, rShZ: -0.25, rElX: -1.85, lShX: -0.4, lElX: -1.1, hdX: 0.12 }) },
      look_watch: { cat: 'Стойки', name: 'Посмотреть на часы', fn: () => ({ lShX: -0.95, lShZ: -0.35, lElX: -1.55, hdX: 0.28, hdY: 0.25 }) },
      phone_call: { cat: 'Стойки', name: 'Разговор по телефону', fn: () => ({ rShX: -1.25, rShZ: -0.25, rElX: -1.95, hdZ: -0.08 }) },
      phone_text: { cat: 'Стойки', name: 'Печатать в смартфоне', fn: () => ({ lShX: -0.75, lShZ: -0.25, lElX: -1.35, rShX: -0.75, rShZ: 0.25, rElX: -1.35, hdX: 0.32 }) },
      take_photo: { cat: 'Стойки', name: 'Сделать фото на телефон', fn: () => ({ rShX: -1.45, rElX: -0.85, lShX: -1.2, lElX: -1.0 }) },
      sit_bench: { cat: 'Сидеть/Лежать', name: 'Сидеть на скамье', fn: () => ({ pelY: 0.54, lHipX: -1.48, lKneeX: 1.48, rHipX: -1.48, rKneeX: 1.48, lElX: -0.45, rElX: -0.45 }) },
      sit_relaxed: { cat: 'Сидеть/Лежать', name: 'Сидеть откинувшись', fn: () => ({ pelY: 0.52, spX: -0.22, lHipX: -1.35, lKneeX: 1.2, rHipX: -1.35, rKneeX: 1.2, lShZ: 0.25, rShZ: -0.25 }) },
      sit_ground: { cat: 'Сидеть/Лежать', name: 'Сидеть на земле', fn: () => ({ pelY: 0.14, lHipX: -1.45, lKneeX: 0.25, rHipX: -1.45, rKneeX: 0.25, lShX: 0.35, rShX: 0.35 }) },
      gopnik_squat: { cat: 'Сидеть/Лежать', name: 'Сидеть на корточках', fn: () => ({ pelY: 0.44, spX: 0.24, lHipX: -1.45, lKneeX: 2.35, rHipX: -1.45, rKneeX: 2.35, lShX: -0.95, lElX: -0.75, rShX: -0.95, rElX: -0.75 }) },
      kneel_one: { cat: 'Сидеть/Лежать', name: 'Присесть на одно колено', fn: () => ({ pelY: 0.60, spX: 0.14, lHipX: -1.05, lKneeX: 1.15, rHipX: 0.35, rKneeX: 1.38 }) },
      lie_back: { cat: 'Сидеть/Лежать', name: 'Лежать на спине', fn: () => ({ pelY: 0.14, pelRotX: -1.55, lElX: -0.2, rElX: -0.2 }) },
      lie_stomach: { cat: 'Сидеть/Лежать', name: 'Лежать на животе', fn: () => ({ pelY: 0.14, pelRotX: 1.55, hdX: -0.6, lShX: -2.6, rShX: -2.6 }) },
      sleep_side: { cat: 'Сидеть/Лежать', name: 'Спать на боку', fn: () => ({ pelY: 0.15, pelRotZ: 1.5, lHipX: -0.5, lKneeX: 0.8, rHipX: -0.7, rKneeX: 1.0, rShX: -1.3, rElX: -1.7 }) }
    };
    Object.assign(ANIMATIONS, {
      pushups: { cat: 'Спорт', name: 'Отжимания', fn: t => { const p = (Math.sin(t * 4.2) + 1) * 0.5; return { pelY: 0.22 + p * 0.22, pelRotX: 1.38, hdX: -0.7, lShX: -1.35, lElX: -0.2 - (1 - p) * 1.1, rShX: -1.35, rElX: -0.2 - (1 - p) * 1.1 }; } },
      squats: { cat: 'Спорт', name: 'Приседания', fn: t => { const p = (Math.sin(t * 3.6) + 1) * 0.5; return { pelY: 0.94 - p * 0.42, lHipX: -1.15 * p, lKneeX: 2.1 * p, rHipX: -1.15 * p, rKneeX: 2.1 * p, lShX: -1.3 * p, rShX: -1.3 * p }; } },
      plank: { cat: 'Спорт', name: 'Планка на локтях', fn: () => ({ pelY: 0.26, pelRotX: 1.48, hdX: -0.5, lShX: -1.45, lElX: -1.5, rShX: -1.45, rElX: -1.5 }) },
      abs_crunch: { cat: 'Спорт', name: 'Качать пресс', fn: t => { const p = (Math.sin(t * 3.8) + 1) * 0.5; return { pelY: 0.14, pelRotX: -1.55, spX: p * 1.1, lHipX: -1.2, lKneeX: 1.6, rHipX: -1.2, rKneeX: 1.6, lShX: -2.2, lElX: -1.8, rShX: -2.2, rElX: -1.8 }; } },
      jumping_jacks: { cat: 'Спорт', name: 'Прыжки с разминкой', fn: t => { const p = Math.abs(Math.sin(t * 5)); return { pelY: 0.94 + p * 0.16, lShZ: 0.2 + p * 2.5, rShZ: -0.2 - p * 2.5, lHipZ: 0.1 + p * 0.35, rHipZ: -0.1 - p * 0.35 }; } },
      boxing_guard: { cat: 'Спорт', name: 'Боксёрская стойка', fn: t => ({ lShX: -1.15, lElX: -1.85, rShX: -1.25, rElX: -2.05, spY: -0.35 + Math.sin(t * 5) * 0.08, lHipX: -0.25, rHipX: 0.25 }) },
      punch_combo: { cat: 'Спорт', name: 'Бой с тенью (удары)', fn: t => { const s = Math.sin(t * 9); return { lShX: s > 0 ? -1.55 : -0.9, lElX: s > 0 ? -0.15 : -1.8, rShX: s < 0 ? -1.55 : -0.9, rElX: s < 0 ? -0.15 : -1.8 }; } },
      stretch_arms: { cat: 'Спорт', name: 'Потянуться вверх', fn: () => ({ lShX: -2.95, rShX: -2.95, spX: -0.12 }) },
      wave_hi: { cat: 'Эмоции', name: 'Помахать рукой', fn: t => ({ rShX: -2.55, rShZ: -0.35 + Math.sin(t * 8) * 0.35, rElX: -0.45 }) },
      wave_both: { cat: 'Эмоции', name: 'Махать двумя руками', fn: t => ({ lShX: -2.65, lShZ: 0.3 + Math.sin(t * 8) * 0.3, rShX: -2.65, rShZ: -0.3 - Math.sin(t * 8) * 0.3 }) },
      clap: { cat: 'Эмоции', name: 'Аплодисменты', fn: t => { const c = Math.abs(Math.sin(t * 9)); return { lShX: -0.95, lShZ: -0.25 + c * 0.18, lElX: -1.1, rShX: -0.95, rShZ: 0.25 - c * 0.18, rElX: -1.1 }; } },
      facepalm: { cat: 'Эмоции', name: 'Рука-лицо (фейспалм)', fn: () => ({ rShX: -1.55, rShZ: -0.2, rElX: -2.15, hdX: 0.22 }) },
      shrug: { cat: 'Эмоции', name: 'Пожать плечами', fn: () => ({ lShX: -0.35, lShZ: 0.55, lElX: -1.25, rShX: -0.35, rShZ: -0.55, rElX: -1.25, hdZ: 0.12 }) },
      nod_yes: { cat: 'Эмоции', name: 'Кивать головой (Да)', fn: t => ({ hdX: Math.sin(t * 7) * 0.28 }) },
      shake_no: { cat: 'Эмоции', name: 'Качать головой (Нет)', fn: t => ({ hdY: Math.sin(t * 7) * 0.38 }) },
      bow: { cat: 'Эмоции', name: 'Вежливый поклон', fn: () => ({ spX: 0.65, hdX: 0.25, lShX: -0.2, rShX: -0.2 }) },
      laugh: { cat: 'Эмоции', name: 'Смеяться держась за живот', fn: t => ({ spX: 0.22 + Math.sin(t * 14) * 0.08, hdX: -0.2, lShX: -0.55, lElX: -1.45, rShX: -0.55, rElX: -1.45 }) },
      cry: { cat: 'Эмоции', name: 'Закрыть лицо руками', fn: () => ({ spX: 0.18, hdX: 0.25, lShX: -1.5, lElX: -2.05, rShX: -1.5, rElX: -2.05 }) },
      point_forward: { cat: 'Действия', name: 'Указать пальцем вперёд', fn: () => ({ rShX: -1.52, rElX: -0.05 }) },
      call_over: { cat: 'Действия', name: 'Позвать жестом к себе', fn: t => ({ rShX: -1.35, rElX: -0.6 - Math.abs(Math.sin(t * 6)) * 1.1 }) },
      check_pockets: { cat: 'Действия', name: 'Проверить карманы', fn: t => ({ lShZ: 0.32, lElX: -0.8 + Math.sin(t * 6) * 0.2, rShZ: -0.32, rElX: -0.8 - Math.sin(t * 6) * 0.2 }) },
      warm_hands: { cat: 'Действия', name: 'Греть руки на морозе', fn: t => ({ lShX: -0.85, lElX: -1.35, rShX: -0.85, rElX: -1.35, spY: Math.sin(t * 10) * 0.05 }) },
      drink_coffee: { cat: 'Действия', name: 'Пить горячий кофе', fn: t => { const p = (Math.sin(t * 2.5) + 1) * 0.5; return { rShX: -0.8 - p * 0.7, rElX: -1.2 - p * 0.9, hdX: -p * 0.25 }; } },
      eat_burger: { cat: 'Действия', name: 'Есть перекус', fn: t => { const p = (Math.sin(t * 3.2) + 1) * 0.5; return { lShX: -0.9 - p * 0.6, lElX: -1.3 - p * 0.8 }; } },
      dj_dance: { cat: 'Танцы', name: 'Танец на набережной', fn: t => ({ pelY: 0.94 + Math.abs(Math.sin(t * 6)) * 0.06, spY: Math.sin(t * 3) * 0.35, lShX: -1.2, lElX: -1.4 + Math.sin(t * 6) * 0.4, rShX: -1.2, rElX: -1.4 - Math.sin(t * 6) * 0.4 }) },
      hands_air_dance: { cat: 'Танцы', name: 'Руки в воздух (клуб)', fn: t => ({ pelY: 0.94 + Math.abs(Math.sin(t * 7)) * 0.07, lShX: -2.7, lElX: -0.3 + Math.sin(t * 7) * 0.35, rShX: -2.7, rElX: -0.3 - Math.sin(t * 7) * 0.35 }) },
      cossack_dance: { cat: 'Танцы', name: 'Присядка', fn: t => { const s = Math.sin(t * 6); return { pelY: 0.52, lShX: -0.65, lElX: -1.35, rShX: -0.65, rElX: -1.35, lHipX: s > 0 ? -1.45 : -1.1, lKneeX: s > 0 ? 0.1 : 2.1, rHipX: s < 0 ? -1.45 : -1.1, rKneeX: s < 0 ? 0.1 : 2.1 }; } },
      victory_pose: { cat: 'Танцы', name: 'Победная стойка', fn: () => ({ lShX: -2.65, lShZ: 0.45, rShX: -2.65, rShZ: -0.45, spX: -0.15 }) }
    });

    const rig = { root, pelvis, spine, neck, head, leftArm, rightArm, leftLeg, rightLeg, mats, ANIMATIONS, activeAnim: null, animTime: 0, walkPhase: 0, crouchLerp: 0 };
    rig.playAnim = id => { rig.activeAnim = ANIMATIONS[id] ? id : null; rig.animTime = 0; };
    rig.stopAnim = () => { rig.activeAnim = null; };
    function lerpA(cur, tgt, a) { return cur + ((tgt || 0) - cur) * a; }

    rig.update = function(dt, state) {
      const { isMoving, isSprinting, isCrouching } = state;
      const a = Math.min(1, dt * 11);
      if (isMoving || isCrouching) rig.activeAnim = null;

      let p = { pelY: 0.94, pelRotX: 0, pelRotZ: 0, spX: 0.02, spY: 0, hdX: 0, hdY: 0, hdZ: 0, lShX: 0, lShZ: 0.08, lElX: -0.15, rShX: 0, rShZ: -0.08, rElX: -0.15, lHipX: 0, lHipZ: 0, lKneeX: 0.03, rHipX: 0, rHipZ: 0, rKneeX: 0.03 };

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

      pelvis.position.y = lerpA(pelvis.position.y, p.pelY, a);
      pelvis.rotation.x = lerpA(pelvis.rotation.x, p.pelRotX, a);
      pelvis.rotation.z = lerpA(pelvis.rotation.z, p.pelRotZ, a);
      spine.rotation.x = lerpA(spine.rotation.x, p.spX, a);
      spine.rotation.y = lerpA(spine.rotation.y, p.spY, a);
      head.rotation.x = lerpA(head.rotation.x, p.hdX, a);
      head.rotation.y = lerpA(head.rotation.y, p.hdY, a);
      head.rotation.z = lerpA(head.rotation.z, p.hdZ, a);

      leftArm.shoulder.rotation.x = lerpA(leftArm.shoulder.rotation.x, p.lShX, a);
      leftArm.shoulder.rotation.z = lerpA(leftArm.shoulder.rotation.z, p.lShZ, a);
      leftArm.elbow.rotation.x = lerpA(leftArm.elbow.rotation.x, p.lElX, a);
      rightArm.shoulder.rotation.x = lerpA(rightArm.shoulder.rotation.x, p.rShX, a);
      rightArm.shoulder.rotation.z = lerpA(rightArm.shoulder.rotation.z, p.rShZ, a);
      rightArm.elbow.rotation.x = lerpA(rightArm.elbow.rotation.x, p.rElX, a);

      leftLeg.hip.rotation.x = lerpA(leftLeg.hip.rotation.x, p.lHipX, a);
      leftLeg.hip.rotation.z = lerpA(leftLeg.hip.rotation.z, p.lHipZ, a);
      leftLeg.knee.rotation.x = lerpA(leftLeg.knee.rotation.x, p.lKneeX, a);
      rightLeg.hip.rotation.x = lerpA(rightLeg.hip.rotation.x, p.rHipX, a);
      rightLeg.hip.rotation.z = lerpA(rightLeg.hip.rotation.z, p.rHipZ, a);
      rightLeg.knee.rotation.x = lerpA(rightLeg.knee.rotation.x, p.rKneeX, a);
    };

    // Векторное меню 52 анимаций на клавишу U (без эмодзи)
    rig.toggleAnimMenu = function() {
      let box = document.getElementById('vl-anim-menu');
      if (box) { box.remove(); return; }
      if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();

      box = document.createElement('div');
      box.id = 'vl-anim-menu';
      box.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:50;width:540px;max-width:94vw;max-height:78vh;background:rgba(15,23,42,0.94);border:1.5px solid #38bdf8;border-radius:12px;padding:14px;color:#f8fafc;display:flex;flex-direction:column;box-shadow:0 20px 50px rgba(0,0,0,0.85);';

      const keys = Object.keys(ANIMATIONS);
      const listHtml = keys.map((k, idx) => `
        <button data-anim="${k}" style="background:#1e293b;border:1px solid #334155;border-radius:7px;padding:7px 9px;color:#e2e8f0;font-size:11px;font-weight:600;text-align:left;cursor:pointer;display:flex;justify-content:space-between;align-items:center;">
          <span><b style="color:#38bdf8;">${idx + 1}.</b> ${ANIMATIONS[k].name}</span>
          <span style="font-size:9px;color:#94a3b8;text-transform:uppercase;">${ANIMATIONS[k].cat}</span>
        </button>`).join('');

      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:9px;">
          <div style="font-weight:800;font-size:14px;color:#38bdf8;">АНИМАЦИИ ПЕРСОНАЖА (${keys.length})</div>
          <div style="display:flex;gap:6px;">
            <button id="vl-anim-stop" style="background:#475569;color:#fff;border:none;border-radius:6px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;">Остановить</button>
            <button id="vl-anim-close" style="background:#dc2626;color:#fff;border:none;border-radius:6px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;">Закрыть</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;overflow-y:auto;padding-right:4px;">${listHtml}</div>
      `;
      document.body.appendChild(box);

      box.querySelectorAll('[data-anim]').forEach(btn => {
        btn.onclick = () => { rig.playAnim(btn.getAttribute('data-anim')); box.remove(); };
      });
      document.getElementById('vl-anim-stop').onclick = () => { rig.stopAnim(); box.remove(); };
      document.getElementById('vl-anim-close').onclick = () => box.remove();
    };

    return rig;
  }
  return { createCharacter };
})();
