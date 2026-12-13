(function() {
  let nearEnter = false, nearExit = false, nearCashier = false;

  document.getElementById('panel').addEventListener('click', function(e) {
    const item = e.target.closest('.neon-item');
    if (!item) return;
    if (item.id === 'btn-mod-enter_shop') {
      nearEnter = false;
      Game.removeButton('enter_shop');
      Game.setLocation('shop_247', 'Магазин 24/7', true, 120);
    } else if (item.id === 'btn-mod-exit_shop') {
      nearExit = false;
      nearCashier = false;
      Game.removeButton('exit_shop');
      Game.removeButton('open_cashier');
      Game.setLocation('station_square', 'Вокзал', false, canvas.width - 152);
    } else if (item.id === 'btn-mod-open_cashier') {
      if (Game.openShopCashier) Game.openShopCashier();
    }
  });

  Game.onTickHooks.push(function() {
    const w = canvas.width;
    if (Game.location === 'station_square') {
      const wantEnter = Math.abs(Game.x - (w - 152)) < 55;
      if (wantEnter && !nearEnter) {
        nearEnter = true;
        Game.addButton({ id: 'enter_shop', icon: '🚪', label: 'Войти', color: 'green', onClick: () => {} });
      } else if (!wantEnter && nearEnter) {
        nearEnter = false;
        Game.removeButton('enter_shop');
      }
    } else if (Game.location === 'shop_247') {
      const wantExit = Game.x < 120;
      if (wantExit && !nearExit) {
        nearExit = true;
        Game.addButton({ id: 'exit_shop', icon: '🚪', label: 'Выйти', color: 'red', onClick: () => {} });
      } else if (!wantExit && nearExit) {
        nearExit = false;
        Game.removeButton('exit_shop');
      }

      const wantCashier = Game.x > w - 250;
      if (wantCashier && !nearCashier) {
        nearCashier = true;
        Game.addButton({ id: 'open_cashier', icon: '🛒', label: 'Касса', onClick: () => {} });
      } else if (!wantCashier && nearCashier) {
        nearCashier = false;
        Game.removeButton('open_cashier');
      }
    }
  });

  Game.customScenes['shop_247'] = function(ctx, w, h) {
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, h * 0.72);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, 24);
    ctx.fillStyle = '#fef08a';
    for (let lx = 80; lx < w - 60; lx += 160) ctx.fillRect(lx, 18, 70, 5);

    const flY = h * 0.72;
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, flY, w, h - flY);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) { ctx.beginPath(); ctx.moveTo(x, flY); ctx.lineTo(x, h); ctx.stroke(); }

    ctx.fillStyle = '#38bdf8'; rRect(24, h * 0.34, 68, flY - h * 0.34, 4); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#16a34a'; rRect(32, h * 0.28, 52, 18, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ВЫХОД', 58, h * 0.28 + 13);

    for (let s = 0; s < 2; s++) {
      const sx = 140 + s * 175, sy = h * 0.32;
      ctx.fillStyle = '#334155'; rRect(sx, sy, 145, flY - sy, 4); ctx.fill();
      for (let r = 0; r < 4; r++) {
        const ry = sy + 20 + r * 36;
        ctx.fillStyle = '#64748b'; ctx.fillRect(sx + 6, ry + 20, 133, 4);
        ['#ef4444','#22c55e','#eab308','#3b82f6'].forEach((col, idx) => {
          ctx.fillStyle = col; rRect(sx + 14 + idx * 30, ry + 4, 20, 16, 3); ctx.fill();
        });
      }
    }

    const cx = w - 210, cy = h * 0.48;
    ctx.fillStyle = '#0f172a'; rRect(cx, cy, 175, flY - cy, 6); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(cx, cy, 175, 12);
    ctx.fillStyle = '#475569'; ctx.fillRect(cx + 25, cy - 28, 38, 28);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(cx + 29, cy - 24, 30, 16);
    ctx.fillStyle = '#fff'; ctx.fillText('КАССА', cx + 88, cy + 36);
  };
})();
