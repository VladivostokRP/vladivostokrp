(function() {
  const MOD_KEY = 'vladivostok_rp_modules_v1';
  const extraFields = [
    'aptWardrobe', 'aptFridge', 'gkhDebt', 'energy', 'hasCold',
    'hasMilitaryId', 'workBook', 'govBanDays', 'wbOrders',
    'hasOsago', 'impoundedCars', 'ymSubActive', 'ymSubExpireDay',
    'customHouses', 'ownedPlots', 'placedFurniture', 'notebookText'
  ];

  function saveModData() {
    if (Game._resetting) return;
    try {
      const out = {};
      extraFields.forEach(k => {
        if (Game[k] !== undefined) out[k] = Game[k];
      });
      localStorage.setItem(MOD_KEY, JSON.stringify(out));
    } catch (e) {}
  }

  function loadModData() {
    try {
      const raw = localStorage.getItem(MOD_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      extraFields.forEach(k => {
        if (d[k] !== undefined) Game[k] = d[k];
      });
      if (Game.updateHUD) Game.updateHUD();
    } catch (e) {}
  }

  const prevReset = Game.resetProgress;
  Game.resetProgress = function() {
    Game._resetting = true;
    localStorage.removeItem(MOD_KEY);
    if (prevReset) prevReset();
  };

  setInterval(saveModData, 3000);
  window.addEventListener('beforeunload', saveModData);
  window.addEventListener('load', () => setTimeout(loadModData, 160));
})();
