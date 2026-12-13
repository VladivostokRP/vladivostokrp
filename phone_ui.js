(function() {
  let scr = 'home', tab = 'all', dial = '', call = null, tmr = null;
  Game.setPhoneScreen = (s, t = 'all') => { scr = s; tab = t; Game.openPhone(); };
  Game.dialKey = k => { if (dial.length < 12) dial += k; Game.openPhone(); };
  Game.clearDial = () => { dial = dial.slice(0, -1); Game.openPhone(); };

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

    if (scr === 'home') {
      const g = el('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:14px 4px;');
      [['calls','📞','Звонки','#16a34a'],['sms','💬','СМС','#2563eb'],['contacts','👤','Контакты','#d97706'],['bank','💳','ДВБанк','#059669'],['alarm','⏰','Будильник','#7c3aed'],['admin','⚙️','АДМИН','#dc2626']].forEach(([id,ic,nm,bg]) => {
        const it = el('div', 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;');
        it.append(el('div', 'width:48px;height:48px;border-radius:13px;background:'+bg+';display:flex;align-items:center;justify-content:center;font-size:22px;', ic), el('div', 'font-size:10px;font-weight:600;', nm));
        it.onclick = () => Game.setPhoneScreen(id); g.appendChild(it);
      });
      body.appendChild(g);
    } else if (scr === 'bank') {
      const card = el('div', 'background:linear-gradient(135deg,#059669,#047857);padding:11px;border-radius:10px;');
      card.append(el('div', 'font-size:10px;', 'ДВБанк • '+(Game.bankBlocked?'БЛОК':'Активна')), el('div', 'font-size:19px;font-weight:bold;margin:3px 0;', Game.money.toLocaleString()+' ₽'), el('div', 'font-size:10px;', 'Долг: '+Game.credit+' ₽'));
      const tabs = el('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:3px;');
      [['all','Карта'],['cred','Кредит'],['stocks','Акции'],['hist','История']].forEach(([k,l]) => {
        const b = btn(l, tab===k?'#059669':'#1e293b', ()=>Game.setPhoneScreen('bank',k)); b.style.padding='5px 2px'; b.style.fontSize='10px'; tabs.appendChild(b);
      });
      body.append(card, tabs);

      if (tab === 'cred') {
        body.append(
          btn('🏦 Взять кредит (+15%)', '#1e293b', () => { const s = parseInt(prompt('Сумма до 100000:','20000')); if (s>0 && s<=100000) { Game.money+=s; Game.credit+=Math.round(s*1.15); Game.logBank('Выдача кредита', s); Game.openPhone(); } }),
          btn('✅ Погасить кредит', '#1e293b', () => { const s = parseInt(prompt('Сумма ₽:', Game.credit)); if (Game.credit>0 && s>0 && Game.money>=s) { const p=Math.min(s,Game.credit); Game.money-=p; Game.credit-=p; Game.logBank('Погашение кредита', -p); Game.openPhone(); } })
        );
      } else if (tab === 'stocks') {
        Game.stocks.forEach(st => {
          const row = el('div', 'background:#1e293b;padding:7px;border-radius:8px;font-size:11px;');
          row.append(el('div', 'font-weight:bold;', st.name + ' • ' + st.price + ' ₽'), el('div', 'color:#94a3b8;font-size:10px;margin:2px 0;', 'В портфеле: ' + st.owned + ' шт.'));
          const br = el('div', 'display:flex;gap:4px;margin-top:4px;');
          const b1 = btn('Купить', '#16a34a', () => { if (!Game.bankBlocked && Game.money>=st.price) { Game.money-=st.price; st.owned++; Game.logBank('Покупка акций '+st.name, -st.price); Game.openPhone(); } });
          const b2 = btn('Продать', '#dc2626', () => { if (!Game.bankBlocked && st.owned>0) { Game.money+=st.price; st.owned--; Game.logBank('Продажа акций '+st.name, st.price); Game.openPhone(); } });
          b1.style.flex='1'; b2.style.flex='1'; br.append(b1, b2); row.appendChild(br); body.appendChild(row);
        });
      } else if (tab === 'hist') {
        if (!Game.bankHistory.length) body.appendChild(el('div', 'text-align:center;color:#64748b;padding:16px;', 'Операций пока нет'));
        Game.bankHistory.forEach(h => {
          const r = el('div', 'background:#1e293b;padding:6px 8px;border-radius:7px;font-size:10px;display:flex;justify-content:space-between;');
          r.append(el('div', '', h.title + ' (' + h.time + ')'), el('div', 'font-weight:bold;color:'+(h.amount>=0?'#4ade80':'#f87171'), (h.amount>=0?'+':'')+h.amount+' ₽'));
          body.appendChild(r);
        });
      } else {
        body.append(
          btn('💸 Перевести по номеру', '#1e293b', () => { const s = parseInt(prompt('Сумма ₽:','1000')); if (!Game.bankBlocked && s>0 && Game.money>=s) { Game.money-=s; Game.logBank('Перевод по номеру', -s); Game.openPhone(); } }),
          btn(Game.bankBlocked?'🔓 Разблокировать карту':'🔒 Заблокировать карту', '#7f1d1d', () => { Game.bankBlocked=!Game.bankBlocked; Game.openPhone(); })
        );
      }
    } else if (scr === 'sms') {
      const r1 = el('div', 'display:flex;gap:4px;'), r2 = el('div', 'display:flex;gap:4px;');
      r1.append(btn('Все', tab==='all'?'#2563eb':'#1e293b', ()=>Game.setPhoneScreen('sms','all')), btn('Избранные', tab==='fav'?'#2563eb':'#1e293b', ()=>Game.setPhoneScreen('sms','fav')));
      r2.append(btn('+ Написать', '#059669', ()=>{ const to=prompt('Кому:'), tx=prompt('Текст:'); if(to&&tx){Game.sms.unshift({id:'m'+Date.now(),from:'Я → '+to,text:tx,fav:false});Game.openPhone();} }), btn('Очистить', '#7f1d1d', ()=>{Game.sms=[];Game.openPhone();}));
      body.append(r1, r2);
      (tab==='fav'?Game.sms.filter(m=>m.fav):Game.sms).forEach(m => {
        const c = el('div', 'background:#1e293b;padding:8px;border-radius:8px;font-size:11px;');
        c.append(el('div', 'color:#38bdf8;font-weight:bold;', m.from), el('div', 'margin-top:3px;', m.text));
        if (m.amount && !m.confirmed) c.appendChild(btn('Оплатить '+m.amount+' ₽', '#16a34a', ()=>Game.confirmSmsPay(m.id)));
        body.appendChild(c);
      });
    } else if (scr === 'contacts') {
      body.append(btn('+ Новый контакт', '#059669', ()=>{ const n=prompt('Имя:'), p=prompt('Номер:'); if(n&&p){Game.contacts.push({name:n,num:p,fav:false});Game.openPhone();} }));
      Game.contacts.forEach(c => {
        const card = el('div', 'background:#1e293b;padding:7px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:11px;');
        card.append(el('div', '', c.name + ' (' + c.num + ')'), btn('📞', '#16a34a', ()=>Game.startCall(c.num)));
        body.appendChild(card);
      });
    } else if (scr === 'calls') {
      const r = el('div', 'display:flex;gap:4px;');
      r.append(btn('Набор', tab==='all'?'#16a34a':'#1e293b', ()=>Game.setPhoneScreen('calls','all')), btn('История', tab==='history'?'#16a34a':'#1e293b', ()=>Game.setPhoneScreen('calls','history')));
      body.appendChild(r);
      if (tab === 'history') Game.calls.forEach(c => body.appendChild(btn(c.title+' ('+c.num+') • '+c.time, '#1e293b', ()=>Game.startCall(c.num))));
      else {
        body.appendChild(el('div', 'background:#0f172a;padding:8px;border-radius:8px;text-align:center;font-size:18px;font-weight:bold;', dial || '...'));
        const pad = el('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;');
        ['1','2','3','4','5','6','7','8','9','*','0','#'].forEach(k => pad.appendChild(btn(k, '#1e293b', ()=>Game.dialKey(k))));
        const cr = el('div', 'display:flex;gap:5px;'), cb = btn('📞 Вызов', '#16a34a', ()=>Game.startCall()); cb.style.flex='1';
        cr.append(cb, btn('⌫', '#334155', ()=>Game.clearDial())); body.append(pad, cr);
      }
    } else if (scr === 'calling' && call) {
      const inf = el('div', 'text-align:center;padding:35px 10px;');
      inf.append(el('div', 'font-size:18px;font-weight:bold;', call.title), el('div', 'color:#94a3b8;margin-top:4px;', call.num), el('div', 'color:#38bdf8;margin-top:14px;', call.status));
      body.append(inf, btn('📵 Сбросить', '#dc2626', ()=>Game.endCall()));
    } else if (scr === 'alarm') {
      const sel = el('select', 'background:#1e293b;color:#fff;padding:8px;border-radius:8px;border:1px solid #38bdf8;'); sel.id = 'alarm-hour';
      for (let h=0; h<24; h++) { const o = el('option', '', String(h).padStart(2,'0')+':00'); o.value=h; if(h===8) o.selected=true; sel.appendChild(o); }
      body.append(sel, btn('✅ ОК (Спать)', '#16a34a', ()=>Game.startSleep()), btn('Отмена', '#334155', ()=>Game.setPhoneScreen('home')));
    } else if (scr === 'admin') {
      const g = el('div', 'display:grid;grid-template-columns:1fr 1fr;gap:6px;');
      [['+ Деньги','addMoney'],['- Деньги','subMoney'],['🕒 Время','setTime'],['⛅ Погода','weather'],['+ Медкарта','giveMed'],['- Медкарта','delMed'],['+ В/У','giveVU'],['- В/У','delVU'],['❤️ 100% ХП/Еда','heal']].forEach(([l,a])=>g.appendChild(btn(l,'#1e293b',()=>Game.adminAct(a))));
      body.appendChild(g);
    }

    const foot = el('div', 'background:#0f172a;padding:8px;display:flex;justify-content:space-around;border-top:1px solid #1e293b;');
    foot.append(btn('⌂ Домой', '#1e293b', ()=>Game.setPhoneScreen('home')), btn('✕ Закрыть', '#7f1d1d', ()=>Game.closeModal()));
    box.append(top, body, foot); layer.appendChild(box);
  };
  Game.addButton({ id: 'phone', icon: '📱', label: 'Телефон', onClick: () => Game.openPhone('home') });
})();
