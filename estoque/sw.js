// Guarda o app no celular para abrir sem internet (Produção diária ou Trato e Estoque).
const PRE = 'trest-', VERSION = PRE + '20261224-0947';
const ARQS = [
"/campo/estoque/",
"/campo/estoque/app.js",
"/campo/estoque/custos.js",
"/campo/estoque/estoque.js",
"/campo/estoque/fonts/bitter-latin-700-normal.woff2",
"/campo/estoque/fonts/bitter-latin-800-normal.woff2",
"/campo/estoque/gasto-dia.js",
"/campo/estoque/historico-tratos.js",
"/campo/estoque/icons/apple-touch-icon.png",
"/campo/estoque/icons/favicon-48.png",
"/campo/estoque/icons/icon-192.png",
"/campo/estoque/icons/icon-512.png",
"/campo/estoque/icons/icon-maskable-512.png",
"/campo/estoque/index.html",
"/campo/estoque/manifest.webmanifest",
"/campo/estoque/modo.js",
"/campo/estoque/nuvem.js",
"/campo/estoque/planilha.js",
"/campo/estoque/pos-baixa.js",
"/campo/estoque/precos-padrao.js",
"/campo/estoque/relatorio-sobras.js",
"/campo/estoque/semente.js",
"/campo/estoque/sobras-xlsx.js",
"/campo/estoque/trato-padrao.js",
"/campo/estoque/vendor/exceljs.min.js",
"/campo/estoque/vendor/firebase.js",
"/campo/estoque/vendor/jspdf.umd.min.js",
"/campo/estoque/vendor/xlsx.full.min.js"
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARQS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith(PRE) || (PRE === 'leite-' && k.startsWith('prod-'))) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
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
