(function() {
  Game.laptopBattery = Game.laptopBattery ?? 100;
  Game.selfEmployed = Game.selfEmployed || false;
  Game.laptopWall = Game.laptopWall || 'linear-gradient(135deg,#0f172a,#1e3a8a,#0284c7)';
  Game.portfolio = Game.portfolio || { DVMP: 0, SBER: 0, BTC: 0, TON: 0 };
  Game.rentFlats = Game.rentFlats || [];
  let activeApp = null, musicTimer = null, currentTrack = null;

  function drainBat(pct) { Game.laptopBattery = Math.max(0, Game.laptopBattery - pct); }

  const appsList = [
    { id: 'freelance', icon: '💼', name: 'Фриланс' },
    { id: 'farpost', icon: '📢', name: 'Фарпост' },
    { id: 'drom', icon: '🚘', name: 'Дром.ру' },
    { id: 'bank', icon: '🏦', name: 'ДВ Банк' },
    { id: 'sms', icon: '💬', name: 'СМС' },
    { id: 'gos', icon: '🦅', name: 'Госуслуги' },
    { id: 'delivery', icon: '🍔', name: 'Доставка' },
    { id: 'kino', icon: '🎬', name: 'Кинопоиск' },
    { id: 'invest', icon: '📈', name: 'Биржа' },
    { id: 'gis', icon: '🗺️', name: '2ГИС ВЛ' },
    { id: 'music', icon: '🎧', name: 'Музыка' },
    { id: 'cian', icon: '🏠', name: 'Циан' },
    { id: 'vlru', icon: '📰', name: 'VL.ru' },
    { id: 'sys', icon: '🔋', name: 'Система' }
  ];

  Game.openLaptop = function(appId) {
    if (appId !== undefined) activeApp = appId;
    if (Game.laptopBattery <= 0 && activeApp !== 'sys') {
      activeApp = 'sys';
      Game.notify('🪫 Ноутбук разряжен! Зарядите его в разделе «Система».');
    }
    const hh = String(Game.hour).padStart(2, '0');
    const mm = String(Game.minute).padStart(2, '0');
    const iconsHtml = appsList.map(a => `
      <div onclick="Game.openLaptop('${a.id}')" style="display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;padding:5px 3px;border-radius:8px;background:${activeApp === a.id ? 'rgba(56,189,248,0.3)' : 'rgba(15,23,42,0.5)'};border:1px solid ${activeApp === a.id ? '#38bdf8' : 'transparent'};">
        <div style="font-size:20px;">${a.icon}</div>
        <div style="font-size:9.5px;font-weight:700;text-align:center;line-height:1.1;">${a.name}</div>
      </div>`).join('');

    const winHtml = activeApp ? renderAppWindow(activeApp) : `
      <div style="margin:auto;text-align:center;background:rgba(15,23,42,0.75);padding:20px 26px;border-radius:14px;border:1px solid rgba(255,255,255,0.15);">
        <div style="font-size:32px;margin-bottom:6px;">💻</div>
        <div style="font-size:15px;font-weight:800;">VladOS 11 • Рабочий стол</div>
        <div style="font-size:11px;color:#94a3b8;margin-top:4px;">Баланс: <b style="color:#4ade80;">${(Game.money || 0).toLocaleString('ru-RU')} ₽</b> • Выберите программу слева</div>
      </div>`;

    Game.openModal(`
      <div style="background:${Game.laptopWall};border:3px solid #334155;border-radius:12px;width:97%;height:94%;display:flex;flex-direction:column;overflow:hidden;color:#fff;box-shadow:0 20px 60px rgba(0,0,0,0.95);">
        <div style="flex:1;display:flex;overflow:hidden;padding:8px;gap:10px;">
          <div style="width:176px;flex-shrink:0;display:grid;grid-template-columns:repeat(2,1fr);gap:5px;align-content:start;overflow-y:auto;padding-right:2px;">${iconsHtml}</div>
          <div style="flex:1;display:flex;overflow:hidden;">${winHtml}</div>
        </div>
        <div style="height:34px;background:rgba(10,15,25,0.94);border-top:1px solid #334155;display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-size:11px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <button onclick="Game.openLaptop(null)" style="background:#2563eb;color:#fff;border:none;border-radius:5px;padding:3px 9px;font-weight:800;cursor:pointer;">⊞ Пуск</button>
            <span style="color:#94a3b8;">📶 Vladivostok_5G ${currentTrack ? '• 🎵 ' + currentTrack : ''}</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <span onclick="Game.openLaptop('sys')" style="cursor:pointer;color:${Game.laptopBattery < 20 ? '#ef4444' : '#4ade80'};font-weight:700;">🔋 ${Game.laptopBattery}%</span>
            <span>🕒 ${hh}:${mm}</span>
            <button onclick="Game.closeModal()" style="background:#dc2626;color:#fff;border:none;border-radius:5px;padding:3px 9px;font-weight:700;cursor:pointer;">Выключить ✕</button>
          </div>
        </div>
      </div>
    `);
  };
  function wrapWin(title, color, body) {
    return `<div style="flex:1;background:#111827;border:1.5px solid ${color};border-radius:10px;display:flex;flex-direction:column;overflow:hidden;">
      <div style="background:${color};color:#fff;padding:7px 12px;font-weight:800;font-size:13px;display:flex;justify-content:space-between;align-items:center;">
        <span>${title}</span>
        <button onclick="Game.openLaptop(null)" style="background:rgba(0,0,0,0.35);color:#fff;border:none;border-radius:4px;padding:2px 8px;cursor:pointer;font-weight:bold;">✕</button>
      </div>
      <div style="flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:7px;">${body}</div>
    </div>`;
  }

  function renderAppWindow(id) {
    const mult = Game.selfEmployed ? 1.25 : 1.0;

    if (id === 'freelance') {
      const jobs = [
        { t: 'Набор текста и расшифровка аудио', hrs: 1, pay: 950 },
        { t: 'Оформление карточки товара для маркетплейса', hrs: 1, pay: 1500 },
        { t: 'Монтаж вертикального ролика (Shorts)', hrs: 2, pay: 2600 },
        { t: 'Вёрстка сайта для автосалона Владивостока', hrs: 2, pay: 3800 },
        { t: 'Настройка рекламы Яндекс.Директ', hrs: 3, pay: 5400 },
        { t: 'Разработка Telegram-бота под ключ', hrs: 3, pay: 7600 }
      ];
      return wrapWin('💼 Биржа Фриланса • Удалёнка', '#2563eb',
        `<div style="font-size:11px;color:#93c5fd;">Статус: <b>${Game.selfEmployed ? 'Самозанятый (+25% к оплате)' : 'Физлицо (оформите самозанятость в Госуслугах для +25%)'}</b></div>` +
        jobs.map(j => `<div style="background:#1e293b;padding:9px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div><div style="font-weight:700;font-size:12px;">${j.t}</div><div style="font-size:10px;color:#94a3b8;">⏱️ ${j.hrs} ч. • Батарея: −12%</div></div>
          <button onclick="Game.doFreelance(${j.hrs},${Math.round(j.pay * mult)})" style="background:#16a34a;color:#fff;border:none;padding:6px 11px;border-radius:6px;font-weight:800;font-size:11px;cursor:pointer;">+${Math.round(j.pay * mult)} ₽</button>
        </div>`).join(''));
    }

    if (id === 'farpost') {
      const sellable = (Game.items || []).map((it, idx) => ({ it, idx })).filter(x => x.it.type !== 'doc' && x.it.type !== 'laptop');
      const sellHtml = sellable.length ? sellable.map(x => {
        const sp = Math.max(50, Math.round((x.it.price || 400) * 0.65));
        return `<div style="background:#1e293b;padding:8px 10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:12px;">
          <span>${x.it.icon} <b>${x.it.name}</b></span>
          <button onclick="Game.farpostSell(${x.idx},${sp})" style="background:#ea580c;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">Продать (${sp} ₽)</button>
        </div>`;
      }).join('') : '<div style="color:#64748b;font-size:11px;">Нет вещей на продажу (документы и ноутбук продать нельзя).</div>';
      return wrapWin('📢 Фарпост Владивосток (FarPost.ru)', '#ea580c', `<div style="font-size:11px;color:#fdba74;">Моментальный выкуп ваших вещей из инвентаря:</div>${sellHtml}`);
    }

    if (id === 'drom') {
      const cars = Array.isArray(Game.cars) ? Game.cars : [];
      const carsHtml = cars.length ? cars.map(c => {
        const sp = Math.round((c.price || 150000) * 0.72);
        return `<div style="background:#1e293b;padding:9px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:12px;">
          <div><b>🚘 ${c.name}</b> [${c.plate || 'Без номеров'}]<br><span style="font-size:10px;color:#94a3b8;">Состояние: ${Math.round(c.hp || 100)}% • Топливо: ${Math.round(c.fuel || 0)} л</span></div>
          <button onclick="Game.dromSellCar('${c.id}',${sp})" style="background:#dc2626;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">Продать (${sp.toLocaleString('ru-RU')} ₽)</button>
        </div>`;
      }).join('') : '<div style="color:#64748b;font-size:11px;">У вас нет личных автомобилей.</div>';
      return wrapWin('🚘 Дром (Drom.ru) • Автопортал', '#dc2626', `
        <div style="background:#1e293b;padding:9px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;">Штрафы ГИБДД: <b style="color:#f87171;">${Game.fines || 0} ₽</b></span>
          <button onclick="Game.dromPayFines()" style="background:#0284c7;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">Оплатить штрафы</button>
        </div>${carsHtml}`);
    }

    if (id === 'bank') {
      return wrapWin('🏦 Дальневосточный Банк Онлайн', '#059669', `
        <div style="background:#064e3b;padding:12px;border-radius:10px;border:1px solid #10b981;">
          <div style="font-size:11px;color:#a7f3d0;">Расчётный счёт • Барбарис Д.Г.</div>
          <div style="font-size:21px;font-weight:900;">${(Game.money || 0).toLocaleString('ru-RU')} ₽</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
          <button onclick="Game.laptopPayGKH()" style="background:#1e293b;color:#fff;border:1px solid #10b981;padding:9px;border-radius:8px;font-weight:700;font-size:11px;cursor:pointer;">🏠 Оплатить ЖКХ (1 800 ₽)</button>
          <button onclick="Game.dromPayFines()" style="background:#1e293b;color:#fff;border:1px solid #10b981;padding:9px;border-radius:8px;font-weight:700;font-size:11px;cursor:pointer;">🚓 Штрафы (${Game.fines || 0} ₽)</button>
        </div>`);
    }

    if (id === 'sms') {
      const msgs = Array.isArray(Game.sms) ? Game.sms.slice().reverse() : [];
      const smsHtml = msgs.length ? msgs.map((m, idx) => {
        const rIdx = Game.sms.length - 1 - idx;
        const btns = (m.onConfirm && !m.done) ? `<div style="display:flex;gap:6px;margin-top:5px;">
          <button onclick="Game.laptopSmsAct(${rIdx},true)" style="background:#16a34a;color:#fff;border:none;padding:4px 9px;border-radius:5px;font-size:11px;font-weight:700;cursor:pointer;">Подтвердить</button>
          <button onclick="Game.laptopSmsAct(${rIdx},false)" style="background:#dc2626;color:#fff;border:none;padding:4px 9px;border-radius:5px;font-size:11px;font-weight:700;cursor:pointer;">Отказаться</button>
        </div>` : '';
        return `<div style="background:#1e293b;padding:8px;border-radius:8px;border-left:3px solid #38bdf8;font-size:11px;">
          <div style="color:#93c5fd;font-weight:700;">${m.from || 'ДВ Банк'} • ${m.time || ''}</div><div>${m.text}</div>${btns}
        </div>`;
      }).join('') : '<div style="color:#64748b;font-size:11px;">Сообщений пока нет.</div>';
      return wrapWin('💬 СМС-Мессенджер (Синхронизация с телефоном)', '#0284c7', smsHtml);
    }

    if (id === 'gos') {
      const docs = (Game.items || []).filter(i => i.type === 'doc');
      const docsHtml = docs.map(d => `<div style="background:#1e293b;padding:6px 10px;border-radius:6px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
        <span>${d.icon} <b>${d.name}</b></span>
        <button onclick="Game.renderDocument('${d.id}')" style="background:#2563eb;color:#fff;border:none;padding:4px 8px;border-radius:5px;cursor:pointer;font-size:10px;">Открыть</button>
      </div>`).join('');
      return wrapWin('🦅 Портал Госуслуг РФ', '#1d4ed8', `
        <div style="background:#1e293b;padding:9px;border-radius:8px;font-size:11px;">ФИО: <b>Барбарис Дёса Григорьевич</b> • Д.Р.: <b>31.05.2006</b><br>Прописка: <b>${Game.houseOwned ? 'г. Владивосток, ул. Светланская, д. 45, кв. 12' : 'Нет'}</b></div>
        <div style="display:flex;gap:8px;">
          <button onclick="Game.gosSelfEmployed()" style="flex:1;background:${Game.selfEmployed ? '#16a34a' : '#2563eb'};color:#fff;border:none;padding:8px;border-radius:7px;font-weight:700;font-size:11px;cursor:pointer;">${Game.selfEmployed ? '✅ Самозанятость (+25%)' : '📝 Оформить самозанятость'}</button>
          <button onclick="Game.gosHeal()" style="flex:1;background:#0284c7;color:#fff;border:none;padding:8px;border-radius:7px;font-weight:700;font-size:11px;cursor:pointer;">🏥 Онлайн-врач (500 ₽)</button>
        </div>${docsHtml}`);
    }
    if (id === 'delivery') {
      const sets = [
        { name: 'Комбо «Студенческое» (пирожки + энергетик)', icon: '🥟', price: 290, sat: 45 },
        { name: 'Пицца Пепперони 35 см', icon: '🍕', price: 650, sat: 65 },
        { name: 'Набор роллов «Владивосток»', icon: '🍣', price: 890, sat: 75 },
        { name: 'Пакет продуктов из «Реми»', icon: '🛍️', price: 1450, sat: 100 }
      ];
      return wrapWin('🍔 Доставка Еды • Реми Экспресс', '#d97706', sets.map(s => `
        <div style="background:#1e293b;padding:8px 10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:12px;">
          <span>${s.icon} <b>${s.name}</b> (+${s.sat}%)</span>
          <button onclick="Game.orderFoodDelivery('${s.name}','${s.icon}',${s.price},${s.sat})" style="background:#16a34a;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">${s.price} ₽</button>
        </div>`).join(''));
    }

    if (id === 'kino') {
      return wrapWin('🎬 Кинопоиск • Онлайн-кинотеатр', '#7c3aed', `
        <button onclick="Game.watchMovie('Комедия «Побег из Владивостока»',2,15)" style="background:#1e293b;color:#fff;border:1px solid #8b5cf6;padding:10px;border-radius:8px;text-align:left;cursor:pointer;font-size:12px;">🍿 Смотреть комедию (2 часа • +15% ❤️)</button>
        <button onclick="Game.watchMovie('Боевик «Ночной Марк II»',3,25)" style="background:#1e293b;color:#fff;border:1px solid #8b5cf6;padding:10px;border-radius:8px;text-align:left;cursor:pointer;font-size:12px;">🔥 Смотреть боевик (3 часа • +25% ❤️)</button>`);
    }

    if (id === 'invest') {
      const seed = (Game.day * 31 + Game.hour * 7);
      const rates = {
        DVMP: Math.round(85 + Math.sin(seed) * 28),
        SBER: Math.round(290 + Math.cos(seed * 0.7) * 45),
        TON: Math.round(540 + Math.sin(seed * 1.3) * 140),
        BTC: Math.round(68000 + Math.cos(seed * 0.5) * 12000)
      };
      const rows = Object.keys(rates).map(sym => {
        const p = rates[sym], cnt = Game.portfolio[sym] || 0;
        return `<div style="background:#1e293b;padding:8px 10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:12px;">
          <div><b>${sym}</b> • Курс: <b style="color:#38bdf8;">${p.toLocaleString('ru-RU')} ₽</b> • У вас: <b>${cnt} шт.</b></div>
          <div style="display:flex;gap:5px;">
            <button onclick="Game.tradeAsset('${sym}',${p},1)" style="background:#16a34a;color:#fff;border:none;padding:5px 9px;border-radius:5px;font-weight:700;font-size:11px;cursor:pointer;">Купить</button>
            <button onclick="Game.tradeAsset('${sym}',${p},-1)" style="background:#dc2626;color:#fff;border:none;padding:5px 9px;border-radius:5px;font-weight:700;font-size:11px;cursor:pointer;">Продать</button>
          </div>
        </div>`;
      }).join('');
      return wrapWin('📈 Биржа и Крипта (курс обновляется каждый час)', '#0891b2', rows);
    }

    if (id === 'gis') {
      const places = [
        { id: 'station_square', name: 'Вокзал Владивосток и Магазин 24/7', info: 'Ж/д вокзал, перрон, круглосуточный магазин', x: 220 },
        { id: 'sedanka_city', name: 'ТРК «Седанка Сити»', info: 'Гипермаркет Реми, Спортмастер, 1000 Мелочей', x: 460 },
        { id: 'hospital_street', name: 'Больница ВКБ №1', info: 'Стационар, лечение и медкарта', x: 300 },
        { id: 'yard', name: 'Жилой Двор (ул. Светланская, 45)', info: 'Покупка и аренда квартир 01–25', x: 240 },
        { id: 'police', name: 'УМВД / МРЭО ГИБДД', info: 'Постановка авто на учёт, оплата штрафов', x: 260 }
      ];
      return wrapWin('🗺️ 2ГИС Владивосток • Карта и быстрое такси', '#16a34a', places.map(pl => `
        <div style="background:#1e293b;padding:8px 10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
          <div><b style="font-size:12px;">📍 ${pl.name}</b><br><span style="color:#94a3b8;">${pl.info}</span></div>
          <button onclick="Game.gisGoTaxi('${pl.id}','${pl.name}',${pl.x})" style="background:#eab308;color:#0f172a;border:none;padding:5px 9px;border-radius:6px;font-weight:800;font-size:11px;cursor:pointer;">🚕 Такси (350 ₽)</button>
        </div>`).join(''));
    }

    if (id === 'music') {
      const tracks = [
        { name: 'Ночной Владивосток (Lo-Fi)', freq: 220 },
        { name: 'Дрифт на Змеинке (Phonk)', freq: 140 },
        { name: 'Туман над Золотым мостом', freq: 290 }
      ];
      return wrapWin('🎧 Яндекс Музыка • Плеер', '#db2777', `
        <div style="font-size:11px;color:#fbcfe8;">${Game.wearingHeadphones ? '🎧 Наушники подключены!' : '🔊 Звук через динамики ноутбука (надевайте наушники для атмосферы)'}</div>` +
        tracks.map(tr => `<div style="background:#1e293b;padding:9px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:12px;">
          <span>🎵 <b>${tr.name}</b></span>
          <button onclick="Game.playLaptopMusic('${tr.name}',${tr.freq})" style="background:#ec4899;color:#fff;border:none;padding:5px 11px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">▶ Играть</button>
        </div>`).join('') +
        `<button onclick="Game.stopLaptopMusic()" style="background:#334155;color:#fff;border:none;padding:7px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">⏹ Остановить музыку</button>`);
    }

    if (id === 'cian') {
      const flats = [
        { id: 'egersheld', name: 'Студия на Эгершельде (28 м²)', price: 85000, rent: 1800 },
        { id: 'vtoraya', name: '1-комн. на Второй Речке (38 м²)', price: 140000, rent: 3200 },
        { id: 'sedanka_apt', name: '2-комн. у Седанка Сити (54 м²)', price: 220000, rent: 5100 }
      ];
      return wrapWin('🏠 Циан • Недвижимость и пассивный доход', '#0284c7',
        `<div style="font-size:11px;color:#bae6fd;">Купленные квартиры приносят арендную плату на карту каждые 24 игровых часа.</div>` +
        flats.map(f => {
          const owned = Game.rentFlats.some(x => x.id === f.id);
          return `<div style="background:#1e293b;padding:9px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
            <div><b style="font-size:12px;">🏢 ${f.name}</b><br><span style="color:#4ade80;">Доход: +${f.rent} ₽ / день</span></div>
            ${owned ? '<span style="color:#4ade80;font-weight:800;">✅ В собственности</span>' : `<button onclick="Game.buyRentFlat('${f.id}','${f.name}',${f.price},${f.rent})" style="background:#0284c7;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-weight:700;cursor:pointer;">Купить (${f.price.toLocaleString('ru-RU')} ₽)</button>`}
          </div>`;
        }).join(''));
    }

    if (id === 'vlru') {
      return wrapWin('📰 VL.ru • Главные новости Владивостока', '#be123c', `
        <div style="background:#1e293b;padding:9px;border-radius:8px;font-size:11px;"><b>🌦️ Погода сегодня:</b> ${Game.getSeason()}, ${Game.weather}, температура ${Game.temp > 0 ? '+' + Game.temp : Game.temp}°C.</div>
        <div style="background:#1e293b;padding:9px;border-radius:8px;font-size:11px;"><b>🏬 ТРК «Седанка Сити»:</b> В «Реми», «Спортмастере» и «1000 Мелочей» действуют накопительные карты лояльности до 20% скидки.</div>
        <div style="background:#1e293b;padding:9px;border-radius:8px;font-size:11px;"><b>🚓 Сводка ГИБДД:</b> На трассе Седанка — Патрокл усилены патрули ДПС, проверяют наличие СТС и прав категории B.</div>`);
    }

    return wrapWin('🔋 Система и Питание ноутбука', '#475569', `
      <div style="font-size:13px;">Заряд батареи: <b style="color:#4ade80;">${Game.laptopBattery}%</b></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button onclick="Game.chargeLaptop('outlet')" style="background:#16a34a;color:#fff;border:none;padding:8px 11px;border-radius:7px;font-weight:700;font-size:11px;cursor:pointer;">🔌 От розетки (Дома / в ТЦ)</button>
        <button onclick="Game.chargeLaptop('pb')" style="background:#0284c7;color:#fff;border:none;padding:8px 11px;border-radius:7px;font-weight:700;font-size:11px;cursor:pointer;">🔋 От Повербанка</button>
      </div>
      <div style="display:flex;gap:8px;margin-top:4px;">
        <button onclick="Game.laptopWall='linear-gradient(135deg,#0f172a,#1e3a8a,#0284c7)';Game.openLaptop('sys');" style="background:#1e3a8a;color:#fff;border:1px solid #38bdf8;padding:6px 10px;border-radius:6px;font-size:11px;cursor:pointer;">Обои: Океан</button>
        <button onclick="Game.laptopWall='linear-gradient(135deg,#18181b,#4c1d95,#be185d)';Game.openLaptop('sys');" style="background:#4c1d95;color:#fff;border:1px solid #f472b6;padding:6px 10px;border-radius:6px;font-size:11px;cursor:pointer;">Обои: Закат</button>
      </div>`);
  }
  Game.doFreelance = function(hrs, pay) {
    if (Game.laptopBattery < 12) return Game.notify('🪫 Мало заряда!');
    drainBat(12);
    for (let i = 0; i < hrs; i++) { Game.hour = (Game.hour + 1) % 24; if (Game.hour === 0) Game.day++; Game.hunger = Math.max(0, Game.hunger - 2); }
    Game.money = (Game.money || 0) + pay;
    if (Game.logBank) Game.logBank('Фриланс', pay);
    if (Game.updateHUD) Game.updateHUD();
    if (Game.save) Game.save();
    Game.notify(`💼 Заказ выполнен! +${pay} ₽`);
    Game.openLaptop('freelance');
  };

  Game.farpostSell = function(idx, price) {
    const it = Game.items[idx]; if (!it) return;
    Game.items.splice(idx, 1); Game.money = (Game.money || 0) + price;
    if (Game.save) Game.save();
    Game.notify(`📢 Продано: ${it.name} (+${price} ₽)`);
    Game.openLaptop('farpost');
  };

  Game.dromSellCar = function(carId, price) {
    const idx = (Game.cars || []).findIndex(c => String(c.id) === String(carId));
    if (idx === -1) return;
    const car = Game.cars.splice(idx, 1)[0];
    Game.items = Game.items.filter(i => i.id !== 'sts_' + car.id);
    if (!Game.cars.length) { Game.carName = ''; Game.carPlate = ''; }
    Game.money = (Game.money || 0) + price;
    if (Game.save) Game.save();
    Game.notify(`🚘 ${car.name} продан за ${price.toLocaleString('ru-RU')} ₽!`);
    Game.openLaptop('drom');
  };

  Game.dromPayFines = function() {
    if (!Game.fines || Game.fines <= 0) return Game.notify('Штрафов нет!');
    if ((Game.money || 0) < Game.fines) return Game.notify('Недостаточно денег!');
    Game.money -= Game.fines; Game.fines = 0;
    if (Game.save) Game.save();
    Game.notify('✅ Штрафы ГИБДД оплачены!');
    Game.openLaptop(activeApp);
  };

  Game.laptopPayGKH = function() {
    if (!Game.houseOwned) return Game.notify('У вас нет квартиры!');
    if ((Game.money || 0) < 1800) return Game.notify('Недостаточно денег!');
    Game.money -= 1800; Game.notify('✅ ЖКХ (1 800 ₽) оплачено!');
    Game.openLaptop('bank');
  };

  Game.laptopSmsAct = function(idx, ok) {
    const m = Game.sms[idx]; if (!m || m.done) return;
    m.done = true;
    if (ok && m.onConfirm) m.onConfirm(); else Game.notify('❌ Отклонено.');
    Game.openLaptop('sms');
  };

  Game.gosSelfEmployed = function() {
    if (Game.selfEmployed) return Game.notify('Уже оформлено!');
    Game.selfEmployed = true; if (Game.save) Game.save();
    Game.notify('🦅 Самозанятость оформлена (+25% на фрилансе)!');
    Game.openLaptop('gos');
  };

  Game.gosHeal = function() {
    if ((Game.money || 0) < 500) return Game.notify('Нужно 500 ₽!');
    Game.money -= 500; Game.health = Math.min(100, (Game.health || 100) + 35);
    if (Game.updateHUD) Game.updateHUD();
    Game.notify('🏥 Консультация завершена: здоровье +35%!');
    Game.openLaptop('gos');
  };

  Game.orderFoodDelivery = function(name, icon, price, sat) {
    if ((Game.money || 0) < price) return Game.notify('Недостаточно денег!');
    Game.money -= price; Game.minute = (Game.minute || 0) + 15;
    if (Game.minute >= 60) { Game.minute -= 60; Game.hour = (Game.hour + 1) % 24; }
    Game.items.push({ id: 'deliv_' + Date.now(), name, icon, type: 'food', satiety: sat });
    if (Game.updateHUD) Game.updateHUD(); if (Game.save) Game.save();
    Game.notify(`🛵 Доставлено в инвентарь: ${name}!`);
    Game.openLaptop('delivery');
  };

  Game.watchMovie = function(title, hrs, hp) {
    if (Game.laptopBattery < 15) return Game.notify('🪫 Низкий заряд!');
    drainBat(15);
    for (let i = 0; i < hrs; i++) { Game.hour = (Game.hour + 1) % 24; if (Game.hour === 0) Game.day++; }
    Game.health = Math.min(100, (Game.health || 100) + hp);
    if (Game.updateHUD) Game.updateHUD();
    Game.notify(`🎬 Вы посмотрели ${title} (+${hp}% ❤️)`);
    Game.openLaptop('kino');
  };

  Game.tradeAsset = function(sym, price, dir) {
    if (dir > 0) {
      if ((Game.money || 0) < price) return Game.notify('Недостаточно средств!');
      Game.money -= price; Game.portfolio[sym] = (Game.portfolio[sym] || 0) + 1;
      Game.notify(`📈 Куплено: 1 ${sym} за ${price} ₽`);
    } else {
      if ((Game.portfolio[sym] || 0) <= 0) return Game.notify(`У вас нет ${sym}!`);
      Game.portfolio[sym]--; Game.money = (Game.money || 0) + price;
      Game.notify(`📉 Продано: 1 ${sym} за ${price} ₽`);
    }
    if (Game.save) Game.save();
    Game.openLaptop('invest');
  };

  Game.gisGoTaxi = function(locId, name, x) {
    if ((Game.money || 0) < 350) return Game.notify('Нужно 350 ₽ на такси!');
    Game.money -= 350; Game.closeModal();
    Game.setLocation(locId, name, false, x);
    Game.notify(`🚕 Такси из 2ГИС доставило вас: ${name}`);
  };

  Game.playLaptopMusic = function(name, baseFreq) {
    Game.stopLaptopMusic(); currentTrack = name;
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      let step = 0;
      musicTimer = setInterval(() => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = baseFreq * [1, 1.25, 1.5, 1.12][step++ % 4];
        g.gain.value = 0.04; o.connect(g); g.connect(ac.destination);
        o.start(); o.stop(ac.currentTime + 0.25);
      }, 420);
    } catch (e) {}
    Game.notify('🎧 Играет: ' + name); Game.openLaptop('music');
  };

  Game.stopLaptopMusic = function() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    currentTrack = null;
  };

  Game.buyRentFlat = function(id, name, price, rent) {
    if ((Game.money || 0) < price) return Game.notify('Недостаточно средств!');
    Game.money -= price; Game.rentFlats.push({ id, name, rent });
    if (Game.save) Game.save();
    Game.notify(`🏠 Куплена квартира: ${name}!`);
    Game.openLaptop('cian');
  };

  let lastRentDay = Game.day;
  Game.onTickHooks.push(function() {
    if (Game.day !== lastRentDay) {
      lastRentDay = Game.day;
      const inc = (Game.rentFlats || []).reduce((s, f) => s + f.rent, 0);
      if (inc > 0) { Game.money = (Game.money || 0) + inc; Game.notify(`🏠 Аренда квартир принесла +${inc} ₽!`); }
    }
  });

  Game.chargeLaptop = function(src) {
    if (src === 'outlet') {
      if (!Game.isIndoors && Game.location !== 'house_room') return Game.notify('🔌 Розетки есть только в помещениях!');
      Game.laptopBattery = 100; Game.notify('🔌 Ноутбук заряжен от розетки (100%)!');
    } else {
      const pbIdx = (Game.items || []).findIndex(i => String(i.name || '').toLowerCase().includes('повербанк'));
      if (pbIdx === -1) return Game.notify('🔋 Купите Повербанк в «1000 Мелочей»!');
      Game.items.splice(pbIdx, 1); Game.laptopBattery = 100;
      Game.notify('🔋 Ноутбук заряжен от Повербанка (100%)!');
    }
    Game.openLaptop('sys');
  };

  function patchLaptopUse() {
    if (Game._laptopPatched) return;
    Game._laptopPatched = true;
    const prevUse = Game.useSelectedItem;
    Game.useSelectedItem = function() {
      const cells = document.querySelectorAll('#modal-layer div[onclick^="Game.selectInvSlot"]');
      let selIdx = 0;
      cells.forEach((el, i) => {
        if (el.style.background.includes('30, 58, 138') || el.style.background.includes('#1e3a8a')) selIdx = i;
      });
      const item = Game.items[selIdx];
      if (item && (item.type === 'laptop' || String(item.name || '').toLowerCase().includes('ноутбук'))) return Game.openLaptop(null);
      if (prevUse) prevUse();
    };
  }

  patchLaptopUse();
  window.addEventListener('load', patchLaptopUse);
})();
