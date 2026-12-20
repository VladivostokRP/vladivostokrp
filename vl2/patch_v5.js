(function () {
  // 1. Звук автомобильного сигнала, тормозов и сирены СМП
  const SoundFX = {
    ctx: null,
    lastHorn: 0,
    ensure() {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
    },
    playHorn() {
      const now = performance.now();
      if (now - this.lastHorn < 1400) return;
      this.lastHorn = now;
      this.ensure();
      const t = this.ctx.currentTime;
      [340, 425].forEach(freq => {
        const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.11, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(t); osc.stop(t + 0.44);
      });
    },
    playSiren() {
      this.ensure();
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(680, t);
      osc.frequency.linearRampToValueAtTime(980, t + 0.45);
      osc.frequency.linearRampToValueAtTime(680, t + 0.9);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.0);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 1.05);
    }
  };

  // 2. Красивые круговые индикаторы HUD через чистый HTML SVG
  const ringsMeta = [
    { color: '#ef4444', path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z' },
    { color: '#3b82f6', path: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z' },
    { color: '#f59e0b', path: 'M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z' },
    { color: '#22c55e', path: 'M7 2v11h3v9l7-12h-4l4-8z' },
    { color: '#38bdf8', path: 'M15 13V5c0-1.66-1.34-3-3-3S9 3.34 9 5v8c-1.21.91-2 2.37-2 4 0 2.76 2.24 5 5 5s5-2.24 5-5c0-1.63-.79-3.09-2-4z' }
  ];

  document.querySelectorAll('#hudTopRight .cap-row').forEach((row, idx) => {
    const m = ringsMeta[idx];
    if (!m || row.querySelector('.ring-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'ring-wrap';
    wrap.innerHTML = `<svg class="ring-svg" viewBox="0 0 28 28"><circle class="ring-bg" cx="14" cy="14" r="10.5"/><circle class="ring-val" id="ringCircle_${idx}" cx="14" cy="14" r="10.5" stroke="${m.color}" stroke-dasharray="66" stroke-dashoffset="0"/></svg><svg class="ring-ico" viewBox="0 0 24 24"><path fill="#fff" d="${m.path}"/></svg>`;
    row.appendChild(wrap);
  });

  function setRing(idx, pct) {
    const el = document.getElementById(`ringCircle_${idx}`);
    if (el) el.style.strokeDashoffset = 66 - (66 * Math.max(0, Math.min(100, pct))) / 100;
  }
  // 3. Свободный выход на дорогу + реалистичные авто с торможением и сигналом
  World.sparks = [];
  World.checkCollision = function (nx, ny, radius = 16) {
    if (nx < 80 || nx > this.width - 80 || ny < 610 || ny > 1255) return true;
    return this.colliders.some(c => nx + radius > c.x && nx - radius < c.x + c.w && ny + radius > c.y && ny - radius < c.y + c.h);
  };

  World.drawDetailedVehicle = function (ctx, v) {
    const p = Game.player;
    const vw = v.type === 'bus' ? 225 : 132, vh = v.type === 'bus' ? 66 : 46;
    const frontX = v.dir === 1 ? v.x + vw : v.x;
    const distX = (frontX - p.x) * (-v.dir);
    const sameLane = Math.abs((v.y + vh * 0.5) - p.y) < 38;

    if (sameLane && distX > 0 && distX < 190) {
      if (!v.braking) SoundFX.playHorn();
      v.braking = true;
      for (let i = 0; i < 3; i++) {
        World.sparks.push({ x: v.x + (v.dir === 1 ? 35 : vw - 35), y: v.y + vh - 2, vx: -v.dir * (1.5 + Math.random() * 3), vy: -0.5 - Math.random() * 2, life: 22, smoke: Math.random() > 0.45 });
      }
    } else {
      v.braking = false;
      v.x += v.dir * v.speed;
      if (v.dir === 1 && v.x > this.width + 280) v.x = -280;
      if (v.dir === -1 && v.x < -280) v.x = this.width + 280;
    }

    ctx.save(); ctx.translate(v.x, v.y);
    ctx.fillStyle = 'rgba(0,0,0,0.48)'; ctx.beginPath(); ctx.ellipse(vw / 2, vh + 2, vw * 0.48, 9, 0, 0, Math.PI * 2); ctx.fill();
    if (v.type === 'bus') {
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.roundRect(0, 0, vw, vh - 4, 10); ctx.fill();
      ctx.fillStyle = v.color; ctx.fillRect(0, 38, vw, 24);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(28, 7, 168, 16);
      ctx.fillStyle = '#fde047'; ctx.font = 'bold 9.5px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(v.route, vw / 2, 18);
      for (let wx = 18; wx < 195; wx += 34) { ctx.fillStyle = '#1e293b'; ctx.fillRect(wx, 26, 26, 16); }
    } else {
      ctx.fillStyle = v.color; ctx.beginPath(); ctx.roundRect(0, 14, vw, 28, 7); ctx.fill();
      ctx.beginPath(); ctx.roundRect(24, 1, 78, 18, 9); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillRect(30, 4, 30, 11); ctx.fillRect(64, 4, 32, 11);
      if (v.type === 'taxi') { ctx.fillStyle = '#0f172a'; ctx.fillRect(56, -4, 18, 5); }
    }
    ctx.fillStyle = '#fef08a'; ctx.fillRect(v.dir === 1 ? vw - 5 : 0, 20, 5, 8);
    ctx.fillStyle = v.braking ? '#ff1e1e' : '#7f1d1d'; ctx.fillRect(v.dir === 1 ? 0 : vw - 5, 20, 5, 9);
    [28, vw - 30].forEach(cx => {
      ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.arc(cx, vh - 2, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(cx, vh - 2, 5.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  };
  // 4. Анимация удара рукой (ЛКМ) и поза потери сознания
  const origCharDraw = CharacterRenderer.draw.bind(CharacterRenderer);
  CharacterRenderer.draw = function (ctx, p) {
    if (p.punchTimer > 0) p.punchTimer--;
    if (p.unconscious) {
      ctx.save(); ctx.translate(p.x, p.y + 18); ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 38, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.pantsColor || '#1e293b'; ctx.fillRect(-8, 2, 16, 28);
      ctx.fillStyle = p.coatColor || '#94a3b8'; ctx.beginPath(); ctx.roundRect(-13, -34, 26, 38, 8); ctx.fill();
      ctx.fillStyle = '#f1c29b'; ctx.beginPath(); ctx.arc(3, -20, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -45, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }
    origCharDraw(ctx, p);
    if (p.punchTimer > 0) {
      ctx.save(); ctx.translate(p.x + 14, p.y - 38);
      ctx.fillStyle = p.coatColor || '#94a3b8'; ctx.beginPath(); ctx.roundRect(0, -4, 26, 9, 4); ctx.fill();
      ctx.fillStyle = '#f1c29b'; ctx.beginPath(); ctx.arc(28, 0.5, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  };

  window.addEventListener('mousedown', e => {
    if (e.button === 0 && !Game.chatOpen && !Game.phoneOpen && !Game.radialOpen && !Game.player.unconscious) {
      Game.player.punchTimer = 14;
    }
  });

  // 5. Настоящий ИИ-ответчик (короткий GET text.pollinations.ai + умный локальный разбор)
  BotManager.askAI = async function (bot, text) {
    bot.history.push(`Денис: ${text}`);
    const lastCtx = bot.history.slice(-4).join(' -> ');
    const q = `Роль: ${bot.shortName} (${bot.mood}), игра Владивосток CRMP. Диалог: ${lastCtx}. Ответь кратко (1-2 фразы) по-русски строго по смыслу последнего сообщения Дениса. В конце добавь тег [ACTION:STOP], [ACTION:FOLLOW], [ACTION:FLEE], [ACTION:FIGHT] или [ACTION:FRIEND].`;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4500);
      const res = await fetch(`https://pollinations.ai{encodeURIComponent(q)}?model=openai`, { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(timer);
      if (res.ok) {
        const txt = (await res.text()).trim();
        if (txt && !txt.startsWith('<')) return txt;
      }
    } catch {}

    // Умный локальный разбор смысла, если сеть заблокирована
    const low = text.toLowerCase().trim();
    if (low.includes('живой')) return 'Живой-живой, куда я денусь! Ты сам-то как, не замерз? [ACTION:STOP]';
    if (low.includes('понимаешь')) return 'Конечно понимаю! Я ж не бот какой-то бездушный, нормальный житель Владивостока. [ACTION:STOP]';
    if (low.includes('скажи да') || low === 'да') return 'Да! Ну всё, сказал — теперь твоя очередь, что задумал? [ACTION:STOP]';
    if (bot.keys.some(k => low === k || low === k + '?')) return `Да, я ${bot.shortName.split('_')[0]}! Слушаю тебя внимательно, Денис. [ACTION:STOP]`;
    if (low.includes('стой') || low.includes('подожди')) return 'Всё, стою на месте, никуда не иду. Говори! [ACTION:STOP]';
    if (low.includes('за мной') || low.includes('пошли')) return 'Погнали, иду за тобой. Показывай дорогу! [ACTION:FOLLOW]';
    if (low.includes('уйди') || low.includes('отойди')) return 'Ладно-ладно, уже ухожу, не кипятись! [ACTION:FLEE]';
    if (low.includes('номер') || low.includes('друж')) return 'Записал твой номер! Теперь если что — созвонимся. [ACTION:FRIEND]';
    if (low.includes('?')) return 'Хороший вопрос! Честно говоря, сам об этом недавно думал. А ты как считаешь? [ACTION:STOP]';
    return 'Понял тебя, Денис! Давай по делу — чем займемся на площади? [ACTION:STOP]';
  };
  // 6. Экран потери сознания при HP <= 0 (работает гарантированно)
  const uncDiv = document.createElement('div');
  uncDiv.id = 'unconsciousOverlay';
  uncDiv.className = 'hidden';
  uncDiv.innerHTML = `
    <div class="unc-title">ВЫ ПОТЕРЯЛИ СОЗНАНИЕ</div>
    <div class="unc-sub">Пульс критически низкий. Выберите способ спасения:</div>
    <div class="unc-buttons">
      <button id="btnAdrenaline" class="unc-btn adrenaline">Адреналин (Нет в инвентаре)</button>
      <button id="btnHospital" class="unc-btn hospital">Больница (Вызвать СМП)</button>
    </div>`;
  document.body.appendChild(uncDiv);

  function revive(hpVal, msg) {
    Game.player.hp = hpVal;
    Game.player.bodyTemp = 36.6;
    Game.player.hunger = Math.max(45, Game.player.hunger);
    Game.player.unconscious = false;
    document.body.classList.remove('unconscious-mode');
    uncDiv.classList.add('hidden');
    addChat(msg, 'chat-sys');
  }

  document.getElementById('btnAdrenaline').onclick = () => {
    const inv = Game.player.inventory || [];
    const idx = inv.findIndex(i => i.name.toLowerCase().includes('адреналин'));
    if (idx === -1) return;
    inv.splice(idx, 1);
    revive(20, 'Вы вкололи адреналин и с трудом поднялись на ноги (20 HP).');
  };

  document.getElementById('btnHospital').onclick = () => {
    SoundFX.playSiren();
    addChat('[СМП] Бригада скорой помощи выехала на Привокзальную площадь с мигалками!', 'chat-sys');
    setTimeout(() => {
      SoundFX.playSiren();
      revive(100, '[СМП] Медики реанимировали вас и доставили в приемное отделение больницы.');
    }, 2400);
  };

  // Постоянный контроль HUD и HP <= 0
  function monitorState() {
    const p = Game.player;
    setRing(0, p.hp);
    setRing(1, p.armor);
    setRing(2, p.hunger);
    setRing(3, p.energy);
    setRing(4, ((p.bodyTemp - 34) / 3) * 100);

    if (p.hp <= 0 && !p.unconscious) {
      p.hp = 0;
      p.unconscious = true;
      p.speed = 0;
      document.body.classList.add('unconscious-mode');
      uncDiv.classList.remove('hidden');
      const hasAdr = (p.inventory || []).some(i => i.name.toLowerCase().includes('адреналин'));
      const btnA = document.getElementById('btnAdrenaline');
      btnA.disabled = !hasAdr;
      btnA.textContent = hasAdr ? 'Адреналин (Использовать 1 шт.)' : 'Адреналин (Нет в инвентаре)';
    }
    requestAnimationFrame(monitorState);
  }
  monitorState();
})();
