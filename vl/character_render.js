window.VL_ANIMS_LIST = [
  { id: 'sit_ground', name: 'Сидеть на земле' },
  { id: 'sit_chair', name: 'Сидеть на стуле' },
  { id: 'lie_back', name: 'Лежать на спине' },
  { id: 'lie_side', name: 'Лежать на боку' },
  { id: 'attention', name: 'Стойка «Смирно»' },
  { id: 'salute', name: 'Воинское приветствие' },
  { id: 'hands_back', name: 'Руки за спину' },
  { id: 'hands_pockets', name: 'Руки в карманы' },
  { id: 'arms_crossed', name: 'Скрестить руки на груди' },
  { id: 'lean_wall', name: 'Опереться о стену' },
  { id: 'wave', name: 'Помахать рукой' },
  { id: 'shrug', name: 'Пожать плечами' },
  { id: 'clap', name: 'Аплодисменты' },
  { id: 'squats', name: 'Приседания' },
  { id: 'pushups', name: 'Отжимания' },
  { id: 'warmup', name: 'Разминка' },
  { id: 'dance1', name: 'Танец 1' },
  { id: 'dance2', name: 'Танец 2' },
  { id: 'watch', name: 'Смотреть на часы' },
  { id: 'think', name: 'Думать (рука у подбородка)' },
  { id: 'surrender', name: 'Сдаться (руки вверх)' },
  { id: 'injured', name: 'Держаться за бок' },
  { id: 'phone_look', name: 'Смотреть в телефон' },
  { id: 'stretch', name: 'Потянуться' },
  { id: 'tired', name: 'Усталость' }
];
window.VL_CHAR = {
  hasEquippedId: function(slot, id) {
    return VL_STATE.equipped[slot].some(it => it.id === id);
  },

  drawLimb: function(ctx, x1, y1, x2, y2, w, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  },

  drawHand: function(ctx, x, y, facing) {
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath();
    ctx.ellipse(x, y, 4.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#C99674';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + facing * 3, y - 1, 2, 0, Math.PI * 2);
    ctx.fill();
  },

  drawFoot: function(ctx, x, y, facing, hasBoots) {
    ctx.save();
    ctx.translate(x, y);
    if (hasBoots) {
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.moveTo(-6, -10);
      ctx.lineTo(5, -10);
      ctx.lineTo(facing === 1 ? 15 : 6, -2);
      ctx.lineTo(facing === 1 ? 15 : -15, 2);
      ctx.lineTo(facing === 1 ? -6 : -15, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#451A03';
      ctx.fillRect(facing === 1 ? -6 : -15, 0, 21, 3.5);
    } else {
      ctx.fillStyle = '#F3C6A5';
      ctx.beginPath();
      ctx.ellipse(facing * 4, -2, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },
  drawPerson: function(ctx, x, groundY, scale) {
    const p = VL_STATE.player;
    const t = Date.now() * 0.006;
    const anim = p.activeAnim;
    const f = p.facing || 1;
    const hasHat = this.hasEquippedId('head', 1);
    const hasHoodie = this.hasEquippedId('body', 2);
    const hasAdidas = this.hasEquippedId('legs', 3);
    const hasBoots = this.hasEquippedId('shoes', 4);

    ctx.save();
    ctx.translate(x, groundY - p.y);
    ctx.scale(scale, scale);

    if (anim === 'lie_back' || anim === 'lie_side') {
      ctx.translate(0, -14);
      ctx.rotate(-Math.PI / 2);
    }

    let crouchOff = p.isCrouching || anim === 'sit_ground' || anim === 'sit_chair' ? 26 : 0;
    if (anim === 'squats') crouchOff = 14 + Math.sin(t * 1.4) * 12;
    if (anim === 'dance1' || anim === 'dance2') crouchOff = Math.abs(Math.sin(t * 2)) * 6;

    const hipY = -54 + crouchOff;
    const shoulderY = hipY - 38;
    const headY = shoulderY - 18;
    const swing = p.walkFrame ? Math.sin(p.walkFrame) * (p.isRunning ? 18 : 11) : 0;

    // Ноги (бедро, голень, анатомическая ступня)
    const legColor = hasAdidas ? '#1E293B' : '#3B82F6';
    const lFootX = -6 - swing;
    const rFootX = 6 + swing;
    const kneeShift = crouchOff > 0 ? f * 12 : 0;

    this.drawLimb(ctx, -5, hipY, -5 + kneeShift - swing * 0.4, hipY + 26 - crouchOff * 0.5, 10, legColor);
    this.drawLimb(ctx, -5 + kneeShift - swing * 0.4, hipY + 26 - crouchOff * 0.5, lFootX, -3, 9, legColor);
    this.drawLimb(ctx, 5, hipY, 5 + kneeShift + swing * 0.4, hipY + 26 - crouchOff * 0.5, 10, legColor);
    this.drawLimb(ctx, 5 + kneeShift + swing * 0.4, hipY + 26 - crouchOff * 0.5, rFootX, -3, 9, legColor);

    if (hasAdidas) {
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-9, hipY + 2); ctx.lineTo(lFootX - 3, -6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, hipY + 2); ctx.lineTo(rFootX + 3, -6); ctx.stroke();
    }
    this.drawFoot(ctx, lFootX, -2, f, hasBoots);
    this.drawFoot(ctx, rFootX, -2, f, hasBoots);
    // Торс (худи или футболка)
    ctx.fillStyle = hasHoodie ? '#94A3B8' : '#E2E8F0';
    ctx.beginPath();
    ctx.roundRect(-14, shoulderY, 28, 40, 8);
    ctx.fill();
    if (hasHoodie) {
      ctx.fillStyle = '#64748B';
      ctx.fillRect(-9, shoulderY + 24, 18, 11);
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-4, shoulderY + 3); ctx.lineTo(-4, shoulderY + 13); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, shoulderY + 3); ctx.lineTo(4, shoulderY + 13); ctx.stroke();
    }

    // Руки и кисти в зависимости от анимации или ходьбы
    let lHandX = -15 + swing * 0.8, lHandY = hipY + 4;
    let rHandX = 15 - swing * 0.8, rHandY = hipY + 4;
    if (anim === 'salute') { rHandX = f * 10; rHandY = headY - 6; }
    else if (anim === 'surrender') { lHandX = -18; lHandY = headY - 18; rHandX = 18; rHandY = headY - 18; }
    else if (anim === 'wave') { rHandX = 22; rHandY = headY - 14 + Math.sin(t * 3) * 6; }
    else if (anim === 'think') { rHandX = f * 6; rHandY = headY + 6; }
    else if (anim === 'phone_look') { rHandX = f * 12; rHandY = shoulderY + 14; }
    else if (anim === 'arms_crossed') { lHandX = 8; lHandY = shoulderY + 18; rHandX = -8; rHandY = shoulderY + 18; }

    const sleeveColor = hasHoodie ? '#94A3B8' : '#F3C6A5';
    this.drawLimb(ctx, -13, shoulderY + 5, lHandX, lHandY, 7.5, sleeveColor);
    this.drawLimb(ctx, 13, shoulderY + 5, rHandX, rHandY, 7.5, sleeveColor);
    this.drawHand(ctx, lHandX, lHandY, f);
    this.drawHand(ctx, rHandX, rHandY, f);

    // Голова, лицо и причёска / шапка
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, headY, 12.5, 0, Math.PI * 2); ctx.fill();
    // Глаза, брови, нос и рот
    ctx.fillStyle = '#1E293B';
    ctx.beginPath(); ctx.arc(f * 5, headY - 2, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(f * 3, headY - 5); ctx.lineTo(f * 8, headY - 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(f * 3, headY + 4); ctx.lineTo(f * 7, headY + 4); ctx.stroke();

    if (hasHat) {
      ctx.fillStyle = '#64748B';
      ctx.beginPath(); ctx.arc(0, headY - 3, 13.2, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.fillRect(-13.5, headY - 6, 27, 5);
    } else {
      ctx.fillStyle = '#292524';
      ctx.beginPath(); ctx.arc(0, headY - 3, 13, Math.PI * 0.95, Math.PI * 0.05); ctx.fill();
    }
    ctx.restore();
  }
};
