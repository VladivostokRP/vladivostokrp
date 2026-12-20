(function() {
  if (!window.VL_MP3) return;

  VL_MP3.playToken = 0;

  VL_MP3.playTrack = function(idx) {
    const check = this.canListenNow();
    if (!check.allowed) {
      VL_UI.showToast(check.reason);
      return;
    }
    if (!this.tracks.length) {
      VL_UI.showToast('В папке vl/mp3/ пока нет треков.');
      return;
    }

    const token = ++this.playToken;
    this.currentIdx = ((idx % this.tracks.length) + this.tracks.length) % this.tracks.length;
    const tr = this.tracks[this.currentIdx];

    if (this.audioEl) {
      try { this.audioEl.pause(); } catch (e) {}
    }

    // Создаём чистый аудиоплеер под трек, чтобы старый буфер не вызывал AbortError
    const audio = new Audio();
    audio.preload = 'auto';
    audio.addEventListener('ended', () => {
      if (this.playToken === token) this.nextTrack();
    });
    this.audioEl = audio;

    // Подключаем сабвуферный бас-фильтр (только если трек не blob)
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!this.audioCtx) this.audioCtx = new AC();
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      const srcNode = this.audioCtx.createMediaElementSource(audio);
      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'lowshelf';
      filter.frequency.value = 115;
      filter.gain.value = check.hasSub ? 16 : 0;
      srcNode.connect(filter);
      filter.connect(this.audioCtx.destination);
      this.bassFilter = filter;
    } catch (e) {}
    const fileName = decodeURIComponent(tr.url.replace(/^mp3\//, ''));
    const urls = tr.url.startsWith('blob:')
      ? [tr.url]
      : [
          'mp3/' + encodeURIComponent(fileName),
          'https://githubusercontent.com' + encodeURIComponent(fileName)
        ];

    let urlStep = 0;
    const startFromUrl = () => {
      if (this.playToken !== token) return;
      if (urlStep >= urls.length) {
        this.isPlaying = false;
        VL_UI.showToast('Не удалось запустить трек: ' + tr.title + ' (проверьте кодек MP3)');
        if (VL_PHONE.isOpen) VL_PHONE.render();
        return;
      }

      const currentUrl = urls[urlStep++];
      audio.onerror = () => {
        if (this.playToken === token) startFromUrl();
      };

      audio.src = currentUrl;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (this.playToken !== token) { audio.pause(); return; }
            audio.onerror = null;
            tr.url = currentUrl;
            this.isPlaying = true;
            VL_STATE.phone.currentTrack = tr.title + (check.hasSub ? ' [BASS]' : '');
            if (VL_PHONE.isOpen) VL_PHONE.render();
          })
          .catch(err => {
            if (this.playToken !== token) return;
            if (err && err.name === 'AbortError') {
              // Повторный запуск после полной буферизации без сброса src
              setTimeout(() => {
                if (this.playToken === token) audio.play().catch(() => startFromUrl());
              }, 180);
            } else {
              startFromUrl();
            }
          });
      }
    };

    startFromUrl();
  };
})();
