/* ============================================================
   УНИВЕРСАЛЬНЫЙ AI-ОТВЕТЧИК СОТРУДНИКОВ
   Реагирует на приказы/вопросы/просьбы в РП-чате
   ============================================================ */
(function() {
'use strict';

// Алиасы имён и фамилий для быстрого поиска
const NAME_ALIASES = {
  'вик': ['Виктория Белова', 'Виктория'],
  'белов': ['Виктория Белова'],
  'елен': ['Елена Морозова', 'Елена Соколова'],
  'лен': ['Елена Морозова', 'Елена Соколова'],
  'морозов': ['Елена Морозова'],
  'соколов': ['Елена Соколова'],
  'арт': ['Артём Архипов'],
  'артём': ['Артём Архипов'],
  'архип': ['Артём Архипов'],
  'сидор': ['Игорь Сидоров'],
  'игор': ['Игорь Сидоров'],
  'макс': ['Максим Громов'],
  'громов': ['Максим Громов'],
  'дмитр': ['Дмитрий Архипов'],
  'архипов': ['Дмитрий Архипов', 'Артём Архипов']
};

// Ключевые слова приказов и действий
const ORDERS = {
  summon: /ко мне|сюда|подойд|явит|кабинет|срочно|немедлен/i,
  detain: /задерж|арест|наручник|вывед|отвед/i,
  report: /доклад|отчёт|статус|обстановк|что у вас/i,
  check: /провер|осмотр|инспект|контроль/i,
  guard: /охран|пост|караул|дежур/i,
  question: /вопрос|помоги|подскаж|нужн|помощ/i,
  greet: /привет|здравствуй|добрый день|доброе утро/i
};

function findTargetEmployee(text) {
  const low = text.toLowerCase();
  const members = (VL_STATE.govOrg && VL_STATE.govOrg.members) || [];
  
  // 1. Ищем по алиасам имени/фамилии
  for (const [alias, names] of Object.entries(NAME_ALIASES)) {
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
  if (/сотрудник|охран|фсо|помоги|кто-нибудь|кто нибудь|алло/i.test(low)) {
    // Берём ближайшего сотрудника на локации
    const loc = VL_STATE.location || '';
    return members.find(m => !m.isPlayer && m.loc === loc) || members.find(m => !m.isPlayer) || null;
  }
  
  return null;
}

function detectOrderType(text) {
  const low = text.toLowerCase();
  for (const [type, regex] of Object.entries(ORDERS)) {
    if (regex.test(low)) return type;
  }
  return 'general';
}

function generateResponse(emp, orderType, text) {
  const rTitle = VL_GOV_ORG ? VL_GOV_ORG.getRankTitle(emp.rank) : `Ранг ${emp.rank}`;
  const dept = emp.dept || 'Отсутствует';
  
  const responses = {
    summon: [
      `Так точно! Уже выдвигаюсь к вам!`,
      `Принял! Буду через минуту!`,
      `Есть! Направляюсь к вам!`
    ],
    detain: [
      `Принял приказ! Задерживаю нарушителя!`,
      `Есть! Выполняю задержание!`,
      `Понял! Беру под стражу!`
    ],
    report: [
      `Докладываю: обстановка спокойная, нарушений не зафиксировано.`,
      `По моему направлению всё в порядке, жду дальнейших указаний.`,
      `Статус: пост в норме, готов к выполнению задач.`
    ],
    check: [
      `Принял! Начинаю проверку!`,
      `Есть! Провожу инспекцию!`,
      `Понял! Осматриваю территорию!`
    ],
    guard: [
      `Есть! Заступаю на пост!`,
      `Принял! Охрана усилена!`,
      `Понял! Несу службу!`
    ],
    question: [
      `Слушаю вас! Чем могу помочь?`,
      `Готов ответить на ваши вопросы!`,
      `Обращайтесь! Я на связи!`
    ],
    greet: [
      `Здравия желаю! Готов к выполнению задач!`,
      `Добрый день! Чем могу быть полезен?`,
      `Приветствую! Жду ваших указаний!`
    ],
    general: [
      `Слушаю вас внимательно!`,
      `Принял! Жду дальнейших указаний!`,
      `Есть! Готов к выполнению!`
    ]
  };
  
  const pool = responses[orderType] || responses.general;
  return pool[Math.floor(Math.random() * pool.length)];
}

function executeOrder(emp, orderType) {
  if (orderType === 'summon') {
    // Телепортируем сотрудника к игроку
    emp.loc = VL_STATE.location || 'government_floor_1';
    emp.room = (window.VL_GOV_INTERIORS && VL_GOV_INTERIORS.activeRoom) || null;
    emp.x = Math.min(window.innerWidth - 80, (VL_STATE.player.x || 460) + 58);
    if (VL_STATE.location === 'government_floor_1' && window.VL_GOV_INTERIORS) {
      emp.y = VL_GOV_INTERIORS.hallPlayerY;
    } else if (VL_STATE.location === 'government_street' && window.VL_GOV_STREET) {
      emp.y = VL_GOV_STREET.worldPlayerY;
    }
  } else if (orderType === 'detain') {
    // Задерживаем ближайшего гражданина
    const citizens = VL_STATE.liveCitizens || [];
    const loc = VL_STATE.location || '';
    const target = citizens.find(c => c.loc === loc && !c.cuffed);
    if (target) {
      target.cuffed = true;
      if (window.VL_CRMP_CHAT) {
        VL_CRMP_CHAT.addMessage('rp', `<span style="color:#FFFFFF">Сотрудник ${emp.name} задержал гражданина ${target.name}.</span>`);
      }
    }
  }
}

// Перехватываем sendPlayerMessage ПОСЛЕДНИМ
if (window.VL_CRMP_CHAT && typeof VL_CRMP_CHAT.sendPlayerMessage === 'function') {
  const prevSend = VL_CRMP_CHAT.sendPlayerMessage.bind(VL_CRMP_CHAT);
  
  VL_CRMP_CHAT.sendPlayerMessage = function(rawText) {
    prevSend(rawText);
    
    const text = String(rawText || '').trim();
    if (!text) return;
    
    const ch = this.activeChannel;
    if (ch !== 'rp') return; // Реагируем только в РП-чате
    
    const emp = findTargetEmployee(text);
    if (!emp) return;
    
    const orderType = detectOrderType(text);
    const response = generateResponse(emp, orderType, text);
    
    // Выполняем приказ
    executeOrder(emp, orderType);
    
    // Отправляем ответ через 500-800мс
    setTimeout(() => {
      const rTitle = VL_GOV_ORG ? VL_GOV_ORG.getRankTitle(emp.rank) : `Ранг ${emp.rank}`;
      const dept = emp.dept || 'Отсутствует';
      const tagHtml = emp.tag ? ` <span style="color:#38BDF8;border:1px solid #38BDF8;padding:0 4px;border-radius:4px">[${emp.tag}]</span>` : '';
      
      this.addMessage('rp', `<span style="color:#FFFFFF">Сотрудник ${emp.name} | ${rTitle} | ${dept}${tagHtml}: ${response}</span>`);
    }, 500 + Math.random() * 300);
  };
  
  console.log('%c[AI-РЕАКЦИЯ] ✓ Универсальный обработчик приказов подключён','color:#4ADE80;font-weight:bold');
}
})();
