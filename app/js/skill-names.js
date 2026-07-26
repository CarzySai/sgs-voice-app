// skill-names.js - 武将技能名映射
// 注意：只在 generals.js 中 has_skill 为 true 的位置填名字
// 否则会出现"按钮有名字但按了没声音"的体验问题
const SKILL_NAMES = {
  // ===== 标准包 - 蜀 =====
  'liubei':           { 1: '仁德',  2: '激将' },
  'guanyu':           { 1: '武圣' },
  'zhangfei':         { 1: '咆哮' },
  'zhugeliang':       { 1: '观星',  2: '空城' },
  'zhaoyun':          { 1: '龙胆' },
  'machao':           { 1: '铁骑',  2: '马术' },
  'huangyueying':     { 1: '集智',  2: '奇才' },

  // ===== 标准包 - 吴 =====
  'sunquan':          { 1: '制衡',  2: '救援' },
  'ganning':          { 1: '奇袭' },
  'lvmeng':           { 1: '克己' },
  'huanggai':         { 1: '苦肉' },
  'zhouyu':           { 1: '英姿',  2: '反间' },
  'daqiao':           { 1: '天香',  2: '流离' },
  'luxun':            { 1: '谦逊',  2: '连营' },
  'sunshangxiang':    { 1: '枭姬',  2: '结姻' },

  // ===== 标准包 - 魏 =====
  'caocao':           { 1: '奸雄',  2: '护驾' },
  'simayi':           { 1: '反馈',  2: '鬼才' },
  'xiahoudun':        { 1: '刚烈' },
  'zhangliao':        { 1: '突袭' },
  'xuchu':            { 1: '裸衣' },
  'guojia':           { 1: '天妒',  2: '遗计' },
  'zhenji':           { 1: '倾国',  2: '洛神' },
  // 华佗 → 群（在下面）

  // ===== 标准包 - 群 =====
  'lvbu':             { 1: '无双' },
  'diaochan':         { 1: '闭月',  2: '离间' },
  'huatuo':           { 1: '急救',  2: '青囊' },          // 移到群
  'huaxiong':         { 1: '耀武' },
  'yuanshu':          { 1: '妄尊',  2: '同疾' },

  // ===== 风包 =====
  'feng-xiahouyuan':  { 1: '神速' },
  'feng-caoren':      { 1: '据守' },
  'feng-huangzhong':  { 1: '烈弓' },
  'feng-weiyan':      { 1: '狂骨' },
  'feng-xiaoqiao':    { 1: '红颜',  2: '天香' },
  'feng-zhoutai':     { 1: '不屈' },
  'feng-zhangjiao':   { 1: '雷击',  2: '鬼道', 3: '黄天' },
  'feng-yuji':        { 1: '蛊惑' },

  // ===== 神武将 =====
  'feng-shenguangyu': { 1: '武圣',  2: '武神' },
  'feng-shenglvmeng': { 1: '涉猎',  2: '攻心' },
};

// 取技能名（无技能则返回 "-"）
function getSkillName(slug, slot) {
  const skills = SKILL_NAMES[slug];
  if (!skills || !skills[slot]) return '-';
  return skills[slot];
}

window.getSkillName = getSkillName;
