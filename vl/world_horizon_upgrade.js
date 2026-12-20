window.VL_HORIZON_GFX = {
  isNoBridgeCity: function(locId) {
    // В г. Артёме и на загородной трассе моста нет — только городской/пригородный пейзаж
    return ['artem_bus_station', 'jak_autosalon_street', 'azs_wash_street'].includes(locId);
  },

  drawGoldenBridgeReal: function(ctx, w, waterY, tod) {
    const deckY = waterY - 38;
    const p1X = w * 0.27;
    const p2X = w * 0.73;
    const pylonTopY = deckY - 96;

    // 1. Стальное пролётное полотно моста и ограждения от края до края
    ctx.fillStyle = tod === 'night' ? '#1E293B' : '#334155';
    ctx.fillRect(0, deckY, w, 7);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(0, deckY - 2, w, 2);

    // 2. Опоры-подходы на берегах
    [w * 0.08, w * 0.92].forEach(ox => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(ox - 5, deckY + 7, 10, waterY - deckY);
    });

    // 3. Два монументальных V-образных пилона Золотого моста с перемычками и огнями
    [p1X, p2X].forEach(px => {
      // Подводный ростверк-основание
      ctx.fillStyle = '#334155';
      ctx.fillRect(px - 22, waterY - 6, 44, 10);

      // Наклонные стойки V-образного пилона
      ctx.strokeStyle = tod === 'night' ? '#CBD5E1' : '#F8FAFC';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(px - 17, waterY - 4);
      ctx.lineTo(px - 4, pylonTopY);
      ctx.moveTo(px + 17, waterY - 4);
      ctx.lineTo(px + 4, pylonTopY);
      ctx.stroke();

      // Горизонтальные ригели-перемычки пилона
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px - 12, deckY - 28); ctx.lineTo(px + 12, deckY - 28);
      ctx.moveTo(px - 8, deckY - 64); ctx.lineTo(px + 8, deckY - 64);
      ctx.stroke();

      // 4. Веера стальных вант от пилона к пролёту моста
      ctx.strokeStyle = tod === 'night' ? 'rgba(224, 242, 254, 0.55)' : 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.1;
      for (let v = 1; v <= 9; v++) {
        const anchorY = pylonTopY + v * 5.5;
        const spanOff = v * 21;
        ctx.beginPath();
        ctx.moveTo(px - 4, anchorY); ctx.lineTo(px - spanOff, deckY);
        ctx.moveTo(px + 4, anchorY); ctx.lineTo(px + spanOff, deckY);
        ctx.stroke();
      }

      // Красные сигнальные огни на вершинах пилонов
      ctx.fillStyle = '#EF4444';
      ctx.beginPath(); ctx.arc(px, pylonTopY - 3, 2.5, 0, Math.PI * 2); ctx.fill();
    });

    // 5. Фонари освещения вдоль полотна моста и огоньки машин
    for (let lx = 24; lx < w - 20; lx += 38) {
      ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#E2E8F0';
      ctx.fillRect(lx, deckY - 6, 2, 4);
    }
  },
  drawBayAndCityline: function(ctx, w, horizonBaseY, season, tod, isArtyom) {
    // 1. Многослойные сопки Владивостока / Артёма без единого пробела до самой земли
    const hillBack = season === 'winter' ? '#94A3B8' : (season === 'autumn' ? '#7C2D12' : '#1E3A5F');
    const hillFront = season === 'winter' ? '#CBD5E1' : (season === 'autumn' ? '#9A3412' : '#14532D');
    if (tod === 'night') {
      ctx.fillStyle = '#090D16';
    } else {
      ctx.fillStyle = hillBack;
    }
    ctx.beginPath();
    ctx.moveTo(0, horizonBaseY);
    ctx.lineTo(0, horizonBaseY - 95);
    ctx.quadraticCurveTo(w * 0.18, horizonBaseY - 148, w * 0.38, horizonBaseY - 102);
    ctx.quadraticCurveTo(w * 0.62, horizonBaseY - 155, w * 0.84, horizonBaseY - 108);
    ctx.lineTo(w, horizonBaseY - 128);
    ctx.lineTo(w, horizonBaseY);
    ctx.closePath();
    ctx.fill();

    // Передний гребень сопок (сплошная заливка до horizonBaseY, чтобы не было голубых дыр!)
    ctx.fillStyle = tod === 'night' ? '#0F172A' : hillFront;
    ctx.beginPath();
    ctx.moveTo(0, horizonBaseY);
    ctx.lineTo(0, horizonBaseY - 62);
    ctx.quadraticCurveTo(w * 0.25, horizonBaseY - 96, w * 0.52, horizonBaseY - 68);
    ctx.quadraticCurveTo(w * 0.78, horizonBaseY - 104, w, horizonBaseY - 64);
    ctx.lineTo(w, horizonBaseY);
    ctx.closePath();
    ctx.fill();

    // 2. Городская застройка на сопках и вдоль берега
    const winCol = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#38BDF8';
    for (let bx = 18; bx < w - 40; bx += 54) {
      const bh = 32 + ((bx * 7) % 34);
      const bw = 34;
      const by = horizonBaseY - 46 - bh;
      ctx.fillStyle = tod === 'night' ? '#1E293B' : '#334155';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = winCol;
      for (let wy = by + 5; wy < by + bh - 6; wy += 7) {
        for (let wx = bx + 5; wx < bx + bw - 6; wx += 8) {
          if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 4, 4);
        }
      }
    }

    if (!isArtyom) {
      // 3. Детализированная бухта Золотой Рог с волнами, бликами, кораблём и Золотым мостом
      const waterTop = horizonBaseY - 52;
      const waterG = ctx.createLinearGradient(0, waterTop, 0, horizonBaseY);
      if (tod === 'night') {
        waterG.addColorStop(0, '#020617'); waterG.addColorStop(1, '#0C4A6E');
      } else if (tod === 'sunset') {
        waterG.addColorStop(0, '#9A3412'); waterG.addColorStop(1, '#1E3A8A');
      } else {
        waterG.addColorStop(0, '#0369A1'); waterG.addColorStop(1, '#0284C7');
      }
      ctx.fillStyle = waterG;
      ctx.fillRect(0, waterTop, w, 56);

      // Лёгкая рябь и солнечные/лунные блики на воде
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
      ctx.lineWidth = 1.2;
      for (let wy = waterTop + 8; wy < horizonBaseY - 4; wy += 9) {
        for (let wx = (wy * 13) % 60; wx < w; wx += 75) {
          ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 26, wy); ctx.stroke();
        }
      }

      // Набережная и портовые краны на противоположном берегу
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, waterTop - 5, w, 6);

      // Детализированный Золотой мост над бухтой
      this.drawGoldenBridgeReal(ctx, w, waterTop + 8, tod);
    } else {
      // В г. Артёме — сплошная городская панорама с микрорайонами, деревьями и сопками без моста
      ctx.fillStyle = season === 'winter' ? '#E2E8F0' : '#166534';
      ctx.fillRect(0, horizonBaseY - 54, w, 58);
      for (let hx = 24; hx < w - 60; hx += 95) {
        const hh = 46 + (hx % 28);
        ctx.fillStyle = '#475569';
        ctx.fillRect(hx, horizonBaseY - 54 - hh + 12, 64, hh);
        ctx.fillStyle = winCol;
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 5; c++) {
            ctx.fillRect(hx + 7 + c * 11, horizonBaseY - 54 - hh + 18 + r * 9, 6, 5);
          }
        }
      }
    }
  }
};
(function() {
  if (!window.VL_SCENE) return;

  // Перехватываем drawSkyAndAtmosphere во всех уличных локациях, чтобы убрать серые полукруги и голубые зазоры
  const origDrawSky = VL_SCENE.drawSkyAndAtmosphere.bind(VL_SCENE);
  VL_SCENE.drawSkyAndAtmosphere = function(ctx, w, h) {
    const tod = VL_WORLD.getTimeOfDay();
    const season = VL_WORLD.getSeason();
    const loc = (window.VL_STATE && VL_STATE.location) || '';

    // 1. Сплошное градиентное небо от самого верха (0) до низа экрана (h), чтобы нигде не было пустых пробелов
    const g = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    if (tod === 'day') {
      g.addColorStop(0, '#0369A1'); g.addColorStop(0.55, '#38BDF8'); g.addColorStop(1, '#BAE6FD');
    } else if (tod === 'dawn') {
      g.addColorStop(0, '#1E3A8A'); g.addColorStop(0.5, '#F472B6'); g.addColorStop(1, '#FDE68A');
    } else if (tod === 'sunset') {
      g.addColorStop(0, '#1E1B4B'); g.addColorStop(0.45, '#C2410C'); g.addColorStop(1, '#FDBA74');
    } else {
      g.addColorStop(0, '#020617'); g.addColorStop(1, '#0F172A');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 2. Звёзды и Луна ночью / Солнце днём
    if (tod === 'night') {
      this.stars.forEach(st => {
        ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * Math.sin(Date.now() * 0.003 + st.p)})`;
        ctx.fillRect(st.x * w, st.y * h * 0.65, st.s, st.s);
      });
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath(); ctx.arc(w * 0.12, h * 0.11, 18, 0, Math.PI * 2); ctx.fill();
    } else {
      const sunG = ctx.createRadialGradient(w * 0.14, h * 0.11, 6, w * 0.14, h * 0.11, 52);
      sunG.addColorStop(0, '#FEF9C3'); sunG.addColorStop(0.4, 'rgba(254,240,138,0.55)'); sunG.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = sunG;
      ctx.beginPath(); ctx.arc(w * 0.14, h * 0.11, 52, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Определяем точную линию горизонта под текущую локацию (чтобы не было зазора между водой и землёй!)
    let horizonBaseY = h * 0.66;
    if (loc === 'svetlanskaya_street' || loc === 'jak_autosalon_street') horizonBaseY = h * 0.58;
    else if (['sto_street', 'azs_wash_street', 'autorynok_street', 'impound_street', 'artem_bus_station'].includes(loc)) horizonBaseY = h * 0.64;

    const isArtyom = VL_HORIZON_GFX.isNoBridgeCity(loc);
    VL_HORIZON_GFX.drawBayAndCityline(ctx, w, horizonBaseY, season, tod, isArtyom);
  };
})();
