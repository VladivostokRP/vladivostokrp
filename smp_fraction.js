// smp_fraction.js — Фракция СМП (устройство через Госуслуги -> Услуги + выезды + СЛР)
(function() {
  if (window._smpFractionLoaded) return;
  window._smpFractionLoaded = true;

  const SMP_CALLS_POOL = [
    { addr: 'ул. Светланская, 45 (Двор)', locId: 'yard', patient: 'Ковалёв А.В., 44 года', complaint: 'Резкая боль в груди, одышка', critical: true, diagnosis: 'Острый инфаркт, остановка дыхания!' },
    { addr: 'Железнодорожный Вокзал (Площадь)', locId: 'station_square', patient: 'Морозова Е.С., 29 лет', complaint: 'Высокая температура, слабость', critical: false, diagnosis: 'Острая вирусная инфекция (ОРВИ)' },
    { addr: 'ТРК «Седанка Сити» (Парковка)', locId: 'sedanka_city', patient: 'Ткаченко И.П., 58 лет', complaint: 'Потеря сознания у входа в ТЦ', critical: true, diagnosis: 'Клиническая смерть! Требуется СЛР!' },
    { addr: 'ГСК «Приморец» (Боксы)', locId: 'garages', patient: 'Сидоров В.Н., 37 лет', complaint: 'Отравление выхлопными газами', critical: true, diagnosis: 'Остановка сердца! Срочно СЛР!' },
    { addr: 'Автошкола ДОСААФ', locId: 'driving_school', patient: 'Белова К.Д., 19 лет', complaint: 'Паническая атака, скачок давления', critical: false, diagnosis: 'Вегетативный криз, тахикардия' }
  ];

  function getSmpState() {
    if (!window.Game) return null;
    if (!Game.smp) {
      Game.smp = {
        employed: false,
        rank: 'Фельдшер СМП',
        shiftsDone: 0,
        savedLives: 0,
        onDuty: false,
        activeCall: null,
        callStage: 'idle'
      };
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

  window.openSmpOffice = function(fromGosuslugi) {
    const smp = getSmpState();
    const req = checkSmpRequirements();
    const headerNote = fromGosuslugi
      ? `<div style="font-size:11px;color:#38bdf8;margin-bottom:4px;">🌐 Портал Госуслуги РФ → Услуги → Здравоохранение и кадры</div>`
      : '';

    if (!smp.employed) {
      Game.openModal(`
        <div style="font-family:sans-serif;color:#e2e8f0;">
          ${headerNote}
          <h3 style="margin:0 0 6px;color:#ef4444;">🚑 Заявление на работу в СМП г. Владивостока</h3>
          <p style="font-size:12px;color:#cbd5e1;margin:0 0 10px;">
            Вакансия: <b>Фельдшер-водитель выездной бригады СМП</b>. Оплата за вызов: <b>1 800 – 2 500 ₽</b>.
          </p>
          <div style="background:#0f172a;padding:10px;border-radius:8px;font-size:13px;line-height:1.7;margin-bottom:12px;">
            <div>📋 Медкарта + Медкомиссия: <b style="color:${req.hasMed ? '#4ade80' : '#f87171'};">${req.hasMed ? 'Подтверждено' : 'Нет'}</b></div>
            <div>🪪 Водительские права (кат. B): <b style="color:${req.hasLicense ? '#4ade80' : '#f87171'};">${req.hasLicense ? 'Подтверждено' : 'Нет'}</b></div>
            <div>🎖️ Военный билет: <b style="color:${req.hasMilId ? '#4ade80' : '#f87171'};">${req.hasMilId ? 'Подтверждено' : 'Нет'}</b></div>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <button onclick="Game.closeModal()" style="padding:8px 12px;border-radius:8px;border:none;background:#475569;color:#fff;cursor:pointer;">Закрыть</button>
            <button onclick="window._hireToSmp()" style="padding:8px 14px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">Подать заявление в СМП</button>
          </div>
        </div>
      `);
      return;
    }

    Game.openModal(`
      <div style="font-family:sans-serif;color:#e2e8f0;">
        ${headerNote}
        <h3 style="margin:0 0 6px;color:#ef4444;">🚑 Подстанция СМП №1 — Управление сменой</h3>
        <div style="background:#0f172a;padding:10px;border-radius:8px;font-size:13px;line-height:1.6;margin-bottom:12px;">
          <div>👨‍⚕️ Должность: <b>${smp.rank}</b></div>
          <div>🚨 Выполнено вызовов: <b>${smp.shiftsDone}</b> (Реанимаций СЛР: <b>${smp.savedLives}</b>)</div>
          <div>📡 Статус: <b style="color:${smp.onDuty ? '#4ade80' : '#94a3b8'};">${smp.onDuty ? 'На линии (карета СМП)' : 'Не на смене'}</b></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${!smp.onDuty
            ? `<button onclick="window._startSmpDuty()" style="flex:1;padding:9px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;cursor:pointer;">🚑 Заступить на смену</button>`
            : `<button onclick="window._endSmpDuty()" style="flex:1;padding:9px;border-radius:8px;border:none;background:#d97706;color:#fff;font-weight:bold;cursor:pointer;">🏁 Завершить смену</button>`
          }
          <button onclick="window._quitSmp()" style="padding:9px 12px;border-radius:8px;border:none;background:#7f1d1d;color:#fff;cursor:pointer;">Уволиться</button>
          <button onclick="Game.closeModal()" style="padding:9px 12px;border-radius:8px;border:none;background:#475569;color:#fff;cursor:pointer;">Закрыть</button>
        </div>
      </div>
    `);
  };

  window._hireToSmp = function() {
    const req = checkSmpRequirements();
    if (!req.ok) {
      Game.notify('❌ Госуслуги: не хватает документов (нужны Медкомиссия, В/У кат. B и Военный билет)!');
      return;
    }
    const smp = getSmpState();
    smp.employed = true;
    smp.rank = 'Фельдшер СМП';
    if (typeof Game.addWorkRecord === 'function') {
      Game.addWorkRecord('ГБУЗ «Станция СМП г. Владивостока»', 'Фельдшер выездной бригады');
    }
    if (Array.isArray(Game.sms)) {
      Game.sms.unshift({
        sender: 'Госуслуги РФ',
        text: 'Ваше заявление одобрено! Вы приняты на должность: Фельдшер СМП г. Владивостока. Выйти на смену можно в Больнице ВКБ №1 или через Госуслуги.',
        unread: true
      });
    }
    Game.notify('✅ Заявление одобрено! Вы приняты в СМП г. Владивостока!');
    window.openSmpOffice(true);
  };

  window._quitSmp = function() {
    const smp = getSmpState();
    smp.employed = false;
    smp.onDuty = false;
    smp.activeCall = null;
    smp.callStage = 'idle';
    if (typeof Game.addWorkRecord === 'function') {
      Game.addWorkRecord('ГБУЗ «Станция СМП г. Владивостока»', 'Уволен по собственному желанию');
    }
    Game.notify('📄 Вы уволились из СМП.');
    Game.closeModal();
  };

  window._startSmpDuty = function() {
    const smp = getSmpState();
    if (Game.location !== 'hospital_street' && Game.location !== 'hospital' && Game.location !== 'hospital_hall') {
      Game.location = 'hospital_street';
      Game.isIndoors = false;
    }
    smp.onDuty = true;
    smp.callStage = 'idle';
    smp.activeCall = null;
    Game.notify('🚨 Вы заступили на смену СМП у ВКБ №1! Ожидайте вызов...');
    Game.closeModal();
    setTimeout(window._dispatchSmpCall, 2500);
  };

  window._endSmpDuty = function() {
    const smp = getSmpState();
    smp.onDuty = false;
    smp.activeCall = null;
    smp.callStage = 'idle';
    Game.notify('🏁 Смена СМП завершена.');
    Game.closeModal();
  };

  window._dispatchSmpCall = function() {
    const smp = getSmpState();
    if (!smp || !smp.onDuty || smp.activeCall) return;
    const tpl = SMP_CALLS_POOL[Math.floor(Math.random() * SMP_CALLS_POOL.length)];
    smp.activeCall = Object.assign({}, tpl);
    smp.callStage = 'en_route';
    Game.notify('📻 ВЫЗОВ СМП: ' + tpl.addr + ' — ' + tpl.complaint);
    window.openSmpTablet();
  };

  window.openSmpTablet = function() {
    const smp = getSmpState();
    if (!smp || !smp.onDuty) return;
    const c = smp.activeCall;

    if (!c) {
      Game.openModal(`
        <div style="font-family:sans-serif;color:#e2e8f0;text-align:center;">
          <h3 style="color:#38bdf8;">📟 Планшет бригады СМП</h3>
          <p style="font-size:13px;color:#94a3b8;">Ожидание поступления вызова от диспетчера «03»...</p>
          <button onclick="window._dispatchSmpCall()" style="padding:9px 14px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">Принять ближайший вызов</button>
        </div>
      `);
      return;
    }

    let actionBlock = '';
    if (smp.callStage === 'en_route') {
      actionBlock = `<button onclick="window._smpArrive()" style="width:100%;padding:11px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-weight:bold;font-size:14px;cursor:pointer;">🚨 Прибыть на вызов (Мигалки)</button>`;
    } else if (smp.callStage === 'arrived') {
      actionBlock = `<button onclick="window._smpStartExam()" style="width:100%;padding:11px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;font-size:14px;cursor:pointer;">🩺 ОСМОТР</button>`;
    } else if (smp.callStage === 'examining') {
      actionBlock = `<div style="padding:12px;background:#1e293b;border-radius:8px;text-align:center;color:#fbbf24;font-weight:bold;">⏳ Идёт первичный осмотр, измерение пульса и сатурации...</div>`;
    } else if (smp.callStage === 'examined') {
      actionBlock = `
        <div style="background:#1e293b;padding:10px;border-radius:8px;border-left:4px solid ${c.critical ? '#ef4444' : '#f59e0b'};margin-bottom:10px;">
          <div style="font-size:11px;color:#94a3b8;">РЕЗУЛЬТАТ ОСМОТРА:</div>
          <div style="font-size:14px;font-weight:bold;color:${c.critical ? '#f87171' : '#fde047'};margin-top:3px;">${c.diagnosis}</div>
        </div>
        ${c.critical
          ? `<button onclick="window.openSmpCprMinigame()" style="width:100%;padding:12px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-weight:900;font-size:15px;cursor:pointer;">❤️ СЛР (Реанимация 30:2)</button>`
          : `<button onclick="window._smpGiveMedicine()" style="width:100%;padding:12px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:14px;cursor:pointer;">💊 ДАТЬ ЛЕКАРСТВО</button>`
        }`;
    }

    Game.openModal(`
      <div style="font-family:sans-serif;color:#e2e8f0;">
        <h3 style="margin:0 0 8px;color:#ef4444;">🚑 Вызов СМП — Карта пациента</h3>
        <div style="background:#0f172a;padding:10px;border-radius:8px;font-size:13px;line-height:1.6;margin-bottom:12px;">
          <div>📍 Адрес: <b>${c.addr}</b></div>
          <div>👤 Пациент: <b>${c.patient}</b></div>
          <div>🗣️ Повод: <b>${c.complaint}</b></div>
        </div>
        ${actionBlock}
      </div>
    `);
  };

  window._smpArrive = function() {
    const smp = getSmpState();
    if (!smp || !smp.activeCall) return;
    if (smp.activeCall.locId) Game.location = smp.activeCall.locId;
    Game.isIndoors = false;
    smp.callStage = 'arrived';
    Game.notify('🚑 Бригада СМП прибыла по адресу: ' + smp.activeCall.addr);
    window.openSmpTablet();
  };

  window._smpStartExam = function() {
    const smp = getSmpState();
    smp.callStage = 'examining';
    window.openSmpTablet();
    setTimeout(function() {
      if (smp.callStage === 'examining') {
        smp.callStage = 'examined';
        Game.notify('📋 Результат осмотра готов!');
        window.openSmpTablet();
      }
    }, 3000);
  };

  window._smpGiveMedicine = function() {
    const smp = getSmpState();
    const reward = 1800;
    Game.money = (Game.money || 0) + reward;
    smp.shiftsDone++;
    smp.activeCall = null;
    smp.callStage = 'idle';
    Game.notify('💊 Лекарство введено! Состояние стабилизировано. Премия: +' + reward + ' ₽');
    Game.closeModal();
    if (smp.onDuty) setTimeout(window._dispatchSmpCall, 4000);
  };

  window.openSmpCprMinigame = function() {
    const smp = getSmpState();
    let compressions = 0;
    let breaths = 0;
    let cycles = 0;
    const neededCycles = 2;

    function renderCpr() {
      const needBreath = compressions >= 30 && breaths < 2;
      Game.openModal(`
        <div style="font-family:sans-serif;color:#e2e8f0;text-align:center;">
          <h3 style="margin:0 0 4px;color:#ef4444;">❤️ РЕАНИМАЦИЯ (СЛР 30:2)</h3>
          <p style="font-size:12px;color:#cbd5e1;margin:0 0 10px;">
            Цикл <b>${cycles + 1} из ${neededCycles}</b>: сделайте <b>30 нажатий на грудь</b>, затем <b>2 вдоха мешком Амбу</b>!
          </p>
          <div style="background:#0f172a;padding:12px;border-radius:10px;margin-bottom:12px;">
            <div style="font-size:15px;margin-bottom:6px;">👐 Компрессии грудной клетки: <b style="color:#38bdf8;">${compressions} / 30</b></div>
            <div style="font-size:15px;">🫁 Вдохи мешком Амбу: <b style="color:#4ade80;">${breaths} / 2</b></div>
          </div>
          <div style="display:flex;gap:10px;">
            <button onclick="window._cprPressChest()" ${needBreath ? 'disabled' : ''}
              style="flex:1;padding:14px 8px;border-radius:10px;border:none;font-weight:900;font-size:14px;cursor:pointer;
              background:${needBreath ? '#334155' : '#dc2626'};color:#fff;">
              👐 Нажать на грудь (${compressions}/30)
            </button>
            <button onclick="window._cprAmbuBreath()" ${!needBreath ? 'disabled' : ''}
              style="flex:1;padding:14px 8px;border-radius:10px;border:none;font-weight:900;font-size:14px;cursor:pointer;
              background:${!needBreath ? '#334155' : '#16a34a'};color:#fff;">
              🫁 Мешок Амбу (${breaths}/2)
            </button>
          </div>
        </div>
      `);
    }

    window._cprPressChest = function() {
      if (compressions < 30) {
        compressions++;
        renderCpr();
      }
    };

    window._cprAmbuBreath = function() {
      if (compressions >= 30 && breaths < 2) {
        breaths++;
        if (breaths >= 2) {
          cycles++;
          compressions = 0;
          breaths = 0;
          if (cycles >= neededCycles) {
            const reward = 2500;
            Game.money = (Game.money || 0) + reward;
            smp.shiftsDone++;
            smp.savedLives++;
            smp.activeCall = null;
            smp.callStage = 'idle';
            Game.notify('💓 Сердце запущено! Пациент спасён и доставлен в ВКБ №1! Премия: +' + reward + ' ₽');
            Game.closeModal();
            if (smp.onDuty) setTimeout(window._dispatchSmpCall, 4500);
            return;
          } else {
            Game.notify('🔄 Цикл СЛР завершён! Продолжайте реанимацию (Цикл 2)...');
          }
        }
        renderCpr();
      }
    };

    renderCpr();
  };

  function hookGosuslugiApp() {
    if (!Game.phoneApps || typeof Game.phoneApps.gosuslugi !== 'function' || Game.phoneApps.gosuslugi._smpHooked) return;
    const origGosuslugi = Game.phoneApps.gosuslugi;
    Game.phoneApps.gosuslugi = function(body, el, btn, tab) {
      origGosuslugi.apply(this, arguments);
      if (tab === 'services') {
        const smp = getSmpState();
        const card = el('div', 'background:#1e293b;padding:8px;border-radius:8px;border-left:3px solid #ef4444;display:flex;flex-direction:column;gap:5px;');
        card.append(
          el('div', 'font-weight:700;font-size:11px;color:#f8fafc;', smp.employed ? '🚑 СМП г. Владивостока (Вы в штате)' : '🚑 Трудоустройство в СМП (Скорая помощь)'),
          el('div', 'font-size:10px;color:#94a3b8;', 'ГБУЗ «Станция СМП г. Владивостока» • Минздрав ПК'),
          btn(smp.employed ? 'Управление сменой СМП' : 'Подать заявление', smp.employed ? '#16a34a' : '#2563eb', () => {
            const dt = String(Game.day || 1).padStart(2, '0') + '.' + String(Game.month || 1).padStart(2, '0') + '.' + (Game.year || 2025);
            if (Array.isArray(Game.gosNotices)) {
              Game.gosNotices.unshift({
                title: 'Минздрав Приморского края (СМП)',
                text: 'Открыт портал кадров ГБУЗ «Станция СМП г. Владивостока».',
                date: dt
              });
            }
            window.openSmpOffice(true);
          })
        );
        body.appendChild(card);
      }
    };
    Game.phoneApps.gosuslugi._smpHooked = true;
  }

  if (Array.isArray(Game.onTickHooks)) {
    Game.onTickHooks.push(function() {
      hookGosuslugiApp();
      const smp = getSmpState();
      const loc = Game.location || '';
      const isHospital = loc === 'hospital_street' || loc === 'hospital' || loc === 'hospital_hall';

      if (isHospital) {
        if (!document.getElementById('btn-smp-office')) {
          Game.addButton({
            id: 'btn-smp-office',
            icon: '🚑',
            label: 'Смена СМП',
            color: '#ef4444',
            onClick: function() { window.openSmpOffice(false); }
          });
        }
      } else {
        Game.removeButton('btn-smp-office');
      }

      if (smp && smp.onDuty) {
        if (!document.getElementById('btn-smp-tablet')) {
          Game.addButton({
            id: 'btn-smp-tablet',
            icon: '📟',
            label: 'Вызов СМП',
            color: '#f87171',
            onClick: window.openSmpTablet
          });
        }
      } else {
        Game.removeButton('btn-smp-tablet');
      }
    });
  }
})();

