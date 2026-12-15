// smp_scene_visuals.js — Отрисовка кареты СМП и пациента (сидящего/лежащего) на вызове
(function() {
  if (window._smpVisualsLoaded) return;
  window._smpVisualsLoaded = true;

  function drawAmbulanceVan(ctx, x, y, timeMs) {
    ctx.save();
    ctx.translate(x, y);

    // Тень под машиной
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 98, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Кузов кареты СМП (белый)
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-92, -68, 184, 58, [10, 18, 4, 4]);
    ctx.fill();
    ctx.stroke();

    // Красная светоотражающая полоса и крест
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-91, -40, 182, 11);
    ctx.fillRect(-35, -60, 8, 24);
    ctx.fillRect(-43, -52, 24, 8);

    // Надпись СКОРАЯ ПОМОЩЬ 03
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('СКОРАЯ ПОМОЩЬ', -12, -50);
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 13px sans-serif';
    ctx.fillText('03', 66, -48);

    // Лобовое и боковое стекло кабины
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(45, -63, 40, 20, [3, 12, 2, 2]);
    ctx.fill();

    // Мигалки на крыше (синяя и красная)
    const flash = Math.floor(timeMs / 220) % 2 === 0;
    ctx.fillStyle = flash ? '#2563eb' : '#93c5fd';
    ctx.fillRect(-10, -76, 16, 8);
    ctx.fillStyle = !flash ? '#ef4444' : '#fca5a5';
    ctx.fillRect(10, -76, 16, 8);

    if (flash) {
      ctx.fillStyle = 'rgba(59,130,246,0.28)';
      ctx.beginPath();
      ctx.arc(-2, -72, 24, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(239,68,68,0.28)';
      ctx.beginPath();
      ctx.arc(18, -72, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Колёса
    [-55, 58].forEach(wx => {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(wx, -8, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(wx, -8, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }
  function drawPatientNpc(ctx, x, y, call, savedState, timeMs) {
    ctx.save();
    ctx.translate(x, y);

    const isCritical = !!(call && call.critical);
    const pulse = Math.sin(timeMs / 250) * 3;

    if (savedState) {
      // Пациент стоит на ногах после оказания помощи
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.fillRect(-8, -28, 7, 28);
      ctx.fillRect(1, -28, 7, 28);
      ctx.fillStyle = '#0d9488';
      ctx.beginPath();
      ctx.roundRect(-11, -56, 22, 30, 5);
      ctx.fill();
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(0, -67, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(15,23,42,0.85)';
      ctx.beginPath();
      ctx.roundRect(-62, -102, 124, 22, 8);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🙏 Спасибо, доктор!', 0, -87);
    } else if (isCritical) {
      // Лежащий пациент без сознания (клиническая смерть -> СЛР)
      ctx.fillStyle = 'rgba(239,68,68,0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 46 + pulse, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ноги и туловище горизонтально
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(6, -10, 32, 10);
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.roundRect(-24, -13, 32, 13, 5);
      ctx.fill();
      // Голова на земле
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(-32, -7, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(127,29,29,0.92)';
      ctx.beginPath();
      ctx.roundRect(-78, -46, 156, 22, 8);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠️ БЕЗ СОЗНАНИЯ — СЛР!', 0, -31);
    } else {
      // Сидящий пациент на бордюре / земле (обычный вызов)
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 3, 24, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Согнутые ноги
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-16, -8, 26, 9);
      ctx.fillRect(6, -16, 9, 17);
      // Сидящее туловище
      ctx.fillStyle = '#6366f1';
      ctx.beginPath();
      ctx.roundRect(-18, -36, 20, 28, 6);
      ctx.fill();
      // Голова, наклонённая вперёд
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(-6, -45 + pulse * 0.4, 9.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(15,23,42,0.88)';
      ctx.beginPath();
      ctx.roundRect(-68, -80, 136, 22, 8);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🤒 Плохо... Помогите!', 0, -65);
    }

    ctx.restore();
  }
  let lastSavedCall = null;
  let savedUntil = 0;

  // Перехват завершения вызова, чтобы показать вставшего пациента на 4 секунды
  function wrapSmpFinish() {
    if (typeof window._smpGivePill === 'function' && !window._smpGivePill._visWrapped) {
      const origPill = window._smpGivePill;
      window._smpGivePill = function() {
        if (Game.smp && Game.smp.activeCall) {
          lastSavedCall = Object.assign({}, Game.smp.activeCall);
          savedUntil = Date.now() + 4500;
        }
        origPill.apply(this, arguments);
      };
      window._smpGivePill._visWrapped = true;
    }
  }

  function renderSmpOverlay() {
    wrapSmpFinish();
    const c = document.querySelector('canvas');
    if (!c || !window.Game || !Game.smp) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const smp = Game.smp;
    const loc = Game.location || '';
    const isIndoors = !!Game.isIndoors;
    const w = c.width;
    const h = c.height;
    const groundY = Math.round(h * 0.84);
    const now = Date.now();

    // 1. Если игрок на смене СМП на улице — рисуем карету СМП на заднем плане
    if (smp.onDuty && !isIndoors) {
      const vanX = Math.max(120, Math.round(w * 0.24));
      drawAmbulanceVan(ctx, vanX, groundY - 4, now);
    }

    // 2. Если есть активный вызов на текущей локации — рисуем сидящего или лежащего пациента
    if (smp.onDuty && smp.activeCall && smp.activeCall.locId === loc && !isIndoors) {
      const npcX = Math.min(w - 95, Math.round(w * 0.72));
      drawPatientNpc(ctx, npcX, groundY + 4, smp.activeCall, false, now);
    } else if (lastSavedCall && lastSavedCall.locId === loc && now < savedUntil && !isIndoors) {
      const npcX = Math.min(w - 95, Math.round(w * 0.72));
      drawPatientNpc(ctx, npcX, groundY + 4, lastSavedCall, true, now);
    }
  }

  // Встраиваемся в главный цикл отрисовки через requestAnimationFrame
  function loop() {
    renderSmpOverlay();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
