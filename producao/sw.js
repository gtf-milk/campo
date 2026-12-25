// Guarda o app no celular para abrir sem internet (Produção diária ou Trato e Estoque).
const PRE = 'leite-', VERSION = PRE + '20261225-1801';
const ARQS = [
"/campo/producao/",
"/campo/producao/app.js",
"/campo/producao/custos.js",
"/campo/producao/estoque.js",
"/campo/producao/fonts/bitter-latin-700-normal.woff2",
"/campo/producao/fonts/bitter-latin-800-normal.woff2",
"/campo/producao/gasto-dia.js",
"/campo/producao/historico-tratos.js",
"/campo/producao/icons/apple-touch-icon.png",
"/campo/producao/icons/favicon-48.png",
"/campo/producao/icons/icon-192.png",
"/campo/producao/icons/icon-512.png",
"/campo/producao/icons/icon-maskable-512.png",
"/campo/producao/index.html",
"/campo/producao/manifest.webmanifest",
"/campo/producao/modo.js",
"/campo/producao/nuvem.js",
"/campo/producao/planilha.js",
"/campo/producao/pos-baixa.js",
"/campo/producao/precos-padrao.js",
"/campo/producao/relatorio-sobras.js",
"/campo/producao/semente.js",
"/campo/producao/sobras-xlsx.js",
"/campo/producao/trato-padrao.js",
"/campo/producao/vendor/exceljs.min.js",
"/campo/producao/vendor/firebase.js",
"/campo/producao/vendor/jspdf.umd.min.js",
"/campo/producao/vendor/xlsx.full.min.js"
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
