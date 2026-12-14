(function() {
  Game.gosNotices = Game.gosNotices || [
    { title: 'МФЦ по г. Владивостоку', text: 'Учётная запись подтверждена. Доступны цифровые документы и госуслуги.', date: '01.01.2025' }
  ];

  function hasDoc(keyword) {
    return Array.isArray(Game.items) && Game.items.some(it => String(it.name || it.id || '').toLowerCase().includes(keyword));
  }

  function getResidence() {
    if (Game.houseOwned) return 'г. Владивосток, ул. Светланская, д. 45 (Собственность)';
    if (Game.houseRentDays > 0) return 'г. Владивосток, ул. Светланская, д. 45 (Временная рег.)';
    return 'Без постоянной регистрации';
  }

  Game.phoneApps = Game.phoneApps || {};
  Game.phoneApps.gosuslugi = function(body, el, btn, tab) {
    const curTab = (tab === 'docs' || tab === 'services' || tab === 'notices') ? tab : 'docs';

    // Шапка в стиле Госуслуг
    const head = el('div', 'background:linear-gradient(135deg,#0052b4,#1d4ed8);padding:9px 10px;border-radius:10px;display:flex;justify-content:space-between;align-items:center;');
    head.append(
      el('div', 'font-weight:800;font-size:13px;letter-spacing:0.3px;', 'гос'),
      el('div', 'font-size:10px;background:rgba(255,255,255,0.18);padding:2px 7px;border-radius:10px;', '✓ Подтверждена')
    );
    head.firstChild.innerHTML = 'гос<span style="color:#f87171;">услуги</span>';
    body.appendChild(head);

    // Карточка гражданина
    const userCard = el('div', 'background:#1e293b;padding:8px;border-radius:9px;border:1px solid #334155;font-size:11px;line-height:1.35;');
    userCard.append(
      el('div', 'font-weight:700;color:#f8fafc;', 'Барбарис Дёса Григорьевич'),
      el('div', 'color:#94a3b8;font-size:10px;', 'Дата рождения: 31.05.2006 • Приморский край'),
      el('div', 'color:#38bdf8;font-size:10px;margin-top:2px;', '📍 ' + getResidence())
    );
    body.appendChild(userCard);

    // Вкладки
    const tabs = el('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;');
    tabs.append(
      btn('📄 Документы', curTab === 'docs' ? '#2563eb' : '#1e293b', () => Game.setPhoneScreen('gosuslugi', 'docs')),
      btn('🏛️ Услуги', curTab === 'services' ? '#2563eb' : '#1e293b', () => Game.setPhoneScreen('gosuslugi', 'services')),
      btn('🔔 Ведомства', curTab === 'notices' ? '#2563eb' : '#1e293b', () => Game.setPhoneScreen('gosuslugi', 'notices'))
    );
    body.appendChild(tabs);

    if (curTab === 'docs') {
      const docs = [
        { title: 'Паспорт гражданина РФ', sub: 'Серия 05 20 № 482910 • МФЦ г. Владивостока', ok: true, badge: 'Действителен' },
        { title: 'Медицинский полис и карта', sub: hasDoc('мед') ? 'КГБУЗ ВКБ №1 • Оформлена' : 'Не оформлена (обратитесь в Больницу)', ok: hasDoc('мед'), badge: hasDoc('мед') ? 'Активен' : 'Нет данных' },
        { title: 'Водительское удостоверение', sub: hasDoc('в/у') || hasDoc('прав') ? 'Категория B • ГИБДД Приморского края' : 'Не получено (пройдите Автошколу)', ok: hasDoc('в/у') || hasDoc('прав'), badge: (hasDoc('в/у') || hasDoc('прав')) ? 'Активно' : 'Не выдано' },
        { title: 'Свидетельство о рег. ТС (СТС)', sub: hasDoc('стс') ? '125 RUS • Зарегистрировано в УМВД' : 'Транспорт не зарегистрирован', ok: hasDoc('стс'), badge: hasDoc('стс') ? '125 RUS' : 'Нет авто' },
        { title: 'Недвижимость (ЕГРН)', sub: Game.houseOwned ? 'Кв. на ул. Светланская, 45' : 'В собственности объектов нет', ok: Boolean(Game.houseOwned), badge: Game.houseOwned ? 'Собственник' : 'Нет' }
      ];

      docs.forEach(d => {
        const card = el('div', 'background:#1e293b;padding:8px;border-radius:8px;border-left:3px solid ' + (d.ok ? '#22c55e' : '#64748b') + ';display:flex;justify-content:space-between;align-items:center;gap:6px;');
        const info = el('div', '');
        info.append(
          el('div', 'font-weight:700;font-size:11px;color:#f8fafc;', d.title),
          el('div', 'font-size:10px;color:#94a3b8;margin-top:2px;', d.sub)
        );
        const tag = el('span', 'font-size:9px;padding:2px 6px;border-radius:6px;white-space:nowrap;background:' + (d.ok ? 'rgba(34,197,94,0.2)' : 'rgba(100,116,139,0.25)') + ';color:' + (d.ok ? '#4ade80' : '#cbd5e1') + ';', d.badge);
        card.append(info, tag);
        body.appendChild(card);
      });
    } else if (curTab === 'services') {
      const services = [
        { name: 'Справка об отсутствии судимости', dept: 'УМВД России по Приморскому краю', res: 'Справка сформирована: судимостей на территории РФ не имеется.' },
        { name: 'Выписка из домовой книги', dept: 'МФЦ по г. Владивостоку', res: 'Адрес регистрации: ' + getResidence() + '.' },
        { name: 'Запись на приём к врачу', dept: 'Минздрав Приморского края', res: 'Вы записаны в регистратуру городской больницы Владивостока.' },
        { name: 'Подача заявления в ЗАГС', dept: 'Управление ЗАГС г. Владивостока', res: 'Заявление принято в обработку. Семейное положение: ' + (Game.married ? 'В браке' : 'Холост') + '.' }
      ];

      services.forEach(s => {
        const card = el('div', 'background:#1e293b;padding:8px;border-radius:8px;display:flex;flex-direction:column;gap:5px;');
        card.append(
          el('div', 'font-weight:700;font-size:11px;color:#f8fafc;', s.name),
          el('div', 'font-size:10px;color:#94a3b8;', s.dept),
          btn('Заказать услугу', '#2563eb', () => {
            const dt = String(Game.day).padStart(2,'0') + '.' + String(Game.month).padStart(2,'0') + '.' + Game.year;
            Game.gosNotices.unshift({ title: s.dept, text: s.res, date: dt });
            if (Game.notify) Game.notify('Госуслуги: заявление исполнено!');
            Game.setPhoneScreen('gosuslugi', 'notices');
          })
        );
        body.appendChild(card);
      });
    } else {
      if (!Game.gosNotices.length) {
        body.appendChild(el('div', 'text-align:center;color:#94a3b8;padding:20px;', 'Новых уведомлений нет'));
      }
      Game.gosNotices.forEach(n => {
        const card = el('div', 'background:#1e293b;padding:8px;border-radius:8px;border-left:3px solid #38bdf8;');
        const topRow = el('div', 'display:flex;justify-content:space-between;font-size:10px;color:#38bdf8;font-weight:700;');
        topRow.append(el('span', '', n.title), el('span', 'color:#64748b;', n.date));
        card.append(topRow, el('div', 'font-size:11px;color:#e2e8f0;margin-top:4px;line-height:1.3;', n.text));
        body.appendChild(card);
      });
    }
  };

  // Автоматически добавляем иконку "Госуслуги" на главный экран телефона
  if (typeof Game.openPhone === 'function') {
    const origOpenPhone = Game.openPhone;
    Game.openPhone = function(force) {
      origOpenPhone.apply(this, arguments);
      const st = Game.getPhoneState ? Game.getPhoneState() : { scr: 'home' };
      if (st.scr === 'home') {
        const grid = document.querySelector('#modal-layer div[style*="grid-template-columns:repeat(3,1fr)"]');
        if (grid && !grid.querySelector('#app-icon-gosuslugi')) {
          const it = document.createElement('div');
          it.id = 'app-icon-gosuslugi';
          it.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;';
          it.innerHTML = '<div style="width:48px;height:48px;border-radius:13px;background:linear-gradient(135deg,#0052b4,#dc2626);display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 4px 12px rgba(37,99,235,0.45);">🏛️</div><div style="font-size:10px;font-weight:600;">Госуслуги</div>';
          it.onclick = () => Game.setPhoneScreen('gosuslugi', 'docs');
          grid.appendChild(it);
        }
      }
    };
  }
})();
