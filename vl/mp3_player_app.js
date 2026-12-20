window.VL_MP3 = {
  tracks: [],
  currentIdx: 0,
  isPlaying: false,
  audioEl: null,
  audioCtx: null,
  bassFilter: null,
  sourceNode: null,
  scanned: false,

  initAudio: function() {
    if (this.audioEl) return;
    this.audioEl = new Audio();
    this.audioEl.crossOrigin = 'anonymous';
    this.audioEl.addEventListener('ended', () => this.nextTrack());
    this.audioEl.addEventListener('error', () => {
      this.isPlaying = false;
      VL_UI.showToast('Файл трека не найден в папке vl/mp3/. Загрузите .mp3 в папку или выберите с устройства.');
      if (VL_PHONE.isOpen) VL_PHONE.render();
    });

    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AC();
      this.sourceNode = this.audioCtx.createMediaElementSource(this.audioEl);
      this.bassFilter = this.audioCtx.createBiquadFilter();
      this.bassFilter.type = 'lowshelf';
      this.bassFilter.frequency.value = 115;
      this.bassFilter.gain.value = 0;
      this.sourceNode.connect(this.bassFilter);
      this.bassFilter.connect(this.audioCtx.destination);
    } catch (e) {}
  },

  scanFolderTracks: function() {
    if (this.scanned) return;
    this.scanned = true;
    // 1. Попытка прочитать vl/mp3/tracks.json (если пользователь добавил манифест)
    fetch('mp3/tracks.json').then(r => r.ok ? r.json() : null).then(data => {
      if (Array.isArray(data)) {
        data.forEach(item => {
          const file = typeof item === 'string' ? item : item.file;
          const title = typeof item === 'string' ? item.replace(/\.mp3$/i, '') : (item.title || file);
          if (file && !this.tracks.some(t => t.url === 'mp3/' + file)) {
            this.tracks.push({ title: title, url: 'mp3/' + file });
          }
        });
        if (VL_PHONE.isOpen && VL_PHONE.activeApp === 'player') VL_PHONE.render();
      }
    }).catch(() => {});

    // 2. Автопоиск стандартных файлов track1.mp3 ... track15.mp3 в папке vl/mp3/
    for (let i = 1; i <= 15; i++) {
      const url = `mp3/track${i}.mp3`;
      fetch(url, { method: 'HEAD' }).then(res => {
        if (res.ok && !this.tracks.some(t => t.url === url)) {
          this.tracks.push({ title: `Трек #${i} (mp3/track${i}.mp3)`, url: url });
          if (VL_PHONE.isOpen && VL_PHONE.activeApp === 'player') VL_PHONE.render();
        }
      }).catch(() => {});
    }
  },
  loadLocalMp3Files: function(fileList) {
    if (!fileList || !fileList.length) return;
    Array.from(fileList).forEach(f => {
      const blobUrl = URL.createObjectURL(f);
      this.tracks.push({ title: f.name.replace(/\.mp3$/i, ''), url: blobUrl });
    });
    VL_UI.showToast(`Добавлено треков в Плеер: ${fileList.length}`);
    if (VL_PHONE.isOpen) VL_PHONE.render();
  },

  canListenNow: function() {
    // Слушать музыку можно только в машине с установленной аудиосистемой (или в наушниках в будущем)
    if (window.VL_LTS_FX && VL_LTS_FX.isDrivingStreet) {
      const car = VL_STATE.cars.find(c => c.uid === VL_LTS_FX.activeCarUid);
      if (car && car.hasAudio) {
        return { allowed: true, hasSub: !!car.hasSubwoofer };
      }
      return { allowed: false, reason: 'В этом автомобиле не установлена аудиосистема! Установите её в СТО.' };
    }
    return { allowed: false, reason: 'Музыку можно слушать только в машине с аудиосистемой (или в наушниках).' };
  },

  applySubwooferBass: function(hasSub) {
    if (!this.bassFilter) return;
    // Усиление низких частот (+16 дБ на 115 Гц) при установленном сабвуфере
    this.bassFilter.gain.value = hasSub ? 16 : 0;
  },

  playTrack: function(idx) {
    this.initAudio();
    const check = this.canListenNow();
    if (!check.allowed) {
      VL_UI.showToast(check.reason);
      return;
    }
    if (!this.tracks.length) {
      VL_UI.showToast('Список треков пуст! Добавьте файлы в папку vl/mp3/ или выберите с устройства.');
      return;
    }
    this.currentIdx = ((idx % this.tracks.length) + this.tracks.length) % this.tracks.length;
    const tr = this.tracks[this.currentIdx];
    this.applySubwooferBass(check.hasSub);
    if (this.audioCtx && this.audioCtx.state === 'suspended') this.audioCtx.resume();
    this.audioEl.src = tr.url;
    this.audioEl.play().then(() => {
      this.isPlaying = true;
      VL_STATE.phone.currentTrack = tr.title + (check.hasSub ? ' [BASS]' : '');
      if (VL_PHONE.isOpen) VL_PHONE.render();
    }).catch(() => {
      this.isPlaying = false;
    });
  },
  togglePlay: function() {
    this.initAudio();
    if (this.isPlaying) {
      this.audioEl.pause();
      this.isPlaying = false;
      VL_STATE.phone.currentTrack = 'Пауза';
      if (VL_PHONE.isOpen) VL_PHONE.render();
    } else {
      this.playTrack(this.currentIdx);
    }
  },

  nextTrack: function() {
    if (!this.tracks.length) return;
    this.playTrack(this.currentIdx + 1);
  },

  prevTrack: function() {
    if (!this.tracks.length) return;
    this.playTrack(this.currentIdx - 1);
  },

  renderPlayerApp: function() {
    this.scanFolderTracks();
    const check = this.canListenNow();
    const cur = this.tracks[this.currentIdx];

    return `
      <div style="display:flex;flex-direction:column;height:100%;background:linear-gradient(180deg,#831843,#1E1B4B);border-radius:14px;padding:10px">
        <div class="ph-app-head" style="color:#F472B6"><span>Аудиоплеер MP3</span><small>${check.allowed ? (check.hasSub ? 'САБВУФЕР ВКЛ' : 'АУДИО АВТО') : 'НЕТ УСТРОЙСТВА'}</small></div>
        <div style="background:rgba(15,23,42,0.72);border:1px solid #EC4899;border-radius:12px;padding:10px;text-align:center;margin-bottom:8px">
          <div style="font-size:12px;font-weight:800;color:#FFF">${cur ? cur.title : 'Нет загруженных треков'}</div>
          <div style="font-size:10px;color:#F9A8D4;margin-top:3px">${check.allowed ? (check.hasSub ? 'Активен сабвуфер (усиленные басы + волны)' : 'Штатная аудиосистема автомобиля') : check.reason}</div>
          <div style="display:flex;justify-content:center;gap:10px;margin-top:9px">
            <button class="ph-sm-gray" onclick="VL_MP3.prevTrack()">Пред.</button>
            <button class="ph-sm-green" style="padding:5px 14px;font-weight:800" onclick="VL_MP3.togglePlay()">${this.isPlaying ? 'Пауза' : 'Играть'}</button>
            <button class="ph-sm-gray" onclick="VL_MP3.nextTrack()">След.</button>
          </div>
        </div>
        <label style="background:#DB2777;color:#FFF;padding:6px;border-radius:8px;text-align:center;font-size:11px;font-weight:700;cursor:pointer;margin-bottom:6px">
          + Загрузить .mp3 с устройства (или из vl/mp3/)
          <input type="file" accept=".mp3,audio/mpeg" multiple style="display:none" onchange="VL_MP3.loadLocalMp3Files(this.files)">
        </label>
        <div class="ph-list" style="flex:1">
          ${this.tracks.length === 0 ? '<div class="ph-empty">Поместите файлы track1.mp3 ... track15.mp3 в папку vl/mp3/ или выберите их кнопкой выше.</div>' : this.tracks.map((t, i) => `
            <div class="ph-card" style="background:${i === this.currentIdx && this.isPlaying ? 'rgba(219,39,119,0.55)' : 'rgba(15,23,42,0.55)'};cursor:pointer" onclick="VL_MP3.playTrack(${i})">
              <span style="font-size:11px;font-weight:700">${i + 1}. ${t.title}</span>
              <small style="color:#4ADE80">${i === this.currentIdx && this.isPlaying ? 'ИГРАЕТ' : 'Пуск'}</small>
            </div>
          `).join('')}
        </div>
      </div>`;
  }
};

(function() {
  if (window.VL_PHONE) {
    const origRender = VL_PHONE.render.bind(VL_PHONE);
    VL_PHONE.render = function() {
      if (this.isOpen && this.activeApp === 'player') {
        const scr = document.getElementById('vl-phone-screen');
        if (scr) { scr.innerHTML = VL_MP3.renderPlayerApp(); return; }
      }
      origRender();
    };
  }
  // Авто-пауза при выходе из автомобиля
  setInterval(function() {
    if (VL_MP3.isPlaying && !VL_MP3.canListenNow().allowed) {
      VL_MP3.audioEl.pause();
      VL_MP3.isPlaying = false;
      VL_STATE.phone.currentTrack = 'Остановлено (вышли из авто)';
    }
  }, 400);
})();
