// wb_catalog_app.js — Маркетплейс Wildberries (640+ товаров, корзина, оплата СМС, коды ПВЗ)
(function() {
  if (window._wbAppLoaded) return;
  window._wbAppLoaded = true;

  const WB_CATEGORIES = [
    'Одежда и обувь', 'Продукты и напитки', 'Аптека и здоровье', 'Автотовары 125',
    'Электроника', 'Дом и кухня', 'Инструменты', 'Спорт и отдых', 'Канцелярия', 'Аксессуары'
  ];

  function buildWbCatalog() {
    if (window._wbCatalogCache) return window._wbCatalogCache;
    const list = [];
    let idCounter = 1001;

    const colors = [
      { name: 'чёрный', hex: '#111827' }, { name: 'белый', hex: '#f8fafc' },
      { name: 'синий', hex: '#1d4ed8' }, { name: 'голубой', hex: '#38bdf8' },
      { name: 'серый', hex: '#64748b' }, { name: 'красный', hex: '#dc2626' },
      { name: 'зелёный', hex: '#15803d' }, { name: 'бежевый', hex: '#d6c7b2' }
    ];

    // 1. Одежда и обувь (~128 товаров)
    const clothesTemplates = [
      { base: 'Пуховик зимний «Приморье»', slot: 'body', style: 'sport', price: 4200, icon: '🧥' },
      { base: 'Худи оверсайз тёплое', slot: 'body', style: 'sport', price: 2100, icon: '👕' },
      { base: 'Пиджак классический', slot: 'body', style: 'classic', price: 3800, icon: '🤵' },
      { base: 'Куртка ветровка демисезон', slot: 'body', style: 'sport', price: 2900, icon: '🧥' },
      { base: 'Джинсы прямые плотные', slot: 'legs', style: 'classic', price: 2300, icon: '👖' },
      { base: 'Спортивные штаны утеплённые', slot: 'legs', style: 'sport', price: 1850, icon: '👖' },
      { base: 'Шапка вязаная зимняя', slot: 'head', style: 'sport', price: 790, icon: '🧢' },
      { base: 'Кроссовки городские', slot: 'shoes', style: 'sport', price: 3400, icon: '👟' }
    ];
        clothesTemplates.forEach(t => {
      colors.forEach(c => {
        list.push({
          id: 'wb_' + (idCounter++), cat: 'Одежда и обувь', icon: t.icon,
          name: `${t.base} (${c.name})`, price: t.price,
          itemData: { name: `${t.base} (${c.name})`, icon: t.icon, slot: t.slot, style: t.style, color: c.hex, wear: 0, type: 'cloth' }
        });
      });
    });

    // 2. Продукты и напитки (~80 товаров)
    const foodItems = [
      { n: 'Набор дошираков «Говядина» (6 шт)', p: 420, sat: 45, heat: true, ic: '🍜' },
      { n: 'Кофе зерновой «Владивостокский» 500г', p: 890, sat: 15, eng: 35, ic: '☕' },
      { n: 'Упаковка энергетика «Тайга» (4 банки)', p: 520, sat: 10, eng: 45, ic: '⚡' },
      { n: 'Сок яблочный натуральный (2 л)', p: 260, sat: 18, ic: '🧃' },
      { n: 'Набор протеиновых батончиков (10 шт)', p: 780, sat: 40, eng: 20, ic: '🍫' },
      { n: 'Сухпаёк армейский ИРП-5', p: 950, sat: 85, heat: true, ic: '🥫' },
      { n: 'Печенье овсяное с шоколадом (1 кг)', p: 340, sat: 35, ic: '🍪' },
      { n: 'Чай чёрный крупнолистовой (200 г)', p: 310, sat: 10, eng: 15, ic: '🍵' }
    ];
    for (let v = 1; v <= 10; v++) {
      foodItems.forEach(f => {
        list.push({
          id: 'wb_' + (idCounter++), cat: 'Продукты и напитки', icon: f.ic,
          name: `${f.n} • Партия №${v}`, price: f.p + (v % 3) * 15,
          itemData: { name: f.n, type: 'food', satiety: f.sat, energy: f.eng || 5, canHeat: !!f.heat, temp: f.heat ? 'Холодное' : null }
        });
      });
    }
    // 3–10. Остальные 8 категорий (по 55 товаров в каждой = 440 товаров; итого 648 товаров!)
    const otherSpecs = [
      { cat: 'Аптека и здоровье', ic: '💊', basePrice: 350, type: 'med', names: ['Порошок от простуды «ТераФлюкс»', 'Витамин C + Цинк комплекс', 'Спрей для горла и носа', 'Аптечка домашняя универсальная', 'Пластырь бактерицидный (50 шт)'] },
      { cat: 'Автотовары 125', ic: '🚗', basePrice: 650, type: 'auto', names: ['Аптечка автомобильная нового образца', 'Огнетушитель ОП-2 для техосмотра', 'Знак аварийной остановки + жилет', 'Моторное масло синтетика 5W-30 (4л)', 'Набор предохранителей и ламп 12V'] },
      { cat: 'Электроника', ic: '🔌', basePrice: 990, type: 'tech', names: ['Повербанк 20000 mAh быстрая зарядка', 'Кабель Type-C / Lightning усиленный', 'Беспроводная мышь оптическая', 'Коврик для ПК игровой XL', 'Настольная LED-лампа с диммером'] },
      { cat: 'Дом и кухня', ic: '🏠', basePrice: 820, type: 'home', names: ['Сковорода антипригарная 26 см', 'Набор контейнеров для холодильника', 'Плед микрофибра тёплый 200х220', 'Подушка ортопедическая с эффектом памяти', 'Набор столовых приборов (24 предм.)'] },
      { cat: 'Инструменты', ic: '🛠️', basePrice: 1150, type: 'tool', names: ['Набор головок и трещоток (46 предм.)', 'Отвёртка реверсивная с битами', 'Фонарь аккумуляторный налобный', 'Перчатки рабочие прорезиненные (5 пар)', 'Рулетка измерительная 5м + уровень'] },
      { cat: 'Спорт и отдых', ic: '🎒', basePrice: 1290, type: 'sport', names: ['Термос из нержавеющей стали 1.2 л', 'Рюкзак городской водонепроницаемый', 'Гантели разборные 2х5 кг', 'Коврик туристический / для фитнеса', 'Набор блесен для рыбалки в Приморье'] },
      { cat: 'Канцелярия', ic: '📓', basePrice: 280, type: 'office', names: ['Ежедневник недатированный А5', 'Набор гелевых ручек (12 шт)', 'Актуальные ПДД РФ с комментариями', 'Папка-регистратор для документов', 'Набор маркеров и стикеров'] },
      { cat: 'Аксессуары', ic: '⌚', basePrice: 740, type: 'acc', names: ['Обложка на паспорт РФ кожаная', 'Очки солнцезащитные поляризационные', 'Ремень мужской классический', 'Брелок «Владивосток • Золотой мост»', 'Картхолдер для банковских карт'] }
    ];

    otherSpecs.forEach(spec => {
      for (let i = 1; i <= 11; i++) {
        spec.names.forEach((nm, idx) => {
          const fullName = `${nm} (Модель ${i}-${idx + 1})`;
          const price = spec.basePrice + i * 45 + idx * 80;
          list.push({
            id: 'wb_' + (idCounter++),
            cat: spec.cat,
            icon: spec.ic,
            name: fullName,
            price: price,
            itemData: {
              name: fullName,
              type: spec.type,
              healCold: spec.type === 'med',
              healHp: spec.type === 'med' ? 25 : 0,
              repairCar: spec.type === 'auto' ? 15 : 0,
              desc: `Заказано на Wildberries (${spec.cat})`
            }
          });
        });
      }
    });

    window._wbCatalogCache = list;
    return list;
  }
  function getWbState() {
    if (!window.Game) return null;
    if (!Game.wb) {
      Game.wb = {
        cart: [],    // { id, name, price, icon, itemData, qty }
        orders: []   // { code, items, total, status: 'ready' | 'picked', date }
      };
    }
    return Game.wb;
  }

  function addToWbCart(prodId) {
    const wb = getWbState();
    const cat = buildWbCatalog();
    const prod = cat.find(p => p.id === prodId);
    if (!prod) return;
    const ex = wb.cart.find(c => c.id === prodId);
    if (ex) ex.qty++;
    else wb.cart.push({ id: prod.id, name: prod.name, price: prod.price, icon: prod.icon, itemData: prod.itemData, qty: 1 });
    Game.notify('🛍️ Добавлено в корзину ВБ: ' + prod.name);
  }

  function checkoutWbCart() {
    const wb = getWbState();
    if (!wb.cart.length) { Game.notify('🛒 Корзина Wildberries пуста!'); return; }
    const total = wb.cart.reduce((s, c) => s + c.price * c.qty, 0);
    const itemsCopy = JSON.parse(JSON.stringify(wb.cart));

    const finishOrder = function() {
      const code = String(100000 + Math.floor(Math.random() * 899999));
      const dt = `${String(Game.day || 1).padStart(2, '0')}.${String(Game.month || 1).padStart(2, '0')}.${Game.year || 2025}`;
      wb.orders.unshift({ code, items: itemsCopy, total, status: 'ready', date: dt });
      wb.cart = [];

      if (Array.isArray(Game.sms)) {
        Game.sms.unshift({
          sender: 'Wildberries',
          text: `Ваш заказ на сумму ${total} ₽ поступил в ПВЗ (ул. Светланская, 45). Код для получения: ${code}. Покажите код оператору на выдаче!`,
          unread: true
        });
      }
      Game.notify(`🟣 Заказ ВБ оплачен! Код получения ${code} отправлен в СМС.`);
      window.openWbMarketplace('orders');
    };

    if (typeof Game.requestPayment === 'function') {
      Game.requestPayment('Wildberries (Заказ товаров)', total, finishOrder);
      setTimeout(function() {
        if (typeof Game.openPhone === 'function') {
          Game.openPhone(true);
          if (typeof Game.setPhoneScreen === 'function') Game.setPhoneScreen('sms');
        }
      }, 1800);
    } else if ((Game.money || 0) >= total) {
      Game.money -= total;
      finishOrder();
    } else {
      Game.notify('❌ Недостаточно средств для оплаты заказа ВБ!');
    }
  }
  window._wbFilterCat = 'Все';
  window._wbSearchQuery = '';
  window._wbPage = 0;

  window.openWbMarketplace = function(tab) {
    const curTab = tab || 'catalog';
    const wb = getWbState();
    const allProducts = buildWbCatalog();
    const cartCount = wb.cart.reduce((s, c) => s + c.qty, 0);
    const readyOrders = wb.orders.filter(o => o.status === 'ready').length;

    let contentHtml = '';

    if (curTab === 'catalog') {
      const filtered = allProducts.filter(p => {
        const matchCat = window._wbFilterCat === 'Все' || p.cat === window._wbFilterCat;
        const q = (window._wbSearchQuery || '').trim().toLowerCase();
        const matchQ = !q || p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q);
        return matchCat && matchQ;
      });
      const perPage = 12;
      const maxPage = Math.max(0, Math.ceil(filtered.length / perPage) - 1);
      if (window._wbPage > maxPage) window._wbPage = maxPage;
      const slice = filtered.slice(window._wbPage * perPage, (window._wbPage + 1) * perPage);

      const catOpts = ['Все'].concat(WB_CATEGORIES).map(c =>
        `<option value="${c}" ${window._wbFilterCat === c ? 'selected' : ''}>${c}</option>`
      ).join('');

      const cardsHtml = slice.map(p => `
        <div style="background:#1e1b4b;border:1px solid #6d28d9;border-radius:8px;padding:7px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="font-size:18px;">${p.icon} <span style="font-size:10px;color:#c4b5fd;">${p.cat}</span></div>
            <div style="font-size:11px;font-weight:bold;color:#f8fafc;margin:3px 0;line-height:1.25;">${p.name}</div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:5px;">
            <span style="font-weight:900;color:#e879f9;font-size:12px;">${p.price} ₽</span>
            <button onclick="window._wbAddClick('${p.id}')" style="padding:4px 8px;border-radius:6px;border:none;background:#9333ea;color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">+ В корзину</button>
          </div>
        </div>
      `).join('');

      contentHtml = `
        <div style="display:flex;gap:5px;margin-bottom:6px;">
          <input type="text" value="${window._wbSearchQuery}" placeholder="Поиск среди ${allProducts.length} товаров..."
            oninput="window._wbSearchQuery=this.value;window._wbPage=0;window.openWbMarketplace('catalog');"
            style="flex:1;padding:6px 8px;border-radius:7px;border:1px solid #7e22ce;background:#0f172a;color:#fff;font-size:12px;">
          <select onchange="window._wbFilterCat=this.value;window._wbPage=0;window.openWbMarketplace('catalog');"
            style="padding:6px;border-radius:7px;border:1px solid #7e22ce;background:#0f172a;color:#fff;font-size:11px;max-width:130px;">
            ${catOpts}
          </select>
        </div>
        <div style="font-size:11px;color:#d8b4fe;margin-bottom:6px;">Найдено товаров: <b>${filtered.length}</b> (Стр. ${window._wbPage + 1}/${maxPage + 1})</div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;max-height:240px;overflow-y:auto;padding-right:2px;">
          ${cardsHtml || '<div style="grid-column:span 2;text-align:center;color:#94a3b8;padding:16px;">Ничего не найдено</div>'}
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:8px;">
          <button onclick="if(window._wbPage>0){window._wbPage--;window.openWbMarketplace('catalog');}" style="padding:5px 10px;border-radius:6px;border:none;background:#4c1d95;color:#fff;font-size:11px;cursor:pointer;">◀ Назад</button>
          <button onclick="if(window._wbPage<${maxPage}){window._wbPage++;window.openWbMarketplace('catalog');}" style="padding:5px 10px;border-radius:6px;border:none;background:#4c1d95;color:#fff;font-size:11px;cursor:pointer;">Вперёд ▶</button>
        </div>
      `;
    }
    if (curTab === 'cart') {
      const total = wb.cart.reduce((s, c) => s + c.price * c.qty, 0);
      const rows = wb.cart.map((c, idx) => `
        <div style="display:flex;justify-content:space-between;align-items:center;background:#1e1b4b;padding:7px;border-radius:7px;margin-bottom:5px;font-size:12px;">
          <div>${c.icon} <b>${c.name}</b> × ${c.qty}</div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="color:#e879f9;font-weight:bold;">${c.price * c.qty} ₽</span>
            <button onclick="window._wbRemCart(${idx})" style="padding:2px 6px;border-radius:5px;border:none;background:#dc2626;color:#fff;cursor:pointer;">✕</button>
          </div>
        </div>
      `).join('');

      contentHtml = `
        <div style="max-height:230px;overflow-y:auto;margin-bottom:8px;">
          ${rows || '<div style="text-align:center;color:#94a3b8;padding:24px;">Корзина пока пуста</div>'}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;background:#2e1065;padding:9px;border-radius:8px;">
          <span style="font-size:13px;">Итого: <b style="color:#f0abfc;">${total} ₽</b></span>
          <button onclick="window._wbCheckoutClick()" style="padding:8px 14px;border-radius:8px;border:none;background:#a21caf;color:#fff;font-weight:bold;cursor:pointer;">Заказать в ПВЗ</button>
        </div>
      `;
    }

    if (curTab === 'orders') {
      const ordHtml = wb.orders.map(o => `
        <div style="background:#1e1b4b;padding:9px;border-radius:8px;margin-bottom:7px;border-left:4px solid ${o.status === 'ready' ? '#22c55e' : '#64748b'};font-size:12px;">
          <div style="display:flex;justify-content:space-between;">
            <b>Заказ от ${o.date} (${o.total} ₽)</b>
            <span style="color:${o.status === 'ready' ? '#4ade80' : '#94a3b8'};font-weight:bold;">${o.status === 'ready' ? 'Готов к выдаче' : 'Получен'}</span>
          </div>
          <div style="margin:4px 0;color:#cbd5e1;">Код получения в ПВЗ: <b style="font-size:14px;color:#fde047;letter-spacing:1px;">${o.code}</b></div>
          <div style="font-size:11px;color:#a78bfa;">Товаров: ${o.items.reduce((s, i) => s + i.qty, 0)} шт. (ПВЗ ул. Светланская, 45)</div>
        </div>
      `).join('');

      contentHtml = `
        <div style="max-height:260px;overflow-y:auto;">
          ${ordHtml || '<div style="text-align:center;color:#94a3b8;padding:24px;">У вас пока нет заказов на Wildberries</div>'}
        </div>
      `;
    }

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:linear-gradient(180deg,#3b0764,#1e1b4b);padding:12px;border-radius:12px;border:2px solid #a855f7;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;font-size:16px;letter-spacing:0.5px;color:#f5d0fe;">🟣 WILDBERRIES</span>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#581c87;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:9px;">
          <button onclick="window.openWbMarketplace('catalog')" style="padding:6px;border-radius:7px;border:none;background:${curTab === 'catalog' ? '#9333ea' : '#2e1065'};color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">🛍️ Каталог (${allProducts.length})</button>
          <button onclick="window.openWbMarketplace('cart')" style="padding:6px;border-radius:7px;border:none;background:${curTab === 'cart' ? '#9333ea' : '#2e1065'};color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">🛒 Корзина (${cartCount})</button>
          <button onclick="window.openWbMarketplace('orders')" style="padding:6px;border-radius:7px;border:none;background:${curTab === 'orders' ? '#9333ea' : '#2e1065'};color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">📦 Заказы (${readyOrders})</button>
        </div>
        ${contentHtml}
      </div>
    `);
  };
  window._wbAddClick = function(id) { addToWbCart(id); window.openWbMarketplace('catalog'); };
  window._wbRemCart = function(idx) { const wb = getWbState(); wb.cart.splice(idx, 1); window.openWbMarketplace('cart'); };
  window._wbCheckoutClick = function() { checkoutWbCart(); };
  window.getWbState = getWbState;

  if (window.Game) {
    Game.phoneApps = Game.phoneApps || {};
    Game.phoneApps.wb = function() {
      Game.closeModal();
      setTimeout(function() { window.openWbMarketplace('catalog'); }, 50);
    };
  }

  // Встраивание иконки Wildberries на главный экран телефона и ноутбука
  setInterval(function() {
    if (!window.Game) return;
    const grids = document.querySelectorAll('#modal-layer div, #laptop-modal div');
    grids.forEach(function(d) {
      if (d.style && d.style.display === 'grid' && d.children.length >= 5 && !d.querySelector('#app-icon-wb')) {
        const txt = d.innerText || '';
        if (txt.includes('ДВБанк') || txt.includes('Госуслуги') || txt.includes('СМС')) {
          const it = document.createElement('div');
          it.id = 'app-icon-wb';
          it.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;';
          it.innerHTML = '<div style="width:48px;height:48px;border-radius:13px;background:linear-gradient(135deg,#7e22ce,#c026d3);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:17px;color:#fff;box-shadow:0 4px 12px rgba(168,85,247,0.5);">WB</div><div style="font-size:10px;font-weight:600;">Wildberries</div>';
          it.onclick = function(e) {
            e.stopPropagation();
            window.openWbMarketplace('catalog');
          };
          d.appendChild(it);
        }
      }
    });
  }, 400);
})();
