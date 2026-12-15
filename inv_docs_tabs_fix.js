// inv_docs_tabs_fix.js — Вкладки «Предметы» / «Документы» в инвентаре + фикс дубля медкарты
(function() {
  if (window._invDocsTabsFixLoaded) return;
  window._invDocsTabsFixLoaded = true;

  window._invActiveTab = 'items'; // 'items' | 'docs'

  const DOC_KEYWORDS = [
    'паспорт', 'трудовая', 'книжка', 'медкарта', 'мед. карта', 'мед.карта',
    'военный билет', 'удостоверение', 'водительское', 'в/у', 'права',
    'стс', 'птс', 'егрн', 'выписка', 'свидетельство', 'договор',
    'диплом', 'лицензия', 'полис', 'осаго', 'каско', 'справка', 'повестка'
  ];

  function isDocumentItem(it) {
    if (!it || typeof it !== 'object') return false;
    if (it.type === 'doc' || it.type === 'document' || it.isDoc) return true;
    const nm = String(it.name || '').toLowerCase();
    return DOC_KEYWORDS.some(k => nm.includes(k));
  }

  function cleanMedCardDuplicates() {
    if (!window.Game || !Array.isArray(Game.items)) return;
    let hasVkb = false;
    Game.items.forEach(it => {
      if (!it) return;
      const nm = String(it.name || '').toLowerCase();
      if (nm.includes('медкарта вкб')) {
        hasVkb = true;
        if (!it.icon || String(it.icon) === 'undefined') {
          it.icon = '🏥';
        }
      }
    });

    if (hasVkb) {
      for (let i = Game.items.length - 1; i >= 0; i--) {
        const it = Game.items[i];
        if (!it) continue;
        const nm = String(it.name || '').trim().toLowerCase();
        if (nm === 'мед. карта' || nm === 'мед.карта') {
          Game.items.splice(i, 1);
          if (Game.invSelIdx >= Game.items.length) {
            Game.invSelIdx = Math.max(0, Game.items.length - 1);
          }
        }
      }
    }
  }

  function applyInventoryTabsFilter() {
    const modal = document.getElementById('modal-layer');
    if (!modal || !modal.innerHTML.includes('Инвентарь и одежда')) return;
    if (!window.Game || !Array.isArray(Game.items)) return;

    cleanMedCardDuplicates();

    // Ищем контейнер сетки предметов в правой части инвентаря
    const grids = Array.from(modal.querySelectorAll('div')).filter(el => {
      const st = window.getComputedStyle(el);
      return st.display === 'grid' && el.children.length > 0 && !el.innerText.includes('Голова');
    });
    const grid = grids[0];
    if (!grid || !grid.parentElement) return;

    // Вставляем панель вкладок над сеткой предметов, если её ещё нет
    let tabBar = document.getElementById('inv-docs-tab-bar');
    if (!tabBar) {
      tabBar = document.createElement('div');
      tabBar.id = 'inv-docs-tab-bar';
      tabBar.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:7px;';
      grid.parentElement.insertBefore(tabBar, grid);
    }

    const docsCount = Game.items.filter(isDocumentItem).length;
    const itemsCount = Game.items.length - docsCount;

    tabBar.innerHTML = `
      <button id="tab-inv-items" style="padding:6px 8px;border-radius:7px;border:1px solid ${window._invActiveTab==='items'?'#38bdf8':'#334155'};
        background:${window._invActiveTab==='items'?'#0369a1':'#0f172a'};color:#fff;font-size:12px;font-weight:bold;cursor:pointer;">
        🎒 Предметы (${itemsCount})
      </button>
      <button id="tab-inv-docs" style="padding:6px 8px;border-radius:7px;border:1px solid ${window._invActiveTab==='docs'?'#38bdf8':'#334155'};
        background:${window._invActiveTab==='docs'?'#0369a1':'#0f172a'};color:#fff;font-size:12px;font-weight:bold;cursor:pointer;">
        📄 Документы (${docsCount})
      </button>
    `;

    document.getElementById('tab-inv-items').onclick = function(e) {
      e.stopPropagation();
      window._invActiveTab = 'items';
      selectFirstMatchingItem(false);
      applyInventoryTabsFilter();
    };
    document.getElementById('tab-inv-docs').onclick = function(e) {
      e.stopPropagation();
      window._invActiveTab = 'docs';
      selectFirstMatchingItem(true);
      applyInventoryTabsFilter();
    };

    filterGridCards(grid);
  }


  function selectFirstMatchingItem(wantDoc) {
    if (!window.Game || !Array.isArray(Game.items)) return;
    const idx = Game.items.findIndex(it => isDocumentItem(it) === wantDoc);
    if (idx !== -1) {
      Game.invSelIdx = idx;
      if (typeof Game.renderInventory === 'function' && !Game.renderInventory._inTabSync) {
        Game.renderInventory._inTabSync = true;
        try { Game.renderInventory(); } catch (e) {}
        Game.renderInventory._inTabSync = false;
      }
    }
  }

  function filterGridCards(grid) {
    const cards = Array.from(grid.children);
    const wantDoc = (window._invActiveTab === 'docs');

    cards.forEach((card, idx) => {
      const it = Game.items[idx];
      if (!it) {
        card.style.display = 'none';
        return;
      }
      // Исправляем текст undefined прямо в DOM карточки медкарты, если он успел отрендериться
      if (card.innerHTML.includes('>undefined<')) {
        card.innerHTML = card.innerHTML.replace('>undefined<', '>🏥<');
      }
      const match = (isDocumentItem(it) === wantDoc);
      card.style.display = match ? '' : 'none';
    });
  }

  setInterval(function() {
    if (!window.Game) return;
    cleanMedCardDuplicates();
    applyInventoryTabsFilter();
  }, 180);
})();

