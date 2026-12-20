window.VL_AUTOSAVE = {
  STORAGE_KEY: 'vladivostok_online_2d_save_v1',
  ready: false,

  saveNow: function(silent) {
    if (!window.VL_STATE || !this.ready) return;
    try {
      const payload = {
        savedAt: Date.now(),
        state: {
          location: VL_STATE.location,
          entranceFloor: VL_STATE.entranceFloor || 1,
          activeAptNum: VL_STATE.activeAptNum || 1,
          isRzdEmployee: !!VL_STATE.isRzdEmployee,
          isHospitalEmployee: !!VL_STATE.isHospitalEmployee,
          lastPrecinctCheckMin: VL_STATE.lastPrecinctCheckMin || -99999,
          autoschoolPaid: !!VL_STATE.autoschoolPaid,
          autoschoolTheoryPassed: !!VL_STATE.autoschoolTheoryPassed,
          autoschoolPracticePassed: !!VL_STATE.autoschoolPracticePassed,
          hasDriverLicense: !!VL_STATE.hasDriverLicense,
          gosuslugi: VL_STATE.gosuslugi || {},
          player: {
            lastName: VL_STATE.player.lastName,
            firstName: VL_STATE.player.firstName,
            middleName: VL_STATE.player.middleName,
            birthDate: VL_STATE.player.birthDate,
            birthPlace: VL_STATE.player.birthPlace,
            gender: VL_STATE.player.gender,
            x: VL_STATE.player.x,
            facing: VL_STATE.player.facing
          },
          stats: VL_STATE.stats,
          time: VL_STATE.time,
          weather: VL_STATE.weather,
          passport: VL_STATE.passport,
          equipped: VL_STATE.equipped,
          inventory: VL_STATE.inventory,
          documents: VL_STATE.documents,
          bank: VL_STATE.bank,
          apartments: VL_STATE.apartments || [],
          ownedApts: VL_STATE.ownedApts || {},
          aptStorages: VL_STATE.aptStorages || {},
          washer: VL_STATE.washer || { item: null, minsLeft: 0, done: false },
          plazaOffices: VL_STATE.plazaOffices || {},
          businesses: VL_STATE.businesses || [],
          cars: VL_STATE.cars || [],
          fines: VL_STATE.fines || [],
          phone: {
            contacts: VL_STATE.phone.contacts,
            callHistory: VL_STATE.phone.callHistory,
            sms: VL_STATE.phone.sms,
            govNotifications: VL_STATE.phone.govNotifications
          }
        },
        wb: window.VL_WB_APT ? {
          wbCart: VL_WB_APT.wbCart || [],
          wbOrders: VL_WB_APT.wbOrders || []
        } : null,
        drom: window.VL_DROM_MARKET ? {
          playerListings: VL_DROM_MARKET.playerListings || []
        } : null
      };

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(payload));
      if (!silent && window.VL_UI) {
        VL_UI.showToast('Игра успешно сохранена!');
      }
    } catch (e) {}
  },
  loadSavedGame: function() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) {
        this.ready = true;
        return false;
      }
      const payload = JSON.parse(raw);
      if (!payload || !payload.state) {
        this.ready = true;
        return false;
      }

      const s = payload.state;
      if (s.location) VL_STATE.location = s.location;
      if (s.entranceFloor) VL_STATE.entranceFloor = s.entranceFloor;
      if (s.activeAptNum) VL_STATE.activeAptNum = s.activeAptNum;
      VL_STATE.isRzdEmployee = !!s.isRzdEmployee;
      VL_STATE.isHospitalEmployee = !!s.isHospitalEmployee;
      if (s.lastPrecinctCheckMin !== undefined) VL_STATE.lastPrecinctCheckMin = s.lastPrecinctCheckMin;
      VL_STATE.autoschoolPaid = !!s.autoschoolPaid;
      VL_STATE.autoschoolTheoryPassed = !!s.autoschoolTheoryPassed;
      VL_STATE.autoschoolPracticePassed = !!s.autoschoolPracticePassed;
      VL_STATE.hasDriverLicense = !!s.hasDriverLicense;
      if (s.gosuslugi) VL_STATE.gosuslugi = s.gosuslugi;

      if (s.player) {
        Object.assign(VL_STATE.player, s.player);
        VL_STATE.player.y = 0;
        VL_STATE.player.vy = 0;
        VL_STATE.player.isJumping = false;
        VL_STATE.player.isUnconscious = false;
      }
      if (s.stats) Object.assign(VL_STATE.stats, s.stats);
      if (s.time) Object.assign(VL_STATE.time, s.time);
      if (s.weather) Object.assign(VL_STATE.weather, s.weather);
      if (s.passport) Object.assign(VL_STATE.passport, s.passport);
      if (s.equipped) VL_STATE.equipped = s.equipped;
      if (Array.isArray(s.inventory)) VL_STATE.inventory = s.inventory;
      if (Array.isArray(s.documents)) VL_STATE.documents = s.documents;
      if (s.bank) Object.assign(VL_STATE.bank, s.bank);
      if (Array.isArray(s.apartments)) VL_STATE.apartments = s.apartments;
      if (s.ownedApts) VL_STATE.ownedApts = s.ownedApts;
      if (s.aptStorages) VL_STATE.aptStorages = s.aptStorages;
      if (s.washer) VL_STATE.washer = s.washer;
      if (s.plazaOffices) VL_STATE.plazaOffices = s.plazaOffices;
      if (Array.isArray(s.businesses)) VL_STATE.businesses = s.businesses;
      if (Array.isArray(s.cars)) VL_STATE.cars = s.cars;
      if (Array.isArray(s.fines)) VL_STATE.fines = s.fines;

      if (s.phone) {
        if (Array.isArray(s.phone.contacts)) VL_STATE.phone.contacts = s.phone.contacts;
        if (Array.isArray(s.phone.callHistory)) VL_STATE.phone.callHistory = s.phone.callHistory;
        if (Array.isArray(s.phone.sms)) VL_STATE.phone.sms = s.phone.sms;
        if (Array.isArray(s.phone.govNotifications)) VL_STATE.phone.govNotifications = s.phone.govNotifications;
      }

      if (payload.wb && window.VL_WB_APT) {
        VL_WB_APT.wbCart = payload.wb.wbCart || [];
        VL_WB_APT.wbOrders = payload.wb.wbOrders || [];
      }
      if (payload.drom && window.VL_DROM_MARKET) {
        VL_DROM_MARKET.playerListings = payload.drom.playerListings || [];
      }

      if (window.VL_WB_FIX && typeof VL_WB_FIX.syncResidence === 'function') {
        VL_WB_FIX.syncResidence();
      }
      if (window.VL_LTS_FX && typeof VL_LTS_FX.ensureCarsWorldState === 'function') {
        VL_LTS_FX.ensureCarsWorldState();
      }

      this.ready = true;
      return true;
    } catch (e) {
      this.ready = true;
      return false;
    }
  },

  resetSave: function() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.ready = false;
    location.reload();
  }
};
(function() {
  // 1. Загружаем сохранение сразу после инициализации всех модулей
  setTimeout(function() {
    const loaded = VL_AUTOSAVE.loadSavedGame();
    if (loaded && window.VL_UI) {
      VL_UI.showToast('Прогресс восстановлен (автосохранение загружено)');
    }
  }, 120);

  // 2. Автосохранение каждые 3 секунды и при закрытии/перезагрузке страницы
  setInterval(function() {
    VL_AUTOSAVE.saveNow(true);
  }, 3000);

  window.addEventListener('beforeunload', function() {
    VL_AUTOSAVE.saveNow(true);
  });

  // 3. Управление сохранениями в приложении «Настройки» на телефоне
  if (window.VL_PHONE) {
    const origRender = VL_PHONE.render.bind(VL_PHONE);
    VL_PHONE.render = function() {
      if (this.isOpen && this.activeApp === 'settings') {
        const scr = document.getElementById('vl-phone-screen');
        if (scr) {
          scr.innerHTML = `
            <div class="ph-app-head"><span>Настройки игры</span></div>
            <div class="ph-list">
              <div class="ph-card col">
                <b>Автосохранение прогресса</b>
                <small style="color:#93C5FD">Весь прогресс (квартиры, бизнесы, машины и их координаты, тюнинг, деньги, инвентарь и документы) сохраняется автоматически каждые 3 секунды.</small>
                <button class="ph-btn-green" style="margin-top:6px" onclick="VL_AUTOSAVE.saveNow(false)">Сохранить вручную сейчас</button>
              </div>
              <div class="ph-card col">
                <b>Сброс сохранения</b>
                <small style="color:#FCA5A5">Полностью очистить сохранение и начать новую игру с Привокзальной площади.</small>
                <button class="ph-btn-red" style="margin-top:6px" onclick="if(confirm('Точно удалить весь сохранённый прогресс и начать заново?')) VL_AUTOSAVE.resetSave()">Начать заново (Сброс)</button>
              </div>
            </div>`;
          return;
        }
      }
      origRender();
    };
  }
})();
