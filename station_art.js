let ships = [
  { x: 100, speed: 0.25, color: '#1e293b', cargoColor: '#dc2626', scale: 0.7 },
  { x: 520, speed: -0.18, color: '#334155', cargoColor: '#0284c7', scale: 0.55 }
];

let gulls = [
  { x: 180, y: 90, speed: 0.6, wing: 0 },
  { x: 230, y: 110, speed: 0.55, wing: 2 },
  { x: 640, y: 75, speed: 0.7, wing: 4 },
  { x: 710, y: 95, speed: 0.65, wing: 1 }
];

Game.customScenes['station_square'] = function(ctx, w, h) {
  let sky1 = '#0a0f1d', sky2 = '#1e293b';
  if (Game.hour >= 7 && Game.hour < 12) { sky1 = '#2563eb'; sky2 = '#93c5fd'; }
  else if (Game.hour >= 12 && Game.hour < 18) { sky1 = '#0284c7'; sky2 = '#e0f2fe'; }
  else if (Game.hour >= 18 && Game.hour < 23) { sky1 = '#1e1b4b'; sky2 = '#f97316'; }
  const grad = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  grad.addColorStop(0, sky1); grad.addColorStop(1, sky2);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

  // Чайки
  ctx.strokeStyle = (Game.hour >= 7 && Game.hour < 22) ? '#ffffff' : '#94a3b8';
  ctx.lineWidth = 1.8;
  gulls.forEach(g => {
    g.x += g.speed;
    g.wing += 0.12;
    if (g.x > w + 30) g.x = -30;
    const flap = Math.sin(g.wing) * 4;
    ctx.beginPath();
    ctx.moveTo(g.x - 7, g.y + flap);
    ctx.quadraticCurveTo(g.x - 3, g.y - 4, g.x, g.y);
    ctx.quadraticCurveTo(g.x + 3, g.y - 4, g.x + 7, g.y + flap);
    ctx.stroke();
  });

  // Море и грузовые корабли
  const seaY = h * 0.52, seaH = h * 0.16;
  const seaGrad = ctx.createLinearGradient(0, seaY, 0, seaY + seaH);
  seaGrad.addColorStop(0, '#0369a1');
  seaGrad.addColorStop(0.5, '#0284c7');
  seaGrad.addColorStop(1, '#075985');
  ctx.fillStyle = seaGrad; ctx.fillRect(0, seaY, w, seaH);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'; ctx.fillRect(0, seaY, w, 1.5);

  ships.forEach(s => {
    s.x += s.speed;
    if (s.speed > 0 && s.x > w + 150) s.x = -150;
    if (s.speed < 0 && s.x < -150) s.x = w + 150;
    ctx.save();
    ctx.translate(s.x, seaY + 18);
    ctx.scale(s.scale * (s.speed > 0 ? 1 : -1), s.scale);
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(65, 0); ctx.lineTo(50, 14); ctx.lineTo(-55, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#991b1b'; ctx.fillRect(-55, 11, 106, 3);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(-45, -16, 18, 16);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(-42, -13, 12, 4);
    ctx.fillStyle = s.cargoColor; ctx.fillRect(-20, -10, 22, 10);
    ctx.fillStyle = '#eab308'; ctx.fillRect(4, -10, 22, 10);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(-14, -18, 20, 8);
    ctx.restore();
  });

  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  for (let i = 0; i < 18; i++) {
    const rx = ((i * 83 + Game.minute * 15) % (w - 40)) + 10;
    const ry = seaY + 12 + (i % 5) * 16;
    ctx.fillRect(rx, ry, 18 + (i % 3) * 14, 1.5);
  }

  // Золотой мост
  const drawPylon = (px) => {
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px - 22, h * 0.54); ctx.lineTo(px - 5, h * 0.30);
    ctx.moveTo(px + 22, h * 0.54); ctx.lineTo(px + 5, h * 0.30);
    ctx.moveTo(px - 12, h * 0.43); ctx.lineTo(px + 12, h * 0.43);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
    for (let i = 1; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(px - 5, h * 0.30 + i * 8); ctx.lineTo(px - 22 - i * 16, h * 0.48);
      ctx.moveTo(px + 5, h * 0.30 + i * 8); ctx.lineTo(px + 22 + i * 16, h * 0.48);
      ctx.stroke();
    }
  };
  drawPylon(w * 0.50); drawPylon(w * 0.74);
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(w * 0.32, h * 0.48); ctx.lineTo(w * 0.92, h * 0.48); ctx.stroke();

  // ПЕШЕХОДНАЯ ПРИВОКЗАЛЬНАЯ ПЛОЩАДЬ (БРУСЧАТКА, КЛУМБЫ, СКАМЕЙКИ, ФОНАРИ)
  const sqY = h * 0.68, sqH = h - sqY;
  const sqGrad = ctx.createLinearGradient(0, sqY, 0, h);
  sqGrad.addColorStop(0, '#475569');
  sqGrad.addColorStop(1, '#334155');
  ctx.fillStyle = sqGrad; ctx.fillRect(0, sqY, w, sqH);

  // Гранитный парапет у набережной
  ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, sqY, w, 6);
  ctx.fillStyle = '#64748b'; ctx.fillRect(0, sqY + 6, w, 3);

  // Текстура тротуарной брусчатки по всей площади
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)'; ctx.lineWidth = 1;
  for (let py = sqY + 18; py < h; py += 14) {
    ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
    const shift = ((Math.floor(py / 14)) % 2) * 16;
    for (let px = shift; px < w; px += 32) {
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + 14); ctx.stroke();
    }
  }

  // Декоративная бордюрная полоса из красной плитки по центру площади
  ctx.fillStyle = 'rgba(185, 28, 28, 0.32)';
  ctx.fillRect(0, sqY + sqH * 0.45, w, 10);

  // Скамейка, урна и клумба по центру площади
  const midX = w * 0.48, objY = sqY + 26;
  // Клумба с зеленью
  ctx.fillStyle = '#64748b'; rRect(midX - 95, objY - 6, 46, 18, 4); ctx.fill();
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(midX - 82, objY - 8, 9, 0, Math.PI * 2);
  ctx.arc(midX - 70, objY - 10, 10, 0, Math.PI * 2);
  ctx.arc(midX - 58, objY - 8, 8, 0, Math.PI * 2);
  ctx.fill();

  // Деревянная скамейка
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(midX - 32, objY + 2, 4, 12);
  ctx.fillRect(midX + 28, objY + 2, 4, 12);
  ctx.fillStyle = '#b45309';
  rRect(midX - 36, objY - 8, 72, 6, 2); ctx.fill();
  rRect(midX - 36, objY, 72, 5, 2); ctx.fill();

  // Урна рядом со скамейкой
  ctx.fillStyle = '#1e293b'; rRect(midX + 46, objY - 4, 11, 16, 2); ctx.fill();
  ctx.fillStyle = '#94a3b8'; ctx.fillRect(midX + 45, objY - 5, 13, 2);

  // Фонарные столбы вдоль площади (светятся вечером и ночью)
  const isNight = Game.hour >= 18 || Game.hour < 7;
  [w * 0.36, w * 0.62].forEach(lx => {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(lx - 2, sqY - 52, 4, 58);
    ctx.fillRect(lx - 6, sqY + 2, 12, 5);
    ctx.fillStyle = isNight ? '#fef08a' : '#cbd5e1';
    ctx.beginPath(); ctx.arc(lx, sqY - 55, 6, 0, Math.PI * 2); ctx.fill();
    if (isNight) {
      const glow = ctx.createRadialGradient(lx, sqY - 55, 2, lx, sqY - 55, 48);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, sqY - 55, 48, 0, Math.PI * 2); ctx.fill();
    }
  });

  // ИСТОРИЧЕСКОЕ ЗДАНИЕ Ж/Д ВОКЗАЛА ВЛАДИВОСТОКА
  const vx = 24, vy = h * 0.32, vw = 310, vh = h * 0.36;
  ctx.fillStyle = '#fef3c7'; rRect(vx, vy + 24, vw, vh - 24, 4); ctx.fill();
  ctx.fillStyle = '#15803d'; ctx.fillRect(vx, vy + 24, vw, 14);
  ctx.fillRect(vx, vy + vh - 18, vw, 18);

  const drawRoof = (rx, ry, rw, rh) => {
    ctx.fillStyle = '#166534';
    ctx.beginPath(); ctx.moveTo(rx - 6, ry + rh); ctx.lineTo(rx + rw / 2, ry); ctx.lineTo(rx + rw + 6, ry + rh); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
  };
  drawRoof(vx - 4, vy - 18, 70, 42);
  drawRoof(vx + vw - 66, vy - 18, 70, 42);
  drawRoof(vx + 62, vy - 6, vw - 124, 30);

  ctx.fillStyle = '#fef9c3'; ctx.fillRect(vx + 115, vy + 4, 80, vh - 4);
  drawRoof(vx + 110, vy - 38, 90, 42);
  ctx.fillStyle = '#eab308'; ctx.fillRect(vx + 153, vy - 56, 4, 20);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(vx + 155, vy + 24, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(vx + 155, vy + 24); ctx.lineTo(vx + 155, vy + 14); ctx.moveTo(vx + 155, vy + 24); ctx.lineTo(vx + 163, vy + 24); ctx.stroke();

  for (let i = 0; i < 6; i++) {
    if (i === 2 || i === 3) continue;
    const winX = vx + 18 + i * 48;
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(winX + 12, vy + 66, 12, Math.PI, 0); ctx.lineTo(winX + 24, vy + 106); ctx.lineTo(winX, vy + 106); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(vx + 155, vy + 86, 24, Math.PI, 0); ctx.lineTo(vx + 179, vy + vh); ctx.lineTo(vx + 131, vy + vh); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#eab308'; ctx.lineWidth = 3; ctx.stroke();

  ctx.fillStyle = '#14532d'; rRect(vx + 72, vy + 46, 166, 20, 4); ctx.fill();
  ctx.fillStyle = '#fef08a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('ВОКЗАЛ ВЛАДИВОСТОК', vx + 155, vy + 60);

  // СОВРЕМЕННЫЙ СУПЕРМАРКЕТ «24/7»
  const sx = w - 270, sy = h * 0.37, sw = 235, sh = h * 0.31;
  ctx.fillStyle = '#1e293b'; rRect(sx, sy, sw, sh, 8); ctx.fill();
  ctx.fillStyle = '#0f172a'; rRect(sx - 6, sy - 6, sw + 12, 34, 8); ctx.fill();
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#ef4444'; rRect(sx + 14, sy, 145, 22, 5); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('СУПЕРМАРКЕТ', sx + 86, sy + 15);
  ctx.fillStyle = '#22c55e'; rRect(sx + 168, sy, 52, 22, 5); ctx.fill();
  ctx.fillStyle = '#052e16'; ctx.fillText('24 / 7', sx + 194, sy + 15);

  const drawWindow = (wx, ww) => {
    const winGrad = ctx.createLinearGradient(wx, sy + 40, wx, sy + sh - 12);
    winGrad.addColorStop(0, '#fef08a'); winGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = winGrad; rRect(wx, sy + 40, ww, sh - 52, 4); ctx.fill();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(wx + 6, sy + 58, ww - 12, 5);
    ctx.fillRect(wx + 6, sy + 78, ww - 12, 5);
    ctx.fillRect(wx + 6, sy + 98, ww - 12, 5);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(wx + 8, sy + 46); ctx.lineTo(wx + 22, sy + 64); ctx.stroke();
  };
  drawWindow(sx + 14, 62);
  drawWindow(sx + sw - 76, 62);

  ctx.fillStyle = '#38bdf8'; rRect(sx + 92, sy + 44, 52, sh - 44, 4); ctx.fill();
  ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx + 118, sy + 44); ctx.lineTo(sx + 118, sy + sh); ctx.stroke();
  ctx.fillStyle = '#dc2626'; rRect(sx + 84, sy + 36, 68, 9, 3); ctx.fill();
  ctx.fillStyle = '#94a3b8'; ctx.fillRect(sx + 86, sy + sh - 4, 64, 6);
};
