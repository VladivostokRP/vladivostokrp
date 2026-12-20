window.VL_MOVEMENT_25D = {
  depthOffset: 0, // смещение по оси Y от базовой линии тротуара/пола (- вверх, + вниз)
  lastLocation: '',
  hitCooldown: 0,

  getBoundsForLocation: function(loc, w, h) {
    // Ограничения по глубине (minY — стена/ограждение, maxY — нижний край улицы/пола)
    if (VL_WORLD.isIndoors()) {
      return { minDy: -16, maxDy: Math.round(h * 0.21) };
    }
    if (loc === 'svetlanskaya_street') {
      // От цоколя пятиэтажки через тротуар и дорогу до двора снизу
      return { minDy: -12, maxDy: Math.round(h * 0.36) };
    }
    if (loc === 'jak_autosalon_street') {
      // От бордюра автосалона через парковку до шоссе Владивосток — Артём
      return { minDy: -10, maxDy: Math.round(h * 0.37) };
    }
    if (['sto_street', 'azs_wash_street', 'autorynok_street', 'impound_street', 'artem_bus_station'].includes(loc)) {
      return { minDy: -12, maxDy: Math.round(h * 0.32) };
    }
    // Стандартные улицы (Вокзал, Больница, УМВД, ДВБанк/PLAZMA, Автошкола)
    return { minDy: -12, maxDy: Math.round(h * 0.30) };
  },

  checkWallObstacles: function(loc, nextX, nextDy, w, h) {
    // Препятствия внутри конкретных локаций (ограждения, стойки, заборы)
    if (loc === 'autoschool_street') {
      const bw = Math.min(480, w * 0.52);
      const fenceStart = 26 + bw + 20;
      if (nextX > fenceStart && nextDy < 2) return true; // забор автодрома
    }
    if (loc === 'impound_street') {
      if (nextX > 240 && nextDy < 4) return true; // ограждение с колючей проволокой штраф-стоянки
    }
    if (loc === 'station_platform_1') {
      if (nextDy < -6) return true; // пути и корпус поезда на платформе
    }
    return false;
  },
  updateDepthMovement: function(w, h) {
    const p = VL_STATE.player;
    const loc = VL_STATE.location || '';

    if (this.lastLocation !== loc) {
      this.lastLocation = loc;
      this.depthOffset = 0;
    }
    if (this.hitCooldown > 0) this.hitCooldown--;

    // Не двигаем пешего персонажа, если открыто меню, телефон, салон автобуса или игрок за рулём
    const locked = p.isUnconscious ||
      VL_STATE.ui.activeModal ||
      (window.VL_DOCS && VL_DOCS.isOpen) ||
      (window.VL_UI && VL_UI.shopPromptOpen) ||
      (window.VL_TAXI && (VL_TAXI.promptOpen || VL_TAXI.menuOpen)) ||
      (window.VL_LTS_FX && VL_LTS_FX.isDrivingStreet) ||
      (window.VL_LTS_HIGHWAY && VL_LTS_HIGHWAY.active);

    if (locked) return;

    const up = VL_UI.keys['KeyW'] || VL_UI.keys['ArrowUp'];
    const down = VL_UI.keys['KeyS'] || VL_UI.keys['ArrowDown'];
    if (!up && !down) return;

    const spdY = p.isCrouching ? 1.1 : (p.isRunning && VL_STATE.stats.energy > 2 ? 2.8 : 1.75);
    const bounds = this.getBoundsForLocation(loc, w, h);
    let nextDy = this.depthOffset + (up ? -spdY : spdY);
    nextDy = Math.max(bounds.minDy, Math.min(bounds.maxDy, nextDy));

    if (!this.checkWallObstacles(loc, p.x, nextDy, w, h)) {
      this.depthOffset = nextDy;
      p.walkFrame += p.isRunning ? 0.22 : 0.14;
      p.activeAnim = null;
      VL_STATE.isSitting = false;
      if (VL_STATE.isLying) VL_STATE.isLying = false;
    }
  },

  checkTrafficHitPlayer: function(playerY, h) {
    if (VL_WORLD.isIndoors()) return;
    if (VL_STATE.player.isUnconscious) return;
    if (window.VL_LTS_FX && VL_LTS_FX.isDrivingStreet) return;
    if (this.hitCooldown > 0 || !window.VL_SCENE || !Array.isArray(VL_SCENE.cars)) return;

    const loc = VL_STATE.location || '';
    const roadY = loc === 'svetlanskaya_street' ? h * 0.56 + 42 : h - 78;
    const px = VL_STATE.player.x;

    // На Светланской по дороге едет 1 машина (slice(0, 1)), на остальных улицах — весь поток
    const activeCars = loc === 'svetlanskaya_street' ? VL_SCENE.cars.slice(0, 1) : VL_SCENE.cars;

    for (let i = 0; i < activeCars.length; i++) {
      const c = activeCars[i];
      const len = c.type === 'bus' ? 132 : 96;
      const laneY = (loc === 'svetlanskaya_street' ? roadY - 10 : roadY) + (c.dir === 1 ? 42 : 8) + 22;

      const hitX = px > c.x - 10 && px < c.x + len + 10;
      const hitY = Math.abs(playerY - laneY) < 18;

      if (hitX && hitY) {
        this.hitCooldown = 90;
        this.depthOffset = 0; // возвращаем на тротуар для последующей реанимации
        VL_STATE.stats.hp = 0;
        VL_STATE.player.isUnconscious = true;
        VL_STATE.player.activeAnim = null;
        VL_STATE.ui.activeModal = null;
        if (window.VL_UI) {
          VL_UI.renderModals();
          VL_UI.showToast('Вас сбил автомобиль на проезжей части! Вы потеряли сознание (0 HP).');
        }
        break;
      }
    }
  }
};
(function() {
  if (!window.VL_CHAR) return;

  // Перехватываем VL_CHAR.drawPerson (внутренний вызов отрисовки персонажа) для 2.5D-смещения по глубине и проверки ДТП
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, groundY, scale) {
    const w = window.innerWidth, h = window.innerHeight;
    VL_MOVEMENT_25D.updateDepthMovement(w, h);

    const dy = VL_MOVEMENT_25D.depthOffset || 0;
    const finalY = groundY + dy;
    // Лёгкое перспективное масштабирование по глубине (±8%)
    const perspScale = scale * (1 + dy * 0.0007);

    VL_MOVEMENT_25D.checkTrafficHitPlayer(finalY, h);
    origDrawPerson(ctx, x, finalY, perspScale);
  };

  // При нажатии «В больницу» или «Адреналин» гарантируем, что персонаж стоит на безопасном тротуаре
  if (window.VL_UI) {
    const origHosp = VL_UI.reviveHospital.bind(VL_UI);
    VL_UI.reviveHospital = function() {
      VL_MOVEMENT_25D.depthOffset = 0;
      origHosp();
    };
    const origAdr = VL_UI.reviveAdrenaline.bind(VL_UI);
    VL_UI.reviveAdrenaline = function() {
      VL_MOVEMENT_25D.depthOffset = 0;
      origAdr();
    };
  }
})();
