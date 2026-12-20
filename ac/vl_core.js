window.VLState = JSON.parse(localStorage.getItem('vl_crmp_save_v1')) || {
    player: {
        id: 1,
        name: 'Денис_Вишневский',
        birthDate: '31.05.2006',
        lvl: 1,
        exp: 0,
        hp: 100,
        armour: 0,
        hunger: 100,
        wanted: 0,
        cash: 15000,
        bank: 0,
        adminLvl: 6,
        factionId: 0,
        factionRank: 0,
        warns: 0,
        jailTime: 0,
        skinId: 1,
        x: 1840,
        y: 1780
    },
    world: { timeHours: 14, timeMinutes: 30, online: 518 }
};

window.VLFactions = {
    0: { name: 'Гражданский', short: 'ГРЖ', color: '#94a3b8', ranks: [] },
    1: { name: 'Правительство Прим. края', short: 'ПРАВО', color: '#3b82f6', ranks: ['Водитель', 'Охранник', 'Нач. охраны', 'Секретарь', 'Ст. секретарь', 'Лицензёр', 'Адвокат', 'Депутат', 'Вице-губернатор', 'Губернатор'] },
    2: { name: 'УМВД (ППС)', short: 'ППС', color: '#2563eb', ranks: ['Рядовой', 'Мл. сержант', 'Сержант', 'Старшина', 'Прапорщик', 'Мл. лейтенант', 'Лейтенант', 'Капитан', 'Майор', 'Полковник', 'Генерал-майор'] },
    3: { name: 'ГИБДД (ДПС)', short: 'ДПС', color: '#0284c7', ranks: ['Рядовой', 'Мл. сержант', 'Сержант', 'Старшина', 'Прапорщик', 'Мл. лейтенант', 'Лейтенант', 'Капитан', 'Майор', 'Полковник', 'Генерал-майор'] },
    4: { name: 'УФСБ по Прим. краю', short: 'ФСБ', color: '#1e293b', ranks: ['Стажёр', 'Мл. оперативник', 'Оперативник', 'Ст. оперативник', 'Следователь', 'Инспектор', 'Нач. отдела', 'Зам. начальника', 'Начальник УФСБ', 'Директор ФСБ'] },
    5: { name: 'ЕСС (МЧС и ККБ №1)', short: 'ЕСС', color: '#ef4444', ranks: ['Интерн', 'Фельдшер', 'Спасатель', 'Пожарный', 'Терапевт', 'Хирург', 'Психолог', 'Зав. отделением', 'Зам. начальника', 'Начальник ЕСС'] },
    6: { name: 'Воинская часть', short: 'ВЧ', color: '#16a34a', ranks: ['Рядовой', 'Ефрейтор', 'Мл. сержант', 'Сержант', 'Старшина', 'Прапорщик', 'Лейтенант', 'Капитан', 'Майор', 'Подполковник', 'Полковник', 'Генерал'] },
    7: { name: 'ТРК «Владивосток»', short: 'ТРК', color: '#a855f7', ranks: ['Стажёр', 'Помощник редакции', 'Верстальщик', 'Радиотехник', 'Журналист', 'Ст. журналист', 'Корректор', 'Редактор', 'Зам. директора', 'Директор'] }
};

window.saveVL = function() {
    localStorage.setItem('vl_crmp_save_v1', JSON.stringify(window.VLState));
    if (window.updateVLHud) window.updateVLHud();
};
(function injectVLStyles() {
    const s = document.createElement('style');
    s.textContent = `
        #vl-hud { position: absolute; inset: 0; pointer-events: none; z-index: 9000; }
        .vl-top-right { position: absolute; top: 10px; right: 10px; display: flex; flex-direction: column; align-items: flex-end; gap: 5px; pointer-events: auto; }
        .vl-brand { background: rgba(10, 15, 28, 0.88); border: 1px solid rgba(59, 130, 246, 0.55); border-radius: 8px; padding: 4px 9px; display: flex; align-items: center; gap: 6px; backdrop-filter: blur(4px); }
        .vl-bars { display: flex; gap: 7px; background: rgba(10, 15, 28, 0.88); padding: 5px 8px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); }
        .vl-stat { display: flex; align-items: center; gap: 3px; font-size: 11px; font-weight: 800; }
        .vl-money { background: linear-gradient(90deg, rgba(10,15,28,0.9), rgba(22,163,74,0.35)); border: 1px solid rgba(34,197,94,0.45); border-radius: 8px; padding: 4px 9px; font-size: 12px; font-weight: 800; color: #4ade80; }
        .vl-stars { display: flex; gap: 2px; background: rgba(10,15,28,0.88); padding: 3px 6px; border-radius: 6px; }
        .vl-chat { position: absolute; top: 10px; left: 10px; width: 225px; pointer-events: auto; }
        #vl-chat-log { height: 130px; overflow-y: auto; background: linear-gradient(180deg, rgba(10,15,28,0.82), rgba(10,15,28,0.45)); border-radius: 8px; padding: 6px; font-size: 11px; line-height: 1.35; display: flex; flex-direction: column; gap: 3px; scrollbar-width: none; }
        #vl-chat-log::-webkit-scrollbar { display: none; }
        .vl-chat-row { display: flex; margin-top: 4px; gap: 4px; }
        #vl-chat-in { flex: 1; background: rgba(10, 15, 28, 0.94); border: 1px solid #3b82f6; border-radius: 6px; color: #fff; font-size: 11px; padding: 5px 7px; outline: none; }
        #vl-chat-btn { background: #2563eb; border: none; border-radius: 6px; color: #fff; padding: 0 8px; font-size: 11px; font-weight: 700; cursor: pointer; }
        #vl-joy { position: absolute; bottom: 26px; left: 22px; width: 94px; height: 94px; border-radius: 50%; background: rgba(10,15,28,0.6); border: 2px solid rgba(255,255,255,0.2); pointer-events: auto; touch-action: none; }
        #vl-stick { position: absolute; top: 29px; left: 29px; width: 32px; height: 32px; border-radius: 50%; background: rgba(59,130,246,0.85); border: 2px solid #93c5fd; pointer-events: none; }
        #vl-act { position: absolute; bottom: 36px; right: 20px; width: 64px; height: 64px; border-radius: 50%; background: rgba(37,99,235,0.9); border: 2px solid #bfdbfe; color: #fff; font-weight: 800; font-size: 10px; pointer-events: auto; display: none; align-items: center; justify-content: center; text-align: center; cursor: pointer; }
        .vl-qbar { position: absolute; bottom: 132px; right: 12px; display: flex; flex-direction: column; gap: 5px; pointer-events: auto; }
        .vl-qbtn { background: rgba(10,15,28,0.88); border: 1px solid rgba(59,130,246,0.4); color: #fff; border-radius: 7px; padding: 6px 8px; font-size: 10px; font-weight: 700; cursor: pointer; }
    `;
    document.head.appendChild(s);
})();
window.initVLHud = function() {
    const shell = document.getElementById('game-shell');
    const hud = document.createElement('div');
    hud.id = 'vl-hud';
    hud.innerHTML = `
        <div class="vl-chat">
            <div id="vl-chat-log"></div>
            <div class="vl-chat-row">
                <input id="vl-chat-in" type="text" placeholder="Чат / команда (/help)..." />
                <button id="vl-chat-btn">OK</button>
            </div>
        </div>
        <div class="vl-top-right">
            <div class="vl-brand">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2.5"><polygon points="12 2 22 20 2 20"/></svg>
                <span style="font-size:10px;font-weight:800;letter-spacing:0.4px;">ВЛАДИВОСТОК ОНЛАЙН</span>
                <span id="vl-time" style="font-size:10px;color:#94a3b8;">14:30</span>
            </div>
            <div class="vl-bars">
                <div class="vl-stat" style="color:#f87171;">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="#ef4444"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                    <span id="vl-hp">100</span>
                </div>
                <div class="vl-stat" style="color:#60a5fa;">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="#3b82f6"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>
                    <span id="vl-arm">0</span>
                </div>
                <div class="vl-stat" style="color:#fbbf24;">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="#f59e0b"><circle cx="12" cy="12" r="9"/></svg>
                    <span id="vl-eat">100</span>
                </div>
            </div>
            <div class="vl-money" id="vl-cash">15 000 ₽</div>
            <div class="vl-stars" id="vl-stars"></div>
        </div>
        <div id="vl-joy"><div id="vl-stick"></div></div>
        <button id="vl-act">ВОЙТИ</button>
        <div class="vl-qbar">
            <button class="vl-qbtn" onclick="window.runVLCommand('/mm')">МЕНЮ (/mm)</button>
            <button class="vl-qbtn" onclick="window.runVLCommand('/pass')">ПАСПОРТ</button>
            <button class="vl-qbtn" onclick="window.runVLCommand('/gps')">НАВИГАТОР</button>
        </div>
    `;
    shell.appendChild(hud);
};

window.updateVLHud = function() {
    const p = window.VLState.player;
    const w = window.VLState.world;
    document.getElementById('vl-hp').textContent = Math.round(p.hp);
    document.getElementById('vl-arm').textContent = Math.round(p.armour);
    document.getElementById('vl-eat').textContent = Math.round(p.hunger);
    document.getElementById('vl-cash').textContent = p.cash.toLocaleString('ru-RU') + ' ₽';
    document.getElementById('vl-time').textContent = String(w.timeHours).padStart(2,'0') + ':' + String(w.timeMinutes).padStart(2,'0');
    let stars = '';
    for (let i = 1; i <= 10; i++) {
        stars += `<svg width="9" height="9" viewBox="0 0 24 24" fill="${i <= p.wanted ? '#facc15' : '#334155'}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    }
    document.getElementById('vl-stars').innerHTML = stars;
};
window.addVLChat = function(text, color = '#f8fafc') {
    const log = document.getElementById('vl-chat-log');
    if (!log) return;
    const d = document.createElement('div');
    d.style.color = color;
    d.style.textShadow = '1px 1px 1px #000';
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
};

window.runVLCommand = function(raw) {
    const text = raw.trim();
    if (!text) return;
    const p = window.VLState.player;
    const fac = window.VLFactions[p.factionId];
    if (!text.startsWith('/')) return window.addVLChat(`- ${p.name} [${p.id}]: ${text}`, '#ffffff');

    const parts = text.split(' ');
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    if (cmd === '/me') return arg ? window.addVLChat(`* ${p.name} ${arg}`, '#e879f9') : window.addVLChat('Введите: /me [действие]', '#94a3b8');
    if (cmd === '/do') return arg ? window.addVLChat(`* ${arg} (${p.name})`, '#c084fc') : window.addVLChat('Введите: /do [состояние]', '#94a3b8');
    if (cmd === '/b') return arg ? window.addVLChat(`(( ${p.name} [${p.id}]: ${arg} ))`, '#94a3b8') : null;
    if (cmd === '/try') {
        if (!arg) return window.addVLChat('Введите: /try [действие]', '#94a3b8');
        const ok = Math.random() >= 0.5;
        return window.addVLChat(`* ${p.name} ${arg} | ${ok ? 'Удачно' : 'Неудачно'}`, ok ? '#4ade80' : '#f87171');
    }
    if (cmd === '/r') {
        if (p.factionId === 0) return window.addVLChat('Вы не состоите в организации.', '#f87171');
        return window.addVLChat(`[R] ${fac.ranks[p.factionRank - 1] || 'Сотрудник'} ${p.name}: ${arg}`, '#38bdf8');
    }
    if (cmd === '/gov') {
        if (p.factionId === 0 || p.factionRank < 9) return window.addVLChat('Доступно с 9 ранга организации.', '#f87171');
        return window.addVLChat(`[Гос. новости] ${fac.short} | ${p.name}: ${arg}`, '#60a5fa');
    }
    if (cmd === '/help') {
        window.addVLChat('Чат: /me, /do, /try, /b, /r, /gov', '#93c5fd');
        window.addVLChat('Модули: /mm, /pass, /lic, /med, /ud, /lmenu, /apanel, /gps', '#93c5fd');
        return;
    }
    if (window.onVLModuleCommand && window.onVLModuleCommand(cmd, parts.slice(1))) return;
    window.addVLChat(`Команда ${cmd} не найдена или модуль ещё не подключён.`, '#fbbf24');
};
window.VLWorld = {
    keys: {},
    joy: { active: false, dx: 0, dy: 0 },
    buildings: [
        { id: 'prav', name: 'Правительство Прим. края', city: 'Центр Владивостока', x: 1740, y: 1610, w: 190, h: 110, color: '#cbd5e1', roof: '#475569', marker: '#3b82f6' },
        { id: 'pps', name: 'УМВД России (ППС)', city: 'г. Владивосток', x: 2050, y: 1640, w: 165, h: 100, color: '#94a3b8', roof: '#1e3a8a', marker: '#2563eb' },
        { id: 'dps', name: 'Управление ГИБДД (ДПС)', city: 'Вторая Речка', x: 960, y: 900, w: 170, h: 100, color: '#e2e8f0', roof: '#0369a1', marker: '#0284c7' },
        { id: 'ecc', name: 'Краевая больница №1 (ЕСС)', city: 'Первая Речка', x: 1260, y: 920, w: 195, h: 115, color: '#f8fafc', roof: '#dc2626', marker: '#ef4444' },
        { id: 'fsb', name: 'УФСБ по Приморскому краю', city: 'Алеутская', x: 2700, y: 1100, w: 165, h: 110, color: '#334155', roof: '#0f172a', marker: '#64748b' },
        { id: 'vch', name: 'Воинская часть', city: 'п. Горностай', x: 2650, y: 2600, w: 230, h: 150, color: '#4d7c0f', roof: '#365314', marker: '#22c55e' },
        { id: 'bank', name: 'Примсоцбанк', city: 'Центр Владивостока', x: 1760, y: 1920, w: 145, h: 90, color: '#fef08a', roof: '#ca8a04', marker: '#eab308' },
        { id: 'shop', name: 'Супермаркет 24/7', city: 'Центр Владивостока', x: 1980, y: 1920, w: 115, h: 80, color: '#fed7aa', roof: '#ea580c', marker: '#f97316' }
    ],
    roads: [
        { x: 600, y: 1800, w: 2600, h: 70 }, { x: 600, y: 1050, w: 2400, h: 65 },
        { x: 1900, y: 700, w: 70, h: 2300 }, { x: 1100, y: 700, w: 65, h: 1500 }, { x: 2600, y: 900, w: 65, h: 2000 }
    ]
};

window.addEventListener('DOMContentLoaded', () => {
    window.initVLHud();
    window.updateVLHud();
    const c = document.getElementById('world-canvas');
    const ctx = c.getContext('2d');
    const p = window.VLState.player;

    const input = document.getElementById('vl-chat-in');
    document.getElementById('vl-chat-btn').onclick = () => { window.runVLCommand(input.value); input.value = ''; };
    input.onkeydown = (e) => { if (e.key === 'Enter') { window.runVLCommand(input.value); input.value = ''; } };

    const joy = document.getElementById('vl-joy');
    const stick = document.getElementById('vl-stick');
    const moveJoy = (cx, cy) => {
        const r = joy.getBoundingClientRect();
        let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy);
        if (dist > 32) { dx = (dx / dist) * 32; dy = (dy / dist) * 32; }
        stick.style.transform = `translate(${dx}px, ${dy}px)`;
        window.VLWorld.joy.dx = dx / 32; window.VLWorld.joy.dy = dy / 32;
    };
    joy.ontouchstart = (e) => { window.VLWorld.joy.active = true; moveJoy(e.touches[0].clientX, e.touches[0].clientY); };
    joy.ontouchmove = (e) => { if (window.VLWorld.joy.active) { e.preventDefault(); moveJoy(e.touches[0].clientX, e.touches[0].clientY); } };
    joy.ontouchend = () => { window.VLWorld.joy.active = false; window.VLWorld.joy.dx = 0; window.VLWorld.joy.dy = 0; stick.style.transform = 'translate(0,0)'; };
    window.onkeydown = (e) => window.VLWorld.keys[e.code] = true;
    window.onkeyup = (e) => window.VLWorld.keys[e.code] = false;

    window.addVLChat('Добро пожаловать на сервер ВЛАДИВОСТОК ОНЛАЙН!', '#60a5fa');
    window.addVLChat('Введите /help для просмотра доступных команд.', '#94a3b8');

    function loop() {
        let vx = window.VLWorld.joy.dx, vy = window.VLWorld.joy.dy;
        if (window.VLWorld.keys['KeyW'] || window.VLWorld.keys['ArrowUp']) vy -= 1;
        if (window.VLWorld.keys['KeyS'] || window.VLWorld.keys['ArrowDown']) vy += 1;
        if (window.VLWorld.keys['KeyA'] || window.VLWorld.keys['ArrowLeft']) vx -= 1;
        if (window.VLWorld.keys['KeyD'] || window.VLWorld.keys['ArrowRight']) vx += 1;
        if (vx || vy) { const l = Math.hypot(vx, vy); p.x += (vx / l) * 3.2; p.y += (vy / l) * 3.2; }

        const camX = p.x - c.width / 2, camY = p.y - c.height / 2;
        ctx.fillStyle = '#264224'; ctx.fillRect(0, 0, c.width, c.height);

        window.VLWorld.roads.forEach(r => {
            ctx.fillStyle = '#334155'; ctx.fillRect(r.x - camX, r.y - camY, r.w, r.h);
            ctx.strokeStyle = '#cbd5e1'; ctx.setLineDash([14, 14]); ctx.lineWidth = 2; ctx.beginPath();
            if (r.w > r.h) { ctx.moveTo(r.x - camX, r.y - camY + r.h/2); ctx.lineTo(r.x - camX + r.w, r.y - camY + r.h/2); }
            else { ctx.moveTo(r.x - camX + r.w/2, r.y - camY); ctx.lineTo(r.x - camX + r.w/2, r.y - camY + r.h); }
            ctx.stroke(); ctx.setLineDash([]);
        });

        let near = null;
        window.VLWorld.buildings.forEach(b => {
            const bx = b.x - camX, by = b.y - camY;
            ctx.fillStyle = b.color; ctx.fillRect(bx, by, b.w, b.h);
            ctx.fillStyle = b.roof; ctx.fillRect(bx + 6, by + 6, b.w - 12, b.h - 12);
            ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Segoe UI'; ctx.textAlign = 'center';
            ctx.fillText(b.name, bx + b.w/2, by + b.h/2);
            ctx.fillStyle = '#94a3b8'; ctx.font = '9px Segoe UI'; ctx.fillText(b.city, bx + b.w/2, by + b.h/2 + 12);

            const mx = b.x + b.w/2, my = b.y + b.h + 14;
            ctx.fillStyle = b.marker; ctx.beginPath(); ctx.arc(mx - camX, my - camY, 10, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
            if (Math.hypot(p.x - mx, p.y - my) < 32) near = b;
        });

        const act = document.getElementById('vl-act');
        if (near) {
            act.style.display = 'flex'; act.textContent = 'ВОЙТИ\n' + near.name.split(' ')[0];
            act.onclick = () => window.addVLChat(`[Здание] Вы вошли в: ${near.name}`, '#60a5fa');
        } else { act.style.display = 'none'; }

        const px = p.x - camX, py = p.y - camY;
        ctx.fillStyle = '#3b82f6'; ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(px, py - 5, 7, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText(`${p.name} [${p.id}]`, px, py - 20);

        requestAnimationFrame(loop);
    }
    loop();
});
