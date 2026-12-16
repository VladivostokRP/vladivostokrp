// hud_system_3d.js — ХУД «Владивосток Онлайн» + игровой календарь (1 час = 2 мин, старт 01.01.2026) (v4)
window.VLState = {
  cash: 15000,
  hp: 100,
  ap: 0,
  wanted: 0,
  hunger: 88,
  thirst: 92,
  weaponName: 'Кулак',
  ammoClip: 0,
  ammoReserve: 0,
  district: 'г. Владивосток • Привокзальная пл.',
  zoneType: 'Зелёная зона (Вокзал)',
  micActive: false,
  inVehicle: false,
  vehicle: null,
  isModalOpen: false,
  chatOpen: false,
  // Игровое время: старт 01.01.2026 09:00, 1 игровой час = 120 реальных секунд (1 мин = 2 сек)
  gameMinutes: 9 * 60,
  dayIndex: 0
};

window.VLHud = (function() {
  const DAYS_RU = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
  const START_EPOCH = Date.UTC(2026, 0, 1); // 01.01.2026 (ЧТ)

  function getFormattedGameDateTime() {
    const totalMins = Math.floor(VLState.gameMinutes);
    const addDays = Math.floor(totalMins / 1440);
    const dayMins = ((totalMins % 1440) + 1440) % 1440;
    const hh = String(Math.floor(dayMins / 60)).padStart(2, '0');
    const mm = String(dayMins % 60).padStart(2, '0');

    const d = new Date(START_EPOCH + (VLState.dayIndex + addDays) * 86400000);
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
    const yyyy = d.getUTCFullYear();
    const dow = DAYS_RU[d.getUTCDay()];
    return `${hh}:${mm} | ${dd}.${mo}.${yyyy} | ${dow}`;
  }

  const SVG = {
    birdLogo: `<svg class="brand-bird" viewBox="0 0 100 100" xmlns="http://w3.org"><path d="M4,84 C22,82 40,78 58,76 C63,62 66,35 82,4 C86,2 91,8 92,22 C93,38 85,55 83,74 C88,77 94,81 97,87 C91,87 86,85 81,84 C73,88 61,91 49,91 L36,98 L44,89 C30,89 15,87 4,84 Z" fill="#ffffff"/></svg>`,
    fist: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v6M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>`,
    star: (active, heavy) => `<svg width="13" height="13" viewBox="0 0 24 24" fill="${active ? (heavy ? '#f97316' : '#facc15') : 'rgba(148,163,184,0.28)'}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    food: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.2"><path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/></svg>`,
    water: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
    mic: (on) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${on ? '#4ade80' : '#94a3b8'}" stroke-width="2.2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/></svg>`
  };
  const root = document.createElement('div');
  root.id = 'vl-hud-root';
  root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:25;color:#f8fafc;';
  root.innerHTML = `
    <div id="hud-top-left" style="position:fixed;top:14px;left:16px;width:360px;max-width:42vw;">
      <div id="vl-chat-log" style="max-height:135px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;font-size:12px;text-shadow:0 1px 3px #000;"></div>
      <div id="vl-chat-input-wrap" style="display:none;margin-top:6px;pointer-events:auto;">
        <input id="vl-chat-input" type="text" maxlength="110" placeholder="Введите сообщение или /me /do /try..."
          style="width:100%;padding:6px 10px;border-radius:6px;border:1px solid #38bdf8;background:rgba(15,23,42,0.92);color:#fff;font-size:12px;outline:none;">
      </div>
    </div>

    <div id="hud-top-right" style="position:fixed;top:14px;right:18px;display:flex;flex-direction:column;align-items:flex-end;gap:5px;">
      <div id="brand-logo">
        <div class="brand-main">ВЛАДИВОСТОК${SVG.birdLogo}</div>
        <div class="brand-sub">ОНЛАЙН</div>
      </div>
      <div id="hud-msk-time" style="font-size:11px;font-weight:800;color:#e2e8f0;background:rgba(15,23,42,0.72);padding:3px 10px;border-radius:6px;border:1px solid rgba(56,189,248,0.35);letter-spacing:0.4px;">09:00 | 01.01.2026 | ЧТ</div>
      <div id="hud-weapon-box" style="display:flex;align-items:center;gap:7px;background:rgba(15,23,42,0.72);padding:6px 9px;border-radius:8px;border:1px solid rgba(148,163,184,0.25);">
        <span id="hud-weapon-icon" style="display:flex;align-items:center;">${SVG.fist}</span>
        <div id="hud-weapon-info" style="display:none;text-align:right;">
          <div id="hud-weapon-name" style="font-size:11px;font-weight:800;color:#e2e8f0;"></div>
          <div id="hud-weapon-ammo" style="font-size:10px;color:#38bdf8;font-weight:700;"></div>
        </div>
      </div>
      <div id="hud-ap-wrap" style="display:none;width:185px;background:rgba(15,23,42,0.8);border:1px solid #38bdf8;border-radius:6px;padding:2px;position:relative;height:16px;">
        <div id="hud-ap-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#0284c7,#38bdf8);border-radius:4px;"></div>
        <span id="hud-ap-val" style="position:absolute;inset:0;text-align:center;font-size:10px;font-weight:800;line-height:14px;">AP 0</span>
      </div>
      <div style="width:185px;background:rgba(15,23,42,0.82);border:1px solid rgba(239,68,68,0.65);border-radius:6px;padding:2px;position:relative;height:18px;">
        <div id="hud-hp-bar" style="height:100%;width:100%;background:linear-gradient(90deg,#dc2626,#ef4444);border-radius:4px;"></div>
        <span id="hud-hp-val" style="position:absolute;inset:0;text-align:center;font-size:11px;font-weight:900;line-height:16px;text-shadow:0 1px 2px #000;">100 HP</span>
      </div>
      <div id="hud-cash" style="font-size:21px;font-weight:900;color:#4ade80;letter-spacing:0.5px;text-shadow:0 2px 6px rgba(0,0,0,0.9);">15 000 ₽</div>
      <div id="hud-stars" style="display:none;gap:2px;"></div>
      <div style="display:flex;gap:8px;background:rgba(15,23,42,0.7);padding:4px 9px;border-radius:7px;font-size:11px;font-weight:700;">
        <span style="display:flex;align-items:center;gap:4px;">${SVG.food}<span id="hud-hunger">88%</span></span>
        <span style="display:flex;align-items:center;gap:4px;">${SVG.water}<span id="hud-thirst">92%</span></span>
      </div>
    </div>

    <div id="hud-bottom-left" style="position:fixed;bottom:14px;left:16px;display:flex;flex-direction:column;gap:5px;">
      <div style="position:relative;width:168px;height:132px;border-radius:10px;overflow:hidden;border:2px solid rgba(56,189,248,0.65);box-shadow:0 6px 20px rgba(0,0,0,0.75);background:#0f172a;">
        <canvas id="vl-minimap" width="168" height="132"></canvas>
        <div id="hud-mic-badge" style="position:absolute;bottom:6px;right:6px;background:rgba(15,23,42,0.88);border:1px solid #334155;border-radius:6px;padding:3px 5px;display:flex;align-items:center;gap:3px;font-size:9px;font-weight:800;">
          ${SVG.mic(false)}<span>N</span>
        </div>
      </div>
      <div style="background:rgba(15,23,42,0.78);border-left:3px solid #38bdf8;padding:4px 8px;border-radius:4px;">
        <div id="hud-district" style="font-size:11px;font-weight:800;color:#f8fafc;">г. Владивосток • Привокзальная пл.</div>
        <div id="hud-zone" style="font-size:10px;font-weight:700;color:#4ade80;">Зелёная зона (Вокзал)</div>
      </div>
    </div>

    <div id="hud-bottom-right" style="position:fixed;bottom:14px;right:18px;display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
      <div id="hud-action-hint" style="display:none;background:rgba(15,23,42,0.88);border:1px solid #facc15;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;color:#fef08a;"></div>
      <div id="hud-speedo" style="display:none;width:230px;background:rgba(15,23,42,0.88);border:1.5px solid #38bdf8;border-radius:12px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,0.8);">
        <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid #334155;padding-bottom:5px;margin-bottom:6px;">
          <div><span id="spd-kmh" style="font-size:28px;font-weight:900;color:#38bdf8;">0</span> <span style="font-size:11px;color:#94a3b8;font-weight:700;">КМ/Ч</span></div>
          <div id="spd-odo" style="font-size:11px;color:#cbd5e1;font-weight:700;">00012.4 км</div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:6px;">
          <span>Топливо: <b id="spd-fuel" style="color:#facc15;">100%</b></span>
          <span>Двигатель: <b id="spd-eng" style="color:#4ade80;">100%</b></span>
        </div>
        <div id="spd-indicators" style="display:flex;justify-content:space-between;font-size:10px;font-weight:800;color:#64748b;">
          <span id="ind-left">&lt; ЛЕВ</span>
          <span id="ind-lights">ФАРЫ (L)</span>
          <span id="ind-belt">ШЛЕМ</span>
          <span id="ind-lock">ЗАМОК</span>
          <span id="ind-right">ПРАВ &gt;</span>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(root);
  const chatLog = document.getElementById('vl-chat-log');
  const chatWrap = document.getElementById('vl-chat-input-wrap');
  const chatInp = document.getElementById('vl-chat-input');

  function addChatMessage(text, color) {
    const line = document.createElement('div');
    line.style.cssText = `background:rgba(15,23,42,0.52);padding:3px 7px;border-radius:4px;color:${color || '#f8fafc'};font-weight:600;`;
    line.textContent = text;
    chatLog.appendChild(line);
    while (chatLog.children.length > 7) chatLog.removeChild(chatLog.firstChild);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  addChatMessage('[Сервер] Добро пожаловать во ВЛАДИВОСТОК ОНЛАЙН!', '#38bdf8');
  addChatMessage('[Подсказка] Клик — обзор 360° • ЛКМ — удар • Пробел — прыжок • T — чат • U — анимации', '#cbd5e1');

  function openChatInput() {
    VLState.chatOpen = true;
    chatWrap.style.display = 'block';
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    setTimeout(() => chatInp.focus(), 10);
  }

  function closeChatInput(send) {
    if (send && chatInp.value.trim()) {
      const msg = chatInp.value.trim();
      if (msg.startsWith('/me ')) addChatMessage(`* Дёса Барбарис ${msg.slice(4)}`, '#e879f9');
      else if (msg.startsWith('/do ')) addChatMessage(`${msg.slice(4)} (( Дёса Барбарис ))`, '#60a5fa');
      else addChatMessage(`Дёса Барбарис: ${msg}`, '#ffffff');
    }
    chatInp.value = '';
    chatWrap.style.display = 'none';
    VLState.chatOpen = false;
  }

  window.addEventListener('keydown', e => {
    if (VLState.chatOpen) {
      if (e.code === 'Enter') { e.preventDefault(); closeChatInput(true); }
      if (e.code === 'Escape') { e.preventDefault(); closeChatInput(false); }
      return;
    }
    if ((e.code === 'KeyT' || e.code === 'F6') && !VLState.isModalOpen) {
      e.preventDefault();
      openChatInput();
    }
    if (e.code === 'KeyN') VLState.micActive = true;
  });

  window.addEventListener('keyup', e => {
    if (e.code === 'KeyN') VLState.micActive = false;
  });
  const miniCanvas = document.getElementById('vl-minimap');
  const mctx = miniCanvas.getContext('2d');

  function updateHud(dt, playerPos, camYaw, scooterPos) {
    // 1 игровой час = 120 реальных секунд -> 0.5 игровой минуты в секунду
    VLState.gameMinutes += (dt || 0.016) * 0.5;
    document.getElementById('hud-msk-time').textContent = getFormattedGameDateTime();

    const wInfo = document.getElementById('hud-weapon-info');
    if (VLState.weaponName && VLState.weaponName !== 'Кулак') {
      wInfo.style.display = 'block';
      document.getElementById('hud-weapon-name').textContent = VLState.weaponName;
      document.getElementById('hud-weapon-ammo').textContent = `${VLState.ammoClip} / ${VLState.ammoReserve}`;
    } else {
      wInfo.style.display = 'none';
    }

    document.getElementById('hud-hp-bar').style.width = `${Math.max(0, Math.min(100, VLState.hp))}%`;
    document.getElementById('hud-hp-val').textContent = `${Math.round(VLState.hp)} HP`;

    const apWrap = document.getElementById('hud-ap-wrap');
    if (VLState.ap > 0) {
      apWrap.style.display = 'block';
      document.getElementById('hud-ap-bar').style.width = `${Math.min(100, VLState.ap)}%`;
      document.getElementById('hud-ap-val').textContent = `AP ${Math.round(VLState.ap)}`;
    } else {
      apWrap.style.display = 'none';
    }

    document.getElementById('hud-cash').textContent = `${Math.floor(VLState.cash).toLocaleString('ru-RU')} ₽`;
    document.getElementById('hud-hunger').textContent = `${Math.round(VLState.hunger)}%`;
    document.getElementById('hud-thirst').textContent = `${Math.round(VLState.thirst)}%`;

    const starsBox = document.getElementById('hud-stars');
    if (VLState.wanted > 0) {
      starsBox.style.display = 'flex';
      let starsHtml = '';
      for (let i = 1; i <= 10; i++) starsHtml += SVG.star(i <= VLState.wanted, VLState.wanted >= 6);
      starsBox.innerHTML = starsHtml;
    } else {
      starsBox.style.display = 'none';
    }

    const micBadge = document.getElementById('hud-mic-badge');
    micBadge.style.borderColor = VLState.micActive ? '#4ade80' : '#334155';
    micBadge.innerHTML = `${SVG.mic(VLState.micActive)}<span style="color:${VLState.micActive ? '#4ade80' : '#94a3b8'}">N</span>`;

    mctx.fillStyle = '#1e293b';
    mctx.fillRect(0, 0, 168, 132);
    mctx.save();
    mctx.translate(84, 66);
    mctx.rotate(camYaw);
    const sc = 1.35;
    const ox = -playerPos.x * sc, oz = -playerPos.z * sc;

    mctx.fillStyle = '#0369a1'; mctx.fillRect(ox - 120, oz - 160, 240, 115);
    mctx.fillStyle = 'rgba(34,197,94,0.28)'; mctx.fillRect(ox - 48 * sc, oz - 10 * sc, 96 * sc, 36 * sc);
    mctx.fillStyle = '#065f46'; mctx.fillRect(ox - 24 * sc, oz - 23 * sc, 48 * sc, 14 * sc);
    mctx.fillStyle = '#334155'; mctx.fillRect(ox + 28 * sc, oz - 8 * sc, 32 * sc, 32 * sc);
    mctx.fillStyle = '#0f172a'; mctx.fillRect(ox - 120, oz + 27 * sc, 240, 26 * sc);
    mctx.fillStyle = '#facc15'; mctx.fillRect(ox + 22 * sc, oz + 16 * sc, 4 * sc, 4 * sc);

    if (scooterPos) {
      mctx.fillStyle = '#38bdf8';
      mctx.beginPath(); mctx.arc(ox + scooterPos.x * sc, oz + scooterPos.z * sc, 3.5, 0, Math.PI * 2); mctx.fill();
    }
    mctx.restore();

    mctx.fillStyle = '#ffffff';
    mctx.beginPath(); mctx.moveTo(84, 59); mctx.lineTo(89, 71); mctx.lineTo(84, 68); mctx.lineTo(79, 71); mctx.closePath(); mctx.fill();

    const spBox = document.getElementById('hud-speedo');
    if (VLState.inVehicle && VLState.vehicle) {
      const v = VLState.vehicle;
      spBox.style.display = 'block';
      document.getElementById('spd-kmh').textContent = Math.round(Math.abs(v.speed) * 3.6);
      document.getElementById('spd-odo').textContent = `${v.odo.toFixed(1).padStart(7, '0')} км`;
      document.getElementById('spd-fuel').textContent = `${Math.round(v.fuel)}%`;
      document.getElementById('spd-eng').textContent = `${Math.round(v.hp)}%`;
      document.getElementById('ind-lights').style.color = v.lightsOn ? '#facc15' : '#64748b';
      document.getElementById('ind-belt').style.color = '#4ade80';
      document.getElementById('ind-lock').style.color = '#38bdf8';
      document.getElementById('ind-left').style.color = v.turnLeft ? '#4ade80' : '#64748b';
      document.getElementById('ind-right').style.color = v.turnRight ? '#4ade80' : '#64748b';
    } else {
      spBox.style.display = 'none';
    }
  }

  function setActionHint(text) {
    const el = document.getElementById('hud-action-hint');
    if (!text) { el.style.display = 'none'; return; }
    el.style.display = 'block';
    el.textContent = text;
  }

  return { addChatMessage, updateHud, setActionHint };
})();
