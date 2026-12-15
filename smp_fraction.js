// smp_fraction.js — Фракция СМП РФ (КПК, форма врача, выезды на карете скорой, редкий СЛР)
(function() {
  if (window._smpFractionLoaded) return;
  window._smpFractionLoaded = true;

  const NORMAL_CALLS = [
    { addr: 'Железнодорожный Вокзал (Площадь)', locId: 'station_square', patient: 'Морозова Е.С., 29 лет', complaint: 'Высокая температура 39.2°, озноб', diagnosis: 'Острая респираторная инфекция (ОРВИ)' },
    { addr: 'ул. Светланская, 45 (Двор)', locId: 'yard', patient: 'Ковалёв А.В., 54 года', complaint: 'Головокружение, давление 170/100', diagnosis: 'Гипертонический криз (нетяжёлый)' },
    { addr: 'ТРК «Седанка Сити» (Вход)', locId: 'sedanka_city', patient: 'Белова К.Д., 21 год', complaint: 'Тошнота, спазмы в животе', diagnosis: 'Острый гастрит / пищевое отравление' },
    { addr: 'Автошкола ДОСААФ', locId: 'driving_school', patient: 'Громов П.О., 18 лет', complaint: 'Учащённое сердцебиение, тревога', diagnosis: 'Вегетативный криз, тахикардия' },
    { addr: 'ГСК «Приморец» (Боксы)', locId: 'garages', patient: 'Сидоров В.Н., 41 год', complaint: 'Резкая боль в пояснице при подъёме', diagnosis: 'Острый радикулит (люмбаго)' },
    { addr: 'УМВД / ГИБДД (Дежурная часть)', locId: 'police', patient: 'Лейтенант Орлов Д.И., 33 года', complaint: 'Сильная мигрень, усталость', diagnosis: 'Переутомление, цефалгия' }
  ];

  const CRITICAL_CALLS = [
    { addr: 'ТРК «Седанка Сити» (Парковка)', locId: 'sedanka_city', patient: 'Ткаченко И.П., 61 год', complaint: 'Внезапно упал, не дышит!', diagnosis: 'Клиническая смерть! Остановка сердца — СЛР!' },
    { addr: 'ул. Светланская, 45 (Подъезд №2)', locId: 'yard', patient: 'Захаров М.Г., 57 лет', complaint: 'Острая боль за грудиной, потеря сознания', diagnosis: 'Острый инфаркт, остановка кровообращения — СЛР!' }
  ];

  function getSmpState() {
    if (!window.Game) return null;
    if (!Game.smp) {
      Game.smp = {
        employed: false,
        rank: 'Фельдшер СМП',
        onDuty: false,
        savedUniform: null,
        availableCalls: [],
        activeCall: null,
        callStage: 'idle', // idle | driving | arrived | examining | examined
        stats: { totalCalls: 0, successCalls: 0, fatalCalls: 0, shiftsOpened: 0, shiftsClosed: 0, cprCount: 0 }
      };
    }
    if (!Game.smp.stats) {
      Game.smp.stats = { totalCalls: 0, successCalls: 0, fatalCalls: 0, shiftsOpened: 0, shiftsClosed: 0, cprCount: 0 };
    }
    return Game.smp;
  }

  function hasInvDoc(kw) {
    return Array.isArray(Game.items) && Game.items.some(it => String(it.name || it.id || '').toLowerCase().includes(kw));
  }

  function checkSmpRequirements() {
    const medFlag = !!(Game.hasMedCard && (Game.medCommissionPassed || (window.isMedCommissionValid && window.isMedCommissionValid())));
    const hasMed = medFlag || hasInvDoc('мед');
    const hasLicense = !!(Game.hasDriverLicense || Game.driverLicense || hasInvDoc('в/у') || hasInvDoc('прав'));
    const hasMilId = !!(Game.hasMilitaryId || Game.militaryId || (Game.careerDocs && Game.careerDocs.militaryId) || hasInvDoc('воен'));
    return { hasMed, hasLicense, hasMilId, ok: hasMed && hasLicense && hasMilId };
  }
   function equipSmpUniform(putOn) {
    const smp = getSmpState();
    if (!smp) return;
    const blueTop = { id: 'smp_jacket', name: 'Куртка врача СМП РФ (голубая)', slot: 'body', style: 'sport', color: '#0284c7', isSmpUniform: true };
    const bluePants = { id: 'smp_pants', name: 'Брюки врача СМП РФ (голубые)', slot: 'legs', style: 'sport', color: '#0369a1', isSmpUniform: true };

    if (putOn) {
      if (!smp.savedUniform) {
        smp.savedUniform = {
          equipped: Game.equipped ? JSON.parse(JSON.stringify(Game.equipped)) : null,
          wear: Game.wear ? JSON.parse(JSON.stringify(Game.wear)) : null,
          clothes: Game.clothes ? JSON.parse(JSON.stringify(Game.clothes)) : null
        };
      }
      ['equipped', 'wear', 'clothes'].forEach(key => {
        if (!Game[key] || typeof Game[key] !== 'object') Game[key] = {};
        Game[key].body = Object.assign({}, blueTop);
        Game[key].torso = Object.assign({}, blueTop);
        Game[key].legs = Object.assign({}, bluePants);
        Game[key].pants = Object.assign({}, bluePants);
      });
      Game.smpUniformActive = true;
    } else {
      if (smp.savedUniform) {
        if (smp.savedUniform.equipped) Game.equipped = smp.savedUniform.equipped;
        if (smp.savedUniform.wear) Game.wear = smp.savedUniform.wear;
        if (smp.savedUniform.clothes) Game.clothes = smp.savedUniform.clothes;
        smp.savedUniform = null;
      }
      Game.smpUniformActive = false;
    }
  }

  function generateCallsBatch() {
    const smp = getSmpState();
    const count = 2 + Math.floor(Math.random() * 2); // 2-3 вызова на выбор
    const batch = [];
    for (let i = 0; i < count; i++) {
      // Критический вызов с СЛР примерно 1 раз на 15-20 вызовов (~6%)
      const isCrit = Math.random() < 0.06;
      const pool = isCrit ? CRITICAL_CALLS : NORMAL_CALLS;
      const tpl = pool[Math.floor(Math.random() * pool.length)];
      batch.push(Object.assign({
        id: 'call_' + Date.now() + '_' + i,
        critical: isCrit,
        reward: isCrit ? 2600 : 1400
      }, tpl));
    }
    smp.availableCalls = batch;
  }

  function startAmbulanceDrive(destLocId, destName, onArrived) {
    let progress = 0;
    const timer = setInterval(function() {
      progress += 25;
      Game.openModal(`
        <div style="font-family:sans-serif;color:#e2e8f0;text-align:center;">
          <h3 style="margin:0 0 6px;color:#ef4444;">🚑 В пути на карете СМП (Мигалки + Сирена)</h3>
          <p style="font-size:13px;color:#cbd5e1;margin:0 0 12px;">Маршрут: <b>${destName}</b></p>
          <div style="background:#0f172a;border-radius:10px;padding:4px;border:1px solid #334155;">
            <div style="width:${progress}%;height:14px;border-radius:8px;background:linear-gradient(90deg,#2563eb,#ef4444);transition:width 0.3s;"></div>
          </div>
          <div style="font-size:11px;color:#94a3b8;margin-top:8px;">Спецсигнал включён • Дорога свободна (${progress}%)</div>
        </div>
      `);
      if (progress >= 100) {
        clearInterval(timer);
        Game.location = destLocId;
        Game.isIndoors = false;
        Game.closeModal();
        if (typeof onArrived === 'function') onArrived();
      }
    }, 350);
  }
  window.openSmpHireModal = function() {
    const smp = getSmpState();
    const req = checkSmpRequirements();
    Game.openModal(`
      <div style="font-family:sans-serif;color:#e2e8f0;">
        <div style="font-size:11px;color:#38bdf8;margin-bottom:4px;">🌐 Госуслуги РФ → Услуги → Здравоохранение</div>
        <h3 style="margin:0 0 6px;color:#ef4444;">🚑 Трудоустройство в СМП г. Владивостока</h3>
        <p style="font-size:12px;color:#cbd5e1;margin:0 0 10px;">
          Должность: <b>Фельдшер-водитель выездной бригады СМП</b>. После принятия появится кнопка <b>«КПК»</b>.
        </p>
        <div style="background:#0f172a;padding:10px;border-radius:8px;font-size:13px;line-height:1.7;margin-bottom:12px;">
          <div>📋 Медкарта + Медкомиссия: <b style="color:${req.hasMed ? '#4ade80' : '#f87171'};">${req.hasMed ? 'Подтверждено' : 'Нет'}</b></div>
          <div>🪪 Водительские права (кат. B): <b style="color:${req.hasLicense ? '#4ade80' : '#f87171'};">${req.hasLicense ? 'Подтверждено' : 'Нет'}</b></div>
          <div>🎖️ Военный билет: <b style="color:${req.hasMilId ? '#4ade80' : '#f87171'};">${req.hasMilId ? 'Подтверждено' : 'Нет'}</b></div>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button onclick="Game.closeModal()" style="padding:8px 12px;border-radius:8px;border:none;background:#475569;color:#fff;cursor:pointer;">Закрыть</button>
          ${!smp.employed
            ? `<button onclick="window._hireToSmp()" style="padding:8px 14px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">Подать заявление</button>`
            : `<button onclick="window._quitSmp()" style="padding:8px 14px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-weight:bold;cursor:pointer;">Уволиться из СМП</button>`
          }
        </div>
      </div>
    `);
  };

    window.openSmpKpk = function() {
    const smp = getSmpState();
    if (!smp || !smp.employed) return;
    const loc = Game.location || '';
    const atHospital = loc === 'hospital_street' || loc === 'hospital' || loc === 'hospital_hall';

    if (!smp.onDuty) {
      Game.openModal(`
        <div style="font-family:sans-serif;color:#e2e8f0;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #0284c7;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span style="font-weight:900;color:#38bdf8;font-size:14px;">📟 КПК СМП РФ</span>
            <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#334155;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">✕ Закрыть</button>
          </div>
          <p style="font-size:12px;color:#cbd5e1;margin:0 0 12px;">
            Для выхода на линию и получения голубой формы врача СМП необходимо находиться в <b>Больнице ВКБ №1</b>.
          </p>
          <button onclick="window._smpStartShift()" style="width:100%;padding:12px;border-radius:9px;border:none;background:${atHospital ? '#16a34a' : '#334155'};color:#fff;font-weight:bold;font-size:14px;cursor:pointer;">
            🚑 Начать смену СМП ${atHospital ? '' : '(Только в Больнице)'}
          </button>
        </div>
      `);
      return;
    }

    Game.openModal(`
      <div style="font-family:sans-serif;color:#e2e8f0;background:#0f172a;padding:12px;border-radius:12px;border:2px solid #0284c7;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span style="font-weight:900;color:#38bdf8;font-size:14px;">📟 КПК СМП РФ • На линии</span>
          <button onclick="Game.closeModal()" style="padding:4px 9px;border-radius:6px;border:none;background:#334155;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">✕ Закрыть</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button onclick="window._smpEndShift()" style="padding:12px 8px;border-radius:9px;border:none;background:${atHospital ? '#dc2626' : '#334155'};color:#fff;font-weight:bold;font-size:13px;cursor:pointer;">
            🏁 Закончить смену<br><span style="font-size:10px;font-weight:normal;">(Только в Больнице)</span>
          </button>
          <button onclick="window.openSmpCallsList()" style="padding:12px 8px;border-radius:9px;border:none;background:#0284c7;color:#fff;font-weight:bold;font-size:13px;cursor:pointer;">
            📋 Вызовы (${smp.activeCall ? 'Активен' : smp.availableCalls.length})<br><span style="font-size:10px;font-weight:normal;">Принять / Отклонить</span>
          </button>
          <button onclick="window.openSmpStats()" style="padding:12px 8px;border-radius:9px;border:none;background:#4f46e5;color:#fff;font-weight:bold;font-size:13px;cursor:pointer;">
            📊 Статистика<br><span style="font-size:10px;font-weight:normal;">Инфо о сотруднике</span>
          </button>
          <button onclick="window._smpGoHomeHospital()" style="padding:12px 8px;border-radius:9px;border:none;background:#0d9488;color:#fff;font-weight:bold;font-size:13px;cursor:pointer;">
            🏥 Домой<br><span style="font-size:10px;font-weight:normal;">На карете к Больнице</span>
          </button>
        </div>
      </div>
    `);
  };

  window._hireToSmp = function() {
    const req = checkSmpRequirements();
    if (!req.ok) {
      Game.notify('❌ Госуслуги: нужны Медкомиссия, В/У кат. B и Военный билет!');
      return;
    }
    const smp = getSmpState();
    smp.employed = true;
    if (typeof Game.addWorkRecord === 'function') {
      Game.addWorkRecord('ГБУЗ «Станция СМП г. Владивостока»', 'Фельдшер выездной бригады');
    }
    Game.notify('✅ Вы приняты в СМП! На правой панели появилась кнопка «КПК».');
    Game.closeModal();
  };

  window._quitSmp = function() {
    const smp = getSmpState();
    if (smp.onDuty) equipSmpUniform(false);
    smp.employed = false;
    smp.onDuty = false;
    smp.activeCall = null;
    if (typeof Game.addWorkRecord === 'function') {
      Game.addWorkRecord('ГБУЗ «Станция СМП г. Владивостока»', 'Уволен по собственному желанию');
    }
    Game.notify('📄 Вы уволились из СМП.');
    Game.closeModal();
  };

  window._smpStartShift = function() {
    const loc = Game.location || '';
    const atHospital = loc === 'hospital_street' || loc === 'hospital' || loc === 'hospital_hall';
    if (!atHospital) {
      Game.notify('⚠️ Начать смену СМП можно только в Больнице ВКБ №1!');
      return;
    }
    const smp = getSmpState();
    smp.onDuty = true;
    smp.activeCall = null;
    smp.callStage = 'idle';
    smp.stats.shiftsOpened++;
    equipSmpUniform(true);
    generateCallsBatch();
    Game.notify('🚑 Смена СМП начата! Вы переоделись в синюю форму врача СМП РФ.');
    window.openSmpKpk();
  };

  window._smpEndShift = function() {
    const loc = Game.location || '';
    const atHospital = loc === 'hospital_street' || loc === 'hospital' || loc === 'hospital_hall';
    if (!atHospital) {
      Game.notify('⚠️ Закончить смену можно только в Больнице ВКБ №1! Нажмите «Домой» в КПК.');
      return;
    }
    const smp = getSmpState();
    smp.onDuty = false;
    smp.activeCall = null;
    smp.callStage = 'idle';
    smp.stats.shiftsClosed++;
    equipSmpUniform(false);
    Game.notify('🏁 Смена СМП завершена! Вы переоделись в повседневную одежду.');
    Game.closeModal();
  };

  window._smpGoHomeHospital = function() {
    const loc = Game.location || '';
    if (loc === 'hospital_street') {
      Game.notify('🏥 Карета СМП уже припаркована у Больницы ВКБ №1.');
      return;
    }
    startAmbulanceDrive('hospital_street', 'Подстанция СМП (Больница ВКБ №1)', function() {
      Game.notify('🏥 Вы вернулись на карете скорой помощи к Больнице ВКБ №1.');
    });
  };

  window.openSmpStats = function() {
    const smp = getSmpState();
    const s = smp.stats;
    Game.openModal(`
      <div style="font-family:sans-serif;color:#e2e8f0;background:#0f172a;padding:12px;border-radius:12px;border:1px solid #4f46e5;">
        <h3 style="margin:0 0 8px;color:#818cf8;">📊 Личная карточка сотрудника СМП</h3>
        <div style="font-size:13px;line-height:1.7;background:#1e293b;padding:10px;border-radius:8px;">
          <div>👤 Сотрудник: <b>Барбарис Дёса Григорьевич</b></div>
          <div>🩺 Должность: <b>${smp.rank}</b></div>
          <hr style="border-color:#334155;margin:6px 0;">
          <div>🚨 Всего принято вызовов: <b>${s.totalCalls}</b></div>
          <div>✅ Из них успешных: <b style="color:#4ade80;">${s.successCalls}</b></div>
          <div>⚰️ Из них смертельных: <b style="color:#f87171;">${s.fatalCalls}</b></div>
          <div>❤️ Проведено реанимаций (СЛР): <b style="color:#38bdf8;">${s.cprCount}</b></div>
          <div>📅 Смен открыто / закрыто: <b>${s.shiftsOpened} / ${s.shiftsClosed}</b></div>
        </div>
        <button onclick="window.openSmpKpk()" style="margin-top:10px;width:100%;padding:9px;border-radius:8px;border:none;background:#475569;color:#fff;font-weight:bold;cursor:pointer;">← Назад в КПК</button>
      </div>
    `);
  };
  window.openSmpCallsList = function() {
    const smp = getSmpState();
    if (!smp || !smp.onDuty) return;

    if (smp.activeCall) {
      window.openActiveSmpCall();
      return;
    }

    if (!smp.availableCalls.length) {
      generateCallsBatch();
    }

    const listHtml = smp.availableCalls.map((c, idx) => `
      <div style="background:#1e293b;padding:9px;border-radius:8px;margin-bottom:8px;border-left:4px solid #38bdf8;">
        <div style="font-weight:bold;font-size:13px;color:#f8fafc;">📍 ${c.addr}</div>
        <div style="font-size:12px;color:#cbd5e1;margin:2px 0;">👤 ${c.patient} — ${c.complaint}</div>
        <div style="display:flex;gap:6px;margin-top:6px;">
          <button onclick="window._acceptSmpCall(${idx})" style="flex:1;padding:7px;border-radius:6px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">✅ Принять</button>
          <button onclick="window._declineSmpCall(${idx})" style="padding:7px 10px;border-radius:6px;border:none;background:#475569;color:#fff;font-size:12px;cursor:pointer;">✖ Отклонить</button>
        </div>
      </div>
    `).join('');

    Game.openModal(`
      <div style="font-family:sans-serif;color:#e2e8f0;background:#0f172a;padding:12px;border-radius:12px;border:1px solid #0284c7;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h3 style="margin:0;color:#38bdf8;font-size:15px;">📋 Диспетчерская СМП «03»</h3>
          <button onclick="window._refreshSmpCalls()" style="padding:4px 8px;border-radius:6px;border:none;background:#1e293b;color:#38bdf8;font-size:11px;cursor:pointer;">🔄 Обновить</button>
        </div>
        ${listHtml}
        <button onclick="window.openSmpKpk()" style="width:100%;padding:8px;border-radius:8px;border:none;background:#334155;color:#fff;font-weight:bold;cursor:pointer;">← Назад в КПК</button>
      </div>
    `);
  };

  window._refreshSmpCalls = function() {
    generateCallsBatch();
    window.openSmpCallsList();
  };

  window._declineSmpCall = function(idx) {
    const smp = getSmpState();
    smp.availableCalls.splice(idx, 1);
    if (!smp.availableCalls.length) generateCallsBatch();
    window.openSmpCallsList();
  };

  window._acceptSmpCall = function(idx) {
    const smp = getSmpState();
    const chosen = smp.availableCalls[idx];
    if (!chosen) return;
    smp.availableCalls.splice(idx, 1);
    smp.activeCall = chosen;
    smp.callStage = 'arrived';
    smp.stats.totalCalls++;
    startAmbulanceDrive(chosen.locId, chosen.addr, function() {
      Game.notify('🚑 Карета СМП прибыла на место вызова!');
      window.openActiveSmpCall();
    });
  };
  window.openActiveSmpCall = function() {
    const smp = getSmpState();
    const c = smp.activeCall;
    if (!c) return;

    let stepHtml = '';
    if (smp.callStage === 'arrived') {
      stepHtml = `<button onclick="window._smpRunExam()" style="width:100%;padding:11px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;font-size:14px;cursor:pointer;">🩺 ОСМОТР</button>`;
    } else if (smp.callStage === 'examining') {
      stepHtml = `<div style="padding:12px;background:#1e293b;border-radius:8px;text-align:center;color:#fbbf24;font-weight:bold;">⏳ Проводится осмотр пациента...</div>`;
    } else if (smp.callStage === 'examined') {
      stepHtml = `
        <div style="background:#1e293b;padding:10px;border-radius:8px;border-left:4px solid ${c.critical ? '#ef4444' : '#22c55e'};margin-bottom:10px;">
          <div style="font-size:11px;color:#94a3b8;">ДИАГНОЗ ПОСЛЕ ОСМОТРА:</div>
          <div style="font-size:14px;font-weight:bold;color:${c.critical ? '#f87171' : '#4ade80'};margin-top:3px;">${c.diagnosis}</div>
        </div>
        ${c.critical
          ? `<button onclick="window.openSmpCprMinigame()" style="width:100%;padding:12px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-weight:900;font-size:14px;cursor:pointer;">❤️ СЛР (Реанимация 30:2)</button>`
          : `<button onclick="window._smpGivePill()" style="width:100%;padding:12px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:14px;cursor:pointer;">💊 ДАТЬ ТАБЛЕТКУ</button>`
        }`;
    }

    Game.openModal(`
      <div style="font-family:sans-serif;color:#e2e8f0;background:#0f172a;padding:12px;border-radius:12px;border:1px solid #ef4444;">
        <h3 style="margin:0 0 8px;color:#ef4444;">🚑 Активный вызов СМП</h3>
        <div style="background:#1e293b;padding:9px;border-radius:8px;font-size:13px;line-height:1.6;margin-bottom:10px;">
          <div>📍 Адрес: <b>${c.addr}</b></div>
          <div>👤 Пациент: <b>${c.patient}</b></div>
          <div>🗣️ Жалобы: <b>${c.complaint}</b></div>
        </div>
        ${stepHtml}
      </div>
    `);
  };

  window._smpRunExam = function() {
    const smp = getSmpState();
    smp.callStage = 'examining';
    window.openActiveSmpCall();
    setTimeout(function() {
      if (smp.callStage === 'examining') {
        smp.callStage = 'examined';
        window.openActiveSmpCall();
      }
    }, 2200);
  };

  window._smpGivePill = function() {
    const smp = getSmpState();
    const reward = smp.activeCall ? smp.activeCall.reward : 1400;
    Game.money = (Game.money || 0) + reward;
    smp.stats.successCalls++;
    smp.activeCall = null;
    smp.callStage = 'idle';
    Game.notify('💊 Таблетка выдана, помощь оказана! Премия: +' + reward + ' ₽. Откройте КПК для выбора следующего вызова.');
    Game.closeModal();
  };
  window.openSmpCprMinigame = function() {
    const smp = getSmpState();
    let compressions = 0, breaths = 0, cycles = 0;
    const neededCycles = 2;

    function renderCpr() {
      const needBreath = compressions >= 30 && breaths < 2;
      Game.openModal(`
        <div style="font-family:sans-serif;color:#e2e8f0;text-align:center;">
          <h3 style="margin:0 0 4px;color:#ef4444;">❤️ РЕАНИМАЦИЯ (СЛР 30:2)</h3>
          <p style="font-size:12px;color:#cbd5e1;margin:0 0 10px;">Цикл <b>${cycles + 1} из ${neededCycles}</b>: 30 нажатий на грудь + 2 вдоха мешком Амбу</p>
          <div style="background:#0f172a;padding:10px;border-radius:8px;margin-bottom:10px;font-size:14px;">
            <div>👐 Нажатия на грудь: <b style="color:#38bdf8;">${compressions} / 30</b></div>
            <div style="margin-top:4px;">🫁 Мешок Амбу: <b style="color:#4ade80;">${breaths} / 2</b></div>
          </div>
          <div style="display:flex;gap:8px;">
            <button onclick="window._cprPress()" ${needBreath ? 'disabled' : ''} style="flex:1;padding:12px 6px;border-radius:8px;border:none;font-weight:bold;background:${needBreath ? '#334155' : '#dc2626'};color:#fff;cursor:pointer;">👐 Грудь (${compressions}/30)</button>
            <button onclick="window._cprAmbu()" ${!needBreath ? 'disabled' : ''} style="flex:1;padding:12px 6px;border-radius:8px;border:none;font-weight:bold;background:${!needBreath ? '#334155' : '#16a34a'};color:#fff;cursor:pointer;">🫁 Амбу (${breaths}/2)</button>
          </div>
        </div>
      `);
    }

    window._cprPress = function() { if (compressions < 30) { compressions++; renderCpr(); } };
    window._cprAmbu = function() {
      if (compressions >= 30 && breaths < 2) {
        breaths++;
        if (breaths >= 2) {
          cycles++; compressions = 0; breaths = 0;
          if (cycles >= neededCycles) {
            Game.money = (Game.money || 0) + 2600;
            smp.stats.successCalls++;
            smp.stats.cprCount++;
            smp.activeCall = null;
            smp.callStage = 'idle';
            Game.notify('💓 Реанимация успешна! Пациент спасён (+2 600 ₽).');
            Game.closeModal();
            return;
          }
        }
        renderCpr();
      }
    };
    renderCpr();
  };

  function hookGosuslugiApp() {
    if (!Game.phoneApps || typeof Game.phoneApps.gosuslugi !== 'function' || Game.phoneApps.gosuslugi._smpHooked) return;
    const orig = Game.phoneApps.gosuslugi;
    Game.phoneApps.gosuslugi = function(body, el, btn, tab) {
      orig.apply(this, arguments);
      if (tab === 'services') {
        const smp = getSmpState();
        const card = el('div', 'background:#1e293b;padding:8px;border-radius:8px;border-left:3px solid #ef4444;display:flex;flex-direction:column;gap:5px;');
        card.append(
          el('div', 'font-weight:700;font-size:11px;color:#f8fafc;', smp.employed ? '🚑 СМП г. Владивостока (Вы в штате)' : '🚑 Трудоустройство в СМП (Скорая помощь)'),
          el('div', 'font-size:10px;color:#94a3b8;', 'ГБУЗ «Станция СМП г. Владивостока» • Минздрав ПК'),
          btn(smp.employed ? 'Статус / Увольнение' : 'Подать заявление', smp.employed ? '#475569' : '#2563eb', window.openSmpHireModal)
        );
        body.appendChild(card);
      }
    };
    Game.phoneApps.gosuslugi._smpHooked = true;
  }

    setInterval(function() {
    if (!window.Game) return;
    hookGosuslugiApp();
    const smp = getSmpState();
    const existingBtn = document.querySelector('[data-btn-id="btn-smp-kpk"], #btn-smp-kpk');

    if (smp && smp.employed) {
      if (!existingBtn && typeof Game.addButton === 'function') {
        Game.addButton({
          id: 'btn-smp-kpk',
          icon: '📟',
          label: 'КПК',
          color: '#38bdf8',
          onClick: function() { window.openSmpKpk(); }
        });
        setTimeout(function() {
          const allBtns = document.querySelectorAll('#panel .neon-item, #side-panel button, #side-panel div');
          allBtns.forEach(function(el) {
            if ((el.innerText || '').includes('КПК') && !el._kpkBound) {
              el._kpkBound = true;
              el.setAttribute('data-btn-id', 'btn-smp-kpk');
              el.onclick = function(e) {
                e.stopPropagation();
                window.openSmpKpk();
              };
            }
          });
        }, 50);
      }
    } else if (existingBtn && typeof Game.removeButton === 'function') {
      Game.removeButton('btn-smp-kpk');
    }
  }, 500);
})();
