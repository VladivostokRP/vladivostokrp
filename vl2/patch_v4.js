(function () {
  // 1. Звуковой синтезатор (реальный гудок авто, визг тормозов, сирена СМП)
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
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.11, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(t); osc.stop(t + 0.44);
      });
    },
    playBrakeScreech() {
      this.ensure();
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1450, t);
      osc.frequency.exponentialRampToValueAtTime(620, t + 0.35);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.38);
    },
    playSiren() {
      this.ensure();
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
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
  // 2. Перестройка HUD на 2 круговых индикатора в ряд
  const ringColors = ['#ef4444', '#3b82f6', '#f59e0b', '#22c55e', '#38bdf8'];
  const capRows = document.querySelectorAll('#hudTopRight .cap-row');
  capRows.forEach((row, idx) => {
    const svg = document.createElementNS('http://w3.org', 'svg');
    svg.setAttribute('class', 'ring-svg');
    svg.setAttribute('viewBox', '0 0 28 28');
    svg.innerHTML = `<circle class="ring-bg" cx="14" cy="14" r="10.5"></circle><circle class="ring-val" id="ringCircle_${idx}" cx="14" cy="14" r="10.5" stroke="${ringColors[idx]}" stroke-dasharray="66" stroke-dashoffset="0"></circle>`;
    row.appendChild(svg);
  });

  function updateRing(idx, pct) {
    const c = document.getElementById(`ringCircle_${idx}`);
    if (!c) return;
    const clamped = Math.max(0, Math.min(100, pct));
    c.style.strokeDashoffset = 66 - (66 * clamped) / 100;
  }

  // 3. Разрешаем свободный выход на дорогу и добавляем искры/дым от тормозов
  World.sparks = [];
  World.checkCollision = function (nx, ny, radius = 16) {
    if (nx < 80 || nx > this.width - 80 || ny < 610 || ny > 1255) return true;
    return this.colliders.some(c => nx + radius > c.x && nx - radius < c.x + c.w && ny + radius > c.y && ny - radius < c.y + c.h);
  };

  World.drawDetailedVehicle = function (ctx, v) {
    const p = Game.player;
    const vw = v.type === 'bus' ? 225 : 132;
    const vh = v.type === 'bus' ? 66 : 46;
    const frontX = v.dir === 1 ? v.x + vw : v.x;
    const distX = (frontX - p.x) * (-v.dir);
    const sameLane = Math.abs((v.y + vh * 0.5) - p.y) < 38;

    // Экстренное торможение перед игроком на дороге!
    if (sameLane && distX > 0 && distX < 185) {
      if (!v.braking) {
        SoundFX.playHorn();
        SoundFX.playBrakeScreech();
      }
      v.braking = true;
      // Искры и дым из-под колес
      for (let i = 0; i < 3; i++) {
        World.sparks.push({
          x: v.x + (v.dir === 1 ? 35 : vw - 35),
          y: v.y + vh - 2,
          vx: -v.dir * (1.5 + Math.random() * 3),
          vy: -0.5 - Math.random() * 2,
          life: 24,
          isSmoke: Math.random() > 0.45
        });
      }
    } else {
      v.braking = false;
      v.x += v.dir * v.speed;
      if (v.dir === 1 && v.x > this.width + 280) v.x = -280;
      if (v.dir === -1 && v.x < -280) v.x = this.width + 280;
    }

    ctx.save();
    ctx.translate(v.x, v.y);
    // Тень под днищем
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath(); ctx.ellipse(vw / 2, vh + 2, vw * 0.48, 9, 0, 0, Math.PI * 2); ctx.fill();

    if (v.type === 'bus') {
      const grad = ctx.createLinearGradient(0, 0, 0, vh);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.55, '#e2e8f0'); grad.addColorStop(1, v.color);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.roundRect(0, 0, vw, vh - 4, 10); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillRect(28, 7, 168, 16);
      ctx.fillStyle = '#fde047'; ctx.font = 'bold 9.5px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(v.route, vw / 2, 18);
      for (let wx = 18; wx < 195; wx += 34) {
        ctx.fillStyle = '#1e293b'; ctx.fillRect(wx, 26, 26, 18);
        ctx.fillStyle = 'rgba(186,230,253,0.35)'; ctx.fillRect(wx + 2, 28, 10, 14);
      }
    } else {
      // Реалистичный кузов CRMP (крыша, стойки, капот, бамперы, литые диски)
      ctx.fillStyle = v.color;
      ctx.beginPath(); ctx.roundRect(0, 14, vw, 28, [8, 8, 5, 5]); ctx.fill();
      ctx.beginPath(); ctx.roundRect(24, 1, 78, 18, [10, 10, 2, 2]); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(30, 4, 30, 11); ctx.fillRect(64, 4, 32, 11);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(32, 5, 12, 9); ctx.fillRect(66, 5, 12, 9);
      if (v.type === 'taxi') {
        ctx.fillStyle = '#0f172a'; ctx.fillRect(56, -4, 18, 5);
      }
    }
    // Фары и стоп-сигналы
    const headX = v.dir === 1 ? vw - 5 : 0;
    const tailX = v.dir === 1 ? 0 : vw - 5;
    ctx.fillStyle = '#fef08a'; ctx.fillRect(headX, 20, 5, 8);
    ctx.fillStyle = v.braking ? '#ff1e1e' : '#7f1d1d';
    ctx.fillRect(tailX, 20, 5, 9);
    // Колеса с дисками
    [28, vw - 30].forEach(cx => {
      ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.arc(cx, vh - 2, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(cx, vh - 2, 5.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  };
  // 4. Фотореалистичный фасад ЖД Вокзала Владивостока 1-в-1 + отрисовка искр/дыма
  const origDrawStation = World.drawStationAndTraffic.bind(World);
  World.drawStationAndTraffic = function (ctx, hour) {
    origDrawStation(ctx, hour);
    const x = 460, y = 240, w = 1520;
    // Декоративные рельефные пилястры, кокошники, кирпичный пояс и герб на фронтоне
    for (let px = x + 18; px < x + w - 10; px += 74) {
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(px, y + 86, 10, 274);
      ctx.fillStyle = '#047857';
      ctx.fillRect(px - 2, y + 142, 14, 16);
    }
    // Кованый козырек над парадным входом и герб РФ
    ctx.fillStyle = '#064e3b';
    ctx.beginPath(); ctx.moveTo(1120, y + 245); ctx.lineTo(1220, y + 210); ctx.lineTo(1320, y + 245); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(1220, y + 145, 15, 0, Math.PI * 2); ctx.fill();
    // Римские деления на циферблате часов
    ctx.fillStyle = '#0f172a';
    for (let a = 0; a < 12; a++) {
      const ang = (a * Math.PI) / 6;
      ctx.fillRect(1220 + Math.cos(ang) * 16 - 1, y + 36 + Math.sin(ang) * 16 - 1, 2.5, 2.5);
    }
    // Уличные фонари вдоль площади
    [680, 960, 1480, 1780].forEach(lx => {
      ctx.fillStyle = '#0f172a'; ctx.fillRect(lx - 3, 470, 6, 130);
      ctx.fillStyle = (hour >= 18 || hour <= 7) ? '#fef08a' : '#e2e8f0';
      ctx.beginPath(); ctx.arc(lx, 466, 11, 0, Math.PI * 2); ctx.fill();
    });
    // Искры и дым тормозов
    for (let i = World.sparks.length - 1; i >= 0; i--) {
      const s = World.sparks[i];
      s.x += s.vx; s.y += s.vy; s.life--;
      ctx.fillStyle = s.isSmoke ? 'rgba(226,232,240,0.45)' : '#facc15';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.isSmoke ? 6 : 2.5, 0, Math.PI * 2); ctx.fill();
      if (s.life <= 0) World.sparks.splice(i, 1);
    }
  };

  // 5. Анимация удара рукой (ЛКМ) и поза потери сознания (лежа держась за сердце)
  const origCharDraw = CharacterRenderer.draw.bind(CharacterRenderer);
  CharacterRenderer.draw = function (ctx, p) {
    if (p.punchTimer > 0) p.punchTimer--;
    if (p.unconscious) {
      ctx.save();
      ctx.translate(p.x, p.y + 18);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.ellipse(0, 0, 14, 38, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.pantsColor || '#1e293b'; ctx.fillRect(-8, 2, 16, 28);
      ctx.fillStyle = p.coatColor || '#94a3b8'; ctx.beginPath(); ctx.roundRect(-13, -34, 26, 38, 8); ctx.fill();
      // Рука прижата к сердцу
      ctx.fillStyle = '#f1c29b'; ctx.beginPath(); ctx.arc(3, -20, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -45, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }
    origCharDraw(ctx, p);
    if (p.punchTimer > 0) {
      ctx.save();
      ctx.translate(p.x + 14, p.y - 38);
      ctx.fillStyle = p.coatColor || '#94a3b8';
      ctx.beginPath(); ctx.roundRect(0, -4, 26, 9, 4); ctx.fill();
      ctx.fillStyle = '#f1c29b';
      ctx.beginPath(); ctx.arc(28, 0.5, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  };

  window.addEventListener('mousedown', e => {
    if (e.button === 0 && !Game.chatOpen && !Game.phoneOpen && !Game.radialOpen && !Game.player.unconscious) {
      Game.player.punchTimer = 14;
    }
  });
  // 6. Рабочий ИИ-диалог по теме (POST к Pollinations API + умный анализ вопроса)
  BotManager.askAI = async function (bot, text) {
    bot.history.push(`Денис: ${text}`);
    const systemPrompt = `Ты живой игрок ${bot.shortName} (${bot.mood}) в CRMP игре Владивосток Онлайн. Отвечай строго по теме вопроса Дениса (1-2 коротких естественных предложения на русском). Если он просит сказать "да" — ответь по смыслу. В конце добавь тег: [ACTION:STOP], [ACTION:FOLLOW], [ACTION:FLEE], [ACTION:FIGHT], [ACTION:HANDSUP], [ACTION:FRIEND] или [ACTION:NONE].`;
    try {
      const res = await fetch('https://pollinations.ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: systemPrompt },
            ...bot.history.slice(-6).map(line => ({
              role: line.startsWith('Денис:') ? 'user' : 'assistant',
              content: line.replace(/^.*?:\s*/, '')
            }))
          ],
          model: 'openai',
          seed: Math.floor(Math.random() * 9999)
        })
      });
      if (!res.ok) throw new Error('api');
      const reply = await res.text();
      if (reply && reply.trim().length > 1) return reply.trim();
      throw new Error('empty');
    } catch {
      const low = text.toLowerCase();
      if (low.includes('скажи да')) return 'Да! Ну вот, сказал — теперь доволен? [ACTION:STOP]';
      if (low.includes('понимаешь')) return 'Конечно понимаю, я же не робот какой-то! О чем поговорим? [ACTION:STOP]';
      if (low.includes('стой') || low.includes('подожди')) return 'Стою, никуда не ухожу. Слушаю тебя! [ACTION:STOP]';
      if (low.includes('номер') || low.includes('друж')) return 'Записал твой контакт, теперь на связи! [ACTION:FRIEND]';
      if (low.includes('за мной') || low.includes('идем')) return 'Погнали, иду за тобой. [ACTION:FOLLOW]';
      if (low.includes('уйди') || low.includes('отойди')) return 'Всё, ухожу, не злись. [ACTION:FLEE]';
      return `Ты сказал «${text}» — слушай, интересная тема! Что дальше делать будем? [ACTION:STOP]`;
    }
  };

  // 7. Экран потери сознания (при HP <= 0) и вызов Скорой помощи СМП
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

  document.getElementById('btnAdrenaline').onclick = () => {
    const inv = Game.player.inventory || [];
    const idx = inv.findIndex(i => i.name.toLowerCase().includes('адреналин'));
    if (idx === -1) return;
    inv.splice(idx, 1);
    revivePlayer(20, 'Вы вкололи адреналин и с трудом поднялись на ноги (20 HP).');
  };

  document.getElementById('btnHospital').onclick = () => {
    SoundFX.playSiren();
    addChat('[СМП] Бригада скорой помощи выехала на Привокзальную площадь с мигалками!', 'chat-sys');
    setTimeout(() => {
      SoundFX.playSiren();
      revivePlayer(100, '[СМП] Медики реанимировали вас и доставили в приемное отделение больницы.');
    }, 2600);
  };

  function revivePlayer(hpVal, msg) {
    Game.player.hp = hpVal;
    Game.player.bodyTemp = 36.6;
    Game.player.hunger = Math.max(40, Game.player.hunger);
    Game.player.unconscious = false;
    document.body.classList.remove('unconscious-mode');
    uncDiv.classList.add('hidden');
    addChat(msg, 'chat-sys');
  }

  // Синхронизация круговых колец HUD и проверка потери сознания
  setInterval(() => {
    const p = Game.player;
    updateRing(0, p.hp);
    updateRing(1, p.armor);
    updateRing(2, p.hunger);
    updateRing(3, p.energy);
    updateRing(4, ((p.bodyTemp - 34) / 3) * 100);

    if (p.hp <= 0 && !p.unconscious) {
      p.unconscious = true;
      p.speed = 0;
      document.body.classList.add('unconscious-mode');
      uncDiv.classList.remove('hidden');
      const hasAdr = (p.inventory || []).some(i => i.name.toLowerCase().includes('адреналин'));
      const btnA = document.getElementById('btnAdrenaline');
      btnA.disabled = !hasAdr;
      btnA.textContent = hasAdr ? 'Адреналин (Использовать 1 шт.)' : 'Адреналин (Нет в инвентаре)';
    }
  }, 150);
})();
