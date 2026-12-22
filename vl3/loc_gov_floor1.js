// loc_gov_floor1.js — 1 этаж (Парадный холл) — В 1 КАДР
(function() {
  const LOC = {
    id: 'government_floor_1',
    name: 'Правительство ПК • 1 этаж (Холл)',

    onEnter: function() {
      ENGINE.player.x = 460;
    },

    render: function(ctx, w, h) {
      const floorY = h * 0.74 + 16;
      const wallTop = 0;
      const wallBottom = floorY - 20;

      // Стены
      const wallG = ctx.createLinearGradient(0, 0, 0, wallBottom);
      wallG.addColorStop(0, '#064E3B');
      wallG.addColorStop(0.3, '#ECFDF5');
      wallG.addColorStop(0.7, '#FEFCE8');
      wallG.addColorStop(1, '#065F46');
      ctx.fillStyle = wallG;
      ctx.fillRect(0, wallTop, w, wallBottom);

      // Молдинги
      ctx.strokeStyle = 'rgba(180,130,35,0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(18, wallTop + 14, w - 36, wallBottom - 28);
      ctx.strokeRect(24, wallTop + 20, w - 48, wallBottom - 40);

      // Люстры
      const cx = w * 0.5;
      [cx * 0.5, cx, cx * 1.5].forEach(lx => this.drawChandelier(ctx, lx, 16));

      // Мраморный пол
      const floorG = ctx.createLinearGradient(0, wallBottom, 0, h);
      floorG.addColorStop(0, '#E7E5E4');
      floorG.addColorStop(0.5, '#D6D3D1');
      floorG.addColorStop(1, '#A8A29E');
      ctx.fillStyle = floorG;
      ctx.fillRect(0, wallBottom, w, h - wallBottom);

      // Плитка
      ctx.strokeStyle = 'rgba(120,113,108,0.24)';
      ctx.lineWidth = 1;
      const tileSize = 72;
      for (let fy = wallBottom; fy < h; fy += tileSize) {
        ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(w, fy); ctx.stroke();
      }
      for (let fx = 0; fx < w; fx += tileSize * 1.33) {
        ctx.beginPath(); ctx.moveTo(fx, wallBottom); ctx.lineTo(fx, h); ctx.stroke();
      }

      // Ковровые дорожки
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(cx - 60, wallBottom + 10, 120, h - wallBottom - 20);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(cx - 60, wallBottom + 10, 4, h - wallBottom - 20);
      ctx.fillRect(cx + 56, wallBottom + 10, 4, h - wallBottom - 20);

      [cx - 180, cx + 180].forEach(rx => {
        ctx.fillStyle = '#991B1B';
        ctx.fillRect(rx - 28, wallBottom + 10, 56, h - wallBottom - 20);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(rx - 28, wallBottom + 10, 3, h - wallBottom - 20);
        ctx.fillRect(rx + 25, wallBottom + 10, 3, h - wallBottom - 20);
      });

      // Колонны
      [cx - 280, cx - 140, cx + 140, cx + 280].forEach(colX => this.drawColumn(ctx, colX, wallBottom, wallBottom - 20));

      // Стойка приёма
      ctx.fillStyle = '#064E3B';
      ctx.beginPath(); ctx.roundRect(cx - 125, wallBottom + 40, 250, 50, 6); ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(cx - 125, wallBottom + 40, 250, 5);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ПРИЁМНАЯ ПРАВИТЕЛЬСТВА ПК', cx, wallBottom + 70);

      // Лестница
      const stX = cx - 235;
      for (let s = 0; s < 5; s++) {
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(stX + s * 10, wallBottom - 80 + s * 13, 86 - s * 10, 13);
      }
      ctx.fillStyle = '#064E3B'; ctx.fillRect(stX - 6, wallBottom - 108, 98, 18);
      ctx.fillStyle = '#FACC15'; ctx.font = 'bold 9px sans-serif';
      ctx.fillText('ЛЕСТНИЦА [E]', stX + 43, wallBottom - 96);

      // Лифт
      const liftX = cx + 155;
      ctx.fillStyle = '#334155'; ctx.fillRect(liftX, wallBottom - 108, 82, 113);
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(liftX + 6, wallBottom - 102, 33, 107);
      ctx.fillRect(liftX + 43, wallBottom - 102, 33, 107);
      ctx.fillStyle = '#064E3B'; ctx.fillRect(liftX - 4, wallBottom - 128, 90, 18);
      ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 9px sans-serif';
      ctx.fillText('ЛИФТ [E]', liftX + 41, wallBottom - 116);

      // Металлорамки
      [cx - 65, cx + 65].forEach(gx => this.drawMetalDetector(ctx, gx, floorY - 20));

      // Охрана ФСО
      this.drawGuard(ctx, cx - 125, floorY - 20, 1);
      this.drawGuard(ctx, cx + 125, floorY - 20, -1);

      // Гардероб
      ctx.fillStyle = '#78350F'; ctx.fillRect(28, floorY - 100, 135, 120);
      ctx.fillStyle = '#FACC15'; ctx.fillRect(36, floorY - 60, 118, 4);
      ['#1E293B', '#DC2626', '#1D4ED8', '#0F766E'].forEach((jc, idx) => {
        ctx.fillStyle = jc; ctx.fillRect(44 + idx * 26, floorY - 55, 16, 38);
      });
      ctx.fillStyle = '#064E3B'; ctx.fillRect(36, floorY - 120, 118, 17);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px sans-serif';
      ctx.fillText('ГАРДЕРОБ', 95, floorY - 108);

      // Герб
      ctx.fillStyle = '#ECFDF5'; ctx.fillRect(w - 175, floorY - 100, 145, 120);
      ctx.strokeStyle = '#D97706'; ctx.lineWidth = 2.5; ctx.strokeRect(w - 175, floorY - 100, 145, 120);
      this.drawEmblem(ctx, w - 102, floorY - 40);

      // Дверь выхода
      ctx.fillStyle = '#15803D';
      ctx.fillRect(cx - 40, floorY - 68, 80, 68);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px sans-serif';
      ctx.fillText('ВЫХОД [E]', cx, floorY - 30);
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

    drawMetalDetector: function(ctx, cx, botY) {
      const gw = 54, gh = 92, topY = botY - gh;
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - gw * 0.5, topY, 9, gh);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(cx - gw * 0.5, topY, gw, 12);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(cx - 14, topY + 3, 28, 5);
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx + gw * 0.5 - 9, topY, 9, gh);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(cx + gw * 0.5 - 6, topY + 16, 3, gh - 24);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(cx - gw * 0.5 - 4, botY - 4, gw + 8, 6);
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
      const cx = w * 0.5;
      if (Math.abs(ENGINE.player.x - cx) < 50) {
        return { label: 'Выйти на улицу [E]', action: () => WORLD.goTo('government_street') };
      }
      if (Math.abs(ENGINE.player.x - (cx - 235 + 43)) < 50) {
        return { label: 'Лестница на 2-4 этажи и крышу [E]', action: () => WORLD.goTo('government_floor_2') };
      }
      if (Math.abs(ENGINE.player.x - (cx + 155 + 41)) < 50) {
        return { label: 'Лифт [E]', action: () => { ENGINE.showToast('Лифт: выберите этаж (в разработке)'); } };
      }
      return null;
    }
  };

  WORLD.register('government_floor_1', LOC);
})();
