(function() {
  const goods = [
    { id: 'water', name: 'Вода «Славда»', icon: '💧', price: 65, sat: 15 },
    { id: 'doshik', name: 'Лапша «Доширак»', icon: '🍜', price: 95, sat: 35 },
    { id: 'shaurma', name: 'Шаурма вост.', icon: '🌯', price: 260, sat: 65 },
    { id: 'snickers', name: 'Батончик', icon: '🍫', price: 85, sat: 25 },
    { id: 'energy', name: 'Энергетик', icon: '⚡', price: 140, sat: 20 },
    { id: 'beer', name: 'Пиво (Алкоголь)', icon: '🍺', price: 160, sat: 10, alc: true }
  ];
    let nearCashier = false;
  Game.onTickHooks.push(function() {
    const wantCashier = Game.location === 'shop_247' && Game.x > canvas.width - 250;
    if (wantCashier && !nearCashier) {
      nearCashier = true;
      Game.addButton({ id: 'open_cashier', icon: '🛒', label: 'Касса', onClick: () => Game.openShopCashier() });
    } else if (!wantCashier && nearCashier) {
      nearCashier = false;
      Game.removeButton('open_cashier');
    }
  });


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
    let total = 0, checkHtml = '';
    for (const id of Object.keys(cart)) {
      const g = goods.find(x => x.id === id);
      const sum = g.price * cart[id];
      total += sum;
      checkHtml += '<div style="display:flex;justify-content:space-between;font-size:11px;padding:3px 0;border-bottom:1px dashed #cbd5e1;"><span>' + g.name + ' x' + cart[id] + '</span><b>' + sum + ' ₽</b></div>';
    }
    if (!checkHtml) checkHtml = '<div style="color:#64748b;font-size:11px;text-align:center;padding:24px 0;">Выберите товары справа</div>';

    const listHtml = goods.map(g => {
      const q = cart[g.id] || 0;
      return '<div style="background:#0f172a;border:1px solid #334155;border-radius:8px;padding:7px;display:flex;justify-content:space-between;align-items:center;">' +
        '<div><div style="font-size:12px;font-weight:600;">' + g.icon + ' ' + g.name + '</div><div style="font-size:10px;color:#94a3b8;">' + g.price + ' ₽ • +' + g.sat + '% сытости</div></div>' +
        '<div style="display:flex;align-items:center;gap:6px;">' +
          '<button onclick="Game.modCart(\'' + g.id + '\',-1)" style="width:24px;height:24px;border-radius:6px;border:none;background:#334155;color:#fff;cursor:pointer;font-weight:bold;">-</button>' +
          '<span style="min-width:14px;text-align:center;font-size:12px;">' + q + '</span>' +
          '<button onclick="Game.modCart(\'' + g.id + '\',1)" style="width:24px;height:24px;border-radius:6px;border:none;background:#0284c7;color:#fff;cursor:pointer;font-weight:bold;">+</button>' +
        '</div></div>';
    }).join('');

    Game.openModal(
      '<div style="background:#181e29;border:1.5px solid #38bdf8;border-radius:14px;width:610px;max-width:95vw;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.85);color:#fff;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #283244;padding-bottom:8px;margin-bottom:12px;"><b>🛒 Касса Супермаркета 24/7</b><button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;">✕</button></div>' +
        '<div style="display:flex;gap:14px;flex-wrap:wrap;">' +
          '<div style="width:210px;background:#f8fafc;color:#0f172a;border-radius:8px;padding:10px;display:flex;flex-direction:column;justify-content:space-between;">' +
            '<div><div style="text-align:center;font-weight:bold;font-size:11px;border-bottom:1.5px solid #0f172a;padding-bottom:4px;margin-bottom:6px;">КАССОВЫЙ ЧЕК</div>' + checkHtml + '</div>' +
            '<div style="margin-top:10px;"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px;"><span>ИТОГО:</span><b>' + total + ' ₽</b></div>' +
              '<div style="display:flex;gap:6px;"><button onclick="Game.payShopCart()" style="flex:1;background:#16a34a;color:#fff;border:none;padding:7px;border-radius:6px;cursor:pointer;font-weight:bold;font-size:11px;">Оплатить</button><button onclick="Game.closeModal()" style="flex:1;background:#dc2626;color:#fff;border:none;padding:7px;border-radius:6px;cursor:pointer;font-weight:bold;font-size:11px;">Отказаться</button></div>' +
            '</div>' +
          '</div>' +
          '<div style="flex:1;min-width:240px;display:flex;flex-direction:column;gap:6px;max-height:260px;overflow-y:auto;">' + listHtml + '</div>' +
        '</div>' +
      '</div>'
    );
  };
})();
