(function() {
  function detectColor(item, fallback) {
    if (!item || typeof item !== 'object') return fallback;
    if (item.color) return item.color;
    const n = String(item.name || '').toLowerCase();
    if (n.includes('чёрн') || n.includes('черн')) return '#111827';
    if (n.includes('бел')) return '#f8fafc';
    if (n.includes('сер')) return '#64748b';
    if (n.includes('син')) return '#1d4ed8';
    if (n.includes('голуб')) return '#38bdf8';
    if (n.includes('красн')) return '#dc2626';
    if (n.includes('зел')) return '#15803d';
    if (n.includes('жёлт') || n.includes('желт')) return '#eab308';
    if (n.includes('оранж')) return '#ea580c';
    if (n.includes('фиолет')) return '#7c3aed';
    if (n.includes('розов')) return '#ec4899';
    if (n.includes('коричн') || n.includes('беж')) return '#78350f';
    return fallback;
  }

   window.drawCharacter = function(x, y) {
    if (Game.normalizeOutfit) Game.normalizeOutfit();
    const o = Object.assign({}, Game.outfit || {});
    if (Game.smp && Game.smp.onDuty) {
      o.body = { name: 'Куртка СМП РФ', style: 'smp', color: '#0284c7', isSmpUniform: true };
      o.legs = { name: 'Брюки СМП РФ', style: 'smp', color: '#0369a1', isSmpUniform: true };
    }

    ctx.save();
    ctx.translate(x, y);

    // Плашка имени
    ctx.fillStyle = 'rgba(15,23,42,0.82)';
    rRect(-54, -108, 108, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Дёса Барбарис', 0, -94);

    // Ноги (штаны / шорты)
    ctx.fillStyle = o.legs ? detectColor(o.legs, '#1e3a8a') : '#f1c27d';
    ctx.fillRect(-11, -34, 9, 26);
    ctx.fillRect(2, -34, 9, 26);

    // Обувь
    ctx.fillStyle = o.shoes ? detectColor(o.shoes, '#111827') : '#e0ac69';
    ctx.fillRect(-13, -8, 12, 8);
    ctx.fillRect(1, -8, 12, 8);

    // Тело (куртка / худи / футболка)
    const bodyCol = o.body ? detectColor(o.body, '#dc2626') : '#facc15';
    ctx.fillStyle = bodyCol;
    rRect(-15, -66, 30, 34, 6);
    ctx.fill();

        // Деталь стиля (форма СМП РФ / sport / classic)
    if (o.body && typeof o.body === 'object') {
      const st = String(o.body.style || o.body.name || '').toLowerCase();
      if (o.body.isSmpUniform || st.includes('смп')) {
        // Тёмно-синие плечи, светоотражающие полосы и красный крест СМП РФ
        ctx.fillStyle = '#1e3a8a';
        rRect(-15, -66, 30, 9, 4);
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(-15, -44, 30, 3);
        ctx.fillRect(-14, -55, 2.5, 11);
        ctx.fillRect(11.5, -55, 2.5, 11);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(4, -55, 2.5, 7);
        ctx.fillRect(2, -52.8, 6.5, 2.5);
      } else if (st.includes('sport') || st.includes('спорт') || st.includes('адидас')) {
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(-14, -58, 3, 20);
        ctx.fillRect(11, -58, 3, 20);
      } else if (st.includes('classic') || st.includes('классик') || st.includes('пиджак')) {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.moveTo(-4, -66); ctx.lineTo(4, -66); ctx.lineTo(0, -52); ctx.closePath(); ctx.fill();
      }
    }

    // Голова и волосы
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath();
    ctx.arc(0, -76, 11, 0, Math.PI * 2);
    ctx.fill();

    if (o.head) {
      ctx.fillStyle = detectColor(o.head, '#334155');
      ctx.beginPath();
      ctx.arc(0, -79, 11.5, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(-11.5, -80, 23, 5);
    } else {
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.arc(0, -80, 10.5, Math.PI, 0);
      ctx.fill();
    }

    ctx.restore();
  };
})();
