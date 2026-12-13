// Модуль живого трафика пешеходов на Привокзальной площади
let peds = [
  { x: 120, speed: 0.75, coat: '#3b82f6', pants: '#1e293b', hat: '#f8fafc', bag: true },
  { x: 480, speed: -0.65, coat: '#ec4899', pants: '#334155', hat: '#be185d', bag: false },
  { x: 760, speed: -0.85, coat: '#10b981', pants: '#0f172a', hat: null, bag: true },
  { x: 290, speed: 0.55, coat: '#f59e0b', pants: '#1e3a8a', hat: '#78350f', bag: false }
];

Game.onTickHooks.push(function() {
  if (Game.location !== 'station_square') return;
  const w = canvas.width, y = canvas.height * 0.80;

  peds.forEach(p => {
    p.x += p.speed;
    if (p.speed > 0 && p.x > w + 40) p.x = -40;
    if (p.speed < 0 && p.x < -40) p.x = w + 40;

    const step = Math.sin(Date.now() * 0.008 + p.x * 0.05) * 3;
    ctx.save();
    ctx.translate(p.x, y);

    // Ноги с анимацией шага
    ctx.fillStyle = p.pants;
    ctx.fillRect(-8, -28 + step, 6, 22);
    ctx.fillRect(2, -28 - step, 6, 22);

    // Куртка
    ctx.fillStyle = p.coat;
    rRect(-11, -54, 22, 28, 5);
    ctx.fill();

    // Чемодан или сумка в руке
    if (p.bag) {
      ctx.fillStyle = '#475569';
      rRect(p.speed > 0 ? 10 : -18, -26, 8, 14, 2);
      ctx.fill();
    }

    // Голова и шапка
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath(); ctx.arc(0, -63, 8.5, 0, Math.PI * 2); ctx.fill();
    if (p.hat) {
      ctx.fillStyle = p.hat;
      ctx.beginPath(); ctx.arc(0, -65, 9, Math.PI, 0); ctx.fill();
    }
    ctx.restore();
  });
});
