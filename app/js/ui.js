// ui.js - v3 三国风 UI 渲染
const UI = {
  elements: {},

  init() {
    this.elements = {
      cardName: document.getElementById('card-name'),
      cardFaction: document.getElementById('card-faction'),
      cardPlaceholder: document.getElementById('card-placeholder'),
      cardPhoto: document.getElementById('card-photo'),
      cardBanner: document.getElementById('card-banner'),
      scanBtn: document.getElementById('scan-btn'),
      manualBtn: document.getElementById('manual-btn'),
      reselectBtn: document.getElementById('reselect-btn'),
      buttonsArea: document.getElementById('buttons-area'),
      manualModal: document.getElementById('manual-modal'),
      generalList: document.getElementById('general-list'),
      modalClose: document.getElementById('modal-close'),
      noticeModal: document.getElementById('notice-modal'),
      noticeText: document.getElementById('notice-text'),
      noticeClose: document.getElementById('notice-close'),
      loading: document.getElementById('loading'),
      btnMainSkill1: document.getElementById('btn-main-skill1'),
      btnMainSkill2: document.getElementById('btn-main-skill2'),
      btnMainSkill3: document.getElementById('btn-main-skill3'),
      btnSubSkill1: document.getElementById('btn-sub-skill1'),
      btnSubSkill2: document.getElementById('btn-sub-skill2'),
      btnSubSkill3: document.getElementById('btn-sub-skill3'),
    };

    this.elements.manualBtn.addEventListener('click', () => this.showManualPicker());
    this.elements.reselectBtn.addEventListener('click', () => App.reselect());
    this.elements.modalClose.addEventListener('click', () => this.hideManualPicker());
    this.elements.scanBtn.addEventListener('click', () => App.onScanClick());
    this.elements.noticeClose.addEventListener('click', () => this.hideNotice());
  },

  updateGeneral(general) {
    if (!general) {
      // 未识别：显示 banner 图，隐藏其他
      this.elements.cardName.textContent = '未识别';
      this.elements.cardFaction.textContent = '请放入武将卡';
      this.elements.cardPlaceholder.style.display = 'none';
      this.elements.cardPhoto.style.display = 'none';
      this.elements.cardPhoto.removeAttribute('src');
      this.elements.cardBanner.style.display = 'block';
      this.elements.scanBtn.style.display = 'inline-block';
      this.elements.manualBtn.style.display = 'inline-block';
      this.elements.reselectBtn.style.display = 'none';
      this.setButtonsEnabled(false);
      return;
    }
    // 已识别：显示武将图
    this.elements.cardName.textContent = general.name;
    this.elements.cardFaction.textContent = general.faction;
    this.elements.cardBanner.style.display = 'none';

    // 加载武将照片（如有）
    const photoUrl = `cards/${general.slug}.jpg`;
    this.elements.cardPhoto.onload = () => {
      this.elements.cardPhoto.style.display = 'block';
      this.elements.cardPlaceholder.style.display = 'none';
    };
    this.elements.cardPhoto.onerror = () => {
      this.elements.cardPhoto.style.display = 'none';
      this.elements.cardPlaceholder.style.display = 'flex';
      this.elements.cardName.textContent = general.name;
      this.elements.cardFaction.textContent = general.faction;
    };
    this.elements.cardPhoto.src = photoUrl;

    this.elements.scanBtn.style.display = 'none';
    this.elements.manualBtn.style.display = 'none';
    this.elements.reselectBtn.style.display = 'inline-block';
    this.updateButtonLabels(general);
    this.setButtonsEnabled(true);
  },

  updateButtonLabels(general) {
    // 大字显示武将技能名（无技能显示 -），小字固定显示"技能一/二/三"
    this.elements.btnMainSkill1.textContent = window.getSkillName(general.slug, 1);
    this.elements.btnSubSkill1.textContent = '技能一';
    this.elements.btnMainSkill2.textContent = window.getSkillName(general.slug, 2);
    this.elements.btnSubSkill2.textContent = '技能二';
    this.elements.btnMainSkill3.textContent = window.getSkillName(general.slug, 3);
    this.elements.btnSubSkill3.textContent = '技能三';
  },

  setButtonsEnabled(enabled) {
    const buttons = this.elements.buttonsArea.querySelectorAll('.btn');
    buttons.forEach(btn => {
      if (enabled) btn.classList.remove('disabled');
      else btn.classList.add('disabled');
    });
  },

  showManualPicker() {
    // 按 faction 分组，固定顺序
    const factionOrder = ['魏', '蜀', '吴', '群', '神'];
    const grouped = {};
    for (const g of generals) {
      if (!grouped[g.faction]) grouped[g.faction] = [];
      grouped[g.faction].push(g);
    }

    let html = '';
    const factionColors = {
      '魏': '#5b8bd6',
      '蜀': '#d63b3b',
      '吴': '#3bbf6e',
      '群': '#b87adb',
      '神': '#d4a574',
    };

    for (const faction of factionOrder) {
      if (!grouped[faction] || grouped[faction].length === 0) continue;
      html += `<div class="faction-header" style="color: ${factionColors[faction] || '#d4a574'}">${faction}</div>`;
      html += '<div class="general-grid">';
      for (const g of grouped[faction]) {
        // 判断扩展包：slug 以 feng- 开头 → 风包，否则 → 标准包
        const pack = g.slug.startsWith('feng-') ? '风包' : '标准包';
        html += `<div class="general-item" data-slug="${g.slug}">
          <div style="font-size:15px">${g.name}</div>
          <div style="font-size:10px;color:#888">${pack}</div>
        </div>`;
      }
      html += '</div>';
    }

    this.elements.generalList.innerHTML = html;

    // 绑定点击事件
    this.elements.generalList.querySelectorAll('.general-item').forEach(item => {
      item.addEventListener('click', () => {
        const slug = item.dataset.slug;
        const g = generals.find(g => g.slug === slug);
        if (g) {
          App.selectGeneral(g.id);
          this.hideManualPicker();
        }
      });
    });

    this.elements.manualModal.style.display = 'flex';
  },

  hideManualPicker() {
    this.elements.manualModal.style.display = 'none';
  },

  showNotice(text) {
    this.elements.noticeText.textContent = text;
    this.elements.noticeModal.style.display = 'flex';
  },

  hideNotice() {
    this.elements.noticeModal.style.display = 'none';
  },

  showLoading() { this.elements.loading.classList.remove('hidden'); },
  hideLoading() { this.elements.loading.classList.add('hidden'); },
};

window.UI = UI;
