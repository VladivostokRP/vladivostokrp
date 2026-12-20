(function () {
  BotManager.askAI = async function (bot, text) {
    bot.history.push(`Денис: ${text}`);
    const dialog = bot.history.slice(-8).join('\n');
    const sys = `Ты живой человек и игрок ${bot.shortName} (${bot.mood}) в CRMP игре Владивосток Онлайн (на Привокзальной площади). Веди естественный, живой диалог по-русски на любую тему (бар, выпивка, работа, девушки, разборки, погода, приказы). Отвечай 1-2 короткими разговорными фразами прямо по сути последней реплики Дениса. В конце строки добавь ОДИН тег: [ACTION:STOP], [ACTION:FOLLOW], [ACTION:FLEE], [ACTION:FIGHT], [ACTION:HANDSUP] или [ACTION:FRIEND].`;

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      const res = await fetch('https://pollinations.ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          messages: [
            { role: 'system', content: sys },
            { role: 'user', content: `История разговора:\n${dialog}\n\nОтветь от лица ${bot.shortName}:` }
          ],
          model: 'openai',
          seed: Math.floor(Math.random() * 100000)
        })
      });
      clearTimeout(timer);
      if (res.ok) {
        const reply = (await res.text()).trim();
        if (reply && !reply.startsWith('<') && reply.length > 1) return reply;
      }
    } catch (e) {}

    // Резервный GET-запрос, если POST заблокирован
    try {
      const shortPrompt = `Ты ${bot.shortName} (${bot.mood}) во Владивостоке. Денис сказал: "${text}". Ответь живо 1-2 фразами по теме по-русски и добавь тег [ACTION:STOP] или [ACTION:FOLLOW].`;
      const res2 = await fetch('https://pollinations.ai' + encodeURIComponent(shortPrompt));
      if (res2.ok) {
        const reply2 = (await res2.text()).trim();
        if (reply2 && !reply2.startsWith('<')) return reply2;
      }
    } catch (e2) {}

    return `Слушай, Денис, насчет «${text}» — звучит заманчиво! Давай обсудим подробнее. [ACTION:STOP]`;
  };
})();
