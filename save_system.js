(function() {
  const KEY = 'vladivostok_rp_save_v1';
  const fields = [
    'x', 'dir', 'location', 'locationName', 'isIndoors', 'money', 'health', 'hunger',
    'day', 'month', 'year', 'hour', 'minute', 'weather', 'temp', 'outfit', 'items',
    'sms', 'contacts', 'calls', 'bankBlocked', 'credit', 'bankHistory', 'stocks',
    'houseOwned', 'houseRentDays', 'houseLight', 'fines', 'probationDays',
    'carName', 'carPlate', 'taxiShift'
  ];

  Game.saveProgress = function(silent = false) {
    try {
      const data = {};
      fields.forEach(f => { if (Game[f] !== undefined) data[f] = Game[f]; });
      localStorage.setItem(KEY, JSON.stringify(data));
      if (!silent) Game.notify('💾 Прогресс игры успешно сохранён!');
    } catch (e) {
      if (!silent) Game.notify('Ошибка сохранения');
    }
  };

  Game.loadProgress = function(silent = false) {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) { if (!silent) Game.notify('Сохранений пока нет'); return false; }
      const data = JSON.parse(raw);
      fields.forEach(f => { if (data[f] !== undefined) Game[f] = data[f]; });
      document.getElementById('loc-title').textContent = Game.locationName || 'Вокзал';
      Game.updateHUD();
      if (!silent) Game.notify('📂 Сохранение загружено!');
      return true;
    } catch (e) {
      if (!silent) Game.notify('Ошибка загрузки');
      return false;
    }
  };

  Game.resetProgress = function() {
    if (!confirm('Точно удалить сохранение и начать с чистого листа?')) return;
    localStorage.removeItem(KEY);
    location.reload();
  };

  // Загружаем прогресс при старте игры и включаем автосохранение каждые 10 сек
  setTimeout(() => Game.loadProgress(true), 100);
  setInterval(() => Game.saveProgress(true), 10000);
  window.addEventListener('beforeunload', () => Game.saveProgress(true));

  // Добавляем кнопки в Телефон -> АДМИН
  const origOpenPhone = Game.openPhone;
  Game.openPhone = function(force) {
    origOpenPhone(force);
    const st = Game.getPhoneState ? Game.getPhoneState() : {};
    if (st.scr === 'admin') {
      const grid = document.querySelector('#modal-layer > div > div:nth-child(2) > div');
      if (!grid) return;
      const addB = (txt, bg, fn) => {
        const b = document.createElement('button');
        b.textContent = txt;
        b.style.cssText = 'background:' + bg + ';color:#fff;border:1px solid rgba(255,255,255,0.12);padding:7px;border-radius:8px;cursor:pointer;font-size:11px;font-weight:600;';
        b.onclick = fn;
        grid.appendChild(b);
      };
      addB('💾 Сохранить', '#16a34a', () => Game.saveProgress(false));
      addB('📂 Загрузить', '#0284c7', () => { Game.loadProgress(false); Game.openPhone(); });
      const rst = document.createElement('button');
      rst.textContent = '🗑️ Новая игра (Сброс)';
      rst.style.cssText = 'grid-column:span 2;background:#7f1d1d;color:#fff;border:none;padding:7px;border-radius:8px;cursor:pointer;font-size:11px;font-weight:600;';
      rst.onclick = () => Game.resetProgress();
      grid.appendChild(rst);
    }
  };
})();
