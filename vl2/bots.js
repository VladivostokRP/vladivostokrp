const BotManager = {
  bots: [],

  init() {
    const list = [
      { id: 11, shortName: 'Артем_Волков', phone: '+7 (914) 552-18-90', x: 1120, y: 820, coatColor: '#1d4ed8', pantsColor: '#0f172a', hatColor: '#1e293b', mood: 'дружелюбный парень с Владивостока, любит поболтать и пошутить' },
      { id: 24, shortName: 'Максим_Громов', phone: '+7 (924) 710-44-12', x: 1480, y: 890, coatColor: '#18181b', pantsColor: '#27272a', hatColor: '#3f3f46', mood: 'дерзкий пацан с района, сразу огрызается на хамство, но уважает смелых' },
      { id: 33, shortName: 'Елена_Соколова', phone: '+7 (902) 481-09-33', x: 960, y: 980, coatColor: '#be185d', pantsColor: '#1e293b', hatColor: '#fbcfe8', mood: 'вежливая девушка, ждет поезд, охотно подскажет дорогу' },
      { id: 47, shortName: 'Виктор_Петрович', phone: '+7 (914) 301-77-65', x: 1710, y: 840, coatColor: '#3f6212', pantsColor: '#1c1917', hatColor: '#713f12', mood: 'бывалый моряк на пенсии, ворчливый но душевный' },
      { id: 52, shortName: 'Кирилл_Морозов', phone: '+7 (994) 012-88-41', x: 1340, y: 1180, coatColor: '#0369a1', pantsColor: '#0f172a', hatColor: '#334155', mood: 'таксист на перекуре, знает все сплетни города' },
      { id: 65, shortName: 'Алина_Ким', phone: '+7 (914) 990-23-11', x: 840, y: 830, coatColor: '#7e22ce', pantsColor: '#1e293b', hatColor: '#e9d5ff', mood: 'студентка ДВФУ, веселая и общительная' },
      { id: 79, shortName: 'Руслан_Тихий', phone: '+7 (924) 615-30-07', x: 1620, y: 1090, coatColor: '#374151', pantsColor: '#111827', hatColor: '#1f2937', mood: 'спокойный работяга, не любит суету и беспредел' }
    ];
    this.bots = list.map(b => ({
      ...b, hp: 100, state: 'wander', targetX: b.x, targetY: b.y,
      timer: 60 + Math.random() * 140, approachCooldown: 0,
      bubbleText: '', bubbleTimer: 0, speed: 0, crouch: false, aim: false, handsUp: false, isFriend: false
    }));
  },
  update(player, addChat, triggerIncomingCall) {
    for (const b of this.bots) {
      if (b.bubbleTimer > 0) b.bubbleTimer--;
      if (b.approachCooldown > 0) b.approachCooldown--;
      const dist = Math.hypot(player.x - b.x, player.y - b.y);

      // ИИ-гражданин сам подходит заговорить
      if (b.state === 'wander' && dist < 240 && dist > 75 && b.approachCooldown <= 0 && Math.random() < 0.0018) {
        b.state = 'approach';
        b.approachCooldown = 2600;
      }

      if (b.state === 'approach') {
        b.targetX = player.x - 46; b.targetY = player.y + 10;
        if (dist < 62) {
          b.state = 'wander';
          const openers = [
            'Здарова, земляк! Не подскажешь, который час?',
            'Привет! Только приехал во Владивосток или местный?',
            'Слушай, погодка сегодня бодрая, да? Как сам?'
          ];
          this.say(b, openers[Math.floor(Math.random() * openers.length)], addChat);
        }
      } else if (b.state === 'follow') {
        if (dist > 65) { b.targetX = player.x - 45; b.targetY = player.y + 12; }
      } else if (b.state === 'flee') {
        const ang = Math.atan2(b.y - player.y, b.x - player.x);
        b.targetX = b.x + Math.cos(ang) * 160; b.targetY = b.y + Math.sin(ang) * 160;
        if (dist > 420) b.state = 'wander';
      } else if (b.state === 'fight') {
        b.targetX = player.x; b.targetY = player.y;
        if (dist < 44 && Math.random() < 0.035) {
          player.hp = Math.max(0, player.hp - 6);
          this.say(b, 'Получай! Будешь знать как нарываться!', addChat);
        }
      } else {
        b.timer--;
        if (b.timer <= 0) {
          b.timer = 150 + Math.random() * 220;
          b.targetX = Math.max(480, Math.min(2080, b.x + (Math.random() - 0.5) * 280));
          b.targetY = Math.max(690, Math.min(1320, b.y + (Math.random() - 0.5) * 240));
        }
      }

      // Друг может сам позвонить игроку
      if (b.isFriend && Math.random() < 0.00025) triggerIncomingCall(b);

      const dx = b.targetX - b.x, dy = b.targetY - b.y;
      const d = Math.hypot(dx, dy);
      if (d > 4 && !b.handsUp) {
        const spd = (b.state === 'flee' || b.state === 'fight') ? 2.7 : 1.15;
        const nx = b.x + (dx / d) * spd, ny = b.y + (dy / d) * spd;
        if (!World.checkCollision(nx, ny, 15)) { b.x = nx; b.y = ny; b.speed = spd; }
        else b.speed = 0;
      } else b.speed = 0;
    }
  },
  say(bot, text, addChat) {
    const clean = text.replace(/\[ACTION:.*?\]/g, '').trim();
    bot.bubbleText = clean;
    bot.bubbleTimer = 280;
    addChat(`${bot.shortName} [${bot.id}]: ${clean}`, 'chat-bot');
  },

  async askAI(bot, text, isPhoneCall = false) {
    const prompt = `Ты живой игрок в CRMP игре Владивосток Онлайн. Твое имя ${bot.shortName}, характер: ${bot.mood}. Игрок Денис Вишневский ${isPhoneCall ? 'говорит с тобой по телефону' : 'сказал тебе рядом'}: "${text}". Ответь 1 короткой естественной фразой по-русски. В конце добавь тег: [ACTION:NONE], [ACTION:FOLLOW], [ACTION:FLEE], [ACTION:FIGHT], [ACTION:HANDSUP] или [ACTION:FRIEND] (если он предложил дружить или дал свой номер).`;
    try {
      const res = await fetch('https://pollinations.ai' + encodeURIComponent(prompt));
      if (!res.ok) throw new Error('err');
      return await res.text();
    } catch {
      const low = text.toLowerCase();
      if (low.includes('номер') || low.includes('друж') || low.includes('77-40-12')) return 'Записал твой номер! На связи, братан! [ACTION:FRIEND]';
      if (low.includes('за мной') || low.includes('идем')) return 'Хорошо, иду за тобой. [ACTION:FOLLOW]';
      if (low.includes('уйди') || low.includes('отойди')) return 'Ладно-ладно, уже ухожу! [ACTION:FLEE]';
      if (low.includes('руки')) return 'Поднял руки, не стреляй! [ACTION:HANDSUP]';
      if (low.includes('лох') || low.includes('дурак') || low.includes('слышь')) return 'Ты следи за языком! Сейчас получишь! [ACTION:FIGHT]';
      return 'Понял тебя! Ну и дела творятся на вокзале сегодня.';
    }
  },

  async onPlayerSpeak(text, player, addChat) {
    let nearest = null, minD = 330;
    for (const b of this.bots) {
      const d = Math.hypot(player.x - b.x, player.y - b.y);
      if (d < minD) { minD = d; nearest = b; }
    }
    if (!nearest) return;
    const reply = await this.askAI(nearest, text, false);
    if (reply.includes('[ACTION:FOLLOW]')) nearest.state = 'follow';
    else if (reply.includes('[ACTION:FLEE]')) nearest.state = 'flee';
    else if (reply.includes('[ACTION:FIGHT]')) nearest.state = 'fight';
    else if (reply.includes('[ACTION:HANDSUP]')) nearest.handsUp = true;
    else if (reply.includes('[ACTION:FRIEND]')) {
      nearest.isFriend = true;
      addChat(`Вы подружились с ${nearest.shortName} и обменялись номерами!`, 'chat-sys');
    }
    this.say(nearest, reply, addChat);
  }
};
