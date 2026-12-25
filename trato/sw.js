// Trato GTF: guarda o app no celular para abrir sem internet.
const VERSION = 'trato-20261225-0953';
const ARQS = [
"/campo/trato/",
"/campo/trato/app.js",
"/campo/trato/envio.js",
"/campo/trato/fonts/bitter-latin-700-normal.woff2",
"/campo/trato/fonts/bitter-latin-800-normal.woff2",
"/campo/trato/gasto-dia.js",
"/campo/trato/historico-tratos.js",
"/campo/trato/icons/apple-touch-icon.png",
"/campo/trato/icons/favicon-48.png",
"/campo/trato/icons/icon-192.png",
"/campo/trato/icons/icon-512.png",
"/campo/trato/icons/icon-maskable-512.png",
"/campo/trato/index.html",
"/campo/trato/manifest.webmanifest",
"/campo/trato/pos-baixa.js",
"/campo/trato/sobras-xlsx.js",
"/campo/trato/trato-padrao.js",
"/campo/trato/vendor/exceljs.min.js",
"/campo/trato/vendor/firebase.js"
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARQS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('trato-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const base = new URL('./', self.location).pathname;
  if (!url.pathname.startsWith(base)) return;
  const chave = req.mode === 'navigate' ? base + 'index.html' : url.pathname;
  e.respondWith(caches.open(VERSION).then(c => c.match(chave, { ignoreSearch: true })).then(hit => hit || fetch(req)).catch(() => fetch(req)));
});
