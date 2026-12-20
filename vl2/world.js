const World = {
  width: 2600,
  height: 1850,
  particles: [],
  traffic: [],
  colliders: [
    { x: 460, y: 240, w: 1520, h: 360 },  // Здание ЖД Вокзала
    { x: 2040, y: 420, w: 340, h: 180 },  // Магазин 24/7
    { x: 1660, y: 635, w: 220, h: 65 }    // Остановка автобусов
  ],
  interactables: [
    { id: 'station_enter', x: 1220, y: 635, r: 75, text: 'Войти в зал ожидания ЖД Вокзала (Согреться)' },
    { id: 'shop_food', x: 2190, y: 635, r: 75, text: 'Купить горячий обед и кофе в 24/7 (350 ₽)' }
  ],

  init() {
    this.particles = Array.from({ length: 180 }, () => ({
      x: Math.random() * this.width, y: Math.random() * this.height,
      speed: 1.5 + Math.random() * 2.2, r: 1.5 + Math.random() * 2
    }));
    this.traffic = [
      { x: 200, y: 1185, dir: 1, speed: 3.1, type: 'bus', color: '#2563eb', route: '№107 Владивосток — Артём' },
      { x: 1450, y: 1190, dir: 1, speed: 4.4, type: 'car', color: '#dc2626', route: '' },
      { x: 2200, y: 1110, dir: -1, speed: 4.1, type: 'taxi', color: '#eab308', route: 'ТАКСИ' },
      { x: 950, y: 1110, dir: -1, speed: 3.8, type: 'car', color: '#1e293b', route: '' }
    ];
  },

  checkCollision(nx, ny, radius = 16) {
    if (nx < 80 || nx > this.width - 80 || ny < 610 || ny > 1060) return true;
    return this.colliders.some(c => nx + radius > c.x && nx - radius < c.x + c.w && ny + radius > c.y && ny - radius < c.y + c.h);
  },
  drawSkyAndGround(ctx, season, hour) {
    const isWinter = season === 'Зима';
    // Небо с градиентом и мягким солнцем (как на 1 скрине)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 320);
    if (hour >= 21 || hour <= 5) { skyGrad.addColorStop(0, '#090d16'); skyGrad.addColorStop(1, '#1e293b'); }
    else { skyGrad.addColorStop(0, '#1e6091'); skyGrad.addColorStop(1, '#90e0ef'); }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, 320);

    // Брусчатка Привокзальной площади с фактурными швами
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 600, this.width, 480);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.lineWidth = 1;
    for (let y = 600; y <= 1080; y += 22) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.width, y); ctx.stroke();
      const shift = (y / 22) % 2 === 0 ? 0 : 20;
      for (let x = shift; x <= this.width; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 22); ctx.stroke();
      }
    }

    // Сугробы вдоль бордюра вокзала (зимой)
    if (isWinter) {
      ctx.fillStyle = '#f8fafc';
      for (let sx = 460; sx < 2380; sx += 110) {
        ctx.beginPath(); ctx.ellipse(sx + 55, 604, 62, 12, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Дорога с желтой пунктирной разметкой и бордюром
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, 1080, this.width, 12);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 1092, this.width, 175);
    ctx.strokeStyle = '#facc15'; ctx.setLineDash([34, 24]); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 1178); ctx.lineTo(this.width, 1178); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 1267, this.width, 600);
  },
  drawStationAndTraffic(ctx, hour) {
    const x = 460, y = 240, w = 1520, h = 360;
    // Зеленая фальцевая крыша, башенки и шпили
    ctx.fillStyle = '#047857';
    ctx.fillRect(x, y + 40, w, 46);
    [x + 170, x + w - 170].forEach(tx => {
      ctx.fillStyle = '#fef3c7'; ctx.fillRect(tx - 55, y + 10, 110, 350);
      ctx.fillStyle = '#065f46';
      ctx.beginPath(); ctx.moveTo(tx - 65, y + 10); ctx.lineTo(tx, y - 45); ctx.lineTo(tx + 65, y + 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.fillRect(tx - 2, y - 65, 4, 22);
    });

    // Основной бежево-кремовый фасад с карнизами
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(x, y + 86, w, h - 86);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y + 145, w, 14); ctx.fillRect(x, y + 255, w, 14);

    // Арочные окна с белыми переплетами
    for (let wx = x + 35; wx < x + w - 55; wx += 74) {
      if (wx > 1060 && wx < 1340) continue;
      ctx.fillStyle = (hour >= 18 || hour <= 7) ? '#fde047' : '#1e3a8a';
      ctx.beginPath(); ctx.arc(wx + 20, y + 175, 20, Math.PI, 0);
      ctx.lineTo(wx + 40, y + 255); ctx.lineTo(wx, y + 255); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wx + 20, y + 155); ctx.lineTo(wx + 20, y + 255); ctx.stroke();
    }

    // Центральный портал, фронтон с часами и красной вывеской ВЛАДИВОСТОК
    ctx.fillStyle = '#065f46';
    ctx.beginPath(); ctx.moveTo(1070, y + 70); ctx.lineTo(1220, y - 15); ctx.lineTo(1370, y + 70); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(1220, y + 36, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1220, y + 36); ctx.lineTo(1220, y + 22); ctx.moveTo(1220, y + 36); ctx.lineTo(1231, y + 36); ctx.stroke();

    ctx.fillStyle = '#fef3c7'; ctx.fillRect(1085, y + 70, 270, 290);
    ctx.fillStyle = '#dc2626'; ctx.font = '900 24px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('ВЛАДИВОСТОК', 1220, y + 98);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(1140, y + 215, 160, 24);
    ctx.fillStyle = '#facc15'; ctx.font = 'bold 12px Segoe UI';
    ctx.fillText('ВОКЗАЛ • ВХОД', 1220, y + 231);
    ctx.fillStyle = '#78350f'; ctx.fillRect(1155, y + 245, 130, 115);
    ctx.fillStyle = '#fffbeb'; ctx.fillRect(1165, y + 255, 50, 98); ctx.fillRect(1225, y + 255, 50, 98);

    // Магазин 24/7 справа
    ctx.fillStyle = '#1e293b'; ctx.fillRect(2040, 420, 340, 180);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(2052, 434, 316, 36);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px Segoe UI';
    ctx.fillText('МАГАЗИН 24/7', 2210, 458);
    ctx.fillStyle = '#0284c7'; ctx.fillRect(2165, 485, 95, 115);

    // Скамейки, урны и фонари на площади
    [790, 1480].forEach(bx => {
      ctx.fillStyle = '#78350f'; ctx.fillRect(bx, 575, 76, 16);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(bx + 8, 591, 8, 12); ctx.fillRect(bx + 60, 591, 8, 12);
    });

    // Живой трафик (автобусы и машины с деталями)
    for (const v of this.traffic) {
      v.x += v.dir * v.speed;
      if (v.dir === 1 && v.x > this.width + 260) v.x = -260;
      if (v.dir === -1 && v.x < -260) v.x = this.width + 260;
      this.drawDetailedVehicle(ctx, v);
    }
  },

  drawDetailedVehicle(ctx, v) {
    ctx.save();
    ctx.translate(v.x, v.y);
    if (v.type === 'bus') {
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.roundRect(0, 0, 210, 62, 10); ctx.fill();
      ctx.fillStyle = v.color; ctx.fillRect(0, 36, 210, 22);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(24, 6, 162, 15);
      ctx.fillStyle = '#fde047'; ctx.font = 'bold 9px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(v.route, 105, 17);
      for (let wx = 18; wx < 185; wx += 32) { ctx.fillStyle = '#38bdf8'; ctx.fillRect(wx, 24, 24, 16); }
      ctx.fillStyle = '#090d16';
      ctx.beginPath(); ctx.arc(42, 62, 12, 0, Math.PI * 2); ctx.arc(168, 62, 12, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = v.color; ctx.beginPath(); ctx.roundRect(0, 12, 118, 28, 7); ctx.fill();
      ctx.beginPath(); ctx.roundRect(22, 0, 70, 18, 8); ctx.fill();
      ctx.fillStyle = '#bae6fd'; ctx.fillRect(28, 3, 26, 11); ctx.fillRect(58, 3, 28, 11);
      ctx.fillStyle = '#090d16';
      ctx.beginPath(); ctx.arc(26, 40, 10, 0, Math.PI * 2); ctx.arc(92, 40, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
};
