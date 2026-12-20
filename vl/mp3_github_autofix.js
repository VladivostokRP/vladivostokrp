(function() {
  if (!window.VL_MP3) return;

  // 1. Автоматическое сканирование реальных .mp3 файлов из папки vl/mp3 (и корня vl/) через GitHub API репозитория
  VL_MP3.scanFolderTracks = function() {
    if (this.scanned) return;
    this.scanned = true;

    const addUniqueTrack = (title, url) => {
      if (!this.tracks.some(t => t.url === url)) {
        this.tracks.push({ title: title, url: url });
      }
    };

    // Читаем реальный список файлов из GitHub API для папки vl/mp3
    fetch('https://github.com')
      .then(r => (r.ok ? r.json() : []))
      .then(files => {
        if (Array.isArray(files)) {
          files.slice(0, 150).forEach(f => {
            if (f && f.name && /\.mp3$/i.test(f.name)) {
              const cleanName = f.name.replace(/\.mp3$/i, '').replace(/_/g, ' ');
              // Используем относительный путь mp3/ИмяФайла (работает мгновенно на GitHub Pages)
              addUniqueTrack(cleanName, 'mp3/' + encodeURIComponent(f.name));
            }
          });
          if (VL_PHONE.isOpen && VL_PHONE.activeApp === 'player') VL_PHONE.render();
        }
      })
      .catch(() => {});

    // Резервное чтение vl/mp3/tracks.json (если API временно недоступен)
    fetch('mp3/tracks.json')
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (Array.isArray(data)) {
          data.slice(0, 150).forEach(item => {
            const file = typeof item === 'string' ? item : item.file;
            const title = typeof item === 'string' ? item.replace(/\.mp3$/i, '') : (item.title || file);
            if (file) addUniqueTrack(title, 'mp3/' + encodeURIComponent(file));
          });
          if (VL_PHONE.isOpen && VL_PHONE.activeApp === 'player') VL_PHONE.render();
        }
      })
      .catch(() => {});
  };
  // 2. Безопасная инициализация и воспроизведение без зависания Web Audio API на нестандартных MP3
  VL_MP3.playTrack = function(idx) {
    const check = this.canListenNow();
    if (!check.allowed) {
      VL_UI.showToast(check.reason);
      return;
    }
    if (!this.tracks.length) {
      VL_UI.showToast('В папке vl/mp3/ пока нет треков (или GitHub Pages ещё обновляется).');
      return;
    }

    if (this.audioEl) {
      this.audioEl.pause();
    } else {
      this.audioEl = new Audio();
      this.audioEl.addEventListener('ended', () => this.nextTrack());
    }

    this.currentIdx = ((idx % this.tracks.length) + this.tracks.length) % this.tracks.length;
    const tr = this.tracks[this.currentIdx];

    // Подключаем сабвуферный фильтр только если браузер разрешает Web Audio для этого файла
    try {
      if (!this.audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AC();
        this.sourceNode = this.audioCtx.createMediaElementSource(this.audioEl);
        this.bassFilter = this.audioCtx.createBiquadFilter();
        this.bassFilter.type = 'lowshelf';
        this.bassFilter.frequency.value = 115;
        this.sourceNode.connect(this.bassFilter);
        this.bassFilter.connect(this.audioCtx.destination);
      }
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      this.applySubwooferBass(check.hasSub);
    } catch (e) {}

    this.audioEl.src = tr.url;
    this.audioEl.load();
    this.audioEl.play()
      .then(() => {
        this.isPlaying = true;
        VL_STATE.phone.currentTrack = tr.title + (check.hasSub ? ' [BASS]' : '');
        if (VL_PHONE.isOpen) VL_PHONE.render();
      })
      .catch(err => {
        this.isPlaying = false;
        VL_UI.showToast('Ошибка формата аудиофайла: ' + tr.title + ' (' + (err.name || 'NotSupported') + ')');
        if (VL_PHONE.isOpen) VL_PHONE.render();
      });
  };
})();
