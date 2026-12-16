// textures_3d.js — Генератор гипердетализированных PBR-текстур (512x512 с bumpMap)
window.VLTextures = (function() {
  function makeCanvasTex(size, drawFn, repeatX, repeatY) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    drawFn(ctx, size);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (repeatX && repeatY) tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    return tex;
  }

  function addMicroNoise(ctx, size, alpha, step) {
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const v = Math.floor(Math.random() * 255);
        ctx.fillStyle = `rgba(${v},${v},${v},${alpha})`;
        ctx.fillRect(x, y, step, step);
      }
    }
  }
  // 1. Детализированная гранитная брусчатка площади + карта рельефа
  function createCobbleSet(repX, repY) {
    const map = makeCanvasTex(512, (ctx, s) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, s, s);
      const rows = 16, cols = 8;
      const rh = s / rows, cw = s / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + offset + 2;
          const y = r * rh + 2;
          const tone = 115 + Math.floor(Math.random() * 35);
          const warm = Math.floor(Math.random() * 14);
          ctx.fillStyle = `rgb(${tone + warm}, ${tone + 4}, ${tone})`;
          ctx.beginPath(); ctx.roundRect(x, y, cw - 4, rh - 4, 4); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1;
          ctx.strokeRect(x + 1, y + 1, cw - 6, rh - 6);
        }
      }
      addMicroNoise(ctx, s, 0.08, 2);
    }, repX, repY);

    const bump = makeCanvasTex(512, (ctx, s) => {
      ctx.fillStyle = '#111111'; ctx.fillRect(0, 0, s, s);
      const rows = 16, cols = 8, rh = s / rows, cw = s / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          ctx.fillStyle = '#e5e5e5';
          ctx.beginPath(); ctx.roundRect(c * cw + offset + 2, r * rh + 2, cw - 4, rh - 4, 4); ctx.fill();
        }
      }
    }, repX, repY);

    return { map, bumpMap: bump, bumpScale: 0.04, roughness: 0.78 };
  }

  // 2. Зернистый асфальт Привокзальной улицы с разметкой
  function createAsphaltSet(repX, repY) {
    const map = makeCanvasTex(512, (ctx, s) => {
      ctx.fillStyle = '#272b33';
      ctx.fillRect(0, 0, s, s);
      addMicroNoise(ctx, s, 0.14, 2);
      // Тонкие трещинки и битумная фактура
      ctx.strokeStyle = 'rgba(15, 18, 24, 0.45)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        let px = Math.random() * s, py = Math.random() * s;
        ctx.moveTo(px, py);
        for (let k = 0; k < 5; k++) { px += (Math.random() - 0.5) * 60; py += (Math.random() - 0.5) * 60; ctx.lineTo(px, py); }
        ctx.stroke();
      }
    }, repX, repY);
    return { map, bumpMap: map, bumpScale: 0.025, roughness: 0.88 };
  }
  // 3. Фирменная мятно-зелёная штукатурка с белыми пилястрами Вокзала Владивостока
  function createStationWallSet(repX, repY) {
    const map = makeCanvasTex(512, (ctx, s) => {
      const grad = ctx.createLinearGradient(0, 0, 0, s);
      grad.addColorStop(0, '#5ea88a');
      grad.addColorStop(1, '#478c70');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
      addMicroNoise(ctx, s, 0.07, 2);

      // Белые горизонтальные карнизы и руст
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, s, 26);
      ctx.fillRect(0, s * 0.48, s, 18);
      ctx.fillRect(0, s - 32, s, 32);

      // Декоративные наличники и лепнина
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 44, s - 48, s * 0.4);
      ctx.strokeRect(24, s * 0.55, s - 48, s * 0.36);
    }, repX, repY);
    return { map, bumpMap: map, bumpScale: 0.03, roughness: 0.65 };
  }

  // 4. Лакированное дерево для скамеек и крыши терема
  function createWoodSet(baseHex) {
    const map = makeCanvasTex(256, (ctx, s) => {
      ctx.fillStyle = baseHex || '#78350f';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.06)';
        ctx.fillRect(0, y, s, 2);
      }
      addMicroNoise(ctx, s, 0.05, 2);
    }, 2, 2);
    return { map, bumpMap: map, bumpScale: 0.015, roughness: 0.45 };
  }

  return { createCobbleSet, createAsphaltSet, createStationWallSet, createWoodSet };
})();
