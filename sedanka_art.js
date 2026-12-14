(function() {
  const parkedCars = [
    { rx: 0.08, ry: 0.77, color: '#1e293b', body: 'suv' },
    { rx: 0.18, ry: 0.81, color: '#dc2626', body: 'sedan' },
    { rx: 0.28, ry: 0.77, color: '#f8fafc', body: 'sedan' },
    { rx: 0.74, ry: 0.77, color: '#0284c7', body: 'wagon' },
    { rx: 0.85, ry: 0.81, color: '#334155', body: 'suv' }
  ];

  function drawStaticCar(ctx, x, y, color, body) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(-46, -2, 92, 6);
    const h = body === 'suv' ? 22 : 18;
    ctx.fillStyle = color;
    rRect(-44, -h - 4, 88, h, 5);
    ctx.fill();
    rRect(-28, -h - 18, body === 'suv' ? 58 : 50, 15, 4);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-23, -h - 15, 19, 10);
    ctx.fillRect(1, -h - 15, 19, 10);
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(-26, 0, 8, 0, Math.PI * 2);
    ctx.arc(26, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(-26, 0, 4, 0, Math.PI * 2);
    ctx.arc(26, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  Game.customScenes['sedanka_city'] = function(ctx, w, h) {
    const isNight = Game.hour >= 18 || Game.hour < 7;

    let sky1 = '#0a0f1d', sky2 = '#1e293b';
    if (Game.hour >= 7 && Game.hour < 12) { sky1 = '#2563eb'; sky2 = '#93c5fd'; }
    else if (Game.hour >= 12 && Game.hour < 18) { sky1 = '#0284c7'; sky2 = '#e0f2fe'; }
    else if (Game.hour >= 18 && Game.hour < 23) { sky1 = '#1e1b4b'; sky2 = '#f97316'; }
    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.55);
    grad.addColorStop(0, sky1);
    grad.addColorStop(1, sky2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = isNight ? '#0c4a6e' : '#0369a1';
    ctx.fillRect(0, h * 0.24, w, h * 0.06);
    ctx.fillStyle = isNight ? '#064e3b' : '#15803d';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.34);
    ctx.quadraticCurveTo(w * 0.25, h * 0.25, w * 0.5, h * 0.30);
    ctx.quadraticCurveTo(w * 0.78, h * 0.24, w, h * 0.32);
    ctx.lineTo(w, h * 0.45);
    ctx.lineTo(0, h * 0.45);
    ctx.closePath();
    ctx.fill();

    const parkY = h * 0.68;
    const parkGrad = ctx.createLinearGradient(0, parkY, 0, h);
    parkGrad.addColorStop(0, '#475569');
    parkGrad.addColorStop(1, '#334155');
    ctx.fillStyle = parkGrad;
    ctx.fillRect(0, parkY, w, h - parkY);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    for (let px = 30; px < w - 20; px += 62) {
      ctx.beginPath();
      ctx.moveTo(px, parkY + 12);
      ctx.lineTo(px - 22, parkY + 56);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(20, parkY + 66);
    ctx.lineTo(w - 20, parkY + 66);
    ctx.stroke();

    parkedCars.forEach(pc => {
      drawStaticCar(ctx, w * pc.rx, h * pc.ry, pc.color, pc.body);
    });

    const bx = w * 0.08, bw = w * 0.84, by = h * 0.28, bh = parkY - by;

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(bx + 40, by + 28);
    ctx.lineTo(w * 0.5, by);
    ctx.lineTo(bx + bw - 40, by + 28);
    ctx.lineTo(bx + bw - 40, parkY);
    ctx.lineTo(bx + 40, parkY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isNight ? '#38bdf8' : '#0284c7';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, by + 16, 48, 12, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const signW = Math.min(340, bw * 0.55);
    const signX = w * 0.5 - signW / 2;
    ctx.fillStyle = '#f97316';
    rRect(signX, by + 22, 24, 24, 4);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('СЕДАНКА СИТИ', w * 0.5 + 14, by + 40);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 9px sans-serif';
    ctx.fillText('торгово-развлекательный комплекс', w * 0.5 + 14, by + 51);

    ctx.fillStyle = isNight ? '#fef08a' : '#0f172a';
    ctx.fillRect(bx + 155, by + 60, bw - 310, 22);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx + 155, by + 60, bw - 310, 22);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx, by + 34, 68, bh - 34);
    ctx.fillStyle = isNight ? '#38bdf8' : '#0369a1';
    ctx.beginPath();
    ctx.moveTo(bx + 72, parkY - 26);
    ctx.lineTo(bx + 150, by + 36);
    ctx.lineTo(bx + 150, parkY - 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const rx = bx + bw - 135;
    ctx.fillStyle = '#1e293b';
    rRect(rx, by + 26, 135, bh - 26, 8);
    ctx.fill();
    for (let fl = 0; fl < 4; fl++) {
      const wy = by + 36 + fl * ((bh - 42) / 4);
      ctx.fillStyle = isNight ? 'rgba(254, 240, 138, 0.85)' : '#0284c7';
      ctx.fillRect(rx + 10, wy, 115, 16);
      ctx.strokeStyle = '#475569';
      ctx.strokeRect(rx + 10, wy, 115, 16);
    }

    const canopyX = bx + 155, canopyW = bw - 300, canopyY = parkY - 58;
    ctx.fillStyle = '#e2e8f0';
    rRect(canopyX, canopyY, canopyW, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(canopyX, canopyY + 17, canopyW, 4);

    const doorX = w * 0.5 - 48;
    ctx.fillStyle = isNight ? '#fef9c3' : '#0f172a';
    ctx.fillRect(doorX, parkY - 38, 96, 38);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(doorX, parkY - 38, 96, 38);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, parkY - 38);
    ctx.lineTo(w * 0.5, parkY);
    ctx.stroke();
  };

  let inSedankaShown = false;
  Game.onTickHooks.push(function() {
    const nearDoor = Game.location === 'sedanka_city' && Math.abs(Game.x - canvas.width * 0.5) < 75;
    if (nearDoor && !inSedankaShown) {
      inSedankaShown = true;
      Game.addButton({
        id: 'enter_sedanka',
        icon: '🏬',
        label: 'Войти в ТЦ',
        color: 'green',
        onClick: () => Game.notify('🚧 Интерьер ТРК «Седанка Сити» скоро откроется!')
      });
    } else if (!nearDoor && inSedankaShown) {
      inSedankaShown = false;
      Game.removeButton('enter_sedanka');
    }
  });
})();
