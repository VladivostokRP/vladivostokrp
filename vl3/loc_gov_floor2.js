// loc_gov_floor2.js
(function() {
  const LOC = {
    id: 'government_floor_2',
    name: 'Правительство ПК • 2 этаж (Приём граждан)',

    onEnter: function() { ENGINE.player.x = 460; },

    render: function(ctx, w, h) {
      const floorY = h * 0.74 + 16;
      const wallTop = 0, wallBottom = floorY - 20;

      // Стены
      const wallG = ctx.createLinearGradient(0, 0, 0, wallBottom);
      wallG.addColorStop(0, '#1E3A8A');
      wallG.addColorStop(0.5, '#DBEAFE');
      wallG.addColorStop(1, '#1E3A8A');
      ctx.fillStyle = wallG;
      ctx.fillRect(0, wallTop, w, wallBottom);

      // Пол
      ctx.fillStyle = '#92400E';
      ctx.fillRect(0, wallBottom, w, h - wallBottom);
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(24, wallBottom + 14, w - 48, 34);
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
      ctx.strokeRect(24, wallBottom + 14, w - 48, 34);

      // Табличка этажа
      ctx.fillStyle = '#064E3B';
      ctx.beginPath(); ctx.roundRect(w * 0.5 - 210, 14, 420, 28, 7); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('2 ЭТАЖ • ПРИЁМ ГРАЖДАН И ОБЕСПЕЧЕНИЕ', w * 0.5, 32);

      // Двери кабинетов
      const rooms = [
        { x: 0.15, name: 'ОБЩЕСТВЕННАЯ ПРИЁМНАЯ' },
        { x: 0.32, name: 'КАНЦЕЛЯРИЯ' },
        { x: 0.50, name: 'IT-ОТДЕЛ' },
        { x: 0.68, name: 'МЕДПУНКТ' },
        { x: 0.85, name: 'СТОЛОВАЯ' }
      ];
      rooms.forEach(r => {
        const dx = w * r.x - 32;
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(dx, wallBottom - 110, 64, 110);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(dx, wallBottom - 110, 64, 4);
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 8px sans-serif';
        ctx.fillText(r.name, dx + 32, wallBottom - 50);
      });

      // Лестница и лифт
      ctx.fillStyle = '#064E3B'; ctx.fillRect(16, wallBottom - 128, 66, 18);
      ctx.fillStyle = '#FACC15'; ctx.font = 'bold 8px sans-serif';
      ctx.fillText('ЛЕСТНИЦА [E]', 49, wallBottom - 116);
      ctx.fillStyle = '#334155'; ctx.fillRect(w - 78, wallBottom - 108, 58, 108);
      ctx.fillStyle = '#064E3B'; ctx.fillRect(w - 82, wallBottom - 128, 66, 18);
      ctx.fillStyle = '#4ADE80';
      ctx.fillText('ЛИФТ [E]', w - 49, wallBottom - 116);
    },

    getInteractable: function(w) {
      if (ENGINE.player.x < 80) return { label: 'Лестница на 1/3/4 этажи [E]', action: () => WORLD.goTo('government_floor_1') };
      if (ENGINE.player.x > w - 80) return { label: 'Лифт [E]', action: () => ENGINE.showToast('Лифт (в разработке)') };
      return null;
    }
  };

  WORLD.register('government_floor_2', LOC);
})();
