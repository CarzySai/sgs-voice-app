// audio.js - 简化版：每个 MP3 一个 Audio 对象
const AudioPlayer = {
  cache: new Map(),

  async play(filePath) {
    this.stopAll();
    let audio = this.cache.get(filePath);
    if (!audio) {
      audio = new Audio(filePath);
      audio.preload = 'auto';
      audio.addEventListener('ended', () => { this.cache.delete(filePath); });
      audio.addEventListener('error', () => { this.cache.delete(filePath); });
      this.cache.set(filePath, audio);
    }
    audio.currentTime = 0;
    try {
      await audio.play();
      return true;
    } catch (err) {
      console.error('播放失败:', err);
      return false;
    }
  },

  stopAll() {
    for (const audio of this.cache.values()) {
      try { audio.pause(); audio.currentTime = 0; } catch (e) {}
    }
    this.cache.clear();
  },

  async preload(filePath) {
    return new Promise((resolve) => {
      const audio = new Audio();
      audio.preload = 'auto';
      let resolved = false;
      const done = (ok) => {
        if (resolved) return;
        resolved = true;
        resolve(ok);
      };
      audio.addEventListener('canplaythrough', () => done(true));
      audio.addEventListener('loadeddata', () => done(true));
      audio.addEventListener('error', () => done(false));
      // 5 秒超时（iOS 不播放可能永远不触发 canplaythrough）
      setTimeout(() => done(false), 5000);
      try {
        audio.src = filePath;
      } catch (e) {
        done(false);
      }
    });
  },
};

window.AudioPlayer = AudioPlayer;
