window.VL_JAK_LOGIC = {
  selectedCat: 'Все марки',
  searchQuery: '',

  ensureState: function() {
    if (!VL_STATE.cars) VL_STATE.cars = [];
    if (VL_STATE.locationNames) {
      Object.assign(VL_STATE.locationNames, {
        jak_autosalon_street: 'Автосалон «JAK» (Трасса Владивосток — Артём)',
        jak_autosalon_interior: 'Автосалон «JAK» • Шоурум'
      });
    }
  },

  buyCar: function(modelId) {
    this.ensureState();
    const m = VL_JAK_CARS.getById(modelId);
    if (!m) return;

    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();

    VL_PHONE.sendBankSms(`Автосалон JAK: ${m.name}`, m.price, () => {
      VL_STATE.cars.push({
        uid: 'car_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        modelId: m.id,
        name: m.name,
        price: m.price,
        color: m.color,
        plate: null,
        toPassed: false,
        kitBought: false
      });
      VL_UI.showToast(`Поздравляем с покупкой ${m.name}! Автомобиль доставлен на парковку перед автосалоном JAK.`);
    });
  },
  renderSalonModal: function() {
    this.ensureState();
    const cats = ['Все марки', 'Компакты и хэтчбеки', 'Универсалы и минивэны', 'Кроссоверы и внедорожники', 'Китайские и новые авто', 'BMW', 'Mercedes-Benz', 'Porsche', 'Range Rover', 'Rolls-Royce', 'Lamborghini'];
    const q = (this.searchQuery || '').toLowerCase().trim();
    const list = VL_JAK_CARS.models.filter(m => {
      if (this.selectedCat !== 'Все марки' && m.cat !== this.selectedCat) return false;
      if (q && m.name.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    return `
      <div class="win-box" style="width:740px;max-height:86vh;display:flex;flex-direction:column">
        <div class="win-head">
          <span>Автосалон «JAK» — Официальный каталог автомобилей (${list.length})</span>
          <button class="win-x" onclick="VL_UI.toggleModal('jak_catalog')">${VL_ICONS.closeX}</button>
        </div>
        <div style="display:flex;gap:8px;margin-bottom:10px">
          <input value="${this.searchQuery}" placeholder="Поиск марки или модели..." oninput="VL_JAK_LOGIC.searchQuery=this.value;VL_UI.renderModals()" style="flex:1;padding:7px 10px;border-radius:8px;border:none;font-size:12px">
          <select onchange="VL_JAK_LOGIC.selectedCat=this.value;VL_UI.renderModals()" style="padding:7px 10px;border-radius:8px;border:none;font-size:12px">
            ${cats.map(c => `<option value="${c}" ${this.selectedCat === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:10px;overflow-y:auto;padding-right:4px;flex:1">
          ${list.map(m => `
            <div style="background:#1E293B;border:1px solid #334155;border-radius:12px;padding:10px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:5px">
              <div>${VL_JAK_CARS.getCarSvgCard(m.id)}</div>
              <div style="font-weight:800;font-size:13px;color:#F8FAFC">${m.name}</div>
              <div style="font-size:10px;color:#94A3B8">${m.cat} • ${m.hp} л.с. • ${m.drive}</div>
              <div style="font-size:14px;font-weight:900;color:#4ADE80;margin-top:2px">${m.price.toLocaleString('ru-RU')} ₽</div>
              <button class="btn-green" style="width:100%;margin-top:4px" onclick="VL_JAK_LOGIC.buyCar('${m.id}')">Купить (СМС ДВБанк)</button>
            </div>
          `).join('')}
        </div>
        <div class="win-foot">
          <span style="margin-right:auto;font-size:11px;color:#94A3B8">После оплаты через СМС автомобиль сразу появится на парковке перед автосалоном.</span>
          <button class="btn-gray" onclick="VL_UI.toggleModal('jak_catalog')">Закрыть</button>
        </div>
      </div>`;
  },
  getNearbyAction: function(w) {
    this.ensureState();
    const loc = VL_STATE.location;
    const px = VL_STATE.player.x;

    if (loc === 'jak_autosalon_street') {
      const bw = Math.min(640, w * 0.68);
      const doorX = 42 + bw * 0.64 + 27;
      if (Math.abs(px - doorX) < 65) {
        return { label: 'Войти в Автосалон «JAK» [E / Enter]', action: () => { VL_STATE.location = 'jak_autosalon_interior'; VL_STATE.player.x = 62; } };
      }
    } else if (loc === 'jak_autosalon_interior') {
      if (Math.abs(px - 61) < 50) {
        return { label: 'Выйти на парковку автосалона [E / Enter]', action: () => { VL_STATE.location = 'jak_autosalon_street'; VL_STATE.player.x = 42 + Math.min(640, w * 0.68) * 0.64 + 27; } };
      }
      const panW = Math.max(360, w - 310);
      const deskX = panW + 36;
      const deskW = Math.max(185, (w - panW) - 64);
      if (Math.abs(px - (deskX + deskW * 0.5)) < 95) {
        return { label: 'Менеджер автосалона «JAK» — Покупка авто [E / Enter]', action: () => { VL_STATE.ui.activeModal = 'jak_catalog'; VL_UI.renderModals(); } };
      }
    }
    return null;
  }
};

(function() {
  VL_JAK_LOGIC.ensureState();

  if (window.VL_WORLD) {
    const origIndoors = VL_WORLD.isIndoors.bind(VL_WORLD);
    VL_WORLD.isIndoors = function() {
      if (VL_STATE.location === 'jak_autosalon_interior') return true;
      return origIndoors();
    };
  }

  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const loc = VL_STATE.location || '';
    const w = window.innerWidth, h = window.innerHeight;
    if (loc.indexOf('jak_autosalon_') === 0 && window.VL_JAK_SCENE) {
      VL_JAK_SCENE.render(ctx, w, h);
    }
    const floorY = loc === 'jak_autosalon_street' ? h * 0.56 + 10 : y;
    origDrawPerson(ctx, x, floorY, scale);
  };

  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    return VL_JAK_LOGIC.getNearbyAction(w) || origInteract(w);
  };

  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    if (VL_STATE.ui.activeModal === 'jak_catalog') {
      document.getElementById('vl-modal-layer').innerHTML = VL_JAK_LOGIC.renderSalonModal();
      return;
    }
    origModals();
  };
})();
