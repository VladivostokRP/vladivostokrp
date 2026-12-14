(function() {
  const mallNPCs = [
    { floor: 1, x: 180, dir: 1, spd: 0.7, coat: '#2563eb', bag: '#ef4444' },
    { floor: 1, x: 540, dir: -1, spd: 0.55, coat: '#db2777', bag: '#facc15' },
    { floor: 1, x: 720, dir: -1, spd: 0.8, coat: '#059669', bag: null },
    { floor: 2, x: 210, dir: 1, spd: 0.65, coat: '#7c3aed', bag: '#38bdf8' },
    { floor: 2, x: 610, dir: -1, spd: 0.6, coat: '#ea580c', bag: '#ffffff' }
  ];

  function drawMallTraffic(ctx, w, h, floorNum) {
    const gY = h * 0.84;
    mallNPCs.forEach(npc => {
      if (npc.floor !== floorNum) return;
      npc.x += npc.spd * npc.dir;
      if (npc.x < 70) { npc.x = 70; npc.dir = 1; }
      if (npc.x > w - 70) { npc.x = w - 70; npc.dir = -1; }
      ctx.save();
      ctx.translate(npc.x, gY);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-8, -28, 6, 24);
      ctx.fillRect(2, -28, 6, 24);
      ctx.fillStyle = npc.coat;
      rRect(-12, -56, 24, 30, 5);
      ctx.fill();
      ctx.fillStyle = '#f1c27d';
      ctx.beginPath();
      ctx.arc(0, -65, 9, 0, Math.PI * 2);
      ctx.fill();
      if (npc.bag) {
        ctx.fillStyle = npc.bag;
        ctx.fillRect(npc.dir > 0 ? 10 : -22, -26, 12, 15);
      }
      ctx.restore();
    });
  }

  function drawMallBase(ctx, w, h, floorNum) {
    const gY = h * 0.84;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, 0, w * 0.34, 48, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.stroke();

    const floorGrad = ctx.createLinearGradient(0, gY - 80, 0, h);
    floorGrad.addColorStop(0, '#cbd5e1');
    floorGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, gY - 80, w, h - (gY - 80));

    [w * 0.33, w * 0.67].forEach(cx => {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(cx - 12, 48, 24, gY - 128);
    });

    const escX = w - 145, escY = gY - 210;
    ctx.fillStyle = '#1e293b';
    rRect(escX, escY, 115, 130, 8);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(floorNum === 1 ? '⬆️ ЭСКАЛАТОР 2 ЭТ.' : '⬇️ ЭСКАЛАТОР 1 ЭТ.', escX + 57, escY + 18);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(escX + 18, escY + 115);
    ctx.lineTo(escX + 95, escY + 38);
    ctx.stroke();
  }

  Game.customScenes['sedanka_f1'] = function(ctx, w, h) {
    drawMallBase(ctx, w, h, 1);
    const gY = h * 0.84;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(24, gY - 175, 76, 95);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(30, gY - 168, 64, 88);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(34, gY - 194, 56, 16);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ВЫХОД', 62, gY - 182);

    const remiX = w * 0.19, remiW = 240, remiY = gY - 205;
    ctx.fillStyle = '#fff';
    rRect(remiX, remiY, remiW, 125, 8);
    ctx.fill();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    rRect(remiX + 12, remiY + 8, remiW - 24, 30, 6);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.font = '900 18px sans-serif';
    ctx.fillText('РЕМИ • СУПЕРМАРКЕТ', remiX + remiW / 2, remiY + 29);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(remiX + 84, remiY + 50, 72, 75);

    const fx = w * 0.56, fy = gY - 62;
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.ellipse(fx, fy, 52, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(fx, fy - 3, 44, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    drawMallTraffic(ctx, w, h, 1);
  };
  Game.customScenes['sedanka_remi'] = function(ctx, w, h) {
    const gY = h * 0.84;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, gY - 80, w, h - (gY - 80));

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, w, 46);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('СУПЕРМАРКЕТ «РЕМИ» • СВЕЖИЕ ПРОДУКТЫ', w * 0.5, 30);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(20, gY - 170, 68, 90);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(24, gY - 190, 60, 16);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('В ТЦ', 54, gY - 178);

    for (let s = 0; s < 2; s++) {
      const sx = 120 + s * 175, sy = gY - 195;
      ctx.fillStyle = '#334155';
      ctx.fillRect(sx, sy, 145, 115);
      const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];
      for (let row = 0; row < 4; row++) {
        const ry = sy + 12 + row * 26;
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(sx + 4, ry + 18, 137, 3);
        for (let item = 0; item < 7; item++) {
          ctx.fillStyle = colors[(row + item + s) % colors.length];
          ctx.fillRect(sx + 10 + item * 18, ry + 4, 13, 14);
        }
      }
    }

    const frX = 480, frY = gY - 195;
    ctx.fillStyle = '#cbd5e1';
    rRect(frX, frY, 175, 115, 6);
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(frX + 10, frY + 6, 155, 16);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText('❄️ ЗАМОРОЗКА', frX + 87, frY + 17);
    for (let d = 0; d < 3; d++) {
      const dx = frX + 10 + d * 53;
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(dx, frY + 26, 48, 82);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(dx, frY + 26, 48, 82);
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(dx + 6, frY + 42, 36, 12);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(dx + 6, frY + 68, 36, 12);
    }

    for (let c = 0; c < 2; c++) {
      const kx = w - 210 + c * 95, ky = gY - 125;
      ctx.fillStyle = '#dc2626';
      rRect(kx, ky, 76, 45, 5);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(kx + 8, ky + 6, 60, 12);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(kx + 26, ky - 24, 24, 16);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText('КАССА ' + (c + 1), kx + 38, ky - 13);
    }
  };

  Game.customScenes['sedanka_f2'] = function(ctx, w, h) {
    drawMallBase(ctx, w, h, 2);
    const gY = h * 0.84;

    const smX = 50, smW = 245, smY = gY - 205;
    ctx.fillStyle = '#ffffff';
    rRect(smX, smY, smW, 125, 8);
    ctx.fill();
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#1d4ed8';
    rRect(smX + 10, smY + 8, smW - 20, 30, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('СПОРТМАСТЕР', smX + smW / 2, smY + 28);
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(smX + 75, smY + 46, 95, 79);

    const mX = w * 0.44, mW = 235, mY = gY - 205;
    ctx.fillStyle = '#fefce8';
    rRect(mX, mY, mW, 125, 8);
    ctx.fill();
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ea580c';
    rRect(mX + 10, mY + 8, mW - 20, 30, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 15px sans-serif';
    ctx.fillText('1000 МЕЛОЧЕЙ', mX + mW / 2, mY + 28);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(mX + 72, mY + 46, 90, 79);

    drawMallTraffic(ctx, w, h, 2);
  };
  Game.customScenes['sedanka_sportmaster'] = function(ctx, w, h) {
    const gY = h * 0.84;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(0, gY - 80, w, h - (gY - 80));

    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, w, 46);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(0, 42, w, 4);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('СПОРТМАСТЕР • ОДЕЖДА • ОБУВЬ • АКСЕССУАРЫ', w * 0.5, 29);

    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(20, gY - 170, 66, 90);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(24, gY - 190, 58, 16);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('В ТЦ', 53, gY - 178);

    const rackX = 115, rackY = gY - 185;
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 3;
    ctx.strokeRect(rackX, rackY, 195, 105);
    ctx.beginPath();
    ctx.moveTo(rackX, rackY + 48);
    ctx.lineTo(rackX + 195, rackY + 48);
    ctx.stroke();
    const clothCols = ['#dc2626', '#2563eb', '#0f172a', '#16a34a', '#f59e0b', '#6366f1'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = clothCols[i];
      rRect(rackX + 10 + i * 30, rackY + 8, 22, 34, 4);
      ctx.fill();
      ctx.fillStyle = clothCols[(i + 2) % clothCols.length];
      rRect(rackX + 10 + i * 30, rackY + 55, 22, 30, 3);
      ctx.fill();
    }

    const shX = 335, shY = gY - 195;
    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(shX, shY, 190, 115);
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2;
    ctx.strokeRect(shX, shY, 190, 115);
    for (let r = 0; r < 3; r++) {
      const py = shY + 34 + r * 36;
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(shX + 4, py, 182, 3);
      for (let b = 0; b < 4; b++) {
        ctx.fillStyle = r === 0 ? '#0f172a' : r === 1 ? '#dc2626' : '#f97316';
        rRect(shX + 14 + b * 42, py - 14, 28, 13, 3);
        ctx.fill();
      }
    }

    const kx = w - 165, ky = gY - 130;
    ctx.fillStyle = '#1d4ed8';
    rRect(kx, ky, 130, 50, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(kx + 18, ky - 24, 94, 18);
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('КАССА СПОРТМАСТЕР', kx + 65, ky - 11);
  };

  Game.customScenes['sedanka_1000'] = function(ctx, w, h) {
    const gY = h * 0.84;
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(0, gY - 80, w, h - (gY - 80));

    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, 0, w, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1000 МЕЛОЧЕЙ • ХОЗТОВАРЫ • КАНЦЕЛЯРИЯ • ИНСТРУМЕНТЫ', w * 0.5, 29);

    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(20, gY - 170, 66, 90);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(24, gY - 190, 58, 16);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('В ТЦ', 53, gY - 178);

    const labels = ['ХОЗТОВАРЫ', 'КАНЦЕЛЯРИЯ', 'ИНСТРУМЕНТЫ'];
    for (let st = 0; st < 3; st++) {
      const sx = 115 + st * 185, sy = gY - 200;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(sx, sy, 160, 120);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(sx + 8, sy + 5, 144, 16);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText(labels[st], sx + 80, sy + 16);

      const itemCols = ['#38bdf8', '#facc15', '#4ade80', '#f43f5e', '#c084fc'];
      for (let row = 0; row < 4; row++) {
        const ry = sy + 26 + row * 23;
        ctx.fillStyle = '#d97706';
        ctx.fillRect(sx + 4, ry + 16, 152, 2);
        for (let it = 0; it < 8; it++) {
          ctx.fillStyle = itemCols[(row * 2 + it + st) % itemCols.length];
          ctx.fillRect(sx + 10 + it * 18, ry + 3, 12, 12);
        }
      }
    }
  };

  const shown = {};
  const syncBtn = (id, cond, icon, label, color, onClick) => {
    if (cond && !shown[id]) {
      shown[id] = true;
      Game.addButton({ id, icon, label, color, onClick });
    } else if (!cond && shown[id]) {
      shown[id] = false;
      Game.removeButton(id);
    }
  };
  const clearAll = () => Object.keys(shown).forEach(k => { if (shown[k]) { shown[k] = false; Game.removeButton(k); } });

  Game.onTickHooks.push(function() {
    const w = canvas.width, loc = Game.location, x = Game.x;

    const oldBtn = document.getElementById('btn-mod-enter_sedanka');
    if (oldBtn) oldBtn.onclick = () => { clearAll(); Game.setLocation('sedanka_f1', 'ТРК Седанка Сити • 1 этаж', true, 90); };

    syncBtn('sed_out', loc === 'sedanka_f1' && x < 105, '🚪', 'На парковку', 'red', () => {
      clearAll(); Game.setLocation('sedanka_city', 'ТРК «Седанка Сити»', false, w * 0.5);
    });
    syncBtn('sed_to_remi', loc === 'sedanka_f1' && Math.abs(x - (w * 0.19 + 120)) < 75, '🛒', 'Войти в Реми', 'green', () => {
      clearAll(); Game.setLocation('sedanka_remi', 'Супермаркет «Реми»', true, 90);
    });
    syncBtn('sed_up_f2', loc === 'sedanka_f1' && x > w - 165, '🛗', 'На 2-й этаж', 'blue', () => {
      clearAll(); Game.setLocation('sedanka_f2', 'ТРК Седанка Сити • 2 этаж', true, w - 130);
    });

    syncBtn('remi_out', loc === 'sedanka_remi' && x < 100, '🚪', 'Выйти в ТЦ', 'red', () => {
      clearAll(); Game.setLocation('sedanka_f1', 'ТРК Седанка Сити • 1 этаж', true, w * 0.19 + 120);
    });
    syncBtn('remi_cash', loc === 'sedanka_remi' && x > w - 230, '💳', 'Касса Реми', 'blue', () => {
      Game.notify('🛒 Кассы супермаркета «Реми» скоро откроются!');
    });

    syncBtn('sed_down_f1', loc === 'sedanka_f2' && x > w - 165, '🛗', 'На 1-й этаж', 'blue', () => {
      clearAll(); Game.setLocation('sedanka_f1', 'ТРК Седанка Сити • 1 этаж', true, w - 130);
    });
    syncBtn('sed_to_sm', loc === 'sedanka_f2' && Math.abs(x - 172) < 85, '👟', 'В Спортмастер', 'green', () => {
      clearAll(); Game.setLocation('sedanka_sportmaster', 'Спортмастер', true, 90);
    });
    syncBtn('sed_to_1000', loc === 'sedanka_f2' && Math.abs(x - (w * 0.44 + 117)) < 85, '🧰', 'В 1000 Мелочей', 'green', () => {
      clearAll(); Game.setLocation('sedanka_1000', '1000 Мелочей', true, 90);
    });

    syncBtn('sm_out', loc === 'sedanka_sportmaster' && x < 100, '🚪', 'Выйти в ТЦ', 'red', () => {
      clearAll(); Game.setLocation('sedanka_f2', 'ТРК Седанка Сити • 2 этаж', true, 172);
    });
    syncBtn('sm_cash', loc === 'sedanka_sportmaster' && x > w - 185, '🛍️', 'Касса Спортмастер', 'green', () => {
      if (typeof Game.openSportmasterShop === 'function') Game.openSportmasterShop();
    });

    syncBtn('m1000_out', loc === 'sedanka_1000' && x < 100, '🚪', 'Выйти в ТЦ', 'red', () => {
      clearAll(); Game.setLocation('sedanka_f2', 'ТРК Седанка Сити • 2 этаж', true, w * 0.44 + 117);
    });
    syncBtn('m1000_info', loc === 'sedanka_1000' && x > 140, '📦', 'Осмотреть полки', 'blue', () => {
      Game.notify('🧰 Покупка хозтоваров и канцелярии в «1000 Мелочей» появится скоро!');
    });
  });
})();
