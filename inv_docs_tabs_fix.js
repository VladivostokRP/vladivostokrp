// inv_docs_tabs_fix.js — Вкладки «Предметы» / «Документы» в инвентаре (v2, точный фильтр по карточкам)
(function() {
  if (window._invDocsTabsFixV2Loaded) return;
  window._invDocsTabsFixV2Loaded = true;

  window._invActiveTab = 'items'; // 'items' | 'docs'

  const DOC_KEYWORDS = [
    'паспорт', 'трудовая', 'книжка', 'медкарта', 'мед. карта', 'мед.карта',
    'военный билет', 'удостоверение', 'водительское', 'в/у', 'права',
    'стс', 'птс', 'егрн', 'выписка', 'свидетельство', 'договор',
    'диплом', 'лицензия', 'полис', 'осаго', 'каско', 'справка', 'повестка'
  ];

  function isDocText(text) {
    const nm = String(text || '').toLowerCase();
    return DOC_KEYWORDS.some(k => nm.includes(k));
  }

  function isDocumentItem(it) {
    if (!it || typeof it !== 'object') return false;
    if (it.type === 'doc' || it.type === 'document' || it.isDoc) return true;
    return isDocText(it.name);
  }

  function cleanMedCardDuplicates() {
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
  }
  function findInventoryGrid(modal) {
    const grids = Array.from(modal.querySelectorAll('div')).filter(el => {
      if (el.id === 'inv-docs-tab-bar') return false;
      const st = window.getComputedStyle(el);
      return st.display === 'grid' && el.children.length >= 2 && !el.innerText.includes('Голова');
    });
    return grids[0] || null;
  }

  function applyInventoryTabsFilter() {
    const modal = document.getElementById('modal-layer');
    if (!modal || !modal.innerHTML.includes('Инвентарь и одежда')) return;
    if (!window.Game || !Array.isArray(Game.items)) return;

    cleanMedCardDuplicates();

    const grid = findInventoryGrid(modal);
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
      selectFirstMatchingItem(false);
      filterGridCards(grid);
    };
    document.getElementById('tab-inv-docs').onclick = function(e) {
      e.stopPropagation();
      window._invActiveTab = 'docs';
      selectFirstMatchingItem(true);
      filterGridCards(grid);
    };

    filterGridCards(grid);
  }
  function selectFirstMatchingItem(wantDoc) {
    if (!window.Game || !Array.isArray(Game.items)) return;
    const idx = Game.items.findIndex(it => isDocumentItem(it) === wantDoc);
    if (idx !== -1) {
      Game.invSelIdx = idx;
    }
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
    cleanMedCardDuplicates();
    applyInventoryTabsFilter();
  }, 150);
})();
