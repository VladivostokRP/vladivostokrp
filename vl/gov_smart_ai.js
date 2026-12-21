// gov_smart_ai.js — живой AI: рация + РП, любые приказы, любые вопросы, поддержка тем
(function() {
'use strict';
window.VL_SMART_AI = {
  history: {}, // uid -> [реплики]
  aliases: {
    'вик':['Виктория Белова'],'белов':['Виктория Белова'],
    'елен':['Елена Морозова','Елена Соколова'],'лен':['Елена Морозова','Елена Соколова'],
    'морозов':['Елена Морозова'],'соколов':['Елена Соколова'],
    'арт':['Артём Архипов'],'артём':['Артём Архипов'],'архип':['Артём Архипов','Дмитрий Архипов'],
    'сидор':['Игорь Сидоров'],'игор':['Игорь Сидоров'],
    'макс':['Максим Громов'],'громов':['Максим Громов'],
    'дмитр':['Дмитрий Архипов']
  },
  orders: {
    summon:/ко мне|сюда|подойд|явит|кабинет|срочно|немедлен|строй|постро/i,
    detain:/задерж|арест|наручник|вывед|отвед|возьми/i,
    guard:/охран|пост|караул|дежур|следи/i,
    patrol:/патрул|обход|провер|осмотр|инспект|контроль/i,
    report:/доклад|отчёт|статус|обстановк|рапорт|что у вас/i,
    question:/вопрос|помоги|подскаж|нужн|помощ|скажи|расскаж|почему|зачем|как/i,
    greet:/привет|здравствуй|добрый/i,
    dismiss:/свободен|отбой|отставить|уходи/i
  },
  find: function(text){
    var low=text.toLowerCase();
    var mem=(VL_STATE.govOrg&&VL_STATE.govOrg.members)||[];
    for(var a in this.aliases){ if(low.indexOf(a)!==-1){ for(var i=0;i<this.aliases[a].length;i++){ var e=mem.find(function(m){return !m.isPlayer&&m.name===this.aliases[a][i];}.bind(this)); if(e)return e; } } }
    for(var j=0;j<mem.length;j++){ var m=mem[j]; if(m.isPlayer)continue; var fn=(m.firstName||'').toLowerCase(), ln=(m.lastName||'').toLowerCase(); if((fn&&low.indexOf(fn)!==-1)||(ln&&low.indexOf(ln)!==-1))return m; }
    if(/сотрудник|охран|фсо|помоги|кто|алло|внимание|приём/i.test(low)){ var loc=VL_STATE.location||''; return mem.find(function(m){return !m.isPlayer&&m.loc===loc;})||mem.find(function(m){return !m.isPlayer;})||null; }
    return null;
  },
  detect: function(text){ var low=text.toLowerCase(); for(var t in this.orders){ if(this.orders[t].test(low))return t; } return 'general'; },
  can: function(emp,type){
    var P=VL_GOV_ORG.hasPerm; var r=emp.rank;
    if(type==='detain')return P(r,'cuffs');
    if(type==='patrol'||type==='guard')return true;
    return true;
  },
  exec: function(emp,type){
    var loc=VL_STATE.location||'';
    if(type==='summon'){ emp.loc=loc; emp.room=(VL_GOV_INTERIORS&&VL_GOV_INTERIORS.activeRoom)||null; emp.x=Math.min(innerWidth-80,(VL_STATE.player.x||460)+58); if(loc==='government_floor_1'&&VL_GOV_INTERIORS)emp.y=VL_GOV_INTERIORS.hallPlayerY; emp.following=true; return true; }
    if(type==='detain'){ var t=(VL_STATE.liveCitizens||[]).find(function(c){return c.loc===loc&&!c.cuffed;}); if(t){t.cuffed=true;t.following=true;return true;} return false; }
    if(type==='dismiss'){ emp.following=false; return true; }
    return true;
  },
  reply: function(emp,type,text){
    var low=text.toLowerCase();
    if(type==='question'){
      if(/время|час|сколько времени/i.test(low))return 'Сейчас '+VL_WORLD.formatTime()+', '+VL_WORLD.formatDate()+'.';
      if(/погод|температур|холод|жар/i.test(low))return 'На улице '+VL_WORLD.getDisplayTemp()+'°C, сезон '+VL_WORLD.getSeason()+'.';
      if(/зарплат|деньг|бюджет/i.test(low))return 'Вопросы по зарплате — в отдел кадров, 3 этаж.';
      if(/закон|правил|стать|коап/i.test(low))return 'Актуальное законодательство на рабочем ПК в разделе «Законодательство».';
      if(/губернатор|начальств|руковод/i.test(low))return 'Руководство на 4 этаже, приём по записи.';
      if(/документ|паспорт|справк/i.test(low))return 'Документы оформляются в общественной приёмной на 2 этаже.';
      return 'Слушаю вас внимательно, уточните детали по этому вопросу.';
    }
    var pool=this.responses[type]||this.responses.general;
    return pool[Math.floor(Math.random()*pool.length)];
  },
  responses:{
    summon:['Так точно! Уже выдвигаюсь к вам!','Принял! Буду через минуту!','Есть! Направляюсь к вам!'],
    detain:['Принял приказ! Задерживаю нарушителя!','Есть! Выполняю задержание!','Понял! Беру под стражу!'],
    guard:['Есть! Заступаю на пост!','Принял! Охрана усилена!','Понял! Несу службу!'],
    patrol:['Принял! Начинаю проверку!','Есть! Провожу инспекцию!','Так точно! Патруль активирован!'],
    report:['Докладываю: обстановка спокойная, нарушений нет.','По моему направлению всё в штатном режиме, жду указаний.','Статус: пост в норме, готов к задачам.'],
    greet:['Здравия желаю! Готов к работе!','Добрый день! Чем полезен?','Приветствую! Жду указаний!'],
    dismiss:['Есть! Свободен!','Принял! Отбываю!','Так точно!'],
    general:['Слушаю вас внимательно!','Принял! Жду дальнейших указаний!','Есть! Готов к выполнению!','Понял вас, коллега!']
  },
  handle: function(rawText, channel){
    if(channel!=='rp'&&channel!=='radio')return;
    var msg=String(rawText||'').trim(); if(!msg)return;
    var emp=this.find(msg); if(!emp)return;
    var type=this.detect(msg);
    var ok=this.can(emp,type);
    var done=ok?this.exec(emp,type):false;
    var rTitle=VL_GOV_ORG.getRankTitle(emp.rank);
    var dept=emp.dept||'Без подразделения';
    var tag=emp.tag?' <span style="color:#38BDF8;border:1px solid #38BDF8;padding:0 4px;border-radius:4px">['+emp.tag+']</span>':'';
    var ans=ok?this.reply(emp,type,msg):'Виноват, на моём ранге это действие недоступно по регламенту!';
    setTimeout(function(){
      if(!window.VL_CRMP_CHAT)return;
      var html=channel==='radio'
        ?'<span style="color:#22C55E;font-weight:700">[R] '+emp.name+' | '+rTitle+' | '+dept+tag+': '+ans+'</span>'
        :'<span style="color:#FFFFFF">Сотрудник '+emp.name+': '+ans+'</span>';
      VL_CRMP_CHAT.addMessage(channel,html);
    },450+Math.random()*350);
  }
};
if(window.VL_CRMP_CHAT&&typeof VL_CRMP_CHAT.sendPlayerMessage==='function'){
  var prev=VL_CRMP_CHAT.sendPlayerMessage.bind(VL_CRMP_CHAT);
  VL_CRMP_CHAT.sendPlayerMessage=function(t){ prev(t); VL_SMART_AI.handle(t,this.activeChannel); };
  console.log('%c[SMART_AI] ✓ готов (радио+РП)','color:#4ADE80;font-weight:bold');
}
})();
