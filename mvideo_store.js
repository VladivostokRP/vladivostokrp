// mvideo_store.js — Магазин «М.Видео» (3 этаж ТРК Седанка Сити)
(function() {
  if (window._mvideoStoreLoaded) return;
  window._mvideoStoreLoaded = true;

  const MVIDEO_CATALOG = [
    // Ноутбуки и ПК
    { id: 'mv_laptop_office', cat: 'Ноутбуки и ПК', icon: '💻', name: 'Ноутбук ASUS VivoBook 15', price: 38900, desc: 'Рабочий ноутбук для учёбы, ВБ и Авито', itemData: { type: 'laptop', devType: 'laptop' } },
    { id: 'mv_laptop_pro', cat: 'Ноутбуки и ПК', icon: '💻', name: 'Ноутбук Apple MacBook Air M2', price: 94900, desc: 'Лёгкий и быстрый ультрабук', itemData: { type: 'laptop', devType: 'laptop' } },
    { id: 'mv_pc_office', cat: 'Ноутбуки и ПК', icon: '🖥️', name: 'Офисный ПК Lenovo IdeaCentre', price: 34500, desc: 'Установка ТОЛЬКО в квартире/доме (ВБ, Авито, браузер)', itemData: { type: 'home_pc', pcTier: 'office', hashRate: 15 } },
    { id: 'mv_pc_game', cat: 'Ноутбуки и ПК', icon: '🖥️', name: 'Игровой ПК ARDOR GAMING RAGE', price: 118000, desc: 'Установка ТОЛЬКО в квартире/доме (Geometry Dash, Майнинг, Стриминг)', itemData: { type: 'home_pc', pcTier: 'gaming', hashRate: 85 } },

    // Планшеты
    { id: 'mv_tab_samsung', cat: 'Планшеты', icon: '📱', name: 'Планшет Samsung Galaxy Tab S9', price: 46900, desc: 'Экран 11", все приложения телефона + мини-игры', itemData: { type: 'tablet', brand: 'Samsung' } },
    { id: 'mv_tab_ipad', cat: 'Планшеты', icon: '📱', name: 'Планшет Apple iPad Air 11', price: 62900, desc: 'Планшет iPadOS с приложениями и играми', itemData: { type: 'tablet', brand: 'Apple' } },

    // Смарт-часы
    { id: 'mv_watch_apple', cat: 'Смарт-часы', icon: '⌚', name: 'Смарт-часы Apple Watch Series 9', price: 36900, desc: 'При надевании открывает кнопку «Часы» (погода, СМС, калькулятор, плеер)', itemData: { type: 'smartwatch', brand: 'Apple Watch' } },
    { id: 'mv_watch_samsung', cat: 'Смарт-часы', icon: '⌚', name: 'Смарт-часы Samsung Galaxy Watch 6', price: 27900, desc: 'При надевании открывает кнопку «Часы» на панели', itemData: { type: 'smartwatch', brand: 'Samsung Watch' } },

    // Наушники
    { id: 'mv_hp_airpods', cat: 'Наушники', icon: '🎧', name: 'Наушники Apple AirPods Pro 2', price: 21900, desc: 'Беспроводные вкладыши для Яндекс Музыки', itemData: { type: 'headphones', hpStyle: 'earbuds' } },
    { id: 'mv_hp_sony', cat: 'Наушники', icon: '🎧', name: 'Наушники Sony WH-1000XM5 (с амбушюрами)', price: 31500, desc: 'Полноразмерные с мягкими амбушюрами и шумоподавлением', itemData: { type: 'headphones', hpStyle: 'overear' } },
    { id: 'mv_hp_jbl', cat: 'Наушники', icon: '🎧', name: 'Наушники JBL Tune 720BT (накладные)', price: 6490, desc: 'Лёгкие беспроводные наушники с амбушюрами', itemData: { type: 'headphones', hpStyle: 'overear' } },

    // Канцелярия (Блокнот и Ручка)
    { id: 'mv_notebook', cat: 'Канцелярия', icon: '📓', name: 'Блокнот для заметок «Владивосток»', price: 290, desc: 'Для записи заметок (требуется ручка в инвентаре!)', itemData: { type: 'notepad', notes: [] } },
    { id: 'mv_pen', cat: 'Канцелярия', icon: '🖊️', name: 'Ручка шариковая синяя', price: 90, desc: 'Необходима для записей в блокнот', itemData: { type: 'pen' } }
  ];
  function drawMvideoInterior(ctx, w, h) {
    // Светлый современный зал 3-го этажа ТРК Седанка Сити
    const wallGrad = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    wallGrad.addColorStop(0, '#f8fafc');
    wallGrad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, h);

    // Фирменная красная бренд-стена М.Видео
    const redGrad = ctx.createLinearGradient(w * 0.14, 0, w * 0.86, 0);
    redGrad.addColorStop(0, '#991b1b');
    redGrad.addColorStop(0.5, '#dc2626');
    redGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = redGrad;
    ctx.fillRect(w * 0.14, h * 0.1, w * 0.72, h * 0.68);

    // Логотип М.Видео
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('М.ВИДЕО', w * 0.5, h * 0.22);
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('ТРК «СЕДАНКА СИТИ» • 3 ЭТАЖ • ЭЛЕКТРОНИКА', w * 0.5, h * 0.26);

    // Глянцевый пол ТЦ
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, h * 0.78, w, h * 0.22);

    // Витрины с ноутбуками и ПК слева
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w * 0.18, h * 0.44, w * 0.24, h * 0.34);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(w * 0.18, h * 0.44, w * 0.24, 6);
    for (let i = 0; i < 3; i++) {
      const lx = w * 0.20 + i * 48;
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(lx, h * 0.36, 34, 22);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(lx - 3, h * 0.38 + 20, 40, 4);
    }

    // Витрина со смарт-часами, планшетами и наушниками справа
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w * 0.58, h * 0.44, w * 0.24, h * 0.34);
    ctx.fillStyle = '#38bdf8';
    ctx.globalAlpha = 0.25;
    ctx.fillRect(w * 0.59, h * 0.32, w * 0.22, h * 0.12);
    ctx.globalAlpha = 1;

    // Кассовая стойка и продавец-консультант в центре
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.49, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.roundRect(w * 0.5 - 14, h * 0.52, 28, 32, 5); ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(w * 0.42, h * 0.59, w * 0.16, h * 0.19, 6); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(w * 0.42, h * 0.63, w * 0.16, 10);
  }
  if (window.Game) {
    Game.customScenes = Game.customScenes || {};
    Game.customScenes['mvideo_store'] = function(ctx, w, h) {
      drawMvideoInterior(ctx, w, h);
    };
  }

  window._mvCurCat = 'Все';

  window.openMvideoCatalog = function(cat) {
    if (cat) window._mvCurCat = cat;
    const cats = ['Все', 'Ноутбуки и ПК', 'Планшеты', 'Смарт-часы', 'Наушники', 'Канцелярия'];
    const items = MVIDEO_CATALOG.filter(it => window._mvCurCat === 'Все' || it.cat === window._mvCurCat);

    const tabsHtml = cats.map(c =>
      `<button onclick="window.openMvideoCatalog('${c}')" style="padding:5px 8px;border-radius:6px;border:none;font-size:11px;font-weight:bold;cursor:pointer;background:${window._mvCurCat === c ? '#dc2626' : '#1e293b'};color:#fff;">${c}</button>`
    ).join('');

    const cardsHtml = items.map(it => `
      <div style="background:#1e293b;border:1px solid #334155;border-radius:8px;padding:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
        <div>
          <div style="font-size:13px;font-weight:bold;color:#f8fafc;">${it.icon} ${it.name}</div>
          <div style="font-size:11px;color:#94a3b8;margin-top:2px;">${it.desc}</div>
        </div>
        <button onclick="window._buyMvideoItem('${it.id}')" style="padding:7px 11px;border-radius:7px;border:none;background:#dc2626;color:#fff;font-weight:bold;font-size:12px;white-space:nowrap;cursor:pointer;">
          ${it.price.toLocaleString('ru-RU')} ₽
        </button>
      </div>
    `).join('');

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #dc2626;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;font-size:16px;color:#ef4444;">🔴 М.ВИДЕО • 3 этаж Седанка Сити</span>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#334155;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:9px;">${tabsHtml}</div>
        <div style="max-height:270px;overflow-y:auto;padding-right:2px;">${cardsHtml}</div>
      </div>
    `);
  };
  window._buyMvideoItem = function(prodId) {
    const prod = MVIDEO_CATALOG.find(p => p.id === prodId);
    if (!prod) return;

    const deliverItem = function() {
      Game.items = Game.items || [];
      const newItem = Object.assign({
        id: prod.id + '_' + Date.now(),
        name: prod.name,
        icon: prod.icon,
        desc: prod.desc,
        boughtPrice: prod.price
      }, JSON.parse(JSON.stringify(prod.itemData || {})));

      Game.items.push(newItem);
      Game.notify(`🛍️ Куплено в М.Видео: ${prod.name}! Товар в вашем инвентаре.`);
      if (typeof Game.save === 'function') Game.save();
    };

    Game.closeModal();
    if (typeof Game.requestPayment === 'function') {
      Game.requestPayment('М.Видео — ' + prod.name, prod.price, deliverItem);
      Game.notify('📩 Чек на оплату ' + prod.price + ' ₽ отправлен в СМС...');
      setTimeout(function() {
        if (typeof Game.openPhone === 'function') {
          Game.openPhone(true);
          if (typeof Game.setPhoneScreen === 'function') Game.setPhoneScreen('sms');
        }
      }, 1800);
    } else if ((Game.money || 0) >= prod.price) {
      Game.money -= prod.price;
      deliverItem();
    } else {
      Game.notify('❌ Недостаточно средств на счёте!');
    }
  };
  function createMvBtn(id, icon, label, color, onClickFn) {
    const panel = document.getElementById('panel') || document.getElementById('side-panel');
    if (!panel || document.getElementById(id)) return;
    const btn = document.createElement('div');
    btn.id = id;
    btn.className = 'neon-item';
    btn.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;margin:4px auto;user-select:none;';
    btn.innerHTML = `<div style="width:36px;height:36px;border-radius:50%;border:2px solid ${color};background:rgba(15,23,42,0.85);display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 0 8px ${color}66;">${icon}</div><div style="font-size:10px;color:#e2e8f0;margin-top:2px;font-weight:600;">${label}</div>`;
    btn.onclick = function(e) { e.stopPropagation(); onClickFn(); };
    panel.appendChild(btn);
  }

  function removeMvBtn(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  setInterval(function() {
    if (!window.Game) return;
    const loc = Game.location || '';

    // В ТРК Седанка Сити (на улице или внутри ТЦ) — кнопка входа в М.Видео на 3 этаж
    const atSedanka = loc === 'sedanka_city' || loc === 'sedanka_hall' || loc === 'mall';
    if (atSedanka) {
      createMvBtn('btn-enter-mvideo', '🔴', 'М.Видео (3 эт)', '#ef4444', function() {
        Game.location = 'mvideo_store';
        Game.isIndoors = true;
        Game.notify('🔴 Вы поднялись на 3 этаж ТРК «Седанка Сити» в магазин «М.Видео».');
      });
    } else {
      removeMvBtn('btn-enter-mvideo');
    }

    // Внутри М.Видео — витрина техники и выход в ТРК Седанка Сити
    if (loc === 'mvideo_store') {
      createMvBtn('btn-mvideo-shop', '🖥️', 'Витрина', '#ef4444', function() { window.openMvideoCatalog('Все'); });
      createMvBtn('btn-exit-mvideo', '🚪', 'Выйти в ТЦ', '#38bdf8', function() {
        Game.location = 'sedanka_city';
        Game.isIndoors = false;
      });
    } else {
      removeMvBtn('btn-mvideo-shop');
      removeMvBtn('btn-exit-mvideo');
    }
  }, 400);
})();
