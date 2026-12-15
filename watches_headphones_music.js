// watches_headphones_music.js — Смарт-часы, Наушники и Яндекс Музыка (650 ₽/мес)
(function() {
  if (window._watchHpMusicLoaded) return;
  window._watchHpMusicLoaded = true;

  const YANDEX_PLAYLIST = [
    { id: 'tr_dynasty', title: 'Династия', artist: 'Мияги & Эндшпиль / Ремикс', file: 'music/dynasty.mp3', bpm: 118, mood: 'bass' },
    { id: 'tr_phonk', title: 'Vladivostok Drift Phonk', artist: 'PHONK 125 RUS', file: 'music/phonk.mp3', bpm: 132, mood: 'phonk' },
    { id: 'tr_night', title: 'Ночной Золотой Мост', artist: 'Primorye Lo-Fi', file: 'music/night_drive.mp3', bpm: 95, mood: 'chill' },
    { id: 'tr_sea', title: 'Утро на Спортивной набережной', artist: 'VL Synth', file: 'music/vladivostok.mp3', bpm: 108, mood: 'synth' }
  ];

  function getWearableState() {
    if (!window.Game) return null;
    if (!Game.wearables) {
      Game.wearables = {
        watch: null,        // { name, brand }
        headphones: null,   // { name, hpStyle }
        musicSubUntilDay: 0,
        curTrackIdx: 0,
        isPlaying: false,
        volume: 0.65
      };
    }
    return Game.wearables;
  }

  function hasMusicSub() {
    const w = getWearableState();
    if (!w) return false;
    const totalDays = (Game.day || 1) + ((Game.month || 1) - 1) * 30 + ((Game.year || 2025) - 2025) * 365;
    return totalDays <= (w.musicSubUntilDay || 0);
  }
  let htmlAudio = null;
  let synthTimer = null;
  let audioCtx = null;

  function stopAllAudio() {
    if (htmlAudio) {
      try { htmlAudio.pause(); } catch (e) {}
    }
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
  }

  function startSynthFallback(track, vol) {
    stopAllAudio();
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      const notes = track.mood === 'phonk' ? [110, 110, 146.8, 130.8, 110, 164.8] : [220, 261.6, 329.6, 293.6, 246.9];
      let step = 0;
      const intervalMs = Math.round(60000 / (track.bpm || 115));

      synthTimer = setInterval(function() {
        const w = getWearableState();
        if (!w || !w.isPlaying || !w.headphones) { stopAllAudio(); return; }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = track.mood === 'phonk' ? 'sawtooth' : 'triangle';
        osc.frequency.value = notes[step % notes.length];
        gain.gain.setValueAtTime((w.volume || 0.5) * 0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.28);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
        step++;
      }, intervalMs);
    } catch (e) {}
  }

  function playTrack(idx) {
    const w = getWearableState();
    if (!w) return;
    if (!w.headphones) {
      w.isPlaying = false;
      Game.notify('🎧 Сначала наденьте наушники из инвентаря!');
      return;
    }
    if (!hasMusicSub()) {
      w.isPlaying = false;
      Game.notify('🎵 Оформите подписку Яндекс Музыки (650 ₽/мес)!');
      window.openYandexMusicApp();
      return;
    }

    w.curTrackIdx = (idx + YANDEX_PLAYLIST.length) % YANDEX_PLAYLIST.length;
    const track = YANDEX_PLAYLIST[w.curTrackIdx];
    w.isPlaying = true;
    stopAllAudio();

    if (!htmlAudio) htmlAudio = new Audio();
    htmlAudio.src = track.file;
    htmlAudio.loop = true;
    htmlAudio.volume = w.volume || 0.65;
    htmlAudio.play().catch(function() {
      // Если реальный файл music/*.mp3 ещё не загружен на GitHub — включаем встроенный звук
      startSynthFallback(track, w.volume);
    });
  }
  function hookWearablesUse() {
    if (!window.Game || typeof Game.useSelectedItem !== 'function' || Game.useSelectedItem._wearHooked) return;
    const origUse = Game.useSelectedItem;
    Game.useSelectedItem = function() {
      const idx = Game.invSelIdx || 0;
      const it = Array.isArray(Game.items) ? Game.items[idx] : null;
      const w = getWearableState();

      if (it && it.type === 'smartwatch') {
        if (w.watch) Game.items.push(w.watch);
        w.watch = it;
        Game.items.splice(idx, 1);
        Game.invSelIdx = Math.max(0, idx - 1);
        Game.notify('⌚ Надеты смарт-часы: ' + it.name + '. Справа появилась кнопка «Часы»!');
        if (typeof Game.openInventory === 'function') Game.openInventory();
        return;
      }

      if (it && it.type === 'headphones') {
        if (w.headphones) Game.items.push(w.headphones);
        w.headphones = it;
        Game.items.splice(idx, 1);
        Game.invSelIdx = Math.max(0, idx - 1);
        Game.notify('🎧 Надеты наушники: ' + it.name + '. Теперь доступна Яндекс Музыка!');
        if (typeof Game.openInventory === 'function') Game.openInventory();
        return;
      }

      return origUse.apply(this, arguments);
    };
    Game.useSelectedItem._wearHooked = true;
  }

  window._unequipWatch = function() {
    const w = getWearableState();
    if (w && w.watch) {
      Game.items.push(w.watch);
      Game.notify('⌚ Смарт-часы сняты и убраны в инвентарь.');
      w.watch = null;
      Game.closeModal();
    }
  };

  window._unequipHeadphones = function() {
    const w = getWearableState();
    if (w && w.headphones) {
      w.isPlaying = false;
      stopAllAudio();
      Game.items.push(w.headphones);
      Game.notify('🎧 Наушники сняты и убраны в инвентарь.');
      w.headphones = null;
      Game.closeModal();
    }
  };
  window._watchTab = 'home';
  window._calcExpr = '';

  window.openSmartWatchApp = function(tab) {
    if (tab) window._watchTab = tab;
    const w = getWearableState();
    if (!w || !w.watch) return;

    const hr = String(Game.hour || 12).padStart(2, '0');
    const mn = String(Game.minute || 0).padStart(2, '0');
    const dt = `${String(Game.day || 1).padStart(2, '0')}.${String(Game.month || 1).padStart(2, '0')}.${Game.year || 2025}`;
    const temp = Game.outTemp !== undefined ? Math.round(Game.outTemp) : 14;
    const weather = Game.weatherText || (temp < 0 ? '❄️ Морозно' : '⛅ Облачно');
    const track = YANDEX_PLAYLIST[w.curTrackIdx || 0];

    let bodyHtml = '';

    if (window._watchTab === 'home') {
      bodyHtml = `
        <div style="text-align:center;padding:8px 0;">
          <div style="font-size:32px;font-weight:900;color:#38bdf8;letter-spacing:1px;">${hr}:${mn}</div>
          <div style="font-size:11px;color:#94a3b8;">📅 ${dt} • г. Владивосток</div>
          <div style="margin-top:8px;background:#1e293b;padding:7px;border-radius:10px;font-size:12px;">
            🌡️ Погода: <b>${temp > 0 ? '+' + temp : temp}°C</b> (${weather})
          </div>
          <div style="margin-top:6px;background:#1e293b;padding:7px;border-radius:10px;font-size:11px;">
            🎵 ${w.isPlaying ? 'Играет: ' + track.title : 'Музыка на паузе'}
          </div>
        </div>
      `;
    } else if (window._watchTab === 'calc') {
      const keys = ['7','8','9','/','4','5','6','*','1','2','3','-','C','0','=','+'];
      const keysHtml = keys.map(k =>
        `<button onclick="window._watchCalcKey('${k}')" style="padding:7px;border-radius:6px;border:none;background:${k === '=' ? '#0284c7' : k === 'C' ? '#dc2626' : '#1e293b'};color:#fff;font-weight:bold;cursor:pointer;">${k}</button>`
      ).join('');
      bodyHtml = `
        <div style="background:#020617;padding:7px;border-radius:7px;text-align:right;font-size:16px;font-weight:bold;color:#4ade80;margin-bottom:6px;min-height:22px;">
          ${window._calcExpr || '0'}
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">${keysHtml}</div>
      `;
    } else if (window._watchTab === 'sms') {
      const smsList = (Game.sms || []).slice(0, 4);
      bodyHtml = `<div style="max-height:145px;overflow-y:auto;font-size:11px;">` +
        (smsList.length ? smsList.map(s => `<div style="background:#1e293b;padding:6px;border-radius:7px;margin-bottom:5px;"><b style="color:#38bdf8;">${s.sender}:</b> ${s.text}</div>`).join('') : '<div style="color:#94a3b8;text-align:center;padding:15px;">Нет новых СМС</div>') +
        `</div>`;
    } else if (window._watchTab === 'music') {
      bodyHtml = `
        <div style="text-align:center;padding:6px 0;">
          <div style="font-size:13px;font-weight:bold;color:#fde047;">🎵 ${track.title}</div>
          <div style="font-size:11px;color:#94a3b8;margin-bottom:8px;">${track.artist}</div>
          <div style="display:flex;justify-content:center;gap:8px;">
            <button onclick="window._musicPrev()" style="padding:7px 11px;border-radius:8px;border:none;background:#334155;color:#fff;cursor:pointer;">⏮️</button>
            <button onclick="window._musicToggle()" style="padding:7px 14px;border-radius:8px;border:none;background:#eab308;color:#0f172a;font-weight:bold;cursor:pointer;">${w.isPlaying ? '⏸️' : '▶️'}</button>
            <button onclick="window._musicNext()" style="padding:7px 11px;border-radius:8px;border:none;background:#334155;color:#fff;cursor:pointer;">⏭️</button>
          </div>
        </div>
      `;
    }
    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#090d16;padding:12px;border-radius:22px;border:3px solid #38bdf8;max-width:290px;margin:0 auto;box-shadow:0 0 20px rgba(56,189,248,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
          <span style="font-size:10px;color:#38bdf8;font-weight:bold;">⌚ ${w.watch.name}</span>
          <button onclick="Game.closeModal()" style="padding:2px 7px;border-radius:6px;border:none;background:#334155;color:#fff;font-size:11px;cursor:pointer;">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin-bottom:8px;">
          <button onclick="window.openSmartWatchApp('home')" style="padding:4px;border-radius:6px;border:none;background:${window._watchTab==='home'?'#0284c7':'#1e293b'};color:#fff;font-size:10px;cursor:pointer;">🕒 Экран</button>
          <button onclick="window.openSmartWatchApp('calc')" style="padding:4px;border-radius:6px;border:none;background:${window._watchTab==='calc'?'#0284c7':'#1e293b'};color:#fff;font-size:10px;cursor:pointer;">🧮 Кальк</button>
          <button onclick="window.openSmartWatchApp('sms')" style="padding:4px;border-radius:6px;border:none;background:${window._watchTab==='sms'?'#0284c7':'#1e293b'};color:#fff;font-size:10px;cursor:pointer;">💬 СМС</button>
          <button onclick="window.openSmartWatchApp('music')" style="padding:4px;border-radius:6px;border:none;background:${window._watchTab==='music'?'#0284c7':'#1e293b'};color:#fff;font-size:10px;cursor:pointer;">🎵 Плеер</button>
        </div>
        ${bodyHtml}
        <button onclick="window._unequipWatch()" style="margin-top:8px;width:100%;padding:5px;border-radius:7px;border:none;background:#1e293b;color:#94a3b8;font-size:10px;cursor:pointer;">Снять часы в инвентарь</button>
      </div>
    `);
  };

  window._watchCalcKey = function(k) {
    if (k === 'C') window._calcExpr = '';
    else if (k === '=') {
      try {
        if (/^[0-9+\-*/.() ]+$/.test(window._calcExpr)) {
          window._calcExpr = String(Math.round(Function('"use strict";return (' + window._calcExpr + ')')() * 100) / 100);
        }
      } catch (e) { window._calcExpr = 'Ошибка'; }
    } else {
      window._calcExpr += k;
    }
    window.openSmartWatchApp('calc');
  };

  window._musicToggle = function() {
    const w = getWearableState();
    if (w.isPlaying) { w.isPlaying = false; stopAllAudio(); }
    else { playTrack(w.curTrackIdx || 0); }
    if (document.querySelector('[onclick*="openSmartWatchApp"]')) window.openSmartWatchApp('music');
    else window.openYandexMusicApp();
  };
  window._musicNext = function() { playTrack((getWearableState().curTrackIdx || 0) + 1); window.openSmartWatchApp('music'); };
  window._musicPrev = function() { playTrack((getWearableState().curTrackIdx || 0) - 1); window.openSmartWatchApp('music'); };
  window.openYandexMusicApp = function() {
    const w = getWearableState();
    const subActive = hasMusicSub();
    const hpOk = !!(w && w.headphones);

    const tracksHtml = YANDEX_PLAYLIST.map((t, i) => {
      const active = w.isPlaying && w.curTrackIdx === i;
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;background:${active ? '#422006' : '#1e293b'};padding:8px 10px;border-radius:8px;margin-bottom:6px;border-left:3px solid ${active ? '#facc15' : '#475569'};">
          <div>
            <div style="font-size:13px;font-weight:bold;color:#f8fafc;">${active ? '🔊' : '🎵'} ${t.title}</div>
            <div style="font-size:11px;color:#94a3b8;">${t.artist} • <span style="color:#64748b;">${t.file}</span></div>
          </div>
          <button onclick="window._ymPlayIdx(${i})" style="padding:6px 11px;border-radius:7px;border:none;background:#facc15;color:#0f172a;font-weight:900;font-size:12px;cursor:pointer;">
            ${active ? '⏸️ Пауза' : '▶️ Слушать'}
          </button>
        </div>
      `;
    }).join('');

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #facc15;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;font-size:16px;color:#facc15;">🟡 Яндекс Музыка</span>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#334155;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="background:#1e293b;padding:8px 10px;border-radius:8px;font-size:12px;margin-bottom:9px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div>Подписка Плюс: <b style="color:${subActive ? '#4ade80' : '#f87171'};">${subActive ? 'Активна (30 дн.)' : 'Не оформлена'}</b></div>
            <div>Наушники: <b style="color:${hpOk ? '#4ade80' : '#fbbf24'};">${hpOk ? w.headphones.name : 'Не надеты!'}</b></div>
          </div>
          ${!subActive
            ? `<button onclick="window._buyYandexMusicSub()" style="padding:7px 10px;border-radius:7px;border:none;background:#facc15;color:#0f172a;font-weight:900;font-size:11px;cursor:pointer;">Оформить 650 ₽/мес</button>`
            : (hpOk ? `<button onclick="window._unequipHeadphones()" style="padding:5px 8px;border-radius:6px;border:none;background:#475569;color:#fff;font-size:10px;cursor:pointer;">Снять наушники</button>` : '')
          }
        </div>
        <div>${tracksHtml}</div>
      </div>
    `);
  };

  window._ymPlayIdx = function(i) {
    const w = getWearableState();
    if (w.isPlaying && w.curTrackIdx === i) { w.isPlaying = false; stopAllAudio(); }
    else { playTrack(i); }
    window.openYandexMusicApp();
  };

  window._buyYandexMusicSub = function() {
    const activateSub = function() {
      const w = getWearableState();
      const totalDays = (Game.day || 1) + ((Game.month || 1) - 1) * 30 + ((Game.year || 2025) - 2025) * 365;
      w.musicSubUntilDay = totalDays + 30;
      Game.notify('🟡 Подписка Яндекс Музыка активирована на 30 дней (-650 ₽)!');
      window.openYandexMusicApp();
    };
    Game.closeModal();
    if (typeof Game.requestPayment === 'function') {
      Game.requestPayment('Яндекс Музыка (Подписка 30 дн.)', 650, activateSub);
      setTimeout(function() {
        if (typeof Game.openPhone === 'function') {
          Game.openPhone(true);
          if (typeof Game.setPhoneScreen === 'function') Game.setPhoneScreen('sms');
        }
      }, 1800);
    } else if ((Game.money || 0) >= 650) {
      Game.money -= 650;
      activateSub();
    } else {
      Game.notify('❌ Недостаточно средств для подписки (нужно 650 ₽)!');
    }
  };
  setInterval(function() {
    if (!window.Game) return;
    hookWearablesUse();
    const w = getWearableState();
    const panel = document.getElementById('panel') || document.getElementById('side-panel');

    // 1. Постоянная кнопка «⌚ Часы» на правой панели, когда надеты Смарт-часы
    if (panel) {
      let watchBtn = document.getElementById('btn-smartwatch-panel');
      if (w && w.watch) {
        if (!watchBtn) {
          watchBtn = document.createElement('div');
          watchBtn.id = 'btn-smartwatch-panel';
          watchBtn.className = 'neon-item';
          watchBtn.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;margin:4px auto;user-select:none;';
          watchBtn.innerHTML = '<div style="width:36px;height:36px;border-radius:50%;border:2px solid #38bdf8;background:rgba(15,23,42,0.85);display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 0 8px rgba(56,189,248,0.45);">⌚</div><div style="font-size:10px;color:#e2e8f0;margin-top:2px;font-weight:600;">Часы</div>';
          watchBtn.onclick = function(e) { e.stopPropagation(); window.openSmartWatchApp('home'); };
          panel.appendChild(watchBtn);
        }
      } else if (watchBtn) {
        watchBtn.remove();
      }
    }

    // 2. Иконка Яндекс Музыки в телефоне и планшете
    const grids = document.querySelectorAll('#modal-layer div');
    grids.forEach(function(d) {
      if (d.style && d.style.display === 'grid' && d.children.length >= 5 && !d.querySelector('#app-icon-ymusic')) {
        const txt = d.innerText || '';
        if (txt.includes('ДВБанк') || txt.includes('Госуслуги') || txt.includes('Wildberries')) {
          const it = document.createElement('div');
          it.id = 'app-icon-ymusic';
          it.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;';
          it.innerHTML = '<div style="width:48px;height:48px;border-radius:13px;background:linear-gradient(135deg,#facc15,#f97316);display:flex;align-items:center;justify-content:center;font-size:22px;color:#0f172a;font-weight:900;box-shadow:0 4px 12px rgba(250,204,21,0.45);">🎵</div><div style="font-size:10px;font-weight:600;">Я.Музыка</div>';
          it.onclick = function(e) { e.stopPropagation(); window.openYandexMusicApp(); };
          d.appendChild(it);
        }
      }
    });
  }, 400);
})();
