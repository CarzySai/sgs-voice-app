// sw.js - Service Worker（缓存所有资源实现离线）
const CACHE_NAME = 'sgs-voice-app-v6';
const APP_SHELL = [
  './',
  './manifest.json',
  './fingerprints.json',
  './cardread.mp3',
  './css/style.css',
  './js/app.js',
  './js/generals.js',
  './js/dhash.js',
  './js/audio.js',
  './js/ui.js',
  './js/app.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

// 临时禁用 SW
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))))
      .then(() => self.clients.matchAll())
      .then(clients => clients.forEach(c => c.navigate(c.url)))
  );
});
