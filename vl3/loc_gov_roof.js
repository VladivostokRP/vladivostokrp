// loc_gov_roof.js — Крыша с вертолётной площадкой
(function() {
  const LOC = {
    id: 'government_roof',
    name: 'Правительство ПК • Крыша (Вертолётная площадка)',

    onEnter: function() { ENGINE.player.x = 460; },

    render: function(ctx, w, h) {
      const roofY = h * 0.72;

      // Небо
      const skyG = ctx.createLinearGradient(0, 0, 0, roofY);
      skyG.addColorStop(0, '#0284C7');
      skyG.addColorStop(1, '#BAE6FD');
      ctx.fillStyle = skyG;
      ctx.fillRect(0, 0, w, roofY);

      // Панорама города
      for (let i = 0; i < 8; i++) {
        const tx = w * (0.05 + i * 0.12);
        const th = 100 + Math.random() * 100;
        ctx.fillStyle = '#1E3A8A';
        ctx.fillRect(tx, roofY - th, 50, th);
        ctx.fillStyle = '#FEF08A';
        for (let wy = roofY - th + 10; wy < roofY - 10; wy += 12) {
          for (let wx = tx + 6; wx < tx + 44; wx += 10) {
            if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 5, 6);
          }
        }
      }

      // Крыша
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, roofY, w, h - roofY);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(0, roofY - 16, w, 16);

      // Павильон
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(36, roofY - 118, 128, 118);
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
      ctx.strokeRect(36, roofY - 118, 128, 118);
      ctx.fillStyle = '#334155'; ctx.fillRect(66, roofY - 94, 58, 94);
      ctx.fillStyle = '#064E3B'; ctx.fillRect(54, roofY - 112, 82, 15);
      ctx.fillStyle = '#FACC15'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('НА ЛЕСТНИЦУ [E]', 95, roofY - 101);

      // Вертолётная площадка
      const hx = w * 0.62, hy = roofY + 36;
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(hx, hy, 145, 24, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#FACC15'; ctx.font = '900 18px sans-serif';
      ctx.fillText('H', hx, hy + 6);

      // Вертолёт Ми-8АМТ
      ctx.save();
      ctx.translate(hx, roofY - 18);
      ctx.fillStyle = 'rgba(2,6,23,0.45)';
      ctx.beginPath(); ctx.ellipse(0, 32, 115, 10, 0, 0, Math.PI * 2); ctx.fill();
      // Хвост
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath(); ctx.moveTo(-35, -16); ctx.lineTo(-132, -22); ctx.lineTo(-132, -8); ctx.lineTo(-35, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#DC2626'; ctx.fillRect(-132, -16, 95, 4);
      ctx.fillStyle = '#1D4ED8'; ctx.fillRect(-132, -20, 95, 4);
      // Корпус
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath(); ctx.roundRect(-48, -28, 128, 46, [18, 28, 12, 12]); ctx.fill();
      ctx.fillStyle = '#1D4ED8'; ctx.fillRect(-44, 2, 120, 6);
      ctx.fillStyle = '#DC2626'; ctx.fillRect(-44, 8, 120, 5);
      // Кабина
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.moveTo(46, -24); ctx.lineTo(76, -8); ctx.lineTo(76, 6); ctx.lineTo(46, 6); ctx.closePath(); ctx.fill();
      ctx.restore();
    },

    getInteractable: function(w) {
      if (ENGINE.player.x < 160) {
        return { label: 'Спуститься по лестнице [E]', action: () => WORLD.goTo('government_floor_4') };
      }
      return null;
    }
  };

  WORLD.register('government_roof', LOC);
})();
