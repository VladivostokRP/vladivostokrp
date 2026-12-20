// bots.js — ИИ-граждане Владивостока (CRMP Beta 2.0, чистая архитектура v3)
// Внешний API: https://text.pollinations.ai/{prompt}?model=openai (без ключей)
// Локальный fallback: умный мозг на 25+ категорий + универсальный генератор

const BotManager = {
  bots: [],
  activeTalker: null,
  lastReply: '',

  citizens: [
    { id: 11, shortName: 'Артем_Волков',     keys: ['артем', 'волков'],           phone: '+7 (914) 552-18-90', x: 1050, y: 690,  coatColor: '#2563eb', pantsColor: '#1e293b', hatColor: '#0f172a', mood: 'дерзкий пацан с района, любит подраться',      aggression: 'high' },
    { id: 24, shortName: 'Максим_Громов',    keys: ['максим', 'макс', 'громов'],  phone: '+7 (924) 710-44-12', x: 1390, y: 740,  coatColor: '#18181b', pantsColor: '#27272a', hatColor: '#3f3f46', mood: 'вспыльчивый и агрессивный',                  aggression: 'high' },
    { id: 33, shortName: 'Алина_Ким',        keys: ['алина', 'ким'],              phone: '+7 (914) 990-23-11', x: 910,  y: 780,  coatColor: '#be185d', pantsColor: '#1e293b', hatColor: '#fbcfe8', mood: 'вежливая студентка ДВФУ, гордая',              aggression: 'low'  },
    { id: 47, shortName: 'Виктор_Петрович',  keys: ['виктор', 'петрович', 'дед'], phone: '+7 (914) 301-77-65', x: 1560, y: 710,  coatColor: '#3f6212', pantsColor: '#1c1917', hatColor: '#713f12', mood: 'бывалый моряк на пенсии, ворчливый',           aggression: 'mid'  },
    { id: 52, shortName: 'Дарья_Ковалева',   keys: ['дарья', 'даша', 'ковалева'], phone: '+7 (902) 481-09-33', x: 760,  y: 690,  coatColor: '#7e22ce', pantsColor: '#1e293b', hatColor: '#e9d5ff', mood: 'милая и стеснительная девушка',                aggression: 'low'  },
    { id: 68, shortName: 'Илья_Семёнов',     keys: ['илья', 'семёнов', 'семенов'], phone: '+7 (914) 233-88-41', x: 1780, y: 820,  coatColor: '#166534', pantsColor: '#14532d', hatColor: '#86efac', mood: 'весёлый и общительный парень',                 aggression: 'low'  },
    { id: 79, shortName: 'Ольга_Морозова',   keys: ['ольга', 'морозова'],         phone: '+7 (924) 118-55-07', x: 640,  y: 860,  coatColor: '#6b21a8', pantsColor: '#3b0764', hatColor: '#d8b4fe', mood: 'серьёзная деловая женщина, не терпит хамства', aggression: 'mid'  }
  ],

  init() {
    this.bots = this.citizens.map(c => ({
      ...c,
      hp: 100,
      state: 'wander',
      targetX: c.x,
      targetY: c.y,
      timer: 80 + Math.random() * 120,
      idleTimer: 200 + Math.random() * 400,
      talkTimer: 0,
      bubbleText: '',
      bubbleTimer: 0,
      speed: 0,
      crouch: false,
      aim: false,
      handsUp: false,
      isFriend: false,
      punchTimer: 0,
      history: []
    }));
  },

  update(player, addChat, triggerIncomingCall) {
    for (const b of this.bots) {
      if (b.bubbleTimer > 0) b.bubbleTimer--;
      if (b.talkTimer > 0) b.talkTimer--;
      else if (b.state === 'talking') b.state = 'wander';

      const dist = Math.hypot(player.x - b.x, player.y - b.y);

      if (b.state === 'talking') {
        b.speed = 0;
        continue;
      }

      // Самостоятельное начало диалога
      if (b.state === 'wander' && dist < 280 && !b.handsUp) {
        b.idleTimer--;
        if (b.idleTimer <= 0) {
          b.idleTimer = 300 + Math.random() * 600;
          if (Math.random() < 0.33) {
            this.startBotConversation(b, player, addChat);
            b.state = 'talking';
            b.talkTimer = 600;
            continue;
          }
        }
      } else {
        if (dist > 400) b.idleTimer = 100 + Math.random() * 200;
      }

      if (b.state === 'follow') {
        if (dist > 65) { b.targetX = player.x - 48; b.targetY = player.y + 10; }
        else b.speed = 0;
      } else if (b.state === 'flee') {
        const ang = Math.atan2(b.y - player.y, b.x - player.x);
        b.targetX = b.x + Math.cos(ang) * 220;
        b.targetY = b.y + Math.sin(ang) * 220;
        if (dist > 480) b.state = 'wander';
      } else if (b.state === 'fight') {
        b.targetX = player.x;
        b.targetY = player.y;
        if (dist < 48 && Math.random() < 0.035) {
          player.hp = Math.max(0, player.hp - 7);
          this.say(b, 'Получай! Будешь знать как нарываться!', addChat);
        }
      } else {
        b.timer--;
        if (b.timer <= 0) {
          b.timer = 160 + Math.random() * 220;
          b.targetX = Math.max(480, Math.min(2050, b.x + (Math.random() - 0.5) * 280));
          b.targetY = Math.max(640, Math.min(1010, b.y + (Math.random() - 0.5) * 220));
        }
      }

      if (b.isFriend && Math.random() < 0.00028) triggerIncomingCall(b);

      const dx = b.targetX - b.x, dy = b.targetY - b.y, d = Math.hypot(dx, dy);
      if (d > 5 && !b.handsUp) {
        const spd = (b.state === 'flee' || b.state === 'fight') ? 2.8 : 1.2;
        const nx = b.x + (dx / d) * spd;
        const ny = b.y + (dy / d) * spd;
        if (!World.checkCollision(nx, ny, 16)) { b.x = nx; b.y = ny; b.speed = spd; }
        else b.speed = 0;
      } else {
        b.speed = 0;
      }
    }
  },

  startBotConversation(bot, player, addChat) {
    const starters = [
      `Эй, ${player.shortName}! Как сам? Давно не виделись на площади. [ACTION:STOP]`,
      'Слушай, ты не замерз тут стоять? Ветер сегодня пронизывающий. [ACTION:STOP]',
      'Привет! Ты случайно не знаешь, когда следующий автобус на Артём? [ACTION:STOP]',
      'Здарова! Чего такой серьезный? Может, в бар сходим развеяться? [ACTION:STOP]',
      'Извини, можно спросить? Ты местный или приехал? [ACTION:STOP]'
    ];
    const reply = starters[Math.floor(Math.random() * starters.length)];
    this.activeTalker = bot;
    this.say(bot, reply, addChat);
  },

  say(bot, text, addChat) {
    const clean = text.replace(/\[ACTION:[A-Z]+\]/g, '').trim();
    bot.bubbleText = clean;
    bot.bubbleTimer = 340;
    bot.history.push(`${bot.shortName}: ${clean}`);
    if (bot.history.length > 8) bot.history.shift();
    addChat(`${bot.shortName} [${bot.id}]: ${clean}`, 'chat-bot');
  },

  pick(list) {
    const clean = list.filter(x => x !== this.lastReply);
    const arr = clean.length ? clean : list;
    this.lastReply = arr[Math.floor(Math.random() * arr.length)];
    return this.lastReply;
  },

  // Запрос к внешнему ИИ + умный локальный fallback
  async askAI(bot, text, isPhone = false) {
    bot.history.push(`Денис: ${text}`);
    const context = bot.history.slice(-6).join(' | ');
    const prompt = `Роль: ${bot.shortName} (${bot.mood}), живой игрок в CRMP Владивосток Онлайн. Диалог: ${context}. Ответь 1-2 короткими фразами по-русски строго по смыслу последней реплики Дениса. В конце добавь ОДИН тег: [ACTION:STOP], [ACTION:FOLLOW], [ACTION:FLEE], [ACTION:FIGHT], [ACTION:HANDSUP] или [ACTION:FRIEND].`;

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5500);
      const url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai&seed=${Math.floor(Math.random() * 99999)}`;
      const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(timer);
      if (res.ok) {
        const ans = (await res.text()).trim();
        if (ans && !ans.startsWith('<') && ans.length > 2 && ans.length < 280) return ans;
      }
    } catch (e) { /* сеть недоступна — уходим в локальный мозг */ }

    return this.localBrain(bot, text);
  },

  // Глубокий локальный мозг: 25+ категорий + универсальный генератор
  localBrain(bot, text) {
    const low = text.toLowerCase().trim();
    const isInsult = /(сукин|сука|бля|хуй|пизд|ебан|лох|дурак|дебил|идиот|тварь|урод|заткнись|пошел на|черт|чмо|мудак|козел|придурок)/.test(low);

    // 1. Мат (3 типа реакции)
    if (isInsult) {
      if (bot.aggression === 'high') {
        return this.pick([
          'Ты кого так назвал, а?! Ну всё, сам напросился, сейчас ответишь за базар! [ACTION:FIGHT]',
          'Слышь, берега не путай! За такие слова сразу в челюсть прилетает! [ACTION:FIGHT]',
          'Оборзел совсем?! Повтори ещё раз, если смелый! [ACTION:FIGHT]'
        ]);
      }
      if (bot.aggression === 'low') {
        return this.pick([
          'Фу, какой хам! Даже стоять рядом противно, ухожу отсюда! [ACTION:FLEE]',
          'Ты чего себе позволяешь?! Совсем воспитания нет, я с тобой говорить не буду! [ACTION:FLEE]',
          'Ну и общайся сам с собой, мне такие люди не нужны! [ACTION:FLEE]'
        ]);
      }
      return this.pick([
        'Следи за языком, парень, пока на неприятности не нарвался! [ACTION:STOP]',
        'Не выражайся тут при людях, а то сейчас полицию вызову! [ACTION:STOP]',
        'Ты это кому сказал? Я предупреждаю — ещё раз, и разговор будет коротким. [ACTION:STOP]'
      ]);
    }

    // 2. Приветствия
    if (/(привет|здаров|ку|салам|добрый|хай|здравствуй|здорово)/.test(low)) {
      return this.pick([
        'Здарова, Денис! Рад видеть. Куда путь держишь? [ACTION:STOP]',
        'Привет-привет! Как настроение сегодня? [ACTION:STOP]',
        'О, привет! Давно не виделись на вокзале. Что нового? [ACTION:STOP]'
      ]);
    }

    // 3. Прощания
    if (/(пока|до свидания|прощай|увидимся|всего хорошего|всего доброго)/.test(low)) {
      return this.pick([
        'Давай, до встречи! Не замерзни тут! [ACTION:STOP]',
        'Пока-пока! Удачи тебе во Владике! [ACTION:STOP]',
        'Всего хорошего! Заходи ещё поболтать! [ACTION:STOP]'
      ]);
    }

    // 4. Благодарность
    if (/(спасибо|благодарю|пасиб|сенкс|thanks)/.test(low)) {
      return this.pick([
        'Да не за что! Обращайся, если что! [ACTION:STOP]',
        'Пожалуйста! Рад был помочь! [ACTION:STOP]',
        'Не стоит благодарности! Мы же соседи по городу! [ACTION:STOP]'
      ]);
    }

    // 5. Как дела / как сам
    if (/(как дела|как сам|че как|чё как|как жизнь|как ты|как настроение|как поживаешь)/.test(low)) {
      return this.pick([
        'Да нормально всё, только ветер с бухты пронизывает. Сам как? [ACTION:STOP]',
        'Потихоньку, вот на Привокзальной торчу. У тебя какие движухи? [ACTION:STOP]',
        'Живой-живой, куда я денусь! Ты сам-то как, не замёрз? [ACTION:STOP]'
      ]);
    }

    // 6. Погода / холод / жара
    if (/(холод|мороз|жар|тепло|погод|ветер|снег|дождь|градус)/.test(low)) {
      return this.pick([
        'Да уж, зимой во Владике ветер с Японского моря прямо до костей пробирает! [ACTION:STOP]',
        'Говорят, к весне потеплеет, но это Владивосток — тут всё может быть! [ACTION:STOP]',
        'Я вот уже три слоя одежды надел, и всё равно мёрзну! [ACTION:STOP]'
      ]);
    }

    // 7. Время / дата
    if (/(врем|час|дата|день|недел|месяц|год|когда)/.test(low)) {
      return this.pick([
        'Время летит незаметно, особенно когда на вокзале стоишь! [ACTION:STOP]',
        'Сейчас вроде начало 2026-го, если не ошибаюсь. А ты чего спрашиваешь? [ACTION:STOP]',
        'Да кто его знает, я по телефону смотрю обычно! [ACTION:STOP]'
      ]);
    }

    // 8. Место / город / Владивосток
    if (/(город|владивосток|владик|примор|район|улиц|площад|вокзал)/.test(low)) {
      return this.pick([
        'Владик — город особенный! Тут и море, и сопки, и своя атмосфера! [ACTION:STOP]',
        'Я вот на Привокзальной почти каждый день торчу, привык уже! [ACTION:STOP]',
        'Город большой, но свой человек везде найдётся! [ACTION:STOP]'
      ]);
    }

    // 9. Работа / учёба
    if (/(работ|учёб|учеб|институт|универ|двфу|колледж|школ|офис|начальник|зарплат)/.test(low)) {
      return this.pick([
        'Да вот, пытаюсь найти что-то по душе, но пока не складывается! [ACTION:STOP]',
        'Учёба идёт, ДВФУ — хороший вуз, хоть и сложный! [ACTION:STOP]',
        'Работа есть, но хочется чего-то большего, знаешь? [ACTION:STOP]'
      ]);
    }

    // 10. Семья / друзья / отношения
    if (/(семь|мама|папа|брат|сестр|друг|подруг|парень|девуш|отношен|люб|свидан)/.test(low)) {
      return this.pick([
        'Семья — это главное! Без них никуда! [ACTION:STOP]',
        'Друзья у меня хорошие, всегда поддержат! [ACTION:STOP]',
        'Да вот, ищу свою половинку, но пока не встретил! [ACTION:STOP]'
      ]);
    }

    // 11. Хобби / увлечения
    if (/(хобби|увлеч|интерес|любл|нрав|занима|спорт|музык|фильм|книг|игр)/.test(low)) {
      return this.pick([
        'Я люблю рыбалку на море, это лучше любого отдыха! [ACTION:STOP]',
        'Музыку слушаю разную, но больше рок и рэп! [ACTION:STOP]',
        'В свободное время в тренажёрку хожу, надо форму держать! [ACTION:STOP]'
      ]);
    }

    // 12. Еда / напитки / бар / кафе
    if (/(бар|пив|выпи|бух|кружеч|кафе|поесть|жрать|шаурм|ресторан|еда|кушать|голод)/.test(low)) {
      return this.pick([
        'О, в бар по кружечке — это тема! Погнали, показывай дорогу! [ACTION:FOLLOW]',
        'Я только за! Как раз замерз тут стоять, идём за тобой. [ACTION:FOLLOW]',
        'Давай, я не прочь перекусить. Веди, я сзади! [ACTION:FOLLOW]'
      ]);
    }

    // 13. Команды: стой / подожди
    if (/(стой|подожди|остановись|тормози|не уходи)/.test(low)) {
      return this.pick([
        'Всё, стою на месте, слушаю тебя! Говори. [ACTION:STOP]',
        'Остановился, Денис. Никуда не иду, что нужно? [ACTION:STOP]',
        'Ладно, стою. Только быстро, у меня дела. [ACTION:STOP]'
      ]);
    }

    // 14. Команды: иди за мной / пошли
    if (/(за мной|пошли|идем|идём|двигай|пойдём|пойдем)/.test(low)) {
      return this.pick([
        'Погнали, иду следом за тобой! Показывай дорогу. [ACTION:FOLLOW]',
        'Ладно, веди, я за тобой. Куда идём-то? [ACTION:FOLLOW]',
        'Окей, двинули. Только не быстро, я не успеваю! [ACTION:FOLLOW]'
      ]);
    }

    // 15. Команды: отойди / уйди
    if (/(уйди|отойди|пшел|вали|исчезни|проваливай)/.test(low)) {
      return this.pick([
        'Всё-всё, уже ухожу, не кипятись! [ACTION:FLEE]',
        'Понял, отхожу в сторону. Не нервничай. [ACTION:FLEE]',
        'Ладно-ладно, не кипишуй, я пошёл. [ACTION:FLEE]'
      ]);
    }

    // 16. Команды: руки вверх
    if (/(руки вверх|подними руки|сдавайся)/.test(low)) {
      return this.pick([
        'Э, ты чего?! Ладно-ладно, руки поднимаю, только не бей! [ACTION:HANDSUP]',
        'Спокойно, я не сопротивляюсь, руки вот! [ACTION:HANDSUP]'
      ]);
    }

    // 17. Обмен номерами / дружба
    if (/(номер|друж|контакт|телефон|77-40-12|запиши|добавь)/.test(low)) {
      return this.pick([
        'Записал твой номер! Теперь на связи, если что — наберу. [ACTION:FRIEND]',
        'Отлично, сохранил контакт! Будем дружить, Денис. [ACTION:FRIEND]',
        'Без проблем, теперь мы на короткой ноге. Звони! [ACTION:FRIEND]'
      ]);
    }

    // 18. Обращение по имени
    if (bot.keys.some(k => low === k || low === k + '?' || low === k + '!')) {
      const firstName = bot.shortName.split('_')[0];
      return `Да, я ${firstName}! Слушаю тебя внимательно, Денис. Что хотел? [ACTION:STOP]`;
    }

    // 19. Вопросы (универсальные)
    if (low.includes('?')) {
      return this.pick([
        'Хороший вопрос! Честно говоря, сам об этом думал. А ты как считаешь? [ACTION:STOP]',
        'Да кто ж его знает, во Владике всякое бывает! Сам-то что думаешь? [ACTION:STOP]',
        'Понятия не имею, спроси у кого-нибудь ещё. А вообще — какие планы? [ACTION:STOP]'
      ]);
    }

    // 20. Шутки / юмор
    if (/(шутк|анекдот|смешн|ржа|лол|ахах|хаха|юмор)/.test(low)) {
      return this.pick([
        'Знаешь, почему во Владивостоке все ходят в куртках? Потому что ветер с моря не шутит! [ACTION:STOP]',
        'Анекдоты я не мастер рассказывать, но могу посмеяться вместе с тобой! [ACTION:STOP]',
        'Юмор — это хорошо, но давай без пошлости, ладно? [ACTION:STOP]'
      ]);
    }

    // 21. Комплименты
    if (/(красив|классн|крут|молодец|умн|хорош|отличн|супер|огонь)/.test(low)) {
      return this.pick([
        'Спасибо, приятно слышать! Ты тоже ничего! [ACTION:STOP]',
        'Ой, да ладно тебе! Но всё равно спасибо! [ACTION:STOP]',
        'Ну ты и льстец! Но мне нравится! [ACTION:STOP]'
      ]);
    }

    // 22. Новости / события
    if (/(новост|событ|происш|случил|узнал|слышал)/.test(low)) {
      return this.pick([
        'Да я тут на вокзале торчу, откуда мне новости знать! [ACTION:STOP]',
        'Слышал, что-то в центре города случилось, но подробности не знаю! [ACTION:STOP]',
        'Новости я в телефоне смотрю обычно, тут не до этого! [ACTION:STOP]'
      ]);
    }

    // 23. Помощь / совет
    if (/(помо|совет|подскаж|расскаж|объясн|науч)/.test(low)) {
      return this.pick([
        'Да я сам не всё знаю, но чем смогу — помогу! [ACTION:STOP]',
        'Спрашивай, попробую ответить! [ACTION:STOP]',
        'Совет дать легко, а вот следовать ему — сложнее! [ACTION:STOP]'
      ]);
    }

    // 24. Жалобы / проблемы
    if (/(плохо|устал|бол|проблем|трудн|тяжел|замуч|надоел)/.test(low)) {
      return this.pick([
        'Да, жизнь не сахар, но надо держаться! [ACTION:STOP]',
        'Понимаю тебя, сам иногда устаю от всего! [ACTION:STOP]',
        'Всё будет хорошо, главное — не сдаваться! [ACTION:STOP]'
      ]);
    }

    // 25. Планы / будущее
    if (/(план|будущ|мечт|хочу|жела|цел|намерен)/.test(low)) {
      return this.pick([
        'Планы у меня большие, но пока не всё получается! [ACTION:STOP]',
        'Хочу найти хорошую работу и settle down, как говорится! [ACTION:STOP]',
        'Мечтаю уехать куда-нибудь в тёплые края, но это пока мечты! [ACTION:STOP]'
      ]);
    }

    // 26. Универсальный генератор для любых тем (анализ контекста)
    const contextWords = low.split(/\s+/).filter(w => w.length > 3);
    if (contextWords.length > 0) {
      const topic = contextWords[contextWords.length - 1];
      return this.pick([
        `Интересная тема про ${topic}! Расскажи подробнее, что думаешь? [ACTION:STOP]`,
        `О, ${topic} — это серьёзно! А я вот об этом не задумывался! [ACTION:STOP]`,
        `Да, ${topic} — важная тема! Давай обсудим, что ли! [ACTION:STOP]`
      ]);
    }

    // 27. Финальный fallback — общие фразы с характером
    return this.pick([
      'Понял тебя, Денис! Ну и какие у нас дальше планы на сегодня? [ACTION:STOP]',
      'Слушай, ну ты и выдал! Рассказывай дальше, интересно же. [ACTION:STOP]',
      'Да уж, с тобой на этом вокзале точно не заскучаешь! Что дальше? [ACTION:STOP]',
      'Конечно понимаю! Я ж не бот какой-то бездушный, нормальный житель Владивостока. [ACTION:STOP]',
      'Да-да, всё верно. Ну ты давай по делу — чем займёмся? [ACTION:STOP]'
    ]);
  },

  async onPlayerSpeak(text, player, addChat) {
    const low = text.toLowerCase();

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
    target.talkTimer = 680;

    const reply = await this.askAI(target, text, false);

    if (reply.includes('[ACTION:FOLLOW]'))   target.state = 'follow';
    else if (reply.includes('[ACTION:FLEE]'))   target.state = 'flee';
    else if (reply.includes('[ACTION:FIGHT]'))  target.state = 'fight';
    else if (reply.includes('[ACTION:HANDSUP]')) target.handsUp = true;
    else if (reply.includes('[ACTION:FRIEND]')) {
      target.isFriend = true;
      addChat(`Вы подружились с ${target.shortName} и обменялись номерами!`, 'chat-sys');
    }

    this.say(target, reply, addChat);
  }
};
