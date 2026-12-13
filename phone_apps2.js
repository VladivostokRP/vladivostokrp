(function() {
  Game.phoneApps.contacts = (body, el, btn) => {
    body.appendChild(btn('+ Новый контакт', '#059669', ()=>{ const n=prompt('Имя:'), p=prompt('Номер:'); if(n&&p){Game.contacts.push({name:n,num:p,fav:false});Game.openPhone();} }));
    Game.contacts.forEach(c => {
      const card = el('div', 'background:#1e293b;padding:7px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:11px;');
      card.append(el('div', '', c.name+' ('+c.num+')'), btn('📞', '#16a34a', ()=>Game.startCall(c.num)));
      body.appendChild(card);
    });
  };

  Game.phoneApps.calls = (body, el, btn, tab) => {
    const st = Game.getPhoneState(), r = el('div', 'display:flex;gap:4px;');
    r.append(btn('Набор', tab==='all'?'#16a34a':'#1e293b', ()=>Game.setPhoneScreen('calls','all')), btn('История', tab==='history'?'#16a34a':'#1e293b', ()=>Game.setPhoneScreen('calls','history')));
    body.appendChild(r);
    if (tab === 'history') Game.calls.forEach(c => body.appendChild(btn(c.title+' ('+c.num+') • '+c.time, '#1e293b', ()=>Game.startCall(c.num))));
    else {
      body.appendChild(el('div', 'background:#0f172a;padding:8px;border-radius:8px;text-align:center;font-size:18px;font-weight:bold;', st.dial || '...'));
      const pad = el('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;');
      ['1','2','3','4','5','6','7','8','9','*','0','#'].forEach(k => pad.appendChild(btn(k, '#1e293b', ()=>Game.dialKey(k))));
      const cr = el('div', 'display:flex;gap:5px;'), cb = btn('📞 Вызов', '#16a34a', ()=>Game.startCall()); cb.style.flex='1';
      cr.append(cb, btn('⌫', '#334155', ()=>Game.clearDial())); body.append(pad, cr);
    }
  };

  Game.phoneApps.calling = (body, el, btn) => {
    const c = Game.getPhoneState().call; if (!c) return;
    const inf = el('div', 'text-align:center;padding:35px 10px;');
    inf.append(el('div', 'font-size:18px;font-weight:bold;', c.title), el('div', 'color:#94a3b8;margin-top:4px;', c.num), el('div', 'color:#38bdf8;margin-top:14px;', c.status));
    body.append(inf, btn('📵 Сбросить', '#dc2626', ()=>Game.endCall()));
  };

  Game.phoneApps.alarm = (body, el, btn) => {
    const sel = el('select', 'background:#1e293b;color:#fff;padding:8px;border-radius:8px;border:1px solid #38bdf8;'); sel.id = 'alarm-hour';
    for (let h=0; h<24; h++) { const o = el('option', '', String(h).padStart(2,'0')+':00'); o.value=h; if(h===8) o.selected=true; sel.appendChild(o); }
    body.append(sel, btn('✅ ОК (Спать)', '#16a34a', ()=>Game.startSleep()), btn('Отмена', '#334155', ()=>Game.setPhoneScreen('home')));
  };

  Game.phoneApps.admin = (body, el, btn) => {
    const g = el('div', 'display:grid;grid-template-columns:1fr 1fr;gap:6px;');
    [['+ Деньги','addMoney'],['- Деньги','subMoney'],['🕒 Время','setTime'],['⛅ Погода','weather'],['+ Медкарта','giveMed'],['- Медкарта','delMed'],['+ В/У','giveVU'],['- В/У','delVU'],['❤️ 100% ХП/Еда','heal']].forEach(([l,a])=>g.appendChild(btn(l,'#1e293b',()=>Game.adminAct(a))));
    body.appendChild(g);
  };
})();
