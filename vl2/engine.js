const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const Game = {
  player: {
    name: 'Денис Григорьевич Вишневский', shortName: 'Денис_Вишневский', id: 1,
    birthDate: '31.05.2006', citizenship: 'Гражданин РФ',
    x: 1300, y: 740, hp: 100, armor: 0, hunger: 85, energy: 100, bodyTemp: 36.6, money: 20000,
    wanted: 0, wantedDecayMin: 0,
    speed: 0, sprint: false, crouch: false, aim: false, handsUp: false,
    coatColor: '#0284c7', pantsColor: '#0f172a', hatColor: '#1e293b',
    inventory: [{ id: 1, name: 'Паспорт РФ' }, { id: 2, name: 'Смартфон (номер 77-40-12)' }]
  },
  time: { year: 2026, month: 1, day: 1, hour: 8, minute: 0 },
  dailyTempOffset: -2,
  keys: {}, chatOpen: false, radialOpen: false, phoneOpen: false,
  incomingCaller: null, activeCallBot: null,
  mouse: { x: 0, y: 0 }, activeInteract: null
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
  const wrap = document.getElementById('phoneWrapper');
  const scr = document.getElementById('phoneScreen');
  if (open) {
    wrap.classList.remove('phone-hidden');
    wrap.classList.add('phone-visible');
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
  Game.incomingCaller = null;
  Game.activeCallBot = bot;
  document.getElementById('incomingCallPopup').classList.add('hidden');
  togglePhone(true);
  document.getElementById('phoneCallPanel').classList.remove('hidden');
  document.getElementById('callPeerName').textContent = bot.shortName;
  document.getElementById('callChatLog').innerHTML = `<div><b>${bot.shortName}:</b> Алло, здорова! Как жизнь?</div>`;
}

function getClimate() {
  const m = Game.time.month, h = Game.time.hour;
  let season = 'Зима', base = -13, weather = 'Ясно';
  if (m >= 3 && m <= 5) { season = 'Весна'; base = 8; weather = 'Облачно'; }
  else if (m >= 6 && m <= 8) { season = 'Лето'; base = 24; weather = 'Ясно'; }
  else if (m >= 9 && m <= 11) { season = 'Осень'; base = 10; weather = 'Ветрено'; }
  if (season === 'Зима' && h % 5 === 0) weather = 'Снег';
  const dayNightShift = (h >= 12 && h <= 17) ? 3 : (h >= 22 || h <= 6) ? -4 : 0;
  return { season, weather, airTemp: base + dayNightShift + Game.dailyTempOffset };
}
function drawRadialMenu() {
  if (!Game.radialOpen) return;
  const cx = canvas.width / 2, cy = canvas.height / 2;
  const slots = ['Телефон', 'Скоро...', 'Скоро...', 'Скоро...', 'Скоро...', 'Скоро...'];
  ctx.save();
  ctx.fillStyle = 'rgba(13, 17, 23, 0.72)';
  ctx.beginPath(); ctx.arc(cx, cy, 165, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)'; ctx.lineWidth = 2; ctx.stroke();
  const step = (Math.PI * 2) / slots.length;
  slots.forEach((label, i) => {
    const mid = i * step - Math.PI / 2 + step / 2;
    const lx = cx + Math.cos(mid) * 108, ly = cy + Math.sin(mid) * 108;
    const hover = i === 0 && Math.hypot(Game.mouse.x - lx, Game.mouse.y - ly) < 52;
    ctx.fillStyle = i === 0 ? (hover ? '#38bdf8' : '#ffffff') : '#64748b';
    ctx.font = i === 0 ? 'bold 14px Segoe UI' : '12px Segoe UI';
    ctx.textAlign = 'center';
    ctx.fillText(label, lx, ly);
  });
  ctx.restore();
}

function loop() {
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const p = Game.player, clim = getClimate();

  // 1 игровой час = 2 реальные минуты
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
    if (Game.time.hour >= 24) { Game.time.hour = 0; Game.time.day++; Game.dailyTempOffset = Math.floor(Math.random() * 7) - 3; }
    if (Game.time.day > 30) { Game.time.day = 1; Game.time.month++; }
    if (Game.time.month > 12) { Game.time.month = 1; Game.time.year++; }
  }

  // Движение (ЦФЫВ + Shift присед + Ctrl бег)
  if (!Game.chatOpen && document.activeElement.id !== 'callInput') {
    p.crouch = !!Game.keys['ShiftLeft'];
    p.sprint = !!Game.keys['ControlLeft'] && p.energy > 5 && !p.crouch;
    const spd = p.crouch ? 1.4 : (p.sprint ? 4.3 : 2.5);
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

  // Температура тела и голод
  p.hunger = Math.max(0, p.hunger - 0.002);
  if (clim.airTemp < 0) p.bodyTemp = Math.max(34.0, p.bodyTemp - 0.0008);
  else if (clim.airTemp > 27) p.bodyTemp = Math.min(39.5, p.bodyTemp + 0.0008);
  if (p.bodyTemp <= 35.0 || p.bodyTemp >= 38.5 || p.hunger <= 0) p.hp = Math.max(0, p.hp - 0.015);

  // Отрисовка
  ctx.save();
  ctx.translate(-(p.x - canvas.width / 2), -(p.y - canvas.height / 2));
  World.drawBackdropAndRails(ctx, clim.season, Game.time.hour);
  World.drawGroundAndCars(ctx, clim.season);
  World.drawStationFacade(ctx, Game.time.hour);
  BotManager.update(p, addChat, triggerIncomingCall);
  for (const b of BotManager.bots) CharacterRenderer.draw(ctx, b);
  CharacterRenderer.draw(ctx, p);
  ctx.restore();

  if (clim.weather === 'Снег') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const pt of World.particles) {
      pt.y = (pt.y + pt.speed) % canvas.height; pt.x = (pt.x + 0.5) % canvas.width;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (Game.time.hour >= 21 || Game.time.hour <= 5) {
    ctx.fillStyle = 'rgba(2,6,23,0.42)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Реальные часы на виджете телефона
  const now = new Date();
  document.getElementById('widgetRealClock').textContent = now.toLocaleTimeString('ru-RU');
  document.getElementById('widgetRealDate').textContent = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });

  // HUD
  const tStr = `${String(Game.time.hour).padStart(2, '0')}:${String(Math.floor(Game.time.minute)).padStart(2, '0')}`;
  document.getElementById('hudTime').textContent = tStr;
  document.getElementById('phoneTopTime').textContent = tStr;
  document.getElementById('hudDate').textContent = `${String(Game.time.day).padStart(2, '0')}.${String(Game.time.month).padStart(2, '0')}.${Game.time.year}`;
  document.getElementById('hudWeather').textContent = `${clim.season} • ${clim.weather} • ${clim.airTemp > 0 ? '+' : ''}${clim.airTemp}°C`;
  document.getElementById('barHp').style.width = p.hp + '%'; document.getElementById('valHp').textContent = Math.ceil(p.hp);
  document.getElementById('barHunger').style.width = p.hunger + '%'; document.getElementById('valHunger').textContent = Math.ceil(p.hunger);
  document.getElementById('barEnergy').style.width = p.energy + '%'; document.getElementById('valEnergy').textContent = Math.ceil(p.energy);
  document.getElementById('valTemp').textContent = p.bodyTemp.toFixed(1) + '°';

  Game.activeInteract = World.interactables.find(it => Math.hypot(p.x - it.x, p.y - it.y) < it.r) || null;
  const pr = document.getElementById('interactPrompt');
  if (Game.activeInteract) { pr.classList.remove('hidden'); document.getElementById('interactText').textContent = Game.activeInteract.text; }
  else pr.classList.add('hidden');

  drawRadialMenu();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && Game.phoneOpen) { togglePhone(false); return; }
  if (Game.chatOpen) {
    if (e.key === 'Enter') {
      const inp = document.getElementById('chatInput');
      const txt = inp.value.trim(); inp.value = '';
      Game.chatOpen = false; document.getElementById('chatInputRow').classList.add('hidden');
      if (txt) { addChat(`${Game.player.shortName} [${Game.player.id}]: ${txt}`); BotManager.onPlayerSpeak(txt, Game.player, addChat); }
    }
    return;
  }
  if (document.activeElement.id === 'callInput') {
    if (e.key === 'Enter' && Game.activeCallBot) {
      const ci = document.getElementById('callInput');
      const msg = ci.value.trim(); ci.value = '';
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
    else if (Game.activeInteract) {
      if (Game.activeInteract.id === 'kiosk_food' && Game.player.money >= 350) { Game.player.money -= 350; Game.player.hunger = Math.min(100, Game.player.hunger + 30); Game.player.bodyTemp = 36.6; addChat('Вы выпили горячий кофе и съели пян-се (-350 ₽).', 'chat-sys'); }
      else if (Game.activeInteract.id === 'station_enter') { Game.player.bodyTemp = 36.6; addChat('Вы зашли в здание ЖД Вокзала и согрелись.', 'chat-sys'); }
      else if (Game.activeInteract.id === 'atm_use') addChat(`Баланс наличных: ${Game.player.money.toLocaleString('ru-RU')} ₽`, 'chat-sys');
    }
  } else if (e.code === 'KeyN' && Game.incomingCaller) { // Клавиша Т — отклонить звонок
    Game.incomingCaller = null; document.getElementById('incomingCallPopup').classList.add('hidden');
  }
});

window.addEventListener('keyup', e => { Game.keys[e.code] = false; });
window.addEventListener('mousemove', e => { Game.mouse.x = e.clientX; Game.mouse.y = e.clientY; });
window.addEventListener('contextmenu', e => e.preventDefault());
document.getElementById('phoneCloseBtn').onclick = () => togglePhone(false);
document.getElementById('callEndBtn').onclick = () => { Game.activeCallBot = null; document.getElementById('phoneCallPanel').classList.add('hidden'); };

window.addEventListener('mousedown', e => {
  if (Game.radialOpen && e.button === 0) {
    const cx = canvas.width / 2, cy = canvas.height / 2;
    const mid = -Math.PI / 2 + Math.PI / 6;
    if (Math.hypot(e.clientX - (cx + Math.cos(mid) * 108), e.clientY - (cy + Math.sin(mid) * 108)) < 52) {
      Game.radialOpen = false; togglePhone(true);
    }
    return;
  }
  if (e.button === 2) Game.player.aim = !Game.player.aim;
  if (e.button === 0 && !Game.chatOpen && !Game.phoneOpen) {
    for (const b of BotManager.bots) {
      if (Math.hypot(Game.player.x - b.x, Game.player.y - b.y) < 56) {
        b.hp = Math.max(0, b.hp - 15); b.state = 'fight';
        BotManager.say(b, 'Эй! Ты чего руками машешь?!', addChat);
        addWanted(1);
      }
    }
  }
});

World.initParticles();
BotManager.init();
addChat('Добро пожаловать во Владивосток Онлайн Beta 2.0!', 'chat-sys');
addChat('Нажмите Е для общения с ИИ-гражданами, Й для круглого меню (Телефон).', 'chat-sys');
loop();
