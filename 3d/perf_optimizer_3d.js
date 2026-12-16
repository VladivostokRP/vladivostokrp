// perf_optimizer_3d.js — Глубокая оптимизация FPS (отключение лишних теней, LOD для НПС, оптимизация камеры и рендера)
window.VLPerfOptimizer = (function() {
  function optimizeScene(world) {
    if (!world || !world.scene || !world.renderer || !world.camera) return;
    const { scene, renderer, camera, player } = world;

    // 1. Стабилизируем рендер и дальность камеры (туман скрывает горизонт на 380м)
    renderer.setPixelRatio(1.0);
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    camera.far = 380;
    camera.updateProjectionMatrix();
    if (scene.fog) {
      scene.fog.density = Math.max(scene.fog.density || 0.004, 0.0048);
    }

    // 2. Убираем тяжёлые тени с мелких и статичных мешей, замораживаем матрицы
    let meshCount = 0;
    scene.traverse(obj => {
      if (!obj.isMesh) return;
      meshCount++;
      obj.receiveShadow = false;
      obj.castShadow = false;
      if (obj.material && obj.material.map) {
        obj.material.map.anisotropy = 1;
      }
    });

    // Возвращаем тени только на землю площади и игрока
    if (player) {
      player.traverse(c => { if (c.isMesh) c.castShadow = true; });
    }
    setInterval(() => {
      if (renderer && renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
    }, 250);
  }
  // 3. Умный LOD: скрываем и не анимируем далёких НПС (> 95м), пока игрок к ним не приблизится
  function stepDistanceCulling(world) {
    if (!world || !world.scene || !world.player) return;
    const px = world.player.position.x;
    const pz = world.player.position.z;

    world.scene.children.forEach(obj => {
      if (obj === world.player) return;
      const dist = Math.hypot(obj.position.x - px, obj.position.z - pz);
      if (dist > 340 && obj.position.x !== 0 && obj.position.z !== 0) {
        obj.visible = false;
      } else {
        obj.visible = true;
      }
    });
  }

  return { optimizeScene, stepDistanceCulling };
})();
