(function() {
  const goods = [
    { id: 'water', name: 'Вода «Славда»', icon: '💧', price: 65, sat: 15 },
    { id: 'doshik', name: 'Лапша «Доширак»', icon: '🍜', price: 95, sat: 35 },
    { id: 'shaurma', name: 'Шаурма вост.', icon: '🌯', price: 260, sat: 65 },
    { id: 'snickers', name: 'Батончик', icon: '🍫', price: 85, sat: 25 },
    { id: 'energy', name: 'Энергетик', icon: '⚡', price: 140, sat: 20 },
    { id: 'beer', name: 'Пиво (Алкоголь)', icon: '🍺', price: 160, sat: 10, alc: true }
  ];
  let cart = {};

  Game.modCart = function(id, delta) {
    cart[id] = Math.max(0, (cart[id] || 0) + delta);
    if (!cart[id]) delete cart[id];
    Game.openShopCashier();
  };

  Game.payShopCart = function() {
    let total = 0, bought = [];
    for (const id of Object.keys(cart)) {
      const g = goods.find(x => x.id === id);
      total += g.price * cart[id];
      for (let i = 0; i < cart[id]; i++) bought.push(g);
    }
    if (!total) return Game.notify('Корзина пуста!');
    const snapshot = bought.slice();
    cart = {};
    Game.closeModal();
    Game.requestPayment('Покупка в Магазине 24/7', total, () => {
      snapshot.forEach(g => {
        Game.items.push({ id: g.id, name: g.name, icon: g.icon, type: 'food', satiety: g.sat, alc: !!g.alc });
      });
      Game.notify('🛍️ Продукты добавлены в инвентарь!');
    });
  };

  Game.openShopCashier = function() {
    const layer = document.getElementById('modal-layer'); layer.innerHTML = '';
    const el = (t, c, txt) => { const d = document.createElement(t); if (c) d.style.cssText = c; if (txt !== undefined) d.textContent = txt; return d; };
    const box = el('div', 'background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:610px;max-width:95vw;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.85);color:#fff;');
    const head = el('div', 'display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #283244;padding-bottom:8px;margin-bottom:12px;');
    const closeB = el('button', 'background:#ef4444;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;', '✕'); closeB.onclick = () => Game.closeModal();
    head.append(el('b', '', '🛒 Касса Супермаркета 24/7'), closeB);

    const wrap = el('div', 'display:flex;gap:14px;flex-wrap:wrap;');
    const check = el('div', 'width:210px;background:#f8fafc;color:#0f172a;border-radius:8px;padding:10px;display:flex;flex-direction:column;justify-content:space-between;');
    const cTop = el('div');
    cTop.append(el('div', 'text-align:center;font-weight:bold;font-size:11px;border-bottom:1.5px solid #0f172a;padding-bottom:4px;margin-bottom:6px;', 'КАССОВЫЙ ЧЕК'));

    let total = 0;
    for (const id of Object.keys(cart)) {
      const g = goods.find(x => x.id === id);
      const sum = g.price * cart[id]; total += sum;
      const r = el('div', 'display:flex;justify-content:space-between;font-size:11px;padding:3px 0;border-bottom:1px dashed #cbd5e1;');
      r.append(el('span', '', g.name + ' x' + cart[id]), el('b', '', sum + ' ₽'));
      cTop.appendChild(r);
    }
    if (!total) cTop.appendChild(el('div', 'color:#64748b;font-size:11px;text-align:center;padding:24px 0;', 'Выберите товары справа'));

    const cBot = el('div', 'margin-top:10px;');
    const totR = el('div', 'display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px;');
    totR.append(el('span', '', 'ИТОГО:'), el('b', '', total + ' ₽'));
    const bRow = el('div', 'display:flex;gap:6px;');
    const payB = el('button', 'flex:1;background:#16a34a;color:#fff;border:none;padding:7px;border-radius:6px;cursor:pointer;font-weight:bold;font-size:11px;', 'Оплатить'); payB.onclick = () => Game.payShopCart();
    const canB = el('button', 'flex:1;background:#dc2626;color:#fff;border:none;padding:7px;border-radius:6px;cursor:pointer;font-weight:bold;font-size:11px;', 'Отказаться'); canB.onclick = () => Game.closeModal();
    bRow.append(payB, canB); cBot.append(totR, bRow); check.append(cTop, cBot);

    const list = el('div', 'flex:1;min-width:240px;display:flex;flex-direction:column;gap:6px;max-height:260px;overflow-y:auto;');
    goods.forEach(g => {
      const q = cart[g.id] || 0;
      const row = el('div', 'background:#0f172a;border:1px solid #334155;border-radius:8px;padding:7px;display:flex;justify-content:space-between;align-items:center;');
      const inf = el('div');
      inf.append(el('div', 'font-size:12px;font-weight:600;', g.icon + ' ' + g.name), el('div', 'font-size:10px;color:#94a3b8;', g.price + ' ₽ • +' + g.sat + '% сытости'));
      const ctr = el('div', 'display:flex;align-items:center;gap:6px;');
      const mB = el('button', 'width:24px;height:24px;border-radius:6px;border:none;background:#334155;color:#fff;cursor:pointer;font-weight:bold;', '-'); mB.onclick = () => Game.modCart(g.id, -1);
      const pB = el('button', 'width:24px;height:24px;border-radius:6px;border:none;background:#0284c7;color:#fff;cursor:pointer;font-weight:bold;', '+'); pB.onclick = () => Game.modCart(g.id, 1);
      ctr.append(mB, el('span', 'min-width:14px;text-align:center;font-size:12px;', String(q)), pB);
      row.append(inf, ctr); list.appendChild(row);
    });

    wrap.append(check, list); box.append(head, wrap); layer.appendChild(box);
  };
})();
