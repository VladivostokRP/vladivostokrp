const CharacterRenderer = {
  draw(ctx, p) {
    const t = performance.now() * 0.006;
    const isMoving = p.speed > 0.25;
    const walkPhase = isMoving ? Math.sin(t * (p.sprint ? 1.85 : 1.15)) : 0;
    const armPhase = isMoving ? Math.cos(t * (p.sprint ? 1.85 : 1.15)) : 0;
    const crouchOffset = p.crouch ? 12 : 0;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Контактная тень
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 16, p.crouch ? 21 : 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Задняя нога (бедро -> голень -> ботинок)
    this.drawLeg(ctx, -6, 2 - crouchOffset * 0.4, -walkPhase * 12, p.pantsColor || '#1e293b', p.shoeColor || '#0f172a');
    // Задняя рука
    this.drawArm(ctx, -13, -34 + crouchOffset, armPhase * 12, p.handsUp, p.aim, p.coatColor || '#0f172a', p.skinColor || '#f1c29b');
    // Торс с объемом, швами и воротником (под будущую одежду)
    const torsoTop = -40 + crouchOffset;
    const torsoH = 38 - crouchOffset * 0.5;
    const gradTorso = ctx.createLinearGradient(-14, torsoTop, 14, torsoTop + torsoH);
    gradTorso.addColorStop(0, p.coatColor || '#1e293b');
    gradTorso.addColorStop(1, '#090d16');
    ctx.fillStyle = gradTorso;
    ctx.beginPath();
    ctx.roundRect(-13, torsoTop, 26, torsoH, [10, 10, 5, 5]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Рюкзак за спиной (объемный контур)
    ctx.fillStyle = p.bagColor || '#334155';
    ctx.beginPath();
    ctx.roundRect(-17, torsoTop + 5, 6, torsoH - 12, 3);
    ctx.fill();

    // Передняя нога
    this.drawLeg(ctx, 6, 2 - crouchOffset * 0.4, walkPhase * 12, p.pantsColor || '#1e293b', p.shoeColor || '#0f172a');
    // Шея и голова (черты лица, брови, глаза, волосы/шапка)
    const headY = -52 + crouchOffset;
    ctx.fillStyle = p.skinColor || '#f1c29b';
    ctx.fillRect(-4, headY + 6, 8, 7);
    ctx.beginPath();
    ctx.ellipse(0, headY, 9.5, 11.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Глаза и брови
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-5, headY - 1, 3, 2.2);
    ctx.fillRect(2, headY - 1, 3, 2.2);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-6, headY - 4); ctx.lineTo(-2, headY - 5);
    ctx.moveTo(2, headY - 5); ctx.lineTo(6, headY - 4);
    ctx.stroke();

    // Головной убор / прическа
    ctx.fillStyle = p.hatColor || '#0f172a';
    ctx.beginPath();
    ctx.arc(0, headY - 3, 10.2, Math.PI, 0);
    ctx.fill();

    // Передняя рука
    this.drawArm(ctx, 13, -34 + crouchOffset, -armPhase * 12, p.handsUp, p.aim, p.coatColor || '#1e293b', p.skinColor || '#f1c29b');
    ctx.restore();

    // Никнейм и ID
    ctx.font = 'bold 12px Segoe UI';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 3;
    const labelY = p.y - 72 + crouchOffset;
    ctx.strokeText(`${p.shortName} [${p.id}]`, p.x, labelY);
    ctx.fillStyle = p.isFriend ? '#86efac' : '#ffffff';
    ctx.fillText(`${p.shortName} [${p.id}]`, p.x, labelY);

    // Облачко реплики
    if (p.bubbleText && p.bubbleTimer > 0) {
      ctx.font = '12px Segoe UI';
      const txt = p.bubbleText.slice(0, 44);
      const w = Math.min(280, ctx.measureText(txt).width + 22);
      ctx.fillStyle = 'rgba(9,13,22,0.92)';
      ctx.beginPath(); ctx.roundRect(p.x - w / 2, labelY - 34, w, 24, 7); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(txt, p.x, labelY - 18);
    }
  },

  drawLeg(ctx, x, y, swing, pantsColor, shoeColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(swing * 0.035);
    ctx.fillStyle = pantsColor;
    ctx.beginPath(); ctx.roundRect(-4.5, 0, 9, 13, 3); ctx.fill();
    ctx.fillStyle = shoeColor;
    ctx.beginPath(); ctx.roundRect(-5, 11, 12, 5.5, 2.5); ctx.fill();
    ctx.restore();
  },

  drawArm(ctx, x, y, swing, handsUp, aim, coatColor, skinColor) {
    ctx.save();
    ctx.translate(x, y);
    if (handsUp) ctx.rotate(-2.65);
    else if (aim) ctx.rotate(-1.35);
    else ctx.rotate(swing * 0.045);
    ctx.fillStyle = coatColor;
    ctx.beginPath(); ctx.roundRect(-4, 0, 8, 14, 3.5); ctx.fill();
    ctx.fillStyle = skinColor;
    ctx.beginPath(); ctx.arc(0, 16, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
};
