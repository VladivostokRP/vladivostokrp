// loc_gov_floor3.js — 3 этаж (Министерства и аппарат)
(function() {
  const LOC = {
    id: 'government_floor_3',
    name: 'Правительство ПК • 3 этаж (Министерства)',

    onEnter: function() {
      ENGINE.player.x = 460;
    },

    render: function(ctx, w, h) {
      const floorY = h * 0.74 + 16;
      const wallTop = 0;
      const wallBottom = floorY - 20;

      // ===== СТЕНЫ (более строгий тон — для министерств) =====
      const wallG = ctx.createLinearGradient(0, 0, 0, wallBottom);
      wallG.addColorStop(0, '#451A03');
      wallG.addColorStop(0.3, '#FEF3C7');
      wallG.addColorStop(0.6, '#FDE68A');
      wallG.addColorStop(1, '#451A03');
      ctx.fillStyle = wallG;
      ctx.fillRect(0, wallTop, w, wallBottom);

      // Золотые молдинги (двойные)
      ctx.strokeStyle = 'rgba(180,130,35,0.55)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(18, wallTop + 14, w - 36, wallBottom - 28);
      ctx.strokeRect(24, wallTop + 20, w - 48, wallBottom - 40);
      ctx.strokeRect(30, wallTop + 26, w - 60, wallBottom - 52);
      for (let px = 85; px < w - 85; px += 170) {
        ctx.strokeStyle = 'rgba(180,130,35,0.35)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(px - 44, wallTop + 34, 88, wallBottom - 76, 10);
        ctx.stroke();
      }

      // ===== ЛЮСТРЫ (4 шт — коридор длиннее) =====
      const cx = w * 0.5;
      [cx * 0.38, cx * 0.62, cx * 1.38, cx * 1.62].forEach(lx => this.drawChandelier(ctx, lx, 16));

      // ===== ПАРКЕТНЫЙ ПОЛ =====
      const floorG = ctx.createLinearGradient(0, wallBottom, 0, h);
      floorG.addColorStop(0, '#92400E');
      floorG.addColorStop(0.5, '#78350F');
      floorG.addColorStop(1, '#451A03');
      ctx.fillStyle = floorG;
      ctx.fillRect(0, wallBottom, w, h - wallBottom);

      // Паркетная доска
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      for (let fy = wallBottom; fy < h; fy += 18) {
        ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(w, fy); ctx.stroke();
      }
      for (let fx = 0; fx < w; fx += 48) {
        ctx.beginPath(); ctx.moveTo(fx, wallBottom); ctx.lineTo(fx, h); ctx.stroke();
      }

      // ===== КРАСНАЯ КОВРОВАЯ ДОРОЖКА =====
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(24, wallBottom + 14, w - 48, 34);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, wallBottom + 14, w - 48, 34);

      // ===== ТАБЛИЧКА ЭТАЖА =====
      ctx.fillStyle = '#064E3B';
      ctx.beginPath(); ctx.roundRect(cx - 210, 14, 420, 28, 7); ctx.fill();
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(cx - 210, 14, 420, 28, 7); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('3 ЭТАЖ • ПРОФИЛЬНЫЕ МИНИСТЕРСТВА И АППАРАТ', cx, 32);

      // ===== ДВЕРИ КАБИНЕТОВ (8 министерств) =====
      const rooms = [
        { x: 0.11, name: 'БОЛЬШОЙ ЗАЛ ЗАСЕДАНИЙ', color: '#DC2626', icon: '🏛️' },
        { x: 0.22, name: 'МИНФИН И ЭКОНОМИКИ', color: '#1D4ED8', icon: '💰' },
        { x: 0.33, name: 'МИНСТРОЙ, ЖКХ И ТРАНСПОРТ', color: '#0F766E', icon: '🏗️' },
        { x: 0.44, name: 'МИНИМУЩЕСТВА И ЗЕМЛИ', color: '#7C3AED', icon: '🏘️' },
        { x: 0.55, name: 'МИНЗДРАВ И ОБРАЗОВАНИЯ', color: '#059669', icon: '⚕️' },
        { x: 0.66, name: 'ДЕПАРТАМЕНТ ПРАВОПОРЯДКА', color: '#B91C1C', icon: '⚖️' },
        { x: 0.77, name: 'ОТДЕЛ КАДРОВ И ГОССЛУЖБЫ', color: '#EA580C', icon: '👥' },
        { x: 0.88, name: 'ЮРИДИЧЕСКИЙ ОТДЕЛ', color: '#4338CA', icon: '📜' }
      ];
      rooms.forEach((r, idx) => {
        const dx = w * r.x - 32;
        const dy = wallBottom - 106;
        // Дверной проём
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(dx, dy, 64, 106);
        // Дверное полотно
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(dx + 4, dy + 4, 56, 102);
        // Табличка над дверью
        ctx.fillStyle = r.color;
        ctx.fillRect(dx - 2, dy - 14, 68, 14);
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 7px sans-serif';
        ctx.fillText(r.name, dx + 30, dy - 4);
        // Ручка двери
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(dx + 52, dy + 55, 2.5, 0, Math.PI * 2); ctx.fill();
        // Горшок с цветком (чётные)
        if (idx % 2 === 0 && dx - 18 > 90) {
          ctx.fillStyle = '#78350F';
          ctx.fillRect(dx - 14, wallBottom - 18, 14, 18);
          ctx.fillStyle = '#15803D';
          ctx.beginPath(); ctx.arc(dx - 7, wallBottom - 24, 9, 0, Math.PI * 2); ctx.fill();
        }
      });

      // ===== ЛЕСТНИЦА (слева) =====
      const stX = 16;
      ctx.fillStyle = '#064E3B';
      ctx.fillRect(stX, wallBottom - 128, 66, 18);
      ctx.fillStyle = '#FACC15'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ЛЕСТНИЦА [E]', stX + 33, wallBottom - 116);
      for (let s = 0; s < 5; s++) {
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(stX + s * 10, wallBottom - 108 + s * 13, 56 - s * 10, 13);
      }

      // ===== ЛИФТ (справа) =====
      const liftX = w - 78;
      ctx.fillStyle = '#334155';
      ctx.fillRect(liftX, wallBottom - 108, 58, 108);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(liftX + 6, wallBottom - 102, 22, 102);
      ctx.fillRect(liftX + 30, wallBottom - 102, 22, 102);
      ctx.fillStyle = '#064E3B';
      ctx.fillRect(liftX - 4, wallBottom - 128, 66, 18);
      ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 8px sans-serif';
      ctx.fillText('ЛИФТ [E]', liftX + 29, wallBottom - 116);

      // ===== ОХРАНА ФСО (2 поста) =====
      this.drawGuard(ctx, w * 0.28, floorY - 20, 1);
      this.drawGuard(ctx, w * 0.72, floorY - 20, -1);

      // ===== ТАБЛИЧКА С ПОДСКАЗКОЙ =====
      ctx.fillStyle = 'rgba(15,23,42,0.75)';
      ctx.beginPath(); ctx.roundRect(cx - 180, floorY - 50, 360, 24, 6); ctx.fill();
      ctx.fillStyle = '#FACC15'; ctx.font = 'bold 9px sans-serif';
      ctx.fillText('Подойдите к двери министерства и нажмите [E]', cx, floorY - 34);
    },

    drawChandelier: function(ctx, cx, y) {
      ctx.save();
      ctx.translate(cx, y);
      const glow = ctx.createRadialGradient(0, 18, 4, 0, 18, 65);
      glow.addColorStop(0, 'rgba(254,240,138,0.55)');
      glow.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 18, 65, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#D97706'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 18, 22, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      [-20, -10, 0, 10, 20].forEach((lx, i) => {
        ctx.fillStyle = '#FEF9C3';
        ctx.beginPath(); ctx.arc(lx, 22 + (i % 2) * 4, 3.2, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    },

    drawGuard: function(ctx, x, y, facing) {
      ctx.save();
      ctx.translate(x, y);
      const f = facing || 1;
      ctx.fillStyle = '#090D16';
      ctx.fillRect(-8, -42, 7, 42);
      ctx.fillRect(1, -42, 7, 42);
      ctx.beginPath(); ctx.roundRect(-12, -80, 24, 40, 5); ctx.fill();
      ctx.fillStyle = '#FFF';
      ctx.beginPath(); ctx.moveTo(-4, -80); ctx.lineTo(4, -80); ctx.lineTo(0, -60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-1.5, -77, 3, 15);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(5, -70, 4, 6);
      ctx.fillStyle = '#F3C6A5';
      ctx.beginPath(); ctx.arc(0, -91, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1C1917';
      ctx.beginPath(); ctx.arc(0, -93, 10.3, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.fillRect(f === 1 ? 1 : -8, -93, 7, 3.5);
      ctx.restore();
    },

    getInteractable: function(w) {
      // Лестница
      if (ENGINE.player.x < 80) {
        return { label: 'Лестница на 1/2/4 этажи и крышу [E]', action: () => WORLD.goTo('government_floor_1') };
      }
      // Лифт
      if (ENGINE.player.x > w - 80) {
        return { label: 'Лифт (выбор этажа) [E]', action: () => ENGINE.showToast('Лифт: в разработке') };
      }

      // Двери министерств
      const rooms = [
        { x: 0.11, name: 'Большой зал заседаний', id: 'gov_grand_hall' },
        { x: 0.22, name: 'Минфин и экономики', id: 'gov_min_fin' },
        { x: 0.33, name: 'Минстрой, ЖКХ и транспорт', id: 'gov_min_stroy' },
        { x: 0.44, name: 'Минимущества и земли', id: 'gov_min_imush' },
        { x: 0.55, name: 'Минздрав и образования', id: 'gov_min_zdrav' },
        { x: 0.66, name: 'Департамент правопорядка', id: 'gov_dept_law' },
        { x: 0.77, name: 'Отдел кадров и госслужбы', id: 'gov_hr_dept' },
        { x: 0.88, name: 'Юридический отдел', id: 'gov_legal_dept' }
      ];
      for (const r of rooms) {
        if (Math.abs(ENGINE.player.x - (w * r.x)) < 40) {
          return { label: `Войти: ${r.name} [E]`, action: () => ENGINE.showToast(`Кабинет "${r.name}" — в разработке`) };
        }
      }
      return null;
    }
  };

  WORLD.register('government_floor_3', LOC);
})();
