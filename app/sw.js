// sw.js - Service Worker (cache-all offline)
const CACHE_NAME = 'sgs-voice-app-v7';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './fingerprints.json',
  './cardread.mp3',
  './css/style.css',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/app.js',
  './js/generals.js',
  './js/dhash.js',
  './js/audio.js',
  './js/ui.js',
];

const AUDIO_FILES = [
  "./audio/0001skill1_liubei-1.mp3",
  "./audio/0001skill1_liubei-2.mp3",
  "./audio/0002skill2_liubei-1.mp3",
  "./audio/0002skill2_liubei-2.mp3",
  "./audio/0004die_liubei-1.mp3",
  "./audio/0005skill1_guanyu-1.mp3",
  "./audio/0005skill1_guanyu-2.mp3",
  "./audio/0008die_guanyu-1.mp3",
  "./audio/0009skill1_zhangfei-1.mp3",
  "./audio/0009skill1_zhangfei-2.mp3",
  "./audio/0012die_zhangfei-1.mp3",
  "./audio/0013skill1_zhugeliang-1.mp3",
  "./audio/0013skill1_zhugeliang-2.mp3",
  "./audio/0014skill2_zhugeliang-1.mp3",
  "./audio/0014skill2_zhugeliang-2.mp3",
  "./audio/0016die_zhugeliang-1.mp3",
  "./audio/0017skill1_zhaoyun-1.mp3",
  "./audio/0017skill1_zhaoyun-2.mp3",
  "./audio/0020die_zhaoyun-1.mp3",
  "./audio/0021skill1_machao-1.mp3",
  "./audio/0021skill1_machao-2.mp3",
  "./audio/0024die_machao-1.mp3",
  "./audio/0025skill1_huangyueying-1.mp3",
  "./audio/0025skill1_huangyueying-2.mp3",
  "./audio/0028die_huangyueying-1.mp3",
  "./audio/0029skill1_sunquan-1.mp3",
  "./audio/0029skill1_sunquan-2.mp3",
  "./audio/0030skill2_sunquan-1.mp3",
  "./audio/0030skill2_sunquan-2.mp3",
  "./audio/0032die_sunquan-1.mp3",
  "./audio/0033skill1_ganning-1.mp3",
  "./audio/0033skill1_ganning-2.mp3",
  "./audio/0036die_ganning-1.mp3",
  "./audio/0037skill1_lvmeng-1.mp3",
  "./audio/0037skill1_lvmeng-2.mp3",
  "./audio/0040die_lvmeng-1.mp3",
  "./audio/0041skill1_huanggai-1.mp3",
  "./audio/0041skill1_huanggai-2.mp3",
  "./audio/0044die_huanggai-1.mp3",
  "./audio/0045skill1_zhouyu-1.mp3",
  "./audio/0045skill1_zhouyu-2.mp3",
  "./audio/0046skill2_zhouyu-1.mp3",
  "./audio/0046skill2_zhouyu-2.mp3",
  "./audio/0048die_zhouyu-1.mp3",
  "./audio/0049skill1_daqiao-1.mp3",
  "./audio/0049skill1_daqiao-2.mp3",
  "./audio/0050skill2_daqiao-1.mp3",
  "./audio/0050skill2_daqiao-2.mp3",
  "./audio/0052die_daqiao-1.mp3",
  "./audio/0053skill1_luxun-1.mp3",
  "./audio/0053skill1_luxun-2.mp3",
  "./audio/0054skill2_luxun-1.mp3",
  "./audio/0054skill2_luxun-2.mp3",
  "./audio/0056die_luxun-1.mp3",
  "./audio/0057skill1_caocao-1.mp3",
  "./audio/0057skill1_caocao-2.mp3",
  "./audio/0058skill2_caocao-1.mp3",
  "./audio/0058skill2_caocao-2.mp3",
  "./audio/0060die_caocao-1.mp3",
  "./audio/0061skill1_simayi-1.mp3",
  "./audio/0061skill1_simayi-2.mp3",
  "./audio/0062skill2_simayi-1.mp3",
  "./audio/0062skill2_simayi-2.mp3",
  "./audio/0064die_simayi-1.mp3",
  "./audio/0065skill1_xiahoudun-1.mp3",
  "./audio/0065skill1_xiahoudun-2.mp3",
  "./audio/0068die_xiahoudun-1.mp3",
  "./audio/0069skill1_zhangliao-1.mp3",
  "./audio/0069skill1_zhangliao-2.mp3",
  "./audio/0072die_zhangliao-1.mp3",
  "./audio/0073skill1_xuchu-1.mp3",
  "./audio/0073skill1_xuchu-2.mp3",
  "./audio/0076die_xuchu-1.mp3",
  "./audio/0077skill1_guojia-1.mp3",
  "./audio/0077skill1_guojia-2.mp3",
  "./audio/0078skill2_guojia-1.mp3",
  "./audio/0078skill2_guojia-2.mp3",
  "./audio/0080die_guojia-1.mp3",
  "./audio/0081skill1_zhenji-1.mp3",
  "./audio/0081skill1_zhenji-2.mp3",
  "./audio/0082skill2_zhenji-1.mp3",
  "./audio/0082skill2_zhenji-2.mp3",
  "./audio/0084die_zhenji-1.mp3",
  "./audio/0085skill1_huatuo-1.mp3",
  "./audio/0085skill1_huatuo-2.mp3",
  "./audio/0086skill2_huatuo-1.mp3",
  "./audio/0086skill2_huatuo-2.mp3",
  "./audio/0088die_huatuo-1.mp3",
  "./audio/0089skill1_lvbu-1.mp3",
  "./audio/0089skill1_lvbu-2.mp3",
  "./audio/0092die_lvbu-1.mp3",
  "./audio/0093skill1_diaochan-1.mp3",
  "./audio/0093skill1_diaochan-2.mp3",
  "./audio/0094skill2_diaochan-1.mp3",
  "./audio/0094skill2_diaochan-2.mp3",
  "./audio/0096die_diaochan-1.mp3",
  "./audio/0097skill1_sunshangxiang-1.mp3",
  "./audio/0097skill1_sunshangxiang-2.mp3",
  "./audio/0098skill2_sunshangxiang-1.mp3",
  "./audio/0098skill2_sunshangxiang-2.mp3",
  "./audio/0100die_sunshangxiang-1.mp3",
  "./audio/0101skill1_huaxiong-1.mp3",
  "./audio/0101skill1_huaxiong-2.mp3",
  "./audio/0104die_huaxiong-1.mp3",
  "./audio/0105skill1_yuanshu-1.mp3",
  "./audio/0105skill1_yuanshu-2.mp3",
  "./audio/0106skill2_yuanshu-1.mp3",
  "./audio/0106skill2_yuanshu-2.mp3",
  "./audio/0108die_yuanshu-1.mp3",
  "./audio/0109skill1_feng-xiahouyuan-1.mp3",
  "./audio/0109skill1_feng-xiahouyuan-2.mp3",
  "./audio/0112die_feng-xiahouyuan-1.mp3",
  "./audio/0113skill1_feng-caoren-1.mp3",
  "./audio/0113skill1_feng-caoren-2.mp3",
  "./audio/0116die_feng-caoren-1.mp3",
  "./audio/0117skill1_feng-huangzhong-1.mp3",
  "./audio/0117skill1_feng-huangzhong-2.mp3",
  "./audio/0120die_feng-huangzhong-1.mp3",
  "./audio/0121skill1_feng-weiyan-1.mp3",
  "./audio/0121skill1_feng-weiyan-2.mp3",
  "./audio/0125skill1_feng-xiaoqiao-1.mp3",
  "./audio/0126skill2_feng-xiaoqiao-1.mp3",
  "./audio/0126skill2_feng-xiaoqiao-2.mp3",
  "./audio/0127die_feng-xiaoqiao-1.mp3",
  "./audio/0129skill1_feng-zhoutai-1.mp3",
  "./audio/0129skill1_feng-zhoutai-2.mp3",
  "./audio/0132die_feng-zhoutai-1.mp3",
  "./audio/0133skill1_feng-zhangjiao-1.mp3",
  "./audio/0133skill1_feng-zhangjiao-2.mp3",
  "./audio/0134skill2_feng-zhangjiao-1.mp3",
  "./audio/0134skill2_feng-zhangjiao-2.mp3",
  "./audio/0135skill3_feng-zhangjiao-1.mp3",
  "./audio/0135skill3_feng-zhangjiao-2.mp3",
  "./audio/0136die_feng-zhangjiao-1.mp3",
  "./audio/0137skill1_feng-yuji-1.mp3",
  "./audio/0137skill1_feng-yuji-2.mp3",
  "./audio/0140die_feng-yuji-1.mp3",
  "./audio/0141skill1_feng-shenguangyu-1.mp3",
  "./audio/0141skill1_feng-shenguangyu-2.mp3",
  "./audio/0142skill2_feng-shenguangyu-1.mp3",
  "./audio/0142skill2_feng-shenguangyu-2.mp3",
  "./audio/0144die_feng-shenguangyu-1.mp3",
  "./audio/0145skill1_feng-shenglvmeng-1.mp3",
  "./audio/0145skill1_feng-shenglvmeng-2.mp3",
  "./audio/0146skill2_feng-shenglvmeng-1.mp3",
  "./audio/0146skill2_feng-shenglvmeng-2.mp3",
  "./audio/0148die_feng-shenglvmeng-1.mp3",
];

const CARD_FILES = [
  "./cards/banner.jpg",
  "./cards/caocao.jpg",
  "./cards/daqiao.jpg",
  "./cards/diaochan.jpg",
  "./cards/feng-caoren.jpg",
  "./cards/feng-huangzhong.jpg",
  "./cards/feng-shenglvmeng.jpg",
  "./cards/feng-shenguangyu.jpg",
  "./cards/feng-weiyan.jpg",
  "./cards/feng-xiahouyuan.jpg",
  "./cards/feng-xiaoqiao.jpg",
  "./cards/feng-yuji.jpg",
  "./cards/feng-zhangjiao.jpg",
  "./cards/feng-zhoutai.jpg",
  "./cards/ganning.jpg",
  "./cards/guanyu.jpg",
  "./cards/guojia.jpg",
  "./cards/huanggai.jpg",
  "./cards/huangyueying.jpg",
  "./cards/huatuo.jpg",
  "./cards/huaxiong.jpg",
  "./cards/liubei.jpg",
  "./cards/luxun.jpg",
  "./cards/lvbu.jpg",
  "./cards/lvmeng.jpg",
  "./cards/machao.jpg",
  "./cards/simayi.jpg",
  "./cards/sunquan.jpg",
  "./cards/sunshangxiang.jpg",
  "./cards/xiahoudun.jpg",
  "./cards/xuchu.jpg",
  "./cards/yuanshu.jpg",
  "./cards/zhangfei.jpg",
  "./cards/zhangliao.jpg",
  "./cards/zhaoyun.jpg",
  "./cards/zhenji.jpg",
  "./cards/zhouyu.jpg",
  "./cards/zhugeliang.jpg",
];

const PRECACHE = [...APP_SHELL, ...AUDIO_FILES, ...CARD_FILES];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return resp;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});
