// green_corner_market.js — Авторынок «Зелёный Угол» (Владивосток)
(function() {
  if (window._greenCornerLoaded) return;
  window._greenCornerLoaded = true;

  const ZELENKA_CAR_POOL = [
    { modelId: 'fielder', model: 'Toyota Vitz 1.3 (Правый руль)', body: 'sedan', tank: 42, year: 2014, basePrice: 82000, color: '#f8fafc' },
    { modelId: 'fielder', model: 'Honda Fit Hybrid 1.5', body: 'wagon', tank: 40, year: 2016, basePrice: 115000, color: '#38bdf8' },
    { modelId: 'fielder', model: 'Toyota Corolla Fielder', body: 'wagon', tank: 50, year: 2015, basePrice: 95000, color: '#cbd5e1' },
    { modelId: 'wish', model: 'Toyota Wish 1.8 (7 мест)', body: 'wagon', tank: 60, year: 2014, basePrice: 145000, color: '#1e3a8a' },
    { modelId: 'mark2', model: 'Toyota Mark II JZX90 Tourer V', body: 'sedan', tank: 70, year: 1996, basePrice: 120000, color: '#f8fafc' },
    { modelId: 'merc', model: 'Toyota Crown Athlete 2.5', body: 'sedan', tank: 71, year: 2013, basePrice: 290000, color: '#0f172a' },
    { modelId: 'cruiser', model: 'Subaru Forester 2.0 AWD', body: 'suv', tank: 60, year: 2017, basePrice: 260000, color: '#15803d' },
    { modelId: 'cruiser', model: 'Toyota Land Cruiser Prado 150', body: 'suv', tank: 87, year: 2016, basePrice: 450000, color: '#334155' },
    { modelId: 'lada', model: 'Lada Granta Седан', body: 'sedan', tank: 50, year: 2020, basePrice: 45000, color: '#dc2626' },
    { modelId: 'prius', model: 'Toyota Prius 30 Гибрид', body: 'sedan', tank: 45, year: 2012, basePrice: 185000, color: '#38bdf8' }
  ];

  const NPC_SELLERS = ['Артур (Перекуп)', 'Виктор Петрович', 'Дмитрий 125RUS', 'Алексей С.', 'Игорь (Зелёнка)', 'Сергей В.'];

  function getTotalDays() {
    return (Game.day || 1) + ((Game.month || 1) - 1) * 30 + ((Game.year || 2025) - 2025) * 365;
  }

  function getZelenkaState() {
    if (!window.Game) return null;
    if (!Game.greenCorner) {
      Game.greenCorner = {
        lastRefreshDay: -99,
        offers: [],
        playerListing: null,
        sellTick: 0
      };
    }
    refreshZelenkaIfNeeded();
    return Game.greenCorner;
  }
  function refreshZelenkaIfNeeded(force) {
    const zc = Game.greenCorner;
    if (!zc) return;
    const nowDay = getTotalDays();
    if (!force && zc.offers.length > 0 && (nowDay - zc.lastRefreshDay) < 3) return;

    zc.lastRefreshDay = nowDay;
    const shuffled = ZELENKA_CAR_POOL.slice().sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, 6);

    zc.offers = picked.map((tpl, i) => {
      const cond = 55 + Math.floor(Math.random() * 44);
      const mileage = (25 + Math.floor(Math.random() * 195)) * 1000;
      const priceFactor = 0.72 + (cond / 100) * 0.38;
      const finalPrice = Math.round((tpl.basePrice * priceFactor) / 1000) * 1000;
      return {
        id: 'zc_' + nowDay + '_' + i,
        modelId: tpl.modelId,
        model: tpl.model,
        body: tpl.body,
        tank: tpl.tank,
        year: tpl.year,
        color: tpl.color,
        condition: cond,
        mileage: mileage,
        price: finalPrice,
        seller: NPC_SELLERS[Math.floor(Math.random() * NPC_SELLERS.length)],
        pts: cond > 70 ? 'Оригинал (25 ПТС)' : 'Дубликат ПТС'
      };
    });
  }

  function getPlayerCarInfo() {
    if (Array.isArray(Game.cars) && Game.cars.length > 0) {
      const car = Game.activeCar || Game.cars[0];
      return {
        exists: true,
        carObj: car,
        name: car.name,
        hp: Math.round(car.hp || 100),
        price: car.price || 90000
      };
    }
    return { exists: false };
  }
  function drawGreenCornerScene(ctx, w, h) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.58);
    skyGrad.addColorStop(0, '#0284c7');
    skyGrad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h * 0.58);

    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.58);
    ctx.quadraticCurveTo(w * 0.25, h * 0.34, w * 0.52, h * 0.54);
    ctx.quadraticCurveTo(w * 0.78, h * 0.36, w, h * 0.56);
    ctx.lineTo(w, h * 0.62);
    ctx.lineTo(0, h * 0.62);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.fillRect(0, h * 0.58, w, h * 0.42);

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(w * 0.22, h * 0.22, w * 0.56, 48, 8);
    ctx.fill();
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#4ade80';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('АВТОРЫНОК «ЗЕЛЁНЫЙ УГОЛ»', w * 0.5, h * 0.22 + 23);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('ПРАВЫЙ РУЛЬ • ПРОБЕГ ПО РФ И Б/П • 125 RUS', w * 0.5, h * 0.22 + 39);

    const carColors = ['#f8fafc', '#1d4ed8', '#dc2626', '#111827'];
    carColors.forEach((col, i) => {
      const cx = w * 0.16 + i * (w * 0.19);
      const cy = h * 0.68;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(cx, cy - 22, 82, 22, [8, 12, 3, 3]);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx + 16, cy - 19, 44, 9);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx + 18, cy, 8, 0, Math.PI * 2);
      ctx.arc(cx + 64, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  if (window.Game) {
    Game.customScenes = Game.customScenes || {};
    Game.customScenes['green_corner'] = function(ctx, w, h) {
      drawGreenCornerScene(ctx, w, h);
    };
  }
  window._zcTab = 'buy';

  window.openGreenCornerMarket = function(tab) {
    if (tab) window._zcTab = tab;
    const zc = getZelenkaState();
    const daysLeft = Math.max(1, 3 - (getTotalDays() - zc.lastRefreshDay));

    let bodyHtml = '';

    if (window._zcTab === 'buy') {
      const cards = zc.offers.map((car, i) => `
        <div style="background:#1e293b;border:1px solid #334155;border-radius:9px;padding:9px;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:13px;font-weight:bold;color:#f8fafc;">🚘 ${car.model} (${car.year} г.)</div>
            <div style="font-size:11px;color:#94a3b8;margin-top:2px;">
              Продавец: <b>${car.seller}</b> • Пробег: <b>${car.mileage.toLocaleString('ru-RU')} км</b> • ${car.pts}
            </div>
            <div style="font-size:11px;margin-top:2px;">
              Состояние: <b style="color:${car.condition >= 80 ? '#4ade80' : car.condition >= 65 ? '#facc15' : '#f87171'};">${car.condition}%</b>
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div style="font-weight:900;color:#4ade80;font-size:13px;margin-bottom:4px;">${car.price.toLocaleString('ru-RU')} ₽</div>
            <button onclick="window._buyZelenkaCar(${i})" style="padding:6px 11px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:11px;cursor:pointer;">Купить по ДКП</button>
          </div>
        </div>
      `).join('');

      bodyHtml = `
        <div style="font-size:11px;color:#86efac;margin-bottom:6px;">🔄 Следующий завоз машин от NPC через: <b>${daysLeft} дн.</b></div>
        <div style="max-height:260px;overflow-y:auto;padding-right:2px;">${cards}</div>
      `;
    } else {
      const myCar = getPlayerCarInfo();
      if (zc.playerListing) {
        bodyHtml = `
          <div style="background:#1e293b;padding:12px;border-radius:9px;border-left:4px solid #22c55e;">
            <div style="font-size:14px;font-weight:bold;color:#f8fafc;">🚗 Ваш автомобиль выставлен на площадке:</div>
            <div style="font-size:13px;color:#38bdf8;margin:4px 0;"><b>${zc.playerListing.carName}</b> (Состояние: ${zc.playerListing.condition}%)</div>
            <div style="font-size:13px;color:#4ade80;margin-bottom:8px;">Ваша цена: <b>${zc.playerListing.price.toLocaleString('ru-RU')} ₽</b></div>
            <div style="font-size:11px;color:#94a3b8;margin-bottom:10px;">Перекупы и покупатели из Владивостока осматривают машину. Ожидайте предложения!</div>
            <button onclick="window._cancelZelenkaSell()" style="padding:8px 14px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-weight:bold;cursor:pointer;">Забрать машину с продажи</button>
          </div>
        `;
      } else if (myCar.exists) {
        bodyHtml = `
          <div style="background:#1e293b;padding:12px;border-radius:9px;">
            <div style="font-size:13px;margin-bottom:6px;">Ваш автомобиль: <b style="color:#38bdf8;">${myCar.name}</b> (Состояние: <b>${myCar.hp}%</b>)</div>
            <label style="font-size:12px;color:#cbd5e1;">Укажите цену продажи в рублях (₽):</label>
            <input id="zc-sell-price" type="number" min="10000" max="15000000" value="${myCar.price}"
              style="width:100%;box-sizing:border-box;padding:8px;border-radius:7px;border:1px solid #22c55e;background:#0f172a;color:#4ade80;font-weight:bold;font-size:14px;margin:6px 0 10px;">
            <button onclick="window._listPlayerCarOnZelenka()" style="width:100%;padding:10px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;cursor:pointer;">📋 Выставить на продажу NPC</button>
          </div>
        `;
      } else {
        bodyHtml = `<div style="text-align:center;color:#94a3b8;padding:25px;">У вас нет личного автомобиля для продажи на авторынке.</div>`;
      }
    }
    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #22c55e;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;font-size:15px;color:#4ade80;">🌲 АВТОРЫНОК «ЗЕЛЁНЫЙ УГОЛ»</span>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#334155;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:9px;">
          <button onclick="window.openGreenCornerMarket('buy')" style="padding:7px;border-radius:7px;border:none;background:${window._zcTab === 'buy' ? '#16a34a' : '#1e293b'};color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">🚘 Купить авто (${zc.offers.length})</button>
          <button onclick="window.openGreenCornerMarket('sell')" style="padding:7px;border-radius:7px;border:none;background:${window._zcTab === 'sell' ? '#16a34a' : '#1e293b'};color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">💰 Продать своё авто</button>
        </div>
        ${bodyHtml}
      </div>
    `);
  };

  window._buyZelenkaCar = function(idx) {
    const zc = getZelenkaState();
    const car = zc.offers[idx];
    if (!car) return;
    if (!Array.isArray(Game.cars)) Game.cars = [];
    const onPark = Game.cars.filter(x => x.loc === 'parking').length;
    if (onPark >= 4) {
      Game.notify('❌ На Городской Парковке нет мест (макс. 4 авто)! Перегоните машины.');
      return;
    }

    const completePurchase = function() {
      zc.offers.splice(idx, 1);
      const spotX = 270 + onPark * 135;
      const newCarObj = {
        id: Date.now(),
        modelId: car.modelId || 'fielder',
        name: car.model,
        price: car.price,
        body: car.body || 'sedan',
        color: car.color || '#f8fafc',
        fuel: Math.round((car.tank || 50) * 0.6),
        maxFuel: car.tank || 50,
        hp: car.condition || 85,
        loc: 'parking',
        x: spotX,
        regDays: 7,
        reg: false,
        tuning: {}
      };
      Game.cars.push(newCarObj);
      if (typeof Game.save === 'function') Game.save();
      Game.notify(`🚘 Куплено по ДКП: ${car.model}! Автомобиль доставлен на Городскую Парковку (7 дней на постановку на учёт).`);
    };

    Game.closeModal();
    if (typeof Game.requestPayment === 'function') {
      Game.requestPayment('Зелёный Угол — ' + car.model, car.price, completePurchase);
      setTimeout(function() {
        if (typeof Game.openPhone === 'function') {
          Game.openPhone(true);
          if (typeof Game.setPhoneScreen === 'function') Game.setPhoneScreen('sms');
        }
      }, 1800);
    } else if ((Game.money || 0) >= car.price) {
      Game.money -= car.price;
      completePurchase();
    } else {
      Game.notify('❌ Недостаточно денег для покупки автомобиля!');
    }
  };
  window._listPlayerCarOnZelenka = function() {
    const myCar = getPlayerCarInfo();
    if (!myCar.exists || !myCar.carObj) return;
    const inp = document.getElementById('zc-sell-price');
    const price = Math.max(10000, Math.round(Number(inp ? inp.value : myCar.price) || 90000));
    const zc = getZelenkaState();
    const carObj = myCar.carObj;

    if (Game.activeCar && Game.activeCar.id === carObj.id) {
      Game.exitCar();
    }

    zc.playerListing = {
      carName: carObj.name,
      price: price,
      condition: Math.round(carObj.hp || 100),
      carBackup: JSON.parse(JSON.stringify(carObj))
    };

    Game.cars = Game.cars.filter(x => x.id !== carObj.id);
    if (typeof Game.save === 'function') Game.save();
    Game.notify(`📋 ${carObj.name} выставлен на продажу на Зелёном Углу за ${price.toLocaleString('ru-RU')} ₽!`);
    window.openGreenCornerMarket('sell');
  };

  window._cancelZelenkaSell = function() {
    const zc = getZelenkaState();
    if (!zc.playerListing) return;
    const lst = zc.playerListing;
    if (!Array.isArray(Game.cars)) Game.cars = [];
    Game.cars.push(lst.carBackup);
    zc.playerListing = null;
    if (typeof Game.save === 'function') Game.save();
    Game.notify('🚗 Вы сняли автомобиль с продажи и вернули его на Парковку.');
    window.openGreenCornerMarket('sell');
  };
  function setZcBtn(id, icon, label, color, fn) {
    const panel = document.getElementById('panel') || document.getElementById('side-panel');
    if (!panel || document.getElementById(id)) return;
    const btn = document.createElement('div');
    btn.id = id;
    btn.className = 'neon-item';
    btn.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;margin:4px auto;user-select:none;';
    btn.innerHTML = `<div style="width:36px;height:36px;border-radius:50%;border:2px solid ${color};background:rgba(15,23,42,0.85);display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 0 8px ${color}66;">${icon}</div><div style="font-size:10px;color:#e2e8f0;margin-top:2px;font-weight:600;">${label}</div>`;
    btn.onclick = function(e) { e.stopPropagation(); fn(); };
    panel.appendChild(btn);
  }

  function delZcBtn(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  setInterval(function() {
    if (!window.Game) return;
    const zc = getZelenkaState();
    const loc = Game.location || '';

    if (zc && zc.playerListing) {
      zc.sellTick++;
      if (zc.sellTick >= 50 && Math.random() < 0.35) {
        zc.sellTick = 0;
        const sold = zc.playerListing;
        zc.playerListing = null;
        Game.money = (Game.money || 0) + sold.price;
        if (Array.isArray(Game.items) && sold.carBackup && sold.carBackup.id) {
          Game.items = Game.items.filter(i => i.id !== 'sts_' + sold.carBackup.id);
        }
        if (Array.isArray(Game.sms)) {
          Game.sms.unshift({
            sender: 'ДВБанк • ДКП Авто',
            text: `Покупатель на авторынке «Зелёный Угол» выкупил ваш ${sold.carName}. Зачислено +${sold.price.toLocaleString('ru-RU')} ₽!`,
            unread: true
          });
        }
        if (typeof Game.save === 'function') Game.save();
        Game.notify(`💰 Ваш ${sold.carName} купили на Зелёном Углу за +${sold.price.toLocaleString('ru-RU')} ₽!`);
      }
    }

    if (loc === 'car_salon' || loc === 'parking') {
      setZcBtn('btn-go-zelenka', '🌲', 'Зелёный Угол', '#22c55e', function() {
        Game.location = 'green_corner';
        Game.isIndoors = false;
        Game.notify('🌲 Вы приехали на легендарный авторынок «Зелёный Угол»!');
      });
    } else {
      delZcBtn('btn-go-zelenka');
    }

    if (loc === 'green_corner') {
      setZcBtn('btn-zc-market', '🚘', 'Авторынок', '#22c55e', function() { window.openGreenCornerMarket('buy'); });
      setZcBtn('btn-zc-exit', '🏙️', 'На Парковку', '#38bdf8', function() {
        Game.location = 'parking';
        Game.isIndoors = false;
      });
    } else {
      delZcBtn('btn-zc-market');
      delZcBtn('btn-zc-exit');
    }
  }, 400);
})();
