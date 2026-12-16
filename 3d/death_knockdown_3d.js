// death_knockdown_3d.js — Анимация смерти (рука на сердце), экран «ВЫ ПРИ СМЕРТИ» и 3 кнопки (Умереть / Адреналин / Скорая СМП)
window.VLDeathSystem = (function() {
  let isDowned = false;
  let emsDispatched = false;
  let overlayEl = null;
  let fadeEl = null;
  let wardGroup = null;
  let inWardStub = false;
  let ambulanceObj = null;

  function ensureWardStub(scene) {
    if (wardGroup) return;
    wardGroup = new THREE.Group();
    const wx = -90, wz = -90; // Изолированная заглушка палаты больницы
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 10), floorMat);
    floor.position.set(wx, 0, wz);
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 10), wallMat);
    ceil.position.set(wx, 3.6, wz);
    const w1 = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 0.2), wallMat); w1.position.set(wx, 1.8, wz - 5);
    const w2 = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 0.2), wallMat); w2.position.set(wx, 1.8, wz + 5);
    const w3 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 10), wallMat); w3.position.set(wx - 5, 1.8, wz);
    const w4 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 10), wallMat); w4.position.set(wx + 5, 1.8, wz);

    // Больничная койка
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 2.3), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    bedFrame.position.set(wx - 2.5, 0.35, wz - 2.5);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.16, 2.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    mattress.position.set(wx - 2.5, 0.62, wz - 2.5);

    // Табличка-заглушка и дверь выхода
    const can = document.createElement('canvas'); can.width = 512; can.height = 192;
    const ctx = can.getContext('2d');
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, 504, 184);
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 28px Arial'; ctx.textAlign = 'center';
    ctx.fillText('ГОРОДСКАЯ БОЛЬНИЦА • ПАЛАТА', 256, 65);
    ctx.fillStyle = '#e2e8f0'; ctx.font = '20px Arial';
    ctx.fillText('Интерьер в разработке (заглушка)', 256, 110);
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 20px Arial';
    ctx.fillText('Подойдите к двери и нажмите E для выхода', 256, 152);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.3), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(can) }));
    board.position.set(wx, 2.1, wz - 4.88);

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 0.15), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
    door.position.set(wx + 2.5, 1.25, wz + 4.88);

    const light = new THREE.PointLight(0xffffff, 1.1, 14);
    light.position.set(wx, 3.1, wz);
    wardGroup.add(floor, ceil, w1, w2, w3, w4, bedFrame, mattress, board, door, light);
    scene.add(wardGroup);
  }

  function createUI() {
    fadeEl = document.createElement('div');
    fadeEl.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:75;transition:opacity 0.9s ease;';
    document.body.appendChild(fadeEl);

    overlayEl = document.createElement('div');
    overlayEl.id = 'vl-death-overlay';
    overlayEl.style.cssText = 'display:none;position:fixed;inset:0;z-index:70;pointer-events:auto;background:radial-gradient(circle, rgba(127,29,29,0.12) 38%, rgba(185,28,28,0.88) 100%);flex-direction:column;align-items:center;justify-content:center;padding:20px;';
    overlayEl.innerHTML = `
      <div style="font-size:44px;font-weight:900;letter-spacing:3px;color:#ef4444;text-transform:uppercase;text-shadow:0 4px 24px rgba(0,0,0,0.95), 0 0 12px rgba(239,68,68,0.8);margin-bottom:10px;text-align:center;">
        ВЫ ПРИ СМЕРТИ
      </div>
      <div id="vl-death-sub" style="font-size:13px;font-weight:700;color:#fecaca;margin-bottom:28px;text-shadow:0 2px 6px #000;text-align:center;">
        Критическое состояние! Выберите дальнейшее действие:
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;max-width:640px;">
        <button id="btn-death-die" style="padding:12px 20px;border-radius:9px;border:1.5px solid #f87171;background:rgba(15,23,42,0.92);color:#ffffff;font-size:13px;font-weight:900;cursor:pointer;min-width:170px;">
          1. Умереть
        </button>
        <button id="btn-death-adr" style="padding:12px 20px;border-radius:9px;border:1.5px solid #38bdf8;background:rgba(15,23,42,0.92);color:#38bdf8;font-size:13px;font-weight:900;cursor:pointer;min-width:170px;">
          2. Адреналин (50 HP)
        </button>
        <button id="btn-death-ems" style="padding:12px 20px;border-radius:9px;border:1.5px solid #4ade80;background:rgba(15,23,42,0.92);color:#4ade80;font-size:13px;font-weight:900;cursor:pointer;min-width:190px;">
          3. Вызвать Скорую (20 HP)
        </button>
      </div>
    `;
    document.body.appendChild(overlayEl);
  }

  function hasAdrenaline() {
    const inv = VLState.inventory;
    if (!Array.isArray(inv)) return false;
    return inv.some(it => it && (it.id === 'adrenaline' || /адреналин/i.test(it.name || '')));
  }

  function consumeAdrenaline() {
    const inv = VLState.inventory;
    if (!Array.isArray(inv)) return false;
    const idx = inv.findIndex(it => it && (it.id === 'adrenaline' || /адреналин/i.test(it.name || '')));
    if (idx === -1) return false;
    if (inv[idx].count && inv[idx].count > 1) inv[idx].count -= 1;
    else inv.splice(idx, 1);
    return true;
  }

  function applyHeartClutchPose(charRig) {
    if (!charRig) return;
    charRig.activeAnim = 'death_heart';
    charRig.pelvis.position.y = 0.16;
    charRig.pelvis.rotation.x = -1.48;
    charRig.pelvis.rotation.z = 0.25;
    charRig.spine.rotation.x = 0.18;
    charRig.head.rotation.x = 0.22;
    charRig.head.rotation.y = -0.35;
    // Правая рука прижата к груди (держится за сердце)
    charRig.rightArm.shoulder.rotation.set(-0.95, 0.55, 0.45);
    charRig.rightArm.elbow.rotation.set(-1.95, 0, 0);
    // Левая рука раскинута на земле
    charRig.leftArm.shoulder.rotation.set(-0.25, -0.2, -0.85);
    charRig.leftArm.elbow.rotation.set(-0.35, 0, 0);
    charRig.leftLeg.hip.rotation.x = -0.22;
    charRig.leftLeg.knee.rotation.x = 0.35;
    charRig.rightLeg.hip.rotation.x = -0.1;
    charRig.rightLeg.knee.rotation.x = 0.18;
  }

  function revivePlayer(hpAmount, charRig) {
    isDowned = false;
    emsDispatched = false;
    VLState.hp = hpAmount;
    VLState.isModalOpen = false;
    if (window.VLClimate) {
      const st = window.VLClimate.getState();
      if (st.frostbite >= 100) st.frostbite = 25;
      if (st.overheat >= 100) st.overheat = 25;
    }
    if (charRig) {
      charRig.activeAnim = null;
      charRig.pelvis.position.y = 0.94;
      charRig.pelvis.rotation.set(0, 0, 0);
    }
    overlayEl.style.display = 'none';
  }

  function buildAmbulanceMesh() {
    const g = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const blueBeacon = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x38bdf8, emissiveIntensity: 1.5 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.9, 4.8), whiteMat);
    body.position.set(0, 1.25, -0.4); body.castShadow = true;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.6, 1.5), whiteMat);
    cab.position.set(0, 1.1, 2.5); cab.castShadow = true;
    const stripeL = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.32, 4.82), redMat);
    stripeL.position.set(0, 1.15, -0.4);
    const beacon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.35), blueBeacon);
    beacon.position.set(0, 2.3, 1.8);

    [[-1.05, 2.2], [1.05, 2.2], [-1.05, -1.6], [1.05, -1.6]].forEach(w => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 16), darkMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(w[0], 0.42, w[1]);
      g.add(tire);
    });
    g.add(body, cab, stripeL, beacon);
    return g;
  }

  function dispatchAmbulance(world, charRig) {
    if (emsDispatched) return;
    emsDispatched = true;
    document.getElementById('vl-death-sub').textContent = 'Бригада СМП выехала! Ожидайте прибытия кареты скорой помощи...';
    document.getElementById('btn-death-ems').disabled = true;
    document.getElementById('btn-death-ems').style.opacity = '0.5';
    VLHud.addChatMessage('[103 СМП] Ваш вызов принят. Бригада скорой помощи уже в пути!', '#4ade80');

    const { scene, player } = world;
    const car = buildAmbulanceMesh();
    const spawnX = player.position.x + 48;
    const spawnZ = 41; // Подъезжает по главной дороге
    car.position.set(spawnX, 0, spawnZ);
    car.rotation.y = -Math.PI / 2;
    scene.add(car);

    const stopPoint = new THREE.Vector3(
      Math.max(-55, Math.min(120, player.position.x + 3.5)),
      0,
      Math.min(34, Math.max(18, player.position.z + 3.0))
    );

    const doc1 = VLPlayerRig.createCharacter();
    const doc2 = VLPlayerRig.createCharacter();
    [doc1, doc2].forEach(d => {
      d.mats.top.color.setHex(0x0284c7);
      d.mats.pants.color.setHex(0x0f172a);
      d.root.visible = false;
      scene.add(d.root);
    });

    ambulanceObj = {
      car, doc1, doc2,
      phase: 'arrive', // arrive -> walk_to -> cpr -> walk_back -> leave
      timer: 0,
      stopPoint,
      leaveTarget: new THREE.Vector3(spawnX + 60, 0, 41)
    };
  }

  function enterDownedState(world, charRig) {
    if (isDowned) return;
    isDowned = true;
    VLState.inVehicle = false;
    VLState.vehicle = null;
    VLState.isModalOpen = true;
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();

    applyHeartClutchPose(charRig);
    overlayEl.style.display = 'flex';
    document.getElementById('vl-death-sub').textContent = 'Критическое состояние! Выберите дальнейшее действие:';

    const btnAdr = document.getElementById('btn-death-adr');
    const canAdr = hasAdrenaline();
    btnAdr.disabled = !canAdr;
    btnAdr.style.opacity = canAdr ? '1' : '0.45';
    btnAdr.textContent = canAdr ? '2. Адреналин (50 HP)' : '2. Адреналин (нет в инвентаре)';

    const btnEms = document.getElementById('btn-death-ems');
    btnEms.disabled = false;
    btnEms.style.opacity = '1';
  }

  function init(world) {
    if (!world || !world.scene) return;
    createUI();
    ensureWardStub(world.scene);

    document.getElementById('btn-death-die').onclick = () => {
      fadeEl.style.opacity = '1';
      overlayEl.style.display = 'none';
      setTimeout(() => {
        world.player.position.set(-92.5, 0, -91.5); // Койка в палате-заглушке
        inWardStub = true;
        if (window.VLClimate) window.VLClimate.setInterior(true);
        revivePlayer(100, world.charRig);
        VLHud.addChatMessage('[Больница] Вы пришли в себя в палате Городской больницы.', '#38bdf8');
        setTimeout(() => { fadeEl.style.opacity = '0'; }, 350);
      }, 950);
    };

    document.getElementById('btn-death-adr').onclick = () => {
      if (!consumeAdrenaline()) return;
      revivePlayer(50, world.charRig);
      VLHud.addChatMessage('[Медицина] Вы вкололи адреналин и поднялись на ноги (50 HP).', '#38bdf8');
    };

    document.getElementById('btn-death-ems').onclick = () => {
      dispatchAmbulance(world, world.charRig);
    };

    window.addEventListener('keydown', e => {
      if (inWardStub && e.code === 'KeyE' && !e.repeat) {
        const distDoor = Math.hypot(world.player.position.x - (-87.5), world.player.position.z - (-85.1));
        if (distDoor < 2.6) {
          inWardStub = false;
          world.player.position.set(-14, 0, 8);
          if (window.VLClimate) window.VLClimate.setInterior(false);
          VLHud.setActionHint(null);
          VLHud.addChatMessage('[Больница] Вы вышли из больницы на улицу.', '#4ade80');
        }
      }
    });
  }

  function stepAmbulance(dt, world, charRig) {
    if (!ambulanceObj) return;
    const { car, doc1, doc2, stopPoint, leaveTarget } = ambulanceObj;
    const pPos = world.player.position;

    if (ambulanceObj.phase === 'arrive') {
      const dx = stopPoint.x - car.position.x;
      const dz = stopPoint.z - car.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.6) {
        car.rotation.y = Math.atan2(dx, dz);
        car.position.x += (dx / dist) * 14 * dt;
        car.position.z += (dz / dist) * 14 * dt;
      } else {
        doc1.root.visible = true; doc2.root.visible = true;
        doc1.root.position.set(car.position.x - 1.3, 0, car.position.z);
        doc2.root.position.set(car.position.x - 1.3, 0, car.position.z + 1.0);
        ambulanceObj.phase = 'walk_to';
      }
    } else if (ambulanceObj.phase === 'walk_to') {
      const t1 = new THREE.Vector3(pPos.x + 0.75, 0, pPos.z + 0.3);
      const t2 = new THREE.Vector3(pPos.x + 0.75, 0, pPos.z - 0.5);
      const d1 = doc1.root.position.distanceTo(t1);
      if (d1 > 0.25) {
        [ [doc1, t1], [doc2, t2] ].forEach(([doc, tgt]) => {
          const vx = tgt.x - doc.root.position.x, vz = tgt.z - doc.root.position.z;
          const len = Math.hypot(vx, vz) || 1;
          doc.root.rotation.y = Math.atan2(vx, vz);
          doc.root.position.x += (vx / len) * 3.4 * dt;
          doc.root.position.z += (vz / len) * 3.4 * dt;
          doc.update(dt, { isMoving: true, isSprinting: false, isCrouching: false });
        });
      } else {
        ambulanceObj.phase = 'cpr';
        ambulanceObj.timer = 0;
        doc1.playAnim('cpr_pump');
        doc2.playAnim('inspect_ground');
        document.getElementById('vl-death-sub').textContent = 'Врачи скорой помощи проводят реанимацию (СЛР)...';
      }
    } else if (ambulanceObj.phase === 'cpr') {
      ambulanceObj.timer += dt;
      doc1.update(dt, { isMoving: false, isSprinting: false, isCrouching: false });
      doc2.update(dt, { isMoving: false, isSprinting: false, isCrouching: false });
      if (ambulanceObj.timer >= 4.5) {
        revivePlayer(20, charRig);
        VLHud.addChatMessage('[103 СМП] Бригада скорой помощи откачала вас! Текущее здоровье: 20 HP.', '#4ade80');
        doc1.stopAnim(); doc2.stopAnim();
        ambulanceObj.phase = 'walk_back';
      }
    } else if (ambulanceObj.phase === 'walk_back') {
      const doorPos = new THREE.Vector3(car.position.x - 1.2, 0, car.position.z);
      if (doc1.root.position.distanceTo(doorPos) > 0.4) {
        [doc1, doc2].forEach(doc => {
          const vx = doorPos.x - doc.root.position.x, vz = doorPos.z - doc.root.position.z;
          const len = Math.hypot(vx, vz) || 1;
          doc.root.rotation.y = Math.atan2(vx, vz);
          doc.root.position.x += (vx / len) * 3.4 * dt;
          doc.root.position.z += (vz / len) * 3.4 * dt;
          doc.update(dt, { isMoving: true, isSprinting: false, isCrouching: false });
        });
      } else {
        world.scene.remove(doc1.root);
        world.scene.remove(doc2.root);
        ambulanceObj.phase = 'leave';
      }
    } else if (ambulanceObj.phase === 'leave') {
      const dx = leaveTarget.x - car.position.x;
      if (Math.abs(dx) > 1.0) {
        car.rotation.y = Math.PI / 2;
        car.position.x += 16 * dt;
      } else {
        world.scene.remove(car);
        ambulanceObj = null;
      }
    }
  }

  function update(dt, world, charRig) {
    if (!world || !world.player) return;
    if (VLState.hp <= 0 && !isDowned) enterDownedState(world, charRig);
    if (isDowned && charRig) applyHeartClutchPose(charRig);
    if (ambulanceObj) stepAmbulance(dt, world, charRig);

    if (inWardStub) {
      const distDoor = Math.hypot(world.player.position.x - (-87.5), world.player.position.z - (-85.1));
      VLHud.setActionHint(distDoor < 2.6 ? 'Нажмите E, чтобы выйти из палаты больницы' : 'Вы в палате Городской больницы (подойдите к синей двери)');
    }
  }

  return { init, update, isDowned: () => isDowned };
})();

