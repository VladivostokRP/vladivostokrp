// chat_system.js — КРМП-чат с каналами + команда /tp
window.CHAT = {
  isOpen: false,
  activeChannel: 'rp',
  messages: [],
  maxMessages: 100,

  channels: [
    { id: 'rp', label: 'РП-чат', color: '#F8FAFC', icon: '💬' },
    { id: 'nonrp', label: 'НОН-РП', color: '#94A3B8', icon: '📢' },
    { id: 'radio', label: 'Рация [R]', color: '#4ADE80', icon: '📻' },
    { id: 'dept', label: 'Департамент [D]', color: '#38BDF8', icon: '🏛️' },
    { id: 'gov', label: 'ГосВолна [ГОВ]', color: '#22C55E', icon: '📡' },
    { id: 'family', label: 'Рация семьи', color: '#F472B6', icon: '👨‍👩‍👧' },
    { id: 'me', label: '/me Действие', color: '#F472B6', icon: '🎭' },
    { id: 'do', label: '/do Действие', color: '#60A5FA', icon: '🎬' },
    { id: 'try', label: '/try Попытка', color: '#E879F9', icon: '🎲' },
    { id: 'event', label: 'Событие', color: '#FACC15', icon: '⚡' }
  ],

  open: function() {
    this.isOpen = true;
    this.renderInput();
  },

  openWithPrefix: function(prefix) {
    this.isOpen = true;
    this.renderInput(prefix);
  },

  close: function() {
    this.isOpen = false;
    var box = document.getElementById('chat-input-box');
    if (box) box.remove();
  },

  addMessage: function(channel, html) {
    this.messages.push({ channel: channel, html: html, time: Date.now() });
    if (this.messages.length > this.maxMessages) this.messages.shift();
  },

  addSystem: function(text) {
    this.addMessage('system', '<span style="color:#FACC15;font-weight:700">[СИСТЕМА] ' + text + '</span>');
  },

  send: function(rawText) {
    var text = String(rawText || '').trim();
    if (!text) return;

    if (text.startsWith('/')) {
      var spaceIdx = text.indexOf(' ');
      var cmd = text.substring(1, spaceIdx === -1 ? text.length : spaceIdx).toLowerCase();
      var args = spaceIdx === -1 ? '' : text.substring(spaceIdx + 1);
      if (ENGINE.handleCommand(cmd, args)) return;
    }

    var ch = this.activeChannel;
    var name = ENGINE.player.firstName + ' ' + ENGINE.player.lastName;

    if (ch === 'rp') {
      this.addMessage('rp', '<span style="color:#FFFFFF">' + name + ': ' + text + '</span>');
    } else if (ch === 'nonrp') {
      this.addMessage('nonrp', '<span style="color:#94A3B8">(( ' + name + ': ' + text + ' ))</span>');
    } else if (ch === 'radio') {
      this.addMessage('radio', '<span style="color:#4ADE80;font-weight:700">[R] ' + name + ': ' + text + '</span>');
    } else if (ch === 'dept') {
      this.addMessage('dept', '<span style="color:#38BDF8;font-weight:800">[D] ' + name + ': ' + text + '</span>');
    } else if (ch === 'gov') {
      this.addMessage('gov', '<span style="color:#22C55E;font-weight:900">[ГОВ] ' + name + ': ' + text + '</span>');
    } else if (ch === 'family') {
      this.addMessage('family', '<span style="color:#F472B6;font-weight:700">[СЕМЬЯ] ' + name + ': ' + text + '</span>');
    } else if (ch === 'event') {
      this.addMessage('event', '<span style="color:#FACC15;font-weight:800">[СОБЫТИЕ] ' + text + '</span>');
    }
  },

  sendMe: function(text) {
    var name = ENGINE.player.firstName + ' ' + ENGINE.player.lastName;
    this.addMessage('me', '<span style="color:#F472B6">* ' + name + ' ' + text + '</span>');
  },

  sendDo: function(text) {
    var name = ENGINE.player.firstName + ' ' + ENGINE.player.lastName;
    this.addMessage('do', '<span style="color:#60A5FA">* ' + text + ' (( ' + name + ' ))</span>');
  },

  sendTry: function(text) {
    var name = ENGINE.player.firstName + ' ' + ENGINE.player.lastName;
    var ok = Math.random() < 0.5;
    var res = ok ? '<span style="color:#4ADE80">| Удачно</span>' : '<span style="color:#EF4444">| Неудачно</span>';
    this.addMessage('try', '<span style="color:#E879F9">* ' + name + ' ' + text + '</span> ' + res);
  },

  render: function() {
    var box = document.getElementById('chat-log');
    if (!box) {
      box = document.createElement('div');
      box.id = 'chat-log';
      box.style.cssText = 'position:fixed;top:12px;left:12px;width:420px;max-height:220px;overflow-y:auto;background:rgba(2,6,23,0.55);border-radius:8px;padding:7px 9px;font-size:11.5px;line-height:1.4;text-shadow:0 1px 2px #000;z-index:50;pointer-events:none;display:flex;flex-direction:column;gap:2px';
      document.body.appendChild(box);
    }
    var visible = this.messages.slice(-20);
    box.innerHTML = visible.map(function(m) { return '<div>' + m.html + '</div>'; }).join('');
    box.scrollTop = box.scrollHeight;
  },

  renderInput: function(prefix) {
    this.close();
    var box = document.createElement('div');
    box.id = 'chat-input-box';
    box.style.cssText = 'position:fixed;bottom:80px;left:12px;width:520px;background:rgba(15,23,42,0.95);border:1px solid #38BDF8;border-radius:10px;padding:10px;z-index:100;pointer-events:auto';

    var tabsHtml = this.channels.map(function(ch) {
      var act = CHAT.activeChannel === ch.id;
      return '<button data-ch="' + ch.id + '" style="background:' + (act ? '#0284C7' : '#1E293B') + ';color:' + ch.color + ';border:1px solid ' + (act ? '#38BDF8' : '#334155') + ';border-radius:5px;padding:3px 7px;font-size:10px;font-weight:700;cursor:pointer;margin-right:3px">' + ch.icon + ' ' + ch.label + '</button>';
    }).join('');

    box.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:3px;margin-bottom:8px">' + tabsHtml + '</div>' +
      '<div style="display:flex;gap:6px">' +
      '<input id="chat-field" type="text" maxlength="200" placeholder="Введите сообщение... (Enter — отправить, Esc — закрыть)" value="' + (prefix || '') + '" style="flex:1;padding:7px 10px;border-radius:6px;border:1px solid #334155;background:#0F172A;color:#FFF;font-size:12px">' +
      '<button id="chat-send" style="background:#16A34A;color:#FFF;border:none;padding:7px 14px;border-radius:6px;font-weight:700;cursor:pointer">Отправить</button>' +
      '</div>' +
      '<div style="margin-top:6px;font-size:10px;color:#64748B">Команды: /tp — телепорт, /me — действие, /do — описание, /try — попытка</div>';

    document.body.appendChild(box);

    var field = document.getElementById('chat-field');
    field.focus();
    if (prefix) field.setSelectionRange(prefix.length, prefix.length);

    box.querySelectorAll('button[data-ch]').forEach(function(btn) {
      btn.onclick = function() {
        CHAT.activeChannel = btn.dataset.ch;
        CHAT.renderInput(field.value);
        document.getElementById('chat-field').focus();
      };
    });

    var send = function() {
      CHAT.send(field.value);
      field.value = '';
      CHAT.close();
    };
    document.getElementById('chat-send').onclick = send;
    field.addEventListener('keydown', function(e) {
      e.stopPropagation();
      if (e.code === 'Enter') { e.preventDefault(); send(); }
      else if (e.code === 'Escape') { e.preventDefault(); CHAT.close(); }
    });
  },

  openTpMenu: function() {
    this.close();
    var locs = WORLD.getAllLocations();
    var currentId = WORLD.current;

    var box = document.getElementById('tp-menu');
    if (box) box.remove();

    box = document.createElement('div');
    box.id = 'tp-menu';
    box.style.cssText = 'position:fixed;inset:0;background:rgba(2,6,23,0.85);z-index:200;display:flex;align-items:center;justify-content:center;pointer-events:auto';

    var cards = locs.map(function(l) {
      var isCurrent = l.id === currentId;
      return '<div data-loc="' + l.id + '" style="background:' + (isCurrent ? '#065F46' : '#1E293B') + ';border:1px solid ' + (isCurrent ? '#4ADE80' : '#334155') + ';border-radius:10px;padding:14px 18px;cursor:pointer;transition:all 0.15s" onmouseover="this.style.background=\'#0284C7\';this.style.borderColor=\'#38BDF8\'" onmouseout="this.style.background=\'' + (isCurrent ? '#065F46' : '#1E293B') + '\';this.style.borderColor=\'' + (isCurrent ? '#4ADE80' : '#334155') + '\'"><div style="font-weight:800;font-size:13px;color:#F8FAFC">' + l.name + '</div><div style="font-size:10px;color:#64748B;margin-top:3px">' + l.id + (isCurrent ? ' • ВЫ ЗДЕСЬ' : '') + '</div></div>';
    }).join('');

    box.innerHTML = '<div style="background:rgba(15,23,42,0.97);border:2px solid #38BDF8;border-radius:16px;padding:20px;width:680px;max-height:80vh;overflow-y:auto">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid #334155;padding-bottom:10px">' +
      '<div><div style="font-size:18px;font-weight:900;color:#38BDF8">🗺️ ТЕЛЕПОРТ</div><div style="font-size:11px;color:#94A3B8;margin-top:2px">Выберите локацию для перемещения</div></div>' +
      '<button id="tp-close" style="background:#DC2626;color:#FFF;border:none;padding:6px 12px;border-radius:6px;font-weight:700;cursor:pointer">Закрыть (Esc)</button>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">' + cards + '</div>' +
      '<div style="margin-top:12px;font-size:10px;color:#64748B;text-align:center">Новые локации появляются автоматически при регистрации через WORLD.register()</div>' +
      '</div>';

    document.body.appendChild(box);

    box.querySelectorAll('[data-loc]').forEach(function(card) {
      card.onclick = function() {
        WORLD.goTo(card.dataset.loc);
        box.remove();
      };
    });
    document.getElementById('tp-close').onclick = function() { box.remove(); };
  }
};

window.addEventListener('keydown', function(e) {
  if (e.code === 'Escape') {
    var tp = document.getElementById('tp-menu');
    if (tp) tp.remove();
  }
});
