// home_pc_tablet_avito.js — Планшеты 1-в-1, Фарпост (продажи NPC), ПК в интерьере и Блокнот
(function() {
  if (window._homePcTabletAvitoLoaded) return;
  window._homePcTabletAvitoLoaded = true;

  function getTechState() {
    if (!window.Game) return null;
    if (!Game.techState) {
      Game.techState = {
        installedPc: null,      // { name, pcTier, hashRate, x, loc }
        miningActive: false,
        miningBalance: 0,
        streamSubs: 120,
        streamTotalEarned: 0,
        notepadNotes: [],       // { date, text }
        farpostListings: [],    // { id, item, price }
        farpostTick: 0
      };
    }
    return Game.techState;
  }

  function isAtHomeLocation() {
    const loc = Game.location || '';
    return loc === 'apartment' || loc === 'custom_house' || loc.startsWith('house_') || Game.inOwnHouse === true;
  }

  function hasPenInInventory() {
    return Array.isArray(Game.items) && Game.items.some(it =>
      it.type === 'pen' || String(it.name || '').toLowerCase().includes('ручка')
    );
  }
  function hookUseSelectedItem() {
    if (!window.Game || typeof Game.useSelectedItem !== 'function' || Game.useSelectedItem._techHooked) return;
    const origUse = Game.useSelectedItem;
    Game.useSelectedItem = function() {
      const idx = Game.invSelIdx || 0;
      const it = Array.isArray(Game.items) ? Game.items[idx] : null;
      if (it) {
        const nm = String(it.name || '').toLowerCase();

        // 1. Блокнот (требуется ручка!)
        if (it.type === 'notepad' || nm.includes('блокнот')) {
          if (!hasPenInInventory()) {
            Game.notify('🖊️ У вас нет ручки!');
            return;
          }
          window.openNotepadModal();
          return;
        }

        // 2. Размещение Домашнего ПК прямо в интерьере квартиры / дома
        if (it.type === 'home_pc' || nm.includes('офисный пк') || nm.includes('игровой пк')) {
          if (!isAtHomeLocation()) {
            Game.notify('🏠 Домашний ПК можно разместить ТОЛЬКО в квартире или построенном доме!');
            return;
          }
          const ts = getTechState();
          if (ts.installedPc) {
            Game.notify('🖥️ В комнате уже стоит ПК! Подойдите к столу, чтобы включить его.');
            return;
          }
          const c = document.querySelector('canvas');
          const placeX = typeof Game.playerX === 'number' ? Game.playerX : (c ? Math.round(c.width * 0.62) : 450);
          ts.installedPc = {
            name: it.name,
            pcTier: it.pcTier || (nm.includes('игровой') ? 'gaming' : 'office'),
            hashRate: it.hashRate || (nm.includes('игровой') ? 85 : 20),
            x: placeX,
            loc: Game.location || 'apartment'
          };
          Game.items.splice(idx, 1);
          Game.invSelIdx = Math.max(0, idx - 1);
          Game.notify('🖥️ ПК размещён в комнате! Подойдите к компьютерному столу — справа появится кнопка «ПК».');
          Game.closeModal();
          return;
        }

        // 3. Запуск Планшета
        if (it.type === 'tablet' || nm.includes('планшет') || nm.includes('ipad') || nm.includes('galaxy tab')) {
          window.openTabletInterface(it);
          return;
        }
      }
      return origUse.apply(this, arguments);
    };
    Game.useSelectedItem._techHooked = true;
  }
  function drawInstalledPcInRoom() {
    const c = document.querySelector('canvas');
    if (!c || !window.Game) return;
    const ts = getTechState();
    if (!ts || !ts.installedPc || !isAtHomeLocation()) return;

    const ctx = c.getContext('2d');
    if (!ctx) return;
    const pc = ts.installedPc;
    const x = pc.x || Math.round(c.width * 0.62);
    const y = Math.round(c.height * 0.84);
    const isGaming = pc.pcTier === 'gaming';

    ctx.save();
    ctx.translate(x, y);

    // Компьютерный стол
    ctx.fillStyle = '#334155';
    ctx.fillRect(-48, -36, 6, 36);
    ctx.fillRect(42, -36, 6, 36);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-54, -40, 108, 7, 3);
    ctx.fill();

    // Системный блок справа на столе
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(20, -68, 22, 28);
    ctx.fillStyle = isGaming ? '#ec4899' : '#38bdf8';
    ctx.fillRect(23, -64, 3, 20);
    if (ts.miningActive) {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(36, -63, 2.5, 0, Math.PI * 2); ctx.fill();
    }

    // Широкий монитор на подставке
    ctx.fillStyle = '#475569';
    ctx.fillRect(-14, -46, 8, 6);
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(-36, -74, 52, 30, 4);
    ctx.fill();
    ctx.fillStyle = isGaming ? '#312e81' : '#0369a1';
    ctx.fillRect(-33, -71, 46, 24);

    // Клавиатура и мышь
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-28, -42, 28, 2.5);
    ctx.fillRect(5, -42, 7, 2.5);

    ctx.restore();
  }

  function pcRenderLoop() {
    drawInstalledPcInRoom();
    requestAnimationFrame(pcRenderLoop);
  }
  requestAnimationFrame(pcRenderLoop);
  window.openNotepadModal = function() {
    if (!hasPenInInventory()) { Game.notify('🖊️ У вас нет ручки!'); return; }
    const ts = getTechState();
    const notesHtml = ts.notepadNotes.length
      ? ts.notepadNotes.map((n, i) => `
          <div style="background:#fef9c3;color:#1e293b;padding:7px 9px;border-radius:6px;margin-bottom:6px;border-left:4px solid #ca8a04;font-size:12px;">
            <div style="display:flex;justify-content:space-between;font-size:10px;color:#854d0e;font-weight:bold;">
              <span>📅 ${n.date}</span>
              <span onclick="window._delNote(${i})" style="cursor:pointer;color:#dc2626;">✕ Удалить</span>
            </div>
            <div style="margin-top:3px;white-space:pre-wrap;">${n.text}</div>
          </div>
        `).join('')
      : `<div style="color:#94a3b8;font-size:12px;text-align:center;padding:10px;">Заметок пока нет. Напишите первую ниже!</div>`;

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#1e293b;padding:12px;border-radius:12px;border:2px solid #eab308;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;color:#fde047;">📓 Личный блокнот (Ручка 🖊️)</span>
          <button onclick="Game.closeModal()" style="padding:4px 8px;border-radius:6px;border:none;background:#475569;color:#fff;cursor:pointer;">✕</button>
        </div>
        <div style="max-height:170px;overflow-y:auto;margin-bottom:8px;">${notesHtml}</div>
        <textarea id="notepad-new-text" rows="2" placeholder="Введите текст заметки..."
          style="width:100%;box-sizing:border-box;padding:7px;border-radius:7px;border:1px solid #ca8a04;background:#0f172a;color:#fff;font-size:12px;"></textarea>
        <button onclick="window._saveNewNote()" style="margin-top:6px;width:100%;padding:8px;border-radius:7px;border:none;background:#ca8a04;color:#fff;font-weight:bold;cursor:pointer;">✍️ Записать в блокнот</button>
      </div>
    `);
  };

  window._saveNewNote = function() {
    const inp = document.getElementById('notepad-new-text');
    const txt = inp ? inp.value.trim() : '';
    if (!txt) return;
    const dt = `${String(Game.day || 1).padStart(2, '0')}.${String(Game.month || 1).padStart(2, '0')}.${Game.year || 2025}`;
    getTechState().notepadNotes.unshift({ date: dt, text: txt });
    Game.notify('✍️ Запись сохранена в блокнот!');
    window.openNotepadModal();
  };
  window._delNote = function(idx) { getTechState().notepadNotes.splice(idx, 1); window.openNotepadModal(); };

  window.openFarpostSellPortal = function() {
    const ts = getTechState();
    const sellable = (Game.items || []).map((it, idx) => ({ it, idx })).filter(x => x.it && x.it.type !== 'doc');
    const invOptions = sellable.map(x => `<option value="${x.idx}">${x.it.icon || '📦'} ${x.it.name}</option>`).join('');

    const activeHtml = ts.farpostListings.length
      ? ts.farpostListings.map((l, i) => `
          <div style="background:#1e293b;padding:7px 9px;border-radius:7px;margin-bottom:5px;display:flex;justify-content:space-between;align-items:center;font-size:12px;">
            <div>${l.item.icon || '📦'} <b>${l.item.name}</b><br><span style="color:#4ade80;">Цена: ${l.price} ₽</span> • <span style="color:#94a3b8;">Опубликовано на FarPost.ru</span></div>
            <button onclick="window._cancelFarpostLot(${i})" style="padding:4px 8px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-size:11px;cursor:pointer;">Снять</button>
          </div>
        `).join('')
      : `<div style="color:#94a3b8;font-size:12px;padding:6px 0;">У вас нет активных объявлений на Фарпосте.</div>`;

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #f97316;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;font-size:15px;color:#fb923c;">🟠 Фарпост (FarPost.ru • Владивосток)</span>
          <button onclick="Game.closeModal()" style="padding:4px 8px;border-radius:6px;border:none;background:#334155;color:#fff;cursor:pointer;">✕</button>
        </div>
        <div style="background:#1e293b;padding:9px;border-radius:8px;margin-bottom:10px;">
          <div style="font-size:12px;font-weight:bold;margin-bottom:5px;">Подать объявление о продаже вещи:</div>
          ${sellable.length ? `
            <select id="fp-sell-idx" style="width:100%;padding:6px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #f97316;margin-bottom:6px;font-size:12px;">${invOptions}</select>
            <div style="display:flex;gap:6px;">
              <input id="fp-sell-price" type="number" min="50" max="500000" value="1500" placeholder="Цена в ₽"
                style="flex:1;padding:6px 8px;border-radius:6px;background:#0f172a;color:#4ade80;border:1px solid #f97316;font-weight:bold;">
              <button onclick="window._postFarpostLot()" style="padding:6px 12px;border-radius:6px;border:none;background:#ea580c;color:#fff;font-weight:bold;cursor:pointer;">Опубликовать</button>
            </div>
          ` : `<div style="font-size:11px;color:#94a3b8;">В инвентаре нет вещей для продажи (документы продавать нельзя).</div>`}
        </div>
        <div style="font-size:12px;font-weight:bold;color:#cbd5e1;margin-bottom:4px;">Мои лоты на Фарпосте (покупают жители Владивостока):</div>
        <div style="max-height:140px;overflow-y:auto;">${activeHtml}</div>
      </div>
    `);
  };
  window._postFarpostLot = function() {
    const sel = document.getElementById('fp-sell-idx');
    const prInp = document.getElementById('fp-sell-price');
    if (!sel || !prInp) return;
    const idx = Number(sel.value);
    const price = Math.max(50, Math.round(Number(prInp.value) || 500));
    const it = Game.items[idx];
    if (!it || it.type === 'doc') return;
    Game.items.splice(idx, 1);
    getTechState().farpostListings.push({ id: 'fp_' + Date.now(), item: it, price });
    Game.notify(`🟠 Лот «${it.name}» за ${price} ₽ опубликован на Фарпосте!`);
    window.openFarpostSellPortal();
  };

  window._cancelFarpostLot = function(lotIdx) {
    const ts = getTechState();
    const lot = ts.farpostListings[lotIdx];
    if (!lot) return;
    ts.farpostListings.splice(lotIdx, 1);
    Game.items.push(lot.item);
    Game.notify('📦 Лот снят с Фарпоста и возвращён в инвентарь.');
    window.openFarpostSellPortal();
  };

  window.openHomePcDesktop = function() {
    const ts = getTechState();
    if (!ts.installedPc) return;
    const isGaming = ts.installedPc.pcTier === 'gaming';

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:linear-gradient(135deg,#0f172a,#1e1b4b);padding:12px;border-radius:12px;border:2px solid #38bdf8;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:7px;margin-bottom:10px;">
          <div>
            <div style="font-weight:900;font-size:14px;color:#38bdf8;">🖥️ ${ts.installedPc.name}</div>
            <div style="font-size:10px;color:#94a3b8;">${isGaming ? 'Игровая сборка (RTX)' : 'Офисный ПК'} • Майнинг: ${ts.miningActive ? '🟢 ВКЛ' : '⚪ ВЫКЛ'}</div>
          </div>
          <div style="display:flex;gap:5px;">
            <button onclick="window._packHomePcToInv()" style="padding:4px 8px;border-radius:6px;border:none;background:#475569;color:#fff;font-size:11px;cursor:pointer;">📦 Убрать в сумку</button>
            <button onclick="Game.closeModal()" style="padding:4px 8px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          <button onclick="window.openWbMarketplace('catalog')" style="padding:10px 5px;border-radius:8px;border:none;background:#7e22ce;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🟣 Wildberries</button>
          <button onclick="window.openFarpostSellPortal()" style="padding:10px 5px;border-radius:8px;border:none;background:#ea580c;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🟠 Фарпост (Продажа)</button>
          <button onclick="window.openGeometryDashGame(1)" style="padding:10px 5px;border-radius:8px;border:none;background:#eab308;color:#0f172a;font-weight:900;font-size:12px;cursor:pointer;">🟨 Geometry Dash</button>
          <button onclick="window.openPcMiningApp()" style="padding:10px 5px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">⛏️ Майнинг</button>
          <button onclick="window.openPcStreamingApp()" style="padding:10px 5px;border-radius:8px;border:none;background:#e11d48;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🎥 Стриминг</button>
          <button onclick="if(Game.openLaptop) Game.openLaptop(null);" style="padding:10px 5px;border-radius:8px;border:none;background:#334155;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🌐 Браузер / РЖД</button>
        </div>
      </div>
    `);
  };

  window._packHomePcToInv = function() {
    const ts = getTechState();
    if (!ts.installedPc) return;
    ts.miningActive = false;
    Game.items.push({
      id: 'pc_' + Date.now(), name: ts.installedPc.name, icon: '🖥️',
      type: 'home_pc', pcTier: ts.installedPc.pcTier, hashRate: ts.installedPc.hashRate,
      desc: 'Домашний ПК (размещение только в квартире или доме)'
    });
    ts.installedPc = null;
    Game.notify('📦 Домашний ПК убран со стола обратно в инвентарь.');
    Game.closeModal();
  };
  window.openPcMiningApp = function() {
    const ts = getTechState();
    const rate = ts.installedPc ? (ts.installedPc.hashRate || 20) : 20;
    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #22c55e;">
        <h3 style="margin:0 0 6px;color:#4ade80;">⛏️ Крипто-Майнинг (VL Miner)</h3>
        <div style="background:#1e293b;padding:10px;border-radius:8px;font-size:13px;line-height:1.6;margin-bottom:10px;">
          <div>⚡ Мощность видеокарты: <b>${rate} MH/s</b></div>
          <div>💰 Намайнено: <b style="color:#4ade80;">${Math.floor(ts.miningBalance)} ₽</b></div>
          <div style="color:#fbbf24;font-size:11px;margin-top:4px;">⚠️ Активный майнинг увеличивает счёт за электричество в квитанции ЖКХ!</div>
        </div>
        <div style="display:flex;gap:8px;margin-bottom:8px;">
          <button onclick="window._togglePcMining()" style="flex:1;padding:9px;border-radius:8px;border:none;background:${ts.miningActive ? '#dc2626' : '#16a34a'};color:#fff;font-weight:bold;cursor:pointer;">
            ${ts.miningActive ? '⏹️ Выключить' : '▶️ Запустить'}
          </button>
          <button onclick="window._withdrawMining()" style="flex:1;padding:9px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">💳 Вывести на карту</button>
        </div>
        <button onclick="window.openHomePcDesktop()" style="width:100%;padding:7px;border-radius:7px;border:none;background:#334155;color:#fff;cursor:pointer;">← На рабочий стол</button>
      </div>
    `);
  };

  window._togglePcMining = function() { const ts = getTechState(); ts.miningActive = !ts.miningActive; window.openPcMiningApp(); };
  window._withdrawMining = function() {
    const ts = getTechState();
    const sum = Math.floor(ts.miningBalance);
    if (sum < 50) { Game.notify('⚠️ Минимальный вывод — 50 ₽.'); return; }
    ts.miningBalance -= sum;
    Game.money = (Game.money || 0) + sum;
    Game.notify(`💰 Выведено с майнинга: +${sum} ₽!`);
    window.openPcMiningApp();
  };

  window.openPcStreamingApp = function() {
    const ts = getTechState();
    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #e11d48;">
        <h3 style="margin:0 0 6px;color:#fb7185;">🎥 Стриминг (VK Play Live / Twitch)</h3>
        <div style="background:#1e293b;padding:10px;border-radius:8px;font-size:13px;line-height:1.6;margin-bottom:10px;">
          <div>👥 Подписчики: <b>${ts.streamSubs} чел.</b></div>
          <div>💸 Заработано донатами: <b style="color:#4ade80;">${ts.streamTotalEarned} ₽</b></div>
        </div>
        <button onclick="window._runPcStream()" style="width:100%;padding:10px;border-radius:8px;border:none;background:#e11d48;color:#fff;font-weight:bold;cursor:pointer;margin-bottom:7px;">🔴 Запустить стрим (2 ч., -15 бодрости)</button>
        <button onclick="window.openHomePcDesktop()" style="width:100%;padding:7px;border-radius:7px;border:none;background:#334155;color:#fff;cursor:pointer;">← На рабочий стол</button>
      </div>
    `);
  };

  window._runPcStream = function() {
    const ts = getTechState();
    const mult = (ts.installedPc && ts.installedPc.pcTier === 'gaming') ? 2.2 : 1.0;
    const newSubs = Math.round((15 + Math.random() * 35) * mult);
    const donate = Math.round((250 + ts.streamSubs * 0.6 + Math.random() * 400) * mult);
    ts.streamSubs += newSubs; ts.streamTotalEarned += donate;
    Game.money = (Game.money || 0) + donate;
    Game.hour = ((Game.hour || 12) + 2) % 24;
    if (typeof Game.energy === 'number') Game.energy = Math.max(5, Game.energy - 15);
    Game.notify(`🎥 Стрим завершён! +${newSubs} подписчиков, донаты: +${donate} ₽!`);
    window.openPcStreamingApp();
  };
  window.openGeometryDashGame = function(levelNum) {
    const lvl = levelNum || 1;
    Game.openModal(`
      <div style="font-family:sans-serif;color:#fff;background:#0f172a;padding:10px;border-radius:12px;border:2px solid #eab308;text-align:center;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <b style="color:#fde047;">🟨 Geometry Dash • Уровень ${lvl} (Лёгкий)</b>
          <div>
            <button onclick="window.openGeometryDashGame(1)" style="padding:3px 7px;border-radius:5px;border:none;background:#334155;color:#fff;font-size:11px;cursor:pointer;">Ур.1</button>
            <button onclick="window.openGeometryDashGame(2)" style="padding:3px 7px;border-radius:5px;border:none;background:#334155;color:#fff;font-size:11px;cursor:pointer;">Ур.2</button>
            <button onclick="Game.closeModal()" style="padding:3px 7px;border-radius:5px;border:none;background:#dc2626;color:#fff;font-size:11px;cursor:pointer;">✕</button>
          </div>
        </div>
        <canvas id="gd-canvas" width="360" height="150" style="background:#1e1b4b;border-radius:8px;border:1px solid #6366f1;cursor:pointer;"></canvas>
        <div style="font-size:11px;color:#cbd5e1;margin-top:5px;">Кликайте по экрану игры, чтобы прыгать через шипы!</div>
      </div>
    `);

    setTimeout(function() {
      const c = document.getElementById('gd-canvas');
      if (!c) return;
      const g = c.getContext('2d');
      let py = 106, vy = 0, dist = 0, alive = true, won = false;
      const goal = lvl === 1 ? 900 : 1250;
      const spikes = lvl === 1 ? [280, 520, 740] :;
      c.onclick = function() { if (py >= 106 && alive) vy = -10.5; };

      const loopId = setInterval(function() {
        if (!document.getElementById('gd-canvas')) { clearInterval(loopId); return; }
        g.fillStyle = lvl === 1 ? '#1e1b4b' : '#14532d';
        g.fillRect(0, 0, 360, 150);
        g.fillStyle = '#38bdf8';
        g.fillRect(0, 130, 360, 20);

        if (alive && !won) {
          dist += (lvl === 1 ? 4.2 : 5.0);
          py += vy; vy += 0.65;
          if (py >= 106) { py = 106; vy = 0; }
          if (dist >= goal) {
            won = true;
            Game.money = (Game.money || 0) + 150;
            Game.notify(`🏆 Уровень ${lvl} Geometry Dash пройден! +150 ₽`);
          }
        }
        g.fillStyle = '#facc15'; g.fillRect(50, py, 24, 24);
        spikes.forEach(sx => {
          const rx = sx - dist + 50;
          if (rx > -20 && rx < 380) {
            g.fillStyle = '#ef4444';
            g.beginPath(); g.moveTo(rx, 130); g.lineTo(rx + 10, 110); g.lineTo(rx + 20, 130); g.closePath(); g.fill();
            if (alive && !won && rx < 70 && rx + 16 > 52 && py + 22 > 112) alive = false;
          }
        });
        g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif';
        g.fillText(`Прогресс: ${Math.min(100, Math.round((dist / goal) * 100))}%`, 10, 20);
        if (!alive) { g.fillStyle = '#f87171'; g.fillText('💥 Столкновение! Нажмите Ур.1 / Ур.2 заново', 65, 75); }
        if (won) { g.fillStyle = '#4ade80'; g.fillText('🎉 УРОВЕНЬ ПРОЙДЕН! (+150 ₽)', 90, 75); }
      }, 25);
    }, 50);
  };
  window._openPhoneAppFromTablet = function(appId, subTab) {
    if (typeof Game.openPhone === 'function') {
      Game.openPhone(true);
      if (typeof Game.setPhoneScreen === 'function') {
        Game.setPhoneScreen(appId, subTab);
      }
    }
  };

  window.openTabletInterface = function(tabItem) {
    const title = (tabItem && tabItem.name) || 'Планшет PadOS';
    const hr = String(Game.hour || 12).padStart(2, '0');
    const mn = String(Game.minute || 0).padStart(2, '0');
    const dt = `${String(Game.day || 1).padStart(2, '0')}.${String(Game.month || 1).padStart(2, '0')}.${Game.year || 2025}`;

    const apps = [
      { ic: '📞', name: 'Звонки', bg: '#16a34a', fn: "window._openPhoneAppFromTablet('phone')" },
      { ic: '💬', name: 'СМС', bg: '#0284c7', fn: "window._openPhoneAppFromTablet('sms')" },
      { ic: '💳', name: 'ДВБанк', bg: '#1d4ed8', fn: "window._openPhoneAppFromTablet('bank')" },
      { ic: '🏛️', name: 'Госуслуги', bg: '#2563eb', fn: "window._openPhoneAppFromTablet('gosuslugi','docs')" },
      { ic: '⛅', name: 'Погода', bg: '#0ea5e9', fn: "window._openPhoneAppFromTablet('weather')" },
      { ic: '🚆', name: 'РЖД', bg: '#dc2626', fn: "window._openPhoneAppFromTablet('rzd')" },
      { ic: '🟣', name: 'Wildberries', bg: '#9333ea', fn: "window.openWbMarketplace('catalog')" },
      { ic: '🟠', name: 'Фарпост', bg: '#ea580c', fn: "window.openFarpostSellPortal()" },
      { ic: '🎵', name: 'Я.Музыка', bg: '#eab308', fn: "window.openYandexMusicApp()" },
      { ic: '🟨', name: 'Geom.Dash', bg: '#ca8a04', fn: "window.openGeometryDashGame(1)" },
      { ic: '🪙', name: 'Кликер +25₽', bg: '#059669', fn: "Game.money=(Game.money||0)+25;Game.notify('🪙 Мини-игра на планшете: +25 ₽');" },
      { ic: '🎲', name: 'Кости 50/50', bg: '#7c3aed', fn: "window._tabletDiceGame()" }
    ];

    const gridHtml = apps.map(a => `
      <div onclick="${a.fn}" style="display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;">
        <div style="width:46px;height:46px;border-radius:12px;background:${a.bg};display:flex;align-items:center;justify-content:center;font-size:21px;box-shadow:0 3px 10px rgba(0,0,0,0.4);">${a.ic}</div>
        <div style="font-size:10px;color:#f8fafc;font-weight:600;text-align:center;">${a.name}</div>
      </div>
    `).join('');

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#020617;padding:10px;border-radius:18px;border:4px solid #475569;width:440px;max-width:95vw;box-shadow:0 12px 35px rgba(0,0,0,0.85);">
        <div style="display:flex;justify-content:space-between;align-items:center;background:#0f172a;padding:5px 10px;border-radius:10px;margin-bottom:10px;font-size:11px;color:#94a3b8;">
          <span>📱 <b>${title}</b> • Wi-Fi 5G</span>
          <span>🕒 ${hr}:${mn} (${dt}) • 🔋 94%</span>
          <button onclick="Game.closeModal()" style="padding:2px 8px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a,#312e81);padding:14px 10px;border-radius:12px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;">
          ${gridHtml}
        </div>
      </div>
    `);
  };

  window._tabletDiceGame = function() {
    if ((Game.money || 0) < 100) { Game.notify('❌ Для ставки в кости нужно минимум 100 ₽'); return; }
    if (Math.random() < 0.5) { Game.money += 100; Game.notify('🎲 Победа в кости на планшете! +100 ₽'); }
    else { Game.money -= 100; Game.notify('🎲 Не повезло в кости! -100 ₽'); }
  };
  setInterval(function() {
    if (!window.Game) return;
    hookUseSelectedItem();
    const ts = getTechState();

    // 1. Кнопка «🖥️ ПК» справа появляется ТОЛЬКО когда игрок подошёл к столу с ПК в квартире/доме
    const panel = document.getElementById('panel') || document.getElementById('side-panel');
    if (panel) {
      let pcBtn = document.getElementById('btn-home-pc-desk');
      const px = typeof Game.playerX === 'number' ? Game.playerX : (ts.installedPc ? ts.installedPc.x : 0);
      const nearPc = isAtHomeLocation() && ts.installedPc && Math.abs(px - ts.installedPc.x) <= 95;

      if (nearPc) {
        if (!pcBtn) {
          pcBtn = document.createElement('div');
          pcBtn.id = 'btn-home-pc-desk';
          pcBtn.className = 'neon-item';
          pcBtn.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;margin:4px auto;user-select:none;';
          pcBtn.innerHTML = '<div style="width:36px;height:36px;border-radius:50%;border:2px solid #38bdf8;background:rgba(15,23,42,0.85);display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 0 8px rgba(56,189,248,0.5);">🖥️</div><div style="font-size:10px;color:#e2e8f0;margin-top:2px;font-weight:600;">ПК</div>';
          pcBtn.onclick = function(e) { e.stopPropagation(); window.openHomePcDesktop(); };
          panel.appendChild(pcBtn);
        }
      } else if (pcBtn) {
        pcBtn.remove();
      }
    }

    // 2. Тик майнинга (доход + увеличение счёта за электричество в ЖКХ)
    if (ts.miningActive && ts.installedPc) {
      const gain = (ts.installedPc.hashRate || 20) * 0.08;
      ts.miningBalance += gain;
      Game.extraElectricBill = (Game.extraElectricBill || 0) + gain * 0.35;
    }

    // 3. Покупка лотов на Фарпосте (FarPost.ru) жителями Владивостока (NPC)
    if (ts.farpostListings.length) {
      ts.farpostTick++;
      if (ts.farpostTick >= 40 && Math.random() < 0.35) {
        ts.farpostTick = 0;
        const lot = ts.farpostListings.shift();
        Game.money = (Game.money || 0) + lot.price;
        if (Array.isArray(Game.sms)) {
          Game.sms.unshift({
            sender: 'FarPost.ru (Сделка)',
            text: `Покупатель из г. Владивостока оплатил ваш товар «${lot.item.name}». На счёт ДВБанка зачислено +${lot.price} ₽!`,
            unread: true
          });
        }
        Game.notify(`🟠 Ваш лот «${lot.item.name}» купили на Фарпосте за +${lot.price} ₽!`);
      }
    }
  }, 400);
})();
