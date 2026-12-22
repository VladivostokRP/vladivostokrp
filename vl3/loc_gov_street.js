// loc_gov_street.js — Улица перед Правительством
(function() {
  const LOC = {
    id: 'government_street',
    name: 'Правительство ПК • Улица Светланская',

    onEnter: function() {
      ENGINE.player.x = 460;
    },

    render: function(ctx, w, h) {
      const groundY = h * 0.74 + 16;

      // Небо
      const skyG = ctx.createLinearGradient(0, 0, 0, groundY);
      skyG.addColorStop(0, '#0284C7');
      skyG.addColorStop(1, '#BAE6FD');
      ctx.fillStyle = skyG;
      ctx.fillRect(0, 0, w, groundY);

      // Здание Правительства (фон)
      const bx = w * 0.46, bw = 420, bh = 280;
      const by = groundY - bh;
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(bx - bw/2, by, bw, bh);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
      ctx.strokeRect(bx - bw/2, by, bw, bh);

      // Окна
      ctx.fillStyle = '#1E3A8A';
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 10; col++) {
          ctx.fillRect(bx - bw/2 + 20 + col * 40, by + 20 + row * 30, 22, 18);
        }
      }

      // Флаг на крыше
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 40); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx + 1, by - 40, 26, 5);
      ctx.fillStyle = '#1D4ED8'; ctx.fillRect(bx + 1, by - 35, 26, 5);
      ctx.fillStyle = '#DC2626'; ctx.fillRect(bx + 1, by - 30, 26, 5);

      // Вход
      ctx.fillStyle = '#15803D';
      ctx.fillRect(bx - 40, groundY - 68, 80, 68);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ВХОД [E]', bx, groundY - 30);

      // Дорога
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, groundY + 40, w, 80);
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2; ctx.setLineDash([20, 15]);
      ctx.beginPath(); ctx.moveTo(0, groundY + 80); ctx.lineTo(w, groundY + 80); ctx.stroke();
      ctx.setLineDash([]);

      // Тротуар
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(0, groundY, w, 40);

      // Фонтан
      const fx = w * 0.75, fy = groundY + 20;
      ctx.fillStyle = '#64748B';
      ctx.beginPath(); ctx.ellipse(fx, fy, 60, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0284C7';
      ctx.beginPath(); ctx.ellipse(fx, fy - 4, 50, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(fx, fy - 4); ctx.lineTo(fx, fy - 40); ctx.stroke();

      // Деревья
      [w * 0.15, w * 0.85].forEach(tx => {
        ctx.fillStyle = '#78350F'; ctx.fillRect(tx - 4, groundY - 60, 8, 60);
        ctx.fillStyle = '#15803D';
        ctx.beginPath(); ctx.arc(tx, groundY - 80, 35, 0, Math.PI * 2); ctx.fill();
      });
    },

    getInteractable: function(w) {
      const bx = w * 0.46;
      if (Math.abs(ENGINE.player.x - bx) < 60) {
        return {
          label: 'Войти в Правительство [E]',
          action: () => WORLD.goTo('government_floor_1')
        };
      }
      return null;
    }
  };

  WORLD.register('government_street', LOC);
})();
