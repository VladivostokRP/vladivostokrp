window.VL_DVFU_LOGIC = {
  activeMenuType: null,

  menus: {
    icecream: {
      title: 'Вагончик «Мороженое Приморья»',
      items: [
        { name: 'Пломбир в вафельном стаканчике', price: 95, sat: 16, en: 5, tempDrop: 10 },
        { name: 'Эскимо в шоколадной глазури', price: 120, sat: 20, en: 6, tempDrop: 12 },
        { name: 'Ягодный сорбет «Уссурийский»', price: 135, sat: 18, en: 8, tempDrop: 14 }
      ]
    },
    coffee: {
      title: 'Вагончик «Кофе и Пян-се»',
      items: [
        { name: 'Дальневосточный Пян-се на пару', price: 140, sat: 38, en: 4, tempDrop: -8 },
        { name: 'Кедровый Раф 0.3 л', price: 190, sat: 15, en: 28, tempDrop: -10 },
        { name: 'Слойка с брусникой и творогом', price: 110, sat: 26, en: 5, tempDrop: 0 }
      ]
    },
    fastfood: {
      title: 'Фудтрак «Бургеры и Шаурма»',
      items: [
        { name: 'Краб-бургер «Владивостокский»', price: 340, sat: 62, en: 6, tempDrop: 0 },
        { name: 'Хот-дог датский на гриле', price: 180, sat: 42, en: 4, tempDrop: -4 },
        { name: 'Лимонад облепиховый 0.5 л', price: 130, sat: 14, en: 16, tempDrop: 8 }
      ]
    }
  },

  buyStreetFood: function(menuType, idx) {
    const m = this.menus[menuType];
    const item = m && m.items[idx];
    if (!item) return;
    VL_STATE.ui.activeModal = null;
    VL_UI.renderModals();

    VL_PHONE.sendBankSms(`${m.title}: ${item.name}`, item.price, () => {
      VL_STATE.stats.satiety = Math.min(100, VL_STATE.stats.satiety + item.sat);
      VL_STATE.stats.energy = Math.min(100, VL_STATE.stats.energy + item.en);
      if (item.tempDrop) {
        VL_STATE.stats.tempEffect = Math.max(0, VL_STATE.stats.tempEffect - Math.abs(item.tempDrop));
      }
      VL_UI.showToast(`Вы купили и съели: ${item.name} (+${item.sat}% сытости, +${item.en}% бодрости)!`);
    });
  },
  renderFoodModal: function() {
    const m = this.menus[this.activeMenuType];
    if (!m) return '';
    return `
      <div class="win-box" style="width:450px">
        <div class="win-head"><span>${m.title}</span><button class="win-x" onclick="VL_UI.toggleModal('dvfu_food_menu')">${VL_ICONS.closeX}</button></div>
        <div class="ph-list">
          ${m.items.map((it, idx) => `
            <div class="ph-card" style="background:#1E293B;padding:10px">
              <div><b>${it.name}</b><br><small style="color:#FACC15">Сытость: +${it.sat}% • Бодрость: +${it.en}%</small></div>
              <button class="btn-green" onclick="VL_DVFU_LOGIC.buyStreetFood('${this.activeMenuType}', ${idx})">${it.price} ₽</button>
            </div>
          `).join('')}
        </div>
        <div class="win-foot"><button class="btn-gray" onclick="VL_UI.toggleModal('dvfu_food_menu')">Отойти</button></div>
      </div>`;
  },

  getNearbyAction: function(w, h) {
    if (VL_STATE.location !== 'dvfu_embankment') return null;
    const wx = VL_DVFU_SCENE.worldPlayerX;
    const dy = (window.VL_MOVEMENT_25D && VL_MOVEMENT_25D.depthOffset) || 0;

    // 1. Проверка близости к вагончикам с мороженым / кофе / фастфудом
    for (let i = 0; i < VL_DVFU_SCENE.foodTrucks.length; i++) {
      const ft = VL_DVFU_SCENE.foodTrucks[i];
      if (Math.abs(wx - ft.worldX) < 82 && dy > 25) {
        return {
          label: `${ft.title} — Открыть меню [E / Enter]`,
          action: () => {
            this.activeMenuType = ft.menuType;
            VL_STATE.ui.activeModal = 'dvfu_food_menu';
            VL_UI.renderModals();
          }
        };
      }
    }

    // 2. Проверка близости к парковым лавочкам вдоль набережной
    for (let i = 0; i < VL_DVFU_SCENE.benchesWorldX.length; i++) {
      const bWx = VL_DVFU_SCENE.benchesWorldX[i];
      if (Math.abs(wx - bWx) < 46 && dy < 35) {
        return {
          label: VL_STATE.isSitting ? 'Встать со скамейки [E / Enter]' : 'Присесть на скамейку с видом на море [E / Enter]',
          action: () => {
            VL_STATE.isSitting = !VL_STATE.isSitting;
            if (VL_STATE.isSitting) {
              VL_DVFU_SCENE.worldPlayerX = bWx;
              VL_STATE.stats.energy = Math.min(100, VL_STATE.stats.energy + 3);
            }
          }
        };
      }
    }
    return null;
  }
};
if (window.VL_TAXI && typeof VL_TAXI.registerDestination === 'function') {
  VL_TAXI.registerDestination(VL_DVFU_SCENE.routeMeta);
}

(function() {
  if (VL_STATE.locationNames) {
    VL_STATE.locationNames.dvfu_embankment = 'Набережная ДВФУ (о. Русский)';
  }

  // Регистрируем автобусную остановку в начале Набережной ДВФУ и добавляем её в Маршрут №15
  if (window.VL_BUS_NETWORK) {
    VL_BUS_NETWORK.registerStop('dvfu_embankment', { title: 'Ост. «Набережная ДВФУ»', xRatio: 0.14 });
    const r15 = VL_BUS_NETWORK.routes.find(r => r.num === '15');
    if (r15 && !r15.stops.includes('dvfu_embankment')) {
      r15.stops.push('dvfu_embankment');
    }
  }

  // Настройка границ 2.5D-передвижения по длинной набережной (нельзя упасть за парапет в воду!)
  if (window.VL_MOVEMENT_25D) {
    const origBounds = VL_MOVEMENT_25D.getBoundsForLocation.bind(VL_MOVEMENT_25D);
    VL_MOVEMENT_25D.getBoundsForLocation = function(loc, w, h) {
      if (loc === 'dvfu_embankment') {
        return { minDy: 0, maxDy: Math.round(h * 0.35) };
      }
      return origBounds(loc, w, h);
    };
  }

  // Мировое горизонтальное движение на 3600 px с плавным переездом камеры
  setInterval(function() {
    if (VL_STATE.location !== 'dvfu_embankment') return;
    const p = VL_STATE.player;
    const locked = p.isUnconscious || VL_STATE.ui.activeModal || (window.VL_DOCS && VL_DOCS.isOpen) || (window.VL_TAXI && (VL_TAXI.promptOpen || VL_TAXI.menuOpen));
    if (locked) return;

    const spd = p.isCrouching ? 1.5 : (p.isRunning && VL_STATE.stats.energy > 2 ? 4.8 : 2.7);
    if (VL_UI.keys['KeyA'] || VL_UI.keys['ArrowLeft']) {
      VL_DVFU_SCENE.worldPlayerX = Math.max(60, VL_DVFU_SCENE.worldPlayerX - spd);
    }
    if (VL_UI.keys['KeyD'] || VL_UI.keys['ArrowRight']) {
      VL_DVFU_SCENE.worldPlayerX = Math.min(VL_DVFU_SCENE.WORLD_WIDTH - 60, VL_DVFU_SCENE.worldPlayerX + spd);
    }
  }, 16);

  // Отрисовка длинной набережной ДВФУ + подсказки и меню вагончиков с едой
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const w = window.innerWidth, h = window.innerHeight;
    if (VL_STATE.location === 'dvfu_embankment') {
      VL_DVFU_SCENE.drawEmbankment(ctx, w, h);
      origDrawPerson(ctx, VL_STATE.player.x, h * 0.56 + 14, scale);
      return;
    }
    origDrawPerson(ctx, x, y, scale);
  };

  const origInteract = VL_UI.getNearbyInteractable.bind(VL_UI);
  VL_UI.getNearbyInteractable = function(w) {
    return VL_DVFU_LOGIC.getNearbyAction(w, window.innerHeight) || origInteract(w);
  };

  const origModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    if (VL_STATE.ui.activeModal === 'dvfu_food_menu') {
      document.getElementById('vl-modal-layer').innerHTML = VL_DVFU_LOGIC.renderFoodModal();
      return;
    }
    origModals();
  };
})();
