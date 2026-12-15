(function() {
  // 1. Фикс оплаты Такси Максим в СМС (вызов callback после оплаты)
  const prevConfirm = Game.confirmSmsPay;
  Game.confirmSmsPay = function(id) {
    const msg = (Game.sms || []).find(m => m.id === id);
    const cb = msg && !msg.confirmed ? msg.callback : null;
    if (prevConfirm) prevConfirm(id);
    if (cb && msg && msg.confirmed) {
      try { cb(); } catch (e) {}
    }
  };

  // 2. Переносим остановку Седанки Сити на видное место (x: 240)
  if (Array.isArray(Game.busRoutes)) {
    Game.busRoutes.forEach(rt => {
      rt.stops.forEach(st => {
        if (st.loc === 'sedanka_city') st.x = 240;
      });
    });
  }

  // 3. Авто-сброс флага помещения на уличных локациях и остановка на Седанке Сити
  const streetLocs = ['station_square', 'sedanka_city', 'hospital_street', 'yard', 'police', 'garages', 'driving_school', 'car_salon', 'parking', 'gas_station', 'car_service'];
  let sedBtn = false;

  Game.onTickHooks.push(function() {
    if (streetLocs.includes(Game.location) && Game.isIndoors) {
      Game.isIndoors = false;
      if (Game.updateHUD) Game.updateHUD();
    }

    if (Game.location !== 'sedanka_city' || Game.isIndoors) {
      if (sedBtn) { sedBtn = false; Game.removeButton('sedanka_bus_btn'); }
      return;
    }

    const gY = canvas.height * 0.84, sx = 240;
    ctx.fillStyle = '#64748b'; ctx.fillRect(sx - 2, gY - 72, 4, 72);
    ctx.fillStyle = '#0284c7'; rRect(sx - 16, gY - 92, 32, 24, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🚌', sx, gY - 75);

    const near = Math.abs(Game.x - sx) < 85;
    if (near && !sedBtn) {
      sedBtn = true;
      Game.addButton({ id: 'sedanka_bus_btn', icon: '🚌', label: 'Сесть в автобус', color: 'blue', onClick: () => Game.openBusStopMenu() });
    } else if (!near && sedBtn) {
      sedBtn = false;
      Game.removeButton('sedanka_bus_btn');
    }
  });
})();
