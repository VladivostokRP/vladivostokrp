// inv_docs_tabs_fix.js — Вкладки инвентаря + запуск Ноутбуков/Планшетов/ПК/Блокнота/Медкарты + анти-дубль (v6)
(function() {
  if (window._invDocsTabsFixV6Loaded) return;
  window._invDocsTabsFixV6Loaded = true;

  window._invActiveTab = 'items';
  let lastKnownItemsLen = 0;
  let lastAddedSig = '';
  let lastAddedAt = 0;

  const DOC_KEYWORDS = [
    'паспорт', 'трудовая', 'книжка', 'медкарта', 'мед. карта', 'мед.карта',
    'военный билет', 'удостоверение', 'водительское', 'в/у', 'права',
    'стс', 'птс', 'егрн', 'выписка', 'свидетельство', 'договор',
    'диплом', 'лицензия', 'полис', 'осаго', 'каско', 'справка', 'повестка'
  ];

  function deduplicateRecentItems() {
    if (!window.Game || !Array.isArray(Game.items)) return;
    const now = Date.now();
    const curLen = Game.items.length;

    if (curLen > lastKnownItemsLen) {
      // Проверяем последние добавленные элементы на мгновенный дубль
      for (let i = Game.items.length - 1; i >= 1; i--) {
        const a = Game.items[i];
        const b = Game.items[i - 1];
        if (a && b && a.name === b.name && a.type === b.type && a.type !== 'doc') {
          const sig = a.name + '|' + a.type;
          if (sig === lastAddedSig && (now - lastAddedAt) < 2500) {
            Game.items.splice(i, 1);
          } else {
            lastAddedSig = sig;
            lastAddedAt = now;
            // Если оба пришли в одном вызове (i === curLen - 1 и curLen - lastKnownItemsLen >= 2)
            if (curLen - lastKnownItemsLen >= 2) {
              Game.items.splice(i, 1);
            }
          }
        }
      }
    }
    lastKnownItemsLen = Game.items.length;
  }

  function isDocText(text) {
    const nm = String(text || '').toLowerCase();
    return DOC_KEYWORDS.some(k => nm.includes(k));
  }

  function isDocumentItem(it) {
    if (!it || typeof it !== 'object') return false;
    if (it.type === 'doc' || it.type === 'document' || it.isDoc) return true;
    return isDocText(it.name);
  }
  window.openUniversalLaptopModal = function(item) {
    const title = (item && item.name) || 'Ноутбук';
    const bat = Math.round(Game.laptopBattery !== undefined ? Game.laptopBattery : 100);
    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:linear-gradient(135deg,#0f172a,#1e293b);padding:12px;border-radius:12px;border:2px solid #38bdf8;width:420px;max-width:95vw;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:7px;margin-bottom:9px;">
          <div>
            <div style="font-weight:900;font-size:14px;color:#38bdf8;">💻 ${title}</div>
            <div style="font-size:10px;color:#94a3b8;">Wi-Fi Владивосток • Заряд батареи: <b style="color:#4ade80;">${bat}%</b></div>
          </div>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          <button onclick="if(window.openWbMarketplace)window.openWbMarketplace('catalog');" style="padding:10px 4px;border-radius:8px;border:none;background:#7e22ce;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🟣 Wildberries</button>
          <button onclick="if(window.openFarpostSellPortal)window.openFarpostSellPortal();" style="padding:10px 4px;border-radius:8px;border:none;background:#ea580c;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🟠 Фарпост</button>
          <button onclick="if(window.openStroy25App)window.openStroy25App('builders');" style="padding:10px 4px;border-radius:8px;border:none;background:#d97706;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🏗️ Строй25.рф</button>
          <button onclick="if(Game.openPhone){Game.openPhone(true);if(Game.setPhoneScreen)Game.setPhoneScreen('bank');}" style="padding:10px 4px;border-radius:8px;border:none;background:#1d4ed8;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">💳 ДВБанк Онлайн</button>
          <button onclick="if(Game.openPhone){Game.openPhone(true);if(Game.setPhoneScreen)Game.setPhoneScreen('gosuslugi','docs');}" style="padding:10px 4px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🏛️ Госуслуги</button>
          <button onclick="if(Game.openPhone){Game.openPhone(true);if(Game.setPhoneScreen)Game.setPhoneScreen('rzd');}" style="padding:10px 4px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🚆 РЖД Билеты</button>
        </div>
      </div>
    `);
  };

  window.openVkbMedCardModal = function() {
    const mc = (Game.medCommission && typeof Game.medCommission === 'object') ? Game.medCommission : {};
    const passDate = mc.passedDate || 'Актуальна (действительна 1 год)';
    const vision = mc.visionResult || '1.0 / 1.0 (Окулист: Годен)';
    const therapist = mc.therapistResult || 'Терапевт: Противопоказаний нет';
    const healthNow = Math.round(Game.health || 100);
    const coldStatus = (Game.hasCold || Game.illness) ? '⚠️ Выявлены симптомы ОРВИ' : '✅ Здоров';

    Game.openModal(`
      <div style="font-family:sans-serif;color:#0f172a;background:linear-gradient(135deg,#f8fafc,#e0f2fe);padding:14px;border-radius:12px;border:2px solid #0284c7;width:390px;max-width:95vw;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0284c7;padding-bottom:6px;margin-bottom:8px;">
          <div>
            <div style="font-size:10px;font-weight:bold;color:#0369a1;">МИНЗДРАВ ПРИМОРСКОГО КРАЯ • КГБУЗ «ВКБ №1»</div>
            <div style="font-size:15px;font-weight:900;">🏥 МЕДИЦИНСКАЯ КАРТА № 125-0482</div>
          </div>
          <button onclick="Game.openInventory()" style="padding:4px 9px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="font-size:12px;line-height:1.55;background:#ffffff;padding:9px;border-radius:8px;border:1px solid #bae6fd;">
          <div><b>Пациент:</b> Барбарис Дёса Григорьевич</div>
          <div><b>Дата рождения:</b> 31.05.2006 (г. Владивосток)</div>
          <div><b>Медкомиссия:</b> <span style="color:#16a34a;font-weight:bold;">Пройдена (${passDate})</span></div>
          <div><b>Окулист:</b> ${vision} • <b>Терапевт:</b> ${therapist}</div>
          <div><b>Состояние:</b> Здоровье ${healthNow}% • ${coldStatus}</div>
        </div>
      </div>
    `);
  };
  function hookAllDevicesAndDocs() {
    if (!window.Game || !Array.isArray(Game.items)) return;

    // Очистка дубля медкарты и иконки
    let hasVkb = false;
    Game.items.forEach(it => {
      if (it && String(it.name || '').toLowerCase().includes('медкарта вкб')) {
        hasVkb = true;
        if (!it.icon || String(it.icon) === 'undefined') it.icon = '🏥';
      }
    });
    if (hasVkb) {
      for (let i = Game.items.length - 1; i >= 0; i--) {
        const nm = String((Game.items[i] && Game.items[i].name) || '').trim().toLowerCase();
        if (nm === 'мед. карта' || nm === 'мед.карта') Game.items.splice(i, 1);
      }
    }

    if (typeof Game.useSelectedItem === 'function' && !Game.useSelectedItem._allTechHooked) {
      const origUse = Game.useSelectedItem;
      Game.useSelectedItem = function() {
        const it = Game.items[Game.invSelIdx || 0];
        if (it) {
          const nm = String(it.name || '').toLowerCase();
          if (nm.includes('медкарта')) { window.openVkbMedCardModal(); return; }
          if (it.type === 'notepad' || nm.includes('блокнот')) {
            if (typeof window.openNotepadModal === 'function') window.openNotepadModal();
            return;
          }
          if (it.type === 'tablet' || nm.includes('планшет') || nm.includes('ipad') || nm.includes('galaxy tab')) {
            if (typeof window.openTabletInterface === 'function') window.openTabletInterface(it);
            return;
          }
          if (it.type === 'laptop' || nm.includes('ноутбук') || nm.includes('macbook') || nm.includes('asus') || nm.includes('lenovo')) {
            window.openUniversalLaptopModal(it);
            return;
          }
          if (it.type === 'home_pc' || nm.includes('домашний пк') || nm.includes('офисный пк') || nm.includes('игровой пк')) {
            const loc = Game.location || '';
            const atHome = loc === 'apartment' || loc === 'custom_house' || loc.startsWith('house_') || Game.inOwnHouse;
            if (!atHome) { Game.notify('🏠 Домашний ПК можно установить ТОЛЬКО в квартире или построенном доме!'); return; }
            Game.techState = Game.techState || {};
            if (Game.techState.installedPc) { Game.notify('🖥️ ПК уже стоит в комнате! Подойдите к столу.'); return; }
            const c = document.querySelector('canvas');
            const px = typeof Game.x === 'number' && Game.x > 0 ? Game.x : (c ? Math.round(c.width * 0.62) : 450);
            Game.techState.installedPc = { name: it.name, pcTier: nm.includes('игровой') ? 'gaming' : 'office', hashRate: nm.includes('игровой') ? 85 : 20, x: px, loc };
            Game.items.splice(Game.invSelIdx || 0, 1);
            Game.notify('🖥️ ПК установлен! Подойдите к столу — справа появится кнопка «ПК».');
            Game.closeModal();
            return;
          }
        }
        return origUse.apply(this, arguments);
      };
      Game.useSelectedItem._allTechHooked = true;
    }
  }

  function applyInventoryTabsFilter() {
    const modal = document.getElementById('modal-layer');
    if (!modal || !modal.innerHTML.includes('Инвентарь и одежда')) return;
    const grids = Array.from(modal.querySelectorAll('div')).filter(el => el.id !== 'inv-docs-tab-bar' && window.getComputedStyle(el).display === 'grid' && el.children.length >= 2 && !el.innerText.includes('Голова'));
    const grid = grids[0];
    if (!grid || !grid.parentElement) return;

    let tabBar = document.getElementById('inv-docs-tab-bar');
    if (!tabBar) {
      tabBar = document.createElement('div');
      tabBar.id = 'inv-docs-tab-bar';
      tabBar.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:7px;flex-shrink:0;';
      grid.parentElement.insertBefore(tabBar, grid);
    }

    const docsCount = Game.items.filter(isDocumentItem).length;
    const itemsCount = Game.items.length - docsCount;
    tabBar.innerHTML = `
      <button type="button" id="tab-inv-items" style="padding:6px 8px;border-radius:7px;border:1px solid ${window._invActiveTab==='items'?'#38bdf8':'#334155'};background:${window._invActiveTab==='items'?'#0369a1':'#0f172a'};color:#fff;font-size:12px;font-weight:bold;cursor:pointer;">🎒 Предметы (${itemsCount})</button>
      <button type="button" id="tab-inv-docs" style="padding:6px 8px;border-radius:7px;border:1px solid ${window._invActiveTab==='docs'?'#38bdf8':'#334155'};background:${window._invActiveTab==='docs'?'#0369a1':'#0f172a'};color:#fff;font-size:12px;font-weight:bold;cursor:pointer;">📄 Документы (${docsCount})</button>
    `;

    document.getElementById('tab-inv-items').onclick = e => { e.stopPropagation(); window._invActiveTab = 'items'; const idx = Game.items.findIndex(it => !isDocumentItem(it)); if (idx !== -1) Game.invSelIdx = idx; filterGridCards(grid); };
    document.getElementById('tab-inv-docs').onclick = e => { e.stopPropagation(); window._invActiveTab = 'docs'; const idx = Game.items.findIndex(it => isDocumentItem(it)); if (idx !== -1) Game.invSelIdx = idx; filterGridCards(grid); };
    filterGridCards(grid);
  }

  function filterGridCards(grid) {
    const wantDoc = (window._invActiveTab === 'docs');
    Array.from(grid.children).forEach(card => {
      if (card.innerHTML.includes('>undefined<')) card.innerHTML = card.innerHTML.replace('>undefined<', '>🏥<');
      card.style.display = (isDocText(card.innerText || card.textContent || '') === wantDoc) ? '' : 'none';
    });
  }

  setInterval(function() {
    if (!window.Game) return;
    deduplicateRecentItems();
    hookAllDevicesAndDocs();
    applyInventoryTabsFilter();
  }, 150);
})();
