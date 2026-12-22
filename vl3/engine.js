// engine.js — Движок, состояние, ввод, команды
const ENGINE = {
  keys: {},
  player: { x: 460, y: 0, facing: 1, isCrouching: false, isRunning: false, isJumping: false, vy: 0, walkFrame: 0, firstName: 'Денис', lastName: 'Вишневский' },
  stats: { hp: 100, energy: 95, satiety: 85, tempEffect: 0 },
  ui: { activeModal: null },
  time: { hour: 11, minute: 0, day: 1, month: 1, year: 2026 },

  advanceTime: function(mins) {
    this.time.minute += mins;
    if (this.time.minute >= 60) { this.time.minute -= 60; this.time.hour++; }
    if (this.time.hour >= 24) { this.time.hour = 0; this.time.day++; }
  },
  formatTime: function() { return `${String(this.time.hour).padStart(2,'0')}:${String(this.time.minute).padStart(2,'0')}`; },
  formatDate: function() { return `${String(this.time.day).padStart(2,'0')}.${String(this.time.month).padStart(2,'0')}.${this.time.year}`; },
  getWeekDay: function() { const d = ['ВС','ПН','ВТ','СР','ЧТ','ПТ','СБ']; return d[this.time.day % 7]; },
  getTemp: function() { return -9; },

  getNearbyInteractable: function(w) {
    const loc = WORLD.current;
    const L = WORLD.locations[loc];
    if (L && L.getInteractable) return L.getInteractable(w);
    return null;
  },

  closeModal: function() { this.ui.activeModal = null; },

  showToast: function(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.style.opacity = '1';
    setTimeout(() => { t.style.opacity = '0'; }, 2200);
  },

  // Обработка команд (вызывается из CHAT)
  handleCommand: function(cmd, args) {
    if (cmd === 'tp') {
      if (window.CHAT) CHAT.openTpMenu();
      return true;
    }
    if (cmd === 'me') {
      if (window.CHAT) CHAT.sendMe(args);
      return true;
    }
    if (cmd === 'do') {
      if (window.CHAT) CHAT.sendDo(args);
      return true;
    }
    if (cmd === 'try') {
      if (window.CHAT) CHAT.sendTry(args);
      return true;
    }
    return false;
  }
};

// Отрисовка персонажа
const CHAR = {
  drawPerson: function(ctx, x, groundY, scale) {
    const p = ENGINE.player;
    const f = p.facing || 1;
    const walk = p.walkFrame ? Math.sin(p.walkFrame) * 11 : 0;
    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(scale, scale);
    // Тень
    ctx.fillStyle = 'rgba(2,6,23,0.34)';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
    // Ноги
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, -54); ctx.lineTo(-6 - walk, -3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -54); ctx.lineTo(6 + walk, -3); ctx.stroke();
    // Торс
    ctx.fillStyle = '#1E293B';
    ctx.beginPath(); ctx.roundRect(-13, -92, 26, 40, 6); ctx.fill();
    // Руки
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-13, -87); ctx.lineTo(-14 + walk * 0.7, -50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(13, -87); ctx.lineTo(14 - walk * 0.7, -50); ctx.stroke();
    // Голова
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, -100, 11, 0, Math.PI * 2); ctx.fill();
    // Волосы
    ctx.fillStyle = '#1C1917';
    ctx.beginPath(); ctx.arc(0, -102, 11.5, Math.PI, 0); ctx.fill();
    ctx.restore();
  }
};
