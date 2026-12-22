/* Caderno de Campo GTF Milk: guarda o app no celular para abrir sem sinal. */
// Cada arquivo é guardado com a marca do seu conteúdo (hash). Numa versão nova, o que não mudou é copiado do que já
// está no celular e só o que mudou é baixado (direto do servidor, sem pegar cópia velha guardada pelo navegador).
const VERSION = 'gtf-campo-2026.12.22-0803';
const OCR_CACHE = 'gtf-ocr-5.1.1';
const ASSETS = [["./", "5b936db73f"], ["./app.js", "aa72c39b8f"], ["./bezerra.jpg", "c675bbbf66"], ["./chunks/chunk-2SNLK4DW.js", "dd779be6c4"], ["./chunks/chunk-E765PD3O.js", "ff7334731e"], ["./chunks/chunk-XATEI273.js", "1af68c1f6b"], ["./chunks/html2canvas-I5UL5IWN.js", "40dab81a3b"], ["./chunks/index.es-46VNOQO6.js", "c30c6aa959"], ["./chunks/jspdf.es.min-FUARO66E.js", "48ed5599c2"], ["./chunks/jspdf.plugin.autotable-3BCRFA2N.js", "264970f08d"], ["./chunks/purify-4MB3RL6V.js", "c02c555935"], ["./fonts/barlow-latin-400-normal.woff2", "81419bf5ab"], ["./fonts/barlow-latin-500-normal.woff2", "8e986e86d5"], ["./fonts/barlow-latin-600-normal.woff2", "a1e2a2d7d4"], ["./fonts/barlow-latin-700-normal.woff2", "15481e4eab"], ["./fonts/barlow-semi-condensed-latin-500-normal.woff2", "69988ca9d2"], ["./fonts/barlow-semi-condensed-latin-600-normal.woff2", "64a19a7caf"], ["./fonts/barlow-semi-condensed-latin-700-normal.woff2", "d829c77621"], ["./icons/apple-touch-icon.png", "5147d83aea"], ["./icons/favicon-48.png", "97b2c6549b"], ["./icons/icon-192.png", "0162ec0ad1"], ["./icons/icon-512.png", "81e72fb1fc"], ["./icons/icon-maskable-512.png", "b81fc843b5"], ["./index.html", "5b936db73f"], ["./lembrete-6h.ics", "cdba6ea34f"], ["./manifest.webmanifest", "320165794a"], ["./og.jpg", "94074f39de"], ["./tiles/t0_0.jpg", "bbbaceff9a"], ["./tiles/t0_1.jpg", "76406315f5"], ["./tiles/t0_2.jpg", "8395b03cc1"], ["./tiles/t0_3.jpg", "886c5bd907"], ["./tiles/t0_4.jpg", "77784facc8"], ["./tiles/t1_0.jpg", "52b6c989cc"], ["./tiles/t1_1.jpg", "15807139dc"], ["./tiles/t1_2.jpg", "501a990b1f"], ["./tiles/t1_3.jpg", "01901656ac"], ["./tiles/t1_4.jpg", "9b61872129"], ["./tiles/t2_0.jpg", "d1108e8dad"], ["./tiles/t2_1.jpg", "a04835c69f"], ["./tiles/t2_2.jpg", "a502c51a1f"], ["./tiles/t2_3.jpg", "d24a2479c0"], ["./tiles/t2_4.jpg", "a0f52c676e"], ["./tiles/t3_0.jpg", "462a00b9e6"], ["./tiles/t3_1.jpg", "9aae9fe56e"], ["./tiles/t3_2.jpg", "ca3d9d2be0"], ["./tiles/t3_3.jpg", "b7019c8bf3"], ["./tiles/t3_4.jpg", "c731a4bc52"], ["./tiles_dr/d11_1.jpg", "2d7b799c50"], ["./tiles_dr/d11_2.jpg", "acc40c6285"], ["./tiles_dr/d11_6.jpg", "8e76a928ac"], ["./tiles_dr/d11_7.jpg", "60d79e797c"], ["./tiles_dr/d12_1.jpg", "6cf32fbfd0"], ["./tiles_dr/d12_10.jpg", "ccdd85974b"], ["./tiles_dr/d12_2.jpg", "aa86389d7d"], ["./tiles_dr/d12_3.jpg", "84c8b91e75"], ["./tiles_dr/d12_4.jpg", "65198ff4bd"], ["./tiles_dr/d12_5.jpg", "591a3466de"], ["./tiles_dr/d12_6.jpg", "30908ffde5"], ["./tiles_dr/d12_7.jpg", "d8ab2be2ba"], ["./tiles_dr/d12_8.jpg", "4e33af0892"], ["./tiles_dr/d12_9.jpg", "89e72bdf04"], ["./tiles_dr/d13_0.jpg", "1fb5f91c6e"], ["./tiles_dr/d13_1.jpg", "c63720ed0c"], ["./tiles_dr/d13_10.jpg", "e1bd007028"], ["./tiles_dr/d13_2.jpg", "42c7bc62f7"], ["./tiles_dr/d13_3.jpg", "eb7560311b"], ["./tiles_dr/d13_4.jpg", "9e79ed1ac7"], ["./tiles_dr/d13_5.jpg", "48d2247717"], ["./tiles_dr/d13_6.jpg", "b8e0e2a031"], ["./tiles_dr/d13_7.jpg", "43bcc40803"], ["./tiles_dr/d13_8.jpg", "0c9485cf39"], ["./tiles_dr/d13_9.jpg", "0d86b00c93"], ["./tiles_dr/d14_0.jpg", "ad6fdb7d4a"], ["./tiles_dr/d14_1.jpg", "bb91190ff8"], ["./tiles_dr/d14_10.jpg", "4fac97253a"], ["./tiles_dr/d14_2.jpg", "60c57f8c47"], ["./tiles_dr/d14_3.jpg", "e61201b23c"], ["./tiles_dr/d14_4.jpg", "c90d03e3e0"], ["./tiles_dr/d14_5.jpg", "f58c030b4c"], ["./tiles_dr/d14_6.jpg", "efeb43ce6f"], ["./tiles_dr/d14_7.jpg", "5315085985"], ["./tiles_dr/d14_8.jpg", "0e9bb63725"], ["./tiles_dr/d14_9.jpg", "c710aa2c57"], ["./tiles_dr/d15_1.jpg", "c562644228"], ["./tiles_dr/d15_10.jpg", "546f60571a"], ["./tiles_dr/d15_2.jpg", "5c4183db6a"], ["./tiles_dr/d15_3.jpg", "b3cb1aa7bb"], ["./tiles_dr/d15_4.jpg", "e72e3350f0"], ["./tiles_dr/d15_5.jpg", "8f51682728"], ["./tiles_dr/d15_6.jpg", "77be227994"], ["./tiles_dr/d15_7.jpg", "680fd42fc0"], ["./tiles_dr/d15_8.jpg", "8828bcec42"], ["./tiles_dr/d15_9.jpg", "5e61947b47"], ["./tiles_dr/d16_1.jpg", "ee5f1472e4"], ["./tiles_dr/d16_10.jpg", "8e6ed78a61"], ["./tiles_dr/d16_2.jpg", "17b08eaf66"], ["./tiles_dr/d16_3.jpg", "a625b04def"], ["./tiles_dr/d16_4.jpg", "7bf27b8227"], ["./tiles_dr/d16_5.jpg", "3044fb28fa"], ["./tiles_dr/d16_6.jpg", "b2be1016cb"], ["./tiles_dr/d16_7.jpg", "74a9d97104"], ["./tiles_dr/d16_8.jpg", "cc77642bd7"], ["./tiles_dr/d16_9.jpg", "4f43e8a6d9"], ["./tiles_dr/d17_10.jpg", "d4c1aa1220"], ["./tiles_dr/d17_2.jpg", "2a3f318166"], ["./tiles_dr/d17_3.jpg", "37be995ddf"], ["./tiles_dr/d17_4.jpg", "7bb8c922a6"], ["./tiles_dr/d17_5.jpg", "d8f6b6ff4b"], ["./tiles_dr/d17_6.jpg", "1f62a11146"], ["./tiles_dr/d17_7.jpg", "e1dc4554d1"], ["./tiles_dr/d17_8.jpg", "a864c7c00c"], ["./tiles_dr/d17_9.jpg", "3d03e195a4"], ["./tiles_dr/d18_10.jpg", "c491c37aa2"], ["./tiles_dr/d18_6.jpg", "8aa8528bc3"], ["./tiles_dr/d18_7.jpg", "bacda499c9"], ["./tiles_dr/d18_8.jpg", "5b9a3ab102"], ["./tiles_dr/d18_9.jpg", "74b713d1d8"], ["./tiles_hi/h1_6.jpg", "63dc19bf58"], ["./tiles_hi/h5_0.jpg", "ee94f13c59"], ["./tiles_hi/h5_1.jpg", "8b5c0056bf"], ["./tiles_hi/h5_3.jpg", "5f03b80cff"], ["./tiles_hi/h5_4.jpg", "260ff3639a"], ["./tiles_hi/h5_5.jpg", "08f4a0f966"], ["./tiles_hi/h5_6.jpg", "b95bc678bf"], ["./tiles_hi/h6_0.jpg", "e99546482e"], ["./tiles_hi/h6_1.jpg", "d7e64fbce0"], ["./tiles_hi/h6_2.jpg", "662e9ff721"], ["./tiles_hi/h6_3.jpg", "800bd15f11"], ["./tiles_hi/h6_4.jpg", "5f46492049"], ["./tiles_hi/h6_5.jpg", "763edf1415"], ["./tiles_hi/h6_6.jpg", "99124597ea"], ["./tiles_hi/h7_0.jpg", "06e151574a"], ["./tiles_hi/h7_1.jpg", "4e0f6893d1"], ["./tiles_hi/h7_2.jpg", "d9bfa58d29"], ["./tiles_hi/h7_3.jpg", "3fd080d1c2"], ["./tiles_hi/h7_4.jpg", "2b77b196af"], ["./tiles_hi/h7_5.jpg", "2b27b30384"], ["./tiles_hi/h7_6.jpg", "1cadaeb51a"], ["./tiles_hi/h8_0.jpg", "c8f1391e18"], ["./tiles_hi/h8_1.jpg", "7b5d42eda8"], ["./tiles_hi/h8_2.jpg", "155fe72937"], ["./tiles_hi/h8_3.jpg", "22691e659a"], ["./tiles_hi/h8_4.jpg", "231ce806e7"], ["./tiles_hi/h8_5.jpg", "d7cfe096ec"], ["./tiles_hi/h9_3.jpg", "accd5e7d32"], ["./tiles_hi/h9_4.jpg", "f0b349a43b"], ["./tiles_hi/h9_5.jpg", "83258c79e4"]];
const KEY = {}; for (const [p, h] of ASSETS) KEY[new URL(p, self.location).pathname] = p + '?v=' + h;
const ESSENCIAL = p => p === './' || /\.(html|js|webmanifest)$/.test(p);
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    const old = await Promise.all((await caches.keys()).filter(k => k.startsWith('gtf-campo-') && k !== VERSION).map(k => caches.open(k)));
    const res = await Promise.allSettled(ASSETS.map(async ([p, h]) => {
      const k = p + '?v=' + h;
      if (await c.match(k)) return;
      for (const o of old) { const r = await o.match(k); if (r) { await c.put(k, r); return; } }   // não mudou: reaproveita
      const r = await fetch(p, { cache: 'reload' }); if (!r.ok) throw new Error(p); await c.put(k, r);
    }));
    const falta = ASSETS.filter((a, i) => res[i].status === 'rejected' && ESSENCIAL(a[0]));
    if (falta.length) throw new Error('não baixou: ' + falta.map(a => a[0]).join(', '));   // sem o app inteiro, fica na versão anterior e tenta de novo depois
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('gtf-campo-') && k !== VERSION) || k === 'gtf-mapa-dx-1' || k === 'gtf-mapa-dx-2' || k === 'gtf-mapa-dx-3' || k === 'gtf-mapa-dx-4' || k === 'gtf-mapa-dx-5' || k === 'gtf-mapa-dx-6' || k === 'gtf-mapa-dx-7' || k === 'gtf-mapa-dx-8').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// toque na notificação de ocorrência: abre o app (ou traz para frente se já estiver aberto)
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const c = cs.find(x => 'focus' in x); return c ? c.focus() : self.clients.openWindow('./'); }));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // o Firebase fala com a rede por conta própria
  // leitor de números do brinco: guardado na primeira vez que abre a câmera (fica entre versões; o nome muda junto com o Tesseract)
  if (url.pathname.includes('/ocr/')) {
    e.respondWith(caches.open(OCR_CACHE).then(async c => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
    return;
  }
  // fotos do drone em detalhe: baixadas quando aparecem na tela (ou pelo botão da conta) e guardadas entre versões
  if (url.pathname.includes('/tiles_dx9/')) {
    e.respondWith(caches.open('gtf-mapa-dx-9').then(async c => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
    return;
  }
  // página da agenda, arquivos de aviso, gerador de lembretes e os apps Produção e Trato (que têm o seu próprio cache) não passam por aqui
  if (/\/(agenda\.html|avisos\/|ev\/|producao\/|trato\/|estoque\/)/.test(url.pathname)) return;
  const key = req.mode === 'navigate' ? KEY[new URL('./index.html', self.location).pathname] : KEY[url.pathname];
  if (!key) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(key)).then(hit => hit || fetch(req)).catch(() => fetch(req)));
});
