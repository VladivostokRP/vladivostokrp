(function () {
  const API_HOST = ['https:/', 'text.pollinations.ai'].join('/');
  let lastReply = '';

  function pick(list) {
    const clean = list.filter(x => x !== lastReply);
    const arr = clean.length ? clean : list;
    lastReply = arr[Math.floor(Math.random() * arr.length)];
    return lastReply;
  }

  BotManager.askAI = async function (bot, text) {
    bot.history.push(`Денис: ${text}`);
    const ctx = bot.history.slice(-6).join(' | ');
    const prompt = `Ты ${bot.shortName} (${bot.mood}), живой игрок в CRMP Владивосток. Диалог: ${ctx}. Ответь 1-2 короткими фразами по-русски строго по смыслу последней фразы Дениса. В конце добавь тег [ACTION:STOP], [ACTION:FOLLOW], [ACTION:FLEE], [ACTION:FIGHT], [ACTION:HANDSUP] или [ACTION:FRIEND].`;

    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5500);
      const res = await fetch(API_HOST + '/' + encodeURIComponent(prompt) + '?model=openai&seed=' + Math.floor(Math.random() * 99999), {
        signal: ctrl.signal,
        cache: 'no-store'
      });
      clearTimeout(t);
      if (res.ok) {
        const ans = (await res.text()).trim();
        if (ans && !ans.startsWith('<') && ans.length > 2) return ans;
      }
    } catch (e) {}

    // Умный локальный мозг (если внешний сервер перегружен или заблокирован)
    const low = text.toLowerCase().trim();
    const isInsult = /(сукин|сука|бля|хуй|пизд|ебан|лох|дурак|дебил|идиот|тварь|урод|заткнись|пошел|черт|чмо|мудак)/.test(low);
    if (isInsult) {
      if (bot.shortName === 'Максим_Громов' || bot.shortName === 'Артем_Волков') {
        return pick([
          'Ты кого так назвал, а?! Ну всё, сам напросился, сейчас ответишь! [ACTION:FIGHT]',
          'Слышь, берега не путай! За такие слова сразу в челюсть прилетает! [ACTION:FIGHT]',
          'Оборзел совсем?! Повтори еще раз, если смелый! [ACTION:FIGHT]'
        ]);
      }
      if (bot.shortName === 'Алина_Ким' || bot.shortName === 'Дарья_Ковалева') {
        return pick([
          'Фу, какой хам! Даже стоять рядом противно, ухожу! [ACTION:FLEE]',
          'Ты чего себе позволяешь?! Совсем воспитания нет! [ACTION:FLEE]'
        ]);
      }
      return pick([
        'Следи за языком, парень, пока не нарвался на неприятности! [ACTION:STOP]',
        'Не выражайся тут, а то сейчас полицию вызову! [ACTION:STOP]'
      ]);
    }
    if (/(бар|пив|выпи|бух|кружеч|кафе|поесть|жрать)/.test(low)) {
      return pick([
        'О, в бар по кружечке — это тема! Погнали, показывай дорогу! [ACTION:FOLLOW]',
        'Я только за! Как раз замерз тут стоять, идем за тобой! [ACTION:FOLLOW]'
      ]);
    }
    if (/(как дела|как сам|че как|чё как|как жизнь|как ты)/.test(low)) {
      return pick([
        'Да нормально всё, только ветер с бухты пронизывает. Сам как? [ACTION:STOP]',
        'Потихоньку, вот на Привокзальной торчу. У тебя какие движухи? [ACTION:STOP]'
      ]);
    }
    if (/(привет|здаров|ку|салам|добрый|хай)/.test(low)) {
      return pick([
        'Здарова, Денис! Рад видеть. Куда путь держишь? [ACTION:STOP]',
        'Привет-привет! Как настроение сегодня? [ACTION:STOP]'
      ]);
    }
    if (/(стой|подожди|остановись|тормози)/.test(low)) {
      return pick([
        'Всё, стою на месте, слушаю тебя! [ACTION:STOP]',
        'Остановился, Денис. Говори, что нужно? [ACTION:STOP]'
      ]);
    }
    if (/(за мной|пошли|идем|идём|двигай)/.test(low)) {
      return pick([
        'Погнали, иду следом за тобой! [ACTION:FOLLOW]',
        'Ладно, показывай куда идти, я за тобой. [ACTION:FOLLOW]'
      ]);
    }
    if (/(уйди|отойди|пшел|вали|исчезни)/.test(low)) {
      return pick([
        'Всё-всё, уже ухожу, не кипятись! [ACTION:FLEE]',
        'Понял, отхожу в сторону. [ACTION:FLEE]'
      ]);
    }
    if (/(номер|друж|контакт|телефон|77-40-12)/.test(low)) {
      return pick([
        'Записал твой номер! Теперь на связи, если что — наберу! [ACTION:FRIEND]',
        'Отлично, сохранил контакт! Будем дружить. [ACTION:FRIEND]'
      ]);
    }
    if (low.includes('?')) {
      return pick([
        'Хороший вопрос! Честно говоря, сам об этом думал. А ты как считаешь? [ACTION:STOP]',
        'Да кто ж его знает, во Владике всякое бывает! Сам-то что думаешь? [ACTION:STOP]'
      ]);
    }

    return pick([
      'Понял тебя, Денис! Ну и какие у нас дальше планы на сегодня? [ACTION:STOP]',
      'Слушай, ну ты и выдал! Рассказывай дальше, интересно же. [ACTION:STOP]',
      'Да уж, с тобой на этом вокзале точно не заскучаешь! [ACTION:STOP]'
    ]);
  };
})();
