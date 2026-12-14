(function() {
  Game.customScenes['parking'] = function(ctx, w, h) {
    const gY = h * 0.68;
    ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, gY, w, h - gY);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gY, w, 24);

    const bx = 240, by = h * 0.28, bw = 260, bh = gY - by;
    ctx.fillStyle = '#0f172a'; rRect(bx, by, bw, bh, 6); ctx.fill();
    ctx.fillStyle = '#0284c7'; rRect(bx + 20, by + 12, bw - 40, 26, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ГОРОДСКАЯ ПАРКОВКА', bx + bw / 2, by + 29);

    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) ctx.strokeRect(250 + i * 140, gY + 4, 120, 16);

    const sx = 45, sy = gY - 72;
    ctx.fillStyle = '#334155'; ctx.fillRect(sx + 68, sy + 38, 6, 36);
    ctx.fillStyle = '#0369a1'; rRect(sx, sy, 142, 40, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('<- АВТОСАЛОН', sx + 71, sy + 16);
    ctx.font = '9px sans-serif'; ctx.fillStyle = '#bae6fd'; ctx.fillText('40 минут пешком', sx + 71, sy + 30);
  };

  setInterval(() => {
    const nearS = Game.location === 'parking' && Game.x <= 210;
    if (nearS && !document.getElementById('btn-mod-ctx_walk_salon')) {
      Game.addButton({ id: 'ctx_walk_salon', icon: '🚶', label: 'В Автосалон (40м)', onClick: () => {
        Game.minute = (Game.minute || 0) + 40;
        while (Game.minute >= 60) { Game.minute -= 60; Game.hour = (Game.hour + 1) % 24; }
        if (typeof Game.hunger === 'number') Game.hunger = Math.max(0, Game.hunger - 3);
        if (typeof Game.updateHUD === 'function') Game.updateHUD();
        Game.setLocation('car_salon', 'Автосалон', false, 520);
        Game.notify('🚶 Вы вернулись пешком в Автосалон (40 мин.)');
      }});
    } else if (!nearS && document.getElementById('btn-mod-ctx_walk_salon')) {
      Game.removeButton('ctx_walk_salon');
    }
  }, 200);
})();
