window.VL_GOV_OUTFITS = {
  catalog: [
    { id: 1, gender: 'M', name: 'Комплект №1 (Муж.): Белая рубашка, чёрные брюки с ремнём, туфли, очки' },
    { id: 2, gender: 'M', name: 'Комплект №2 (Муж. ФСО): Чёрный костюм, бронежилет, рация, дубинка, гарнитура, очки' },
    { id: 3, gender: 'M', name: 'Комплект №3 (Муж.): Белая рубашка, туфли, синие брюки и синий пиджак' },
    { id: 4, gender: 'M', name: 'Комплект №4 (Муж.): Белая рубашка, туфли, чёрные брюки и пиджак, чёрный галстук, очки' },
    { id: 5, gender: 'M', name: 'Комплект №5 (Муж.): Чёрные брюки, белая рубашка, чёрный пиджак, красный галстук, золотые часы' },
    { id: 6, gender: 'F', name: 'Комплект №6 (Жен.): Туфли, белая рубашка в длинную чёрную юбку до голени, хвостик' },
    { id: 7, gender: 'F', name: 'Комплект №7 (Жен. ФСО): Чёрный костюм, чёрные кроссовки, бронежилет, гарнитура, косичка' },
    { id: 8, gender: 'F', name: 'Комплект №8 (Жен.): Чёрные брюки, белая рубашка, пиджак, волосы в хвостик' },
    { id: 9, gender: 'F', name: 'Комплект №9 (Жен.): Чёрные брюки, туфли, белая рубашка, чёрный пиджак, красный галстук, распущенные' }
  ],

  drawNameTag: function(ctx, x, topY, fullName, badgeColor, tagText) {
    if (!fullName) return;
    ctx.save();
    ctx.font = 'bold 10.5px sans-serif';
    ctx.textAlign = 'center';
    const label = tagText ? `${fullName} [${tagText}]` : fullName;
    const tw = ctx.measureText(label).width + 12;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.beginPath();
    ctx.roundRect(x - tw * 0.5, topY - 16, tw, 15, 4);
    ctx.fill();
    ctx.fillStyle = badgeColor || '#F8FAFC';
    ctx.fillText(label, x, topY - 5);
    ctx.restore();
  },
  drawFemaleHairAndBust: function(ctx, headY, shoulderY, f, hairStyle, hairColor, bustShade) {
    // 1. Женский бюст с мягким светотеневым объёмом (только для женских персонажей!)
    ctx.fillStyle = bustShade || 'rgba(15, 23, 42, 0.14)';
    ctx.beginPath();
    ctx.ellipse(f * 5.5, shoulderY + 13, 6.2, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(f * 6.5, shoulderY + 11.5, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // 2. Разнообразные женские причёски: хвостик, косичка, распущенные, волнистые
    const hc = hairColor || '#451A03';
    ctx.fillStyle = hc;
    ctx.beginPath();
    ctx.arc(0, headY - 2, 13.4, Math.PI * 0.88, Math.PI * 2.12);
    ctx.fill();

    if (hairStyle === 'ponytail') {
      // Высокий хвостик с резинкой
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-f * 13 - 2, headY - 7, 4, 5);
      ctx.fillStyle = hc;
      ctx.beginPath();
      ctx.moveTo(-f * 13, headY - 6);
      ctx.quadraticCurveTo(-f * 23, headY - 2, -f * 19, headY + 18);
      ctx.quadraticCurveTo(-f * 14, headY + 12, -f * 12, headY - 2);
      ctx.closePath();
      ctx.fill();
    } else if (hairStyle === 'braid') {
      // Длинная плетёная косичка
      for (let b = 0; b < 5; b++) {
        ctx.beginPath();
        ctx.arc(-f * 12, headY - 1 + b * 5.5, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-f * 14, headY + 24, 4, 3);
    } else if (hairStyle === 'wavy') {
      // Волнистые локоны до лопаток
      ctx.beginPath();
      ctx.moveTo(-13, headY - 2);
      ctx.bezierCurveTo(-18, headY + 10, -11, headY + 20, -15, headY + 30);
      ctx.lineTo(13, headY + 30);
      ctx.bezierCurveTo(11, headY + 20, 16, headY + 10, 13, headY - 2);
      ctx.closePath();
      ctx.fill();
    } else {
      // Длинные прямые распущенные волосы
      ctx.fillRect(-13.5, headY - 2, 6, 32);
      ctx.fillRect(7.5, headY - 2, 6, 32);
    }
  },
  drawOutfitPerson: function(ctx, x, groundY, scale, opts) {
    const o = opts || {};
    const outfitId = Number(o.outfitId || 1);
    const isFemale = outfitId >= 6 || o.gender === 'F';
    const f = o.facing || 1;
    const t = Date.now() * 0.006;
    const walk = o.walkFrame ? Math.sin(o.walkFrame) * 11 : 0;
    const crouch = o.isCrouching ? 24 : 0;

    ctx.save();
    ctx.translate(x, groundY - (o.jumpY || 0));
    ctx.scale(scale || 1, scale || 1);

    const hipY = -54 + crouch;
    const shoulderY = hipY - 38;
    const headY = shoulderY - 18;

    // Контактная тень на полу
    ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 4, 0, 0, Math.PI * 2); ctx.fill();

    // 1. Ноги: брюки со стрелками ИЛИ длинная прямая юбка до голени (Комплект №6)
    const lFootX = -6 - walk;
    const rFootX = 6 + walk;
    if (outfitId === 6) {
      // Ноги ниже голени + длинная прямая чёрная юбка до голени
      ctx.strokeStyle = '#F3C6A5'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-4, hipY + 24); ctx.lineTo(lFootX, -3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, hipY + 24); ctx.lineTo(rFootX, -3); ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.moveTo(-11, hipY - 2); ctx.lineTo(11, hipY - 2);
      ctx.lineTo(13, hipY + 34); ctx.lineTo(-13, hipY + 34);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1; ctx.stroke();
    } else {
      const pantCol = outfitId === 3 ? '#1E3A8A' : '#0F172A';
      ctx.strokeStyle = pantCol; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-5, hipY); ctx.lineTo(lFootX, -3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, hipY); ctx.lineTo(rFootX, -3); ctx.stroke();
      // Стрелки на классических брюках
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-5, hipY + 4); ctx.lineTo(lFootX, -6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, hipY + 4); ctx.lineTo(rFootX, -6); ctx.stroke();
    }
    // 2. Обувь: классические туфли или чёрные кроссовки (Комплект №7)
    [lFootX, rFootX].forEach(fx => {
      if (outfitId === 7) {
        ctx.fillStyle = '#090D16';
        ctx.beginPath(); ctx.roundRect(fx - 5, -5, 13, 5, 2); ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.fillRect(fx - 5, -1.5, 13, 1.5);
      } else {
        ctx.fillStyle = '#020617';
        ctx.beginPath(); ctx.ellipse(fx + f * 3, -2, 8.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      }
    });

    // 3. Торс (приталенный для девушек, стандартный для мужчин)
    const isWhiteShirtOnly = outfitId === 1 || outfitId === 6;
    const jacketCol = outfitId === 3 ? '#1D4ED8' : (isWhiteShirtOnly ? '#FFFFFF' : '#0F172A');
    const torsoW = isFemale ? 22 : 27;

    ctx.fillStyle = jacketCol;
    ctx.beginPath();
    ctx.roundRect(-torsoW * 0.5, shoulderY, torsoW, 40, 7);
    ctx.fill();
    ctx.strokeStyle = isWhiteShirtOnly ? '#CBD5E1' : '#334155';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Ремень с пряжкой (Комплект №1)
    if (outfitId === 1) {
      ctx.fillStyle = '#090D16';
      ctx.fillRect(-13.5, hipY - 3, 27, 4);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(f * 2 - 2, hipY - 3.5, 5, 5);
    }

    // Белая сорочка и галстук под пиджаком (Комплекты 3, 4, 5, 8, 9)
    if (!isWhiteShirtOnly && outfitId !== 2 && outfitId !== 7) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-5, shoulderY); ctx.lineTo(5, shoulderY); ctx.lineTo(0, shoulderY + 22);
      ctx.closePath(); ctx.fill();

      if (outfitId === 4) {
        ctx.fillStyle = '#090D16'; ctx.fillRect(-1.5, shoulderY + 2, 3, 18);
      } else if (outfitId === 5 || outfitId === 9) {
        ctx.fillStyle = '#DC2626'; ctx.fillRect(-1.6, shoulderY + 2, 3.2, 19);
      }
    }
    // 4. Бронежилет ФСО, рация на груди и резиновая дубинка в руке (Комплекты 2 и 7)
    if (outfitId === 2 || outfitId === 7) {
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.roundRect(-torsoW * 0.5 - 1, shoulderY + 4, torsoW + 2, 29, 4);
      ctx.fill();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.4; ctx.stroke();
      // Бронепластины и подсумки
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-7, shoulderY + 8, 14, 10);
      ctx.fillRect(-8, shoulderY + 21, 7, 9);
      ctx.fillRect(1, shoulderY + 21, 7, 9);
      if (outfitId === 2) {
        // Рация на груди с антенной
        ctx.fillStyle = '#020617'; ctx.fillRect(f * 6 - 2, shoulderY + 6, 4, 8);
        ctx.fillStyle = '#38BDF8'; ctx.fillRect(f * 6 - 1, shoulderY + 2, 1.5, 4);
      }
    }

    // 5. Руки, кисти, дубинка (Комплект №2) и дорогие золотые часы (Комплект №5)
    const lHandX = -14 + walk * 0.7, lHandY = hipY + 4;
    const rHandX = 14 - walk * 0.7, rHandY = hipY + 4;
    ctx.strokeStyle = jacketCol; ctx.lineWidth = isFemale ? 6 : 7.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-torsoW * 0.5, shoulderY + 5); ctx.lineTo(lHandX, lHandY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(torsoW * 0.5, shoulderY + 5); ctx.lineTo(rHandX, rHandY); ctx.stroke();

    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(lHandX, lHandY, 4, 0, Math.PI * 2); ctx.arc(rHandX, rHandY, 4, 0, Math.PI * 2); ctx.fill();

    if (outfitId === 2) {
      // Резиновая дубинка ПР-73 в руке охранника ФСО
      ctx.strokeStyle = '#090D16'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(rHandX, rHandY); ctx.lineTo(rHandX + f * 6, rHandY + 22); ctx.stroke();
    }
    if (outfitId === 5) {
      // Дорогие золотые часы с отблеском на запястье
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(rHandX - 3.5, rHandY - 4, 7, 3.5);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(rHandX - 1, rHandY - 3.5, 2, 2);
    }
    // 6. Голова, лицо, женский бюст/волосы или мужская причёска, очки и гарнитура
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, headY, 12, 0, Math.PI * 2); ctx.fill();

    if (isFemale) {
      const hMap = { 6: 'ponytail', 7: 'braid', 8: 'ponytail', 9: 'loose' };
      const style = o.hairStyle || hMap[outfitId] || 'wavy';
      this.drawFemaleHairAndBust(ctx, headY, shoulderY, f, style, o.hairColor || '#451A03');
    } else {
      ctx.fillStyle = o.hairColor || '#1C1917';
      ctx.beginPath(); ctx.arc(0, headY - 3, 12.4, Math.PI * 0.94, Math.PI * 0.06); ctx.fill();
    }

    // Глаза и брови
    ctx.fillStyle = '#0F172A';
    ctx.beginPath(); ctx.arc(f * 5, headY - 2, 1.5, 0, Math.PI * 2); ctx.fill();

    // Очки (Комплекты 1 и 4 — прозрачные в тонкой оправе; Комплект 2 — чёрные солнцезащитные)
    if (outfitId === 1 || outfitId === 4) {
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.4;
      ctx.strokeRect(f === 1 ? 1 : -8, headY - 4.5, 7, 4.5);
    } else if (outfitId === 2) {
      ctx.fillStyle = '#020617';
      ctx.fillRect(f === 1 ? 1 : -9, headY - 4.5, 8, 4.5);
    }

    // Аппаратура в ухе с микрофоном (Комплекты 2 и 7)
    if (outfitId === 2 || outfitId === 7) {
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.arc(-f * 3, headY, 2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-f * 3, headY); ctx.lineTo(f * 3, headY + 5); ctx.stroke();
    }

    ctx.restore();
  }
};
window.VL_LIVE_PLAYERS = {
  citizens: [],
  activeDialogNpc: null,
  usedPhrases: new Set(),

  initLiveWorld: function() {
    if (this.citizens.length > 0) return;
    const pool = [
      { id: 'npc_1', name: 'Артем Архипов', gender: 'M', role: 'gov', rank: 7, outfitId: 4, tag: 'Минфин', dept: 'Министерство финансов', trait: 'исполнительный', loc: 'government_floor_3', x: 340, y: 0 },
      { id: 'npc_2', name: 'Дмитрий Сидоров', gender: 'M', role: 'gov', rank: 2, outfitId: 2, tag: 'ФСО', dept: 'Служба безопасности', trait: 'серьёзный', loc: 'government_floor_1', x: 390, y: 950 },
      { id: 'npc_3', name: 'Елена Морозова', gender: 'F', role: 'gov', rank: 3, outfitId: 6, hairStyle: 'ponytail', hairColor: '#78350F', tag: 'Секретарь', dept: 'Приёмная', trait: 'вежливая', loc: 'government_floor_1', x: 520, y: 260 },
      { id: 'npc_4', name: 'Виктория Белова', gender: 'F', role: 'gov', rank: 9, outfitId: 9, hairStyle: 'loose', hairColor: '#D97706', tag: 'Вице-губ', dept: 'Руководство', trait: 'деловая', loc: 'government_floor_4', x: 420, y: 0 },
      { id: 'npc_5', name: 'Максим Громов', gender: 'M', role: 'gov', rank: 5, outfitId: 3, tag: '', dept: 'Отдел кадров', trait: 'активный', loc: 'government_floor_3', x: 640, y: 0 },
      { id: 'npc_6', name: 'Кирилл Волков', gender: 'M', role: 'civil', rank: 0, coat: '#1E293B', trait: 'дерзкий', loc: 'government_street', x: 360, y: 440 },
      { id: 'npc_7', name: 'Алина Соколова', gender: 'F', role: 'civil', rank: 0, coat: '#9333EA', hairStyle: 'wavy', hairColor: '#DC2626', trait: 'вежливая', loc: 'government_street', x: 620, y: 480 },
      { id: 'npc_8', name: 'Роман Лебедев', gender: 'M', role: 'civil', rank: 0, coat: '#0F766E', trait: 'суетливый', loc: 'government_floor_1', x: 460, y: 640 },
      { id: 'npc_9', name: 'Дарья Ковалёва', gender: 'F', role: 'civil', rank: 0, coat: '#2563EB', hairStyle: 'braid', hairColor: '#1C1917', trait: 'законопослушная', loc: 'station_square', x: 340, y: 0 },
      { id: 'npc_10', name: 'Олег Зайцев', gender: 'M', role: 'civil', rank: 0, coat: '#B45309', trait: 'нарушитель', loc: 'government_street', x: 490, y: 890 }
    ];
    pool.forEach(p => {
      this.citizens.push(Object.assign({
        warns: 0,
        wanted: 0,
        wantedReason: '',
        cuffed: false,
        escorted: false,
        onDuty: p.role === 'gov',
        dir: 1,
        walkFrame: 0,
        followPlayer: false,
        chatHistory: []
      }, p));
    });
  },
  generateUniqueReply: function(npc, userText) {
    const q = (userText || '').toLowerCase();
    const seed = Date.now() + Math.floor(Math.random() * 9999);
    const openers = {
      дерзкий: ['А тебе какое дело вообще?', 'Слушай, не мешай идти, я спешу.', 'Чего пристал? Своими делами займись.', 'Не твоя забота, гуляй отсюда.'],
      вежливая: ['Здравствуйте! С радостью подскажу.', 'Добрый день! Чем могу вам помочь?', 'Приветствую вас! Очень приятно пообщаться.'],
      суетливый: ['Ой, здравствуйте, я тут документы ищу...', 'Подскажите быстрее, где приёмная? Опаздываю!', 'Извините, на секундочку — вы не знаете график приёма?'],
      законопослушная: ['Добрый день! Соблюдаю все законы Приморского края.', 'Здравствуйте! Отличная погода сегодня во Владивостоке.'],
      нарушитель: ['Чё надо? Я тут просто стою, никого не трогаю.', 'Не лезь ко мне, проблем захотел?'],
      исполнительный: ['Так точно! Готов выполнить распоряжение.', 'Слушаю вас внимательно, какие будут указания?'],
      серьёзный: ['Пост в порядке. Посторонних без пропуска не пропускаю.', 'На связи. Обстановка в здании спокойная.'],
      деловая: ['Добрый день. Все министерства работают в штатном режиме.', 'Слушаю вас, коллега. Какие вопросы на повестке?'],
      активный: ['Привет! Готов помочь с оформлением и кадрами.', 'На связи! Подскажите, какую задачу выполняем?']
    };

    if (q.includes('ко мне') || q.includes('подойди') || q.includes('сюда')) {
      if (npc.role === 'gov') {
        npc.followPlayer = true;
        return `Уже иду к вам! (${npc.name} направился к вам #${seed % 100})`;
      }
      if (npc.trait === 'дерзкий') return 'Ещё чего, сам подойди если надо!';
    }
    if (q.includes('отгул') || q.includes('отпуск')) {
      return `Если разрешите, хотел бы взять небольшой перерыв на 30 минут по семейным делам (#${seed % 90}).`;
    }
    if (q.includes('паспорт') || q.includes('документ')) {
      return npc.trait === 'дерзкий'
        ? 'С какой стати я тебе паспорт показывать должен? Полномочия сначала предъяви!'
        : `Конечно, вот мои документы, всё в полном порядке (#${seed % 90}).`;
    }

    const list = openers[npc.trait] || openers.вежливая;
    for (let i = 0; i < 12; i++) {
      const candidate = list[(seed + i) % list.length] + ` [${new Date().getSeconds()}.${(seed + i) % 89 + 10}]`;
      if (!this.usedPhrases.has(candidate)) {
        this.usedPhrases.add(candidate);
        return candidate;
      }
    }
    return list[0] + ` (${seed % 999})`;
  },
  handleChatCommandOrSpeech: function(text, channel) {
    this.initLiveWorld();
    const loc = VL_STATE.location || '';
    const lower = text.toLowerCase();

    // Проверка приказа сотрудникам Правительства по фамилии или должности
    this.citizens.forEach(c => {
      if (c.role !== 'gov' || !c.onDuty) return;
      const lastName = c.name.split(' ')[1].toLowerCase();
      const firstName = c.name.split(' ')[0].toLowerCase();
      if (lower.includes(lastName) || lower.includes(firstName) || lower.includes('сотрудники') || lower.includes('охрана')) {
        if (lower.includes('ко мне') || lower.includes('сюда') || lower.includes('подойд')) {
          c.loc = loc;
          c.followPlayer = true;
          if (window.VL_CRMP_CHAT) {
            VL_CRMP_CHAT.pushGovRadio(c, 'Так точно, уже направляюсь к вам!');
          }
        } else if (lower.includes('задерж') || lower.includes('наручник')) {
          if (c.rank < 2) {
            if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.pushGovRadio(c, 'Не могу выполнить — на моём ранге нет доступа к наручникам!');
          } else {
            const target = this.citizens.find(t => t.loc === loc && t.role === 'civil');
            if (target) {
              target.cuffed = true;
              if (window.VL_CRMP_CHAT) VL_CRMP_CHAT.pushGovRadio(c, `Выполняю! Гражданин ${target.name} задержан.`);
            }
          }
        }
      }
    });

    // Ответ ближайшего живого игрока на локации в РП-чате
    if (channel === 'rp') {
      const near = this.citizens.find(c => c.loc === loc && Math.abs(c.x - VL_STATE.player.x) < 160);
      if (near) {
        const reply = this.generateUniqueReply(near, text);
        setTimeout(() => {
          if (window.VL_CRMP_CHAT) {
            VL_CRMP_CHAT.addMessage('rp', `${near.role === 'gov' ? 'Сотрудник' : 'Гражданин'} ${near.name}: ${reply}`);
          }
        }, 700);
      }
    }
  },
  updateAndDrawLivePlayers: function(ctx, w, h) {
    this.initLiveWorld();
    const loc = VL_STATE.location || '';
    const px = VL_STATE.player.x;

    this.citizens.forEach(c => {
      if (c.loc !== loc) return;

      // Сопровождение (конвой) или выполнение приказа «подойти ко мне»
      if (c.escorted || c.followPlayer) {
        const targetX = px - (VL_STATE.player.facing || 1) * 34;
        const dx = targetX - c.x;
        if (Math.abs(dx) > 12) {
          c.x += Math.sign(dx) * 2.1;
          c.dir = Math.sign(dx);
          c.walkFrame += 0.16;
        } else {
          c.walkFrame = 0;
          if (c.followPlayer) c.followPlayer = false;
        }
        if (loc === 'government_street' && window.VL_GOV_STREET) {
          c.y += (VL_GOV_STREET.worldPlayerY - c.y) * 0.08;
        } else if (loc === 'government_floor_1' && window.VL_GOV_INTERIORS) {
          c.y += (VL_GOV_INTERIORS.hallPlayerY - c.y) * 0.08;
        }
      } else if (!c.cuffed) {
        c.x += Math.sin(Date.now() * 0.001 + c.x * 0.02) * 0.45;
        c.walkFrame += 0.07;
      }

      let drawY = h * 0.74 + 16;
      if (loc === 'government_street' && window.VL_GOV_STREET) {
        drawY = (c.y || 390) - VL_GOV_STREET.cameraY;
      } else if (loc === 'government_floor_1' && window.VL_GOV_INTERIORS && !VL_GOV_INTERIORS.activeRoom) {
        drawY = (c.y || 950) - VL_GOV_INTERIORS.hallCameraY;
      } else if (loc === 'station_square') {
        drawY = h * 0.64 + 14;
      }

      if (c.role === 'gov' && c.onDuty) {
        VL_GOV_OUTFITS.drawOutfitPerson(ctx, c.x, drawY, 1.02, {
          outfitId: c.outfitId,
          gender: c.gender,
          hairStyle: c.hairStyle,
          hairColor: c.hairColor,
          facing: c.dir,
          walkFrame: c.walkFrame
        });
      } else {
        VL_SCENE.drawNpcPed(ctx, { x: c.x, coat: c.coat || '#334155', pants: '#0F172A', hair: c.hairColor || '#1C1917' }, drawY);
        if (c.gender === 'F') {
          VL_GOV_OUTFITS.drawFemaleHairAndBust(ctx, drawY - 89, drawY - 78, c.dir, c.hairStyle || 'wavy', c.hairColor || '#78350F');
        }
      }

      const tagStr = c.cuffed ? 'В НАРУЧНИКАХ' : (c.wanted > 0 ? `РОЗЫСК ${c.wanted}★` : c.tag);
      const col = c.cuffed ? '#F87171' : (c.role === 'gov' ? '#4ADE80' : '#F8FAFC');
      VL_GOV_OUTFITS.drawNameTag(ctx, c.x, drawY - 114, c.name, col, tagStr);
    });
  }
};
(function() {
  if (!window.VL_CHAR) return;

  // Отрисовка рабочей формы игрока на смене, ника над головой игрока и всех живых игроков/сотрудников на локации
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, groundY, scale) {
    const w = window.innerWidth, h = window.innerHeight;
    const p = VL_STATE.player;
    const gov = VL_STATE.govOrg;

    VL_LIVE_PLAYERS.updateAndDrawLivePlayers(ctx, w, h);

    if (gov && gov.inOrg && gov.onDuty && gov.activeOutfitId) {
      VL_GOV_OUTFITS.drawOutfitPerson(ctx, x, groundY, scale, {
        outfitId: gov.activeOutfitId,
        facing: p.facing,
        walkFrame: p.walkFrame,
        isCrouching: p.isCrouching,
        jumpY: p.y
      });
    } else {
      origDrawPerson(ctx, x, groundY, scale);
    }

    const myFullName = `${p.firstName} ${p.lastName}`;
    const myTag = (gov && gov.inOrg && gov.onDuty && gov.playerTag) ? gov.playerTag : '';
    VL_GOV_OUTFITS.drawNameTag(ctx, x, groundY - (p.y || 0) - 118, myFullName, '#38BDF8', myTag);
  };
})();
