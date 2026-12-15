// lazurnye_berega_plots.js — ЗКП «Лазурные Берега», покупка участков, М43 и Госуслуги
(function() {
  if (window._lazurnyeLoaded) return;
  window._lazurnyeLoaded = true;

  const PLOTS_CATALOG = [
    { id: 'plot_1', num: 1, title: 'Участок №1 (ул. Лазурная, 1)', area: '10 соток', price: 350000, view: 'Вид на Уссурийский залив' },
    { id: 'plot_2', num: 2, title: 'Участок №2 (ул. Лазурная, 3)', area: '12 соток', price: 420000, view: 'У сосновой рощи' },
    { id: 'plot_3', num: 3, title: 'Участок №3 (ул. Морская, 5)', area: '15 соток', price: 550000, view: 'Панорама сопок и моря' },
    { id: 'plot_4', num: 4, title: 'Участок №4 (пр-т Береговой, 8)', area: '20 соток', price: 780000, view: 'Первая береговая линия' }
  ];

  function getEstateState() {
    if (!window.Game) return null;
    if (!Game.realEstate) {
      Game.realEstate = {
        ownedPlots: [],     // ['plot_1', ...]
        houses: {},         // { plot_1: { status: 'building'|'ready', readyTotalDays, project, furniture: [] } }
        activePlotId: null, // текущий участок, в доме которого находится игрок
        activeFloor: 1,
        activeRoomIdx: 0,
        registeredPlotId: null
      };
    }
    return Game.realEstate;
  }

  function getTotalDays() {
    return (Game.day || 1) + ((Game.month || 1) - 1) * 30 + ((Game.year || 2025) - 2025) * 365;
  }
  function drawLazurnyeScene(ctx, w, h) {
    const hr = Game.hour || 12;
    const isNight = hr >= 21 || hr < 6;
    const isEvening = (hr >= 18 && hr < 21) || (hr >= 6 && hr < 8);

    // Небо с учётом времени суток
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.56);
    if (isNight) { skyGrad.addColorStop(0, '#020617'); skyGrad.addColorStop(1, '#1e293b'); }
    else if (isEvening) { skyGrad.addColorStop(0, '#1e3a8a'); skyGrad.addColorStop(1, '#f97316'); }
    else { skyGrad.addColorStop(0, '#0284c7'); skyGrad.addColorStop(1, '#7dd3fc'); }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h * 0.56);

    // Лазурное море на горизонте и приморские сопки
    ctx.fillStyle = isNight ? '#0c4a6e' : '#0ea5e9';
    ctx.fillRect(0, h * 0.48, w, h * 0.1);

    ctx.fillStyle = isNight ? '#064e3b' : '#15803d';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.55);
    ctx.quadraticCurveTo(w * 0.3, h * 0.36, w * 0.62, h * 0.53);
    ctx.quadraticCurveTo(w * 0.85, h * 0.4, w, h * 0.52);
    ctx.lineTo(w, h * 0.58);
    ctx.lineTo(0, h * 0.58);
    ctx.closePath();
    ctx.fill();

    // Зелёный газон посёлка и брусчатка дороги
    ctx.fillStyle = isNight ? '#14532d' : '#22c55e';
    ctx.fillRect(0, h * 0.56, w, h * 0.44);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, h * 0.76, w, h * 0.14);

    // Въездная арка ЗКП «Лазурные Берега»
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(w * 0.25, h * 0.18, w * 0.5, 42, 8);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.font = '900 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ЗКП «ЛАЗУРНЫЕ БЕРЕГА»', w * 0.5, h * 0.18 + 20);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('ЗАГОРОДНЫЙ КОТТЕДЖНЫЙ ПОСЁЛОК • ОСТАНОВКА АВТОБУСА М43', w * 0.5, h * 0.18 + 34);
    const re = getEstateState();
    const nowDay = getTotalDays();

    PLOTS_CATALOG.forEach((pl, idx) => {
      const house = re && re.houses ? re.houses[pl.id] : null;
      if (!house) return;
      if (house.status === 'building' && nowDay >= (house.readyTotalDays || 0)) {
        house.status = 'ready';
      }

      const hx = w * 0.14 + idx * (w * 0.21);
      const hy = h * 0.72;
      const proj = house.project || {};
      const floors = proj.floors || 1;
      const houseH = 38 + floors * 26;

      if (house.status === 'building') {
        // Строительные леса
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 2;
        ctx.strokeRect(hx, hy - houseH, 92, houseH);
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText('🏗️ Стройка', hx + 46, hy - houseH - 6);
        return;
      }

      // Фасад дома по выбранному дизайну
      let wallCol = '#f8fafc';
      if (proj.exteriorStyle === 'brick') wallCol = '#b91c1c';
      else if (proj.exteriorStyle === 'stone_brick') wallCol = '#78716c';
      else if (proj.exteriorStyle === 'concrete') wallCol = proj.exteriorColor || '#94a3b8';

      ctx.fillStyle = wallCol;
      ctx.beginPath();
      ctx.roundRect(hx, hy - houseH, 96, houseH, 3);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Крыша коттеджа
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(hx - 8, hy - houseH);
      ctx.lineTo(hx + 48, hy - houseH - 22);
      ctx.lineTo(hx + 104, hy - houseH);
      ctx.closePath();
      ctx.fill();

      // Окна по этажам (светятся вечером/ночью)
      for (let f = 0; f < floors; f++) {
        const wy = hy - 26 - f * 25;
        ctx.fillStyle = isNight ? '#fef08a' : '#38bdf8';
        ctx.fillRect(hx + 14, wy, 20, 14);
        ctx.fillRect(hx + 60, wy, 20, 14);
      }
    });
  }

  if (window.Game) {
    Game.customScenes = Game.customScenes || {};
    Game.customScenes['lazurnye_berega'] = function(ctx, w, h) {
      drawLazurnyeScene(ctx, w, h);
    };
  }
  window.openLazurnyePlotsModal = function() {
    const re = getEstateState();
    const nowDay = getTotalDays();

    const rowsHtml = PLOTS_CATALOG.map(pl => {
      const owned = re.ownedPlots.includes(pl.id);
      const house = re.houses[pl.id];
      if (house && house.status === 'building' && nowDay >= (house.readyTotalDays || 0)) {
        house.status = 'ready';
      }

      let actionBtn = '';
      if (!owned) {
        actionBtn = `<button onclick="window._buyLazurnyePlot('${pl.id}')" style="padding:7px 11px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:11px;cursor:pointer;">Купить (${pl.price.toLocaleString('ru-RU')} ₽)</button>`;
      } else if (!house) {
        actionBtn = `<button onclick="if(window.openStroy25App)window.openStroy25App('order','${pl.id}');" style="padding:7px 11px;border-radius:7px;border:none;background:#0284c7;color:#fff;font-weight:bold;font-size:11px;cursor:pointer;">🏗️ Заказать дом</button>`;
      } else if (house.status === 'building') {
        const dLeft = Math.max(1, (house.readyTotalDays || nowDay) - nowDay);
        actionBtn = `<span style="font-size:11px;color:#facc15;font-weight:bold;">⏳ Строится (${dLeft} дн.)</span>`;
      } else {
        actionBtn = `<button onclick="window.enterCustomHouse('${pl.id}')" style="padding:7px 12px;border-radius:7px;border:none;background:#22c55e;color:#052e16;font-weight:900;font-size:11px;cursor:pointer;">🚪 Войти в дом</button>`;
      }

      return `
        <div style="background:#1e293b;border:1px solid ${owned ? '#38bdf8' : '#334155'};border-radius:9px;padding:9px;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:13px;font-weight:bold;color:#f8fafc;">🏡 ${pl.title}</div>
            <div style="font-size:11px;color:#94a3b8;">Площадь: <b>${pl.area}</b> • ${pl.view}</div>
            <div style="font-size:11px;color:${owned ? '#4ade80' : '#cbd5e1'};">${owned ? '✅ В вашей собственности' : 'Свободен к покупке'}</div>
          </div>
          <div style="flex-shrink:0;">${actionBtn}</div>
        </div>
      `;
    }).join('');

    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #38bdf8;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-weight:900;font-size:15px;color:#38bdf8;">🌊 ЗКП «Лазурные Берега» — Участки</span>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#334155;color:#fff;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="max-height:270px;overflow-y:auto;">${rowsHtml}</div>
      </div>
    `);
  };

  window._buyLazurnyePlot = function(plotId) {
    const pl = PLOTS_CATALOG.find(p => p.id === plotId);
    const re = getEstateState();
    if (!pl || re.ownedPlots.includes(plotId)) return;

    const finishBuy = function() {
      re.ownedPlots.push(plotId);
      Game.items = Game.items || [];
      Game.items.push({
        id: 'egrn_' + plotId,
        name: 'Выписка ЕГРН: ' + pl.title,
        type: 'doc',
        icon: '📜',
        desc: `Собственность на земельный участок (${pl.area}) в ЗКП «Лазурные Берега».`
      });
      Game.notify(`🎉 Вы приобрели ${pl.title}! Теперь можно заказать строительство коттеджа в «Строй25.рф».`);
    };

    Game.closeModal();
    if (typeof Game.requestPayment === 'function') {
      Game.requestPayment('Покупка участка — ' + pl.title, pl.price, finishBuy);
      setTimeout(function() {
        if (typeof Game.openPhone === 'function') {
          Game.openPhone(true);
          if (typeof Game.setPhoneScreen === 'function') Game.setPhoneScreen('sms');
        }
      }, 1800);
    } else if ((Game.money || 0) >= pl.price) {
      Game.money -= pl.price;
      finishBuy();
    } else {
      Game.notify('❌ Недостаточно средств для покупки участка!');
    }
  };
  window.enterCustomHouse = function(plotId) {
    const re = getEstateState();
    const house = re.houses[plotId];
    if (!house || house.status !== 'ready') return;
    re.activePlotId = plotId;
    re.activeFloor = 1;
    re.activeRoomIdx = 0;
    Game.location = 'custom_house';
    Game.isIndoors = true;
    Game.inOwnHouse = true;
    Game.closeModal();
    const pl = PLOTS_CATALOG.find(p => p.id === plotId);
    Game.notify('🏡 Вы вошли в свой коттедж (' + (pl ? pl.title : plotId) + ').');
  };

  function hookGosuslugiResidence() {
    if (!Game.phoneApps || typeof Game.phoneApps.gosuslugi !== 'function' || Game.phoneApps.gosuslugi._reHooked) return;
    const orig = Game.phoneApps.gosuslugi;
    Game.phoneApps.gosuslugi = function(body, el, btn, tab) {
      orig.apply(this, arguments);
      const re = getEstateState();
      const readyPlots = re.ownedPlots.filter(pid => re.houses[pid] && re.houses[pid].status === 'ready');
      if (tab === 'services' && readyPlots.length > 0) {
        const card = el('div', 'background:#1e293b;padding:8px;border-radius:8px;border-left:3px solid #22c55e;display:flex;flex-direction:column;gap:5px;');
        card.append(
          el('div', 'font-weight:700;font-size:11px;color:#f8fafc;', '🏡 Новое место проживания (ЗКП «Лазурные Берега»)'),
          el('div', 'font-size:10px;color:#94a3b8;', 'Оформить постоянную регистрацию в построенном доме'),
          btn('Выбрать дом для прописки', '#16a34a', function() {
            window.openSelectResidenceModal();
          })
        );
        body.appendChild(card);
      }
    };
    Game.phoneApps.gosuslugi._reHooked = true;
  }

  window.openSelectResidenceModal = function() {
    const re = getEstateState();
    const readyPlots = re.ownedPlots.filter(pid => re.houses[pid] && re.houses[pid].status === 'ready');
    const btns = readyPlots.map(pid => {
      const pl = PLOTS_CATALOG.find(p => p.id === pid);
      return `<button onclick="window._setRegisteredPlot('${pid}')" style="width:100%;padding:9px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;margin-bottom:6px;cursor:pointer;">📍 ${pl ? pl.title : pid}</button>`;
    }).join('');
    Game.openModal(`
      <div style="font-family:sans-serif;color:#f8fafc;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #22c55e;">
        <h3 style="margin:0 0 8px;color:#4ade80;">🏛️ Новое место проживания</h3>
        ${btns}
        <button onclick="Game.closeModal()" style="width:100%;padding:7px;border-radius:7px;border:none;background:#475569;color:#fff;cursor:pointer;">Отмена</button>
      </div>
    `);
  };

  window._setRegisteredPlot = function(pid) {
    const re = getEstateState();
    const pl = PLOTS_CATALOG.find(p => p.id === pid);
    re.registeredPlotId = pid;
    Game.houseOwned = true;
    Game.residenceAddress = 'ЗКП «Лазурные Берега», ' + (pl ? pl.title : pid);
    const dt = `${String(Game.day || 1).padStart(2, '0')}.${String(Game.month || 1).padStart(2, '0')}.${Game.year || 2025}`;
    if (Array.isArray(Game.gosNotices)) {
      Game.gosNotices.unshift({ title: 'МВД / МФЦ Приморского края', text: 'Оформлено новое место проживания: ' + Game.residenceAddress, date: dt });
    }
    Game.notify('✅ Новое место проживания оформлено: ' + Game.residenceAddress);
    Game.closeModal();
  };
  window.PLOTS_CATALOG = PLOTS_CATALOG;
  window.getEstateState = getEstateState;

  function setReBtn(id, icon, label, color, fn) {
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

  function delReBtn(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  setInterval(function() {
    if (!window.Game) return;
    hookGosuslugiResidence();
    const loc = Game.location || '';

    // Автобус М43: добавляем рейс до ЗКП «Лазурные Берега» с Седанки, УМВД и Вокзала
    const m43Stops = ['sedanka_city', 'police', 'station_square'];
    if (m43Stops.includes(loc) && !Game.isIndoors) {
      setReBtn('btn-bus-m43-lazurnye', '🚌', 'М43 Лазурные', '#0ea5e9', function() {
        if ((Game.money || 0) < 40) { Game.notify('❌ Проезд на автобусе М43 стоит 40 ₽!'); return; }
        Game.money -= 40;
        Game.minute = (Game.minute || 0) + 25;
        while (Game.minute >= 60) { Game.minute -= 60; Game.hour = ((Game.hour || 12) + 1) % 24; }
        Game.location = 'lazurnye_berega';
        Game.isIndoors = false;
        Game.notify('🚌 Вы приехали на автобусе М43 на конечную: ЗКП «Лазурные Берега» (-40 ₽).');
      });
    } else {
      delReBtn('btn-bus-m43-lazurnye');
    }

    // В ЗКП «Лазурные Берега»: управление участками и обратный автобус М43 в город
    if (loc === 'lazurnye_berega') {
      setReBtn('btn-lazurnye-plots', '🏡', 'Участки', '#22c55e', window.openLazurnyePlotsModal);
      setReBtn('btn-bus-m43-back', '🚌', 'М43 в город', '#38bdf8', function() {
        if ((Game.money || 0) < 40) { Game.notify('❌ Проезд стоит 40 ₽!'); return; }
        Game.money -= 40;
        Game.location = 'sedanka_city';
        Game.isIndoors = false;
        Game.notify('🚌 Автобус М43 доставил вас до ТРК «Седанка Сити» (-40 ₽).');
      });
    } else {
      delReBtn('btn-lazurnye-plots');
      delReBtn('btn-bus-m43-back');
    }
  }, 400);
})();
