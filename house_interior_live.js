// house_interior_live.js — Высокодетализированный интерьер коттеджа и «Живые окна»
(function() {
  if (window._houseInteriorLiveLoaded) return;
  window._houseInteriorLiveLoaded = true;

  function shadeHex(hex, amt) {
    let c = String(hex || '#cbd5e1').replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const num = parseInt(c, 16) || 0xcbd5e1;
    const r = Math.min(255, Math.max(0, (num >> 16) + amt));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amt));
    const b = Math.min(255, Math.max(0, (num & 0xff) + amt));
    return `rgb(${r},${g},${b})`;
  }

  function drawDetailedWallTexture(ctx, w, wallH, wallType, baseCol) {
    ctx.fillStyle = baseCol;
    ctx.fillRect(0, 0, w, wallH);

    if (wallType === 'striped') {
      // Современные полосатые обои с рельефными полосами и шёлковым отливом
      for (let x = 0; x < w; x += 28) {
        ctx.fillStyle = shadeHex(baseCol, -14);
        ctx.fillRect(x, 0, 12, wallH);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(x + 12, 0, 3, wallH);
      }
    } else if (wallType === 'plaster') {
      // Декоративная штукатурная фактура с зернистым рельефом
      for (let y = 6; y < wallH; y += 14) {
        for (let x = (y % 28 === 0 ? 4 : 11); x < w; x += 18) {
          ctx.fillStyle = shadeHex(baseCol, -18);
          ctx.fillRect(x, y, 7, 2);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(x + 1, y + 2, 6, 1.5);
        }
      }
    } else if (wallType === 'concrete') {
      // Архитектурный бетон с плиточными швами и отверстиями опалубки
      ctx.strokeStyle = shadeHex(baseCol, -32);
      ctx.lineWidth = 1.5;
      for (let x = 0; x < w; x += 110) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, wallH); ctx.stroke();
        for (let y = 75; y < wallH; y += 75) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
          ctx.fillStyle = shadeHex(baseCol, -42);
          ctx.beginPath(); ctx.arc(x + 12, y - 12, 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (wallType === 'tile') {
      // Глянцевая плитка / керамогранит с фасками и световыми бликами
      ctx.strokeStyle = shadeHex(baseCol, -28);
      ctx.lineWidth = 1.5;
      for (let x = 0; x < w; x += 48) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, wallH); ctx.stroke();
      }
      for (let y = 0; y < wallH; y += 36) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(w * 0.15, 20, 40, wallH - 40);
    }

    // Потолочный карниз и напольный плинтус
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, 10);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, wallH - 12, w, 12);
  }
  function drawDetailedFloorAndStructure(ctx, w, h, wallH, room) {
    const floorH = h - wallH;
    const isWet = room.name === 'Ванная' || room.name === 'Кухня';

    if (isWet) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, wallH, w, floorH);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 55) {
        ctx.beginPath(); ctx.moveTo(x, wallH); ctx.lineTo(x - 20, h); ctx.stroke();
      }
      for (let y = wallH + 22; y < h; y += 24) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    } else {
      // Паркетная доска с перспективными стыками и текстурой дуба
      const woodGrad = ctx.createLinearGradient(0, wallH, 0, h);
      woodGrad.addColorStop(0, '#92400e');
      woodGrad.addColorStop(1, '#78350f');
      ctx.fillStyle = woodGrad;
      ctx.fillRect(0, wallH, w, floorH);
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.2;
      for (let y = wallH + 16; y < h; y += 18) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        const shift = (y % 36 === 0) ? 45 : 0;
        for (let x = shift; x < w; x += 90) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 18); ctx.stroke();
        }
      }
    }

    // Детализированная межкомнатная дверь слева с наличниками и латунной ручкой
    const dx = 36, dy = wallH - 148, dw = 68, dh = 148;
    ctx.fillStyle = '#451a03';
    ctx.fillRect(dx - 5, dy - 5, dw + 10, dh + 5);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.strokeRect(dx + 8, dy + 10, dw - 16, 52);
    ctx.strokeRect(dx + 8, dy + 72, dw - 16, 62);
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(dx + dw - 11, dy + 78, 3.5, 0, Math.PI * 2); ctx.fill();

    // Если в комнате есть лестница на другой этаж — рисуем маршевую лестницу с перилами
    if (room.hasStairs) {
      const sx = w - 135, sy = wallH;
      ctx.fillStyle = '#78350f';
      for (let s = 0; s < 8; s++) {
        ctx.fillRect(sx + s * 14, sy - (s + 1) * 18, 120 - s * 14, 18);
        ctx.strokeStyle = '#451a03';
        ctx.strokeRect(sx + s * 14, sy - (s + 1) * 18, 120 - s * 14, 18);
      }
      // Перила и балясины
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx + 4, sy - 42);
      ctx.lineTo(sx + 108, sy - 180);
      ctx.stroke();
    }
  }
  function drawLiveWindow(ctx, winX, winY, winW, winH, winType, floorNum, nowMs) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(winX, winY, winW, winH, 4);
    ctx.clip();

    const hr = Game.hour || 12;
    const isNight = hr >= 21 || hr < 6;
    const isSunset = (hr >= 18 && hr < 21) || (hr >= 6 && hr < 8);
    const wText = String(Game.weatherText || Game.weather || '').toLowerCase();
    const isRain = wText.includes('дожд') || wText.includes('ливн') || Game.isRaining;
    const isSnow = wText.includes('снег') || wText.includes('метел') || (Game.outTemp !== undefined && Game.outTemp < 0);

    // 1. Живое небо за окном
    const sky = ctx.createLinearGradient(0, winY, 0, winY + winH * 0.72);
    if (isNight) { sky.addColorStop(0, '#020617'); sky.addColorStop(1, '#1e293b'); }
    else if (isSunset) { sky.addColorStop(0, '#1d4ed8'); sky.addColorStop(1, '#fb923c'); }
    else { sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#bae6fd'); }
    ctx.fillStyle = sky;
    ctx.fillRect(winX, winY, winW, winH);

    // 2. Солнце, луна и мерцающие звёзды
    if (isNight) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(winX + winW * 0.76, winY + winH * 0.24, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (let st = 0; st < 7; st++) {
        ctx.fillRect(winX + 12 + st * 22, winY + 10 + (st % 3) * 11, 2, 2);
      }
    } else {
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(winX + winW * 0.78, winY + winH * 0.24, 11, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Плывущие облака
    const drift = ((nowMs / 80) % (winW + 80)) - 40;
    ctx.fillStyle = isNight ? 'rgba(148,163,184,0.25)' : 'rgba(255,255,255,0.82)';
    ctx.beginPath();
    ctx.arc(winX + drift, winY + winH * 0.28, 12, 0, Math.PI * 2);
    ctx.arc(winX + drift + 14, winY + winH * 0.26, 15, 0, Math.PI * 2);
    ctx.arc(winX + drift + 28, winY + winH * 0.29, 11, 0, Math.PI * 2);
    ctx.fill();

    // 4. Вид на участок (если окно не потолочное)
    if (winType !== 'ceiling') {
      const groundY = winY + winH * 0.68;
      // Газон и сосны участка
      ctx.fillStyle = isSnow ? '#f1f5f9' : (isNight ? '#14532d' : '#22c55e');
      ctx.fillRect(winX, groundY, winW, winH - (groundY - winY));

      // Дерево на участке
      const tx = winX + winW * 0.25;
      ctx.fillStyle = '#451a03';
      ctx.fillRect(tx - 3, groundY - 24, 6, 26);
      ctx.fillStyle = isSnow ? '#cbd5e1' : '#15803d';
      ctx.beginPath(); ctx.arc(tx, groundY - 30, 16, 0, Math.PI * 2); ctx.fill();

      // Забор участка на 1 этаже
      if (floorNum === 1) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(winX, groundY + 4, winW, 4);
        for (let px = winX + 4; px < winX + winW; px += 12) {
          ctx.fillRect(px, groundY - 4, 6, 16);
        }
      }
    }

    // 5. Живые осадки за стеклом (дождь или снег)
    if (isRain) {
      ctx.strokeStyle = 'rgba(186,230,253,0.75)';
      ctx.lineWidth = 1.2;
      for (let r = 0; r < 16; r++) {
        const rx = winX + ((r * 19 + nowMs * 0.15) % winW);
        const ry = winY + ((r * 23 + nowMs * 0.35) % winH);
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 10); ctx.stroke();
      }
    } else if (isSnow) {
      ctx.fillStyle = '#ffffff';
      for (let s = 0; s < 16; s++) {
        const sx = winX + ((s * 21 + Math.sin(nowMs / 400 + s) * 8) % winW);
        const sy = winY + ((s * 17 + nowMs * 0.08) % winH);
        ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.restore();

    // Объёмный оконный профиль ПВХ, створки, подоконник и блик стекла
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 5;
    ctx.strokeRect(winX, winY, winW, winH);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(winX - 2.5, winY - 2.5, winW + 5, winH + 5);
    if (winType === 'double') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(winX + winW / 2 - 2.5, winY, 5, winH);
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(winX - 6, winY + winH, winW + 12, 6);
  }
  function renderCustomHouseScene(ctx, w, h) {
    const re = typeof window.getEstateState === 'function' ? window.getEstateState() : Game.realEstate;
    if (!re || !re.activePlotId || !re.houses[re.activePlotId]) return;

    const house = re.houses[re.activePlotId];
    const proj = house.project || {};
    const fl = re.activeFloor || 1;
    const rooms = (proj.roomsByFloor && proj.roomsByFloor[fl]) || [{ name: 'Гостиная', winType: 'double', wallType: 'striped', wallColor: '#f8fafc' }];
    const rIdx = Math.min(re.activeRoomIdx || 0, rooms.length - 1);
    const room = rooms[rIdx];
    const wallH = Math.round(h * 0.72);

    // 1. Детализированная стена и пол
    drawDetailedWallTexture(ctx, w, wallH, room.wallType || 'striped', room.wallColor || '#f8fafc');
    drawDetailedFloorAndStructure(ctx, w, h, wallH, room);

    // 2. Живое окно нужного типа (двойное / одинарное / маленькое потолочное)
    const nowMs = Date.now();
    if (room.winType === 'double') {
      drawLiveWindow(ctx, Math.round(w * 0.5 - 95), Math.round(wallH * 0.22), 190, 118, 'double', fl, nowMs);
    } else if (room.winType === 'single') {
      drawLiveWindow(ctx, Math.round(w * 0.5 - 52), Math.round(wallH * 0.22), 104, 118, 'single', fl, nowMs);
    } else {
      drawLiveWindow(ctx, Math.round(w * 0.5 - 55), 24, 110, 42, 'ceiling', fl, nowMs);
    }

    // 3. Детали коммуникаций (радиатор отопления под окном и розетки, если проведены)
    if (room.winType !== 'ceiling') {
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath(); ctx.roundRect(Math.round(w * 0.5 - 45), wallH - 54, 90, 34, 4); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
      for (let rx = Math.round(w * 0.5 - 38); rx <= Math.round(w * 0.5 + 38); rx += 10) {
        ctx.beginPath(); ctx.moveTo(rx, wallH - 52); ctx.lineTo(rx, wallH - 22); ctx.stroke();
      }
    }
    if (proj.comms === 'electric' || proj.comms === 'both') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(128, wallH - 42, 16, 12);
      ctx.strokeStyle = '#64748b'; ctx.strokeRect(128, wallH - 42, 16, 12);
    }

    // 4. Плашка текущего этажа, комнаты и температуры кондиционера
    const roomTemp = house.roomTemp !== undefined ? house.roomTemp : 22;
    ctx.fillStyle = 'rgba(15,23,42,0.82)';
    ctx.beginPath(); ctx.roundRect(14, 14, 245, 38, 8); ctx.fill();
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`🏡 Этаж ${fl}/${proj.floors || 1} • ${room.name}`, 24, 30);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '11px sans-serif';
    ctx.fillText(`🌡️ Темп. в доме: +${roomTemp}°C`, 24, 45);
  }

  if (window.Game) {
    Game.customScenes = Game.customScenes || {};
    Game.customScenes['custom_house'] = function(ctx, w, h) {
      renderCustomHouseScene(ctx, w, h);
    };
  }
  window.openHouseRoomsNav = function() {
    const re = typeof window.getEstateState === 'function' ? window.getEstateState() : Game.realEstate;
    if (!re || !re.activePlotId) return;
    const house = re.houses[re.activePlotId];
    const proj = house.project || {};
    const fl = re.activeFloor || 1;
    const rooms = (proj.roomsByFloor && proj.roomsByFloor[fl]) || [];
    const curRoom = rooms[re.activeRoomIdx || 0] || {};

    const roomBtns = rooms.map((r, i) => `
      <button onclick="window._goHouseRoom(${i})" style="width:100%;padding:9px;border-radius:8px;border:none;margin-bottom:6px;font-weight:bold;cursor:pointer;
        background:${i === (re.activeRoomIdx || 0) ? '#0284c7' : '#1e293b'};color:#fff;">
        🚪 ${r.name} ${r.hasStairs && proj.floors > 1 ? '(🪜 Есть лестница)' : ''}
      </button>
    `).join('');

    let stairsHtml = '';
    if ((proj.floors || 1) > 1 && curRoom.hasStairs) {
      stairsHtml = `<div style="margin-top:8px;padding-top:8px;border-top:1px solid #334155;display:flex;gap:6px;">
        ${fl < proj.floors ? `<button onclick="window._useHouseStairs(1)" style="flex:1;padding:9px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;cursor:pointer;">⬆️ На ${fl + 1} этаж</button>` : ''}
        ${fl > 1 ? `<button onclick="window._useHouseStairs(-1)" style="flex:1;padding:9px;border-radius:8px;border:none;background:#d97706;color:#fff;font-weight:bold;cursor:pointer;">⬇️ На ${fl - 1} этаж</button>` : ''}
      </div>`;
    }

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #38bdf8;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;color:#38bdf8;">🧭 Переходы по дому (Этаж ${fl})</span>
          <button onclick="Game.closeModal()" style="padding:4px 8px;border-radius:6px;border:none;background:#334155;color:#fff;cursor:pointer;">✕</button>
        </div>
        ${roomBtns}
        ${stairsHtml}
      </div>
    `);
  };

  window._goHouseRoom = function(idx) {
    const re = getEstateState();
    re.activeRoomIdx = idx;
    Game.closeModal();
  };

  window._useHouseStairs = function(delta) {
    const re = getEstateState();
    const house = re.houses[re.activePlotId];
    const maxF = (house && house.project && house.project.floors) || 1;
    const nextF = Math.min(maxF, Math.max(1, (re.activeFloor || 1) + delta));
    re.activeFloor = nextF;
    re.activeRoomIdx = 0;
    Game.notify(`🪜 Вы перешли на ${nextF} этаж.`);
    Game.closeModal();
  };
  function setHouseNavBtn(id, icon, label, color, fn) {
    const panel = document.getElementById('panel') || document.getElementById('side-panel');
    if (!panel || document.getElementById(id)) return;
    const btn = document.createElement('div');
    btn.id = id;
    btn.className = 'neon-item';
    btn.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;margin:4px auto;user-select:none;';
    btn.innerHTML = `<div style="width:36px;height:36px;border-radius:50%;border:2px solid ${color};background:rgba(15,23,42,0.85);display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 0 8px ${color}66;">${icon}</div><div style="font-size:10px;color:#e2e8f0;margin-top:2px;font-weight:600;">${label}</div>`;
    btn.onclick = function(e) { e.stopPropagation(); fn(); };
    panel.appendChild(btn);
  }

  function delHouseNavBtn(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  setInterval(function() {
    if (!window.Game) return;
    if (Game.location === 'custom_house') {
      setHouseNavBtn('btn-house-rooms', '🚪', 'Комнаты', '#38bdf8', window.openHouseRoomsNav);
      setHouseNavBtn('btn-exit-custom-house', '🌲', 'На участок', '#22c55e', function() {
        Game.location = 'lazurnye_berega';
        Game.isIndoors = false;
        Game.inOwnHouse = false;
      });
    } else {
      delHouseNavBtn('btn-house-rooms');
      delHouseNavBtn('btn-exit-custom-house');
    }
  }, 400);
})();
