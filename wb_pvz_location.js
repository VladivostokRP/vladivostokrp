// wb_pvz_location.js — Локация ПВЗ Wildberries (интерьер, примерочные, выдача заказов по коду из СМС)
(function() {
  if (window._wbPvzLoaded) return;
  window._wbPvzLoaded = true;

  function drawWbPvzInterior(ctx, w, h) {
    // Стены (фирменный светло-сиреневый и белый интерьер WB)
    const wallGrad = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    wallGrad.addColorStop(0, '#f3e8ff');
    wallGrad.addColorStop(1, '#e9d5ff');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, h);

    // Акцентная фиолетовая стена за стойкой выдачи
    const brandGrad = ctx.createLinearGradient(w * 0.18, 0, w * 0.82, 0);
    brandGrad.addColorStop(0, '#581c87');
    brandGrad.addColorStop(0.5, '#7e22ce');
    brandGrad.addColorStop(1, '#581c87');
    ctx.fillStyle = brandGrad;
    ctx.fillRect(w * 0.16, h * 0.12, w * 0.68, h * 0.66);

    // Неоновая вывеска WILDBERRIES на стене
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WILDBERRIES', w * 0.5, h * 0.24);
    ctx.fillStyle = '#e879f9';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('ПУНКТ ВЫДАЧИ ЗАКАЗОВ • ВЛАДИВОСТОК', w * 0.5, h * 0.28);

    // Пол (светлый керамогранит с отражением)
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, h * 0.78, w, h * 0.22);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 60) {
      ctx.beginPath(); ctx.moveTo(gx, h * 0.78); ctx.lineTo(gx - 25, h); ctx.stroke();
    }

    // Стеллажи с посылками слева
    ctx.fillStyle = '#3b0764';
    ctx.fillRect(w * 0.2, h * 0.34, w * 0.16, h * 0.44);
    for (let row = 0; row < 4; row++) {
      const ry = h * 0.36 + row * (h * 0.1);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(w * 0.2, ry + h * 0.08, w * 0.16, 4);
      // Коробки и пакеты WB на полках
      ctx.fillStyle = '#d97706';
      ctx.fillRect(w * 0.215, ry + 8, 28, 22);
      ctx.fillStyle = '#c026d3';
      ctx.fillRect(w * 0.26, ry + 12, 24, 18);
    }

    // Примерочные кабинки со шторками справа
    for (let c = 0; c < 2; c++) {
      const cx = w * 0.64 + c * 62;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx, h * 0.33, 52, h * 0.45);
      ctx.strokeStyle = '#6b21a8';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx, h * 0.33, 52, h * 0.45);
      // Фиолетовая шторка
      ctx.fillStyle = '#9333ea';
      ctx.fillRect(cx + 3, h * 0.35, 32, h * 0.42);
    }

    // Стойка выдачи и оператор WB в центре
    const deskX = w * 0.39, deskW = w * 0.22;
    // Оператор за стойкой
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.48, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7e22ce';
    ctx.beginPath(); ctx.roundRect(w * 0.5 - 15, h * 0.51, 30, 34, 6); ctx.fill();

    // Столешница стойки выдачи
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(deskX, h * 0.58, deskW, h * 0.2, 6); ctx.fill();
    ctx.fillStyle = '#9333ea';
    ctx.fillRect(deskX, h * 0.62, deskW, 12);
    // Сканер штрихкодов и монитор
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(w * 0.52, h * 0.51, 24, 16);
  }
  if (window.Game) {
    Game.customScenes = Game.customScenes || {};
    Game.customScenes['wb_pvz'] = function(ctx, w, h) {
      drawWbPvzInterior(ctx, w, h);
    };
  }

  window.openWbPvzTerminal = function() {
    const wb = typeof window.getWbState === 'function' ? window.getWbState() : (Game.wb || { orders: [] });
    const readyList = (wb.orders || []).filter(o => o.status === 'ready');

    const hintHtml = readyList.length
      ? `<div style="background:#2e1065;padding:8px;border-radius:8px;font-size:12px;margin-bottom:10px;border:1px solid #a855f7;">
           📩 Активные коды из ваших СМС: ${readyList.map(o => `<b style="color:#fde047;margin-right:8px;">${o.code}</b>`).join('')}
         </div>`
      : `<div style="font-size:12px;color:#94a3b8;margin-bottom:10px;">У вас нет ожидающих посылок в этом ПВЗ.</div>`;

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#1e1b4b;padding:12px;border-radius:12px;border:2px solid #a855f7;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h3 style="margin:0;color:#e879f9;">🟣 Выдача заказов Wildberries</h3>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#4c1d95;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <p style="font-size:12px;color:#cbd5e1;margin:0 0 8px;">Оператор: «Здравствуйте! Назовите или введите 6-значный код получения из СМС:»</p>
        ${hintHtml}
        <div style="display:flex;gap:8px;">
          <input id="wb-pickup-code-input" type="text" maxlength="6" placeholder="Например: 482910"
            style="flex:1;padding:10px;border-radius:8px;border:1px solid #9333ea;background:#0f172a;color:#fde047;font-size:16px;font-weight:bold;letter-spacing:2px;text-align:center;">
          <button onclick="window._claimWbOrderByCode()" style="padding:10px 14px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;cursor:pointer;">Получить</button>
        </div>
      </div>
    `);
  };
  window._claimWbOrderByCode = function() {
    const inp = document.getElementById('wb-pickup-code-input');
    const code = inp ? inp.value.trim() : '';
    const wb = typeof window.getWbState === 'function' ? window.getWbState() : Game.wb;
    if (!wb || !Array.isArray(wb.orders)) return;

    const order = wb.orders.find(o => o.code === code && o.status === 'ready');
    if (!order) {
      Game.notify('❌ Неверный код получения или заказ уже выдан! Проверьте СМС.');
      return;
    }

    order.status = 'picked';
    Game.items = Game.items || [];
    let totalCount = 0;

    order.items.forEach(entry => {
      for (let q = 0; q < (entry.qty || 1); q++) {
        const itemCopy = Object.assign({
          id: 'item_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
          name: entry.name,
          icon: entry.icon || '📦',
          boughtDay: Game.day || 1
        }, entry.itemData || {});
        Game.items.push(itemCopy);
        totalCount++;
      }
    });

    Game.notify(`📦 Заказ №${code} получен! В инвентарь добавлено предметов: ${totalCount} шт. Спасибо за покупку на WB!`);
    Game.closeModal();
  };
  function createPanelBtn(id, icon, label, color, onClickFn) {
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

  function removePanelBtn(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  setInterval(function() {
    if (!window.Game) return;
    const loc = Game.location || '';

    // Вход в ПВЗ Wildberries со двора на ул. Светланской, 45
    if (loc === 'yard' && !Game.isIndoors) {
      createPanelBtn('btn-enter-wb-pvz', '🟣', 'ПВЗ ВБ', '#c026d3', function() {
        Game.location = 'wb_pvz';
        Game.isIndoors = true;
        Game.notify('🟣 Вы вошли в Пункт выдачи заказов Wildberries (ул. Светланская, 45).');
      });
    } else {
      removePanelBtn('btn-enter-wb-pvz');
    }

    // Внутри ПВЗ Wildberries: кнопки «Получить заказ» и «Выйти на улицу»
    if (loc === 'wb_pvz') {
      createPanelBtn('btn-wb-claim', '📦', 'Выдача ВБ', '#e879f9', window.openWbPvzTerminal);
      createPanelBtn('btn-wb-app-pvz', '🛍️', 'Сайт ВБ', '#a855f7', function() { window.openWbMarketplace('catalog'); });
      createPanelBtn('btn-exit-wb-pvz', '🚪', 'Выйти', '#38bdf8', function() {
        Game.location = 'yard';
        Game.isIndoors = false;
      });
    } else {
      removePanelBtn('btn-wb-claim');
      removePanelBtn('btn-wb-app-pvz');
      removePanelBtn('btn-exit-wb-pvz');
    }
  }, 400);
})();
