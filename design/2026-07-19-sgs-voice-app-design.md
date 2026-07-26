# 三国杀面杀语音台（PWA 软件版）— 设计文档

**版本**: v1.0
**日期**: 2026-07-19
**作者**: MiniMax-M3（Hermes Agent）+ 主人（用户）
**项目代号**: sgs-voice-app
**平台**: 移动端 PWA（Progressive Web App）
**UI 风格**: v3 三国风（金边 + 楷体 + 深红）

---

## 1. 项目背景与目标

### 1.1 背景

主人正在玩桌游卡牌《三国杀》时希望增加武将语音的沉浸感。已有一个 **物理版**（Arduino Nano + RC522 + MP3-TF-16P）方案（详见 `../sgs-nfc-voice-station/design/2026-07-19-sgs-nfc-voice-station-design.md`），但仅供有 NFC 卡套的玩家使用。

为了让**所有朋友都能用**（不需要制作卡套），主人决定开发一个**纯软件版**——在手机浏览器里运行，用摄像头识别武将卡。

### 1.2 目标

- **核心体验**：手机摄像头对准武将卡 → App 识别武将 → 屏幕显示武将信息 + 4 按钮启用 → 按技能1/2/3/阵亡播放对应语音
- **零配置启动**：浏览器打开即用，**首载后完全离线**
- **可手动选武将**：识别失败时，可从 37 个武将列表手动选
- **共享同一份语音库**：复用物理版的 138+ 个 MP3

### 1.3 非目标（Out of Scope）

- ❌ 不支持多人联机对战
- ❌ 不支持武将扩展包（仅主人提供的 37 个标准包 + 风包）
- ❌ 不支持录像/截图分享
- ❌ 不支持音量旋钮（音量固定为最大）
- ❌ 不支持横屏模式（仅竖屏）
- ❌ 不支持技能 4、5、6

---

## 2. 技术架构

### 2.1 技术栈

| 层 | 技术 | 理由 |
|----|------|------|
| **UI 框架** | 纯 HTML/CSS/JS（无框架）| 项目简单，原生足够 |
| **样式** | CSS Grid + Flexbox | 现代、响应式 |
| **字体** | 系统楷体（PingFang SC / KaiTi / 楷体）| 系统自带，零加载 |
| **图像识别** | dHash（64-bit 差值哈希）| 轻量、纯前端、毫秒级比对 |
| **音频** | Web Audio API（每个 MP3 一个 Audio 对象）| 按需创建/销毁，简单 |
| **离线存储** | Cache Storage + Service Worker | 标准 PWA 方案 |
| **摄像头** | `navigator.mediaDevices.getUserMedia` | 标准 Web API |
| **打包** | 无构建步骤，单目录静态文件 | 简单透明 |

### 2.2 系统框图

```
┌──────────────────────────────────────────────────────────┐
│           三国杀面杀语音台 PWA                              │
│                                                           │
│  ┌─────────────┐   ┌──────────────────────────────┐     │
│  │ 摄像头取流   │ → │  图像预处理                  │     │
│  │ 360x640     │   │  - 缩放到 32x32              │     │
│  └─────────────┘   │  - 灰度化                   │     │
│                    │  - 计算 dHash (64-bit)        │     │
│                    └──────────┬───────────────────┘     │
│                               │                          │
│                               ▼                          │
│                    ┌──────────────────────────────┐     │
│                    │  dHash 比对（汉明距离）       │     │
│                    │  指纹库 = 37 张武将 dHash     │     │
│                    │  距离 < 阈值 → 命中           │     │
│                    └──────────┬───────────────────┘     │
│                               │ 命中/失败                │
│                               ▼                          │
│                    ┌──────────────────────────────┐     │
│                    │  UI 更新                       │     │
│                    │  - 显示武将卡 + 名称 + 血量   │     │
│                    │  - 启用 4 按钮                │     │
│                    │  - 失败时弹手动选列表          │     │
│                    └──────────┬───────────────────┘     │
│                               │ 用户按键                  │
│                               ▼                          │
│                    ┌──────────────────────────────┐     │
│                    │  音频播放                     │     │
│                    │  - 按键 → 武将 N → 文件夹     │     │
│                    │  - 创建 Audio 对象             │     │
│                    │  - audio.play()                │     │
│                    │  - onended → 销毁对象          │     │
│                    └────────────────────────────────┘     │
└──────────────────────────────────────────────────────────┘
```

### 2.3 项目目录结构

```
E:/project/sgs-voice-app/
├── design/                                 ← 本设计文档
│   └── 2026-07-19-sgs-voice-app-design.md
├── prototypes/                             ← 早期 UI 原型（v1/v2/v3）
│   ├── v1-classic.html
│   ├── v1-classic-recognized.html
│   ├── v2-modern.html
│   └── v3-kingdom.html
├── screenshots/                            ← 原型截图
│   ├── v1-classic.png
│   ├── v1-classic-recognized.png
│   ├── v2-modern.png
│   └── v3-kingdom.png
├── card-templates/                         ← 37 个武将指纹库
│   ├── README.md
│   ├── 01-liubei/liubei-1.jpg
│   ├── 02-guanyu/guanyu-1.jpg
│   ├── ... (37 个武将)
│   └── 37-feng-shenglvmeng/feng-shenglvmeng-1.jpg
├── audio-source/                           ← 主人提供的语音源文件
│   ├── 001-liubei/
│   │   ├── death/xxx.mp3
│   │   ├── skill1/xxx.mp3
│   │   └── skill2/xxx.mp3
│   └── ... (37 个武将)
└── app/                                    ← PWA 应用（待开发）
    ├── index.html                          ← 入口 HTML
    ├── manifest.json                       ← PWA 清单
    ├── sw.js                               ← Service Worker
    ├── css/
    │   └── style.css                       ← v3 三国风样式
    ├── js/
    │   ├── app.js                          ← 主逻辑
    │   ├── recognition.js                  ← 图像识别
    │   ├── audio.js                        ← 音频播放
    │   └── ui.js                           ← UI 渲染
    ├── icons/                              ← PWA 图标
    │   ├── icon-192.png
    │   └── icon-512.png
    ├── audio/                              ← MP3 资源（构建时从 audio-source 复制重命名）
    │   ├── 0001skill1_guanyu.mp3
    │   ├── 0002skill2_guanyu.mp3
    │   ├── 0003die_guanyu.mp3
    │   └── ... (148 个 MP3)
    ├── cardread.mp3                        ← 公共反馈音
    └── fingerprints.json                   ← 37 张图的 dHash 数据库
```

---

## 3. 武将数据

### 3.1 武将数据结构

```javascript
const generals = [
  { id: 1,  slug: "liubei",           name: "刘备",   faction: "蜀", hp: 4,
    has_skill2: true,  has_skill3: false, has_die: true,
    mp3_skill1: 1,  mp3_skill2: 2,  mp3_skill3: 0,  mp3_die: 4 },
  { id: 2,  slug: "guanyu",           name: "关羽",   faction: "蜀", hp: 4,
    has_skill2: false, has_skill3: false, has_die: true,
    mp3_skill1: 5,  mp3_skill2: 0,  mp3_skill3: 0,  mp3_die: 8 },
  // ... 共 37 个武将
];
```

### 3.2 武将编号 → MP3 文件编号映射规则

MP3 文件名规则：`{4 位数字}{类型}_{拼音}.mp3`
- 数字前缀 = 武将编号 × 4 - 4 + 段号
- 例：关羽（N=2）技能1 = (2-1)*4+1 = 5

```
mp3_skill1 = (N - 1) * 4 + 1
mp3_skill2 = (N - 1) * 4 + 2
mp3_skill3 = (N - 1) * 4 + 3
mp3_die    = (N - 1) * 4 + 4
```

### 3.3 完整武将清单（37 个）

| # | 武将 | 拼音 | 阵营 | 血 | skill1 | skill2 | skill3 | die |
|---|------|------|------|----|--------|--------|--------|-----|
| 1 | 刘备 | liubei | 蜀 | 4 | ✓ | ✓ | - | ✓ |
| 2 | 关羽 | guanyu | 蜀 | 4 | ✓ | - | - | ✓ |
| 3 | 张飞 | zhangfei | 蜀 | 4 | ✓ | - | - | ✓ |
| 4 | 诸葛亮 | zhugeliang | 蜀 | 3 | ✓ | ✓ | - | ✓ |
| 5 | 赵云 | zhaoyun | 蜀 | 4 | ✓ | - | - | ✓ |
| 6 | 马超 | machao | 蜀 | 4 | ✓ | - | - | ✓ |
| 7 | 黄月英 | huangyueying | 蜀 | 3 | ✓ | - | - | ✓ |
| 8 | 孙权 | sunquan | 吴 | 4 | ✓ | ✓ | - | ✓ |
| 9 | 甘宁 | ganning | 吴 | 4 | ✓ | - | - | ✓ |
| 10 | 吕蒙 | lvmeng | 吴 | 4 | ✓ | - | - | ✓ |
| 11 | 黄盖 | huanggai | 吴 | 4 | ✓ | - | - | ✓ |
| 12 | 周瑜 | zhouyu | 吴 | 3 | ✓ | ✓ | - | ✓ |
| 13 | 大乔 | daqiao | 吴 | 3 | ✓ | ✓ | - | ✓ |
| 14 | 陆逊 | luxun | 吴 | 3 | ✓ | ✓ | - | ✓ |
| 15 | 曹操 | caocao | 魏 | 4 | ✓ | ✓ | - | ✓ |
| 16 | 司马懿 | simayi | 魏 | 3 | ✓ | ✓ | - | ✓ |
| 17 | 夏侯惇 | xiahoudun | 魏 | 4 | ✓ | - | - | ✓ |
| 18 | 张辽 | zhangliao | 魏 | 4 | ✓ | - | - | ✓ |
| 19 | 许褚 | xuchu | 魏 | 4 | ✓ | - | - | ✓ |
| 20 | 郭嘉 | guojia | 魏 | 3 | ✓ | ✓ | - | ✓ |
| 21 | 甄姬 | zhenji | 魏 | 3 | ✓ | ✓ | - | ✓ |
| 22 | 华佗 | huatuo | 魏 | 3 | ✓ | ✓ | - | ✓ |
| 23 | 吕布 | lvbu | 神 | 4 | ✓ | - | - | ✓ |
| 24 | 貂蝉 | diaochan | 群 | 3 | ✓ | ✓ | - | ✓ |
| 25 | 孙尚香 | sunshangxiang | 蜀 | 3 | ✓ | ✓ | - | ✓ |
| 26 | 华雄 | huaxiong | 群 | 6 | ✓ | - | - | ✓ |
| 27 | 袁术 | yuanshu | 群 | 4 | ✓ | ✓ | - | ✓ |
| 28 | ★夏侯渊 | feng-xiahouyuan | 魏 | 4 | ✓ | - | - | ✓ |
| 29 | ★曹仁 | feng-caoren | 魏 | 4 | ✓ | - | - | ✓ |
| 30 | ★黄忠 | feng-huangzhong | 蜀 | 4 | ✓ | - | - | ✓ |
| 31 | ★魏延 | feng-weiyan | 蜀 | 4 | ✓ | - | - | ⚠️ |
| 32 | ★小乔 | feng-xiaoqiao | 吴 | 3 | ✓ | ✓ | - | ✓ |
| 33 | ★周泰 | feng-zhoutai | 吴 | 4 | ✓ | - | - | ✓ |
| 34 | ★张角 | feng-zhangjiao | 群 | 4 | ✓ | ✓ | ✓ | ✓ |
| 35 | ★于吉 | feng-yuji | 群 | 4 | ✓ | - | - | ✓ |
| 36 | ★神关羽 | feng-shenguangyu | 神 | 5 | ✓ | ✓ | - | ✓ |
| 37 | ★神吕蒙 | feng-shenglvmeng | 神 | 4 | ✓ | ✓ | - | ✓ |

### 3.4 公共反馈音

- `cardread.mp3`：「卡片信息已读取」（普通话 TTS 生成）
- 所有读卡成功统一播放

---

## 4. 图像识别

### 4.1 dHash 算法（64-bit 差值哈希）

```
1. 缩放：将图片缩放到 9x8 像素
2. 灰度：转灰度图（L = R*0.299 + G*0.587 + B*0.114）
3. 计算差值：相邻像素比较（左 > 右 → 1，左 ≤ 右 → 0）
4. 生成 64-bit 哈希（8 行 × 8 列 = 64 位）
```

### 4.2 指纹库构建流程

```javascript
// 一次性构建（开发时执行，生成 fingerprints.json）
async function buildFingerprint(imagePath) {
  const img = await loadImage(imagePath);
  const canvas = document.createElement('canvas');
  canvas.width = 9; canvas.height = 8;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, 9, 8);
  const data = ctx.getImageData(0, 0, 9, 8).data;
  
  // 转灰度
  const gray = [];
  for (let i = 0; i < data.length; i += 4) {
    gray.push(0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2]);
  }
  
  // 计算 dHash
  let hash = '';
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const left = gray[y * 9 + x];
      const right = gray[y * 9 + x + 1];
      hash += left > right ? '1' : '0';
    }
  }
  
  return hash; // 64-bit 二进制字符串
}
```

### 4.3 比对算法（汉明距离）

```javascript
function hammingDistance(hash1, hash2) {
  let dist = 0;
  for (let i = 0; i < 64; i++) {
    if (hash1[i] !== hash2[i]) dist++;
  }
  return dist;
}

function findBestMatch(targetHash, fingerprintDb, threshold = 10) {
  let best = null;
  let bestDist = Infinity;
  for (const fp of fingerprintDb) {
    const dist = hammingDistance(targetHash, fp.hash);
    if (dist < bestDist) {
      bestDist = dist;
      best = fp;
    }
  }
  return bestDist <= threshold ? best : null;
}
```

### 4.4 阈值设定

| 阈值 | 含义 | 体验 |
|------|------|------|
| 5 | 非常严格 | 几乎只在"完美角度+光线"下能识别 |
| 10 | 标准（推荐） | 平衡识别率和误识率 |
| 15 | 宽松 | 容易识别，但可能误识其他武将 |
| 20 | 太宽松 | 不推荐 |

### 4.5 识别性能

- 单张图 dHash 计算：< 5ms（Canvas 9x8 极小）
- 37 张库比对：< 2ms（37 × 64 位比较）
- **总识别延迟：< 10ms**（不含摄像头取帧）

### 4.6 摄像头取帧策略

- 每 200ms 取一帧（5 FPS）—— 平衡识别率和性能
- 使用 OffscreenCanvas 在 worker 中计算（不阻塞主线程）
- 命中后停止识别，直到当前武将"离开画面"（避免重复触发）

---

## 5. 音频播放

### 5.1 文件命名规范

```
{NNNN}{type}_{slug}.mp3
- NNNN = 4 位数字编号（0001-9999）
- type = skill1 | skill2 | skill3 | die
- slug = 武将拼音（与 NDEF 标签一致）
```

### 5.2 MP3 文件清单（148 个）

从 `audio-source/` 转换生成。构建脚本：
```bash
# 伪代码：扫描 audio-source/，生成 app/audio/
for each (武将 N):
  for each 段 (skill1/2/3, die):
    if 文件夹非空:
      for each mp3 file:
        生成 {NNNN}{type}_{slug}.mp3
```

### 5.3 音频播放 API

```javascript
class AudioPlayer {
  constructor() {
    this.cache = new Map(); // key: 文件路径，value: Audio 对象
  }
  
  async play(filePath) {
    // 停止正在播放的
    this.stopAll();
    
    let audio = this.cache.get(filePath);
    if (!audio) {
      audio = new Audio(filePath);
      audio.addEventListener('ended', () => {
        this.cache.delete(filePath);
      });
      this.cache.set(filePath, audio);
    }
    
    audio.currentTime = 0;
    await audio.play();
  }
  
  stopAll() {
    for (const audio of this.cache.values()) {
      audio.pause();
      audio.currentTime = 0;
    }
    this.cache.clear();
  }
}
```

### 5.4 触发逻辑

```
按键 1 (技能1) → play(mp3_skill1)
按键 2 (技能2) → play(mp3_skill2) — 仅当 has_skill2
按键 3 (技能3) → play(mp3_skill3) — 仅当 has_skill3
按键 4 (阵亡)  → play(mp3_die)   — 仅当 has_die
```

---

## 6. UI 设计（v3 三国风）

### 6.1 屏幕布局（竖屏 375x812）

```
┌──────────────────────────────────────┐
│ 【三國殺】                  [●已识别]│  ← 状态栏（高度 32px）
├──────────────────────────────────────┤
│                                      │
│         ╔═══════════════╗            │
│         ║   关 羽        ║            │  ← 武将卡区（约 280px）
│         ║   蜀 · SHU     ║            │
│         ║     ⚔          ║            │
│         ║  武圣 · 武神    ║            │
│         ╚═══════════════╝            │
│                                      │
│  [✓ 已识别]   关 羽  SHU·4HP  ♥♥♥♥  │  ← 状态行（约 60px）
├──────────────────────────────────────┤
│  [ 技 能 一 ] [ 技 能 二 ]            │  ← 4 按钮区（约 180px）
│  [ 技 能 三 ] [ 阵   亡 ]            │
└──────────────────────────────────────┘
```

### 6.2 设计 token

```css
:root {
  /* 主色调 */
  --color-bg: #2a0a0a;
  --color-bg-light: #4a1010;
  --color-gold: #d4a574;
  --color-gold-dark: #8b6914;
  --color-blood: #d86060;
  --color-text: #f0e0c0;
  --color-text-muted: #888;
  
  /* 字体 */
  --font-display: "STKaiti", "KaiTi", "楷体", serif;
  --font-body: -apple-system, "PingFang SC", sans-serif;
  
  /* 阴影 */
  --shadow-card: 0 8px 30px rgba(0,0,0,0.6),
                 inset 0 0 30px rgba(212, 165, 116, 0.1);
}
```

### 6.3 交互状态

| 状态 | UI 表现 |
|------|--------|
| **未识别** | 武将卡占位符（"?"），4 按钮禁用 |
| **已识别** | 显示真实武将卡 + 名称 + 血量 + 技能标签，4 按钮启用 |
| **播放中** | 按钮高亮（背景变金色） |
| **识别失败** | 弹出"手动选择武将"列表（37 项） |

---

## 7. 离线存储（Service Worker）

### 7.1 缓存策略

**Cache-First**（缓存优先）：所有资源优先从 Cache Storage 取，取不到再走网络。

### 7.2 资源清单

```
app-shell:
  - /                  (index.html)
  - /css/style.css
  - /js/app.js
  - /js/recognition.js
  - /js/audio.js
  - /js/ui.js
  - /manifest.json
  - /icons/icon-192.png
  - /icons/icon-512.png

static-assets:
  - /audio/*.mp3       (148 个文件)
  - /cardread.mp3      (1 个文件)
  - /fingerprints.json  (1 个文件)
```

### 7.3 Service Worker 实现

```javascript
// sw.js
const CACHE_NAME = 'sgs-voice-app-v1';
const ASSETS = [
  '/', '/css/style.css', '/js/app.js',
  // ... 全部静态资源
  // /audio/*.mp3（动态添加）
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then(cached => cached || fetch(event.request))
  );
});
```

### 7.4 首次安装流程

```
1. 用户浏览器访问 https://<domain>/ 或 file:// 路径
2. 浏览器下载 index.html → 注册 Service Worker
3. Service Worker install → 缓存 app-shell
4. 应用启动 → 逐个 fetch /audio/*.mp3 → 加入缓存
5. 显示"首次加载中 (148/148)..."
6. 加载完成 → 提示"添加到主屏幕"
7. 之后启动：完全离线，秒开
```

---

## 8. 识别入库流程

### 8.1 指纹库构建（一次性，开发时执行）

```bash
# 在 Node.js 或浏览器中执行 build-fingerprints.js
node build-fingerprints.js

# 输出：app/fingerprints.json
[
  {
    "slug": "liubei",
    "name": "刘备",
    "faction": "蜀",
    "hp": 4,
    "hash": "1010101010101010..."  // 64-bit dHash
  },
  // ... 共 37 个
]
```

### 8.2 识别匹配流程（运行时）

```
1. 用户开启 App → 摄像头启动
2. 每 200ms 取一帧
3. 预处理 → dHash 计算（< 10ms）
4. 比对指纹库（37 张，< 2ms）
5. 命中（汉明距离 ≤ 10）→ 显示武将
6. 未命中 → 等待下一帧 / 用户手动选
```

### 8.3 手动选武将（兜底）

```
识别失败时 → 弹出全屏列表（37 个武将）
  按拼音首字母分组 (A-Z)
  每项显示：武将名 + 阵营 + 血量
  点击 → 立即显示该武将
```

---

## 9. 使用流程

### 9.1 首次使用

```
1. 浏览器访问 App URL（开发时为本地 file:// 或 localhost）
2. 浏览器请求摄像头权限 → 允许
3. 显示"加载资源中 (X/148)..."
4. 加载完成 → 显示 v3 风格 UI
5. 提示"添加到主屏幕"（iOS Safari / Android Chrome）
6. 添加后像原生 App 一样使用
```

### 9.2 游戏时使用

```
1. 打开 App（秒开，离线）
2. 摄像头对准武将卡
3. 自动识别（< 1 秒）
4. 屏幕显示武将信息 + 4 按钮启用
5. 按技能1/2/3/阵亡 → 播放对应语音
6. 换武将时，移开旧卡，对准新卡
```

### 9.3 识别失败的兜底

```
1. 摄像头对不准 / 光线差 / 角度大
2. App 显示"未识别"
3. 点"手动选择"按钮
4. 弹出 37 武将列表
5. 点击目标武将 → 立即识别成功
```

---

## 10. 项目交付清单

### 10.1 文件清单

```
E:/project/sgs-voice-app/
├── app/
│   ├── index.html                      (主入口)
│   ├── manifest.json                   (PWA 清单)
│   ├── sw.js                           (Service Worker)
│   ├── css/style.css                   (v3 三国风样式)
│   ├── js/app.js                       (主逻辑)
│   ├── js/recognition.js               (图像识别)
│   ├── js/audio.js                     (音频播放)
│   ├── js/ui.js                        (UI 渲染)
│   ├── icons/icon-192.png
│   ├── icons/icon-512.png
│   ├── audio/                          (148 个 MP3)
│   ├── cardread.mp3                    (1 个反馈音)
│   └── fingerprints.json               (37 张图指纹)
├── scripts/
│   └── build.py                        (构建脚本：从 audio-source 复制并重命名 MP3)
├── design/
│   └── 2026-07-19-sgs-voice-app-design.md (本文件)
└── README.md                           (使用说明)
```

### 10.2 测试清单

- [ ] 摄像头权限请求
- [ ] 37 张图指纹构建
- [ ] 37 武将 dHash 命中测试（每张图至少测 1 次）
- [ ] 手动选武将功能
- [ ] 4 按钮播放音频
- [ ] 无该武将阵亡语音时静默
- [ ] Service Worker 缓存全部资源
- [ ] 离线启动可用
- [ ] PWA 添加到主屏幕
- [ ] iOS Safari / Android Chrome 兼容

---

## 11. 风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| 摄像头权限被拒 | 用户无法识别 | 显示"请手动选择"提示，列出 37 武将 |
| 光线不足/反光 | 识别率低 | 提示"调整光线"，可手动选 |
| 卡片倾斜 > 30° | 识别失败 | 提示"请正面朝上"，可手动选 |
| MP3 文件加载慢 | 首启等很久 | 显示进度条 X/148 |
| iOS Safari 限制 | Service Worker 受限 | 引导用户添加到主屏幕（解决） |
| 武将图片换版 | 旧指纹失效 | 用户可手动更新 fingerprints.json |
| 风包阵亡语音缺 | 按键静默 | 静默不报错（已设计） |

---

## 12. 后续扩展（v2.0）

- [ ] 支持横屏模式
- [ ] 支持音量调节
- [ ] 支持武将扩展（标准包 108 个 + SP）
- [ ] 支持每张武将拍多张指纹（多角度）
- [ ] 支持游戏回放（按键历史）
- [ ] 支持 WebRTC 多人联机
- [ ] 支持微信小程序版本

---

## 13. 决策记录

| 日期 | 决策 | 选项 | 理由 |
|------|------|------|------|
| 2026-07-19 | 识别方案 C + D 兜底 | A/B/C/D | C 智能、D 兜底，体验最稳 |
| 2026-07-19 | UI 风格 v3 三国风 | v1/v2/v3 | 主人选择，最贴合三国杀主题 |
| 2026-07-19 | 音频播放 A | A/B/C/D | 主人选择，最简单 |
| 2026-07-19 | 离线存储 A (Cache Storage) | A/B/C/D | 主人选择，最简单方案 |
| 2026-07-19 | 发布形式 PWA | A/B/C/D | 主人选择，跨平台最佳 |
| 2026-07-19 | 武将图片由主人提供 | A/B/C/D | 主人选择 B，最准 |
| 2026-07-19 | 风小乔文件夹修正 | A/B | 主人选择 B，技能顺序对齐 |
| 2026-07-19 | 魏延阵亡静默 | A/B/C/D | 主人未补，自动降级 |
| 2026-07-19 | 语音包 148 个 MP3 | 完整 | 主人已提供（含风包 35 个） |

---

## 14. 附录

### 14.1 文件命名规范总览

| 类别 | 命名规则 | 示例 |
|------|---------|------|
| 武将图片 | `{slug}-1.jpg` | `guanyu-1.jpg` |
| MP3 文件 | `{NNNN}{type}_{slug}.mp3` | `0005skill1_guanyu.mp3` |
| 公共反馈音 | `cardread.mp3` | `cardread.mp3` |
| 武将清单 | `generals.js` | 内嵌在 app.js 中 |
| 指纹库 | `fingerprints.json` | `[{"slug":"guanyu","hash":"1010..."}]` |

### 14.2 dHash 算法参考

- 论文：http://www.hackerfactor.com/blog/index.php?/archives/432-Looks-Like-It.html
- 库：`image-hash` (npm) 或自实现（约 30 行代码）

### 14.3 PWA 参考

- MDN PWA 指南
- manifest.json 规范
- Service Worker API

---

**文档结束。版本 v1.0。请主人审核。**
