window.VL_PDD_EXAM = {
  qIdx: 0,
  correctCount: 0,
  wrongCount: 0,
  selectedAns: null,
  practiceStep: 0,
  practiceErrors: 0,
  practiceLoopId: null,
  carState: null,

  questions: [
    {
      q: 'Вы подъезжаете к нерегулируемому перекрёстку равнозначных дорог и видите автомобиль справа. Ваши действия?',
      opts: ['Проехать перекрёсток первым', 'Уступить дорогу транспортному средству справа', 'Подать звуковой сигнал и проехать'],
      ans: 1, scene: 'cross_equal'
    },
    {
      q: 'Что запрещает дорожный знак «Въезд запрещён» (красный круг с белым горизонтальным прямоугольником)?',
      opts: ['Въезд всех транспортных средств в данном направлении', 'Только остановку и стоянку', 'Поворот направо'],
      ans: 0, scene: 'sign_brick'
    },
    {
      q: 'Какой максимальной скорости разрешается движение легковых автомобилей в населённых пунктах, если нет иных знаков?',
      opts: ['40 км/ч', '60 км/ч', '80 км/ч'],
      ans: 1, scene: 'city_speed'
    },
    {
      q: 'На светофоре горит красный сигнал вместе с включённой зелёной стрелкой в дополнительной секции. Можно ли повернуть?',
      opts: ['Можно, уступив дорогу ТС с других направлений', 'Запрещено до включения основного зелёного', 'Можно без остановки и без уступки'],
      ans: 0, scene: 'traffic_arrow'
    },
    {
      q: 'Разрешено ли пересекать одинарную сплошную линию разметки 1.1 для обгона тихоходного транспорта?',
      opts: ['Разрешено при скорости менее 30 км/ч', 'Категорически запрещено', 'Разрешено в светлое время суток'],
      ans: 1, scene: 'solid_line'
    },
    {
      q: 'Перед нерегулируемым пешеходным переходом остановился соседний автомобиль. Ваши действия?',
      opts: ['Объехать его по соседней полосе без снижения скорости', 'Снизить скорость или остановиться, убедившись в отсутствии пешеходов', 'Посигналить пешеходам'],
      ans: 1, scene: 'ped_cross'
    },
    {
      q: 'Вы въезжаете на перекрёсток с круговым движением (знак 4.3 без знаков приоритета). Кто имеет преимущество?',
      opts: ['Водитель, въезжающий на круг', 'Транспортные средства, уже движущиеся по кругу', 'Тот, кто движется быстрее'],
      ans: 1, scene: 'roundabout'
    },
    {
      q: 'Что означает мигающий жёлтый сигнал светофора на перекрёстке?',
      opts: ['Светофор неисправен, перекрёсток считается нерегулируемым', 'Запрещает движение, как красный сигнал', 'Обязывает немедленно остановиться'],
      ans: 0, scene: 'yellow_blink'
    },
    {
      q: 'На каком минимальном расстоянии от края пересекаемой проезжей части разрешена остановка автомобиля?',
      opts: ['Не менее 3 метров', 'Не менее 5 метров', 'Не менее 15 метров'],
      ans: 1, scene: 'park_corner'
    },
    {
      q: 'Вы видите перед собой знак «Движение без остановки запрещено» (STOP) при отсутствии стоп-линии. Где остановиться?',
      opts: ['Сразу перед знаком', 'Перед краем пересекаемой проезжей части', 'Остановка не обязательна при отсутствии машин'],
      ans: 1, scene: 'sign_stop'
    },
    {
      q: 'Разрешён ли обгон на регулируемых перекрёстках при движении на зелёный сигнал светофора?',
      opts: ['Разрешён по встречной полосе', 'Запрещён на любых регулируемых перекрёстках', 'Разрешён только мотоциклам'],
      ans: 1, scene: 'overtake_cross'
    },
    {
      q: 'При повороте налево или развороте на зелёный сигнал светофора кому вы обязаны уступить дорогу?',
      opts: ['Только трамваям', 'Встречным ТС, движущимся прямо или направо, и пешеходам', 'Никому, у вас зелёный сигнал'],
      ans: 1, scene: 'left_turn'
    },
    {
      q: 'Что должен сделать водитель при приближении автомобиля ДПС / Скорой с включёнными синим маячком и сиреной?',
      opts: ['Уступить дорогу, обеспечив беспрепятственный проезд', 'Продолжить движение с прежней скоростью', 'Остановиться посреди полосы'],
      ans: 0, scene: 'special_car'
    },
    {
      q: 'Регулировщик стоит к вам грудью с вытянутыми в стороны или опущенными руками. Ваши действия?',
      opts: ['Повернуть направо', 'Движение запрещено', 'Проехать прямо'],
      ans: 1, scene: 'regulator'
    },
    {
      q: 'На железнодорожном переезде замигал красный сигнал светофора, но шлагбаум ещё открыт. Можно ли проехать?',
      opts: ['Можно, пока шлагбаум не опустился', 'Запрещено, необходимо остановиться у стоп-линии / знака', 'Можно на высокой скорости'],
      ans: 1, scene: 'railway'
    },
    {
      q: 'В каких случаях разрешается пользоваться телефоном во время движения за рулём?',
      opts: ['Только при наличии устройства Hands-Free (без использования рук)', 'В пробках при скорости до 20 км/ч', 'На загородных трассах'],
      ans: 0, scene: 'handsfree'
    },
    {
      q: 'Какой опознавательный знак должен быть установлен сзади на автомобиле водителя со стажем менее 2 лет?',
      opts: ['Красный треугольник «У»', 'Жёлтый квадрат с чёрным восклицательным знаком', 'Знак «70»'],
      ans: 1, scene: 'novice_sign'
    },
    {
      q: 'Где разрешено движение задним ходом?',
      opts: ['На перекрёстках и пешеходных переходах', 'На участках дорог с односторонним движением, если это безопасно и не создаёт помех', 'В тоннелях и на мостах'],
      ans: 1, scene: 'reverse_drive'
    },
    {
      q: 'Какие световые приборы должны быть включены на автомобиле в светлое время суток при движении в городе?',
      opts: ['Ближний свет фар или дневные ходовые огни (ДХО)', 'Только габаритные огни', 'Световые приборы можно не включать'],
      ans: 0, scene: 'drl_lights'
    },
    {
      q: 'Как правильно начать движение на подъёме (эстакаде) на автомобиле с механической коробкой передач?',
      opts: ['Отпустить тормоз и резко бросить сцепление', 'Удерживая авто стояночным тормозом, плавно подвести сцепление, добавить газ и снять ручник', 'Включить аварийную сигнализацию и катиться назад'],
      ans: 1, scene: 'hill_start'
    }
  ],
  drawTicketIllustration: function(sceneType) {
    const c = document.getElementById('pdd-q-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);

    // Асфальтовый фон схемы и разметка
    ctx.fillStyle = '#1E293B'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#14532D';
    ctx.fillRect(0, 0, 74, 34); ctx.fillRect(w - 74, 0, 74, 34);
    ctx.fillRect(0, h - 34, 74, 34); ctx.fillRect(w - 74, h - 34, 74, 34);

    // Перекрёсток / полосы движения
    ctx.fillStyle = '#334155';
    ctx.fillRect(74, 0, w - 148, h);
    ctx.fillRect(0, 34, w, h - 68);

    // Пунктирная осевая разметка
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([10, 8]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5); ctx.stroke();
    ctx.setLineDash([]);

    // Учебный белый автомобиль игрока снизу
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(w * 0.5 + 14, h - 42, 22, 34, 4); ctx.fill();
    ctx.fillStyle = '#DC2626'; ctx.fillRect(w * 0.5 + 18, h - 32, 14, 6);

    if (sceneType === 'cross_equal' || sceneType === 'left_turn') {
      // Помеха справа / встречный авто
      ctx.fillStyle = '#38BDF8';
      if (sceneType === 'cross_equal') { ctx.beginPath(); ctx.roundRect(w - 64, h * 0.5 - 28, 34, 20, 4); ctx.fill(); }
      else { ctx.beginPath(); ctx.roundRect(w * 0.5 - 36, 12, 22, 34, 4); ctx.fill(); }
    } else if (sceneType === 'ped_cross') {
      ctx.fillStyle = '#FFFFFF';
      for (let zx = 82; zx < w - 86; zx += 16) ctx.fillRect(zx, 42, 9, 22);
      ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(110, 52, 5, 0, Math.PI * 2); ctx.fill();
    } else if (sceneType === 'traffic_arrow' || sceneType === 'yellow_blink') {
      ctx.fillStyle = '#0F172A'; ctx.fillRect(w - 58, 12, 22, 48);
      ctx.fillStyle = sceneType === 'traffic_arrow' ? '#EF4444' : '#FACC15';
      ctx.beginPath(); ctx.arc(w - 47, sceneType === 'traffic_arrow' ? 22 : 36, 5, 0, Math.PI * 2); ctx.fill();
      if (sceneType === 'traffic_arrow') {
        ctx.fillStyle = '#22C55E'; ctx.fillRect(w - 34, 44, 12, 12);
      }
    } else if (sceneType === 'sign_brick' || sceneType === 'sign_stop' || sceneType === 'city_speed') {
      if (window.VL_AUTOSCHOOL_SCENE) {
        VL_AUTOSCHOOL_SCENE.drawRoadSign(ctx, w - 46, 36, sceneType === 'sign_stop' ? 'stop' : 'speed40', 18);
      }
    } else if (sceneType === 'roundabout') {
      ctx.fillStyle = '#15803D'; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#F97316'; ctx.beginPath(); ctx.arc(w * 0.5 - 32, h * 0.5, 7, 0, Math.PI * 2); ctx.fill();
    } else if (sceneType === 'railway') {
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 48); ctx.lineTo(w, 48); ctx.moveTo(0, 58); ctx.lineTo(w, 58); ctx.stroke();
      ctx.fillStyle = '#EF4444'; ctx.fillRect(74, 38, w - 148, 5);
    } else if (sceneType === 'solid_line') {
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h); ctx.stroke();
    }
  },
  startTheory: function() {
    this.qIdx = 0;
    this.correctCount = 0;
    this.wrongCount = 0;
    this.selectedAns = null;
    VL_STATE.ui.activeModal = 'pdd_theory';
    VL_UI.renderModals();
    setTimeout(() => this.drawTicketIllustration(this.questions[0].scene), 20);
  },

  answerQuestion: function(optIdx) {
    if (this.selectedAns !== null) return;
    this.selectedAns = optIdx;
    const cur = this.questions[this.qIdx];
    if (optIdx === cur.ans) this.correctCount++;
    else this.wrongCount++;
    VL_UI.renderModals();
    setTimeout(() => this.drawTicketIllustration(cur.scene), 10);
  },

  nextQuestion: function() {
    this.qIdx++;
    this.selectedAns = null;
    if (this.qIdx >= this.questions.length) {
      const passed = this.wrongCount <= 2;
      if (passed) {
        VL_STATE.autoschoolTheoryPassed = true;
        VL_UI.showToast(`Экзамен ПДД СДАН! Правильно: ${this.correctCount}/20.`);
      } else {
        VL_UI.showToast(`Экзамен не сдан (ошибок: ${this.wrongCount}, допускается не более 2).`);
      }
      VL_STATE.ui.activeModal = 'pdd_theory_result';
      VL_UI.renderModals();
      return;
    }
    VL_UI.renderModals();
    setTimeout(() => this.drawTicketIllustration(this.questions[this.qIdx].scene), 10);
  },

  renderTheoryModal: function(m) {
    if (m === 'pdd_theory_result') {
      const passed = this.wrongCount <= 2;
      return `
        <div class="win-box" style="width:440px;text-align:center">
          <div class="win-head"><span>Результат теоретического зачёта ПДД</span></div>
          <div style="padding:14px;font-size:14px">
            <div style="font-size:20px;font-weight:900;color:${passed ? '#4ADE80' : '#F87171'};margin-bottom:8px">
              ${passed ? 'ТЕОРИЯ СДАНА УСПЕШНО!' : 'ТЕОРИЯ НЕ СДАНА'}
            </div>
            <div>Правильных ответов: <b>${this.correctCount} из 20</b> (Ошибок: ${this.wrongCount})</div>
            <p style="font-size:12px;color:#94A3B8;margin-top:8px">${passed ? 'Теперь пройдите в дверь ПРАКТИКА и сдайте вождение на автодроме.' : 'Повторите знаки на стендах класса и попробуйте сдать зачёт снова.'}</p>
          </div>
          <div class="win-foot"><button class="btn-green" onclick="VL_UI.toggleModal('pdd_theory_result')">Закрыть</button></div>
        </div>`;
    }
    const cur = this.questions[this.qIdx];
    return `
      <div class="win-box" style="width:540px">
        <div class="win-head"><span>Билет ПДД №${this.qIdx + 1} из 20</span><span style="font-size:12px;color:#4ADE80">Верно: ${this.correctCount} | Ошибок: ${this.wrongCount}</span></div>
        <div style="display:flex;flex-direction:column;gap:10px">
          <canvas id="pdd-q-canvas" width="490" height="126" style="width:100%;border-radius:10px;border:1px solid #334155"></canvas>
          <div style="font-size:13px;font-weight:700;line-height:1.35">${cur.q}</div>
          <div style="display:flex;flex-direction:column;gap:6px">
            ${cur.opts.map((opt, idx) => {
              let cls = 'btn-gray';
              if (this.selectedAns !== null) {
                if (idx === cur.ans) cls = 'btn-green';
                else if (idx === this.selectedAns) cls = 'btn-red';
              }
              return `<button class="${cls}" style="text-align:left;padding:9px 12px;font-size:12px" onclick="VL_PDD_EXAM.answerQuestion(${idx})">${idx + 1}. ${opt}</button>`;
            }).join('')}
          </div>
        </div>
        <div class="win-foot">
          <button class="btn-red" onclick="VL_UI.toggleModal('pdd_theory')">Прервать</button>
          ${this.selectedAns !== null ? `<button class="btn-blue" onclick="VL_PDD_EXAM.nextQuestion()">${this.qIdx === 19 ? 'Завершить зачёт' : 'Следующий вопрос'}</button>` : ''}
        </div>
      </div>`;
  },
  practiceTasks: [
    { title: '1/16. Начало движения', desc: 'Наведите курсор в зелёную зону старта и плавно начните движение вперёд.', tx: 140, ty: 245, r: 28, signal: 'L', holdNeed: 15 },
    { title: '2/16. Контроль скорости на прямой', desc: 'Удерживайте учебный седан в правой полосе до контрольной линии.', tx: 290, ty: 245, r: 28, signal: null, holdNeed: 15 },
    { title: '3/16. Упражнение «Змейка» (левый обход)', desc: 'Аккуратно объедьте первый оранжевый конус с левой стороны.', tx: 410, ty: 185, r: 26, signal: 'L', holdNeed: 15 },
    { title: '4/16. Упражнение «Змейка» (правый обход)', desc: 'Перестройтесь правее и объедьте второй конус.', tx: 530, ty: 245, r: 26, signal: 'R', holdNeed: 15 },
    { title: '5/16. Перестроение в левую полосу', desc: 'Включите левый поворотник и займите левую полосу движения.', tx: 580, ty: 140, r: 26, signal: 'L', holdNeed: 18 },
    { title: '6/16. Проезд перекрёстка', desc: 'Снизьте скорость перед пересечением и проедьте контрольный створ.', tx: 460, ty: 95, r: 26, signal: null, holdNeed: 18 },
    { title: '7/16. Светофор: остановка у стоп-линии', desc: 'Горит КРАСНЫЙ! Остановитесь перед стоп-линией и удерживайте авто.', tx: 330, ty: 95, r: 24, signal: null, redLight: true, holdNeed: 45 },
    { title: '8/16. Движение на зелёный сигнал', desc: 'Загорелся ЗЕЛЁНЫЙ! Продолжайте движение прямо по полосе.', tx: 200, ty: 95, r: 26, signal: null, holdNeed: 15 },
    { title: '9/16. Пешеходный переход («Зебра»)', desc: 'Уступите дорогу пешеходу перед переходом (остановитесь в зоне).', tx: 105, ty: 135, r: 24, signal: null, pedActive: true, holdNeed: 40 },
    { title: '10/16. Перестроение в правый ряд', desc: 'Вернитесь в правую полосу с включённым правым поворотником.', tx: 105, ty: 215, r: 26, signal: 'R', holdNeed: 18 },
    { title: '11/16. Круговое движение', desc: 'Пройдите дугу кругового перекрёстка без наезда на бордюр.', tx: 230, ty: 175, r: 26, signal: 'R', holdNeed: 18 },
    { title: '12/16. Эстакада: остановка на подъёме', desc: 'Заедьте на эстакаду и зафиксируйте автомобиль на подъёме.', tx: 365, ty: 175, r: 24, signal: null, holdNeed: 40 },
    { title: '13/16. Эстакада: плавный съезд', desc: 'Троньтесь без отката и завершите проезд эстакады.', tx: 495, ty: 175, r: 26, signal: null, holdNeed: 15 },
    { title: '14/16. Разворот в ограниченном пространстве', desc: 'Выполните разворот в коридоре конусов.', tx: 605, ty: 215, r: 25, signal: 'L', holdNeed: 22 },
    { title: '15/16. Параллельная парковка', desc: 'Заведите учебный автомобиль в карман параллельной парковки.', tx: 465, ty: 268, r: 24, signal: 'R', holdNeed: 35 },
    { title: '16/16. Финиш: заезд в гаражный бокс', desc: 'Запаркуйте автомобиль ровно в финишный бокс автодрома!', tx: 615, ty: 268, r: 24, signal: 'R', holdNeed: 40 }
  ],
  startPractice: function() {
    this.practiceStep = 0;
    this.practiceErrors = 0;
    this.carState = { x: 75, y: 245, angle: 0, targetX: 75, targetY: 245, holdTicks: 0, blinkTick: 0 };
    VL_STATE.ui.activeModal = 'pdd_practice';
    VL_UI.renderModals();

    const cv = document.getElementById('autodrome-mini-canvas');
    if (!cv) return;
    cv.onmousemove = (e) => {
      const rect = cv.getBoundingClientRect();
      this.carState.targetX = ((e.clientX - rect.left) / rect.width) * cv.width;
      this.carState.targetY = ((e.clientY - rect.top) / rect.height) * cv.height;
    };
    cv.onclick = (e) => {
      const rect = cv.getBoundingClientRect();
      this.carState.targetX = ((e.clientX - rect.left) / rect.width) * cv.width;
      this.carState.targetY = ((e.clientY - rect.top) / rect.height) * cv.height;
    };

    cancelAnimationFrame(this.practiceLoopId);
    const loop = () => {
      if (VL_STATE.ui.activeModal !== 'pdd_practice') return;
      this.updateAndDrawPractice(cv);
      this.practiceLoopId = requestAnimationFrame(loop);
    };
    this.practiceLoopId = requestAnimationFrame(loop);
  },

  updateAndDrawPractice: function(cv) {
    const ctx = cv.getContext('2d');
    const w = cv.width, h = cv.height;
    const cs = this.carState;
    const task = this.practiceTasks[this.practiceStep];
    if (!task) return;

    cs.blinkTick++;
    const dx = cs.targetX - cs.x;
    const dy = cs.targetY - cs.y;
    const distMouse = Math.hypot(dx, dy);
    if (distMouse > 3) {
      cs.angle = Math.atan2(dy, dx);
      const spd = Math.min(3.1, distMouse * 0.08);
      cs.x += Math.cos(cs.angle) * spd;
      cs.y += Math.sin(cs.angle) * spd;
    }
    cs.x = Math.max(36, Math.min(w - 36, cs.x));
    cs.y = Math.max(48, Math.min(h - 32, cs.y));
    // 1. Асфальтовое покрытие и дорожная разметка автодрома
    ctx.fillStyle = '#1E293B'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.strokeRect(18, 36, w - 36, h - 54);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([14, 10]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(30, 145); ctx.lineTo(w - 30, 145); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30, 215); ctx.lineTo(w - 30, 215); ctx.stroke();
    ctx.setLineDash([]);

    // Эстакада, зебра, светофор и парковочные карманы
    ctx.fillStyle = '#334155'; ctx.fillRect(340, 156, 175, 38);
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.5; ctx.strokeRect(340, 156, 175, 38);
    ctx.fillStyle = '#FFFFFF';
    for (let zy = 115; zy < 160; zy += 10) ctx.fillRect(92, zy, 24, 5);
    if (task.pedActive) {
      ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(104, 122 + Math.sin(cs.blinkTick * 0.08) * 14, 6, 0, Math.PI * 2); ctx.fill();
    }

    // Светофор у стоп-линии
    ctx.fillStyle = '#0F172A'; ctx.fillRect(320, 46, 20, 26);
    ctx.fillStyle = task.redLight ? '#EF4444' : '#22C55E';
    ctx.beginPath(); ctx.arc(330, 59, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(328, 72, 3, 44);

    // Парковочные боксы (15 и 16 задания)
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
    ctx.strokeRect(435, 248, 62, 38);
    ctx.strokeRect(585, 248, 62, 38);

    // Оранжевые конусы змейки
    [[370, 225], [470, 205]].forEach(pt => {
      ctx.fillStyle = '#F97316'; ctx.beginPath(); ctx.arc(pt[0], pt[1], 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(pt[0], pt[1], 3, 0, Math.PI * 2); ctx.fill();
    });

    // 2. Целевая зона текущего задания с индикатором прогресса
    const distTarget = Math.hypot(cs.x - task.tx, cs.y - task.ty);
    const inZone = distTarget <= task.r;
    if (inZone) cs.holdTicks++; else cs.holdTicks = Math.max(0, cs.holdTicks - 1);

    ctx.strokeStyle = inZone ? '#4ADE80' : '#38BDF8';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(task.tx, task.ty, task.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = inZone ? 'rgba(74, 222, 128, 0.25)' : 'rgba(56, 189, 248, 0.16)';
    ctx.fill();
    // 3. Детализированный учебный автомобиль «ШЕЛЛ» (вид сверху с ливреей, стеклом, фарами и поворотниками)
    ctx.save();
    ctx.translate(cs.x, cs.y);
    ctx.rotate(cs.angle);
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-22, -11, 44, 22, 5); ctx.fill();
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#0F172A'; ctx.fillRect(-10, -9, 22, 18);
    ctx.fillStyle = '#DC2626'; ctx.fillRect(-18, -8, 6, 16);
    ctx.fillStyle = '#1D4ED8'; ctx.fillRect(14, -8, 5, 16);
    // Знак У на крыше
    ctx.fillStyle = '#FACC15'; ctx.fillRect(-3, -4, 6, 8);
    // Мигающие поворотники по заданию
    if (task.signal && Math.floor(cs.blinkTick / 12) % 2 === 0) {
      ctx.fillStyle = '#F59E0B';
      const sy = task.signal === 'L' ? -12 : 9;
      ctx.fillRect(16, sy, 5, 3); ctx.fillRect(-21, sy, 5, 3);
    }
    ctx.restore();

    // 4. Обновление строки задания и переход к следующему этапу
    const titleEl = document.getElementById('prac-task-title');
    const descEl = document.getElementById('prac-task-desc');
    const barEl = document.getElementById('prac-prog-fill');
    if (titleEl) titleEl.textContent = task.title;
    if (descEl) descEl.textContent = task.desc;
    if (barEl) barEl.style.width = Math.min(100, Math.round((cs.holdTicks / task.holdNeed) * 100)) + '%';

    if (cs.holdTicks >= task.holdNeed) {
      cs.holdTicks = 0;
      this.practiceStep++;
      if (this.practiceStep >= this.practiceTasks.length) {
        cancelAnimationFrame(this.practiceLoopId);
        VL_STATE.autoschoolPracticePassed = true;
        VL_STATE.ui.activeModal = null;
        VL_UI.renderModals();
        VL_UI.showToast('Практический экзамен на автодроме СДАН (16/16)! Подойдите к стойке регистрации за В/У.');
      }
    }
  },

  renderPracticeModal: function() {
    return `
      <div class="win-box" style="width:720px;pointer-events:auto">
        <div class="win-head"><span id="prac-task-title">1/16. Начало движения</span><span style="font-size:12px;color:#38BDF8">Управление: ведите курсор мыши по площадке</span></div>
        <div id="prac-task-desc" style="font-size:12px;color:#CBD5E1;margin-bottom:8px">Наведите курсор в зелёную зону старта и плавно начните движение вперёд.</div>
        <div style="height:6px;background:#1E293B;border-radius:99px;overflow:hidden;margin-bottom:8px">
          <div id="prac-prog-fill" style="height:100%;width:0%;background:#22C55E;transition:width 0.1s"></div>
        </div>
        <canvas id="autodrome-mini-canvas" width="680" height="310" style="width:100%;border-radius:10px;border:2px solid #334155;cursor:crosshair;display:block"></canvas>
        <div class="win-foot"><button class="btn-red" onclick="cancelAnimationFrame(VL_PDD_EXAM.practiceLoopId);VL_UI.toggleModal('pdd_practice')">Завершить попытку</button></div>
      </div>`;
  }
};
