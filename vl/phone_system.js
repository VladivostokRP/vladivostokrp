window.VL_PHONE = {
  isOpen: false,
  page: 0,
  activeApp: null,
  subTab: 'main',
  dialInput: '',
  expandedContact: null,
  expandedSms: null,
  expandedDoc: null,

  apps: [
    { id: 'calls', name: 'Звонки', page: 0 },
    { id: 'contacts', name: 'Контакты', page: 0 },
    { id: 'sms', name: 'СМС', page: 0 },
    { id: 'dvbank', name: 'ДВБанк', page: 0 },
    { id: 'wb', name: 'ВБ', page: 0 },
    { id: 'freelance', name: 'Фриланс', page: 0 },
    { id: 'gosuslugi', name: 'Госуслуги', page: 0 },
    { id: 'rzd', name: 'РЖД', page: 0 },
    { id: 'player', name: 'Плеер', page: 0 },
    { id: 'vlnews', name: 'Новости VL.ru', page: 1 },
    { id: 'avito', name: 'Авито', page: 1 },
    { id: 'drom', name: 'Дром', page: 1 },
    { id: 'taxi', name: 'Такси Максим', page: 1 },
    { id: 'navigator', name: 'Навигатор', page: 1 },
    { id: 'weather', name: 'Погода', page: 1 },
    { id: 'notes', name: 'Заметки', page: 1 },
    { id: 'admin', name: 'Панель АДМИНА', page: 1 },
    { id: 'settings', name: 'Настройки', page: 1 }
  ],
    open: function() {
    this.isOpen = true;
    this.activeApp = null;
    const wrap = document.getElementById('vl-phone-wrap');
    if (!wrap) return;
    wrap.style.display = 'flex';
    wrap.classList.remove('phone-off');
    void wrap.offsetWidth;
    wrap.classList.add('phone-on');
    this.render();
    clearInterval(this._clockTimer);
    this._clockTimer = setInterval(() => {
      if (!this.isOpen) { clearInterval(this._clockTimer); return; }
      const tEl = document.querySelector('.ph-w-time');
      const dEl = document.querySelector('.ph-w-date');
      if (tEl) tEl.textContent = VL_WORLD.formatTime();
      if (dEl) dEl.textContent = `${VL_WORLD.formatDate()} • ${VL_WORLD.getWeekDay()}`;
    }, 300);
  },

  powerOff: function() {
    if (!this.isOpen) return;
    clearInterval(this._clockTimer);
    const wrap = document.getElementById('vl-phone-wrap');
    if (!wrap) return;
    wrap.classList.remove('phone-on');
    wrap.classList.add('phone-off');
    setTimeout(() => {
      wrap.style.display = 'none';
      wrap.classList.remove('phone-off');
      this.isOpen = false;
      this.activeApp = null;
    }, 300);
  },

  goHome: function() {
    this.activeApp = null;
    this.subTab = 'main';
    this.render();
  },

  openApp: function(id) {
    this.activeApp = id;
    this.subTab = id === 'calls' ? 'history' : (id === 'dvbank' ? 'balance' : (id === 'gosuslugi' ? 'docs' : 'main'));
    this.render();
  },

  setPage: function(p) {
    this.page = p;
    this.render();
  },
  sendBankSms: function(title, amount, onApprove) {
    const id = 'sms_' + Date.now();
    VL_STATE.phone.sms.unshift({
      id: id,
      sender: 'ДВБанк',
      short: `Подтверждение оплаты: ${amount} ₽`,
      full: `Подтвердите списание ${amount} ₽ (${title}). Нажмите Подтвердить (Enter) или Отказаться (Правый Shift).`,
      time: VL_WORLD.formatDateTime(),
      unread: true,
      pendingPayment: { amount: amount, title: title, onApprove: onApprove }
    });
    VL_UI.showToast('Пришло СМС от ДВБанка для подтверждения оплаты');
    if (this.isOpen) this.render();
  },

  resolveSmsPayment: function(smsId, approve) {
    const msg = VL_STATE.phone.sms.find(s => s.id === smsId);
    if (!msg || !msg.pendingPayment) return;
    const pay = msg.pendingPayment;
    msg.pendingPayment = null;
    msg.unread = false;
    if (approve) {
      if (VL_STATE.bank.isBlocked) {
        msg.short = 'Отказ: карта заблокирована';
        msg.full = 'Операция отклонена. Ваша карта заблокирована (разблокировка доступна в отделении ДВБ).';
        VL_UI.showToast('Операция отклонена: карта заблокирована!');
        this.render();
        return;
      }
      if (VL_STATE.bank.balance >= pay.amount) {
        VL_STATE.bank.balance -= pay.amount;
        VL_STATE.bank.history.unshift({ title: pay.title, amount: -pay.amount, date: VL_WORLD.formatDateTime() });
        msg.short = `Оплачено: ${pay.amount} ₽`;
        msg.full = `Операция «${pay.title}» на сумму ${pay.amount} ₽ подтверждена. Остаток: ${VL_STATE.bank.balance} ₽.`;
        if (pay.onApprove) pay.onApprove();
        VL_UI.showToast('Оплата успешно подтверждена!');
      } else {
        msg.short = `Отказ: недостаточно средств`;
        msg.full = `Недостаточно средств на карте для оплаты ${pay.amount} ₽.`;
        VL_UI.showToast('Недостаточно средств на карте!');
      }
    } else {
      msg.short = `Операция отменена`;
      msg.full = `Вы отклонили списание ${pay.amount} ₽ (${pay.title}).`;
      VL_UI.showToast('Оплата отклонена');
    }
    this.render();
  },
  startCall: function(num) {
    if (!num) return;
    const contact = VL_STATE.phone.contacts.find(c => c.number === num);
    const title = contact ? contact.name : 'Неизвестный номер';
    VL_STATE.phone.callHistory.unshift({ id: 'call_' + Date.now(), name: title, number: num, time: VL_WORLD.formatDateTime() });
    let dialog = 'Идёт соединение... Абонент не отвечает.';
    if (num === '444') dialog = VL_TAXI.callTaxi();
    else if (num === '01' || num === '101' || num === '02' || num === '102') {
      dialog = 'Дежурная часть УМВД Владивостока: Наряд принял вызов и доставил вас в дежурную часть.';
      setTimeout(() => { VL_STATE.location = 'umvd_interior'; VL_STATE.player.x = window.innerWidth * 0.5; VL_PHONE.endCall(); VL_PHONE.powerOff(); }, 1500);
    } else if (num === '03' || num === '103') {
      dialog = 'СМП г. Владивосток: Бригада скорой помощи доставила вас в палату Краевой Клинической Больницы.';
      setTimeout(() => { VL_STATE.location = 'hospital_ward'; VL_STATE.player.x = 260; VL_PHONE.endCall(); VL_PHONE.powerOff(); }, 1500);
    }
    VL_STATE.ui.activeCall = { name: title, number: num, dialog: dialog };
    this.render();
  },

  endCall: function() {
    VL_STATE.ui.activeCall = null;
    this.render();
  },

  renderHome: function() {
    const pageApps = this.apps.filter(a => a.page === this.page);
    const unreadCount = VL_STATE.phone.sms.filter(s => s.unread).length;
    return `
      <div class="ph-widget">
        <div class="ph-w-time">${VL_WORLD.formatTime()}</div>
        <div class="ph-w-date">${VL_WORLD.formatDate()} • ${VL_WORLD.getWeekDay()}</div>
        <div class="ph-w-music">Трек: ${VL_STATE.phone.currentTrack}</div>
      </div>
      <div class="ph-grid">
        ${pageApps.map(a => `
          <div class="ph-app" onclick="VL_PHONE.openApp('${a.id}')">
            <div class="ph-app-ico">
              ${VL_ICONS.getAppIcon(a.id)}
              ${a.id === 'sms' && unreadCount > 0 ? `<span class="ph-badge">${unreadCount}</span>` : ''}
            </div>
            <div class="ph-app-lbl">${a.name}</div>
          </div>
        `).join('')}
      </div>
      <div class="ph-dots">
        <span class="${this.page === 0 ? 'act' : ''}" onclick="VL_PHONE.setPage(0)"></span>
        <span class="${this.page === 1 ? 'act' : ''}" onclick="VL_PHONE.setPage(1)"></span>
      </div>
    `;
  },
  renderCalls: function() {
    if (VL_STATE.ui.activeCall) {
      const c = VL_STATE.ui.activeCall;
      return `
        <div class="ph-call-screen">
          <div class="ph-call-name">${c.name}</div>
          <div class="ph-call-num">${c.number}</div>
          <div class="ph-call-dialog">${c.dialog}</div>
          <button class="ph-btn-red" onclick="VL_PHONE.endCall()">Сбросить</button>
        </div>
      `;
    }
    const keys = ['1','2','3','4','5','6','7','8','9','*','0','#'];
    return `
      <div class="ph-tabs">
        <button class="${this.subTab === 'history' ? 'act' : ''}" onclick="VL_PHONE.subTab='history';VL_PHONE.render()">История</button>
        <button class="${this.subTab === 'dial' ? 'act' : ''}" onclick="VL_PHONE.subTab='dial';VL_PHONE.render()">Клавиатура</button>
      </div>
      ${this.subTab === 'history' ? `
        <div class="ph-list">
          ${VL_STATE.phone.callHistory.length === 0 ? '<div class="ph-empty">История звонков пуста</div>' :
            VL_STATE.phone.callHistory.map((h, i) => `
              <div class="ph-card">
                <div><b>${h.name}</b><br><small>${h.number} • ${h.time}</small></div>
                <div class="ph-row-btns">
                  <button class="ph-sm-green" onclick="VL_PHONE.startCall('${h.number}')">Вызов</button>
                  <button class="ph-sm-red" onclick="VL_STATE.phone.callHistory.splice(${i},1);VL_PHONE.render()">Удал.</button>
                </div>
              </div>
            `).join('')}
        </div>
      ` : `
        <div class="ph-dial-box">
          <div class="ph-dial-screen">${this.dialInput || 'Введите номер'}</div>
          <div class="ph-keypad">
            ${keys.map(k => `<button onclick="VL_PHONE.dialInput+='${k}';VL_PHONE.render()">${k}</button>`).join('')}
          </div>
          <div class="ph-row-btns">
            <button class="ph-btn-green" onclick="VL_PHONE.startCall(VL_PHONE.dialInput)">Позвонить</button>
            <button class="ph-btn-gray" onclick="VL_PHONE.dialInput=VL_PHONE.dialInput.slice(0,-1);VL_PHONE.render()">Стереть</button>
          </div>
        </div>
      `}
    `;
  },
  renderContacts: function() {
    return `
      <div class="ph-app-head">
        <span>Контакты</span>
        <button class="ph-plus" onclick="VL_PHONE.subTab = VL_PHONE.subTab === 'add' ? 'main' : 'add'; VL_PHONE.render()">+</button>
      </div>
      ${this.subTab === 'add' ? `
        <div class="ph-form">
          <input id="ph-c-name" placeholder="Имя контакта">
          <input id="ph-c-num" placeholder="Номер телефона">
          <input id="ph-c-note" placeholder="Заметка о контакте">
          <button class="ph-btn-green" onclick="VL_PHONE.addContact()">Сохранить</button>
        </div>
      ` : ''}
      <div class="ph-list">
        ${VL_STATE.phone.contacts.map((c, idx) => `
          <div class="ph-card col" onclick="VL_PHONE.expandedContact = VL_PHONE.expandedContact === '${c.id}' ? null : '${c.id}'; VL_PHONE.render()">
            <b>${c.name}</b>
            ${this.expandedContact === c.id ? `
              <div class="ph-exp" onclick="event.stopPropagation()">
                <div>Тел: ${c.number}</div>
                <div class="ph-note">${c.note || 'Без заметки'}</div>
                <div class="ph-row-btns">
                  <button class="ph-sm-green" onclick="VL_PHONE.openApp('calls');VL_PHONE.startCall('${c.number}')">Позвонить</button>
                  <button class="ph-sm-red" onclick="VL_STATE.phone.contacts.splice(${idx},1);VL_PHONE.render()">Удалить</button>
                </div>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;
  },

  addContact: function() {
    const name = document.getElementById('ph-c-name').value.trim();
    const number = document.getElementById('ph-c-num').value.trim();
    const note = document.getElementById('ph-c-note').value.trim();
    if (!name || !number) return;
    VL_STATE.phone.contacts.push({ id: 'c_' + Date.now(), name, number, note });
    this.subTab = 'main';
    this.render();
  },
  renderSms: function() {
    return `
      <div class="ph-app-head"><span>Сообщения (СМС)</span></div>
      <div class="ph-list">
        ${VL_STATE.phone.sms.map((s, idx) => `
          <div class="ph-card col ${s.unread ? 'unread' : ''}" onclick="s.unread=false; VL_PHONE.expandedSms = VL_PHONE.expandedSms === '${s.id}' ? null : '${s.id}'; VL_PHONE.render()">
            <div class="ph-sms-top"><b>${s.sender}</b><small>${s.time}</small></div>
            <div>${this.expandedSms === s.id ? s.full : s.short}</div>
            ${s.pendingPayment ? `
              <div class="ph-row-btns" onclick="event.stopPropagation()">
                <button class="ph-sm-green" onclick="VL_PHONE.resolveSmsPayment('${s.id}', true)">Подтвердить</button>
                <button class="ph-sm-red" onclick="VL_PHONE.resolveSmsPayment('${s.id}', false)">Отказаться</button>
              </div>
            ` : ''}
                        ${s.bizDeleteId ? `
              <div class="ph-row-btns" onclick="event.stopPropagation()">
                <button class="ph-sm-red" onclick="const bid=s.bizDeleteId;s.bizDeleteId=null;VL_BIZ.confirmDeleteBiz(bid);VL_PHONE.render()">Подтвердить удаление</button>
              </div>
            ` : ''}
            ${this.expandedSms === s.id ? `
              <button class="ph-sm-red" style="margin-top:6px" onclick="event.stopPropagation();VL_STATE.phone.sms.splice(${idx},1);VL_PHONE.render()">Удалить</button>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;
  },

  renderBank: function() {
    const b = VL_STATE.bank;
    return `
      <div class="ph-tabs">
        <button class="${this.subTab === 'balance' ? 'act' : ''}" onclick="VL_PHONE.subTab='balance';VL_PHONE.render()">Баланс</button>
        <button class="${this.subTab === 'credits' ? 'act' : ''}" onclick="VL_PHONE.subTab='credits';VL_PHONE.render()">Кредиты</button>
      </div>
      ${this.subTab === 'balance' ? `
        <div class="dv-card">
          <div class="dv-card-top">ДВБАНК • МИР</div>
          <div class="dv-card-num">${b.cardNumber}</div>
          <div class="dv-card-holder">${b.holder}</div>
        </div>
        <div class="dv-bal">${b.balance.toLocaleString('ru-RU')} ₽</div>
        <div class="ph-list">
          ${b.history.map(h => `
            <div class="ph-card">
              <div><b>${h.title}</b><br><small>${h.date}</small></div>
              <b style="color:${h.amount >= 0 ? '#4ADE80' : '#F87171'}">${h.amount >= 0 ? '+' : ''}${h.amount} ₽</b>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="ph-form">
          <select id="cr-sum"><option value="10000">10 000 ₽</option><option value="30000">30 000 ₽</option><option value="100000">100 000 ₽</option></select>
          <select id="cr-days"><option value="7">На 7 дней</option><option value="14">На 14 дней</option><option value="30">На 30 дней</option></select>
          <button class="ph-btn-green" onclick="VL_PHONE.takeCredit()">Оформить кредит</button>
        </div>
        <div class="ph-list">
          ${b.credits.map((c, i) => `
            <div class="ph-card col">
              <div>Остаток долга: <b>${c.left} ₽</b> (срок: ${c.days} дн.)</div>
              <div class="ph-row-btns">
                <input id="pay-cr-${i}" type="number" placeholder="Сумма" style="width:90px">
                <button class="ph-sm-green" onclick="VL_PHONE.payCredit(${i})">Погасить</button>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;
  },

  takeCredit: function() {
    const sum = Number(document.getElementById('cr-sum').value);
    const days = Number(document.getElementById('cr-days').value);
    const total = Math.round(sum * 1.15);
    VL_STATE.bank.credits.push({ left: total, days });
    VL_STATE.bank.balance += sum;
    VL_STATE.bank.history.unshift({ title: `Выдача кредита (${days} дн.)`, amount: sum, date: VL_WORLD.formatDateTime() });
    this.render();
  },

  payCredit: function(i) {
    const val = Number(document.getElementById('pay-cr-' + i).value);
    const cr = VL_STATE.bank.credits[i];
    if (!cr || val <= 0 || VL_STATE.bank.balance < val) return;
    const pay = Math.min(val, cr.left);
    VL_STATE.bank.balance -= pay;
    cr.left -= pay;
    VL_STATE.bank.history.unshift({ title: 'Погашение кредита', amount: -pay, date: VL_WORLD.formatDateTime() });
    if (cr.left <= 0) VL_STATE.bank.credits.splice(i, 1);
    this.render();
  },
  renderGosuslugi: function() {
    return `
      <div class="ph-tabs">
        <button class="${this.subTab === 'docs' ? 'act' : ''}" onclick="VL_PHONE.subTab='docs';VL_PHONE.render()">Документы</button>
        <button class="${this.subTab === 'services' ? 'act' : ''}" onclick="VL_PHONE.subTab='services';VL_PHONE.render()">Услуги</button>
        <button class="${this.subTab === 'notif' ? 'act' : ''}" onclick="VL_PHONE.subTab='notif';VL_PHONE.render()">Уведомл.</button>
      </div>
      ${this.subTab === 'docs' ? `
        <div class="ph-list">
          ${VL_STATE.documents.map(d => {
            const info = VL_ITEMS_DB[d.id];
            return `
              <div class="ph-card col" onclick="VL_PHONE.expandedDoc = VL_PHONE.expandedDoc === '${d.uid}' ? null : '${d.uid}'; VL_PHONE.render()">
                <b>${info.name}${d.plate ? ' (' + d.plate + ')' : ''}</b>
                ${this.expandedDoc === d.uid ? `
                  <div class="ph-exp">
                    ФИО: ${VL_STATE.player.lastName} ${VL_STATE.player.firstName} ${VL_STATE.player.middleName}<br>
                    Дата рождения: ${VL_STATE.player.birthDate}<br>
                    ${d.id === 5 ? `Серия/Номер: ${VL_STATE.passport.series} ${VL_STATE.passport.number}<br>Выдан: ${VL_STATE.passport.issuedBy}` :
                      (d.id === 34 ? `ТС: ${d.carName || 'Автомобиль'} • Госномер: <b>${d.plate || 'Б/Н'}</b>` :
                      (d.id === 35 ? `Серия/Номер: ВБ ${d.milNum || '482190'} • Категория: А (Годен)` : info.desc))}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      ` : this.subTab === 'services' ? `
        <div class="ph-list">
          <div class="ph-card"><span>Зарегистрировать брак</span><small>Скоро</small></div>
          <div class="ph-card"><span>Оплата ЖКХ</span><small>Скоро</small></div>
          <div class="ph-card"><span>Трудоустроиться СМП</span><small>Скоро</small></div>
          <div class="ph-card"><span>Трудоустроиться РЖД</span><small>Скоро</small></div>
        </div>
      ` : `
        <div class="ph-list">
          ${VL_STATE.phone.govNotifications.map(n => `
            <div class="ph-card col"><b>${n.title}</b><small>${n.time}</small><div>${n.text}</div></div>
          `).join('')}
        </div>
      `}
    `;
  },

  renderTaxiApp: function() {
    const locName = VL_STATE.locationNames[VL_STATE.location] || 'Улица Владивостока';
    const busy = VL_TAXI.carState !== 'none';
    return `
      <div class="ph-app-head"><span>Такси «Максим»</span></div>
      <div class="ph-card col">
        <div><b>Ваша точка подачи:</b><br><small>${locName}</small></div>
        <div style="margin-top:6px;font-size:11px;color:#FDE047">
          ${VL_WORLD.isIndoors() ? 'Выйдите на улицу для вызова машины' : (busy ? 'Автомобиль уже назначен и ожидает вас' : 'Свободные машины рядом (подача 1 мин)')}
        </div>
        <button class="ph-btn-green" style="margin-top:8px" onclick="const msg=VL_TAXI.callTaxi();VL_UI.showToast(msg);VL_PHONE.render()">Вызвать такси (444)</button>
      </div>
    `;
  },

  renderNavigatorApp: function() {
    const available = VL_TAXI.destinations.filter(d => d.id !== VL_STATE.location);
    return `
      <div class="ph-app-head"><span>Навигатор (Пешком)</span></div>
      <div class="ph-list">
        ${available.map(d => `
          <div class="ph-card col">
            <b>${d.name}</b>
            <small>Время в пути: ~${d.walkMins} мин • Бодрость: -${d.walkEnergy}% • Сытость: -${d.walkSatiety}%</small>
            <button class="ph-sm-green" style="margin-top:4px" onclick="VL_TAXI.walkTo('${d.id}')">Идти пешком</button>
          </div>
        `).join('')}
      </div>
    `;
  },

  renderAdmin: function() {
    return `
      <div class="ph-app-head"><span>Панель АДМИНА</span></div>
      <div class="ph-list">
        <div class="ph-card col">
          <b>Мед. карта / Вод. удостоверение</b>
          <div class="ph-row-btns">
            <button class="ph-sm-green" onclick="VL_UI.adminToggleDoc(26, true)">Выдать Медкарту</button>
            <button class="ph-sm-red" onclick="VL_UI.adminToggleDoc(26, false)">Забрать</button>
          </div>
          <div class="ph-row-btns">
            <button class="ph-sm-green" onclick="VL_UI.adminToggleDoc(27, true)">Выдать Права</button>
            <button class="ph-sm-red" onclick="VL_UI.adminToggleDoc(27, false)">Забрать</button>
          </div>
        </div>
        <div class="ph-card col">
          <b>Деньги (Баланс: ${VL_STATE.bank.balance} ₽)</b>
          <div class="ph-row-btns">
            <input id="adm-money" type="number" placeholder="Сумма" style="width:95px">
            <button class="ph-sm-green" onclick="VL_UI.adminMoney(1)">+ Выдать</button>
            <button class="ph-sm-red" onclick="VL_UI.adminMoney(-1)">- Забрать</button>
          </div>
        </div>
        <div class="ph-card col">
          <b>Характеристики (±25%)</b>
          <div class="ph-row-btns">
            <span>HP (${Math.round(VL_STATE.stats.hp)}%):</span>
            <button class="ph-sm-green" onclick="VL_UI.adminStat('hp', 25)">+25%</button>
            <button class="ph-sm-red" onclick="VL_UI.adminStat('hp', -25)">-25%</button>
          </div>
          <div class="ph-row-btns">
            <span>Сытость (${Math.round(VL_STATE.stats.satiety)}%):</span>
            <button class="ph-sm-green" onclick="VL_UI.adminStat('satiety', 25)">+25%</button>
            <button class="ph-sm-red" onclick="VL_UI.adminStat('satiety', -25)">-25%</button>
          </div>
          <div class="ph-row-btns">
            <span>Бодрость (${Math.round(VL_STATE.stats.energy)}%):</span>
            <button class="ph-sm-green" onclick="VL_UI.adminStat('energy', 25)">+25%</button>
            <button class="ph-sm-red" onclick="VL_UI.adminStat('energy', -25)">-25%</button>
          </div>
        </div>
        <div class="ph-card col">
          <b>Время суток и Календарь</b>
          <div class="ph-row-btns">
            <button class="ph-sm-gray" onclick="VL_STATE.time.hour=6;VL_WORLD.recalcTemp()">Утро</button>
            <button class="ph-sm-gray" onclick="VL_STATE.time.hour=13;VL_WORLD.recalcTemp()">День</button>
            <button class="ph-sm-gray" onclick="VL_STATE.time.hour=19;VL_WORLD.recalcTemp()">Вечер</button>
            <button class="ph-sm-gray" onclick="VL_STATE.time.hour=1;VL_WORLD.recalcTemp()">Ночь</button>
          </div>
          <div class="ph-row-btns">
            <input id="adm-date" type="date" value="2026-01-01">
            <button class="ph-sm-green" onclick="VL_UI.adminSetDate()">Применить</button>
          </div>
        </div>
        <div class="ph-card col">
          <b>Погода</b>
          <div class="ph-row-btns">
            <button class="ph-sm-gray" onclick="VL_STATE.weather.type='clear';VL_WORLD.recalcTemp()">Ясно</button>
            <button class="ph-sm-gray" onclick="VL_STATE.weather.type='snow';VL_WORLD.recalcTemp()">Снег</button>
            <button class="ph-sm-gray" onclick="VL_STATE.weather.type='rain';VL_WORLD.recalcTemp()">Дождь</button>
            <button class="ph-sm-gray" onclick="VL_STATE.weather.type='fog';VL_WORLD.recalcTemp()">Туман</button>
          </div>
        </div>
        <div class="ph-card col">
          <b>Выдать предмет по ID (1–38)</b>
          <div class="ph-row-btns">
            <input id="adm-item-id" type="number" placeholder="ID предмета" style="width:105px">
            <button class="ph-sm-green" onclick="VL_UI.adminGiveItem()">Выдать</button>
          </div>
        </div>
        <div class="ph-card col">
          <b>Тест ЛТС (для проверки учёта в УМВД)</b>
          <button class="ph-sm-green" onclick="VL_STATE.cars.push({uid:'car_'+Date.now(),name:'Toyota Mark II (100)',plate:null,toPassed:false,kitBought:false});VL_UI.showToast('Выдан тестовый Toyota Mark II')">Выдать авто в гараж</button>
        </div>
      </div>
    `;
  },

  render: function() {
    const body = document.getElementById('vl-phone-screen');
    if (!body) return;
    const app = this.activeApp;
    if (!app) body.innerHTML = this.renderHome();
    else if (app === 'calls') body.innerHTML = this.renderCalls();
    else if (app === 'contacts') body.innerHTML = this.renderContacts();
    else if (app === 'sms') body.innerHTML = this.renderSms();
    else if (app === 'dvbank') body.innerHTML = this.renderBank();
    else if (app === 'gosuslugi') body.innerHTML = this.renderGosuslugi();
    else if (app === 'taxi') body.innerHTML = this.renderTaxiApp();
    else if (app === 'navigator') body.innerHTML = this.renderNavigatorApp();
    else if (app === 'admin') body.innerHTML = this.renderAdmin();
    else {
      const meta = this.apps.find(a => a.id === app);
      body.innerHTML = `<div class="ph-app-head"><span>${meta ? meta.name : ''}</span></div><div class="ph-empty">Раздел «${meta ? meta.name : ''}» находится в разработке и будет добавлен в следующих обновлениях.</div>`;
    }
  }
};
