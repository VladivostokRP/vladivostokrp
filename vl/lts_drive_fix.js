(function() {
  if (!window.VL_LTS_FX || !window.VL_LTS_HIGHWAY) return;

  // 1. Исправление чёрного экрана: принудительная отрисовка фона любой кастомной локации (JAK, Светланская, Автошкола) даже когда игрок за рулём
  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    const loc = VL_STATE.location || '';
    const w = window.innerWidth, h = window.innerHeight;
    if (VL_LTS_FX.isDrivingStreet) {
      if (loc.indexOf('jak_autosalon_') === 0 && window.VL_JAK_SCENE) VL_JAK_SCENE.render(ctx, w, h);
      else if ((loc === 'svetlanskaya_street' || loc === 'svetlanskaya_entrance' || loc === 'svetlanskaya_pvz') && window.VL_RESIDENTIAL) VL_RESIDENTIAL.render(ctx, w, h);
      else if (loc.indexOf('autoschool_') === 0 && window.VL_AUTOSCHOOL_SCENE) VL_AUTOSCHOOL_SCENE.render(ctx, w, h);
    }
    origDrawPerson(ctx, x, y, scale);
  };

  // 2. Блокировка движения уличной машины на фоне во время мини-игры трассы + реалистичный расход топлива
  const origUpdateStreet = VL_LTS_FX.updateStreetPhysics.bind(VL_LTS_FX);
  VL_LTS_FX.updateStreetPhysics = function(w, h) {
    if (VL_LTS_HIGHWAY.active || VL_STATE.ui.activeModal === 'lts_highway_drive' || VL_STATE.ui.activeModal === 'lts_highway_prompt') {
      this.vx = 0;
      return;
    }
    const car = this.isDrivingStreet ? VL_STATE.cars.find(c => c.uid === this.activeCarUid) : null;
    const fuelBefore = car ? car.fuel : 0;

    origUpdateStreet(w, h);

    // Снижаем расход бензина на улице в 12 раз (реалистичный расход)
    if (car && fuelBefore > car.fuel) {
      const spent = fuelBefore - car.fuel;
      car.fuel = Math.min(car.maxFuel, fuelBefore - spent * 0.08);
    }
  };
  // 3. Реалистичный расход топлива на загородной трассе (в 10 раз экономичнее)
  const origHighwayUpdate = VL_LTS_HIGHWAY.updateAndRender.bind(VL_LTS_HIGHWAY);
  VL_LTS_HIGHWAY.updateAndRender = function() {
    const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
    const fuelBefore = car ? car.fuel : 0;

    origHighwayUpdate();

    if (car && fuelBefore > car.fuel) {
      const spent = fuelBefore - car.fuel;
      car.fuel = Math.min(car.maxFuel, fuelBefore - spent * 0.1);
      const fuelEl = document.getElementById('hw-fuel-val');
      if (fuelEl) fuelEl.textContent = Math.round(car.fuel) + ' / ' + car.maxFuel + ' л';
    }
  };
})();
