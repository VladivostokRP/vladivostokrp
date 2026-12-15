(function() {
  // 1. Фикс кнопки РЖД в Телефоне
  setInterval(() => {
    const modal = document.getElementById('modal-layer');
    if (!modal || !modal.innerHTML || document.getElementById('phone-app-rzd')) return;
    const divs = modal.querySelectorAll('div');
    for (let i = 0; i < divs.length; i++) {
      const d = divs[i];
      if (d.children.length >= 6 && d.textContent.includes('ДВБанк') && d.textContent.includes('Будильник')) {
        const it = document.createElement('div');
        it.id = 'phone-app-rzd';
        it.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;';
        it.innerHTML = '<div style="width:48px;height:48px;border-radius:13px;background:#dc2626;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;">р/д</div><div style="font-size:10px;font-weight:600;">РЖД</div>';
        it.onclick = () => {
          const screenBox = d.parentElement;
          if (!screenBox || !Game.buildRzdAppHTML) return;
          screenBox.innerHTML = '<div id="rzd-app-container" style="padding:4px;overflow-y:auto;height:100%;">' + Game.buildRzdAppHTML() + '</div>';
        };
        d.appendChild(it);
        break;
      }
    }
  }, 200);

  // 2. Фикс кнопки РЖД в Ноутбуке VladOS 11
  setInterval(() => {
    const modal = document.getElementById('modal-layer');
    if (!modal || !modal.innerHTML || document.getElementById('pc-app-rzd')) return;
    if (!modal.textContent.includes('VladOS 11')) return;
    const desk = modal.querySelector('div > div:first-child > div:first-child');
    if (!desk) return;

    const ic = document.createElement('div');
    ic.id = 'pc-app-rzd';
    ic.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;padding:5px 3px;border-radius:8px;background:rgba(15,23,42,0.5);border:1px solid transparent;';
    ic.innerHTML = '<div style="font-size:20px;">🚆</div><div style="font-size:9.5px;font-weight:700;text-align:center;line-height:1.1;">ОАО РЖД</div>';
    ic.onclick = () => {
      const win = modal.querySelector('div > div:first-child > div:last-child');
      if (!win || !Game.buildRzdAppHTML) return;
      win.innerHTML = `<div style="flex:1;background:#111827;border:1.5px solid #dc2626;border-radius:10px;display:flex;flex-direction:column;overflow:hidden;">
        <div style="background:#dc2626;color:#fff;padding:7px 12px;font-weight:800;font-size:13px;display:flex;justify-content:space-between;align-items:center;">
          <span>🚆 ОАО «РЖД» • Портал сотрудника</span>
          <button onclick="Game.openLaptop(null)" style="background:rgba(0,0,0,0.35);color:#fff;border:none;border-radius:4px;padding:2px 8px;cursor:pointer;font-weight:bold;">✕</button>
        </div>
        <div id="rzd-app-container" data-laptop="1" style="flex:1;overflow-y:auto;padding:10px;">${Game.buildRzdAppHTML()}</div>
      </div>`;
    };
    desk.appendChild(ic);
  }, 200);
})();
