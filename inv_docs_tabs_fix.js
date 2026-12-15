// inv_docs_tabs_fix.js — Вкладки «Предметы» / «Документы» + несбрасываемый анти-дубль покупок + Медкарта ВКБ №1 (v5)
(function() {
  if (window._invDocsTabsFixV5Loaded) return;
  window._invDocsTabsFixV5Loaded = true;

  window._invActiveTab = 'items';

  const DOC_KEYWORDS = [
    'паспорт', 'трудовая', 'книжка', 'медкарта', 'мед. карта', 'мед.карта',
    'военный билет', 'удостоверение', 'водительское', 'в/у', 'права',
    'стс', 'птс', 'егрн', 'выписка', 'свидетельство', 'договор',
    'диплом', 'лицензия', 'полис', 'осаго', 'каско', 'справка', 'повестка'
  ];

  let lastItemSig = '';
  let lastItemTime = 0;

  // Перехватываем push на прототипе, чтобы он работал даже после Game.items = d.items в save_system.js
  if (!Array.prototype._vladiItemsHooked) {
    const origArrayPush = Array.prototype.push;
    Array.prototype.push = function() {
      if (window.Game && this === Game.items && arguments.length > 0) {
        const now = Date.now();
        const allowed = [];
        for (let i = 0; i < arguments.length; i++) {
          const it = arguments[i];
          if (it && typeof it === 'object') {
            const sig = String(it.name || '').trim().toLowerCase() + '|' + String(it.type || '');
            if (sig && sig === lastItemSig && (now - lastItemTime) < 2000) {
              continue; // Блокируем любой дубль при покупке в течение 2 секунд
            }
            lastItemSig = sig;
            lastItemTime = now;
          }
          allowed.push(it);
        }
        if (!allowed.length) return this.length;
        return origArrayPush.apply(this, allowed);
      }
      return origArrayPush.apply(this, arguments);
    };
    Array.prototype._vladiItemsHooked = true;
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

  function isDocText(text) {
    const nm = String(text || '').toLowerCase();
    return DOC_KEYWORDS.some(k => nm.includes(k));
  }

  function isDocumentItem(it) {
    if (!it || typeof it !== 'object') return false;
    if (it.type === 'doc' || it.type === 'document' || it.isDoc) return true;
    return isDocText(it.name);
  }
  window.openVkbMedCardModal = function() {
    const mc = (Game.medCommission && typeof Game.medCommission === 'object') ? Game.medCommission : {};
    const passDate = mc.passedDate || 'Актуальна (действительна 1 год)';
    const vision = mc.visionResult || '1.0 / 1.0 (Окулист: Годен)';
    const therapist = mc.therapistResult || 'Терапевт: Противопоказаний нет';
    const healthNow = Math.round(Game.health || 100);
    const coldStatus = (Game.hasCold || Game.illness) ? '⚠️ Выявлены симптомы ОРВИ / простуды' : '✅ Здоров (инфекций не выявлено)';

    Game.openModal(`
      <div style="font-family:sans-serif;color:#0f172a;background:linear-gradient(135deg,#f8fafc,#e0f2fe);padding:14px;border-radius:12px;border:2px solid #0284c7;width:390px;max-width:95vw;box-shadow:0 10px 25px rgba(0,0,0,0.4);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0284c7;padding-bottom:6px;margin-bottom:8px;">
          <div>
            <div style="font-size:10px;font-weight:bold;color:#0369a1;">МИНЗДРАВ ПРИМОРСКОГО КРАЯ • КГБУЗ «ВКБ №1»</div>
            <div style="font-size:15px;font-weight:900;color:#0f172a;">🏥 МЕДИЦИНСКАЯ КАРТА № 125-0482</div>
          </div>
          <button onclick="Game.openInventory()" style="padding:4px 9px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="font-size:12px;line-height:1.55;background:#ffffff;padding:9px;border-radius:8px;border:1px solid #bae6fd;">
          <div><b>Пациент:</b> Барбарис Дёса Григорьевич</div>
          <div><b>Дата рождения:</b> 31.05.2006 (г. Владивосток)</div>
          <div><b>Медкомиссия:</b> <span style="color:#16a34a;font-weight:bold;">Пройдена (${passDate})</span></div>
          <div><b>Заключение окулиста:</b> ${vision}</div>
          <div><b>Заключение терапевта:</b> ${therapist}</div>
          <div><b>Текущее состояние:</b> Здоровье ${healthNow}% • ${coldStatus}</div>
        </div>
        <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#0369a1;">
          <span>🔵 Круглая печать: КГБУЗ «ВКБ №1 г. Владивостока»</span>
          <b>Годен</b>
        </div>
      </div>
    `);
  };

  function hookMedCardAndRenderDoc() {
    if (!window.Game || !Array.isArray(Game.items)) return;
    let hasVkb = false;
    Game.items.forEach(it => {
      if (!it) return;
      if (String(it.name || '').toLowerCase().includes('медкарта вкб')) {
        hasVkb = true;
        if (!it.icon || String(it.icon) === 'undefined') it.icon = '🏥';
      }
    });
    if (hasVkb) {
      for (let i = Game.items.length - 1; i >= 0; i--) {
        const nm = String((Game.items[i] && Game.items[i].name) || '').trim().toLowerCase();
        if (nm === 'мед. карта' || nm === 'мед.карта') {
          Game.items.splice(i, 1);
          if (Game.invSelIdx >= Game.items.length) Game.invSelIdx = Math.max(0, Game.items.length - 1);
        }
      }
    }
    if (typeof Game.renderDocument === 'function' && !Game.renderDocument._vkbDocHooked) {
      const origRenderDoc = Game.renderDocument;
      Game.renderDocument = function(docId) {
        const idStr = String(docId || '').toLowerCase();
        const cur = Game.items[Game.invSelIdx || 0];
        const curName = String((cur && cur.name) || '').toLowerCase();
        if (idStr.includes('med') || curName.includes('медкарта')) {
          window.openVkbMedCardModal();
          return;
        }
        return origRenderDoc.apply(this, arguments);
      };
      Game.renderDocument._vkbDocHooked = true;
    }
  }
  function applyInventoryTabsFilter() {
    const modal = document.getElementById('modal-layer');
    if (!modal || !modal.innerHTML.includes('Инвентарь и одежда')) return;
    if (!window.Game || !Array.isArray(Game.items)) return;

    const grids = Array.from(modal.querySelectorAll('div')).filter(el => {
      if (el.id === 'inv-docs-tab-bar') return false;
      const st = window.getComputedStyle(el);
      return st.display === 'grid' && el.children.length >= 2 && !el.innerText.includes('Голова');
    });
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
      <button type="button" id="tab-inv-items" style="padding:6px 8px;border-radius:7px;border:1px solid ${window._invActiveTab==='items'?'#38bdf8':'#334155'};
        background:${window._invActiveTab==='items'?'#0369a1':'#0f172a'};color:#fff;font-size:12px;font-weight:bold;cursor:pointer;">
        🎒 Предметы (${itemsCount})
      </button>
      <button type="button" id="tab-inv-docs" style="padding:6px 8px;border-radius:7px;border:1px solid ${window._invActiveTab==='docs'?'#38bdf8':'#334155'};
        background:${window._invActiveTab==='docs'?'#0369a1':'#0f172a'};color:#fff;font-size:12px;font-weight:bold;cursor:pointer;">
        📄 Документы (${docsCount})
      </button>
    `;

    document.getElementById('tab-inv-items').onclick = function(e) {
      e.stopPropagation();
      window._invActiveTab = 'items';
      const idx = Game.items.findIndex(it => !isDocumentItem(it));
      if (idx !== -1) Game.invSelIdx = idx;
      filterGridCards(grid);
    };
    document.getElementById('tab-inv-docs').onclick = function(e) {
      e.stopPropagation();
      window._invActiveTab = 'docs';
      const idx = Game.items.findIndex(it => isDocumentItem(it));
      if (idx !== -1) Game.invSelIdx = idx;
      filterGridCards(grid);
    };

    filterGridCards(grid);
  }

  function filterGridCards(grid) {
    const cards = Array.from(grid.children);
    const wantDoc = (window._invActiveTab === 'docs');

    cards.forEach((card) => {
      if (card.innerHTML.includes('>undefined<')) {
        card.innerHTML = card.innerHTML.replace('>undefined<', '>🏥<');
      }
      const cardText = card.innerText || card.textContent || '';
      const cardIsDoc = isDocText(cardText);
      card.style.display = (cardIsDoc === wantDoc) ? '' : 'none';
    });
  }

  setInterval(function() {
    if (!window.Game) return;
    patchAntiDuplicateEverywhere();
    hookMedCardAndRenderDoc();
    applyInventoryTabsFilter();
  }, 150);
})();
