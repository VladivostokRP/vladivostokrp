// smooth_controls_3d.js — Плавный обзор мышью без рывков, инерция ходьбы и стабильный FPS
window.VLSmoothControls = (function() {
  let targetYaw = 0, smoothYaw = 0;
  let targetPitch = 0.22, smoothPitch = 0.22;
  let velX = 0, velZ = 0;
  let smoothCamPos = null;
  let smoothLookPos = null;
  let lockWarmup = 0;

  function init(world) {
    if (!world || !world.renderer || !world.camera || !world.player) return;
    const { renderer, camera, player } = world;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    if (world.sunLight && world.sunLight.shadow) {
      world.sunLight.shadow.mapSize.set(1024, 1024);
      if (world.sunLight.shadow.map) {
        world.sunLight.shadow.map.dispose();
        world.sunLight.shadow.map = null;
      }
    }

    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement === renderer.domElement) lockWarmup = 3;
    });

    window.addEventListener('mousemove', e => {
      if (document.pointerLockElement !== renderer.domElement) return;
      if (lockWarmup > 0) { lockWarmup--; return; }
      const mx = Math.max(-65, Math.min(65, e.movementX || 0));
      const my = Math.max(-65, Math.min(65, e.movementY || 0));
      targetYaw -= mx * 0.0024;
      targetPitch = Math.max(-0.08, Math.min(1.02, targetPitch + my * 0.0021));
    }, true);

    smoothCamPos = camera.position.clone();
    smoothLookPos = new THREE.Vector3(player.position.x, player.position.y + 1.48, player.position.z);
  }
  function stepMovement(dt, world, keys, isGrounded, charRig) {
    const { player, canMoveTo } = world;
    const isCrouching = isGrounded && !!(keys['ShiftLeft'] || keys['ShiftRight']);
    const isSprinting = !isCrouching && !!(keys['ControlLeft'] || keys['ControlRight']);
    const forward = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0);
    const strafe = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
    const hasInput = (forward !== 0 || strafe !== 0);
    const maxSpeed = isCrouching ? 1.75 : (isSprinting ? 7.8 : 4.2);

    let targetVx = 0, targetVz = 0;
    if (hasInput) {
      const moveAngle = smoothYaw + Math.atan2(-strafe, -forward);
      targetVx = Math.sin(moveAngle) * maxSpeed;
      targetVz = Math.cos(moveAngle) * maxSpeed;
      let diff = moveAngle - player.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.rotation.y += diff * Math.min(1, dt * 14);
    }

    const accel = hasInput ? 16 : 13;
    const blend = Math.min(1, dt * accel);
    velX += (targetVx - velX) * blend;
    velZ += (targetVz - velZ) * blend;

    const dx = velX * dt;
    const dz = velZ * dt;
    if (Math.abs(dx) > 0.0001 && canMoveTo(player.position.x + dx, player.position.z)) player.position.x += dx;
    else velX = 0;
    if (Math.abs(dz) > 0.0001 && canMoveTo(player.position.x, player.position.z + dz)) player.position.z += dz;
    else velZ = 0;

    const speedMag = Math.hypot(velX, velZ);
    charRig.update(dt, { isMoving: speedMag > 0.25, isSprinting: isSprinting && speedMag > 4.8, isCrouching });
  }
  function stepCamera(dt, world, camDist, crouchLerp) {
    const { camera, player } = world;
    const rotBlend = 1 - Math.exp(-26 * dt);
    smoothYaw += (targetYaw - smoothYaw) * rotBlend;
    smoothPitch += (targetPitch - smoothPitch) * rotBlend;

    const lookY = 1.48 - 0.34 * (crouchLerp || 0);
    const desiredLook = new THREE.Vector3(player.position.x, player.position.y + lookY, player.position.z);
    if (!smoothLookPos) smoothLookPos = desiredLook.clone();
    smoothLookPos.lerp(desiredLook, 1 - Math.exp(-22 * dt));

    const desiredCam = new THREE.Vector3(
      smoothLookPos.x + Math.sin(smoothYaw) * Math.cos(smoothPitch) * camDist,
      Math.max(0.35, smoothLookPos.y + Math.sin(smoothPitch) * camDist),
      smoothLookPos.z + Math.cos(smoothYaw) * Math.cos(smoothPitch) * camDist
    );
    if (!smoothCamPos) smoothCamPos = desiredCam.clone();
    smoothCamPos.lerp(desiredCam, 1 - Math.exp(-20 * dt));

    camera.position.copy(smoothCamPos);
    camera.lookAt(smoothLookPos);
    return smoothYaw;
  }

  return { init, stepMovement, stepCamera, getYaw: () => smoothYaw };
})();
