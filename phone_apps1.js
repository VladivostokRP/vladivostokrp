(function() {
  Game.phoneApps.bank = (body, el, btn, tab) => {
    const card = el('div', 'background:linear-gradient(135deg,#059669,#047857);padding:11px;border-radius:10px;');
    card.append(el('div', 'font-size:10px;', 'ДВБанк • '+(Game.bankBlocked?'БЛОК':'Активна')), el('div', 'font-size:19px;font-weight:bold;margin:3px 0;', Game.money.toLocaleString()+' ₽'), el('div', 'font-size:10px;', 'Долг: '+Game.credit+' ₽'));
    const tabs = el('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:3px;');
    [['all','Карта'],['cred','Кредит'],['stocks','Акции'],['hist','История']].forEach(([k,l]) => {
      const b = btn(l, tab===k?'#059669':'#1e293b', ()=>Game.setPhoneScreen('bank',k)); b.style.padding='5px 2px'; b.style.fontSize='10px'; tabs.appendChild(b);
    });
    body.append(card, tabs);
    if (tab === 'cred') {
      body.append(btn('🏦 Кредит (+15%)', '#1e293b', () => { const s = parseInt(prompt('До 100000:','20000')); if (s>0 && s<=100000) { Game.money+=s; Game.credit+=Math.round(s*1.15); Game.logBank('Кредит', s); Game.openPhone(); } }),
        btn('✅ Погасить', '#1e293b', () => { const s = parseInt(prompt('Сумма ₽:', Game.credit)); if (Game.credit>0 && s>0 && Game.money>=s) { const p=Math.min(s,Game.credit); Game.money-=p; Game.credit-=p; Game.logBank('Погашение', -p); Game.openPhone(); } }));
    } else if (tab === 'stocks') {
      Game.stocks.forEach(st => {
        const r = el('div', 'background:#1e293b;padding:7px;border-radius:8px;font-size:11px;'), br = el('div', 'display:flex;gap:4px;margin-top:4px;');
        r.append(el('div', 'font-weight:bold;', st.name+' • '+st.price+' ₽'), el('div', 'color:#94a3b8;font-size:10px;', 'В портфеле: '+st.owned+' шт.'));
        const b1 = btn('Купить', '#16a34a', () => { if (!Game.bankBlocked && Game.money>=st.price) { Game.money-=st.price; st.owned++; Game.logBank('Акции '+st.name, -st.price); Game.openPhone(); } });
        const b2 = btn('Продать', '#dc2626', () => { if (!Game.bankBlocked && st.owned>0) { Game.money+=st.price; st.owned--; Game.logBank('Продажа '+st.name, st.price); Game.openPhone(); } });
        b1.style.flex='1'; b2.style.flex='1'; br.append(b1, b2); r.appendChild(br); body.appendChild(r);
      });
    } else if (tab === 'hist') {
      if (!Game.bankHistory.length) body.appendChild(el('div', 'text-align:center;color:#64748b;padding:16px;', 'Операций нет'));
      Game.bankHistory.forEach(h => {
        const r = el('div', 'background:#1e293b;padding:6px 8px;border-radius:7px;font-size:10px;display:flex;justify-content:space-between;');
        r.append(el('div', '', h.title+' ('+h.time+')'), el('div', 'font-weight:bold;color:'+(h.amount>=0?'#4ade80':'#f87171'), (h.amount>=0?'+':'')+h.amount+' ₽'));
        body.appendChild(r);
      });
    } else {
      body.append(btn('💸 Перевести', '#1e293b', () => { const s = parseInt(prompt('Сумма ₽:','1000')); if (!Game.bankBlocked && s>0 && Game.money>=s) { Game.money-=s; Game.logBank('Перевод', -s); Game.openPhone(); } }),
        btn(Game.bankBlocked?'🔓 Разблокировать':'🔒 Заблокировать', '#7f1d1d', () => { Game.bankBlocked=!Game.bankBlocked; Game.openPhone(); }));
    }
  };

  Game.phoneApps.sms = (body, el, btn, tab) => {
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
  };
})();
