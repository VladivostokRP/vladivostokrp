(function() {
  const W_POOL = {
    'Зима': [
      { name: 'Ясно', minT: -15, maxT: -6, clouds: 0.2, precip: 'none' },
      { name: 'Морозно', minT: -20, maxT: -10, clouds: 0.15, precip: 'none' },
      { name: 'Пасмурно', minT: -12, maxT: -4, clouds: 0.8, precip: 'none' },
      { name: 'Снег', minT: -10, maxT: -2, clouds: 0.85, precip: 'snow' },
      { name: 'Метель', minT: -16, maxT: -6, clouds: 0.98, precip: 'blizzard' }
    ],
    'Весна': [
      { name: 'Солнечно', minT: 6, maxT: 16, clouds: 0.2, precip: 'none' },
      { name: 'Облачно', minT: 4, maxT: 13, clouds: 0.6, precip: 'none' },
      { name: 'Туман', minT: 3, maxT: 10, clouds: 0.75, precip: 'fog' },
      { name: 'Дождь', minT: 2, maxT: 11, clouds: 0.92, precip: 'rain' }
    ],
    'Лето': [
      { name: 'Солнечно', minT: 20, maxT: 28, clouds: 0.15, precip: 'none' },
      { name: 'Облачно', minT: 18, maxT: 25, clouds: 0.55, precip: 'none' },
      { name: 'Туман', minT: 16, maxT: 21, clouds: 0.8, precip: 'fog' },
      { name: 'Дождь', minT: 17, maxT: 23, clouds: 0.92, precip: 'rain' }
    ],
    'Осень': [
      { name: 'Ясно', minT: 5, maxT: 16, clouds: 0.2, precip: 'none' },
      { name: 'Пасмурно', minT: 2, maxT: 12, clouds: 0.8, precip: 'none' },
      { name: 'Ветрено', minT: 1, maxT: 10, clouds: 0.65, precip: 'none' },
      { name: 'Дождь', minT: 2, maxT: 11, clouds: 0.92, precip: 'rain' }
    ]
  };
  const OUTDOORS = new Set(['station_square', 'yard', 'hospital_street', 'police', 'driving_school', 'car_salon', 'parking', 'gas_station', 'car_service']);
  const INDOORS = new Set(['apartment', 'shop', 'shop_247', 'hospital_lobby', 'hospital_ward', 'hospital_in', 'police_in', 'police_office', 'depot', 'cab']);
  const isIn = (k) => {
    if (k && OUTDOORS.has(k)) return false;
    if (k && (INDOORS.has(k) || /_in|interior|room/.test(k))) return true;
    return Boolean(Game.isIndoors);
  };

  Game.weatherState = { clouds: 0.35, precip: 'none', baseTemp: -9, outTemp: -9, outWeather: 'Морозно', lastHr: -1 };
  const drops = Array.from({ length: 90 }, (_, i) => ({ x: (i * 97) % 1200, y: (i * 53) % 650, r: 1.5 + (i % 4) * 0.6, s: 0.9 + (i % 5) * 0.35 }));
  const clouds = Array.from({ length: 8 }, (_, i) => ({ x: i * 190, y: 28 + (i % 4) * 24, w: 120 + (i % 3) * 42, h: 24 + (i % 2) * 8, s: 0.12 + (i % 4) * 0.04 }));

  Game.updateWeatherCycle = function(force) {
    const pool = W_POOL[this.getSeason ? this.getSeason() : 'Зима'] || W_POOL['Зима'];
    if (force || this.weatherState.lastHr === -1) {
      const p = pool[Math.floor(Math.random() * pool.length)];
      Object.assign(this.weatherState, { outWeather: p.name, clouds: p.clouds, precip: p.precip, baseTemp: Math.round(p.minT + Math.random() * (p.maxT - p.minT)), lastHr: this.hour });
    }
    const shift = (this.hour >= 12 && this.hour <= 17) ? 3 : (this.hour <= 6 ? -3 : 0);
    this.weatherState.outTemp = this.weatherState.baseTemp + shift;
    this.isIndoors = isIn(this.location);
    this.temp = this.isIndoors ? 22 : this.weatherState.outTemp;
    this.weather = this.isIndoors ? 'Комнатная' : this.weatherState.outWeather;
  };

  if (typeof Game.updateHUD === 'function') {
    const origHUD = Game.updateHUD.bind(Game);
    Game.updateHUD = function() {
      this.isIndoors = isIn(this.location);
      this.temp = this.isIndoors ? 22 : this.weatherState.outTemp;
      this.weather = this.isIndoors ? 'Комнатная' : this.weatherState.outWeather;
      origHUD();
    };
  }

  if (typeof Game.setLocation === 'function') {
    const origSet = Game.setLocation.bind(Game);
    Game.setLocation = function(id, name, indoors, x) {
      const realIn = OUTDOORS.has(id) ? false : Boolean(indoors || isIn(id));
      origSet(id, name, realIn, x);
      this.updateWeatherCycle(false);
      if (this.updateHUD) this.updateHUD();
    };
  }

  let prevHr = -1;
  Game.onTickHooks.push(function() {
    if (Game.hour !== prevHr) {
      prevHr = Game.hour;
      Game.updateWeatherCycle(((Game.hour - Game.weatherState.lastHr + 24) % 24) >= 4);
      if (Game.updateHUD) Game.updateHUD();
    }
  });

  Game.drawDetailedSky = function(ctx, w, hY) {
    const hr = this.hour, cl = this.weatherState.clouds > 0.65, night = hr >= 19 || hr < 7;
    let c = ['#050814', '#0f172a', '#1e293b'];
    if (hr >= 7 && hr < 10) c = cl ? ['#334155', '#64748b', '#94a3b8'] : ['#1e3a8a', '#3b82f6', '#fdba74'];
    else if (hr >= 10 && hr < 17) c = cl ? ['#475569', '#64748b', '#cbd5e1'] : ['#0369a1', '#38bdf8', '#e0f2fe'];
    else if (hr >= 17 && hr < 19) c = cl ? ['#1e293b', '#475569', '#64748b'] : ['#1e1b4b', '#9d174d', '#fb923c'];
    const g = ctx.createLinearGradient(0, 0, 0, hY);
    g.addColorStop(0, c[0]); g.addColorStop(0.6, c[1]); g.addColorStop(1, c[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, hY);
    if (night && !cl) {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 40; i++) {
        ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(Date.now() * 0.002 + i));
        ctx.fillRect((i * 97 + 19) % w, (i * 43 + 11) % (hY * 0.65), 2, 2);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(w - 115, 65, 18, 0, Math.PI * 2); ctx.fill();
    } else if (!night && !cl) {
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(w - 125, 70, 22, 0, Math.PI * 2); ctx.fill();
    }
  };

  Game.drawWeather = function(ctx, w, h) {
    const cl = this.weatherState.clouds > 0.65, night = this.hour >= 19 || this.hour < 7, p = this.weatherState.precip;
    if (cl) { ctx.fillStyle = 'rgba(15,23,42,0.14)'; ctx.fillRect(0, 0, w, h); }
    const cnt = Math.max(2, Math.round(this.weatherState.clouds * clouds.length));
    ctx.fillStyle = night ? (cl ? 'rgba(30,41,59,0.88)' : 'rgba(51,65,85,0.6)') : (cl ? 'rgba(100,116,139,0.85)' : 'rgba(255,255,255,0.78)');
    for (let i = 0; i < cnt; i++) {
      const c = clouds[i]; c.x += c.s; if (c.x > w + 160) c.x = -c.w - 40;
      ctx.beginPath();
      if (ctx.roundRect) { ctx.roundRect(c.x, c.y, c.w, c.h, 12); ctx.roundRect(c.x + c.w * 0.2, c.y - 11, c.w * 0.55, c.h + 4, 12); }
      else ctx.rect(c.x, c.y, c.w, c.h);
      ctx.fill();
    }
    if (p === 'snow' || p === 'blizzard') {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      const n = p === 'blizzard' ? 90 : 50, wind = p === 'blizzard' ? 2.5 : 0.4;
      for (let i = 0; i < n; i++) {
        const d = drops[i]; d.y += d.s * (p === 'blizzard' ? 1.8 : 1); d.x += wind + Math.sin(d.y * 0.03) * 0.4;
        if (d.y > h) { d.y = -6; d.x = Math.random() * w; } if (d.x > w) d.x = 0;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (p === 'rain') {
      ctx.strokeStyle = 'rgba(147,197,253,0.72)'; ctx.lineWidth = 1.4;
      for (let i = 0; i < 80; i++) {
        const d = drops[i]; d.y += d.s * 5.2; d.x -= 1.2;
        if (d.y > h) { d.y = -12; d.x = Math.random() * w; } if (d.x < 0) d.x = w;
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3, d.y + 12); ctx.stroke();
      }
    } else if (p === 'fog') {
      ctx.fillStyle = 'rgba(203,213,225,0.32)'; ctx.fillRect(0, 0, w, h);
    }
  };

  function wrap() {
    if (!Game.customScenes) return;
    for (const k of Object.keys(Game.customScenes)) {
      const fn = Game.customScenes[k];
      if (typeof fn === 'function' && !fn._wDone) {
        const wFn = function(ctx, w, h) {
          if (isIn(k)) { fn.apply(this, arguments); return; }
          if (k !== 'station_square') {
            let done = false; const orig = ctx.fillRect.bind(ctx);
            ctx.fillRect = function(x, y, rw, rh) {
              if (!done && x === 0 && y === 0 && rw >= w * 0.9 && rh >= h * 0.45) { done = true; Game.drawDetailedSky(ctx, w, rh); return; }
              orig(x, y, rw, rh);
            };
            try { fn.apply(this, arguments); } finally { ctx.fillRect = orig; }
          } else { fn.apply(this, arguments); }
          Game.drawWeather(ctx, w, h);
        };
        wFn._wDone = true; Game.customScenes[k] = wFn;
      }
    }
  }
  setInterval(wrap, 1000); wrap(); Game.updateWeatherCycle(true); Game.updateHUD();
})();
