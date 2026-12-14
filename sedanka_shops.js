(function() {
  const shopTitles = {
    remi: 'Гипермаркет «РЕМИ»',
    sportmaster: 'Магазин «СПОРТМАСТЕР»',
    m1000: 'Магазин «1000 МЕЛОЧЕЙ»'
  };

  Game.mallCarts = Game.mallCarts || { remi: [], sportmaster: [], m1000: [] };
  Game.mallBuyCounts = Game.mallBuyCounts || { remi: 0, sportmaster: 0, m1000: 0 };
  let activeCat = 'Все';

  Game.clearMallCart = function(shopId) {
    Game.mallCarts[shopId] = [];
  };

  function getDiscountPct(shopId) {
    const cnt = (Game.mallBuyCounts && Game.mallBuyCounts[shopId]) || 0;
    if (cnt >= 15) return 20;
    if (cnt >= 10) return 10;
    if (cnt >= 5) return 5;
    return 0;
  }

  Game.openMallCatalog = function(shopId, keepCat) {
    const items = (Game.mallCatalogs && Game.mallCatalogs[shopId]) || [];
    const cart = Game.mallCarts[shopId] || [];
    const cats = ['Все', ...Array.from(new Set(items.map(i => i.cat)))];
    if (!keepCat || !cats.includes(activeCat)) activeCat = 'Все';

    const filtered = activeCat === 'Все' ? items : items.filter(i => i.cat === activeCat);
    const total = cart.reduce((s, x) => s + x.price, 0);

    const tabsHtml = cats.map(c => {
      const act = c === activeCat;
      return `<button onclick="Game.setMallCat('${shopId}','${c}')" style="background:${act ? '#2563eb' : '#1e293b'};color:#fff;border:1px solid ${act ? '#60a5fa' : '#334155'};border-radius:14px;padding:4px 10px;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap;">${c}</button>`;
    }).join('');
    const gridHtml = filtered.map(it => {
      const realIdx = items.indexOf(it);
      const sub = it.type === 'food' && it.satiety ? ` • +${it.satiety}%` : (it.type === 'bag' ? ` • ${it.capacity} сл.` : '');
      return `<div onclick="Game.addToMallCart('${shopId}',${realIdx})" style="background:#0f172a;border:1px solid #334155;border-radius:8px;padding:8px;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:4px;">
        <div style="display:flex;align-items:center;gap:6px;">
          <span style="font-size:20px;">${it.icon}</span>
          <div style="font-size:11px;font-weight:700;color:#f1f5f9;line-height:1.15;">${it.name}</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px;">
          <span style="font-size:10px;color:#94a3b8;">${it.cat}${sub}</span>
          <span style="font-size:12px;font-weight:800;color:#4ade80;">${it.price} ₽</span>
        </div>
      </div>`;
    }).join('');

    const cartHtml = cart.length
      ? cart.map((c, idx) => `<div style="display:flex;justify-content:space-between;align-items:center;background:#0f172a;padding:5px 7px;border-radius:6px;font-size:10px;gap:4px;">
          <span style="flex:1;line-height:1.15;">${c.icon} ${c.name} (<b>${c.price} ₽</b>)</span>
          <button onclick="Game.remFromMallCart('${shopId}',${idx})" style="background:#ef4444;color:#fff;border:none;border-radius:4px;padding:2px 6px;cursor:pointer;font-weight:bold;">−</button>
        </div>`).join('')
      : '<div style="color:#64748b;font-size:11px;text-align:center;padding:24px 4px;">Корзина пуста.<br>Нажимайте на товары слева.</div>';

    Game.openModal(`
      <div style="background:#141923;border:2px solid #38bdf8;border-radius:12px;width:96%;height:92%;display:flex;flex-direction:column;overflow:hidden;color:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:center;background:#1e293b;padding:8px 14px;border-bottom:1px solid #334155;">
          <div style="font-weight:800;font-size:14px;">📋 Каталог: ${shopTitles[shopId]} (${items.length} шт.)</div>
          <button onclick="Game.closeModal()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:bold;">✕ Закрыть</button>
        </div>
        <div style="display:flex;flex:1;overflow:hidden;">
          <div style="width:75%;display:flex;flex-direction:column;border-right:1.5px solid #334155;padding:10px;overflow:hidden;">
            <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:6px;flex-shrink:0;">${tabsHtml}</div>
            <div style="flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-content:start;">${gridHtml}</div>
          </div>
          <div style="width:25%;display:flex;flex-direction:column;background:#111827;padding:10px;overflow:hidden;">
            <div style="font-weight:800;font-size:12px;color:#38bdf8;margin-bottom:6px;">🛒 КОРЗИНА (${cart.length})</div>
            <div style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:5px;">${cartHtml}</div>
            <div style="border-top:1px solid #334155;padding-top:8px;margin-top:6px;">
              <div style="font-size:12px;font-weight:800;margin-bottom:6px;">Сумма: <span style="color:#4ade80;">${total} ₽</span></div>
              <button onclick="Game.closeModal();Game.notify('🚶 Подойдите к кассе для оплаты!');" style="width:100%;background:#16a34a;color:#fff;border:none;padding:7px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">К кассе →</button>
            </div>
          </div>
        </div>
      </div>
    `);
  };
  Game.setMallCat = function(shopId, cat) { activeCat = cat; Game.openMallCatalog(shopId, true); };
  Game.addToMallCart = function(shopId, idx) {
    const it = Game.mallCatalogs[shopId][idx];
    if (it) { Game.mallCarts[shopId].push(Object.assign({}, it)); Game.openMallCatalog(shopId, true); }
  };
  Game.remFromMallCart = function(shopId, idx) {
    Game.mallCarts[shopId].splice(idx, 1); Game.openMallCatalog(shopId, true);
  };

  Game.openMallCheckout = function(shopId, useDiscount) {
    const cart = Game.mallCarts[shopId] || [];
    if (!cart.length) return Game.notify('🛒 Корзина пуста! Сначала выберите товары у полок.');
    const rawSum = cart.reduce((s, x) => s + x.price, 0);
    const pct = useDiscount ? getDiscountPct(shopId) : 0;
    const finalSum = Math.max(1, Math.round(rawSum * (1 - pct / 100)));
    const buys = (Game.mallBuyCounts && Game.mallBuyCounts[shopId]) || 0;

    const listHtml = cart.map((c, idx) => `<div style="display:flex;justify-content:space-between;align-items:center;background:#0f172a;padding:8px 12px;border-radius:8px;font-size:12px;">
      <span>${idx + 1}. ${c.icon} <b>${c.name}</b> <span style="color:#94a3b8;">(${c.cat})</span></span>
      <span style="font-weight:800;color:#4ade80;">${c.price} ₽</span>
    </div>`).join('');

    Game.openModal(`
      <div style="background:#141923;border:2px solid #22c55e;border-radius:12px;width:96%;height:92%;display:flex;flex-direction:column;padding:14px;color:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:10px;">
          <div style="font-weight:800;font-size:15px;color:#4ade80;">💳 Касса: ${shopTitles[shopId]} • Корзина (${cart.length} шт.)</div>
          <div style="font-size:11px;color:#94a3b8;">Покупок здесь: <b>${buys}</b> (скидка: <b>${getDiscountPct(shopId)}%</b>)</div>
        </div>
        <div style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">${listHtml}</div>
        <div style="border-top:1.5px solid #334155;padding-top:10px;margin-top:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:14px;">
            <span>Без скидки: <b>${rawSum} ₽</b> ${useDiscount ? `• <span style="color:#facc15;">Скидка: −${pct}%</span>` : ''}</span>
            <span style="font-size:17px;font-weight:900;color:#4ade80;">К оплате: ${finalSum} ₽</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
            <button onclick="Game.payMallCheckout('${shopId}',${finalSum})" style="background:#16a34a;color:#fff;border:none;padding:11px;border-radius:8px;font-weight:800;font-size:13px;cursor:pointer;">✅ ОПЛАТИТЬ</button>
            <button onclick="Game.cancelMallCheckout('${shopId}')" style="background:#dc2626;color:#fff;border:none;padding:11px;border-radius:8px;font-weight:800;font-size:13px;cursor:pointer;">❌ ОТКАЗАТЬСЯ</button>
            <button onclick="Game.applyMallDiscount('${shopId}')" style="background:#eab308;color:#0f172a;border:none;padding:11px;border-radius:8px;font-weight:800;font-size:13px;cursor:pointer;">🏷️ СКИДКА (${getDiscountPct(shopId)}%)</button>
          </div>
        </div>
      </div>
    `);
  };

  Game.applyMallDiscount = function(shopId) {
    const pct = getDiscountPct(shopId);
    const buys = (Game.mallBuyCounts && Game.mallBuyCounts[shopId]) || 0;
    if (pct === 0) return Game.notify(`🏷️ Ваша скидка: 0% (покупок: ${buys}/5 для скидки 5%).`);
    Game.notify(`🏷️ Применена скидка ${pct}%!`);
    Game.openMallCheckout(shopId, true);
  };

  Game.cancelMallCheckout = function(shopId) {
    Game.clearMallCart(shopId);
    Game.closeModal();
    Game.notify('🗑️ Вы отказались от покупки. Корзина очищена.');
  };

  Game.payMallCheckout = function(shopId, sum) {
    const cart = Game.mallCarts[shopId] || [];
    if (!cart.length) return;
    const bought = cart.slice();
    Game.closeModal();
    Game.requestPayment(shopTitles[shopId], sum, () => {
      bought.forEach(b => {
        const it = Object.assign({}, b);
        if (it.type === 'bag') it.bagItems = [];
        Game.items.push(it);
      });
      Game.mallBuyCounts[shopId] = (Game.mallBuyCounts[shopId] || 0) + 1;
      Game.clearMallCart(shopId);
      if (typeof Game.save === 'function') Game.save();
      Game.notify(`✅ Оплачено! Товары в инвентаре (покупок здесь: ${Game.mallBuyCounts[shopId]}).`);
    });
    if (typeof Game.setPhoneScreen === 'function') Game.setPhoneScreen('sms', 'all');
  };
  Game.openBagModal = function(bagIndex) {
    const bag = Game.items[bagIndex];
    if (!bag || bag.type !== 'bag') return;
    if (!Array.isArray(bag.bagItems)) bag.bagItems = [];
    const cap = bag.capacity || 6;

    let bagGrid = '';
    for (let i = 0; i < cap; i++) {
      const it = bag.bagItems[i];
      bagGrid += it
        ? `<div onclick="Game.takeFromBag(${bagIndex},${i})" style="background:#0f172a;border:1.5px solid #38bdf8;border-radius:8px;padding:6px;height:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;text-align:center;"><div style="font-size:20px;">${it.icon}</div><div style="font-size:10px;color:#e2e8f0;line-height:1.1;margin-top:2px;">${it.name}</div></div>`
        : `<div style="background:rgba(15,23,42,0.45);border:1px dashed #334155;border-radius:8px;height:64px;display:flex;align-items:center;justify-content:center;color:#475569;font-size:10px;">Пусто</div>`;
    }

    let invList = '';
    Game.items.forEach((it, idx) => {
      if (idx === bagIndex || it.type === 'doc' || it.type === 'bag') return;
      invList += `<button onclick="Game.putInBag(${bagIndex},${idx})" style="background:#1e293b;color:#fff;border:1px solid #475569;border-radius:6px;padding:5px 8px;font-size:11px;cursor:pointer;">${it.icon} ${it.name} +</button>`;
    });

    Game.openModal(`<div style="background:#181e29;border:2px solid #38bdf8;border-radius:14px;width:480px;max-width:95vw;padding:16px;color:#fff;"><div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #283244;padding-bottom:8px;margin-bottom:10px;"><div style="font-weight:800;font-size:14px;">${bag.icon} ${bag.name} (${bag.bagItems.length}/${cap})</div><button onclick="Game.openInventory()" style="background:#3b82f6;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:11px;font-weight:700;">← В инвентарь</button></div><div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">В СУМКЕ (нажмите, чтобы забрать):</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px;">${bagGrid}</div><div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">ПОЛОЖИТЬ ИЗ ИНВЕНТАРЯ:</div><div style="display:flex;flex-wrap:wrap;gap:6px;max-height:95px;overflow-y:auto;">${invList || '<span style="font-size:11px;color:#64748b;">Нет подходящих вещей</span>'}</div></div>`);
  };

  Game.putInBag = function(bagIndex, itemIndex) {
    const bag = Game.items[bagIndex], item = Game.items[itemIndex];
    if (!bag || !item) return;
    if (bag.bagItems.length >= (bag.capacity || 6)) return Game.notify('Сумка заполнена!');
    bag.bagItems.push(item); Game.items.splice(itemIndex, 1);
    if (typeof Game.save === 'function') Game.save();
    Game.openBagModal(Game.items.indexOf(bag));
  };

  Game.takeFromBag = function(bagIndex, slotIndex) {
    const bag = Game.items[bagIndex];
    if (!bag || !bag.bagItems[slotIndex]) return;
    Game.items.push(bag.bagItems.splice(slotIndex, 1)[0]);
    if (typeof Game.save === 'function') Game.save();
    Game.openBagModal(bagIndex);
  };

  Game.onTickHooks.push(function() {
    if (!Game.wearingHeadphones || Game.activeCar) return;
    const y = canvas.height * 0.84;
    ctx.save(); ctx.translate(Game.x, y);
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -76, 12.5, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    rRect(-14.5, -81, 4.5, 9, 2); ctx.fill(); ctx.stroke();
    rRect(10, -81, 4.5, 9, 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  });

  function patchInvUse() {
    if (Game._mallInvPatched) return;
    Game._mallInvPatched = true;
    const origUse = Game.useSelectedItem;
    Game.useSelectedItem = function() {
      const cells = document.querySelectorAll('#modal-layer div[onclick^="Game.selectInvSlot"]');
      let selIdx = 0;
      cells.forEach((el, i) => {
        if (el.style.background.includes('30, 58, 138') || el.style.background.includes('#1e3a8a')) selIdx = i;
      });
      const item = Game.items[selIdx];
      if (item && item.type === 'bag') return Game.openBagModal(selIdx);
      if (item && item.type === 'headphones') {
        Game.wearingHeadphones = !Game.wearingHeadphones;
        return Game.notify(Game.wearingHeadphones ? '🎧 Наушники надеты!' : '🎧 Наушники сняты.');
      }
      if (item && item.type === 'acc') {
        Game.wearingGlasses = !Game.wearingGlasses;
        return Game.notify(Game.wearingGlasses ? '🕶️ Очки надеты!' : '🕶️ Очки сняты.');
      }
      if (item && item.type === 'laptop') return Game.notify('💻 Ноутбук готов к работе (скоро)!');
      if (origUse) origUse();
    };
  }

  patchInvUse();
  window.addEventListener('load', patchInvUse);
})();
