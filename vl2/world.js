const World = {
  width: 2600,
  height: 1900,
  particles: [],
  colliders: [
    { x: 540, y: 310, w: 1520, h: 320 }, // Здание ЖД Вокзала
    { x: 1225, y: 1030, w: 150, h: 110 }, // Постамент памятника Ленину
    { x: 1860, y: 820, w: 230, h: 115 }, // Павильон кофе/пян-се/шаурма
    { x: 520, y: 920, w: 280, h: 75 }    // Остановка автобусов и такси
  ],
  interactables: [
    { id: 'station_enter', x: 1300, y: 665, r: 72, text: 'Войти в зал ожидания ЖД Вокзала (Тепло)' },
    { id: 'kiosk_food', x: 1975, y: 965, r: 70, text: 'Купить кофе и пян-се (350 ₽)' },
    { id: 'atm_use', x: 1085, y: 665, r: 58, text: 'Банкомат Сбер/ВТБ у входа' }
  ],

  initParticles() {
    this.particles = Array.from({ length: 190 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      speed: 1.4 + Math.random() * 2.4,
      r: 1.4 + Math.random() * 2.1
    }));
  },

  checkCollision(nx, ny, radius = 16) {
    if (nx < 80 || nx > this.width - 80 || ny < 640 || ny > this.height - 90) return true;
    return this.colliders.some(c => nx + radius > c.x && nx - radius < c.x + c.w && ny + radius > c.y && ny - radius < c.y + c.h);
  },
  drawBackdropAndRails(ctx, season, hour) {
    const isWinter = season === 'Зима';
    // Фон за вокзалом: сопки/небо и ЖД-пути
    ctx.fillStyle = isWinter ? '#94a3b8' : '#334155';
    ctx.fillRect(0, 0, this.width, 330);

    // 3 линии железнодорожных путей и шпалы
    for (let row = 0; row < 3; row++) {
      const ry = 175 + row * 42;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, ry, this.width, 18);
      ctx.fillStyle = '#64748b';
      for (let x = 0; x < this.width; x += 28) ctx.fillRect(x, ry + 2, 12, 14);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, ry + 3, this.width, 3);
      ctx.fillRect(0, ry + 13, this.width, 3);
    }

    // Стоящий пригородный поезд / электричка на фоне
    const tx = 170, ty = 152;
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(tx, ty, 680, 62);
    ctx.fillStyle = '#dc2626'; ctx.fillRect(tx, ty + 42, 680, 12);
    for (let w = tx + 24; w < tx + 650; w += 56) {
      ctx.fillStyle = (hour >= 18 || hour <= 7) ? '#fde047' : '#0ea5e9';
      ctx.fillRect(w, ty + 14, 34, 22);
    }
    // Опоры контактной сети
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
    for (let px = 140; px < this.width; px += 340) {
      ctx.beginPath(); ctx.moveTo(px, 120); ctx.lineTo(px, 310); ctx.stroke();
    }
  },
  drawGroundAndCars(ctx, season) {
    const isWinter = season === 'Зима';
    ctx.fillStyle = isWinter ? '#cbd5e1' : '#475569';
    ctx.fillRect(0, 330, this.width, this.height - 330);

    // Брусчатка Привокзальной площади
    const sqX = 430, sqY = 630, sqW = 1740, sqH = 760;
    ctx.fillStyle = isWinter ? '#94a3b8' : '#64748b';
    ctx.fillRect(sqX, sqY, sqW, sqH);
    ctx.strokeStyle = isWinter ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.18)';
    ctx.lineWidth = 1;
    for (let x = sqX; x <= sqX + sqW; x += 38) { ctx.beginPath(); ctx.moveTo(x, sqY); ctx.lineTo(x, sqY + sqH); ctx.stroke(); }
    for (let y = sqY; y <= sqY + sqH; y += 26) { ctx.beginPath(); ctx.moveTo(sqX, y); ctx.lineTo(sqX + sqW, y); ctx.stroke(); }

    // Проезжая часть + автобус + такси + припаркованные машины
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 1390, this.width, 320);
    ctx.strokeStyle = '#f8fafc'; ctx.setLineDash([30, 24]); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 1550); ctx.lineTo(this.width, 1550); ctx.stroke();
    ctx.setLineDash([]);

    this.drawCar(ctx, 640, 1435, 190, 56, '#f59e0b', 'АВТОБУС');
    this.drawCar(ctx, 980, 1315, 92, 42, '#eab308', 'ТАКСИ');
    this.drawCar(ctx, 1520, 1315, 92, 42, '#e2e8f0', '');
    this.drawCar(ctx, 1650, 1315, 92, 42, '#334155', '');

    // Остановка и киоск
    ctx.fillStyle = '#0f172a'; ctx.fillRect(520, 920, 280, 75);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(520, 912, 280, 12);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(1860, 820, 230, 115);
    ctx.fillStyle = '#ea580c'; ctx.fillRect(1855, 808, 240, 28);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('КОФЕ • ПЯН-СЕ • ШАУРМА', 1975, 827);
  },
  drawCar(ctx, x, y, w, h, color, label) {
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 4, y + 6, w, h);
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 12, y + 8, w - 24, h - 16);
    if (label) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(label, x + w / 2, y + h / 2 + 4);
    }
  },

  drawStationFacade(ctx, hour) {
    const x = 540, y = 310, w = 1520, h = 320;
    // Зелено-белый теремной фасад + кирпичная кладка
    ctx.fillStyle = '#ecfdf5'; ctx.fillRect(x, y + 80, w, h - 80);
    ctx.fillStyle = '#047857'; ctx.fillRect(x, y + 80, w, 26); ctx.fillRect(x, y + 235, w, 22);
    // Кокошники и башенки
    for (let bx = x + 30; bx < x + w - 40; bx += 110) {
      ctx.fillStyle = '#065f46'; ctx.beginPath(); ctx.arc(bx + 35, y + 80, 32, Math.PI, 0); ctx.fill();
      if (bx > 1130 && bx < 1430) continue;
      ctx.fillStyle = (hour >= 18 || hour <= 7) ? '#fef08a' : '#38bdf8';
      ctx.beginPath(); ctx.arc(bx + 35, y + 165, 22, Math.PI, 0); ctx.lineTo(bx + 57, y + 225); ctx.lineTo(bx + 13, y + 225); ctx.closePath(); ctx.fill();
    }
    // Центральная башня с часами и гербом
    ctx.fillStyle = '#065f46'; ctx.fillRect(1200, y - 40, 200, 360);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(1300, y + 40, 36, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3; ctx.stroke();
    // Электронное табло поездов, камеры и банкоматы
    ctx.fillStyle = '#090d16'; ctx.fillRect(1140, y + 102, 320, 34);
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 13px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('ВОКЗАЛ ВЛАДИВОСТОК • ТАБЛО ПОЕЗДОВ', 1300, y + 124);
    ctx.fillStyle = '#451a03'; ctx.fillRect(1245, y + 220, 110, 100);
    // Банкоматы и камеры у входа
    ctx.fillStyle = '#16a34a'; ctx.fillRect(1065, y + 255, 42, 65);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(1165, y + 145, 16, 10); ctx.fillRect(1420, y + 145, 16, 10);
    // Памятник В.И. Ленину
    ctx.fillStyle = '#7f1d1d'; ctx.fillRect(1235, 1035, 130, 95);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(1282, 955, 36, 80); ctx.beginPath(); ctx.arc(1300, 942, 13, 0, Math.PI * 2); ctx.fill();
  }
};
