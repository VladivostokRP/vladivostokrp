(function() {
  let scr = 'home', tab = 'all', dial = '', call = null, tmr = null;
  Game.phoneApps = Game.phoneApps || {};
  Game.setPhoneScreen = (s, t = 'all') => { scr = s; tab = t; Game.openPhone(); };
  Game.dialKey = k => { if (dial.length < 12) dial += k; Game.openPhone(); };
  Game.clearDial = () => { dial = dial.slice(0, -1); Game.openPhone(); };
  Game.getPhoneState = () => ({ scr, tab, dial, call });

  Game.startCall = num => {
    const n = num || dial; if (!n) return;
    const c = Game.contacts.find(x => x.num === n);
    const title = c ? c.name : 'Неизвестный Номер';
    Game.calls.unshift({ title, num: n, time: String(Game.hour).padStart(2,'0') + ':' + String(Game.minute).padStart(2,'0') });
    call = { title, num: n, status: 'Вызов...' }; scr = 'calling'; Game.openPhone();
    clearTimeout(tmr);
    tmr = setTimeout(() => {
      if (!call) return;
      call.status = (n==='101'||n==='01') ? 'УМВД на связи' : (n==='103'||n==='03') ? 'Врачи выехали!' : (n==='444') ? 'Такси Максим в пути' : 'Абонент не отвечает';
      Game.openPhone();
    }, 1500);
  };
  Game.endCall = () => { clearTimeout(tmr); call = null; scr = 'calls'; Game.openPhone(); };

  Game.openPhone = force => {
    if (force) scr = force;
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const el = (t, c, txt) => { const d = document.createElement(t); if (c) d.style.cssText = c; if (txt !== undefined) d.textContent = txt; return d; };
    const btn = (txt, bg, fn) => { const b = el('button', 'background:'+bg+';color:#fff;border:1px solid rgba(255,255,255,0.12);padding:7px;border-radius:8px;cursor:pointer;font-size:11px;font-weight:600;', txt); b.onclick = fn; return b; };
    const box = el('div', 'width:275px;height:465px;background:#0b1120;border:4px solid #334155;border-radius:28px;box-shadow:0 20px 50px rgba(0,0,0,0.85);display:flex;flex-direction:column;overflow:hidden;color:#fff;');
    const top = el('div', 'background:#0f172a;padding:8px 14px;font-size:11px;display:flex;justify-content:space-between;border-bottom:1px solid #1e293b;');
    top.append(el('span', '', String(Game.hour).padStart(2,'0')+':'+String(Game.minute).padStart(2,'0')), el('span', '', '📶 5G  🔋 98%'));
    const body = el('div', 'flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;font-size:12px;');

    if (Game.phoneApps[scr]) Game.phoneApps[scr](body, el, btn, tab);
    else {
      const g = el('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:14px 4px;');
      [['calls','📞','Звонки','#16a34a'],['sms','💬','СМС','#2563eb'],['contacts','👤','Контакты','#d97706'],['bank','💳','ДВБанк','#059669'],['alarm','⏰','Будильник','#7c3aed'],['admin','⚙️','АДМИН','#dc2626']].forEach(([id,ic,nm,bg]) => {
        const it = el('div', 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;');
        it.append(el('div', 'width:48px;height:48px;border-radius:13px;background:'+bg+';display:flex;align-items:center;justify-content:center;font-size:22px;', ic), el('div', 'font-size:10px;font-weight:600;', nm));
        it.onclick = () => Game.setPhoneScreen(id); g.appendChild(it);
      });
      body.appendChild(g);
    }

    const foot = el('div', 'background:#0f172a;padding:8px;display:flex;justify-content:space-around;border-top:1px solid #1e293b;');
    foot.append(btn('⌂ Домой', '#1e293b', ()=>Game.setPhoneScreen('home')), btn('✕ Закрыть', '#7f1d1d', ()=>Game.closeModal()));
    box.append(top, body, foot); layer.appendChild(box);
  };

  Game.addButton({ id: 'phone', icon: '📱', label: 'Телефон', onClick: () => Game.openPhone('home') });
})();
