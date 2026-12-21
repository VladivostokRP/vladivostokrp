const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const Game = {
  player: {
    name: 'Денис Григорьевич Вишневский', shortName: 'Денис_Вишневский', id: 1,
    x: 1180, y: 710, z: 0, vz: 0, jumping: false,
    hp: 100, armor: 0, hunger: 85, energy: 100, bodyTemp: 36.6, money: 20000,
    wanted: 0, wantedDecayMin: 0,
    speed: 0, sprint: false, crouch: false, aim: false, handsUp: false,
    coatColor: '#94a3b8', pantsColor: '#1e293b', hatColor: '#334155',
    punchTimer: 0, unconscious: false, inventory: [{ name: 'Адреналин', qty: 1 }]
  },
  time: { year: 2026, month: 1, day: 1, hour: 11, minute: 4 },
  dailyTempOffset: 0, keys: {}, chatOpen: false, radialOpen: false, phoneOpen: false,
  incomingCaller: null, activeCallBot: null, mouse: { x: 0, y: 0 },
  activeInteract: null, warmCooldown: 0, hoveredSlot: -1, bannerTimer: null
};

function addChat(text, cls = '') {
  const box = document.getElementById('chatMessages');
  const line = document.createElement('div');
  line.className = 'chat-line ' + cls;
  const hh = String(Game.time.hour).padStart(2, '0');
  const mm = String(Math.floor(Game.time.minute)).padStart(2, '0');
  line.innerHTML = `<span class="chat-time">[${hh}:${mm}]</span> ${text}`;
  box.appendChild(line);
  box.scrollTop = box.scrollHeight;
}

function addWanted(amount = 1) {
  if (amount === 0) return;
  Game.player.wanted = Math.min(10, Game.player.wanted + amount);
  Game.player.wantedDecayMin = 20;
  document.getElementById('wantedBox').classList.remove('hidden');
  document.getElementById('wantedVal').textContent = `${Game.player.wanted} / 10`;
  const banner = document.getElementById('wantedBanner');
  banner.classList.remove('hidden');
  clearTimeout(Game.bannerTimer);
  Game.bannerTimer = setTimeout(() => banner.classList.add('hidden'), 5500);
}

function togglePhone(open) {
  Game.phoneOpen = open;
  const wrap = document.getElementById('phoneWrapper'), scr = document.getElementById('phoneScreen');
  if (open) {
    wrap.classList.remove('phone-hidden'); wrap.classList.add('phone-visible');
    setTimeout(() => scr.classList.remove('screen-off'), 220);
  } else {
    scr.classList.add('screen-off');
    setTimeout(() => { wrap.classList.remove('phone-visible'); wrap.classList.add('phone-hidden'); }, 220);
  }
}

function triggerIncomingCall(bot) {
  if (Game.incomingCaller || Game.activeCallBot) return;
  Game.incomingCaller = bot;
  document.getElementById('incCallerName').textContent = bot.shortName;
  document.getElementById('incCallerNum').textContent = bot.phone;
  document.getElementById('incomingCallPopup').classList.remove('hidden');
}

function startCall(bot) {
  Game.incomingCaller = null; Game.activeCallBot = bot;
  document.getElementById('incomingCallPopup').classList.add('hidden');
  togglePhone(true);
  document.getElementById('phoneCallPanel').classList.remove('hidden');
  document.getElementById('callPeerName').textContent = bot.shortName;
  document.getElementById('callChatLog').innerHTML = `<div><b>${bot.shortName}:</b> Алло, здорова! Как сам?</div>`;
}

function drawAmazingRadial() {
  if (!Game.radialOpen) return;
  const cx = canvas.width / 2, cy = canvas.height / 2;
  const outerR = 175, innerR = 82, count = 10;
  const step = (Math.PI * 2) / count;
  const mDist = Math.hypot(Game.mouse.x - cx, Game.mouse.y - cy);
  let mAng = Math.atan2(Game.mouse.y - cy, Game.mouse.x - cx) + Math.PI / 2;
  if (mAng < 0) mAng += Math.PI * 2;
  const hovered = (mDist >= innerR && mDist <= outerR) ? Math.floor(mAng / step) : -1;
  Game.hoveredSlot = hovered;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const a1 = i * step - Math.PI / 2 + 0.025;
    const a2 = (i + 1) * step - Math.PI / 2 - 0.025;
    const isPhone = i === 0;
    const isHot = isPhone && hovered === 0;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, a1, a2);
    ctx.arc(cx, cy, innerR, a2, a1, true);
    ctx.closePath();
    ctx.fillStyle = isHot ? 'rgba(250, 204, 21, 0.92)' : 'rgba(28, 30, 34, 0.88)';
    ctx.fill();
    const mid = (a1 + a2) / 2;
    const ix = cx + Math.cos(mid) * ((outerR + innerR) / 2);
    const iy = cy + Math.sin(mid) * ((outerR + innerR) / 2);
    if (isPhone) {
      ctx.strokeStyle = isHot ? '#0f172a' : '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(ix - 8, iy - 13, 16, 26);
      ctx.beginPath(); ctx.arc(ix, iy + 9, 1.5, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.arc(ix, iy, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(24, 26, 30, 0.94)';
  ctx.beginPath(); ctx.arc(cx, cy, innerR - 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8'; ctx.font = '10px Segoe UI';
  ctx.fillText('ДЕЙСТВИЕ', cx, cy - 26);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px Segoe UI';
  ctx.fillText(hovered === 0 ? 'Телефон' : 'Выбор слота', cx, cy - 4);
  ctx.fillStyle = '#cbd5e1'; ctx.font = '11px Segoe UI';
  ctx.fillText('ЛКМ — Выбрать', cx, cy + 18);
  ctx.fillText('Й / ПКМ — Назад', cx, cy + 34);
  ctx.restore();
}

function getClimate() {
  const m = Game.time.month, h = Game.time.hour;
  let season = 'Зима', base = -5, weather = 'Ясно';
  if (m >= 3 && m <= 5) { season = 'Весна'; base = 9; weather = 'Облачно'; }
  else if (m >= 6 && m <= 8) { season = 'Лето'; base = 24; weather = 'Ясно'; }
  else if (m >= 9 && m <= 11) { season = 'Осень'; base = 11; weather = 'Ветрено'; }
  const shift = (h >= 12 && h <= 17) ? 2 : (h >= 22 || h <= 6) ? -4 : 0;
  return { season, weather, airTemp: base + shift + Game.dailyTempOffset };
}

function setRing(idx, pct) {
  const el = document.getElementById(`ringCircle_${idx}`);
  if (el) el.style.strokeDashoffset = 66 - (66 * Math.max(0, Math.min(100, pct))) / 100;
}

function checkUnconscious() {
  const p = Game.player;
  setRing(0, p.hp); setRing(1, p.armor); setRing(2, p.hunger); setRing(3, p.energy);
  setRing(4, ((p.bodyTemp - 34) / 3) * 100);
  if (p.hp <= 0 && !p.unconscious) {
    p.hp = 0; p.unconscious = true; p.speed = 0;
    document.body.classList.add('unconscious-mode');
    document.getElementById('unconsciousOverlay').classList.remove('hidden');
    const hasAdr = (p.inventory || []).some(i => i.name.toLowerCase().includes('адреналин'));
    const btnA = document.getElementById('btnAdrenaline');
    btnA.disabled = !hasAdr;
    btnA.textContent = hasAdr ? 'Адреналин (Использовать 1 шт.)' : 'Адреналин (Нет в инвентаре)';
  }
}

function revive(hpVal, msg) {
  Game.player.hp = hpVal;
  Game.player.bodyTemp = 36.6;
  Game.player.hunger = Math.max(45, Game.player.hunger);
  Game.player.unconscious = false;
  document.body.classList.remove('unconscious-mode');
  document.getElementById('unconsciousOverlay').classList.add('hidden');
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
  addChat('[СМП] Бригада скорой помощи выехала на Привокзальную площадь с мигалками!', 'chat-sys');
  setTimeout(() => {
    revive(100, '[СМП] Медики реанимировали вас и доставили в приемное отделение больницы.');
  }, 2400);
};

function loop() {
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const p = Game.player, clim = getClimate();
  if (Game.warmCooldown > 0) Game.warmCooldown--;
  if (p.punchTimer > 0) p.punchTimer--;
  const dMin = 0.5 / 60;
  Game.time.minute += dMin;
  if (p.wanted > 0) {
    p.wantedDecayMin -= dMin;
    if (p.wantedDecayMin <= 0) {
      p.wanted--; p.wantedDecayMin = p.wanted > 0 ? 20 : 0;
      document.getElementById('wantedVal').textContent = `${p.wanted} / 10`;
      if (p.wanted === 0) document.getElementById('wantedBox').classList.add('hidden');
    }
  }
  if (Game.time.minute >= 60) {
    Game.time.minute = 0; Game.time.hour++;
    if (Game.time.hour >= 24) { Game.time.hour = 0; Game.time.day++; Game.dailyTempOffset = Math.floor(Math.random() * 5) - 2; }
    if (Game.time.day > 30) { Game.time.day = 1; Game.time.month++; }
    if (Game.time.month > 12) { Game.time.month = 1; Game.time.year++; }
  }
  // Прыжок
  if (p.jumping) {
    p.z += p.vz; p.vz -= 0.55;
    if (p.z <= 0) { p.z = 0; p.vz = 0; p.jumping = false; }
  }
  if (!Game.chatOpen && document.activeElement.id !== 'callInput' && !p.unconscious) {
    p.crouch = !!Game.keys['ShiftLeft'];
    p.sprint = !!Game.keys['ControlLeft'] && p.energy > 5 && !p.crouch;
    const spd = p.crouch ? 1.5 : (p.sprint ? 4.4 : 2.6);
    let dx = 0, dy = 0;
    if (Game.keys['KeyW']) dy -= 1; if (Game.keys['KeyS']) dy += 1;
    if (Game.keys['KeyA']) dx -= 1; if (Game.keys['KeyD']) dx += 1;
    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      const nx = p.x + (dx / len) * spd, ny = p.y + (dy / len) * spd;
      if (!World.checkCollision(nx, ny, 16)) { p.x = nx; p.y = ny; }
      p.speed = spd;
      if (p.sprint) p.energy = Math.max(0, p.energy - 0.12);
    } else { p.speed = 0; p.energy = Math.min(100, p.energy + 0.05); }
  }
  p.hunger = Math.max(0, p.hunger - 0.002);
  if (clim.airTemp < 0) p.bodyTemp = Math.max(34.0, p.bodyTemp - 0.0007);
  else if (clim.airTemp > 27) p.bodyTemp = Math.min(39.5, p.bodyTemp + 0.0007);
  if (p.bodyTemp <= 35.0 || p.bodyTemp >= 38.5 || p.hunger <= 0) p.hp = Math.max(0, p.hp - 0.015);
  ctx.save();
  ctx.translate(-(p.x - canvas.width / 2), -(p.y - canvas.height / 2));
  World.drawSkyAndGround(ctx, clim.season, Game.time.hour);
  World.drawStationAndTraffic(ctx, Game.time.hour);
  BotManager.update(p, addChat, triggerIncomingCall);
  for (const b of BotManager.bots) CharacterRenderer.draw(ctx, b);
  CharacterRenderer.draw(ctx, p);
  ctx.restore();
  if (clim.season === 'Зима') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const pt of World.particles) {
      pt.y = (pt.y + pt.speed) % canvas.height; pt.x = (pt.x + 0.5) % canvas.width;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (Game.time.hour >= 21 || Game.time.hour <= 5) { ctx.fillStyle = 'rgba(2,6,23,0.4)'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  const now = new Date();
  document.getElementById('widgetRealClock').textContent = now.toLocaleTimeString('ru-RU');
  document.getElementById('widgetRealDate').textContent = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  const days = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
  const tStr = `${String(Game.time.hour).padStart(2, '0')}:${String(Math.floor(Game.time.minute)).padStart(2, '0')}`;
  document.getElementById('phoneTopTime').textContent = tStr;
  document.getElementById('hudDateTimeBar').textContent = `${tStr} | ${String(Game.time.day).padStart(2, '0')}.${String(Game.time.month).padStart(2, '0')}.${Game.time.year} | ${days[(Game.time.day + 3) % 7]} | ${clim.airTemp > 0 ? '+' : ''}${clim.airTemp}°C`;
  document.getElementById('barHp').style.width = p.hp + '%'; document.getElementById('valHp').textContent = Math.ceil(p.hp);
  document.getElementById('barArmor').style.width = p.armor + '%'; document.getElementById('valArmor').textContent = Math.ceil(p.armor);
  document.getElementById('barHunger').style.width = p.hunger + '%'; document.getElementById('valHunger').textContent = Math.ceil(p.hunger);
  document.getElementById('barEnergy').style.width = p.energy + '%'; document.getElementById('valEnergy').textContent = Math.ceil(p.energy);
  document.getElementById('valTemp').textContent = p.bodyTemp.toFixed(1) + '°';
  document.getElementById('hudMoney').textContent = p.money.toLocaleString('ru-RU') + ' ₽';
  Game.activeInteract = World.interactables.find(it => Math.hypot(p.x - it.x, p.y - it.y) < it.r) || null;
  const pr = document.getElementById('interactPrompt');
  if (Game.activeInteract) { pr.classList.remove('hidden'); document.getElementById('interactText').textContent = Game.activeInteract.text; }
  else pr.classList.add('hidden');
  drawAmazingRadial();
  checkUnconscious();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && Game.phoneOpen) { togglePhone(false); return; }
  if (Game.chatOpen) {
    if (e.key === 'Enter') {
      const inp = document.getElementById('chatInput'), txt = inp.value.trim();
      inp.value = ''; Game.chatOpen = false; document.getElementById('chatInputRow').classList.add('hidden');
      if (txt) { addChat(`${Game.player.shortName} [${Game.player.id}]: ${txt}`); BotManager.onPlayerSpeak(txt, Game.player, addChat); }
    }
    return;
  }
  if (document.activeElement.id === 'callInput') {
    if (e.key === 'Enter' && Game.activeCallBot) {
      const ci = document.getElementById('callInput'), msg = ci.value.trim(); ci.value = '';
      if (msg) {
        const log = document.getElementById('callChatLog');
        log.innerHTML += `<div><b>Вы:</b> ${msg}</div>`;
        BotManager.askAI(Game.activeCallBot, msg, true).then(rep => {
          log.innerHTML += `<div><b>${Game.activeCallBot.shortName}:</b> ${rep.replace(/\[ACTION:.*?\]/g, '')}</div>`;
          log.scrollTop = log.scrollHeight;
        });
      }
    }
    return;
  }
  Game.keys[e.code] = true;
  if (e.code === 'KeyT') { e.preventDefault(); Game.chatOpen = true; document.getElementById('chatInputRow').classList.remove('hidden'); document.getElementById('chatInput').focus(); }
  else if (e.code === 'KeyQ') Game.radialOpen = !Game.radialOpen;
  else if (e.code === 'KeyE') {
    if (Game.incomingCaller) startCall(Game.incomingCaller);
    else if (Game.activeInteract && Game.warmCooldown <= 0 && !Game.player.unconscious) {
      Game.warmCooldown = 180;
      if (Game.activeInteract.id === 'station_enter') { Game.player.bodyTemp = 36.6; addChat('Вы погрелись в теплом холле ЖД Вокзала (36.6°C).', 'chat-sys'); }
      else if (Game.activeInteract.id === 'shop_food' && Game.player.money >= 350) { Game.player.money -= 350; Game.player.hunger = Math.min(100, Game.player.hunger + 30); Game.player.bodyTemp = 36.6; addChat('Вы купили горячий обед и кофе в Магазине 24/7 (-350 ₽).', 'chat-sys'); }
    }
  } else if (e.code === 'KeyN' && Game.incomingCaller) { Game.incomingCaller = null; document.getElementById('incomingCallPopup').classList.add('hidden'); }
  else if (e.code === 'Space' && !Game.player.unconscious && !Game.player.jumping && Game.player.z === 0 && Game.player.energy > 8) {
    e.preventDefault();
    Game.player.jumping = true;
    Game.player.vz = 9;
    Game.player.energy = Math.max(0, Game.player.energy - 8);
  }
});
window.addEventListener('keyup', e => { Game.keys[e.code] = false; });
window.addEventListener('mousemove', e => { Game.mouse.x = e.clientX; Game.mouse.y = e.clientY; });
window.addEventListener('contextmenu', e => { e.preventDefault(); if (Game.radialOpen) Game.radialOpen = false; });
document.getElementById('phoneCloseBtn').onclick = () => togglePhone(false);
document.getElementById('callEndBtn').onclick = () => { Game.activeCallBot = null; document.getElementById('phoneCallPanel').classList.add('hidden'); };
window.addEventListener('mousedown', e => {
  if (Game.radialOpen) {
    if (e.button === 0 && Game.hoveredSlot === 0) { Game.radialOpen = false; togglePhone(true); }
    else if (e.button === 2) Game.radialOpen = false;
    return;
  }
  if (e.button === 2) Game.player.aim = !Game.player.aim;
  if (e.button === 0 && !Game.chatOpen && !Game.phoneOpen && !Game.player.unconscious) {
    Game.player.punchTimer = 14;
    for (const b of BotManager.bots) {
      if (Math.hypot(Game.player.x - b.x, Game.player.y - b.y) < 58) {
        b.hp = Math.max(0, b.hp - 15); b.state = 'fight';
        BotManager.say(b, 'Эй! Ты чего дерешься?!', addChat);
        addWanted(1);
      }
    }
  }
});

World.init();
BotManager.init();
addChat('[ГОВ] Правительство Приморского края: Добро пожаловать во Владивосток Онлайн Beta 2.0!', 'chat-sys');
addChat('Управление: ЦФЫВ — ходьба, Shift — присесть, Ctrl — бег, Пробел — прыжок', 'chat-sys');
addChat('Е — взаимодействие, У — принять звонок, Т — чат, Й — меню, ЛКМ — удар', 'chat-sys');
loop();
