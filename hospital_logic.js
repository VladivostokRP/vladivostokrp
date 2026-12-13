(function() {
  let activeBtn = '';
  const setZoneBtn = (id, icon, label, color, fn) => {
    if (activeBtn === id) return;
    if (activeBtn) Game.removeButton(activeBtn);
    activeBtn = id;
    Game.addButton({ id, icon, label, color, onClick: () => { Game.removeButton(id); activeBtn = ''; fn(); } });
  };
  const clearZoneBtn = () => { if (activeBtn) { Game.removeButton(activeBtn); activeBtn = ''; } };

  const origCall = Game.startCall;
  Game.startCall = function(num) {
    origCall(num);
    const n = num || (Game.getPhoneState ? Game.getPhoneState().dial : '');
    if (n === '103' || n === '03') {
      setTimeout(() => {
        Game.endCall();
        Game.closeModal();
        clearZoneBtn();
        Game.setLocation('hospital_ward', 'Палата №4', true, 160);
        Game.notify('🚑 Бригада скорой помощи завезла вас на каталке в палату!');
      }, 2800);
    }
  };

  Game.onTickHooks.push(function() {
    const w = canvas.width, loc = Game.location;
    if (loc === 'station_square' && Game.x < 70) {
      setZoneBtn('to_hosp', '🏥', 'К Больнице', 'blue', () => Game.setLocation('hospital_street', 'Улица Больницы', false, w - 120));
    } else if (loc === 'hospital_street') {
      const doorX = 60 + (w - 280) / 2;
      if (Game.x > w - 80) setZoneBtn('to_sq', '🚉', 'На Вокзал', 'blue', () => Game.setLocation('station_square', 'Вокзал', false, 90));
      else if (Math.abs(Game.x - doorX) < 55) setZoneBtn('in_hosp', '🚪', 'Войти', 'green', () => Game.setLocation('hospital_hall', 'Холл Больницы', true, 90));
      else clearZoneBtn();
    } else if (loc === 'hospital_hall') {
      if (Game.x < 105) setZoneBtn('out_hosp', '🚪', 'Выйти', 'red', () => Game.setLocation('hospital_street', 'Улица Больницы', false, 60 + (w - 280) / 2));
      else if (Math.abs(Game.x - (w * 0.42 + 90)) < 85) {
        setZoneBtn('get_med', '🩺', 'Медкарта', 'blue', () => {
          if (Game.items.some(i => i.id === 'medcard')) return Game.notify('У вас уже есть медицинская карта!');
          Game.items.push({ id: 'medcard', name: 'Мед. карта', icon: '🩺', type: 'doc' });
          Game.notify('✅ В регистратуре вам оформили Медицинскую карту!');
        });
      } else if (Game.x > w - 130) setZoneBtn('to_ward', '🚪', 'В палату', 'green', () => Game.setLocation('hospital_ward', 'Палата №4', true, 90));
      else clearZoneBtn();
    } else if (loc === 'hospital_ward') {
      if (Game.x < 105) setZoneBtn('to_hall', '🚪', 'В холл', 'red', () => Game.setLocation('hospital_hall', 'Холл Больницы', true, w - 140));
      else if (Game.x > w - 280) {
        setZoneBtn('heal_bed', '💊', 'Лечиться', 'green', () => {
          Game.health = 100; Game.updateHUD();
          Game.notify('❤️ Вы прошли курс лечения. Здоровье 100%!');
        });
      } else clearZoneBtn();
    } else if (loc !== 'station_square' && loc !== 'shop_247') {
      clearZoneBtn();
    }
  });
})();
