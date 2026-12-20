(function () {
  let lastFallbackReply = '';

  function pickUnique(arr) {
    const filtered = arr.filter(x => x !== lastFallbackReply);
    const list = filtered.length ? filtered : arr;
    const chosen = list[Math.floor(Math.random() * list.length)];
    lastFallbackReply = chosen;
    return chosen;
  }

  BotManager.askAI = async function (bot, text) {
    bot.history.push(`Денис: ${text}`);
    const recent = bot.history.slice(-6).join(' | ');
    const prompt = `Ты живой игрок ${bot.shortName} (${bot.mood}) в CRMP игре Владивосток Онлайн. Диалог: ${recent}. Ответь живо и по-человечески (1-2 предложения на русском) строго на последнюю реплику Дениса. В конце добавь ОДИН тег: [ACTION:STOP], [ACTION:FOLLOW], [ACTION:FLEE], [ACTION:FIGHT], [ACTION:HANDSUP] или [ACTION:FRIEND].`;

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const url = 'https://pollinations.ai' + encodeURIComponent(prompt) + '?model=openai&seed=' + Math.floor(Math.random() * 99999);
      const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(timer);
      if (res.ok) {
        const reply = (await res.text()).trim();
        if (reply && !reply.startsWith('<') && reply.length > 2) return reply;
      }
    } catch (e) {}

    // Мощный локальный диалоговый движок (срабатывает мгновенно, если API недоступно)
    const low = text.toLowerCase().trim();
    const isRude = /(бля|сук|хуй|пизд|ебан|лох|дурак|дебил|идиот|заткнись|пошел на|черт|тварь|урод)/.test(low);

    if (isRude) {
      if (bot.shortName === 'Максим_Громов') {
        return pickUnique([
          'Ты кому это сказал, а?! Сейчас за такие слова прилетит! [ACTION:FIGHT]',
          'Слышь, берега не путай! Повтори еще раз — пожалеешь! [ACTION:FIGHT]',
          'Оборзел совсем? Ну держись, сам напросился! [ACTION:FIGHT]'
        ]);
      }
      if (bot.shortName === 'Алина_Ким' || bot.shortName === 'Дарья_Ковалева') {
        return pickUnique([
          'Фу, какой грубиян! Даже разговаривать с тобой противно! [ACTION:FLEE]',
          'Ты чего материшься?! Совсем воспитания нет, ухожу! [ACTION:FLEE]'
        ]);
      }
      return pickUnique([
        'Молодой человек, следите за языком, вы в общественном месте! [ACTION:STOP]',
        'Не выражайся тут, а то я сейчас полицию позову! [ACTION:STOP]'
      ]);
    }
    if (/(как дела|как сам|че как|чё как|как жизнь|как ты)/.test(low)) {
      return pickUnique([
        'Да потихоньку, вот на площади мерзну, жду знакомого. У тебя как? [ACTION:STOP]',
        'Нормально всё, только ветер с моря пронизывает. Сам как, давно во Владике? [ACTION:STOP]',
        'Жить можно! Правда, кофе бы горячего сейчас выпить. Как твои дела? [ACTION:STOP]'
      ]);
    }
    if (/(привет|здаров|ку|салам|добрый|хай)/.test(low)) {
      return pickUnique([
        `Здарова, Денис! Рад видеть на Привокзальной. Куда путь держишь? [ACTION:STOP]`,
        `Привет! Как настроение сегодня? Погодка во Владивостоке бодрит! [ACTION:STOP]`,
        `О, привет! Не скучаешь тут один? О чем поболтаем? [ACTION:STOP]`
      ]);
    }
    if (/(стой|подожди|остановись|тормози)/.test(low)) {
      return pickUnique([
        'Всё-всё, остановился! Никуда не бегу, слушаю тебя. [ACTION:STOP]',
        'Стою на месте, Денис. Говори, что нужно? [ACTION:STOP]'
      ]);
    }
    if (/(за мной|пошли|идем|идём|двигай)/.test(low)) {
      return pickUnique([
        'Ладно, погнали за тобой, показывай дорогу! [ACTION:FOLLOW]',
        'Хорошо, иду следом. Только не слишком быстро! [ACTION:FOLLOW]'
      ]);
    }
    if (/(уйди|отойди|пшел|вали|исчезни)/.test(low)) {
      return pickUnique([
        'Понял, уже отхожу, не нервничай! [ACTION:FLEE]',
        'Ладно, ухожу, удачи тебе! [ACTION:FLEE]'
      ]);
    }
    if (/(номер|друж|контакт|телефон|77-40-12)/.test(low)) {
      return pickUnique([
        'Записал твой номер! Теперь мы друзья, если что — наберу! [ACTION:FRIEND]',
        'Отлично, сохранил контакт! Будем на связи по телефону. [ACTION:FRIEND]'
      ]);
    }
    if (/(деньг|бабл|рубл|заработ|работ)/.test(low)) {
      return pickUnique([
        'С деньгами сейчас везде непросто, но во Владивостоке крутиться можно! [ACTION:STOP]',
        'Говорят, скоро откроют вакансии в Правительстве и на стройке — там платят хорошо. [ACTION:STOP]'
      ]);
    }
    if (/(холод|мороз|погод|зима|снег)/.test(low)) {
      return pickUnique([
        'Да, влажность у нас жесткая, замерзнуть на раз-два. Зайди в вокзал погрейся! [ACTION:STOP]',
        'Зима во Владивостоке суровая, без горячего пян-се и кофе никуда. [ACTION:STOP]'
      ]);
    }

    return pickUnique([
      `Слушай, ну ты завернул! А если серьезно — какие планы на сегодня в городе? [ACTION:STOP]`,
      `Даже не знаю, что на это сказать... Ты сам-то откуда приехал? [ACTION:STOP]`,
      `Хм, интересный поворот разговора! Расскажи подробнее, что имеешь в виду? [ACTION:STOP]`,
      `Ну ты даешь, Денис! С тобой точно не соскучишься на этом вокзале. [ACTION:STOP]`
    ]);
  };
})();
