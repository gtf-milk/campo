/* Caderno de Campo GTF Milk: guarda o app no celular para abrir sem sinal. */
// Cada arquivo é guardado com a marca do seu conteúdo (hash). Numa versão nova, o que não mudou é copiado do que já
// está no celular e só o que mudou é baixado (direto do servidor, sem pegar cópia velha guardada pelo navegador).
const VERSION = 'gtf-campo-2026.12.12-1231';
const OCR_CACHE = 'gtf-ocr-5.1.1';
const ASSETS = [["./", "7b8f184280"], ["./app.js", "2a93abbed4"], ["./bezerra.jpg", "c675bbbf66"], ["./chunks/chunk-2SNLK4DW.js", "dd779be6c4"], ["./chunks/chunk-E765PD3O.js", "ff7334731e"], ["./chunks/chunk-XATEI273.js", "1af68c1f6b"], ["./chunks/html2canvas-I5UL5IWN.js", "40dab81a3b"], ["./chunks/index.es-46VNOQO6.js", "c30c6aa959"], ["./chunks/jspdf.es.min-FUARO66E.js", "48ed5599c2"], ["./chunks/jspdf.plugin.autotable-3BCRFA2N.js", "264970f08d"], ["./chunks/purify-4MB3RL6V.js", "c02c555935"], ["./fonts/barlow-latin-400-normal.woff2", "81419bf5ab"], ["./fonts/barlow-latin-500-normal.woff2", "8e986e86d5"], ["./fonts/barlow-latin-600-normal.woff2", "a1e2a2d7d4"], ["./fonts/barlow-latin-700-normal.woff2", "15481e4eab"], ["./fonts/barlow-semi-condensed-latin-500-normal.woff2", "69988ca9d2"], ["./fonts/barlow-semi-condensed-latin-600-normal.woff2", "64a19a7caf"], ["./fonts/barlow-semi-condensed-latin-700-normal.woff2", "d829c77621"], ["./icons/apple-touch-icon.png", "5147d83aea"], ["./icons/favicon-48.png", "97b2c6549b"], ["./icons/icon-192.png", "0162ec0ad1"], ["./icons/icon-512.png", "81e72fb1fc"], ["./icons/icon-maskable-512.png", "b81fc843b5"], ["./index.html", "7b8f184280"], ["./lembrete-6h.ics", "cdba6ea34f"], ["./manifest.webmanifest", "320165794a"], ["./og.jpg", "94074f39de"], ["./tiles/t0_0.jpg", "bbbaceff9a"], ["./tiles/t0_1.jpg", "5a69c2b6ea"], ["./tiles/t0_2.jpg", "03508d3683"], ["./tiles/t0_3.jpg", "886c5bd907"], ["./tiles/t0_4.jpg", "77784facc8"], ["./tiles/t1_0.jpg", "404e75a852"], ["./tiles/t1_1.jpg", "068f92a1f8"], ["./tiles/t1_2.jpg", "c93d262cde"], ["./tiles/t1_3.jpg", "6049f34945"], ["./tiles/t1_4.jpg", "9b61872129"], ["./tiles/t2_0.jpg", "e2ba9f2bc2"], ["./tiles/t2_1.jpg", "9cffa30321"], ["./tiles/t2_2.jpg", "e1f4abe01b"], ["./tiles/t2_3.jpg", "d24a2479c0"], ["./tiles/t2_4.jpg", "a0f52c676e"], ["./tiles/t3_0.jpg", "721a2d50a6"], ["./tiles/t3_1.jpg", "d2d6071f0d"], ["./tiles/t3_2.jpg", "bf24e2af15"], ["./tiles/t3_3.jpg", "b7019c8bf3"], ["./tiles/t3_4.jpg", "c731a4bc52"], ["./tiles_dr/d11_1.jpg", "c18df39d70"], ["./tiles_dr/d11_2.jpg", "8b972b3303"], ["./tiles_dr/d11_6.jpg", "5f81ff5fe2"], ["./tiles_dr/d11_7.jpg", "9d5e81ff39"], ["./tiles_dr/d12_1.jpg", "44605fb828"], ["./tiles_dr/d12_10.jpg", "2c11b43bfa"], ["./tiles_dr/d12_2.jpg", "921a9c7d15"], ["./tiles_dr/d12_3.jpg", "f628cb8e98"], ["./tiles_dr/d12_4.jpg", "6227b24cb2"], ["./tiles_dr/d12_5.jpg", "0e3cce96c7"], ["./tiles_dr/d12_6.jpg", "e89e5e14c6"], ["./tiles_dr/d12_7.jpg", "721f160f2d"], ["./tiles_dr/d12_8.jpg", "9a6268954f"], ["./tiles_dr/d12_9.jpg", "f02a982b8f"], ["./tiles_dr/d13_0.jpg", "b48a39d553"], ["./tiles_dr/d13_1.jpg", "c8ce7c5811"], ["./tiles_dr/d13_10.jpg", "cdc91d3df1"], ["./tiles_dr/d13_2.jpg", "4c319da788"], ["./tiles_dr/d13_3.jpg", "c412faf831"], ["./tiles_dr/d13_4.jpg", "1b6fee3e49"], ["./tiles_dr/d13_5.jpg", "d620c5b4e4"], ["./tiles_dr/d13_6.jpg", "88db36aa10"], ["./tiles_dr/d13_7.jpg", "ee0b5f8f5f"], ["./tiles_dr/d13_8.jpg", "1f542ecf17"], ["./tiles_dr/d13_9.jpg", "5f43f08a92"], ["./tiles_dr/d14_0.jpg", "3dd079cb65"], ["./tiles_dr/d14_1.jpg", "58d5011b79"], ["./tiles_dr/d14_10.jpg", "efa3db468f"], ["./tiles_dr/d14_2.jpg", "3d768ad481"], ["./tiles_dr/d14_3.jpg", "c83915a357"], ["./tiles_dr/d14_4.jpg", "022c6b038d"], ["./tiles_dr/d14_5.jpg", "6be31585f9"], ["./tiles_dr/d14_6.jpg", "c043d96d5e"], ["./tiles_dr/d14_7.jpg", "7bc23ec460"], ["./tiles_dr/d14_8.jpg", "56641353c9"], ["./tiles_dr/d14_9.jpg", "6da2322623"], ["./tiles_dr/d15_1.jpg", "0c86bfc564"], ["./tiles_dr/d15_10.jpg", "554680502b"], ["./tiles_dr/d15_2.jpg", "ed1ee98df4"], ["./tiles_dr/d15_3.jpg", "5527e71692"], ["./tiles_dr/d15_4.jpg", "f450ca0bad"], ["./tiles_dr/d15_5.jpg", "15fb0160f0"], ["./tiles_dr/d15_6.jpg", "96d761793e"], ["./tiles_dr/d15_7.jpg", "55f53f860b"], ["./tiles_dr/d15_8.jpg", "e527370924"], ["./tiles_dr/d15_9.jpg", "8a4da261c2"], ["./tiles_dr/d16_1.jpg", "10339c90ff"], ["./tiles_dr/d16_10.jpg", "8e202964d1"], ["./tiles_dr/d16_2.jpg", "b610086e62"], ["./tiles_dr/d16_3.jpg", "3754cf4eac"], ["./tiles_dr/d16_4.jpg", "e6cc472e36"], ["./tiles_dr/d16_5.jpg", "64c3179767"], ["./tiles_dr/d16_6.jpg", "e322c347f1"], ["./tiles_dr/d16_7.jpg", "29b3fe49fa"], ["./tiles_dr/d16_8.jpg", "a54f282d9e"], ["./tiles_dr/d16_9.jpg", "d030cb1c8b"], ["./tiles_dr/d17_10.jpg", "17bb566e39"], ["./tiles_dr/d17_2.jpg", "6cdb0cc64e"], ["./tiles_dr/d17_3.jpg", "f94c56d150"], ["./tiles_dr/d17_4.jpg", "0d42a33ab9"], ["./tiles_dr/d17_5.jpg", "d818d4ae49"], ["./tiles_dr/d17_6.jpg", "f530243f98"], ["./tiles_dr/d17_7.jpg", "804b6f0442"], ["./tiles_dr/d17_8.jpg", "67d0a83d86"], ["./tiles_dr/d17_9.jpg", "6f900d0c6d"], ["./tiles_dr/d18_10.jpg", "812b736aa1"], ["./tiles_dr/d18_6.jpg", "8df2e4e850"], ["./tiles_dr/d18_7.jpg", "6be51ed4cf"], ["./tiles_dr/d18_8.jpg", "cee75d2c75"], ["./tiles_dr/d18_9.jpg", "4c22da38c6"], ["./tiles_hi/h1_6.jpg", "f3188a36e0"], ["./tiles_hi/h5_0.jpg", "d39ecfb674"], ["./tiles_hi/h5_1.jpg", "362adb9110"], ["./tiles_hi/h5_3.jpg", "dc2fe58abe"], ["./tiles_hi/h5_4.jpg", "12d21e0061"], ["./tiles_hi/h5_5.jpg", "5321587f4a"], ["./tiles_hi/h5_6.jpg", "a0b4ed3721"], ["./tiles_hi/h6_0.jpg", "8c34a7a999"], ["./tiles_hi/h6_1.jpg", "54b96ee68c"], ["./tiles_hi/h6_2.jpg", "1b44b287d2"], ["./tiles_hi/h6_3.jpg", "4912195ad2"], ["./tiles_hi/h6_4.jpg", "1e23d7179e"], ["./tiles_hi/h6_5.jpg", "e7bfe6c503"], ["./tiles_hi/h6_6.jpg", "cb66a3137c"], ["./tiles_hi/h7_0.jpg", "62bdc98318"], ["./tiles_hi/h7_1.jpg", "69aac5f8ac"], ["./tiles_hi/h7_2.jpg", "2ea3d66d0c"], ["./tiles_hi/h7_3.jpg", "5b3a5344ac"], ["./tiles_hi/h7_4.jpg", "69878a3fd8"], ["./tiles_hi/h7_5.jpg", "87e29813ab"], ["./tiles_hi/h7_6.jpg", "36160d5fa3"], ["./tiles_hi/h8_0.jpg", "638267acbf"], ["./tiles_hi/h8_1.jpg", "0783449533"], ["./tiles_hi/h8_2.jpg", "867629166b"], ["./tiles_hi/h8_3.jpg", "94d9376335"], ["./tiles_hi/h8_4.jpg", "834c0f2d86"], ["./tiles_hi/h8_5.jpg", "f516ee46fe"], ["./tiles_hi/h9_3.jpg", "ac7f079ad2"], ["./tiles_hi/h9_4.jpg", "790fc3edc0"], ["./tiles_hi/h9_5.jpg", "66e94b2721"]];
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
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('gtf-campo-') && k !== VERSION) || k === 'gtf-mapa-dx-1').map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
  if (url.pathname.includes('/tiles_dx2/')) {
    e.respondWith(caches.open('gtf-mapa-dx-2').then(async c => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
    return;
  }
  // página da agenda, arquivos de aviso, gerador de lembretes e os apps Produção e Trato (que têm o seu próprio cache) não passam por aqui
  if (/\/(agenda\.html|avisos\/|ev\/|producao\/|trato\/|estoque\/)/.test(url.pathname)) return;
  const key = req.mode === 'navigate' ? KEY[new URL('./index.html', self.location).pathname] : KEY[url.pathname];
  if (!key) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(key)).then(hit => hit || fetch(req)).catch(() => fetch(req)));
});
