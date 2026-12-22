// loc_gov_floor4.js — 4 этаж (Высшее руководство края) — ЗАКРЫТЫЙ ЭТАЖ
(function() {
  const LOC = {
    id: 'government_floor_4',
    name: 'Правительство ПК • 4 этаж (Руководство)',

    onEnter: function() {
      ENGINE.player.x = 460;
    },

    render: function(ctx, w, h) {
      const floorY = h * 0.74 + 16;
      const wallTop = 0;
      const wallBottom = floorY - 20;

      // ===== СТЕНЫ (бордово-золотой статус — выше, чем 2-3 этажи) =====
      const wallG = ctx.createLinearGradient(0, 0, 0, wallBottom);
      wallG.addColorStop(0, '#450A0A');
      wallG.addColorStop(0.3, '#FEF3C7');
      wallG.addColorStop(0.55, '#FDE68A');
      wallG.addColorStop(0.8, '#FECACA');
      wallG.addColorStop(1, '#450A0A');
      ctx.fillStyle = wallG;
      ctx.fillRect(0, wallTop, w, wallBottom);

      // Тройные золотые молдинги
      ctx.strokeStyle = 'rgba(200,150,40,0.6)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(16, wallTop + 12, w - 32, wallBottom - 24);
      ctx.strokeRect(22, wallTop + 18, w - 44, wallBottom - 36);
      ctx.strokeRect(28, wallTop + 24, w - 56, wallBottom - 48);
      for (let px = 85; px < w - 85; px += 170) {
        ctx.strokeStyle = 'rgba(200,150,40,0.4)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(px - 44, wallTop + 34, 88, wallBottom - 76, 10);
        ctx.stroke();
      }

      // ===== ЛЮСТРЫ (4 шт — статус) =====
      const cx = w * 0.5;
      [cx * 0.38, cx * 0.62, cx * 1.38, cx * 1.62].forEach(lx => this.drawChandelier(ctx, lx, 16));

      // ===== КОЛОННЫ (мрамор с золотом — как на 1 этаже) =====
      [cx - 300, cx - 150, cx + 150, cx + 300].forEach(colX => this.drawColumn(ctx, colX, wallBottom, wallBottom - 20));

      // ===== ПАРКЕТНЫЙ ПОЛ =====
      const floorG = ctx.createLinearGradient(0, wallBottom, 0, h);
      floorG.addColorStop(0, '#92400E');
      floorG.addColorStop(0.5, '#78350F');
      floorG.addColorStop(1, '#451A03');
      ctx.fillStyle = floorG;
      ctx.fillRect(0, wallBottom, w, h - wallBottom);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      for (let fy = wallBottom; fy < h; fy += 18) {
        ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(w, fy); ctx.stroke();
      }
      for (let fx = 0; fx < w; fx += 48) {
        ctx.beginPath(); ctx.moveTo(fx, wallBottom); ctx.lineTo(fx, h); ctx.stroke();
      }

      // ===== КРАСНАЯ КОВРОВАЯ ДОРОЖКА (шире, с двойной каймой) =====
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(24, wallBottom + 12, w - 48, 38);
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
      ctx.strokeRect(24, wallBottom + 12, w - 48, 38);
      ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 1;
      ctx.strokeRect(28, wallBottom + 16, w - 56, 30);

      // ===== ТАБЛИЧКА ЭТАЖА =====
      ctx.fillStyle = '#450A0A';
      ctx.beginPath(); ctx.roundRect(cx - 230, 14, 460, 28, 7); ctx.fill();
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(cx - 230, 14, 460, 28, 7); ctx.stroke();
      ctx.fillStyle = '#FDE68A'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('4 ЭТАЖ • ВЫСШЕЕ РУКОВОДСТВО КРАЯ (ЗАКРЫТЫЙ)', cx, 32);

      // ===== ДВЕРИ КАБИНЕТОВ (5 шт, кабинет Губернатора — золотой) =====
      const rooms = [
        { x: 0.16, name: 'ПРИЁМНАЯ ГУБЕРНАТОРА', color: '#1D4ED8' },
        { x: 0.34, name: 'КАБИНЕТ ГУБЕРНАТОРА ПК', color: '#B45309', gold: true },
        { x: 0.52, name: 'КАБИНЕТЫ ПРЕДСЕДАТЕЛЯ И ВИЦЕ', color: '#7C3AED' },
        { x: 0.70, name: 'СИТУАЦИОННЫЙ ЗАЛ', color: '#DC2626' },
        { x: 0.87, name: 'ПРЕСС-ЦЕНТР / БРИФИНГИ', color: '#0F766E' }
      ];
      rooms.forEach((r, idx) => {
        const dx = w * r.x - 32;
        const dy = wallBottom - 106;
        // Дверной проём
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(dx, dy, 64, 106);
        // Дверное полотно
        ctx.fillStyle = r.gold ? '#FDE68A' : '#F8FAFC';
        ctx.fillRect(dx + 4, dy + 4, 56, 102);
        if (r.gold) {
          ctx.strokeStyle = '#B45309'; ctx.lineWidth = 2;
          ctx.strokeRect(dx + 4, dy + 4, 56, 102);
        }
        // Табличка над дверью
        ctx.fillStyle = r.color;
        ctx.fillRect(dx - 2, dy - 14, 68, 14);
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 7px sans-serif';
        ctx.fillText(r.name, dx + 30, dy - 4);
        // Ручка двери
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(dx + 52, dy + 55, 2.5, 0, Math.PI * 2); ctx.fill();
        // Герб над дверью Губернатора
        if (r.gold) this.drawEmblem(ctx, dx + 30, dy - 30);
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
      ctx.fillStyle = '#450A0A';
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
      ctx.fillStyle = '#450A0A';
      ctx.fillRect(liftX - 4, wallBottom - 128, 66, 18);
      ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 8px sans-serif';
      ctx.fillText('ЛИФТ [E]', liftX + 29, wallBottom - 116);

      // ===== ОХРАНА ФСО (двое, строже — у двери Губернатора) =====
      this.drawGuard(ctx, w * 0.28, floorY - 20, 1);
      this.drawGuard(ctx, w * 0.42, floorY - 20, -1);

      // ===== ТАБЛИЧКА С ПОДСКАЗКОЙ =====
      ctx.fillStyle = 'rgba(15,23,42,0.75)';
      ctx.beginPath(); ctx.roundRect(cx - 180, floorY - 50, 360, 24, 6); ctx.fill();
      ctx.fillStyle = '#FACC15'; ctx.font = 'bold 9px sans-serif';
      ctx.fillText('Подойдите к двери кабинета и нажмите [E]', cx, floorY - 34);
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

    drawColumn: function(ctx, cx, botY, topY) {
      const colW = 28;
      const hgt = botY - topY;
      const cg = ctx.createLinearGradient(cx - colW * 0.5, topY, cx + colW * 0.5, topY);
      cg.addColorStop(0, '#CBD5E1');
      cg.addColorStop(0.35, '#FFFFFF');
      cg.addColorStop(0.75, '#F1F5F9');
      cg.addColorStop(1, '#94A3B8');
      ctx.fillStyle = cg;
      ctx.fillRect(cx - colW * 0.5, topY + 12, colW, hgt - 24);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(cx - colW * 0.68, topY, colW * 1.36, 12);
      ctx.fillRect(cx - colW * 0.68, botY - 12, colW * 1.36, 12);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(cx - colW * 0.62, topY + 3, colW * 1.24, 3);
      ctx.fillRect(cx - colW * 0.62, botY - 9, colW * 1.24, 3);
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

    drawEmblem: function(ctx, cx, cy) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.moveTo(-11, -11); ctx.lineTo(11, -11); ctx.lineTo(11, 2);
      ctx.quadraticCurveTo(0, 14, 0, 14); ctx.quadraticCurveTo(0, 14, -11, 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#15803D';
      ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(10, -2); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F59E0B'; ctx.fillRect(-6, -1, 12, 5);
      ctx.restore();
    },

    getInteractable: function(w) {
      if (ENGINE.player.x < 80) {
        return { label: 'Лестница на 1/2/3 этажи и крышу [E]', action: () => WORLD.goTo('government_floor_1') };
      }
      if (ENGINE.player.x > w - 80) {
        return { label: 'Лифт (выбор этажа) [E]', action: () => ENGINE.showToast('Лифт: в разработке') };
      }
      const rooms = [
        { x: 0.16, name: 'Приёмная Губернатора', id: 'gov_gov_reception' },
        { x: 0.34, name: 'Кабинет Губернатора ПК', id: 'gov_governor_office' },
        { x: 0.52, name: 'Кабинеты Председателя и Вице-губернаторов', id: 'gov_vice_gov' },
        { x: 0.70, name: 'Малый ситуационный зал', id: 'gov_situation_room' },
        { x: 0.87, name: 'Пресс-центр / Зал брифингов', id: 'gov_press_center' }
      ];
      for (const r of rooms) {
        if (Math.abs(ENGINE.player.x - (w * r.x)) < 40) {
          return { label: `Войти: ${r.name} [E]`, action: () => ENGINE.showToast(`Кабинет "${r.name}" — в разработке`) };
        }
      }
      return null;
    }
  };

  WORLD.register('government_floor_4', LOC);
})();
