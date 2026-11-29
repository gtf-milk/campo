/* Caderno de Campo GTF Milk: guarda o app no celular para abrir sem sinal. */
// Cada arquivo é guardado com a marca do seu conteúdo (hash). Numa versão nova, o que não mudou é copiado do que já
// está no celular e só o que mudou é baixado (direto do servidor, sem pegar cópia velha guardada pelo navegador).
const VERSION = 'gtf-campo-2026.11.29-1643';
const OCR_CACHE = 'gtf-ocr-5.1.1';
const ASSETS = [["./", "a08597bcf6"], ["./app.js", "0285b0dc6b"], ["./bezerra.jpg", "c675bbbf66"], ["./chunks/chunk-2SNLK4DW.js", "dd779be6c4"], ["./chunks/chunk-E765PD3O.js", "ff7334731e"], ["./chunks/chunk-XATEI273.js", "1af68c1f6b"], ["./chunks/html2canvas-I5UL5IWN.js", "40dab81a3b"], ["./chunks/index.es-46VNOQO6.js", "c30c6aa959"], ["./chunks/jspdf.es.min-FUARO66E.js", "48ed5599c2"], ["./chunks/jspdf.plugin.autotable-3BCRFA2N.js", "264970f08d"], ["./chunks/purify-4MB3RL6V.js", "c02c555935"], ["./fonts/barlow-latin-400-normal.woff2", "81419bf5ab"], ["./fonts/barlow-latin-500-normal.woff2", "8e986e86d5"], ["./fonts/barlow-latin-600-normal.woff2", "a1e2a2d7d4"], ["./fonts/barlow-latin-700-normal.woff2", "15481e4eab"], ["./fonts/barlow-semi-condensed-latin-500-normal.woff2", "69988ca9d2"], ["./fonts/barlow-semi-condensed-latin-600-normal.woff2", "64a19a7caf"], ["./fonts/barlow-semi-condensed-latin-700-normal.woff2", "d829c77621"], ["./icons/apple-touch-icon.png", "5147d83aea"], ["./icons/favicon-48.png", "97b2c6549b"], ["./icons/icon-192.png", "0162ec0ad1"], ["./icons/icon-512.png", "81e72fb1fc"], ["./icons/icon-maskable-512.png", "b81fc843b5"], ["./index.html", "a08597bcf6"], ["./lembrete-6h.ics", "cdba6ea34f"], ["./manifest.webmanifest", "320165794a"], ["./og.jpg", "94074f39de"], ["./tiles/t0_0.jpg", "bbbaceff9a"], ["./tiles/t0_1.jpg", "5a69c2b6ea"], ["./tiles/t0_2.jpg", "03508d3683"], ["./tiles/t0_3.jpg", "886c5bd907"], ["./tiles/t0_4.jpg", "77784facc8"], ["./tiles/t1_0.jpg", "404e75a852"], ["./tiles/t1_1.jpg", "068f92a1f8"], ["./tiles/t1_2.jpg", "c93d262cde"], ["./tiles/t1_3.jpg", "6049f34945"], ["./tiles/t1_4.jpg", "9b61872129"], ["./tiles/t2_0.jpg", "cb5a3ffaed"], ["./tiles/t2_1.jpg", "bb389d578e"], ["./tiles/t2_2.jpg", "e1f4abe01b"], ["./tiles/t2_3.jpg", "d24a2479c0"], ["./tiles/t2_4.jpg", "a0f52c676e"], ["./tiles/t3_0.jpg", "aafe210fbc"], ["./tiles/t3_1.jpg", "82304f8a77"], ["./tiles/t3_2.jpg", "bf24e2af15"], ["./tiles/t3_3.jpg", "b7019c8bf3"], ["./tiles/t3_4.jpg", "c731a4bc52"], ["./tiles_dr/d11_1.jpg", "c18df39d70"], ["./tiles_dr/d11_2.jpg", "8b972b3303"], ["./tiles_dr/d11_6.jpg", "d6c8db5677"], ["./tiles_dr/d11_7.jpg", "1571c1689b"], ["./tiles_dr/d12_1.jpg", "44605fb828"], ["./tiles_dr/d12_10.jpg", "dfb0a9d812"], ["./tiles_dr/d12_2.jpg", "921a9c7d15"], ["./tiles_dr/d12_3.jpg", "f628cb8e98"], ["./tiles_dr/d12_4.jpg", "6227b24cb2"], ["./tiles_dr/d12_5.jpg", "0e3cce96c7"], ["./tiles_dr/d12_6.jpg", "d231bd62ab"], ["./tiles_dr/d12_7.jpg", "ad8e62a5f0"], ["./tiles_dr/d12_8.jpg", "a8f3aa06a7"], ["./tiles_dr/d12_9.jpg", "be65056d50"], ["./tiles_dr/d13_0.jpg", "b48a39d553"], ["./tiles_dr/d13_1.jpg", "c8ce7c5811"], ["./tiles_dr/d13_10.jpg", "baccbe7a85"], ["./tiles_dr/d13_2.jpg", "4c319da788"], ["./tiles_dr/d13_3.jpg", "c412faf831"], ["./tiles_dr/d13_4.jpg", "1b6fee3e49"], ["./tiles_dr/d13_5.jpg", "d620c5b4e4"], ["./tiles_dr/d13_6.jpg", "ac1c7be05d"], ["./tiles_dr/d13_7.jpg", "2e8514d19b"], ["./tiles_dr/d13_8.jpg", "9df57f636d"], ["./tiles_dr/d13_9.jpg", "45a08f0f7b"], ["./tiles_dr/d14_0.jpg", "3dd079cb65"], ["./tiles_dr/d14_1.jpg", "9e2f9287ae"], ["./tiles_dr/d14_10.jpg", "cd8a0e79a0"], ["./tiles_dr/d14_2.jpg", "652fca4fa1"], ["./tiles_dr/d14_3.jpg", "53074bbee3"], ["./tiles_dr/d14_4.jpg", "d98782cea0"], ["./tiles_dr/d14_5.jpg", "cf786614f1"], ["./tiles_dr/d14_6.jpg", "d5c00fcf0f"], ["./tiles_dr/d14_7.jpg", "ffa7e05a1c"], ["./tiles_dr/d14_8.jpg", "1598c48869"], ["./tiles_dr/d14_9.jpg", "a56c315781"], ["./tiles_dr/d15_1.jpg", "ebc5c218f2"], ["./tiles_dr/d15_10.jpg", "363c1391bd"], ["./tiles_dr/d15_2.jpg", "050f974a81"], ["./tiles_dr/d15_3.jpg", "4482a4d007"], ["./tiles_dr/d15_4.jpg", "09da79fca8"], ["./tiles_dr/d15_5.jpg", "a0e59b5b76"], ["./tiles_dr/d15_6.jpg", "3f74f7be54"], ["./tiles_dr/d15_7.jpg", "9e0c17643f"], ["./tiles_dr/d15_8.jpg", "1e69c667aa"], ["./tiles_dr/d15_9.jpg", "31be9f7927"], ["./tiles_dr/d16_1.jpg", "7f01733fe3"], ["./tiles_dr/d16_10.jpg", "4f4037de4c"], ["./tiles_dr/d16_2.jpg", "52679fa185"], ["./tiles_dr/d16_3.jpg", "7d15b6d0cf"], ["./tiles_dr/d16_4.jpg", "44c18bcf74"], ["./tiles_dr/d16_5.jpg", "9ae1f68c8e"], ["./tiles_dr/d16_6.jpg", "569e218a64"], ["./tiles_dr/d16_7.jpg", "05207ae811"], ["./tiles_dr/d16_8.jpg", "6f36a16ab5"], ["./tiles_dr/d16_9.jpg", "0452675881"], ["./tiles_dr/d17_10.jpg", "24d5e9397c"], ["./tiles_dr/d17_2.jpg", "b681dc088e"], ["./tiles_dr/d17_3.jpg", "3bd8122ae2"], ["./tiles_dr/d17_4.jpg", "c3c9d315d7"], ["./tiles_dr/d17_5.jpg", "e5ca88764f"], ["./tiles_dr/d17_6.jpg", "d9ebd5c249"], ["./tiles_dr/d17_7.jpg", "be58ab813e"], ["./tiles_dr/d17_8.jpg", "023538ba80"], ["./tiles_dr/d17_9.jpg", "eac2049a6c"], ["./tiles_dr/d18_10.jpg", "eb2891547c"], ["./tiles_dr/d18_6.jpg", "955abd6d1c"], ["./tiles_dr/d18_7.jpg", "05f2cf1f3d"], ["./tiles_dr/d18_8.jpg", "c8cc81c980"], ["./tiles_dr/d18_9.jpg", "446327c979"], ["./tiles_hi/h1_6.jpg", "f3188a36e0"], ["./tiles_hi/h5_0.jpg", "d39ecfb674"], ["./tiles_hi/h5_1.jpg", "362adb9110"], ["./tiles_hi/h5_3.jpg", "2232078063"], ["./tiles_hi/h5_4.jpg", "12d21e0061"], ["./tiles_hi/h5_5.jpg", "5321587f4a"], ["./tiles_hi/h5_6.jpg", "a0b4ed3721"], ["./tiles_hi/h6_0.jpg", "8c34a7a999"], ["./tiles_hi/h6_1.jpg", "54b96ee68c"], ["./tiles_hi/h6_2.jpg", "1b44b287d2"], ["./tiles_hi/h6_3.jpg", "1857337500"], ["./tiles_hi/h6_4.jpg", "a3a63979b7"], ["./tiles_hi/h6_5.jpg", "598a7f18f8"], ["./tiles_hi/h6_6.jpg", "cb66a3137c"], ["./tiles_hi/h7_0.jpg", "6e8bee0d84"], ["./tiles_hi/h7_1.jpg", "f20e99ddf3"], ["./tiles_hi/h7_2.jpg", "6c708ff011"], ["./tiles_hi/h7_3.jpg", "8c513eaed8"], ["./tiles_hi/h7_4.jpg", "e637e4f911"], ["./tiles_hi/h7_5.jpg", "b34ed7ea6a"], ["./tiles_hi/h7_6.jpg", "36160d5fa3"], ["./tiles_hi/h8_0.jpg", "ba70d8b05b"], ["./tiles_hi/h8_1.jpg", "b4d73e0404"], ["./tiles_hi/h8_2.jpg", "e1a50c36c9"], ["./tiles_hi/h8_3.jpg", "9041c2ec16"], ["./tiles_hi/h8_4.jpg", "8cb4d5d1cc"], ["./tiles_hi/h8_5.jpg", "d03299d77f"], ["./tiles_hi/h9_3.jpg", "3f2a511883"], ["./tiles_hi/h9_4.jpg", "d9eab38d3a"], ["./tiles_hi/h9_5.jpg", "fadc9b3432"]];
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
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gtf-campo-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
  if (url.pathname.includes('/tiles_dx/')) {
    e.respondWith(caches.open('gtf-mapa-dx-1').then(async c => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
    return;
  }
  const key = req.mode === 'navigate' ? KEY[new URL('./index.html', self.location).pathname] : KEY[url.pathname];
  if (!key) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(key)).then(hit => hit || fetch(req)).catch(() => fetch(req)));
});
