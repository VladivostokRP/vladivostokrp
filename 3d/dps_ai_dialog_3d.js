// 3d/dps_ai_dialog_3d.js — ИИ-диалог с инспектором ДПС в чате (/me, /do, штрафы + 15к, розыск) (v2)
(function () {
  'use strict';

  const VLDpsAiDialog = {
    initialized: false,
    dialogActive: false,
    inspectorReached: false,
    busyThinking: false,
    officer: null,
    violation: '',
    history: [],
    turnCount: 0,

    init() {
      if (this.initialized) return;
      if (!window.VLDpsSystem || !window.VLHud) {
        setTimeout(() => this.init(), 300);
        return;
      }
      this.initialized = true;
      this._hookChatInput();
      this._startWatcherLoop();
    },

    _startWatcherLoop() {
      let last = performance.now();
      const loop = (now) => {
        requestAnimationFrame(loop);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;

        const dps = window.VLDpsSystem;
        if (!dps || !dps.initialized) return;

        if (dps.state === 'ARREST_DIALOG' && !this.dialogActive) {
          this._beginInspection(dps);
        }

        if (this.dialogActive && dps.world) {
          const sc = dps.world.getScooter();
          const pPos = (VLState.inVehicle && sc) ? sc.mesh.group.position : dps.world.player.position;
          const speed = (VLState.inVehicle && sc) ? Math.abs(sc.speed) : 0;

          if (speed > 2.2) {
            this._abortDialogToChase(dps);
            return;
          }

          if (this.officer && !this.inspectorReached) {
            this._moveOfficerToPlayer(dt, pPos);
          }
        }
      };
      requestAnimationFrame(loop);
    },
    _beginInspection(dps) {
      this.dialogActive = true;
      this.inspectorReached = false;
      this.busyThinking = false;
      this.turnCount = 0;
      this.officer = dps.officers[0];
      this.violation = dps.violationReason || 'нарушение правил дорожного движения';
      this.history = [];

      if (this.officer) {
        this.officer.inCar = false;
        this.officer.mesh.visible = true;
      }
    },

    _moveOfficerToPlayer(dt, playerPos) {
      const off = this.officer;
      const targetSpot = new THREE.Vector3(playerPos.x + 1.15, 0, playerPos.z - 0.55);
      const toTarget = new THREE.Vector3().subVectors(targetSpot, off.mesh.position);
      toTarget.y = 0;
      const dist = toTarget.length();

      if (dist > 0.35) {
        toTarget.normalize();
        off.mesh.position.addScaledVector(toTarget, 2.5 * dt);
        off.mesh.rotation.y = Math.atan2(toTarget.x, toTarget.z);
        if (off.rig) off.rig.update(dt, { isMoving: true, isSprinting: false, isCrouching: false });
      } else {
        this.inspectorReached = true;
        off.mesh.lookAt(playerPos.x, 0, playerPos.z);
        if (off.rig) {
          off.rig.playAnim('salute');
          off.rig.update(dt, { isMoving: false, isSprinting: false, isCrouching: false });
        }
        this._sendInitialRpGreeting();
      }
    },

    _sendInitialRpGreeting() {
      const dps = window.VLDpsSystem;
      const fullName = `${this.officer.rank} ${this.officer.name}`;
      const extraText = (dps && dps.disobedienceFinePending)
        ? ' Кроме того, вы не остановились сразу и игнорировали законные требования (штраф 15 000 ₽ за неподчинение).'
        : '';

      VLHud.addChatMessage('/do Стекло/шлем водителя закрыт, двигатель работает.', '#38bdf8');
      VLHud.addChatMessage(`/me ${this.officer.name} приложил правую руку к фуражке, затем постучал костяшками пальцев по борту`, '#c084fc');
      const greeting = `Здравия желаю! Инспектор ДПС УМВД по г. Владивостоку, ${fullName}. Причина остановки: ${this.violation}.${extraText} Будьте добры, ваши документы на транспорт и водительское удостоверение.`;
      VLHud.addChatMessage(`[ДПС | ${this.officer.name}] ${greeting}`, '#60a5fa');
      VLHud.addChatMessage('[Подсказка] Нажмите T (или F6), чтобы ответить инспектору или отыграть /me и /do.', '#94a3b8');

      this.history.push({ role: 'assistant', content: greeting });
    },
        _hookChatInput() {
      window.addEventListener('keydown', (e) => {
        if (e.code !== 'Enter' || !this.dialogActive) return;
        const active = document.activeElement;
        if (!active || (active.tagName !== 'INPUT' && active.tagName !== 'TEXTAREA')) return;

        const text = (active.value || '').trim();
        if (!text) return;

        setTimeout(() => {
          this._handlePlayerMessage(text);
        }, 120);
      }, true);
    },

    async _handlePlayerMessage(playerText) {
      if (!this.dialogActive || this.busyThinking) return;
      this.busyThinking = true;
      this.turnCount += 1;
      this.history.push({ role: 'user', content: playerText });

      VLHud.addChatMessage(`/do ${this.officer.name} внимательно слушает водителя...`, '#94a3b8');

      try {
        const aiReply = await this._queryFreeAiInspector(playerText);
        this._processAiDecision(aiReply);
      } catch (err) {
        const fallbackReply = this._localSmartInspectorReply(playerText);
        this._processAiDecision(fallbackReply);
      } finally {
        this.busyThinking = false;
      }
    },
        async _queryFreeAiInspector(playerText) {
      const dps = window.VLDpsSystem;
      const disobNote = (dps && dps.disobedienceFinePending)
        ? 'Водитель остановился только после начала погони (на 1-м или 2-м требовании), поэтому помимо штрафа за ПДД ему автоматически добавится 15 000 рублей за неподчинение.'
        : 'Водитель остановился сразу по первому жесту на посту.';

      const systemPrompt = [
        `Ты — ${this.officer.rank} ДПС ГИБДД УМВД России по г. Владивостоку ${this.officer.name}.`,
        `Ты остановил водителя на Привокзальной площади Владивостока за нарушение: "${this.violation}". ${disobNote}`,
        `У водителя сейчас ${VLState.cash || 0} рублей наличными. Ход диалога №${this.turnCount}.`,
        `Отвечай строго на русском языке, коротко (1-3 предложения), реалистично как российский инспектор ДПС в CRMP / Amazing Online.`,
        `Обязательно используй РП-отыгровки /me и /do с новой строки перед репликой, если совершаешь действие (проверяешь документы, выписываешь постановление, возвращаешь права).`,
        `В самом конце ответа добавь ОДИН служебный тег решения:`,
        `[ACTION:CONTINUE] — если диалог продолжается (ждёшь документы или объяснение);`,
        `[ACTION:FINE:1500] — если выписываешь штраф за ПДД (укажи сумму от 500 до 5000) и отпускаешь водителя;`,
        `[ACTION:WARN] — если отпускаешь с устным предупреждением (без штрафа за ПДД);`,
        `[ACTION:CHASE] — если водитель грубо хамит, угрожает, пытается дать взятку или отказывается подчиняться (объявляешь в розыск).`
      ].join(' ');

      const messages = [
        { role: 'system', content: systemPrompt },
        ...this.history.slice(-6)
      ];

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7500);

      const resp = await fetch('https://pollinations.ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ model: 'openai', messages, temperature: 0.7 })
      });
      clearTimeout(timeoutId);

      if (!resp.ok) throw new Error('AI gateway unavailable');
      const data = await resp.json();
      const raw = data && data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : '';
      if (!raw) throw new Error('Empty AI reply');
      return raw;
    },
    _localSmartInspectorReply(playerText) {
      const low = playerText.toLowerCase();

      if (low.includes('взятк') || low.includes('договорим') || low.includes('на лапу') || low.includes('пошел') || low.includes('иди на') || low.includes('мусор')) {
        return `/me ${this.officer.name} нахмурился и потянулся рукой к рации на плече\nГражданин, это уже статья! Попытка дачи взятки или оскорбление сотрудника при исполнении! [ACTION:CHASE]`;
      }

      if (low.includes('/me') || low.includes('/do') || low.includes('прав') || low.includes('документ') || low.includes('паспорт') || low.includes('стс') || low.includes('держи') || low.includes('вот')) {
        return `/me ${this.officer.name} взял документы у водителя, сверил фотографию и пробил данные по базе ГИБДД\n/do Документы в полном порядке.\nС документами всё чисто, но за "${this.violation}" оформляю постановление на 1 500 рублей. Оплачивайте и больше не нарушайте! [ACTION:FINE:1500]`;
      }

      if (low.includes('извин') || low.includes('прост') || low.includes('случайн') || low.includes('первый раз') || low.includes('виноват')) {
        if (this.turnCount >= 2) {
          return `/me ${this.officer.name} строго посмотрел на водителя и кивнул\nНа первый раз по ПДД ограничимся предупреждением. Будьте внимательнее на дорогах Владивостока, проезжайте! [ACTION:WARN]`;
        }
        return `/me ${this.officer.name} постучал пальцем по планшету\nПризнание вины — это хорошо, но документы для проверки всё равно предъявите! [ACTION:CONTINUE]`;
      }

      if (this.turnCount >= 3) {
        return `/me ${this.officer.name} заполнил бланк административного протокола и передал копию водителю\nОформляю штраф 2 000 рублей за нарушение ПДД. Всего доброго! [ACTION:FINE:2000]`;
      }

      return `/me ${this.officer.name} скрестил руки на груди и посмотрел на водителя\nГражданин, не задерживайте экипаж. Предъявите водительское удостоверение через /me и /do! [ACTION:CONTINUE]`;
    },
    _processAiDecision(rawText) {
      let action = 'CONTINUE';
      let fineAmount = 1500;

      const fineMatch = rawText.match(/\[ACTION:FINE:(\d+)\]/i);
      if (fineMatch) {
        action = 'FINE';
        fineAmount = Math.max(500, Math.min(10000, parseInt(fineMatch[1], 10) || 1500));
      } else if (/\[ACTION:WARN\]/i.test(rawText)) {
        action = 'WARN';
      } else if (/\[ACTION:CHASE\]/i.test(rawText)) {
        action = 'CHASE';
      }

      const cleanText = rawText.replace(/\[ACTION:[^\]]+\]/gi, '').trim();
      this.history.push({ role: 'assistant', content: cleanText });

      cleanText.split('\n').map(l => l.trim()).filter(Boolean).forEach(line => {
        if (line.startsWith('/me')) {
          VLHud.addChatMessage(line, '#c084fc');
        } else if (line.startsWith('/do')) {
          VLHud.addChatMessage(line, '#38bdf8');
        } else {
          VLHud.addChatMessage(`[ДПС | ${this.officer.name}] ${line}`, '#60a5fa');
        }
      });

      if (action === 'FINE') {
        this._applyFineAndRelease(fineAmount);
      } else if (action === 'WARN') {
        this._releaseWithWarning();
      } else if (action === 'CHASE') {
        this._abortDialogToChase(window.VLDpsSystem);
      }
    },

    _applyFineAndRelease(amount) {
      const dps = window.VLDpsSystem;
      const isDisobedience = Boolean(dps && dps.disobedienceFinePending);
      const totalFine = isDisobedience ? (amount + 15000) : amount;
      const label = isDisobedience
        ? `${amount.toLocaleString('ru-RU')} ₽ (ПДД) + 15 000 ₽ (неподчинение) = ${totalFine.toLocaleString('ru-RU')} ₽`
        : `${totalFine.toLocaleString('ru-RU')} ₽`;

      if ((VLState.cash || 0) >= totalFine) {
        VLState.cash -= totalFine;
        VLHud.addChatMessage(`[Штраф ГИБДД] Списано ${label}. Можете продолжать движение.`, '#facc15');
      } else {
        VLState.cash = 0;
        VLHud.addChatMessage(`[Штраф ГИБДД] Выписан штраф ${label} (списан остаток наличных). Можете ехать.`, '#facc15');
      }
      if (dps) dps.disobedienceFinePending = false;
      this._finishDialogAndReturnOfficer();
    },
    _releaseWithWarning() {
      const dps = window.VLDpsSystem;
      const isDisobedience = Boolean(dps && dps.disobedienceFinePending);

      if (isDisobedience) {
        if ((VLState.cash || 0) >= 15000) {
          VLState.cash -= 15000;
          VLHud.addChatMessage('[Штраф ГИБДД] По ПДД — предупреждение, но за неподчинение требованию об остановке списано 15 000 ₽.', '#facc15');
        } else {
          VLState.cash = 0;
          VLHud.addChatMessage('[Штраф ГИБДД] По ПДД — предупреждение, списан остаток за неподчинение (15 000 ₽).', '#facc15');
        }
        dps.disobedienceFinePending = false;
      } else {
        VLHud.addChatMessage('[ДПС] Инспектор отпустил вас с устным предупреждением. Счастливого пути!', '#4ade80');
      }
      this._finishDialogAndReturnOfficer();
    },

    _finishDialogAndReturnOfficer() {
      this.dialogActive = false;
      this.inspectorReached = false;
      const dps = window.VLDpsSystem;
      if (!dps) return;

      dps.carState.sirenOn = false;
      dps._resetPatrolToPost();

      dps.state = 'COOLDOWN';
      setTimeout(() => {
        if (dps.state === 'COOLDOWN') dps.state = 'POST_WATCH';
      }, 6000);
    },

    _abortDialogToChase(dps) {
      this.dialogActive = false;
      this.inspectorReached = false;
      VLHud.addChatMessage(`[ДПС | ${this.officer ? this.officer.name : 'Инспектор'}] Стой! Куда поехал?! Всем постам, задержание!`, '#ef4444');
      dps._beginChase();
    }
  };

  window.VLDpsAiDialog = VLDpsAiDialog;
  VLDpsAiDialog.init();
})();
