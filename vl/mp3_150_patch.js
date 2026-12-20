(function() {
  if (!window.VL_MP3) return;

  VL_MP3.maxFolderTracks = 150;

  VL_MP3.scanFolderTracks = function() {
    if (this.scanned) return;
    this.scanned = true;

    // 1. Чтение манифеста vl/mp3/tracks.json (до 150+ треков с любыми названиями)
    fetch('mp3/tracks.json')
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (Array.isArray(data)) {
          data.slice(0, this.maxFolderTracks).forEach(item => {
            const file = typeof item === 'string' ? item : item.file;
            const title = typeof item === 'string' ? item.replace(/\.mp3$/i, '') : (item.title || file);
            if (file && !this.tracks.some(t => t.url === 'mp3/' + file)) {
              this.tracks.push({ title: title, url: 'mp3/' + file });
            }
          });
          if (VL_PHONE.isOpen && VL_PHONE.activeApp === 'player') VL_PHONE.render();
        }
      })
      .catch(() => {});

    // 2. Пакетный автопоиск файлов track1.mp3 ... track150.mp3 в папке vl/mp3/
    const scanBatch = (startIdx) => {
      if (startIdx > this.maxFolderTracks) return;
      const endIdx = Math.min(this.maxFolderTracks, startIdx + 14);
      const checks = [];

      for (let i = startIdx; i <= endIdx; i++) {
        const idx = i;
        const url = `mp3/track${idx}.mp3`;
        checks.push(
          fetch(url, { method: 'HEAD' })
            .then(res => {
              if (res.ok && !this.tracks.some(t => t.url === url)) {
                this.tracks.push({ idx: idx, title: `Трек #${idx} (track${idx}.mp3)`, url: url });
                this.tracks.sort((a, b) => (a.idx || 9999) - (b.idx || 9999));
                return true;
              }
              return false;
            })
            .catch(() => false)
        );
      }

      Promise.all(checks).then(results => {
        if (VL_PHONE.isOpen && VL_PHONE.activeApp === 'player') VL_PHONE.render();
        if (results.some(Boolean) && endIdx < this.maxFolderTracks) {
          scanBatch(endIdx + 1);
        }
      });
    };

    scanBatch(1);
  };
})();
