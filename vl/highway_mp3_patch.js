(function() {
  // 1. Исправление ложных столкновений на трассе: проверяем строго свою полосу (|dy| < 21) и кузов (|dx| < 74)
  if (window.VL_LTS_HIGHWAY) {
    VL_LTS_HIGHWAY.updateAndRender = function() {
      const cv = document.getElementById('lts-highway-canvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const w = cv.width, h = cv.height;
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      if (!car) return;
      if (window.VL_TUNING_FX) VL_TUNING_FX.ensureCarTuning(car);

      if (car.health <= 0) {
        this.speedKmh = 0;
        VL_UI.showToast('Двигатель заглох (0%)! Позвоните в Автопомощь 125-521 для ремонта или буксировки.');
      }

      // Попутные машины в вашей полосе уступают дорогу при включённом проблесковом маячке
      if (car.beaconOn) {
        this.traffic.forEach(tr => {
          if (Math.abs(tr.y - this.carY) < 28 && tr.x > 130 && tr.x < 580) {
            tr.y += (this.carY < 180 ? 2.6 : -2.6);
            tr.y = Math.max(128, Math.min(238, tr.y));
          }
        });
      }

      const gas = VL_UI.keys['KeyW'] || VL_UI.keys['ArrowUp'];
      const brake = VL_UI.keys['KeyS'] || VL_UI.keys['ArrowDown'] || VL_UI.keys['Space'];
      const maxTop = 185 + (car.stage || 0) * 22;
      if (gas && car.fuel > 0 && car.health > 0) this.speedKmh = Math.min(maxTop, this.speedKmh + 1.4 + (car.stage || 0) * 0.35);
      else if (brake) this.speedKmh = Math.max(0, this.speedKmh - 2.6);
      else this.speedKmh = Math.max(0, this.speedKmh - 0.35);

      if (VL_UI.keys['KeyA'] || VL_UI.keys['ArrowLeft']) this.carY = Math.max(128, this.carY - 3.2);
      if (VL_UI.keys['KeyD'] || VL_UI.keys['ArrowRight']) this.carY = Math.min(238, this.carY + 3.2);

      const pxSpd = this.speedKmh * 0.085;
      this.roadOffset = (this.roadOffset + pxSpd) % 80;
      this.distanceLeft = Math.max(0, this.distanceLeft - pxSpd * 0.45);
      car.fuel = Math.max(0, car.fuel - pxSpd * 0.0003);

      if (!this.cameraChecked && this.distanceLeft < this.distanceTotal * 0.5) {
        this.cameraChecked = true;
        if (!car.plate) VL_UI.showToast('Камера ГИБДД: движение без госномеров 125 RUS! Оформите авто в УМВД.');
        else if (this.speedKmh > 115) VL_UI.showToast(`Камера ГИБДД: превышение скорости (${Math.round(this.speedKmh)} км/ч)!`);
      }

      if (this.distanceLeft <= 0) { this.finishArrival(); return; }

      const tod = VL_WORLD.getTimeOfDay();
      ctx.fillStyle = tod === 'night' ? '#020617' : (tod === 'sunset' ? '#C2410C' : '#0284C7');
      ctx.fillRect(0, 0, w, 102);
      ctx.fillStyle = tod === 'night' ? '#0F172A' : '#14532D';
      ctx.fillRect(0, 82, w, 24);
      ctx.fillStyle = '#1E293B'; ctx.fillRect(0, 104, w, 162);
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(0, 102, w, 4); ctx.fillRect(0, 264, w, 4);

      ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 2.5;
      for (let rx = -this.roadOffset; rx < w; rx += 80) {
        ctx.beginPath(); ctx.moveTo(rx, 158); ctx.lineTo(rx + 42, 158); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(rx, 212); ctx.lineTo(rx + 42, 212); ctx.stroke();
      }

      // Спавн трафика строго по центрам 3 полос (130, 185, 238) без наложения друг на друга
      if (this.traffic.length < 4 && Math.random() < 0.022) {
        const lanesY = [130, 185, 238];
        const laneY = lanesY[Math.floor(Math.random() * lanesY.length)];
        if (!this.traffic.some(t => Math.abs(t.y - laneY) < 25 && t.x > w - 160)) {
          const models = ['toyota_rav4', 'toyota_alphard', 'bmw_3', 'honda_fit', 'chery_tiggo'];
          this.traffic.push({ x: w + 120, y: laneY, spd: 3.1 + Math.random() * 1.8, modelId: models[Math.floor(Math.random() * models.length)] });
        }
      }

      for (let i = this.traffic.length - 1; i >= 0; i--) {
        const tr = this.traffic[i];
        tr.x -= (pxSpd - tr.spd);
        if (window.VL_JAK_CARS) VL_JAK_CARS.drawDetailedCar(ctx, tr.modelId, tr.x, tr.y, 0.85, 1);

        // Точный прямоугольный хитбокс: удар только если машины в ОДНОЙ полосе (|dy| < 21) и пересеклись по длине (|dx| < 74)
        if (Math.abs(tr.x - 150) < 74 && Math.abs(tr.y - this.carY) < 21) {
          this.speedKmh = Math.max(10, this.speedKmh * 0.4);
          tr.x += tr.x >= 150 ? 110 : -110;
          car.health = Math.max(0, car.health - 18);
          VL_UI.showToast(`ДТП в полосе! Состояние авто: ${Math.round(car.health)}%. Вызов ремонта: 125-521`);
        }
        if (tr.x < -170 || tr.x > w + 280) this.traffic.splice(i, 1);
      }

      if (window.VL_JAK_CARS) VL_JAK_CARS.drawDetailedCar(ctx, car.modelId || 'toyota_lc300', 150, this.carY, 0.95, 1, car.plate || 'ТРАНЗИТ');
      if (VL_UI.keys['Space'] && this.speedKmh > 30) this.smoke.push({ x: 112, y: this.carY + 18, r: 8, a: 0.7 });
      for (let i = this.smoke.length - 1; i >= 0; i--) {
        const s = this.smoke[i];
        s.x -= pxSpd * 0.7; s.r += 0.35; s.a -= 0.025;
        ctx.fillStyle = `rgba(255,255,255,${Math.max(0, s.a)})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        if (s.a <= 0) this.smoke.splice(i, 1);
      }

      const spdEl = document.getElementById('hw-speed-val');
      const fuelEl = document.getElementById('hw-fuel-val');
      const progEl = document.getElementById('hw-prog-fill');
      if (spdEl) spdEl.textContent = Math.round(this.speedKmh) + ' км/ч';
      if (fuelEl) fuelEl.textContent = Math.round(car.fuel) + ' / ' + car.maxFuel + ' л';
      if (progEl) progEl.style.width = Math.min(100, Math.round(((this.distanceTotal - this.distanceLeft) / this.distanceTotal) * 100)) + '%';
    };
  }
  // 2. Переключатель ВКЛ / ВЫКЛ сабвуфера в меню [L] + отключение волн/вибрации, если сабвуфер выключен
  if (window.VL_TUNING_FX) {
    const origEnsure = VL_TUNING_FX.ensureCarTuning.bind(VL_TUNING_FX);
    VL_TUNING_FX.ensureCarTuning = function(car) {
      origEnsure(car);
      if (car && car.subwooferOn === undefined) car.subwooferOn = !!car.hasSubwoofer;
    };

    const origDrawEffects = VL_TUNING_FX.drawTuningEffectsForCar.bind(VL_TUNING_FX);
    VL_TUNING_FX.drawTuningEffectsForCar = function(ctx, car, x, y, d) {
      this.ensureCarTuning(car);
      const savedSub = car.hasSubwoofer;
      if (!car.subwooferOn) car.hasSubwoofer = false;
      origDrawEffects(ctx, car, x, y, d);
      car.hasSubwoofer = savedSub;
    };
  }

  const origRenderModals = VL_UI.renderModals.bind(VL_UI);
  VL_UI.renderModals = function() {
    origRenderModals();
    if (VL_STATE.ui.activeModal === 'lts_car_menu' && window.VL_LTS_FX) {
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      const foot = document.querySelector('#vl-modal-layer .win-foot');
      if (car && car.hasSubwoofer && foot) {
        if (window.VL_TUNING_FX) VL_TUNING_FX.ensureCarTuning(car);
        const btnHtml = `<button class="${car.subwooferOn ? 'btn-red' : 'btn-green'}" style="width:100%;margin-bottom:8px" onclick="const c=VL_STATE.cars.find(x=>x.uid==='${car.uid}');c.subwooferOn=!c.subwooferOn;if(window.VL_MP3)VL_MP3.applySubwooferBass(c.subwooferOn);VL_UI.renderModals()">${car.subwooferOn ? 'Выключить сабвуфер (BASS)' : 'Включить сабвуфер (BASS)'}</button>`;
        foot.insertAdjacentHTML('beforebegin', btnHtml);
      }
    }
  };
  // 3. Исправление воспроизведения Aida.mp3 / Sneg_idet.mp3 (подбор регистра) + ползунок перемотки в Плеере
  if (window.VL_MP3) {
    VL_MP3.formatSec = function(sec) {
      if (!isFinite(sec) || sec < 0) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${String(s).padStart(2, '0')}`;
    };

    VL_MP3.seekTo = function(val) {
      if (!this.audioEl || !isFinite(this.audioEl.duration) || this.audioEl.duration <= 0) return;
      this.audioEl.currentTime = (Number(val) / 100) * this.audioEl.duration;
    };

    VL_MP3.canListenNow = function() {
      if (window.VL_LTS_FX && VL_LTS_FX.isDrivingStreet) {
        const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
        if (car && car.hasAudio) {
          if (window.VL_TUNING_FX) VL_TUNING_FX.ensureCarTuning(car);
          return { allowed: true, hasSub: !!(car.hasSubwoofer && car.subwooferOn) };
        }
        return { allowed: false, reason: 'В этом автомобиле не установлена аудиосистема! Установите её в СТО.' };
      }
      return { allowed: false, reason: 'Музыку можно слушать только в машине с аудиосистемой.' };
    };

    VL_MP3.playTrack = function(idx) {
      this.initAudio();
      const check = this.canListenNow();
      if (!check.allowed) { VL_UI.showToast(check.reason); return; }
      if (!this.tracks.length) { VL_UI.showToast('Список треков пуст!'); return; }

      this.currentIdx = ((idx % this.tracks.length) + this.tracks.length) % this.tracks.length;
      const tr = this.tracks[this.currentIdx];
      this.applySubwooferBass(check.hasSub);
      if (this.audioCtx && this.audioCtx.state === 'suspended') this.audioCtx.resume();

      // Формируем запасные варианты имени файла (на случай разного регистра .MP3 / заглавных букв на GitHub)
      const base = tr.url.replace(/^mp3\//, '');
      const cap = base.charAt(0).toUpperCase() + base.slice(1);
      const low = base.toLowerCase();
      const variants = Array.from(new Set([
        tr.url,
        'mp3/' + encodeURIComponent(base),
        'mp3/' + cap,
        'mp3/' + low,
        'mp3/' + base.replace(/\.mp3$/i, '.MP3')
      ]));

      let attempt = 0;
      const tryNextUrl = () => {
        if (attempt >= variants.length) {
          this.isPlaying = false;
          VL_UI.showToast(`Не удалось открыть файл «${base}». Проверьте точное имя в папке vl/mp3/`);
          if (VL_PHONE.isOpen) VL_PHONE.render();
          return;
        }
        const candidate = variants[attempt++];
        this.audioEl.onerror = () => tryNextUrl();
        this.audioEl.src = candidate;
        this.audioEl.play().then(() => {
          this.audioEl.onerror = null;
          tr.url = candidate;
          this.isPlaying = true;
          VL_STATE.phone.currentTrack = tr.title + (check.hasSub ? ' [BASS]' : '');
          if (VL_PHONE.isOpen) VL_PHONE.render();
        }).catch(() => tryNextUrl());
      };

      tryNextUrl();
    };

    const origPlayerApp = VL_MP3.renderPlayerApp.bind(VL_MP3);
    VL_MP3.renderPlayerApp = function() {
      const html = origPlayerApp();
      const curT = this.audioEl ? this.formatSec(this.audioEl.currentTime) : '0:00';
      const durT = this.audioEl && isFinite(this.audioEl.duration) ? this.formatSec(this.audioEl.duration) : '0:00';
      const pct = (this.audioEl && isFinite(this.audioEl.duration) && this.audioEl.duration > 0)
        ? Math.round((this.audioEl.currentTime / this.audioEl.duration) * 100)
        : 0;

      const seekBarHtml = `
        <div style="margin-top:8px">
          <input id="mp3-seek-slider" type="range" min="0" max="100" value="${pct}" oninput="VL_MP3.seekTo(this.value)" style="width:100%;accent-color:#F472B6;cursor:pointer">
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#FBCFE8">
            <span id="mp3-cur-time">${curT}</span>
            <span id="mp3-dur-time">${durT}</span>
          </div>
        </div>`;
      return html.replace('</div>\n        <label', seekBarHtml + '</div>\n        <label');
    };

    setInterval(function() {
      if (!VL_MP3.isPlaying || !VL_MP3.audioEl) return;
      const sl = document.getElementById('mp3-seek-slider');
      const cEl = document.getElementById('mp3-cur-time');
      const dEl = document.getElementById('mp3-dur-time');
      if (sl && isFinite(VL_MP3.audioEl.duration) && VL_MP3.audioEl.duration > 0) {
        sl.value = Math.round((VL_MP3.audioEl.currentTime / VL_MP3.audioEl.duration) * 100);
      }
      if (cEl) cEl.textContent = VL_MP3.formatSec(VL_MP3.audioEl.currentTime);
      if (dEl && isFinite(VL_MP3.audioEl.duration)) dEl.textContent = VL_MP3.formatSec(VL_MP3.audioEl.duration);
    }, 400);
  }
})();
