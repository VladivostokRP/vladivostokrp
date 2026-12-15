(function() {
  let loaderShift = false, carryingBox = false, boxesDone = 0;
  let courierOrder = null;

  const deliveryTargets = [
    { loc: 'police', name: 'УМВД / ГИБДД', x: 260, pay: 450 },
    { loc: 'hospital_street', name: 'Больница ВКБ №1', x: 300, pay: 520 },
    { loc: 'yard', name: 'Жилой дом (ул. Светланская, 45)', x: 240, pay: 580 },
    { loc: 'garages', name: 'Гаражный кооператив (ГСК)', x: 280, pay: 650 },
    { loc: 'sedanka_city', name: 'ТРК «Седанка Сити»', x: 460, pay: 820 }
  ];

  Game.toggleLoaderShift = function() {
    loaderShift = !loaderShift;
    carryingBox = false;
    boxesDone = 0;
    Game.notify(loaderShift ? '📦 Смена грузчика начата! Берите ящики у вагона и несите к складу.' : '🏁 Смена грузчика окончена.');
  };

  Game.takeCourierOrder = function() {
    if (courierOrder) return Game.notify('У вас уже есть активный заказ: ' + courierOrder.name);
    const t = deliveryTargets[Math.floor(Math.random() * deliveryTargets.length)];
    courierOrder = { ...t };
    Game.notify(`🛵 Заказ принят! Доставьте пакет в: ${t.name} (+${t.pay} ₽)`);
  };
  Game.onTickHooks.push(function() {
    const w = canvas.width, gY = canvas.height * 0.84;

    if (Game.location === 'station_square') {
      // Зона грузчиков слева от вокзала
      ctx.fillStyle = '#78350f';
      rRect(18, gY - 34, 42, 34, 4); ctx.fill();
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.5; ctx.strokeRect(18, gY - 34, 42, 34);
      ctx.fillStyle = '#facc15'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('СКЛАД', 39, gY - 40);

      // Ящик в руках у грузчика
      if (loaderShift && carryingBox) {
        ctx.fillStyle = '#b45309';
        rRect(Game.x - 13, gY - 58, 26, 20, 3); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.strokeRect(Game.x - 13, gY - 58, 26, 20);
      }
    }

    // Курьерский терморюкзак и метка места сдачи заказа
    if (courierOrder) {
      ctx.fillStyle = '#16a34a';
      rRect(Game.dir > 0 ? Game.x - 20 : Game.x + 8, gY - 64, 12, 24, 4); ctx.fill();
      if (Game.location === courierOrder.loc) {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath(); ctx.arc(courierOrder.x, gY - 45, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('📍 СДАТЬ ЗАКАЗ', courierOrder.x, gY - 62);
      }
    }
  });
  const jobBtns = {};
  const syncJobBtn = (id, cond, icon, label, color, fn) => {
    if (cond && !jobBtns[id]) { jobBtns[id] = true; Game.addButton({ id, icon, label, color, onClick: fn }); }
    else if (!cond && jobBtns[id]) { jobBtns[id] = false; Game.removeButton(id); }
  };

  Game.onTickHooks.push(function() {
    const w = canvas.width, loc = Game.location, x = Game.x;
    const nearShop = loc === 'station_square' && Math.abs(x - (w - 140)) < 75;
    const nearWagon = loc === 'station_square' && Math.abs(x - 290) < 65;
    const nearStock = loc === 'station_square' && x < 85;

    syncJobBtn('job_loader_toggle', nearWagon && !carryingBox, '📦', loaderShift ? 'Закончить смену' : 'Работа грузчиком', loaderShift ? 'red' : 'green', () => Game.toggleLoaderShift());
    syncJobBtn('job_loader_pick', loaderShift && nearWagon && !carryingBox, '📥', 'Взять ящик', 'blue', () => {
      if ((Game.hunger || 0) < 10) return Game.notify('⛔ Вы слишком голодны для работы!');
      carryingBox = true; Game.notify('📦 Ящик взят! Несите его налево на СКЛАД.');
    });
    syncJobBtn('job_loader_drop', loaderShift && nearStock && carryingBox, '📤', 'Положить ящик (+320 ₽)', 'green', () => {
      carryingBox = false; boxesDone++;
      Game.money = (Game.money || 0) + 320;
      Game.hunger = Math.max(0, (Game.hunger || 0) - 2);
      if (Game.logBank) Game.logBank('Подработка: Грузчик', 320);
      Game.updateHUD(); if (Game.save) Game.save();
      Game.notify(`💰 Ящик разгружен (всего: ${boxesDone})! +320 ₽`);
    });

    syncJobBtn('job_courier_take', nearShop && !courierOrder, '🛵', 'Подработка курьером', 'green', () => Game.takeCourierOrder());
    syncJobBtn('job_courier_cancel', nearShop && !!courierOrder, '❌', 'Отменить заказ', 'red', () => { courierOrder = null; Game.notify('Заказ отменён.'); });
    syncJobBtn('job_courier_give', courierOrder && loc === courierOrder.loc && Math.abs(x - courierOrder.x) < 65, '🎁', `Вручить заказ (+${courierOrder ? courierOrder.pay : 0} ₽)`, 'green', () => {
      const pay = courierOrder.pay; courierOrder = null;
      Game.money = (Game.money || 0) + pay;
      if (Game.logBank) Game.logBank('Доставка курьером', pay);
      Game.updateHUD(); if (Game.save) Game.save();
      Game.notify(`✅ Заказ доставлен! Начислено +${pay} ₽`);
    });
  });
})();
