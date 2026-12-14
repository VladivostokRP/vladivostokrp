(function() {
  const mallNPCs = [
    { floor: 1, x: 170, dir: 1, spd: 0.7, coat: '#2563eb', bag: '#ef4444' },
    { floor: 1, x: 520, dir: -1, spd: 0.55, coat: '#db2777', bag: '#facc15' },
    { floor: 2, x: 210, dir: 1, spd: 0.65, coat: '#7c3aed', bag: '#38bdf8' },
    { floor: 2, x: 610, dir: -1, spd: 0.6, coat: '#ea580c', bag: '#ffffff' },
    { floor: 3, x: 340, dir: 1, spd: 0.5, coat: '#059669', bag: '#f43f5e' }
  ];

  function drawMallTraffic(ctx, w, h, floorNum) {
    const gY = h * 0.84;
    mallNPCs.forEach(npc => {
      if (npc.floor !== floorNum) return;
      npc.x += npc.spd * npc.dir;
      if (npc.x < 75) { npc.x = 75; npc.dir = 1; }
      if (npc.x > w - 75) { npc.x = w - 75; npc.dir = -1; }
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

    // Стеклянный купол и светильники атриума
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, 0, w * 0.36, 52, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Глянцевая плитка пола
    const floorGrad = ctx.createLinearGradient(0, gY - 80, 0, h);
    floorGrad.addColorStop(0, '#cbd5e1');
    floorGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, gY - 80, w, h - (gY - 80));

    // Колонны с подсветкой
    [w * 0.33, w * 0.67].forEach(cx => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx - 13, 52, 26, gY - 132);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 2, 60, 4, gY - 148);
    });

    // Блок лифта и эскалаторов справа
    const escX = w - 150, escY = gY - 215;
    ctx.fillStyle = '#0f172a';
    rRect(escX, escY, 125, 135, 8);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(escX, escY, 125, 135);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🛗 ЛИФТ / ЭСКАЛАТОР', escX + 62, escY + 18);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('ЭТАЖ ' + floorNum + ' / 3', escX + 62, escY + 34);

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(escX + 18, escY + 122);
    ctx.lineTo(escX + 105, escY + 48);
    ctx.stroke();
  }

  // 1-Й ЭТАЖ (Атриум + вход в гипермаркет РЕМИ)
  Game.customScenes['sedanka_f1'] = function(ctx, w, h) {
    drawMallBase(ctx, w, h, 1);
    const gY = h * 0.84;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(20, gY - 175, 76, 95);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(26, gY - 168, 64, 88);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(30, gY - 194, 56, 16);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ВЫХОД', 58, gY - 182);

    const remiX = w * 0.18, remiW = 245, remiY = gY - 208;
    ctx.fillStyle = '#fff';
    rRect(remiX, remiY, remiW, 128, 8);
    ctx.fill();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    rRect(remiX + 12, remiY + 8, remiW - 24, 30, 6);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.font = '900 17px sans-serif';
    ctx.fillText('РЕМИ • ГИПЕРМАРКЕТ', remiX + remiW / 2, remiY + 29);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(remiX + 82, remiY + 48, 80, 80);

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
  // ИНТЕРЬЕР «РЕМИ» (Полки, стеклянные морозилки, кассы)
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
    ctx.fillText('ГИПЕРМАРКЕТ «РЕМИ» • ПРОДУКТЫ • НАПИТКИ • ВЫПЕЧКА', w * 0.5, 30);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(18, gY - 170, 68, 90);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(22, gY - 190, 60, 16);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('В АТРИУМ', 52, gY - 178);

    // Торговые стеллажи с товарами
    for (let s = 0; s < 2; s++) {
      const sx = 115 + s * 175, sy = gY - 198;
      ctx.fillStyle = '#334155';
      ctx.fillRect(sx, sy, 150, 118);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(sx + 6, sy + 4, 138, 15);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText(s === 0 ? 'БАКАЛЕЯ И СЛАДОСТИ' : 'НАПИТКИ И ВЫПЕЧКА', sx + 75, sy + 14);
      const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];
      for (let row = 0; row < 4; row++) {
        const ry = sy + 24 + row * 23;
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(sx + 4, ry + 16, 142, 2);
        for (let item = 0; item < 7; item++) {
          ctx.fillStyle = colors[(row + item + s) % colors.length];
          ctx.fillRect(sx + 10 + item * 18, ry + 3, 13, 13);
        }
      }
    }

    // Стеклянные холодильники и морозилки
    const frX = 480, frY = gY - 198;
    ctx.fillStyle = '#cbd5e1';
    rRect(frX, frY, 175, 118, 6);
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(frX + 10, frY + 6, 155, 16);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText('❄️ МОЛОЧКА И ЗАМОРОЗКА', frX + 87, frY + 17);
    for (let d = 0; d < 3; d++) {
      const dx = frX + 10 + d * 53;
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(dx, frY + 26, 48, 84);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(dx, frY + 26, 48, 84);
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(dx + 6, frY + 42, 36, 12);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(dx + 6, frY + 68, 36, 12);
    }

    // Кассовая зона
    for (let c = 0; c < 2; c++) {
      const kx = w - 210 + c * 95, ky = gY - 125;
      ctx.fillStyle = '#dc2626';
      rRect(kx, ky, 76, 45, 5);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(kx + 8, ky + 6, 60, 12);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(kx + 24, ky - 24, 28, 16);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText('КАССА ' + (c + 1), kx + 38, ky - 13);
    }
  };

  // 2-Й ЭТАЖ (Спортмастер + 1000 Мелочей)
  Game.customScenes['sedanka_f2'] = function(ctx, w, h) {
    drawMallBase(ctx, w, h, 2);
    const gY = h * 0.84;

    const smX = 45, smW = 245, smY = gY - 208;
    ctx.fillStyle = '#ffffff';
    rRect(smX, smY, smW, 128, 8);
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
    ctx.fillRect(smX + 75, smY + 46, 95, 82);

    const mX = w * 0.43, mW = 235, mY = gY - 208;
    ctx.fillStyle = '#fefce8';
    rRect(mX, mY, mW, 128, 8);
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
    ctx.fillRect(mX + 72, mY + 46, 90, 82);

    drawMallTraffic(ctx, w, h, 2);
  };

  // 3-Й ЭТАЖ (Панорамный балкон атриума)
  Game.customScenes['sedanka_f3'] = function(ctx, w, h) {
    drawMallBase(ctx, w, h, 3);
    const gY = h * 0.84;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.fillRect(40, gY - 115, w - 210, 35);
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, gY - 115, w - 210, 35);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ПАНОРАМНАЯ ГАЛЕРЕЯ 3-ГО ЭТАЖА • СМОТРОВАЯ ПЛОЩАДКА АТРИУМА', w * 0.42, gY - 135);
    drawMallTraffic(ctx, w, h, 3);
  };
  // ИНТЕРЬЕР «СПОРТМАСТЕР»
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
    ctx.fillText('СПОРТМАСТЕР • ОДЕЖДА • ОБУВЬ • КОСТЮМЫ • АКСЕССУАРЫ', w * 0.5, 29);

    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(18, gY - 170, 66, 90);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(22, gY - 190, 58, 16);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('В АТРИУМ', 51, gY - 178);

    // Стойки с одеждой (пуховики, пиджаки, костюмы, футболки)
    const rackX = 115, rackY = gY - 190;
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 3;
    ctx.strokeRect(rackX, rackY, 200, 110);
    ctx.beginPath();
    ctx.moveTo(rackX, rackY + 52);
    ctx.lineTo(rackX + 200, rackY + 52);
    ctx.stroke();
    const clothCols = ['#dc2626', '#2563eb', '#0f172a', '#16a34a', '#f59e0b', '#6366f1'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = clothCols[i];
      rRect(rackX + 10 + i * 31, rackY + 8, 22, 36, 4);
      ctx.fill();
      ctx.fillStyle = clothCols[(i + 2) % clothCols.length];
      rRect(rackX + 10 + i * 31, rackY + 58, 22, 32, 3);
      ctx.fill();
    }

    // Полки с обувью, сумками и очками
    const shX = 340, shY = gY - 198;
    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(shX, shY, 195, 118);
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2;
    ctx.strokeRect(shX, shY, 195, 118);
    for (let r = 0; r < 3; r++) {
      const py = shY + 35 + r * 36;
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(shX + 4, py, 187, 3);
      for (let b = 0; b < 4; b++) {
        ctx.fillStyle = r === 0 ? '#0f172a' : r === 1 ? '#dc2626' : '#f97316';
        rRect(shX + 14 + b * 43, py - 14, 28, 13, 3);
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

  // ИНТЕРЬЕР «1000 МЕЛОЧЕЙ»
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
    ctx.fillText('1000 МЕЛОЧЕЙ • ЭЛЕКТРОНИКА • КАНЦЕЛЯРИЯ • ХОЗТОВАРЫ', w * 0.5, 29);

    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(18, gY - 170, 66, 90);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(22, gY - 190, 58, 16);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('В АТРИУМ', 51, gY - 178);

    const labels = ['ЭЛЕКТРОНИКА И ГАДЖЕТЫ', 'КАНЦЕЛЯРИЯ И КНИГИ', 'ХОЗТОВАРЫ И ПРАЗДНИК'];
    for (let st = 0; st < 3; st++) {
      const sx = 110 + st * 175, sy = gY - 200;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(sx, sy, 155, 120);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(sx + 6, sy + 5, 143, 16);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 8px sans-serif';
      ctx.fillText(labels[st], sx + 77, sy + 16);

      const itemCols = ['#38bdf8', '#facc15', '#4ade80', '#f43f5e', '#c084fc'];
      for (let row = 0; row < 4; row++) {
        const ry = sy + 26 + row * 23;
        ctx.fillStyle = '#d97706';
        ctx.fillRect(sx + 4, ry + 16, 147, 2);
        for (let it = 0; it < 7; it++) {
          ctx.fillStyle = itemCols[(row * 2 + it + st) % itemCols.length];
          ctx.fillRect(sx + 10 + it * 19, ry + 3, 12, 12);
        }
      }
    }

    const kx = w - 155, ky = gY - 130;
    ctx.fillStyle = '#ea580c';
    rRect(kx, ky, 125, 50, 6);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(kx + 18, ky - 24, 90, 18);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('КАССА 1000 МЕЛ.', kx + 63, ky - 11);
  };

  // Все контекстные кнопки ТЦ (Вход, Выход, Этажи, Каталог у полок, Касса)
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

    // 1-й этаж
    syncBtn('sed_out', loc === 'sedanka_f1' && x < 105, '🚪', 'Выйти на улицу', 'red', () => {
      clearAll(); Game.setLocation('sedanka_city', 'ТРК «Седанка Сити»', false, w * 0.5);
    });
    syncBtn('sed_to_remi', loc === 'sedanka_f1' && Math.abs(x - (w * 0.18 + 122)) < 80, '🛒', 'Войти в Реми', 'green', () => {
      clearAll(); if (Game.clearMallCart) Game.clearMallCart('remi');
      Game.setLocation('sedanka_remi', 'Гипермаркет «Реми»', true, 85);
    });
    syncBtn('sed_up_f2', loc === 'sedanka_f1' && x > w - 165, '⬆️', 'Вверх (2 этаж)', 'blue', () => {
      clearAll(); Game.setLocation('sedanka_f2', 'ТРК Седанка Сити • 2 этаж', true, w - 130);
    });

    // Реми (выход в атриум очищает корзину!)
    syncBtn('remi_out', loc === 'sedanka_remi' && x < 95, '🚪', 'Выйти в атриум', 'red', () => {
      clearAll(); if (Game.clearMallCart) Game.clearMallCart('remi');
      Game.setLocation('sedanka_f1', 'ТРК Седанка Сити • 1 этаж', true, w * 0.18 + 122);
    });
    syncBtn('remi_cat', loc === 'sedanka_remi' && x >= 110 && x <= 665, '📋', 'Каталог (Полки)', 'blue', () => {
      if (Game.openMallCatalog) Game.openMallCatalog('remi');
    });
    syncBtn('remi_cash', loc === 'sedanka_remi' && x > w - 230, '💳', 'Касса Реми', 'green', () => {
      if (Game.openMallCheckout) Game.openMallCheckout('remi');
    });

    // 2-й этаж
    syncBtn('sed2_down', loc === 'sedanka_f2' && x > w - 165, '⬇️', 'Вниз (1 этаж)', 'blue', () => {
      clearAll(); Game.setLocation('sedanka_f1', 'ТРК Седанка Сити • 1 этаж', true, w - 130);
    });
    syncBtn('sed2_up', loc === 'sedanka_f2' && x > w - 165, '⬆️', 'Вверх (3 этаж)', 'blue', () => {
      clearAll(); Game.setLocation('sedanka_f3', 'ТРК Седанка Сити • 3 этаж', true, w - 130);
    });
    syncBtn('sed_to_sm', loc === 'sedanka_f2' && Math.abs(x - 167) < 85, '👟', 'Войти в Спортмастер', 'green', () => {
      clearAll(); if (Game.clearMallCart) Game.clearMallCart('sportmaster');
      Game.setLocation('sedanka_sportmaster', 'Спортмастер', true, 85);
    });
    syncBtn('sed_to_1000', loc === 'sedanka_f2' && Math.abs(x - (w * 0.43 + 117)) < 85, '🧰', 'Войти в 1000 Мелочей', 'green', () => {
      clearAll(); if (Game.clearMallCart) Game.clearMallCart('m1000');
      Game.setLocation('sedanka_1000', '1000 Мелочей', true, 85);
    });

    // 3-й этаж
    syncBtn('sed3_down', loc === 'sedanka_f3' && x > w - 165, '⬇️', 'Вниз (2 этаж)', 'blue', () => {
      clearAll(); Game.setLocation('sedanka_f2', 'ТРК Седанка Сити • 2 этаж', true, w - 130);
    });

    // Спортмастер (выход в атриум очищает корзину!)
    syncBtn('sm_out', loc === 'sedanka_sportmaster' && x < 95, '🚪', 'Выйти в атриум', 'red', () => {
      clearAll(); if (Game.clearMallCart) Game.clearMallCart('sportmaster');
      Game.setLocation('sedanka_f2', 'ТРК Седанка Сити • 2 этаж', true, 167);
    });
    syncBtn('sm_cat', loc === 'sedanka_sportmaster' && x >= 110 && x <= 545, '🧥', 'Каталог (Вешалки)', 'blue', () => {
      if (Game.openMallCatalog) Game.openMallCatalog('sportmaster');
    });
    syncBtn('sm_cash', loc === 'sedanka_sportmaster' && x > w - 185, '💳', 'Касса Спортмастер', 'green', () => {
      if (Game.openMallCheckout) Game.openMallCheckout('sportmaster');
    });

    // 1000 Мелочей (выход в атриум очищает корзину!)
    syncBtn('m1000_out', loc === 'sedanka_1000' && x < 95, '🚪', 'Выйти в атриум', 'red', () => {
      clearAll(); if (Game.clearMallCart) Game.clearMallCart('m1000');
      Game.setLocation('sedanka_f2', 'ТРК Седанка Сити • 2 этаж', true, w * 0.43 + 117);
    });
    syncBtn('m1000_cat', loc === 'sedanka_1000' && x >= 105 && x <= 620, '📦', 'Каталог (Полки)', 'blue', () => {
      if (Game.openMallCatalog) Game.openMallCatalog('m1000');
    });
    syncBtn('m1000_cash', loc === 'sedanka_1000' && x > w - 175, '💳', 'Касса 1000 Мел.', 'green', () => {
      if (Game.openMallCheckout) Game.openMallCheckout('m1000');
    });
  });
})();
