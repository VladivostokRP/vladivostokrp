// home_pc_tablet_avito.js — Домашний ПК, Планшеты, Продажи на Авито NPC и Блокнот с Ручкой
(function() {
  if (window._homePcTabletAvitoLoaded) return;
  window._homePcTabletAvitoLoaded = true;

  function getTechState() {
    if (!window.Game) return null;
    if (!Game.techState) {
      Game.techState = {
        installedPc: null,      // { name, pcTier, hashRate }
        miningActive: false,
        miningBalance: 0,
        streamSubs: 120,
        streamTotalEarned: 0,
        notepadNotes: [],       // { date, text }
        avitoListings: [],      // { id, item, price, postedHour }
        avitoTick: 0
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
        // 1. Блокнот (требуется ручка!)
        if (it.type === 'notepad' || String(it.name || '').toLowerCase().includes('блокнот')) {
          if (!hasPenInInventory()) {
            Game.notify('🖊️ У вас нет ручки!');
            return;
          }
          window.openNotepadModal();
          return;
        }
        // 2. Домашний ПК (установка ТОЛЬКО в квартире или построенном доме)
        if (it.type === 'home_pc') {
          if (!isAtHomeLocation()) {
            Game.notify('🏠 Домашний ПК можно установить ТОЛЬКО в квартире или построенном доме!');
            return;
          }
          const ts = getTechState();
          if (ts.installedPc) {
            Game.notify('🖥️ У вас уже установлен домашний ПК! Подойдите к столу или откройте его.');
            window.openHomePcDesktop();
            return;
          }
          ts.installedPc = { name: it.name, pcTier: it.pcTier || 'office', hashRate: it.hashRate || 20 };
          Game.items.splice(idx, 1);
          Game.invSelIdx = Math.max(0, idx - 1);
          Game.notify('🖥️ ' + ts.installedPc.name + ' успешно установлен дома!');
          Game.closeModal();
          return;
        }
        // 3. Планшет
        if (it.type === 'tablet') {
          window.openTabletInterface(it);
          return;
        }
      }
      return origUse.apply(this, arguments);
    };
    Game.useSelectedItem._techHooked = true;
  }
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
          <span style="font-weight:900;color:#fde047;">📓 Личный блокнот (Ручка активна 🖊️)</span>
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
    const ts = getTechState();
    const dt = `${String(Game.day || 1).padStart(2, '0')}.${String(Game.month || 1).padStart(2, '0')}.${Game.year || 2025}`;
    ts.notepadNotes.unshift({ date: dt, text: txt });
    Game.notify('✍️ Запись сохранена в блокнот!');
    window.openNotepadModal();
  };

  window._delNote = function(idx) {
    getTechState().notepadNotes.splice(idx, 1);
    window.openNotepadModal();
  };
  window.openAvitoSellPortal = function() {
    const ts = getTechState();
    const sellable = (Game.items || []).map((it, idx) => ({ it, idx })).filter(x => x.it && x.it.type !== 'doc');

    const invOptions = sellable.map(x =>
      `<option value="${x.idx}">${x.it.icon || '📦'} ${x.it.name}</option>`
    ).join('');

    const activeHtml = ts.avitoListings.length
      ? ts.avitoListings.map((l, i) => `
          <div style="background:#1e293b;padding:7px 9px;border-radius:7px;margin-bottom:5px;display:flex;justify-content:space-between;align-items:center;font-size:12px;">
            <div>${l.item.icon || '📦'} <b>${l.item.name}</b><br><span style="color:#4ade80;">Цена: ${l.price} ₽</span> • <span style="color:#94a3b8;">Ждёт покупателя NPC</span></div>
            <button onclick="window._cancelAvitoLot(${i})" style="padding:4px 8px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-size:11px;cursor:pointer;">Снять</button>
          </div>
        `).join('')
      : `<div style="color:#94a3b8;font-size:12px;padding:6px 0;">У вас нет активных объявлений на Авито.</div>`;

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #0ea5e9;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;font-size:15px;color:#38bdf8;">🅰️ Авито Владивосток — Мои продажи</span>
          <button onclick="Game.closeModal()" style="padding:4px 8px;border-radius:6px;border:none;background:#334155;color:#fff;cursor:pointer;">✕</button>
        </div>
        <div style="background:#1e293b;padding:9px;border-radius:8px;margin-bottom:10px;">
          <div style="font-size:12px;font-weight:bold;margin-bottom:5px;">Выставить вещь из инвентаря:</div>
          ${sellable.length ? `
            <select id="avito-sell-idx" style="width:100%;padding:6px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #38bdf8;margin-bottom:6px;font-size:12px;">${invOptions}</select>
            <div style="display:flex;gap:6px;">
              <input id="avito-sell-price" type="number" min="50" max="500000" value="1500" placeholder="Цена в ₽"
                style="flex:1;padding:6px 8px;border-radius:6px;background:#0f172a;color:#4ade80;border:1px solid #38bdf8;font-weight:bold;">
              <button onclick="window._postAvitoLot()" style="padding:6px 12px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">Разместить</button>
            </div>
          ` : `<div style="font-size:11px;color:#94a3b8;">В инвентаре нет вещей для продажи (документы продавать нельзя).</div>`}
        </div>
        <div style="font-size:12px;font-weight:bold;color:#cbd5e1;margin-bottom:4px;">Активные лоты (NPC-покупатели просматривают):</div>
        <div style="max-height:140px;overflow-y:auto;">${activeHtml}</div>
      </div>
    `);
  };

  window._postAvitoLot = function() {
    const sel = document.getElementById('avito-sell-idx');
    const prInp = document.getElementById('avito-sell-price');
    if (!sel || !prInp) return;
    const idx = Number(sel.value);
    const price = Math.max(50, Math.round(Number(prInp.value) || 500));
    const it = Game.items[idx];
    if (!it || it.type === 'doc') return;
    Game.items.splice(idx, 1);
    getTechState().avitoListings.push({ id: 'lot_' + Date.now(), item: it, price });
    Game.notify(`🅰️ Объявление «${it.name}» за ${price} ₽ опубликовано на Авито!`);
    window.openAvitoSellPortal();
  };

  window._cancelAvitoLot = function(lotIdx) {
    const ts = getTechState();
    const lot = ts.avitoListings[lotIdx];
    if (!lot) return;
    ts.avitoListings.splice(lotIdx, 1);
    Game.items.push(lot.item);
    Game.notify('📦 Товар снят с Авито и возвращён в инвентарь.');
    window.openAvitoSellPortal();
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
            <div style="font-size:10px;color:#94a3b8;">Режим: ${isGaming ? 'Игровая станция (RTX)' : 'Офисный ПК'} • Майнинг: ${ts.miningActive ? '🟢 ВКЛ' : '⚪ ВЫКЛ'}</div>
          </div>
          <div style="display:flex;gap:5px;">
            <button onclick="window._packHomePcToInv()" style="padding:4px 8px;border-radius:6px;border:none;background:#475569;color:#fff;font-size:11px;cursor:pointer;">📦 Убрать в сумку</button>
            <button onclick="Game.closeModal()" style="padding:4px 8px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          <button onclick="window.openWbMarketplace('catalog')" style="padding:10px 5px;border-radius:8px;border:none;background:#7e22ce;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🟣 Wildberries</button>
          <button onclick="window.openAvitoSellPortal()" style="padding:10px 5px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🅰️ Авито (Продажа)</button>
          <button onclick="window.openGeometryDashGame()" style="padding:10px 5px;border-radius:8px;border:none;background:#eab308;color:#0f172a;font-weight:900;font-size:12px;cursor:pointer;">🟨 Geometry Dash</button>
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
      desc: 'Домашний ПК (установка только в квартире или доме)'
    });
    ts.installedPc = null;
    Game.notify('📦 Домашний ПК упакован обратно в инвентарь.');
    Game.closeModal();
  };
  window.openPcMiningApp = function() {
    const ts = getTechState();
    const rate = ts.installedPc ? (ts.installedPc.hashRate || 20) : 20;
    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #22c55e;">
        <h3 style="margin:0 0 6px;color:#4ade80;">⛏️ Крипто-Майнинг (NiceHash VL)</h3>
        <div style="background:#1e293b;padding:10px;border-radius:8px;font-size:13px;line-height:1.6;margin-bottom:10px;">
          <div>⚡ Мощность фермы: <b>${rate} MH/s</b></div>
          <div>💰 Намайнено на балансе: <b style="color:#4ade80;">${Math.floor(ts.miningBalance)} ₽</b></div>
          <div style="color:#fbbf24;font-size:11px;margin-top:4px;">⚠️ Внимание: активный майнинг увеличивает счёт за электричество в квитанции ЖКХ!</div>
        </div>
        <div style="display:flex;gap:8px;margin-bottom:8px;">
          <button onclick="window._togglePcMining()" style="flex:1;padding:9px;border-radius:8px;border:none;background:${ts.miningActive ? '#dc2626' : '#16a34a'};color:#fff;font-weight:bold;cursor:pointer;">
            ${ts.miningActive ? '⏹️ Остановить майнинг' : '▶️ Запустить майнинг'}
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
    if (sum < 50) { Game.notify('⚠️ Минимальный вывод с майнинга — 50 ₽.'); return; }
    ts.miningBalance -= sum;
    Game.money = (Game.money || 0) + sum;
    Game.notify(`💰 Выведено с майнинга: +${sum} ₽!`);
    window.openPcMiningApp();
  };

  window.openPcStreamingApp = function() {
    const ts = getTechState();
    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #e11d48;">
        <h3 style="margin:0 0 6px;color:#fb7185;">🎥 Стриминг-платформа (Twitch / VK Play)</h3>
        <div style="background:#1e293b;padding:10px;border-radius:8px;font-size:13px;line-height:1.6;margin-bottom:10px;">
          <div>👥 Подписчики канала: <b>${ts.streamSubs} чел.</b></div>
          <div>💸 Всего заработано донатами: <b style="color:#4ade80;">${ts.streamTotalEarned} ₽</b></div>
        </div>
        <button onclick="window._runPcStream()" style="width:100%;padding:10px;border-radius:8px;border:none;background:#e11d48;color:#fff;font-weight:bold;cursor:pointer;margin-bottom:7px;">🔴 Запустить стрим (2 часа, -15 бодрости)</button>
        <button onclick="window.openHomePcDesktop()" style="width:100%;padding:7px;border-radius:7px;border:none;background:#334155;color:#fff;cursor:pointer;">← На рабочий стол</button>
      </div>
    `);
  };

  window._runPcStream = function() {
    const ts = getTechState();
    const mult = (ts.installedPc && ts.installedPc.pcTier === 'gaming') ? 2.2 : 1.0;
    const newSubs = Math.round((15 + Math.random() * 35) * mult);
    const donate = Math.round((250 + ts.streamSubs * 0.6 + Math.random() * 400) * mult);
    ts.streamSubs += newSubs;
    ts.streamTotalEarned += donate;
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
            <button onclick="window.openHomePcDesktop()" style="padding:3px 7px;border-radius:5px;border:none;background:#dc2626;color:#fff;font-size:11px;cursor:pointer;">✕</button>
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
            Game.notify(`🏆 Уровень ${lvl} Geometry Dash пройден! Бонус: +150 ₽`);
          }
        }

        // Кубик игрока
        g.fillStyle = '#facc15';
        g.fillRect(50, py, 24, 24);
        g.strokeStyle = '#0f172a';
        g.strokeRect(50, py, 24, 24);

        // Шипы
        spikes.forEach(sx => {
          const rx = sx - dist + 50;
          if (rx > -20 && rx < 380) {
            g.fillStyle = '#ef4444';
            g.beginPath(); g.moveTo(rx, 130); g.lineTo(rx + 10, 110); g.lineTo(rx + 20, 130); g.closePath(); g.fill();
            if (alive && !won && rx < 70 && rx + 16 > 52 && py + 22 > 112) alive = false;
          }
        });

        g.fillStyle = '#fff';
        g.font = 'bold 12px sans-serif';
        g.fillText(`Прогресс: ${Math.min(100, Math.round((dist / goal) * 100))}%`, 10, 20);
        if (!alive) { g.fillStyle = '#f87171'; g.fillText('💥 Столкновение! Нажмите Ур.1 / Ур.2 заново', 65, 75); }
        if (won) { g.fillStyle = '#4ade80'; g.fillText('🎉 УРОВЕНЬ ПРОЙДЕН! (+150 ₽)', 90, 75); }
      }, 25);
    }, 50);
  };
  window.openTabletInterface = function(tabItem) {
    const title = (tabItem && tabItem.name) || 'Планшет PadOS';
    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:14px;border:3px solid #64748b;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span style="font-weight:bold;font-size:13px;color:#38bdf8;">📱 ${title} • ${String(Game.hour||12).padStart(2,'0')}:${String(Game.minute||0).padStart(2,'0')}</span>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;font-size:11px;">
          <div onclick="if(Game.openPhone){Game.openPhone(true);if(Game.setPhoneScreen)Game.setPhoneScreen('sms');}" style="background:#1e293b;padding:8px;border-radius:9px;cursor:pointer;">💬<br>СМС</div>
          <div onclick="if(Game.openPhone){Game.openPhone(true);if(Game.setPhoneScreen)Game.setPhoneScreen('bank');}" style="background:#1e293b;padding:8px;border-radius:9px;cursor:pointer;">💳<br>ДВБанк</div>
          <div onclick="if(Game.openPhone){Game.openPhone(true);if(Game.setPhoneScreen)Game.setPhoneScreen('gosuslugi','docs');}" style="background:#1e293b;padding:8px;border-radius:9px;cursor:pointer;">🏛️<br>Госуслуги</div>
          <div onclick="window.openWbMarketplace('catalog')" style="background:#1e293b;padding:8px;border-radius:9px;cursor:pointer;">🟣<br>Wildberries</div>
          <div onclick="window.openAvitoSellPortal()" style="background:#1e293b;padding:8px;border-radius:9px;cursor:pointer;">🅰️<br>Авито</div>
          <div onclick="if(Game.openPhone){Game.openPhone(true);if(Game.setPhoneScreen)Game.setPhoneScreen('weather');}" style="background:#1e293b;padding:8px;border-radius:9px;cursor:pointer;">⛅<br>Погода</div>
          <div onclick="window.openGeometryDashGame(1)" style="background:#1e293b;padding:8px;border-radius:9px;cursor:pointer;">🟨<br>Geom.Dash</div>
          <div onclick="Game.money=(Game.money||0)+25;Game.notify('🪙 Мини-игра «Кликер»: +25 ₽');" style="background:#1e293b;padding:8px;border-radius:9px;cursor:pointer;">🪙<br>Кликер +25₽</div>
        </div>
      </div>
    `);
  };

  setInterval(function() {
    if (!window.Game) return;
    hookUseSelectedItem();
    const ts = getTechState();

    // 1. Кнопка «Домашний ПК» на панели, если игрок в квартире/доме и ПК установлен
    const panel = document.getElementById('panel') || document.getElementById('side-panel');
    if (panel) {
      let pcBtn = document.getElementById('btn-home-pc-desk');
      if (isAtHomeLocation() && ts.installedPc) {
        if (!pcBtn) {
          pcBtn = document.createElement('div');
          pcBtn.id = 'btn-home-pc-desk';
          pcBtn.className = 'neon-item';
          pcBtn.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;margin:4px auto;user-select:none;';
          pcBtn.innerHTML = '<div style="width:36px;height:36px;border-radius:50%;border:2px solid #38bdf8;background:rgba(15,23,42,0.85);display:flex;align-items:center;justify-content:center;font-size:17px;">🖥️</div><div style="font-size:10px;color:#e2e8f0;margin-top:2px;font-weight:600;">Мой ПК</div>';
          pcBtn.onclick = function(e) { e.stopPropagation(); window.openHomePcDesktop(); };
          panel.appendChild(pcBtn);
        }
      } else if (pcBtn) {
        pcBtn.remove();
      }
    }

    // 2. Тик майнинга (доход + увеличение счёта за электричество ЖКХ)
    if (ts.miningActive && ts.installedPc) {
      const gain = (ts.installedPc.hashRate || 20) * 0.08;
      ts.miningBalance += gain;
      Game.extraElectricBill = (Game.extraElectricBill || 0) + gain * 0.35;
    }

    // 3. Покупка лотов Авито NPC-покупателями
    if (ts.avitoListings.length) {
      ts.avitoTick++;
      if (ts.avitoTick >= 45 && Math.random() < 0.35) {
        ts.avitoTick = 0;
        const lot = ts.avitoListings.shift();
        Game.money = (Game.money || 0) + lot.price;
        if (Array.isArray(Game.sms)) {
          Game.sms.unshift({ sender: 'Авито Доставка', text: `Покупатель из Владивостока оплатил ваш товар «${lot.item.name}». На карту ДВБанка зачислено +${lot.price} ₽!`, unread: true });
        }
        Game.notify(`🅰️ Ваш лот «${lot.item.name}» купили на Авито за +${lot.price} ₽!`);
      }
    }
  }, 1000);
})();
