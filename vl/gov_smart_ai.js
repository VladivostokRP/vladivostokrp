// gov_smart_ai.js — Интеллектуальный AI сотрудников Правительства
// Работает в каналах rp и radio, выполняет приказы, отвечает на вопросы

(function() {
'use strict';

window.VL_SMART_AI = {
  // История диалогов для поддержки тем
  dialogHistory: new Map(), // uid -> [{text, timestamp}]
  maxHistory: 5,
  
  // Алиасы имён и фамилий для распознавания обращений
  nameAliases: {
    'вик': ['Виктория Белова', 'Виктория'],
    'белов': ['Виктория Белова'],
    'елен': ['Елена Морозова', 'Елена Соколова'],
    'лен': ['Елена Морозова', 'Елена Соколова'],
    'морозов': ['Елена Морозова'],
    'соколов': ['Елена Соколова'],
    'арт': ['Артём Архипов'],
    'артём': ['Артём Архипов'],
    'архип': ['Артём Архипов', 'Дмитрий Архипов'],
    'сидор': ['Игорь Сидоров'],
    'игор': ['Игорь Сидоров'],
    'макс': ['Максим Громов'],
    'громов': ['Максим Громов'],
    'дмитр': ['Дмитрий Архипов'],
    'архипов': ['Дмитрий Архипов', 'Артём Архипов']
  },
  
  // Типы приказов и их распознавание
  orderTypes: {
    summon: /ко мне|сюда|подойд|явит|кабинет|срочно|немедлен|строй|постро/i,
    detain: /задерж|арест|наручник|вывед|отвед|возьми/i,
    guard: /охран|пост|караул|дежур|стой|следи/i,
    patrol: /патрул|обход|провер|осмотр|инспект|контроль/i,
    report: /доклад|отчёт|статус|обстановк|что у вас|рапорт/i,
    question: /вопрос|помоги|подскаж|нужн|помощ|скажи|расскаж/i,
    greet: /привет|здравствуй|добрый день|доброе утро|добрый вечер/i,
    dismiss: /свободен|отбой|отставить|иди|уходи/i
  },
  
  // Контекстные ответы для разных типов приказов
  responses: {
    summon: [
      'Так точно! Уже выдвигаюсь к вам!',
      'Принял! Буду через минуту!',
      'Есть! Направляюсь к вам!',
      'Слушаюсь! Подхожу!'
    ],
    detain: [
      'Принял приказ! Задерживаю нарушителя!',
      'Есть! Выполняю задержание!',
      'Понял! Беру под стражу!',
      'Так точно! Наручники готовы!'
    ],
    guard: [
      'Есть! Заступаю на пост!',
      'Принял! Охрана усилена!',
      'Понял! Несу службу!',
      'Так точно! Пост под контролем!'
    ],
    patrol: [
      'Принял! Начинаю проверку!',
      'Есть! Провожу инспекцию!',
      'Понял! Осматриваю территорию!',
      'Так точно! Патруль активирован!'
    ],
    report: [
      'Докладываю: обстановка спокойная, нарушений не зафиксировано.',
      'По моему направлению всё в порядке, жду дальнейших указаний.',
      'Статус: пост в норме, готов к выполнению задач.',
      'Доклад: все системы работают штатно.'
    ],
    question: [
      'Слушаю вас! Чем могу помочь?',
      'Готов ответить на ваши вопросы!',
      'Обращайтесь! Я на связи!',
      'Внимательно слушаю!'
    ],
    greet: [
      'Здравия желаю! Готов к выполнению задач!',
      'Добрый день! Чем могу быть полезен?',
      'Приветствую! Жду ваших указаний!',
      'Здравствуйте! На связи!'
    ],
    dismiss: [
      'Есть! Свободен!',
      'Принял! Отбываю!',
      'Понял! Ухожу!',
      'Так точно!'
    ],
    general: [
      'Слушаю вас внимательно!',
      'Принял! Жду дальнейших указаний!',
      'Есть! Готов к выполнению!',
      'Понял вас!'
    ]
  },
  
  // Нахождение сотрудника по обращению
  findTargetEmployee: function(text) {
    const low = text.toLowerCase();
    const members = (VL_STATE.govOrg && VL_STATE.govOrg.members) || [];
    
    // 1. Ищем по алиасам имени/фамилии
    for (const [alias, names] of Object.entries(this.nameAliases)) {
      if (low.includes(alias)) {
        for (const name of names) {
          const emp = members.find(m => m.name === name && !m.isPlayer);
          if (emp) return emp;
        }
      }
    }
    
    // 2. Ищем по полному имени или фамилии
    for (const m of members) {
      if (m.isPlayer) continue;
      const fullName = m.name.toLowerCase();
      const lastName = (m.lastName || '').toLowerCase();
      const firstName = (m.firstName || '').toLowerCase();
      
      if (low.includes(fullName) || low.includes(lastName) || low.includes(firstName)) {
        return m;
      }
    }
    
    // 3. Ищем по должности или тэгу
    for (const m of members) {
      if (m.isPlayer) continue;
      if (m.dept && low.includes(m.dept.toLowerCase())) return m;
      if (m.tag && low.includes(m.tag.toLowerCase())) return m;
    }
    
    // 4. Общий призыв: "сотрудники", "охрана", "кто-нибудь", "помогите"
    if (/сотрудник|охран|фсо|помоги|кто-нибудь|кто нибудь|алло|внимание/i.test(low)) {
      const loc = VL_STATE.location || '';
      return members.find(m => !m.isPlayer && m.loc === loc) || members.find(m => !m.isPlayer) || null;
    }
    
    return null;
  },
  
  // Определение типа приказа
  detectOrderType: function(text) {
    const low = text.toLowerCase();
    for (const [type, regex] of Object.entries(this.orderTypes)) {
      if (regex.test(low)) return type;
    }
    return 'general';
  },
  
  // Проверка прав сотрудника для выполнения приказа
  canExecuteOrder: function(emp, orderType) {
    if (!emp) return false;
    
    const perms = emp.perms || {};
    const rank = emp.rank || 0;
    
    // Лидер может всё
    if (rank >= 10) return true;
    
    switch (orderType) {
      case 'detain':
        return perms.cuffs || rank >= 2; // Наручники
      case 'guard':
      case 'patrol':
        return true; // Любой сотрудник может нести службу
      case 'report':
        return true; // Любой может докладывать
      case 'summon':
        return true; // Любой может подойти
      case 'question':
      case 'greet':
      case 'dismiss':
      case 'general':
        return true;
      default:
        return true;
    }
  },
  
  // Выполнение приказа
  executeOrder: function(emp, orderType, text) {
    if (!emp || !this.canExecuteOrder(emp, orderType)) return false;
    
    const loc = VL_STATE.location || '';
    
    switch (orderType) {
      case 'summon':
        // Телепортируем сотрудника к игроку
        emp.loc = loc;
        emp.room = (window.VL_GOV_INTERIORS && VL_GOV_INTERIORS.activeRoom) || null;
        emp.x = Math.min(window.innerWidth - 80, (VL_STATE.player.x || 460) + 58);
        if (loc === 'government_floor_1' && window.VL_GOV_INTERIORS) {
          emp.y = VL_GOV_INTERIORS.hallPlayerY;
        } else if (loc === 'government_street' && window.VL_GOV_STREET) {
          emp.y = VL_GOV_STREET.worldPlayerY;
        }
        emp.following = true;
        return true;
        
      case 'detain':
        // Задерживаем ближайшего гражданина
        const citizens = VL_STATE.liveCitizens || [];
        const target = citizens.find(c => c.loc === loc && !c.cuffed);
        if (target) {
          target.cuffed = true;
          target.following = true;
          return true;
        }
        return false;
        
      case 'guard':
        // Сотрудник остаётся на месте и "несёт службу"
        emp.following = false;
        return true;
        
      case 'patrol':
        // Сотрудник начинает патрулировать (случайное движение)
        emp.following = false;
        emp.patrolling = true;
        setTimeout(() => { emp.patrolling = false; }, 10000); // 10 секунд патруля
        return true;
        
      case 'dismiss':
        emp.following = false;
        emp.patrolling = false;
        return true;
        
      case 'report':
      case 'question':
      case 'greet':
      case 'general':
        // Просто отвечаем, без действий
        return true;
        
      default:
        return false;
    }
  },
  
  // Генерация ответа с учётом контекста
  generateResponse: function(emp, orderType, text) {
    const pool = this.responses[orderType] || this.responses.general;
    let response = pool[Math.floor(Math.random() * pool.length)];
    
    // Если это вопрос, добавляем контекстный ответ
    if (orderType === 'question') {
      const low = text.toLowerCase();
      if (/время|час/i.test(low)) {
        response = `Сейчас ${VL_WORLD.formatTime()}, ${VL_WORLD.formatDate()}.`;
      } else if (/погод|температур|холодн|жарк/i.test(low)) {
        response = `Температура на улице: ${VL_WORLD.getDisplayTemp()}°C, сезон: ${VL_WORLD.getSeason()}.`;
      } else if (/сколько|зарплат|деньг/i.test(low)) {
        response = 'Вопросы по зарплате решаются через отдел кадров на 3 этаже.';
      } else if (/закон|правил|стать/i.test(low)) {
        response = 'Актуальное законодательство доступно в базе данных Правительства на рабочем ПК.';
      } else if (/начальств|руководств|губернатор/i.test(low)) {
        response = 'Руководство находится на 4 этаже. Губернатор принимает по записи.';
      } else if (/документ|паспорт|удостоверен/i.test(low)) {
        response = 'Документы можно оформить в общественной приёмной на 2 этаже.';
      }
    }
    
    // Сохраняем в историю диалога
    if (!this.dialogHistory.has(emp.uid)) {
      this.dialogHistory.set(emp.uid, []);
    }
    const history = this.dialogHistory.get(emp.uid);
    history.push({ text: text, response: response, timestamp: Date.now() });
    if (history.length > this.maxHistory) history.shift();
    
    return response;
  },
  
  // Главная функция обработки сообщения
  handleMessage: function(text, channel) {
    if (channel !== 'rp' && channel !== 'radio') return;
    
    const text = String(text || '').trim();
    if (!text) return;
    
    const emp = this.findTargetEmployee(text);
    if (!emp) return;
    
    const orderType = this.detectOrderType(text);
    const executed = this.executeOrder(emp, orderType, text);
    const response = this.generateResponse(emp, orderType, text);
    
    // Формируем HTML ответа
    const rTitle = VL_GOV_ORG ? VL_GOV_ORG.getRankTitle(emp.rank) : `Ранг ${emp.rank}`;
    const dept = emp.dept || 'Отсутствует';
    const tagHtml = emp.tag ? ` <span style="color:#38BDF8;border:1px solid #38BDF8;padding:0 4px;border-radius:4px">[${emp.tag}]</span>` : '';
    
    let html = '';
    if (channel === 'radio') {
      html = `<span style="color:#22C55E;font-weight:700">[R] ${emp.name} | ${rTitle} | ${dept}${tagHtml}: ${response}</span>`;
    } else {
      html = `<span style="color:#FFFFFF">${emp.rank > 0 ? 'Сотрудник' : 'Гражданин'} ${emp.name}: ${response}</span>`;
    }
    
    // Отправляем ответ через 500-800мс
    setTimeout(() => {
      if (window.VL_CRMP_CHAT) {
        VL_CRMP_CHAT.addMessage(channel, html);
      }
    }, 500 + Math.random() * 300);
    
    // Если приказ не выполнен из-за прав, добавляем пояснение
    if (executed === false && orderType === 'detain') {
      setTimeout(() => {
        if (window.VL_CRMP_CHAT) {
          const reasonHtml = channel === 'radio'
            ? `<span style="color:#EF4444">[R] СИСТЕМА: У сотрудника ${emp.name} нет доступа к наручникам на текущем ранге!</span>`
            : `<span style="color:#EF4444">Сотрудник ${emp.name} не может выполнить приказ — недостаточно полномочий.</span>`;
          VL_CRMP_CHAT.addMessage(channel, reasonHtml);
        }
      }, 1000);
    }
  }
};

// Перехватываем sendPlayerMessage ПОСЛЕДНИМ
if (window.VL_CRMP_CHAT && typeof VL_CRMP_CHAT.sendPlayerMessage === 'function') {
  const prevSend = VL_CRMP_CHAT.sendPlayerMessage.bind(VL_CRMP_CHAT);
  
  VL_CRMP_CHAT.sendPlayerMessage = function(rawText) {
    prevSend(rawText);
    
    const text = String(rawText || '').trim();
    if (!text) return;
    
    const ch = this.activeChannel;
    VL_SMART_AI.handleMessage(text, ch);
  };
  
  console.log('%c[SMART_AI] ✓ Интеллектуальный AI сотрудников подключён','color:#4ADE80;font-weight:bold');
}
})();
