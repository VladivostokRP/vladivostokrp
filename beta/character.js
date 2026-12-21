const CharacterRenderer = {
  draw(ctx, p) {
    const t = performance.now() * 0.0065;
    const isMoving = p.speed > 0.25;
    const walk = isMoving ? Math.sin(t * (p.sprint ? 1.8 : 1.15)) : 0;
    const arm = isMoving ? Math.cos(t * (p.sprint ? 1.8 : 1.15)) : 0;
    const crouchY = p.crouch ? 16 : 0;
    const jumpZ = p.z || 0; // Высота прыжка

    ctx.save();
    ctx.translate(p.x, p.y - jumpZ); // Персонаж подпрыгивает

    // Тень остаётся на земле (не прыгает)
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath(); ctx.ellipse(0, jumpZ + 32, p.crouch ? 22 : 17, 7, 0, 0, Math.PI * 2); ctx.fill();

    this.drawLeg(ctx, -6, 2 + crouchY * 0.5, -walk * 16, p.pantsColor || '#1e293b', '#090d16');
    this.drawLeg(ctx, 6, 2 + crouchY * 0.5, walk * 16, p.pantsColor || '#1e293b', '#090d16');
    this.drawArm(ctx, -14, -40 + crouchY, arm * 14, p.handsUp, p.aim, p.coatColor || '#334155');

    const topY = -44 + crouchY;
    const bodyH = 48 - crouchY * 0.5;
    ctx.fillStyle = p.coatColor || '#334155';
    ctx.beginPath(); ctx.roundRect(-14, topY, 28, bodyH, [10, 10, 4, 4]); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, topY + 4); ctx.lineTo(0, topY + bodyH - 2); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(-11, topY + bodyH - 16, 8, 10);
    ctx.fillRect(3, topY + bodyH - 16, 8, 10);

    const headY = -57 + crouchY;
    ctx.fillStyle = '#f1c29b';
    ctx.fillRect(-4, headY + 7, 8, 7);
    ctx.beginPath(); ctx.ellipse(0, headY, 9.5, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-5, headY - 1, 2.8, 2.2);
    ctx.fillRect(2.2, headY - 1, 2.8, 2.2);
    ctx.fillStyle = p.hatColor || '#0f172a';
    ctx.beginPath(); ctx.arc(0, headY - 3, 10.2, Math.PI, 0); ctx.fill();

    this.drawArm(ctx, 14, -40 + crouchY, -arm * 14, p.handsUp, p.aim, p.coatColor || '#334155');

    // Анимация удара
    if (p.punchTimer > 0) {
      ctx.save(); ctx.translate(14, -38);
      ctx.fillStyle = p.coatColor || '#334155'; ctx.beginPath(); ctx.roundRect(0, -4, 26, 9, 4); ctx.fill();
      ctx.fillStyle = '#f1c29b'; ctx.beginPath(); ctx.arc(28, 0.5, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Никнейм
    const tagY = p.y - 80 + crouchY - jumpZ;
    const label = `${p.shortName} [${p.id}]`;
    ctx.font = 'bold 12px Segoe UI';
    const tw = ctx.measureText(label).width + 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath(); ctx.roundRect(p.x - tw / 2, tagY - 13, tw, 18, 5); ctx.fill();
    ctx.fillStyle = p.isFriend ? '#86efac' : '#f8fafc';
    ctx.textAlign = 'center';
    ctx.fillText(label, p.x, tagY);

    // Облачко реплики
    if (p.bubbleText && p.bubbleTimer > 0) {
      const msg = p.bubbleText.slice(0, 48);
      const bw = Math.min(310, ctx.measureText(msg).width + 20);
      ctx.fillStyle = 'rgba(12, 24, 36, 0.94)';
      ctx.beginPath(); ctx.roundRect(p.x - bw / 2, tagY - 40, bw, 23, 6); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(msg, p.x, tagY - 24);
    }
  },
  drawLeg(ctx, x, y, swing, pants, shoes) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(swing * 0.032);
    ctx.fillStyle = pants; ctx.beginPath(); ctx.roundRect(-5, 0, 10, 26, 3); ctx.fill();
    ctx.fillStyle = shoes; ctx.beginPath(); ctx.roundRect(-5.5, 24, 13, 6.5, 3); ctx.fill();
    ctx.restore();
  },
  drawArm(ctx, x, y, swing, handsUp, aim, coat) {
    ctx.save(); ctx.translate(x, y);
    if (handsUp) ctx.rotate(-2.7);
    else if (aim) ctx.rotate(-1.35);
    else ctx.rotate(swing * 0.045);
    ctx.fillStyle = coat; ctx.beginPath(); ctx.roundRect(-4.5, 0, 9, 22, 4); ctx.fill();
    ctx.fillStyle = '#f1c29b'; ctx.beginPath(); ctx.arc(0, 24, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
};
