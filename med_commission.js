// med_commission.js — Медкомиссия в Больнице ВКБ №1 (Окулист + Терапевт)
(function() {
  if (window._medCommissionLoaded) return;
  window._medCommissionLoaded = true;

  const SIVTSEV_ROWS = [
    { size: 42, letters: ['Ш', 'Б'] },
    { size: 32, letters: ['М', 'Н', 'К'] },
    { size: 24, letters: ['Ы', 'М', 'Б', 'Ш'] },
    { size: 18, letters: ['Б', 'Ы', 'Н', 'К', 'М'] },
    { size: 14, letters: ['И', 'Н', 'Ш', 'М', 'К'] }
  ];

  function getMedState() {
    if (!window.Game) return null;
    if (!Game.medCommission) {
      Game.medCommission = {
        oculistPassed: false,
        therapistPassed: false,
        passedDate: null,
        validUntilDay: 0,
        visionScore: '1.0 / 1.0'
      };
    }
    return Game.medCommission;
  }

  function isMedCommissionValid() {
    const st = getMedState();
    if (!st || !st.oculistPassed || !st.therapistPassed) return false;
    const totalDays = (Game.day || 1) + ((Game.month || 1) - 1) * 30 + ((Game.year || 2025) - 2025) * 365;
    return totalDays <= (st.validUntilDay || 999999);
  }
  window.openOculistExam = function() {
    const st = getMedState();
    if (!st) return;
    let step = 0;
    let score = 0;

    function renderOculistStep() {
      if (step >= SIVTSEV_ROWS.length) {
        if (score >= 4) {
          st.oculistPassed = true;
          st.visionScore = score === 5 ? '1.0 / 1.0' : '0.9 / 1.0';
          Game.notify('👁️ Окулист пройден! Зрение: ' + st.visionScore);
          Game.closeModal();
          setTimeout(window.openMedCommissionHub, 250);
        } else {
          Game.notify('❌ Вы ошиблись в буквах! Окулист не подписал обходной лист.');
          Game.closeModal();
        }
        return;
      }

      const row = SIVTSEV_ROWS[step];
      const targetIdx = Math.floor(Math.random() * row.letters.length);
      const targetLetter = row.letters[targetIdx];
      const options = ['Ш', 'Б', 'М', 'Н', 'К', 'Ы', 'И'];

      const lettersHtml = row.letters.map((l, idx) => {
        const isTarget = idx === targetIdx;
        return `<span style="display:inline-block;margin:0 8px;font-weight:900;font-size:${row.size}px;
          color:#111;border-bottom:${isTarget ? '4px solid #e11d48' : '4px solid transparent'};">${l}</span>`;
      }).join('');

      const btnsHtml = options.map(opt =>
        `<button onclick="window._oculistAnswer('${opt}','${targetLetter}')"
          style="padding:8px 13px;margin:4px;font-weight:bold;font-size:15px;border-radius:8px;
          border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;">${opt}</button>`
      ).join('');
      Game.openModal(`
        <div style="font-family:sans-serif;color:#e2e8f0;">
          <h3 style="margin:0 0 6px;color:#38bdf8;">👁️ Кабинет Окулиста (Строка ${step + 1}/5)</h3>
          <p style="font-size:12px;color:#94a3b8;margin:0 0 10px;">Назовите букву, подчёркнутую красной линией:</p>
          <div style="background:#ffffff;border-radius:10px;padding:18px 10px;text-align:center;
            border:2px solid #94a3b8;margin-bottom:12px;letter-spacing:2px;">
            ${lettersHtml}
          </div>
          <div style="text-align:center;">${btnsHtml}</div>
        </div>
      `);
    }

    window._oculistAnswer = function(chosen, correct) {
      if (chosen === correct) score++;
      step++;
      renderOculistStep();
    };

    renderOculistStep();
  };

  window.openTherapistExam = function() {
    const st = getMedState();
    if (!st) return;
    if (!st.oculistPassed) {
      Game.notify('⚠️ Сначала пройдите Окулиста!');
      return;
    }
    const hp = Math.round(Game.health || 100);
    const energy = Math.round(Game.energy !== undefined ? Game.energy : 100);
    const isCold = !!(Game.hasCold || (Game.illness && Game.illness !== 'none'));
    Game.openModal(`
      <div style="font-family:sans-serif;color:#e2e8f0;">
        <h3 style="margin:0 0 8px;color:#4ade80;">🩺 Кабинет Терапевта (Заключение)</h3>
        <div style="background:#1e293b;padding:10px;border-radius:8px;font-size:13px;line-height:1.6;">
          <div>👤 Пациент: <b>Барбарис Дёса Григорьевич</b></div>
          <div>👁️ Заключение окулиста: <b style="color:#4ade80;">Годен (${st.visionScore})</b></div>
          <div>❤️ Пульс и давление: <b>120/80 мм рт.ст. (Здоровье ${hp}%)</b></div>
          <div>⚡ Общий тонус: <b>${energy}%</b></div>
          <div>🌡️ Инфекции / простуда: <b style="color:${isCold ? '#f87171' : '#4ade80'};">${isCold ? 'Обнаружена простуда!' : 'Не выявлено'}</b></div>
        </div>
        <p style="font-size:12px;color:#94a3b8;margin:10px 0;">
          Для допуска к работе в СМП, РЖД и получению В/У здоровье должно быть ≥ 75%, без активной простуды.
        </p>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button onclick="Game.closeModal()" style="padding:8px 12px;border-radius:8px;border:none;background:#475569;color:#fff;cursor:pointer;">Закрыть</button>
          <button onclick="window._finishTherapistExam()" style="padding:8px 14px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;cursor:pointer;">Получить заключение</button>
        </div>
      </div>
    `);

    window._finishTherapistExam = function() {
      if (hp < 75 || isCold) {
        Game.notify('❌ Терапевт: вылечите простуду и восстановите здоровье выше 75%!');
        return;
      }
      st.therapistPassed = true;
      const totalDays = (Game.day || 1) + ((Game.month || 1) - 1) * 30 + ((Game.year || 2025) - 2025) * 365;
      st.validUntilDay = totalDays + 30;
      st.passedDate = `${String(Game.day || 1).padStart(2, '0')}.${String(Game.month || 1).padStart(2, '0')}.${Game.year || 2025}`;
      Game.hasMedCard = true;
      Game.medCommissionPassed = true;
            if (Array.isArray(Game.items) && !Game.items.some(i => String(i.name || '').toLowerCase().includes('мед'))) {
        Game.items.push({ id: 'med_card', name: 'Медкарта ВКБ №1', type: 'doc', desc: 'Заключение медкомиссии 003-В/у. Годен.' });
      }
      Game.notify('✅ Медкомиссия пройдена! Справка 003-В/у и допуск в Медкарту оформлены.');
      Game.closeModal();
    };
  };
  window.openMedCommissionHub = function() {
    const st = getMedState();
    const valid = isMedCommissionValid();

    Game.openModal(`
      <div style="font-family:sans-serif;color:#e2e8f0;">
        <h3 style="margin:0 0 6px;color:#38bdf8;">🏥 Медкомиссия ВКБ №1</h3>
        <p style="font-size:12px;color:#cbd5e1;margin:0 0 10px;">
          Требуется для оформления Медкарты, получения В/У, работы в РЖД и Скорой помощи (СМП). Стоимость: <b>1 200 ₽</b>.
        </p>
        <div style="background:#0f172a;padding:10px;border-radius:8px;font-size:13px;margin-bottom:12px;">
          <div>1. Окулист (таблица Ш Б М Н К): <b style="color:${st.oculistPassed ? '#4ade80' : '#fbbf24'};">${st.oculistPassed ? 'Пройден' : 'Ожидает'}</b></div>
          <div style="margin-top:4px;">2. Терапевт (осмотр и допуск): <b style="color:${st.therapistPassed ? '#4ade80' : '#fbbf24'};">${st.therapistPassed ? 'Пройден' : 'Ожидает'}</b></div>
          <div style="margin-top:6px;border-top:1px solid #334155;padding-top:6px;">
            Итоговый статус: <b style="color:${valid ? '#4ade80' : '#f87171'};">${valid ? 'ГОДЕН (допуск активен)' : 'НЕ ПРОЙДЕНА'}</b>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button onclick="window._payAndStartOculist()" style="flex:1;padding:9px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">👁️ К Окулисту</button>
          <button onclick="window.openTherapistExam()" style="flex:1;padding:9px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:bold;cursor:pointer;">🩺 К Терапевту</button>
          <button onclick="Game.closeModal()" style="padding:9px 12px;border-radius:8px;border:none;background:#475569;color:#fff;cursor:pointer;">Выйти</button>
        </div>
      </div>
    `);
  };

    window._payAndStartOculist = function() {
    const st = getMedState();
    if (st.oculistPassed) {
      window.openOculistExam();
      return;
    }
    Game.closeModal();
    if (typeof Game.requestPayment === 'function') {
      Game.requestPayment('Медкомиссия ВКБ №1', 1200, function() {
        window.openOculistExam();
      });
      Game.notify('📩 Запрос на оплату 1 200 ₽ отправлен в ДВБанк...');
      setTimeout(function() {
        if (typeof Game.openPhone === 'function') {
          Game.openPhone(true);
          if (typeof Game.setPhoneScreen === 'function') {
            Game.setPhoneScreen('sms');
          }
        }
      }, 1800);
    } else {
      window.openOculistExam();
    }
  };

  window.isMedCommissionValid = isMedCommissionValid;

   setInterval(function() {
    if (!window.Game) return;
    const loc = Game.location || '';
    const isHospital = loc === 'hospital_street' || loc === 'hospital' || loc === 'hospital_hall';
    const panel = document.getElementById('panel') || document.getElementById('side-panel');
    if (!panel) return;
    let btn = document.getElementById('btn-med-commission-native');

    if (isHospital) {
      if (!btn) {
        btn = document.createElement('div');
        btn.id = 'btn-med-commission-native';
        btn.className = 'neon-item';
        btn.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;margin:4px auto;user-select:none;';
        btn.innerHTML = '<div style="width:36px;height:36px;border-radius:50%;border:2px solid #38bdf8;background:rgba(15,23,42,0.85);display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 0 8px rgba(56,189,248,0.45);">📋</div><div style="font-size:10px;color:#e2e8f0;margin-top:2px;font-weight:600;">Медкомиссия</div>';
        btn.onclick = function(e) {
          e.stopPropagation();
          window.openMedCommissionHub();
        };
        panel.appendChild(btn);
      }
    } else if (btn) {
      btn.remove();
    }
  }, 400);
})();
