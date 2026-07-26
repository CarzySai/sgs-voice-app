// app.js - 主逻辑
const App = {
  fingerprintDb: [],
  state: {
    currentGeneralId: null,
    playbackCounter: {},
  },

  async init() {
    UI.init();
    UI.showLoading();

    // 加载指纹库（仅用于显示状态，不实际使用）
    try {
      const resp = await fetch('fingerprints.json');
      if (resp.ok) {
        this.fingerprintDb = await resp.json();
      }
    } catch (err) {
      console.warn('指纹库加载失败:', err);
    }

    // 不阻塞预加载
    AudioPlayer.preload('cardread.mp3').catch(() => {});

    UI.hideLoading();
    UI.updateGeneral(null);

    // 绑定按钮事件
    document.querySelectorAll('.btn[data-key]').forEach(btn => {
      btn.addEventListener('click', () => this.onButtonClick(btn.dataset.key));
    });
  },

  onScanClick() {
    UI.showNotice('功能开发中');
  },

  selectGeneral(id) {
    this.state.currentGeneralId = id;
    this.state.playbackCounter = {};
    const g = generals.find(g => g.id === id);
    UI.updateGeneral(g);
  },

  reselect() {
    this.state.currentGeneralId = null;
    this.state.playbackCounter = {};
    UI.updateGeneral(null);
  },

  onButtonClick(key) {
    if (this.state.currentGeneralId == null) return;
    const g = generals.find(g => g.id === this.state.currentGeneralId);
    if (!g) return;

    let trackNum = 0;
    switch (key) {
      case 'skill1': trackNum = g.mp3_skill1; break;
      case 'skill2': trackNum = g.mp3_skill2; break;
      case 'skill3': trackNum = g.mp3_skill3; break;
      case 'die':    trackNum = g.mp3_die;    break;
    }
    if (trackNum === 0) {
      console.log(`${g.name} 无 ${key} 语音，静默`);
      return;
    }

    // 计算轮播序号（1 → 2 → 1 → 2 ...）
    const counterKey = `${this.state.currentGeneralId}_${key}`;
    let idx = this.state.playbackCounter[counterKey];
    if (!idx) idx = 1;
    this.state.playbackCounter[counterKey] = idx === 1 ? 2 : 1;

    // 探测文件是否存在（HEAD 请求），不存在则 fallback 到 -1
    this._playExisting(g.slug, key, trackNum, idx);
  },

  async _playExisting(slug, key, trackNum, idx) {
    // 尝试 idx（首选）
    let fileName = this._buildMp3Name(slug, key, trackNum, idx);
    let exists = await this._fileExists(`audio/${fileName}`);
    if (exists) {
      AudioPlayer.play(`audio/${fileName}`);
      return;
    }
    // fallback：尝试另一个 idx
    const fallbackIdx = idx === 1 ? 2 : 1;
    fileName = this._buildMp3Name(slug, key, trackNum, fallbackIdx);
    exists = await this._fileExists(`audio/${fileName}`);
    if (exists) {
      AudioPlayer.play(`audio/${fileName}`);
      return;
    }
    console.log(`音频不存在: ${fileName}`);
  },

  _buildMp3Name(slug, key, trackNum, idx) {
    const typeMap = { skill1: 'skill1', skill2: 'skill2', skill3: 'skill3', die: 'die' };
    const type = typeMap[key];
    const prefix = `${String(trackNum).padStart(4, '0')}${type}_${slug}`;
    return `${prefix}-${idx}.mp3`;
  },

  async _fileExists(url) {
    try {
      const resp = await fetch(url, { method: 'HEAD' });
      return resp.ok;
    } catch (e) {
      return false;
    }
  },
};

window.App = App;
document.addEventListener('DOMContentLoaded', () => App.init());

// 注册 Service Worker（暂时禁用，避免缓存问题）
if (false && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    if (location.search.includes('reset')) {
      navigator.serviceWorker.getRegistrations().then(regs => {
        regs.forEach(reg => reg.unregister());
      });
      caches.keys().then(keys => keys.forEach(k => caches.delete(k)));
      setTimeout(() => location.replace(location.pathname), 3000);
      return;
    }
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('✓ SW 注册:', reg.scope))
      .catch(err => console.warn('✗ SW 失败:', err));
  });
}
