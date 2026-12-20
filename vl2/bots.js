const BotManager = {
  bots: [],
  activeTalker: null,

  init() {
    const list = [
      { id: 11, shortName: 'Артем_Волков', keys: ['артем', 'волков'], phone: '+7 (914) 552-18-90', x: 1050, y: 690, coatColor: '#2563eb', pantsColor: '#1e293b', hatColor: '#0f172a', mood: 'веселый парень с Владивостока' },
      { id: 24, shortName: 'Максим_Громов', keys: ['максим', 'макс', 'громов'], phone: '+7 (924) 710-44-12', x: 1390, y: 740, coatColor: '#18181b', pantsColor: '#27272a', hatColor: '#3f3f46', mood: 'дерзкий пацан с района' },
      { id: 33, shortName: 'Алина_Ким', keys: ['алина', 'ким'], phone: '+7 (914) 990-23-11', x: 910, y: 780, coatColor: '#be185d', pantsColor: '#1e293b', hatColor: '#fbcfe8', mood: 'общительная студентка ДВФУ' },
      { id: 47, shortName: 'Виктор_Петрович', keys: ['виктор', 'петрович', 'дед'], phone: '+7 (914) 301-77-65', x: 1560, y: 710, coatColor: '#3f6212', pantsColor: '#1c1917', hatColor: '#713f12', mood: 'бывалый моряк на пенсии' },
      { id: 52, shortName: 'Дарья_Ковалева', keys: ['дарья', 'даша', 'ковалева'], phone: '+7 (902) 481-09-33', x: 760, y: 690, coatColor: '#7e22ce', pantsColor: '#1e293b', hatColor: '#e9d5ff', mood: 'вежливая жительница города' }
    ];
    this.bots = list.map(b => ({
      ...b, hp: 100, state: 'wander', targetX: b.x, targetY: b.y,
      timer: 80, talkTimer: 0, bubbleText: '', bubbleTimer: 0,
      speed: 0, crouch: false, aim: false, handsUp: false, isFriend: false, history: []
    }));
  },

  update(player, addChat, triggerIncomingCall) {
    for (const b of this.bots) {
      if (b.bubbleTimer > 0) b.bubbleTimer--;
      if (b.talkTimer > 0) b.talkTimer--;
      else if (b.state === 'talking') b.state = 'wander';

      const dist = Math.hypot(player.x - b.x, player.y - b.y);
      if (b.state === 'talking') {
        b.speed = 0; // Остановился и слушает игрока!
        continue;
      }
      if (b.state === 'follow') {
        if (dist > 65) { b.targetX = player.x - 48; b.targetY = player.y + 10; }
      } else if (b.state === 'flee') {
        const ang = Math.atan2(b.y - player.y, b.x - player.x);
        b.targetX = b.x + Math.cos(ang) * 180; b.targetY = b.y + Math.sin(ang) * 180;
        if (dist > 420) b.state = 'wander';
      } else if (b.state === 'fight') {
        b.targetX = player.x; b.targetY = player.y;
        if (dist < 46 && Math.random() < 0.03) {
          player.hp = Math.max(0, player.hp - 6);
          this.say(b, 'Получай! Будешь знать как нарываться!', addChat);
        }
      } else {
        b.timer--;
        if (b.timer <= 0) {
          b.timer = 160 + Math.random() * 200;
          b.targetX = Math.max(480, Math.min(2050, b.x + (Math.random() - 0.5) * 260));
          b.targetY = Math.max(640, Math.min(1010, b.y + (Math.random() - 0.5) * 200));
        }
      }

      if (b.isFriend && Math.random() < 0.00025) triggerIncomingCall(b);
      const dx = b.targetX - b.x, dy = b.targetY - b.y, d = Math.hypot(dx, dy);
      if (d > 5 && !b.handsUp) {
        const spd = (b.state === 'flee' || b.state === 'fight') ? 2.7 : 1.15;
        const nx = b.x + (dx / d) * spd, ny = b.y + (dy / d) * spd;
        if (!World.checkCollision(nx, ny, 16)) { b.x = nx; b.y = ny; b.speed = spd; }
        else b.speed = 0;
      } else b.speed = 0;
    }
  },
  say(bot, text, addChat) {
    const clean = text.replace(/\[ACTION:.*?\]/g, '').trim();
    bot.bubbleText = clean;
    bot.bubbleTimer = 320;
    bot.history.push(`${bot.shortName}: ${clean}`);
    if (bot.history.length > 8) bot.history.shift();
    addChat(`${bot.shortName} [${bot.id}]: ${clean}`, 'chat-bot');
  },

  async askAI(bot, text, isPhone = false) {
    bot.history.push(`Денис: ${text}`);
    const context = bot.history.slice(-6).join(' | ');
    const prompt = `Ты живой игрок в CRMP игре Владивосток Онлайн. Имя: ${bot.shortName}, характер: ${bot.mood}. История диалога: ${context}. Денис сейчас сказал: "${text}". Ответь живо, по-человечески (1-2 предложения), поддерживая беседу без повторов. Если он просит остановиться, подойти, пойти за ним, отойти, дать номер или грубит — отреагируй по смыслу и в конце добавь ОДИН тег: [ACTION:STOP], [ACTION:FOLLOW], [ACTION:FLEE], [ACTION:FIGHT], [ACTION:HANDSUP], [ACTION:FRIEND] или [ACTION:NONE].`;

    try {
      const res = await fetch('https://pollinations.ai' + encodeURIComponent(prompt));
      if (!res.ok) throw new Error('net');
      const ans = await res.text();
      if (ans && ans.length > 2) return ans;
      throw new Error('empty');
    } catch {
      const low = text.toLowerCase();
      if (low.includes('стой') || low.includes('подожди') || low.includes('остановись')) return `Остановился, слушаю тебя, Денис! Что хотел? [ACTION:STOP]`;
      if (low.includes('ку') || low.includes('привет') || low.includes('здаров')) return `Привет-привет! Как жизнь во Владивостоке? Чего на вокзале стоишь? [ACTION:STOP]`;
      if (low.includes('номер') || low.includes('друж') || low.includes('77-40-12')) return `Без проблем, записал твой номер! Теперь на связи. [ACTION:FRIEND]`;
      if (low.includes('за мной') || low.includes('идем')) return `Ладно, погнали, показывай куда идти. [ACTION:FOLLOW]`;
      if (low.includes('уйди') || low.includes('отойди')) return `Всё-всё, уже отхожу, не кипятись! [ACTION:FLEE]`;
      if (low.includes('дурак') || low.includes('лох') || low.includes('слышь')) return `Ты за словами следи! Сейчас ответишь за базар! [ACTION:FIGHT]`;
      const flex = [
        `Слушай, ну ты и сказал! А сам-то куда направляешься сейчас? [ACTION:STOP]`,
        `Да уж, во Владике скучно не бывает. Рассказывай, какие планы? [ACTION:STOP]`,
        `Интересная мысль! Кстати, в магазине 24/7 рядом кофе неплохой, если замерз. [ACTION:STOP]`
      ];
      return flex[Math.floor(Math.random() * flex.length)];
    }
  },

  async onPlayerSpeak(text, player, addChat) {
    const low = text.toLowerCase();
    // Сначала ищем, не обратился ли игрок по имени
    let target = this.bots.find(b => b.keys.some(k => low.includes(k))) || this.activeTalker;
    if (!target || Math.hypot(player.x - target.x, player.y - target.y) > 420) {
      let minD = 360;
      for (const b of this.bots) {
        const d = Math.hypot(player.x - b.x, player.y - b.y);
        if (d < minD) { minD = d; target = b; }
      }
    }
    if (!target) return;
    this.activeTalker = target;
    target.state = 'talking';
    target.talkTimer = 650;

    const reply = await this.askAI(target, text, false);
    if (reply.includes('[ACTION:FOLLOW]')) target.state = 'follow';
    else if (reply.includes('[ACTION:FLEE]')) target.state = 'flee';
    else if (reply.includes('[ACTION:FIGHT]')) target.state = 'fight';
    else if (reply.includes('[ACTION:HANDSUP]')) target.handsUp = true;
    else if (reply.includes('[ACTION:FRIEND]')) {
      target.isFriend = true;
      addChat(`Вы подружились с ${target.shortName} и обменялись номерами!`, 'chat-sys');
    }
    this.say(target, reply, addChat);
  }
};
