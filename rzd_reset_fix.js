(function() {
  let stopName = 'Станция', stopIdx = 0, btnsOn = false;

  Game.rzdExitCab = function() {
    const cab = Game.rzdCab;
    if (!cab || !cab.route || cab.speed > 0.5) return Game.notify('⛔ Остановите состав до 0 км/ч!');
    stopName = cab.route.stops[cab.stopIdx] || 'Станция'; stopIdx = cab.stopIdx; cab.active = false;
    ['cab_kpk', 'cab_horn', 'cab_doors', 'cab_asst', 'cab_stop', 'cab_depo', 'cab_exit'].forEach(id => Game.removeButton(id));
    const sl = document.getElementById('cab-panel-slider'); if (sl) sl.remove();
    if (stopName.includes('Владивосток')) { Game.setLocation('station_platform1', 'Платформа 1 (Владивосток)', false, 320); }
    else { Game.setLocation('rzd_station_stop', 'Платформа: ' + stopName, false, 300); }
    Game.notify('🚉 Вы вышли на платформу: ' + stopName);
  };

  Game.customScenes['rzd_station_stop'] = function(ctx, w, h) {
    const gY = h * 0.84, col = ['#1d4ed8', '#047857', '#b45309', '#6d28d9'][stopIdx % 4];
    ctx.fillStyle = (Game.hour >= 18 || Game.hour < 7) ? '#0f172a' : '#38bdf8'; ctx.fillRect(0, 0, w, gY);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gY - 95, w, 16);
    ctx.fillStyle = '#cbd5e1'; rRect(w * 0.25, gY - 158, 370, 64, 8); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(w * 0.25, gY - 112, 370, 18);
    ctx.fillStyle = '#475569'; ctx.fillRect(0, gY - 80, w, h - (gY - 80));
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, gY - 80, w, 4);
    ctx.fillStyle = '#f1f5f9'; rRect(36, gY - 180, 210, 100, 6); ctx.fill();
    ctx.fillStyle = col; rRect(28, gY - 205, 226, 28, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('СТ. ' + stopName.toUpperCase(), 141, gY - 187);
  };

  Game.onTickHooks.push(() => {
    const onStop = Game.location === 'rzd_station_stop';
    if (onStop && !btnsOn) {
      btnsOn = true;
      Game.addButton({ id: 'rzd_back_cab', icon: '🚆', label: 'В кабину ЭП3Д', color: 'green', onClick: () => { btnsOn = false; Game.removeButton('rzd_back_cab'); Game.removeButton('rzd_cafe'); Game.rzdCab.active = true; Game.setLocation('rzd_cab', 'Станция: ' + stopName, true, -9999); } });
      Game.addButton({ id: 'rzd_cafe', icon: '☕', label: 'Буфет (180 ₽)', color: 'blue', onClick: () => { if (Game.money < 180) return Game.notify('Мало денег!'); Game.money -= 180; Game.hunger = Math.min(100, Game.hunger + 30); Game.updateHUD(); Game.notify('☕ Перекус +30% сытости'); } });
    } else if (!onStop && btnsOn) { btnsOn = false; Game.removeButton('rzd_back_cab'); Game.removeButton('rzd_cafe'); }
  });

  Game.resetProgress = function() {
    if (!confirm('Точно начать НОВУЮ ИГРУ? Весь прогресс, деньги, дома, машины, вещи и РЖД будут удалены!')) return;

    // 1. Обнуляем всё в текущей памяти до перезагрузки (на случай срабатывания beforeunload)
    Object.assign(Game, {
      x: 340, dir: 1, location: 'station_square', locationName: 'Вокзал', isIndoors: false,
      money: 15000, health: 100, hunger: 100, day: 1, month: 1, year: 2025, hour: 8, minute: 0,
      weather: 'Морозно', temp: -9,
      outfit: { head: true, body: true, legs: true, shoes: true },
      items: [{ id: 'passport', name: 'Паспорт РФ', icon: '📕', type: 'doc' }],
      sms: [], calls: [], credit: 0, bankHistory: [], bankPiggy: 0, bankCredits: [], bankStocks: {},
      houseOwned: false, houseRentDays: 0, rentFlats: [],
      cars: [], garagesOwned: 0, carName: '', carPlate: '', fines: 0,
      drivingPaid: false, theoryPassed: false, selfEmployed: false, portfolio: {}
    });
    if (Game.rzd) {
      Object.assign(Game.rzd, { hired: false, rank: 'Машинист', tripsDone: 0, reprimands: 0, reprimandLog: [], weekTrips: 0, fines: [], onShift: false, kpkLoggedIn: false, toPassed: false });
    }

    // 2. Блокируем запись в localStorage и полностью очищаем хранилище
    try {
      localStorage.clear();
      localStorage.setItem = function() {};
    } catch (e) {}

    location.reload();
  };
})();
