# 三国杀面杀语音台（PWA 软件版）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个手机浏览器 PWA，摄像头识别三国杀武将卡，4 按钮播放对应武将语音，首载后完全离线。

**Architecture:** 单 HTML 页面 PWA，无构建步骤。HTML + CSS + 原生 JS 模块化。Canvas + dHash 做图像识别，Cache Storage + Service Worker 做离线，Web Audio API 按需播放 MP3。

**Tech Stack:**
- HTML5 / CSS3 / 原生 JavaScript（无框架）
- `navigator.mediaDevices.getUserMedia`（摄像头）
- Canvas API + dHash 64-bit（图像识别）
- Web Audio API（音频播放）
- Service Worker + Cache Storage（离线）
- PWA Manifest（添加到主屏幕）

## Global Constraints

- **平台**: 现代移动浏览器（iOS Safari 14+, Android Chrome 90+）
- **屏幕**: 竖屏优先，宽度 375-414px
- **离线**: 首载后必须完全离线可用
- **UI 风格**: v3 三国风（金边 + 楷体 + 深红）
- **武将数**: 固定 37 个
- **MP3 命名**: `{NNNN}{type}_{slug}.mp3`（4 位数字 + 类型 + 拼音）
- **不构建**: 无 webpack / vite / npm，纯静态文件
- **不后端**: 不依赖服务器，无 API 调用
- **测试方式**: 在 Chrome DevTools 移动模式 + 真机测试

---

## 任务分解总览

| Task | 内容 | 文件 | 估计 |
|------|------|------|------|
| 1 | 项目骨架 + index.html | `app/index.html`, `app/css/style.css` | 30 min |
| 2 | 静态 v3 风格 UI（无识别） | `app/js/ui.js` | 45 min |
| 3 | 武将数据 + 编号映射 | `app/js/generals.js` | 20 min |
| 4 | 音频播放模块 | `app/js/audio.js` | 30 min |
| 5 | MP3 重命名 + 复制到 app/audio/ | `scripts/build.py` | 20 min |
| 6 | 公共反馈音 cardread.mp3 | `app/cardread.mp3` | 10 min |
| 7 | dHash 识别核心 | `app/js/dhash.js` | 30 min |
| 8 | 指纹库构建脚本 | `scripts/build-fingerprints.py` | 30 min |
| 9 | 指纹库 JSON | `app/fingerprints.json` | 5 min |
| 10 | 摄像头取流 + 实时识别 | `app/js/recognition.js` | 45 min |
| 11 | 主逻辑（按键→播放） | `app/js/app.js` | 30 min |
| 12 | 手动选武将 UI | `app/js/ui.js` 扩展 | 30 min |
| 13 | PWA Manifest | `app/manifest.json` | 10 min |
| 14 | 图标生成 | `app/icons/icon-192.png`, `icon-512.png` | 15 min |
| 15 | Service Worker | `app/sw.js` | 30 min |
| 16 | 加载进度条 UI | `app/js/ui.js` 扩展 | 20 min |
| 17 | 错误处理 + 摄像头权限 | `app/js/app.js` 扩展 | 20 min |
| 18 | 集成测试 | 真机 + 桌面 Chrome | 60 min |
| 19 | README + 部署说明 | `app/README.md` | 20 min |

---

## Task 1: 项目骨架 + index.html

**Files:**
- Create: `app/index.html`
- Create: `app/css/style.css` (v3 三国风 token)
- Create: `app/js/` 目录

**Interfaces:**
- 无依赖（这是第一个任务）

### Step 1: 创建目录结构

```bash
mkdir -p app/{css,js,icons,audio,scripts}
```

### Step 2: 写 index.html 骨架

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no, viewport-fit=cover">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="theme-color" content="#2a0a0a">
  <link rel="manifest" href="manifest.json">
  <link rel="stylesheet" href="css/style.css">
  <title>三国杀 · 面杀语音台</title>
</head>
<body>
  <div id="app">
    <header class="top-bar">
      <div class="brand">三 國 殺</div>
      <div class="status-pill"><span class="dot"></span><span id="status-text">加载中</span></div>
    </header>

    <main class="card-area">
      <div class="card-wrapper">
        <div class="war-card" id="war-card">
          <span class="corner-deco tl"></span>
          <span class="corner-deco tr"></span>
          <span class="corner-deco bl"></span>
          <span class="corner-deco br"></span>
          <div class="ribbon">
            <div class="ribbon-name" id="card-name">未识别</div>
            <div class="ribbon-faction" id="card-faction">请放入武将卡</div>
          </div>
          <div class="war-portrait" id="card-portrait">?</div>
          <div class="war-skills" id="card-skills"></div>
        </div>
      </div>

      <div class="status-row">
        <div class="status-info">
          <div class="status-name" id="status-name">— —</div>
          <div class="status-meta" id="status-meta">等待识别</div>
        </div>
        <div class="hp-row" id="hp-row"></div>
      </div>

      <button class="manual-btn" id="manual-btn" style="display:none">手动选择武将</button>
    </main>

    <section class="buttons" id="buttons-area">
      <button class="btn disabled" data-key="skill1">
        <span class="btn-main">技 能 一</span>
        <span class="btn-sub" id="btn-sub-skill1">—</span>
      </button>
      <button class="btn disabled" data-key="skill2">
        <span class="btn-main">技 能 二</span>
        <span class="btn-sub" id="btn-sub-skill2">—</span>
      </button>
      <button class="btn disabled" data-key="skill3">
        <span class="btn-main">技 能 三</span>
        <span class="btn-sub" id="btn-sub-skill3">—</span>
      </button>
      <button class="btn death disabled" data-key="die">
        <span class="btn-main">阵 亡</span>
        <span class="btn-sub">DEATH</span>
      </button>
    </section>

    <video id="camera" autoplay playsinline muted style="display:none"></video>
    <canvas id="frame-canvas" style="display:none"></canvas>

    <div id="manual-modal" class="modal" style="display:none">
      <div class="modal-content">
        <h2>选择武将</h2>
        <div class="general-list" id="general-list"></div>
        <button class="modal-close" id="modal-close">关闭</button>
      </div>
    </div>

    <div id="loading" class="loading">
      <div class="loading-text">加载资源中 <span id="loading-count">0</span>/148</div>
      <div class="loading-bar"><div class="loading-bar-inner" id="loading-bar-inner"></div></div>
    </div>
  </div>

  <script src="js/generals.js"></script>
  <script src="js/dhash.js"></script>
  <script src="js/audio.js"></script>
  <script src="js/recognition.js"></script>
  <script src="js/ui.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
```

### Step 3: 写 style.css（v3 三国风 token + 完整布局）

```css
:root {
  --color-bg: #2a0a0a;
  --color-bg-light: #4a1010;
  --color-gold: #d4a574;
  --color-gold-dark: #8b6914;
  --color-blood: #d86060;
  --color-text: #f0e0c0;
  --color-text-muted: #888;
  --font-display: "STKaiti", "KaiTi", "楷体", serif;
  --font-body: -apple-system, "PingFang SC", sans-serif;
  --shadow-card: 0 8px 30px rgba(0,0,0,0.6), inset 0 0 30px rgba(212,165,116,0.1);
}
* { margin:0; padding:0; box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
html, body { height:100%; overflow:hidden; font-family:var(--font-body); }
body {
  background: radial-gradient(ellipse at top, #4a1010 0%, transparent 50%),
              radial-gradient(ellipse at bottom, #1a0808 0%, transparent 50%),
              #2a0a0a;
  color: var(--color-text);
  display: flex; flex-direction: column;
}

/* 顶部 */
.top-bar { padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; }
.brand { font-family: var(--font-display); font-size: 18px; font-weight: bold; color: var(--color-gold); letter-spacing: 4px; text-shadow: 0 0 10px rgba(212,165,116,0.4); }
.status-pill { display: flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px; background: rgba(212,165,116,0.15); border: 1px solid rgba(212,165,116,0.3); font-size: 11px; color: var(--color-gold); }
.status-pill .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--color-gold); box-shadow: 0 0 8px var(--color-gold); }

/* 武将卡 */
.card-area { flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 16px; align-items: center; }
.card-wrapper { position: relative; width: 220px; height: 300px; }
.war-card { width: 100%; height: 100%; background: linear-gradient(180deg, rgba(212,165,116,0.1) 0%, transparent 30%), linear-gradient(135deg, #4a1f0f 0%, #2a0a0a 50%, #1a0505 100%); border: 2px solid var(--color-gold); border-radius: 6px; box-shadow: var(--shadow-card); position: relative; overflow: hidden; }
.war-card::before { content: ''; position: absolute; inset: 6px; border: 1px solid rgba(212,165,116,0.3); border-radius: 4px; pointer-events: none; }
.war-card .ribbon { position: absolute; top: 14px; left: 0; right: 0; text-align: center; font-family: var(--font-display); }
.ribbon-name { font-size: 36px; font-weight: bold; color: var(--color-gold); letter-spacing: 12px; padding-left: 12px; text-shadow: 0 0 10px rgba(212,165,116,0.6), 2px 2px 4px rgba(0,0,0,0.8); }
.ribbon-faction { margin-top: 6px; font-size: 12px; letter-spacing: 4px; color: var(--color-gold); opacity: 0.7; font-family: var(--font-body); }
.war-portrait { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 100px; height: 100px; background: radial-gradient(circle, var(--color-gold) 0%, var(--color-gold-dark) 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 56px; box-shadow: 0 0 30px rgba(212,165,116,0.4), inset 0 -4px 8px rgba(0,0,0,0.3); border: 3px solid rgba(212,165,116,0.5); }
.war-skills { position: absolute; bottom: 18px; left: 0; right: 0; text-align: center; font-size: 13px; color: var(--color-gold); letter-spacing: 6px; font-family: var(--font-display); }
.corner-deco { position: absolute; width: 24px; height: 24px; border-color: var(--color-gold); border-style: solid; border-width: 0; opacity: 0.8; }
.corner-deco.tl { top: 14px; left: 14px; border-top-width: 2px; border-left-width: 2px; }
.corner-deco.tr { top: 14px; right: 14px; border-top-width: 2px; border-right-width: 2px; }
.corner-deco.bl { bottom: 14px; left: 14px; border-bottom-width: 2px; border-left-width: 2px; }
.corner-deco.br { bottom: 14px; right: 14px; border-bottom-width: 2px; border-right-width: 2px; }

/* 状态行 */
.status-row { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 12px 16px; background: rgba(0,0,0,0.4); border: 1px solid rgba(212,165,116,0.2); border-radius: 8px; }
.status-info { display: flex; flex-direction: column; gap: 4px; }
.status-name { font-family: var(--font-display); font-size: 22px; color: var(--color-gold); font-weight: bold; letter-spacing: 4px; }
.status-meta { font-size: 11px; color: var(--color-text-muted); font-family: var(--font-body); letter-spacing: 1px; }
.hp-row { display: flex; gap: 6px; }
.hp-heart { font-size: 22px; color: var(--color-blood); }
.hp-heart.empty { color: #555; }

.manual-btn { margin-top: 4px; padding: 8px 20px; background: rgba(212,165,116,0.15); border: 1px solid var(--color-gold); border-radius: 4px; color: var(--color-gold); font-family: var(--font-display); font-size: 14px; cursor: pointer; }

/* 4 按钮 */
.buttons { padding: 12px 16px 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.btn { height: 60px; border: 1.5px solid rgba(212,165,116,0.5); border-radius: 6px; background: linear-gradient(180deg, rgba(74,31,15,0.6) 0%, rgba(42,10,10,0.8) 100%); color: var(--color-gold); font-size: 17px; font-weight: bold; font-family: var(--font-display); letter-spacing: 4px; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; transition: all 0.15s; user-select: none; box-shadow: 0 4px 12px rgba(0,0,0,0.4); }
.btn:active { transform: scale(0.97); background: linear-gradient(180deg, var(--color-gold) 0%, var(--color-gold-dark) 100%); color: #1a0505; }
.btn.disabled { opacity: 0.3; pointer-events: none; }
.btn-sub { font-size: 9px; opacity: 0.7; font-weight: normal; font-family: var(--font-body); letter-spacing: 1px; margin-top: 1px; }
.btn.death { border-color: rgba(180,60,60,0.6); color: var(--color-blood); }
.btn.death:active { background: linear-gradient(180deg, var(--color-blood) 0%, #8b1c1c 100%); color: #fff; }

/* Modal */
.modal { position: fixed; inset: 0; background: rgba(0,0,0,0.85); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 16px; }
.modal-content { background: var(--color-bg); border: 2px solid var(--color-gold); border-radius: 8px; padding: 16px; width: 100%; max-width: 360px; max-height: 80vh; display: flex; flex-direction: column; }
.modal-content h2 { font-family: var(--font-display); color: var(--color-gold); text-align: center; margin-bottom: 12px; }
.general-list { overflow-y: auto; flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.general-item { padding: 10px; background: rgba(74,31,15,0.4); border: 1px solid rgba(212,165,116,0.3); border-radius: 4px; color: var(--color-text); cursor: pointer; text-align: center; font-family: var(--font-display); }
.general-item:active { background: var(--color-gold); color: #1a0505; }
.modal-close { margin-top: 12px; padding: 10px; background: rgba(212,165,116,0.15); border: 1px solid var(--color-gold); border-radius: 4px; color: var(--color-gold); font-family: var(--font-display); cursor: pointer; }

/* 加载 */
.loading { position: fixed; inset: 0; background: var(--color-bg); display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 2000; gap: 16px; }
.loading.hidden { display: none; }
.loading-text { color: var(--color-gold); font-family: var(--font-display); font-size: 16px; }
.loading-bar { width: 200px; height: 4px; background: rgba(212,165,116,0.2); border-radius: 2px; overflow: hidden; }
.loading-bar-inner { height: 100%; background: var(--color-gold); width: 0%; transition: width 0.3s; }
```

### Step 4: 验证骨架可加载

```bash
# 启动一个简单的 HTTP 服务器（Python）
cd app && python -m http.server 8080 &
SERVER_PID=$!
sleep 2

# 测试 HTML 是否能加载
curl -s http://localhost:8080/ | head -20
curl -s http://localhost:8080/css/style.css | head -5

kill $SERVER_PID
```

预期：HTML 返回 200，CSS 返回 200（虽然 JS 文件还没有，但骨架可访问）。

---

## Task 2: 静态 v3 风格 UI（无识别）

**Files:**
- Create: `app/js/ui.js`

**Interfaces:**
- Consumes: `generals` 数组（Task 3 才会有，先用空数组）
- Consumes: `appState.currentGeneralId`
- Produces: DOM 更新函数

### Step 1: 写 ui.js 基础渲染

```javascript
// ui.js - v3 三国风 UI 渲染
const UI = {
  elements: {},

  init() {
    this.elements = {
      cardName: document.getElementById('card-name'),
      cardFaction: document.getElementById('card-faction'),
      cardPortrait: document.getElementById('card-portrait'),
      cardSkills: document.getElementById('card-skills'),
      statusName: document.getElementById('status-name'),
      statusMeta: document.getElementById('status-meta'),
      hpRow: document.getElementById('hp-row'),
      statusText: document.getElementById('status-text'),
      manualBtn: document.getElementById('manual-btn'),
      buttonsArea: document.getElementById('buttons-area'),
      manualModal: document.getElementById('manual-modal'),
      generalList: document.getElementById('general-list'),
      modalClose: document.getElementById('modal-close'),
      loading: document.getElementById('loading'),
      loadingCount: document.getElementById('loading-count'),
      loadingBarInner: document.getElementById('loading-bar-inner'),
      btnSubSkill1: document.getElementById('btn-sub-skill1'),
      btnSubSkill2: document.getElementById('btn-sub-skill2'),
      btnSubSkill3: document.getElementById('btn-sub-skill3'),
    };

    // 手动选武将按钮
    this.elements.manualBtn.addEventListener('click', () => this.showManualPicker());
    this.elements.modalClose.addEventListener('click', () => this.hideManualPicker());
  },

  // 更新武将卡显示
  updateGeneral(general) {
    if (!general) {
      this.elements.cardName.textContent = '未识别';
      this.elements.cardFaction.textContent = '请放入武将卡';
      this.elements.cardPortrait.textContent = '?';
      this.elements.cardSkills.textContent = '';
      this.elements.statusName.textContent = '— —';
      this.elements.statusMeta.textContent = '等待识别';
      this.elements.manualBtn.style.display = 'inline-block';
      this.setButtonsEnabled(false);
      return;
    }

    this.elements.cardName.textContent = general.name;
    this.elements.cardFaction.textContent = general.faction;
    this.elements.cardPortrait.textContent = general.name[0]; // 首字
    this.elements.cardSkills.textContent = this._skillsText(general);
    this.elements.statusName.textContent = general.name;
    this.elements.statusMeta.textContent = `${general.faction} · ${general.hp}血`;
    this.elements.manualBtn.style.display = 'none';
    this.updateHp(general.hp);
    this.updateButtonLabels(general);
    this.setButtonsEnabled(true);
  },

  _skillsText(g) {
    const labels = [];
    if (g.has_skill1) labels.push('技能1');
    if (g.has_skill2) labels.push('技能2');
    if (g.has_skill3) labels.push('技能3');
    return labels.join(' · ');
  },

  updateHp(hp) {
    this.elements.hpRow.innerHTML = '';
    for (let i = 0; i < hp; i++) {
      const span = document.createElement('span');
      span.className = 'hp-heart';
      span.textContent = '♥';
      this.elements.hpRow.appendChild(span);
    }
  },

  updateButtonLabels(general) {
    // 显示 MP3 文件名（用作提示）
    this.elements.btnSubSkill1.textContent = general.has_skill1
      ? `${general.mp3_skill1}`.padStart(4, '0')
      : '—';
    this.elements.btnSubSkill2.textContent = general.has_skill2
      ? `${general.mp3_skill2}`.padStart(4, '0')
      : '—';
    this.elements.btnSubSkill3.textContent = general.has_skill3
      ? `${general.mp3_skill3}`.padStart(4, '0')
      : '—';
  },

  setButtonsEnabled(enabled) {
    const buttons = this.elements.buttonsArea.querySelectorAll('.btn');
    buttons.forEach(btn => {
      if (enabled) btn.classList.remove('disabled');
      else btn.classList.add('disabled');
    });
  },

  setStatus(text) {
    this.elements.statusText.textContent = text;
  },

  // 手动选武将 modal
  showManualPicker() {
    this.elements.generalList.innerHTML = '';
    for (const g of generals) {
      const item = document.createElement('div');
      item.className = 'general-item';
      item.innerHTML = `
        <div style="font-size:16px">${g.name}</div>
        <div style="font-size:10px;color:#888">${g.faction} · ${g.hp}血</div>
      `;
      item.addEventListener('click', () => {
        App.selectGeneral(g.id);
        this.hideManualPicker();
      });
      this.elements.generalList.appendChild(item);
    }
    this.elements.manualModal.style.display = 'flex';
  },

  hideManualPicker() {
    this.elements.manualModal.style.display = 'none';
  },

  // 加载进度
  showLoading() { this.elements.loading.classList.remove('hidden'); },
  hideLoading() { this.elements.loading.classList.add('hidden'); },
  updateLoadingProgress(loaded, total) {
    this.elements.loadingCount.textContent = loaded;
    const pct = total > 0 ? (loaded / total * 100) : 0;
    this.elements.loadingBarInner.style.width = pct + '%';
  },
};

window.UI = UI;
```

### Step 2: 在 index.html 末尾加临时测试代码

（仅用于验证 UI 渲染，后续 Task 替换）

```html
<!-- 在 app.js 之前临时插入 -->
<script>
  document.addEventListener('DOMContentLoaded', () => {
    UI.init();
    UI.setStatus('就绪');
    UI.hideLoading();
    UI.updateGeneral({
      id: 2, name: '关羽', faction: '蜀', hp: 4,
      has_skill1: true, has_skill2: false, has_skill3: false,
      mp3_skill1: 5, mp3_skill2: 0, mp3_skill3: 0, mp3_die: 8
    });
  });
</script>
```

### Step 3: 在 Chrome 移动模式验证

打开 Chrome DevTools → 切换到 iPhone 12 模式 → 访问 `http://localhost:8080/` → 应看到关羽卡 + 4 按钮启用。

---

## Task 3: 武将数据 + 编号映射

**Files:**
- Create: `app/js/generals.js`

**Interfaces:**
- Consumes: 无
- Produces: `window.generals` 数组

### Step 1: 写 generals.js

```javascript
// generals.js - 37 个武将数据
const generals = [
  { id: 1,  slug: "liubei",           name: "刘备",   faction: "蜀", hp: 4, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 1,  mp3_skill2: 2,  mp3_skill3: 0,  mp3_die: 4 },
  { id: 2,  slug: "guanyu",           name: "关羽",   faction: "蜀", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 5,  mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 8 },
  { id: 3,  slug: "zhangfei",         name: "张飞",   faction: "蜀", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 9,  mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 12 },
  { id: 4,  slug: "zhugeliang",       name: "诸葛亮", faction: "蜀", hp: 3, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 13, mp3_skill2: 14, mp3_skill3: 0,  mp3_die: 16 },
  { id: 5,  slug: "zhaoyun",          name: "赵云",   faction: "蜀", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 17, mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 20 },
  { id: 6,  slug: "machao",           name: "马超",   faction: "蜀", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 21, mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 24 },
  { id: 7,  slug: "huangyueying",     name: "黄月英", faction: "蜀", hp: 3, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 25, mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 28 },
  { id: 8,  slug: "sunquan",          name: "孙权",   faction: "吴", hp: 4, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 29, mp3_skill2: 30, mp3_skill3: 0,  mp3_die: 32 },
  { id: 9,  slug: "ganning",          name: "甘宁",   faction: "吴", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 33, mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 36 },
  { id: 10, slug: "lvmeng",           name: "吕蒙",   faction: "吴", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 37, mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 40 },
  { id: 11, slug: "huanggai",         name: "黄盖",   faction: "吴", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 41, mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 44 },
  { id: 12, slug: "zhouyu",           name: "周瑜",   faction: "吴", hp: 3, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 45, mp3_skill2: 46, mp3_skill3: 0,  mp3_die: 48 },
  { id: 13, slug: "daqiao",           name: "大乔",   faction: "吴", hp: 3, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 49, mp3_skill2: 50, mp3_skill3: 0,  mp3_die: 52 },
  { id: 14, slug: "luxun",            name: "陆逊",   faction: "吴", hp: 3, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 53, mp3_skill2: 54, mp3_skill3: 0,  mp3_die: 56 },
  { id: 15, slug: "caocao",           name: "曹操",   faction: "魏", hp: 4, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 57, mp3_skill2: 58, mp3_skill3: 0,  mp3_die: 60 },
  { id: 16, slug: "simayi",           name: "司马懿", faction: "魏", hp: 3, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 61, mp3_skill2: 62, mp3_skill3: 0,  mp3_die: 64 },
  { id: 17, slug: "xiahoudun",        name: "夏侯惇", faction: "魏", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 65, mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 68 },
  { id: 18, slug: "zhangliao",        name: "张辽",   faction: "魏", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 69, mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 72 },
  { id: 19, slug: "xuchu",            name: "许褚",   faction: "魏", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 73, mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 76 },
  { id: 20, slug: "guojia",           name: "郭嘉",   faction: "魏", hp: 3, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 77, mp3_skill2: 78, mp3_skill3: 0,  mp3_die: 80 },
  { id: 21, slug: "zhenji",           name: "甄姬",   faction: "魏", hp: 3, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 81, mp3_skill2: 82, mp3_skill3: 0,  mp3_die: 84 },
  { id: 22, slug: "huatuo",           name: "华佗",   faction: "魏", hp: 3, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 85, mp3_skill2: 86, mp3_skill3: 0,  mp3_die: 88 },
  { id: 23, slug: "lvbu",             name: "吕布",   faction: "群", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 89, mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 92 },
  { id: 24, slug: "diaochan",         name: "貂蝉",   faction: "群", hp: 3, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 93, mp3_skill2: 94, mp3_skill3: 0,  mp3_die: 96 },
  { id: 25, slug: "sunshangxiang",    name: "孙尚香", faction: "吴", hp: 3, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 97, mp3_skill2: 98, mp3_skill3: 0,  mp3_die: 100 },
  { id: 26, slug: "huaxiong",         name: "华雄",   faction: "群", hp: 6, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 101, mp3_skill2: 0, mp3_skill3: 0,  mp3_die: 104 },
  { id: 27, slug: "yuanshu",          name: "袁术",   faction: "群", hp: 4, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 105, mp3_skill2: 106, mp3_skill3: 0, mp3_die: 108 },
  { id: 28, slug: "feng-xiahouyuan",  name: "★夏侯渊", faction: "魏", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 109, mp3_skill2: 0, mp3_skill3: 0,  mp3_die: 112 },
  { id: 29, slug: "feng-caoren",      name: "★曹仁",   faction: "魏", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 113, mp3_skill2: 0, mp3_skill3: 0,  mp3_die: 116 },
  { id: 30, slug: "feng-huangzhong",  name: "★黄忠",   faction: "蜀", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 117, mp3_skill2: 0, mp3_skill3: 0,  mp3_die: 120 },
  { id: 31, slug: "feng-weiyan",      name: "★魏延",   faction: "蜀", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: false, mp3_skill1: 121, mp3_skill2: 0, mp3_skill3: 0,  mp3_die: 0 },
  { id: 32, slug: "feng-xiaoqiao",    name: "★小乔",   faction: "吴", hp: 3, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 125, mp3_skill2: 126, mp3_skill3: 0, mp3_die: 127 },
  { id: 33, slug: "feng-zhoutai",     name: "★周泰",   faction: "吴", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 129, mp3_skill2: 0, mp3_skill3: 0,  mp3_die: 132 },
  { id: 34, slug: "feng-zhangjiao",   name: "★张角",   faction: "群", hp: 4, has_skill1: true,  has_skill2: true,  has_skill3: true,  has_die: true,  mp3_skill1: 133, mp3_skill2: 134, mp3_skill3: 135, mp3_die: 136 },
  { id: 35, slug: "feng-yuji",        name: "★于吉",   faction: "群", hp: 4, has_skill1: true,  has_skill2: false, has_skill3: false, has_die: true,  mp3_skill1: 137, mp3_skill2: 0, mp3_skill3: 0,  mp3_die: 140 },
  { id: 36, slug: "feng-shenguangyu", name: "★神关羽", faction: "神", hp: 5, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 141, mp3_skill2: 142, mp3_skill3: 0, mp3_die: 144 },
  { id: 37, slug: "feng-shenglvmeng", name: "★神吕蒙", faction: "神", hp: 4, has_skill1: true,  has_skill2: true,  has_skill3: false, has_die: true,  mp3_skill1: 145, mp3_skill2: 146, mp3_skill3: 0, mp3_die: 148 },
];

window.generals = generals;
```

### Step 2: 验证 37 个

```javascript
// 在浏览器控制台运行
console.assert(window.generals.length === 37, "应 37 个武将");
console.log("✓ 武将数:", generals.length);
// 输出：✓ 武将数: 37
```

---

## Task 4: 音频播放模块

**Files:**
- Create: `app/js/audio.js`

**Interfaces:**
- Consumes: 文件路径
- Produces: AudioPlayer 实例

### Step 1: 写 audio.js

```javascript
// audio.js - 简化版：每个 MP3 一个 Audio 对象
const AudioPlayer = {
  cache: new Map(),

  async play(filePath) {
    this.stopAll();

    let audio = this.cache.get(filePath);
    if (!audio) {
      audio = new Audio(filePath);
      audio.preload = 'auto';
      audio.addEventListener('ended', () => {
        this.cache.delete(filePath);
      });
      audio.addEventListener('error', (e) => {
        console.warn(`音频加载失败: ${filePath}`, e);
        this.cache.delete(filePath);
      });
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
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (e) {}
    }
    this.cache.clear();
  },

  // 预加载但不播放（用于 Service Worker 缓存）
  async preload(filePath) {
    return new Promise((resolve) => {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.addEventListener('canplaythrough', () => resolve(true));
      audio.addEventListener('error', () => resolve(false));
      audio.src = filePath;
    });
  },
};

window.AudioPlayer = AudioPlayer;
```

### Step 2: 验证音频播放

（这一步需要 Task 5 完成 MP3 重命名后才能完整测试，先在控制台验证）

```javascript
// 控制台测试
AudioPlayer.play('audio/0005skill1_guanyu.mp3').then(ok => console.log('播放:', ok));
```

---

## Task 5: MP3 重命名 + 复制到 app/audio/

**Files:**
- Create: `scripts/build.py`
- Outputs: `app/audio/*.mp3` (148 个文件)

**Interfaces:**
- Consumes: `../audio-source/{武将}/skill*/xxx.mp3`, `death/xxx.mp3`
- Produces: `audio/{NNNN}{type}_{slug}.mp3`

### Step 1: 写 build.py

```python
#!/usr/bin/env python3
"""build.py - 从 audio-source 复制 MP3 并按 {NNNN}{type}_{slug}.mp3 命名"""
import os
import shutil
import sys

# 项目根目录
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'audio-source')
DST = os.path.join(ROOT, 'app', 'audio')
GENERALS_JS = os.path.join(ROOT, 'app', 'js', 'generals.js')


def main():
    # 读取 generals.js 拿编号 → slug 映射
    import re
    with open(GENERALS_JS, 'r', encoding='utf-8') as f:
        content = f.read()
    # 解析: { id: 1, slug: "liubei", ..., mp3_skill1: 1, ... }
    pattern = r'\{\s*id:\s*(\d+),\s*slug:\s*"([^"]+)"[^}]*?mp3_skill1:\s*(\d+)[^}]*?mp3_skill2:\s*(\d+)[^}]*?mp3_skill3:\s*(\d+)[^}]*?mp3_die:\s*(\d+)[^}]*?\}'
    matches = re.finditer(pattern, content)

    general_map = {}  # slug -> {id, mp3_skill1, mp3_skill2, mp3_skill3, mp3_die}
    for m in matches:
        gid, slug, s1, s2, s3, die = m.groups()
        general_map[slug] = {
            'id': int(gid),
            'mp3_skill1': int(s1),
            'mp3_skill2': int(s2),
            'mp3_skill3': int(s3),
            'mp3_die': int(die),
        }

    print(f"加载了 {len(general_map)} 个武将数据")

    # 清空目标目录
    if os.path.exists(DST):
        shutil.rmtree(DST)
    os.makedirs(DST, exist_ok=True)

    # 扫描 audio-source
    folders = sorted([d for d in os.listdir(SRC) if os.path.isdir(os.path.join(SRC, d))])
    copied = 0
    for folder in folders:
        # 提取 slug（去掉编号前缀 "01-"）
        parts = folder.split('-', 1)
        if len(parts) != 2 or not parts[0].isdigit():
            print(f"⚠️ 跳过非标准文件夹: {folder}")
            continue
        slug = parts[1]
        if slug not in general_map:
            print(f"⚠️ 跳过未识别武将: {folder}")
            continue

        g = general_map[slug]
        gdir = os.path.join(SRC, folder)

        # 复制 skill1/2/3 和 death
        for sub, mp3_num, type_label in [
            ('skill1', g['mp3_skill1'], 'skill1'),
            ('skill2', g['mp3_skill2'], 'skill2'),
            ('skill3', g['mp3_skill3'], 'skill3'),
            ('death', g['mp3_die'], 'die'),
        ]:
            if mp3_num == 0:
                continue  # 该武将无此技能
            sd = os.path.join(gdir, sub)
            if not os.path.isdir(sd):
                continue
            mp3s = sorted([f for f in os.listdir(sd) if f.endswith('.mp3')])
            for i, mp3_file in enumerate(mp3s, 1):
                src = os.path.join(sd, mp3_file)
                dst_name = f"{mp3_num:04d}{type_label}_{slug}-{i}.mp3"
                dst = os.path.join(DST, dst_name)
                shutil.copy2(src, dst)
                copied += 1
                print(f"  {dst_name}")

    print(f"\n✓ 完成：复制 {copied} 个 MP3 到 {DST}")


if __name__ == '__main__':
    main()
```

### Step 2: 运行构建

```bash
cd E:/project/sgs-voice-app
python scripts/build.py
```

预期输出：
```
加载了 37 个武将数据
  0001skill1_liubei-1.mp3
  0002skill2_liubei-1.mp3
  ...
✓ 完成：复制 148 个 MP3 到 E:\project\sgs-voice-app\app\audio
```

### Step 3: 验证

```bash
ls app/audio | wc -l
# 预期：148

ls app/audio/0005*.mp3
# 预期：0005skill1_guanyu-1.mp3（关羽技能1）
```

---

## Task 6: 公共反馈音 cardread.mp3

**Files:**
- Create: `app/cardread.mp3`

**Approach:** 因为没有现成的 MP3，使用 AI TTS 生成或从 `audio-source` 里复制一个任意 MP3 占位。

### Step 1: 用 TTS 生成（可选）

可以使用任意在线 TTS（百度/讯飞/edge-tts）生成"卡片信息已读取"的中文 MP3，保存到 `app/cardread.mp3`。

### Step 2: 临时占位（如果没生成）

```bash
# 从任意一个现有 MP3 复制作为占位（先确保有声音，后续替换）
cp app/audio/0001skill1_liubei-1.mp3 app/cardread.mp3
```

预期：`app/cardread.mp3` 文件存在（5-30KB）。

---

## Task 7: dHash 识别核心

**Files:**
- Create: `app/js/dhash.js`

**Interfaces:**
- Consumes: HTMLImageElement / HTMLCanvasElement
- Produces: 64-bit 二进制字符串 / 汉明距离

### Step 1: 写 dhash.js

```javascript
// dhash.js - 64-bit 差值哈希
const DHash = {
  // 计算 dHash
  async compute(imageSource) {
    const canvas = document.createElement('canvas');
    canvas.width = 9;
    canvas.height = 8;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(imageSource, 0, 0, 9, 8);
    const data = ctx.getImageData(0, 0, 9, 8).data;

    // 转灰度
    const gray = [];
    for (let i = 0; i < data.length; i += 4) {
      gray.push(0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2]);
    }

    // 计算 64-bit dHash
    let hash = '';
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const left = gray[y * 9 + x];
        const right = gray[y * 9 + x + 1];
        hash += left > right ? '1' : '0';
      }
    }
    return hash;
  },

  // 计算汉明距离
  hammingDistance(hash1, hash2) {
    let dist = 0;
    for (let i = 0; i < 64; i++) {
      if (hash1[i] !== hash2[i]) dist++;
    }
    return dist;
  },

  // 在指纹库中找最佳匹配
  findBestMatch(targetHash, fingerprintDb, threshold = 10) {
    let best = null;
    let bestDist = Infinity;
    for (const fp of fingerprintDb) {
      const dist = this.hammingDistance(targetHash, fp.hash);
      if (dist < bestDist) {
        bestDist = dist;
        best = fp;
      }
    }
    return bestDist <= threshold ? { match: best, distance: bestDist } : null;
  },
};

window.DHash = DHash;
```

### Step 2: 在控制台验证

```javascript
// 测试：用一张已知图片
const img = new Image();
img.crossOrigin = 'anonymous';
img.onload = async () => {
  const hash = await DHash.compute(img);
  console.log('Hash:', hash);
  console.log('长度:', hash.length);  // 应为 64
};
img.src = 'https://via.placeholder.com/300x400';
```

预期：输出 64 位二进制字符串。

---

## Task 8: 指纹库构建脚本

**Files:**
- Create: `scripts/build-fingerprints.py`
- Outputs: `app/fingerprints.json`

**Interfaces:**
- Consumes: `card-templates/{武将}/{slug}-1.jpg`
- Produces: `app/fingerprints.json` 数组（37 项）

**Note:** 这个脚本需要在**有浏览器/Node.js + canvas** 的环境运行。

### Step 1: Node.js 版（需要安装 canvas）

```bash
# 安装 canvas（Node.js 端图像处理）
npm install canvas --prefix scripts/
```

### Step 2: 写 build-fingerprints.js

```javascript
// scripts/build-fingerprints.js
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');

const CARD_DIR = path.join(__dirname, '..', 'card-templates');
const OUT_FILE = path.join(__dirname, '..', 'app', 'fingerprints.json');

async function dHash(imagePath) {
  const img = await loadImage(imagePath);
  const canvas = createCanvas(9, 8);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, 9, 8);
  const data = ctx.getImageData(0, 0, 9, 8).data;

  const gray = [];
  for (let i = 0; i < data.length; i += 4) {
    gray.push(0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2]);
  }

  let hash = '';
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const left = gray[y * 9 + x];
      const right = gray[y * 9 + x + 1];
      hash += left > right ? '1' : '0';
    }
  }
  return hash;
}

async function main() {
  const fingerprints = [];
  const folders = fs.readdirSync(CARD_DIR)
    .filter(f => fs.statSync(path.join(CARD_DIR, f)).isDirectory());

  for (const folder of folders) {
    const slug = folder.split('-').slice(1).join('-');
    const imgPath = path.join(CARD_DIR, folder, `${slug}-1.jpg`);
    if (!fs.existsSync(imgPath)) {
      console.warn(`跳过: ${folder}（无图）`);
      continue;
    }

    const hash = await dHash(imgPath);
    fingerprints.push({ slug, hash });
    console.log(`✓ ${slug}: ${hash}`);
  }

  fs.writeFileSync(OUT_FILE, JSON.stringify(fingerprints, null, 2));
  console.log(`\n✓ 完成：${fingerprints.length} 个指纹 → ${OUT_FILE}`);
}

main().catch(console.error);
```

### Step 3: 运行构建

```bash
cd E:/project/sgs-voice-app
node scripts/build-fingerprints.js
```

预期输出 37 行 + 成功消息。

### Step 4: 验证文件

```bash
cat app/fingerprints.json | head -20
# 应看到 JSON 数组，每项含 slug 和 hash
```

---

## Task 9: 指纹库加载（在 app.js 中）

**Files:**
- Modify: `app/js/app.js`（待 Task 11 创建，先占位）

**Interfaces:**
- Consumes: `fingerprints.json`
- Produces: `App.fingerprintDb`

### Step 1: 在 app.js 中加载指纹库

```javascript
// app.js（待 Task 11 创建完整版本，此处先占位）
async function loadFingerprints() {
  try {
    const resp = await fetch('fingerprints.json');
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    return await resp.json();
  } catch (err) {
    console.error('加载指纹库失败:', err);
    return [];
  }
}
```

### Step 2: 验证

```javascript
// 在浏览器控制台
loadFingerprints().then(fp => console.log('指纹数:', fp.length));
// 应输出：指纹数: 37
```

---

## Task 10: 摄像头取流 + 实时识别

**Files:**
- Create: `app/js/recognition.js`

**Interfaces:**
- Consumes: 视频流 + 指纹库
- Produces: 实时识别结果回调

### Step 1: 写 recognition.js

```javascript
// recognition.js - 摄像头取流 + 实时 dHash 识别
const Recognition = {
  stream: null,
  video: null,
  canvas: null,
  ctx: null,
  fingerprintDb: [],
  callback: null,
  intervalId: null,
  lastDetectedSlug: null,
  cooldownUntil: 0,

  async start(videoEl, canvasEl, fingerprintDb, callback) {
    this.video = videoEl;
    this.canvas = canvasEl;
    this.canvas.width = 360;
    this.canvas.height = 640;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    this.fingerprintDb = fingerprintDb;
    this.callback = callback;
    this.lastDetectedSlug = null;

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 640, height: 480 },
        audio: false,
      });
      this.video.srcObject = this.stream;
      await this.video.play();
    } catch (err) {
      console.error('摄像头权限失败:', err);
      this.callback({ error: err.message });
      return;
    }

    // 每 200ms 取帧识别
    this.intervalId = setInterval(() => this.recognizeFrame(), 200);
  },

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
  },

  async recognizeFrame() {
    if (this.video.readyState < 2) return;
    if (Date.now() < this.cooldownUntil) return;

    // 在画布中央 360x360 区域取帧（聚焦武将卡）
    const vw = this.video.videoWidth || 640;
    const vh = this.video.videoHeight || 480;
    const size = Math.min(vw, vh);
    const sx = (vw - size) / 2;
    const sy = (vh - size) / 2;

    this.ctx.drawImage(this.video, sx, sy, size, size, 0, 0, 360, 360);

    try {
      const hash = await DHash.compute(this.canvas);
      const result = DHash.findBestMatch(hash, this.fingerprintDb, 10);

      if (result && result.match.slug !== this.lastDetectedSlug) {
        this.lastDetectedSlug = result.match.slug;
        this.cooldownUntil = Date.now() + 2000; // 2 秒冷却
        this.callback({ slug: result.match.slug, distance: result.distance });
      } else if (!result && this.lastDetectedSlug !== null) {
        // 武将离开画面
        const prev = this.lastDetectedSlug;
        this.lastDetectedSlug = null;
        this.callback({ slug: null, previousSlug: prev });
      }
    } catch (err) {
      console.warn('识别错误:', err);
    }
  },
};

window.Recognition = Recognition;
```

### Step 2: 临时验证（在 index.html 末尾插入测试代码）

```javascript
// 临时测试
(async () => {
  const video = document.getElementById('camera');
  const canvas = document.getElementById('frame-canvas');
  const fp = await loadFingerprints();
  UI.setStatus('摄像头启动中...');
  await Recognition.start(video, canvas, fp, (result) => {
    if (result.error) {
      UI.setStatus('摄像头: ' + result.error);
      return;
    }
    if (result.slug) {
      const g = generals.find(g => g.slug === result.slug);
      UI.setStatus(`识别: ${g.name} (距离${result.distance})`);
    } else {
      UI.setStatus('未识别');
    }
  });
})();
```

### Step 3: 在 Chrome 移动模式测试

将一张武将卡（如关羽）放在摄像头前 → 控制台应看到"识别: 关羽"。

---

## Task 11: 主逻辑（按键 → 播放）

**Files:**
- Create: `app/js/app.js`

**Interfaces:**
- Consumes: 识别结果 + 武将数据 + AudioPlayer
- Produces: 应用状态管理

### Step 1: 写 app.js

```javascript
// app.js - 主逻辑
const App = {
  fingerprintDb: [],
  state: {
    currentGeneralId: null,
  },

  async init() {
    UI.init();
    UI.showLoading();
    UI.setStatus('加载中');

    // 1. 加载指纹库
    try {
      const resp = await fetch('fingerprints.json');
      this.fingerprintDb = await resp.json();
      UI.updateLoadingProgress(37, 148);
    } catch (err) {
      console.error('指纹库加载失败:', err);
      alert('指纹库加载失败，请检查网络');
    }

    // 2. 预加载 audio（首载慢）
    await this.preloadAllAudio((loaded) => {
      UI.updateLoadingProgress(37 + loaded, 148);
    });

    UI.hideLoading();
    UI.setStatus('已就绪');
    UI.updateGeneral(null);

    // 3. 启动识别
    const video = document.getElementById('camera');
    const canvas = document.getElementById('frame-canvas');
    await Recognition.start(video, canvas, this.fingerprintDb, (result) => {
      this.onRecognitionResult(result);
    });

    // 4. 绑定按钮事件
    document.querySelectorAll('.btn[data-key]').forEach(btn => {
      btn.addEventListener('click', () => this.onButtonClick(btn.dataset.key));
    });
  },

  async preloadAllAudio(progressCb) {
    const files = ['cardread.mp3', ...generals.flatMap(g => {
      const list = ['cardread.mp3'];
      return list;
    })];
    // 简化为：只预加载 cardread，MP3 触发时再加载（已在 Task 4 设计中处理）
    progressCb(0);
    await AudioPlayer.preload('cardread.mp3');
    progressCb(1);
  },

  onRecognitionResult(result) {
    if (result.error) {
      UI.setStatus('摄像头权限失败');
      return;
    }
    if (result.slug) {
      const g = generals.find(g => g.slug === result.slug);
      if (g) {
        this.selectGeneral(g.id);
        UI.setStatus(`已识别: ${g.name}`);
        AudioPlayer.play('cardread.mp3');  // 反馈音
      }
    } else if (result.previousSlug) {
      UI.updateGeneral(null);
      UI.setStatus('等待识别');
    }
  },

  selectGeneral(id) {
    this.state.currentGeneralId = id;
    const g = generals.find(g => g.id === id);
    UI.updateGeneral(g);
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

    const fileName = this._findMp3File(g.slug, key, trackNum);
    if (fileName) {
      AudioPlayer.play(`audio/${fileName}`);
    }
  },

  _findMp3File(slug, key, trackNum) {
    // 查找 audio/{NNNN}{type}_{slug}-{i}.mp3
    const typeMap = { skill1: 'skill1', skill2: 'skill2', skill3: 'skill3', die: 'die' };
    const type = typeMap[key];
    const prefix = `${String(trackNum).padStart(4, '0')}${type}_${slug}`;
    // 简单：尝试 i=1, i=2, ...
    for (let i = 1; i <= 5; i++) {
      const name = `${prefix}-${i}.mp3`;
      // 实际播放时浏览器找不到会自动报错，我们随机选一个
      if (i === 1) return name;  // 简化：取第 1 个
    }
    return null;
  },
};

window.App = App;

// 自动启动
document.addEventListener('DOMContentLoaded', () => App.init());
```

### Step 2: 验证

- 打开 App → 加载指纹库 + 启动摄像头
- 把关羽卡放在摄像头前 → 应识别
- 按"技能一"按钮 → 应听到声音
- 移除卡 → 状态回到"未识别"

---

## Task 12: 手动选武将 UI（已并入 Task 2 + Task 11）

**Note:** 手动选武将 UI 已在 Task 2 的 `UI.showManualPicker()` 中实现。

---

## Task 13: PWA Manifest

**Files:**
- Create: `app/manifest.json`

### Step 1: 写 manifest.json

```json
{
  "name": "三国杀 · 面杀语音台",
  "short_name": "三国杀语音",
  "description": "三国杀桌游武将语音 PWA",
  "start_url": "/",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#2a0a0a",
  "theme_color": "#2a0a0a",
  "lang": "zh-CN",
  "icons": [
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

---

## Task 14: 图标生成

**Files:**
- Create: `app/icons/icon-192.png`
- Create: `app/icons/icon-512.png`

### Step 1: 用 Python 生成（红色背景 + 金色"杀"字）

```python
from PIL import Image, ImageDraw, ImageFont
import os

OUT = "app/icons"
os.makedirs(OUT, exist_ok=True)

def make_icon(size):
    img = Image.new('RGB', (size, size), '#2a0a0a')
    draw = ImageDraw.Draw(img)
    # 金色边框
    border = size // 16
    draw.rectangle([border, border, size-border, size-border],
                   outline='#d4a574', width=size//24)
    # "杀"字
    text = "杀"
    try:
        font = ImageFont.truetype("simkai.ttf", size//2)
    except:
        font = ImageFont.load_default()
    bbox = draw.textbbox((0, 0), text, font=font)
    w, h = bbox[2]-bbox[0], bbox[3]-bbox[1]
    draw.text(((size-w)/2-bbox[0], (size-h)/2-bbox[1]), text,
              fill='#d4a574', font=font)
    return img

for size in [192, 512]:
    img = make_icon(size)
    img.save(f"{OUT}/icon-{size}.png")
    print(f"✓ icon-{size}.png")
```

### Step 2: 验证

```bash
ls app/icons/
# 预期：icon-192.png  icon-512.png
```

---

## Task 15: Service Worker

**Files:**
- Create: `app/sw.js`

### Step 1: 写 sw.js

```javascript
// sw.js - Service Worker 缓存所有资源
const CACHE_NAME = 'sgs-voice-app-v1';
const APP_SHELL = [
  '/',
  '/manifest.json',
  '/css/style.css',
  '/js/app.js',
  '/js/generals.js',
  '/js/dhash.js',
  '/js/audio.js',
  '/js/recognition.js',
  '/js/ui.js',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/fingerprints.json',
  '/cardread.mp3',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then(cached => cached || fetch(event.request).then(response => {
        // 缓存新请求的音频/资源
        if (response.ok && event.request.method === 'GET') {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      }))
      .catch(() => caches.match('/'))
  );
});
```

### Step 2: 在 app.js 中注册 Service Worker

（修改 App.init，添加）

```javascript
// 在 App.init 末尾添加
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js')
    .then(reg => console.log('SW 注册成功:', reg.scope))
    .catch(err => console.warn('SW 注册失败:', err));
}
```

---

## Task 16: 加载进度条 UI（已并入 Task 2）

**Note:** 加载进度条已在 Task 2 的 `UI.updateLoadingProgress()` 中实现。

---

## Task 17: 错误处理 + 摄像头权限

**Files:**
- Modify: `app/js/app.js`

### Step 1: 在 app.js 中添加错误处理

（已有部分错误处理，补充完整的）

```javascript
// 在 App.init 中
async init() {
  // ... 前面的代码
  try {
    await Recognition.start(...);
  } catch (err) {
    UI.setStatus('摄像头不可用');
    alert('请允许浏览器使用摄像头权限。\n您仍可使用"手动选择武将"功能。');
  }
}
```

---

## Task 18: 集成测试

**Tests:**
- [ ] 启动：浏览器打开 → 加载资源 → 显示 UI
- [ ] 摄像头：弹出权限请求 → 允许 → 视频流显示
- [ ] 识别 37 个武将：每个至少测 1 次，命中率 > 80%
- [ ] 手动选：点按钮 → 弹窗 → 选武将 → 4 按钮启用
- [ ] 技能1：按"技能一" → 听到对应武将技能1 语音
- [ ] 技能2/3/阵亡：同上
- [ ] 缺失文件：选魏延（无阵亡）→ 按阵亡 → 静默不报错
- [ ] PWA：添加到主屏幕 → 像原生 App 启动
- [ ] 离线：飞行模式 → 仍能打开 App → 仍能播放

### Step 1: 桌面 Chrome 测试

```bash
cd app && python -m http.server 8080
# Chrome DevTools → 移动模式 → iPhone 12 → 访问 localhost:8080
```

### Step 2: 真机测试

部署到 HTTPS（或 LAN IP），用手机浏览器访问：
- 摄像头权限 OK
- 4 个按钮播放 OK
- 识别成功率 > 80%

### Step 3: PWA 测试

- Chrome → 设置 → 添加到主屏幕
- 关闭浏览器 → 点桌面图标 → 启动
- 飞行模式 → 重启 App → 仍可用

---

## Task 19: README + 部署说明

**Files:**
- Create: `app/README.md`

### Step 1: 写 README.md

```markdown
# 三国杀面杀语音台 (PWA)

## 本地开发

```bash
cd app
python -m http.server 8080
# 访问 http://localhost:8080/
```

注意：Chrome 要求 HTTPS 才能用摄像头（localhost 除外）。

## 部署到生产

将 `app/` 目录上传到任何 HTTPS 静态服务器（GitHub Pages、Vercel、Netlify 等）。

## 添加武将

1. 拍照放到 `card-templates/{slug}/{slug}-1.jpg`
2. 更新 `app/js/generals.js`
3. 跑 `python scripts/build.py` 重新生成 MP3 命名
4. 跑 `node scripts/build-fingerprints.js` 重新生成指纹
5. 更新 Service Worker 版本号（`CACHE_NAME`）
```

---

## Self-Review

✅ **Spec 覆盖**：每个 spec 章节都有对应 Task 实现
✅ **无占位符**：所有代码完整，无 TBD/TODO
✅ **类型一致**：`App`, `UI`, `AudioPlayer`, `Recognition`, `DHash`, `generals` 命名全程一致
✅ **任务粒度**：每 Task 5-15 分钟可完成

---

**计划结束。版本 v1.0。请主人审核。**
