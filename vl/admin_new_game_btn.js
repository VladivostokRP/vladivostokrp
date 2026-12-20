window.VL_ADMIN_NEWGAME = {
  confirmStep: false,

  triggerReset: function() {
    this.confirmStep = false;
    if (window.VL_AUTOSAVE && typeof VL_AUTOSAVE.resetSave === 'function') {
      VL_AUTOSAVE.resetSave();
    } else {
      try {
        localStorage.removeItem('vladivostok_online_2d_save_v1');
      } catch (e) {}
      location.reload();
    }
  }
};

(function() {
  if (!window.VL_PHONE) return;

  const origRender = VL_PHONE.render.bind(VL_PHONE);
  VL_PHONE.render = function() {
    origRender();
    if (!this.isOpen || this.activeApp !== 'admin') return;

    const scr = document.getElementById('vl-phone-screen');
    const list = scr ? scr.querySelector('.ph-list') : null;
    if (!list || document.getElementById('adm-new-game-card')) return;

    const cardHtml = `
      <div id="adm-new-game-card" class="ph-card col" style="border:1px solid #EF4444;background:rgba(127,29,29,0.45);margin-top:4px">
        <b style="color:#FCA5A5">Полный сброс прогресса</b>
        <small style="color:#FECACA">Удаляет автосохранение и возвращает игру в исходное состояние (Вокзал, 01.01.2026).</small>
        ${!VL_ADMIN_NEWGAME.confirmStep ? `
          <button class="ph-btn-red" style="margin-top:6px;letter-spacing:0.5px" onclick="VL_ADMIN_NEWGAME.confirmStep=true;VL_PHONE.render()">НОВАЯ ИГРА</button>
        ` : `
          <div style="display:flex;gap:6px;margin-top:6px">
            <button class="ph-sm-red" style="flex:1;padding:7px;font-weight:800" onclick="VL_ADMIN_NEWGAME.triggerReset()">Подтвердить сброс</button>
            <button class="ph-sm-gray" style="flex:1;padding:7px;font-weight:700" onclick="VL_ADMIN_NEWGAME.confirmStep=false;VL_PHONE.render()">Отмена</button>
          </div>
        `}
      </div>`;

    list.insertAdjacentHTML('beforeend', cardHtml);
  };
})();
