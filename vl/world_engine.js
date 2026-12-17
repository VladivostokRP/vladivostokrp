window.VL_WORLD = {
  weekDays: ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'],
  daysInMonth: [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
  weatherNames: {
    clear: 'Ясно',
    cloudy: 'Облачно',
    snow: 'Снегопад',
    rain: 'Дождь',
    fog: 'Туман'
  },

  getSeason: function() {
    const m = VL_STATE.time.month;
    if (m === 12 || m === 1 || m === 2) return 'winter';
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    return 'autumn';
  },

   isIndoors: function() {
    const loc = VL_STATE.location;
    if (loc.startsWith('plaza_')) return true;
    return ['station_interior', 'shop_247', 'hospital_hall', 'hospital_ward', 'umvd_interior', 'dvbank_interior'].includes(loc);
  },

  getTimeOfDay: function() {
    const h = VL_STATE.time.hour + VL_STATE.time.minute / 60;
    if (h >= 5 && h < 8.5) return 'dawn';
    if (h >= 8.5 && h < 18) return 'day';
    if (h >= 18 && h < 21.5) return 'sunset';
    return 'night';
  },
  formatDate: function() {
    const t = VL_STATE.time;
    const dd = String(t.day).padStart(2, '0');
    const mm = String(t.month).padStart(2, '0');
    return `${dd}.${mm}.${t.year}`;
  },

  formatTime: function() {
    const t = VL_STATE.time;
    const hh = String(t.hour).padStart(2, '0');
    const min = String(t.minute).padStart(2, '0');
    return `${hh}:${min}`;
  },

  getWeekDay: function() {
    const t = VL_STATE.time;
    const d = new Date(t.year, t.month - 1, t.day);
    return this.weekDays[d.getDay()];
  },

  formatDateTime: function() {
    return `${this.formatDate()} ${this.formatTime()}`;
  },

  getDisplayTemp: function() {
    return this.isIndoors() ? 22 : Math.round(VL_STATE.weather.temp);
  },
  rollWeather: function() {
    const season = this.getSeason();
    const pools = {
      winter: ['clear', 'clear', 'cloudy', 'snow', 'snow'],
      spring: ['clear', 'cloudy', 'fog', 'rain'],
      summer: ['clear', 'clear', 'cloudy', 'fog', 'rain'],
      autumn: ['clear', 'cloudy', 'rain', 'rain', 'fog']
    };
    const list = pools[season];
    VL_STATE.weather.type = list[Math.floor(Math.random() * list.length)];
    VL_STATE.weather.daysUntilChange = 2 + Math.floor(Math.random() * 3);
    this.recalcTemp();
  },

  recalcTemp: function() {
    const season = this.getSeason();
    const tod = this.getTimeOfDay();
    const w = VL_STATE.weather.type;
    const base = { winter: -11, spring: 8, summer: 24, autumn: 7 }[season];
    const dayMod = tod === 'day' ? 4 : (tod === 'night' ? -5 : -1);
    const weatherMod = (w === 'snow' || w === 'rain') ? -4 : (w === 'cloudy' || w === 'fog' ? -2 : 2);
    VL_STATE.weather.temp = base + dayMod + weatherMod;
  },

  checkPassport20Years: function() {
    const t = VL_STATE.time;
    const p = VL_STATE.passport;
    if (p.replacedAt20) return;
    const reached20 = (t.year > 2026) || (t.year === 2026 && (t.month > 5 || (t.month === 5 && t.day >= 31)));
    if (reached20) {
      p.replacedAt20 = true;
      p.series = '05 26';
      p.issueDate = '05.06.2026';
      VL_STATE.phone.govNotifications.unshift({
        id: 'gov_20_' + Date.now(),
        title: 'Паспорт РФ обновлён (20 лет)',
        text: 'В связи с достижением 20-летнего возраста данные паспорта автоматически обновлены (серия 05 26).',
        time: this.formatDate()
      });
    }
  },
  advanceGameMinutes: function(mins) {
    const t = VL_STATE.time;
    for (let i = 0; i < mins; i++) {
      t.minute++;
      t.totalGameMinutes++;
      if (t.minute >= 60) {
        t.minute = 0;
        t.hour++;
        this.onGameHourPassed();
        if (t.hour >= 24) {
          t.hour = 0;
          t.day++;
          const maxD = this.daysInMonth[t.month - 1];
          if (t.day > maxD) {
            t.day = 1;
            t.month++;
            if (t.month > 12) {
              t.month = 1;
              t.year++;
            }
          }
          this.onGameDayPassed();
        }
      }
      this.onGameMinutePassed();
    }
    this.recalcTemp();
    this.checkPassport20Years();
  },

  onGameDayPassed: function() {
    VL_STATE.weather.daysUntilChange--;
    if (VL_STATE.weather.daysUntilChange <= 0) {
      this.rollWeather();
    }
    if (window.VL_BIZ && typeof VL_BIZ.onDailyTick === 'function') {
      VL_BIZ.onDailyTick();
    }
  },
  onGameHourPassed: function() {
    const eq = VL_STATE.equipped;
    ['head', 'body', 'legs', 'shoes'].forEach(slot => {
      eq[slot].forEach(item => {
        if (item.wear < 100 && Math.random() < 0.35) {
          item.wear = Math.min(100, item.wear + 1);
        }
      });
    });
  },

  onGameMinutePassed: function() {
    if (VL_STATE.player.isUnconscious) return;
    const st = VL_STATE.stats;
    st.satiety = Math.max(0, st.satiety - 0.045);
    const runDrain = VL_STATE.player.isRunning ? 0.16 : 0.025;
    st.energy = Math.max(0, st.energy - runDrain);

    let warmth = 0;
    ['head', 'body', 'legs', 'shoes'].forEach(s => {
      VL_STATE.equipped[s].forEach(it => {
        const db = VL_ITEMS_DB[it.id];
        if (db && db.warmth) warmth += db.warmth;
      });
    });

    const season = this.getSeason();
    const temp = this.getDisplayTemp();
    if ((season === 'winter' || season === 'autumn') && temp < 5 && warmth < 65 && !this.isIndoors()) {
      st.tempEffect = Math.min(100, st.tempEffect + 0.25);
    } else if ((season === 'spring' || season === 'summer') && temp > 26 && warmth > 45 && !this.isIndoors()) {
      st.tempEffect = Math.min(100, st.tempEffect + 0.2);
    } else {
      st.tempEffect = Math.max(0, st.tempEffect - 0.35);
    }

    let hpLoss = 0;
    if (st.satiety <= 0) hpLoss += 0.25;
    if (st.energy <= 0) hpLoss += 0.2;
    if (st.tempEffect >= 85) hpLoss += 0.3;

    if (hpLoss > 0) {
      st.hp = Math.max(0, st.hp - hpLoss);
      if (st.hp <= 0) {
        VL_STATE.player.isUnconscious = true;
        VL_STATE.ui.activeModal = null;
      }
    }
  }
};
