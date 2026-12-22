/* Caderno de Campo GTF Milk: guarda o app no celular para abrir sem sinal. */
// Cada arquivo é guardado com a marca do seu conteúdo (hash). Numa versão nova, o que não mudou é copiado do que já
// está no celular e só o que mudou é baixado (direto do servidor, sem pegar cópia velha guardada pelo navegador).
const VERSION = 'gtf-campo-2026.12.22-0107';
const OCR_CACHE = 'gtf-ocr-5.1.1';
const ASSETS = [["./", "22b2cd3c29"], ["./app.js", "f06dfa095b"], ["./bezerra.jpg", "c675bbbf66"], ["./chunks/chunk-2SNLK4DW.js", "dd779be6c4"], ["./chunks/chunk-E765PD3O.js", "ff7334731e"], ["./chunks/chunk-XATEI273.js", "1af68c1f6b"], ["./chunks/html2canvas-I5UL5IWN.js", "40dab81a3b"], ["./chunks/index.es-46VNOQO6.js", "c30c6aa959"], ["./chunks/jspdf.es.min-FUARO66E.js", "48ed5599c2"], ["./chunks/jspdf.plugin.autotable-3BCRFA2N.js", "264970f08d"], ["./chunks/purify-4MB3RL6V.js", "c02c555935"], ["./fonts/barlow-latin-400-normal.woff2", "81419bf5ab"], ["./fonts/barlow-latin-500-normal.woff2", "8e986e86d5"], ["./fonts/barlow-latin-600-normal.woff2", "a1e2a2d7d4"], ["./fonts/barlow-latin-700-normal.woff2", "15481e4eab"], ["./fonts/barlow-semi-condensed-latin-500-normal.woff2", "69988ca9d2"], ["./fonts/barlow-semi-condensed-latin-600-normal.woff2", "64a19a7caf"], ["./fonts/barlow-semi-condensed-latin-700-normal.woff2", "d829c77621"], ["./icons/apple-touch-icon.png", "5147d83aea"], ["./icons/favicon-48.png", "97b2c6549b"], ["./icons/icon-192.png", "0162ec0ad1"], ["./icons/icon-512.png", "81e72fb1fc"], ["./icons/icon-maskable-512.png", "b81fc843b5"], ["./index.html", "22b2cd3c29"], ["./lembrete-6h.ics", "cdba6ea34f"], ["./manifest.webmanifest", "320165794a"], ["./og.jpg", "94074f39de"], ["./tiles/t0_0.jpg", "bbbaceff9a"], ["./tiles/t0_1.jpg", "6fa29c44f5"], ["./tiles/t0_2.jpg", "0c6220f197"], ["./tiles/t0_3.jpg", "886c5bd907"], ["./tiles/t0_4.jpg", "77784facc8"], ["./tiles/t1_0.jpg", "1a013ce3c0"], ["./tiles/t1_1.jpg", "a62ab92db0"], ["./tiles/t1_2.jpg", "962439e352"], ["./tiles/t1_3.jpg", "ca2c11d228"], ["./tiles/t1_4.jpg", "9b61872129"], ["./tiles/t2_0.jpg", "ac2ba20317"], ["./tiles/t2_1.jpg", "bd12c25779"], ["./tiles/t2_2.jpg", "9f229cdce4"], ["./tiles/t2_3.jpg", "d24a2479c0"], ["./tiles/t2_4.jpg", "a0f52c676e"], ["./tiles/t3_0.jpg", "9df933f9e6"], ["./tiles/t3_1.jpg", "0c12291395"], ["./tiles/t3_2.jpg", "f642fe91b5"], ["./tiles/t3_3.jpg", "b7019c8bf3"], ["./tiles/t3_4.jpg", "c731a4bc52"], ["./tiles_dr/d11_1.jpg", "b2d7034d53"], ["./tiles_dr/d11_2.jpg", "abb34e6d6b"], ["./tiles_dr/d11_6.jpg", "e6b6779955"], ["./tiles_dr/d11_7.jpg", "1d047b3da8"], ["./tiles_dr/d12_1.jpg", "b8e7b6f02e"], ["./tiles_dr/d12_10.jpg", "963aba1651"], ["./tiles_dr/d12_2.jpg", "737de44f5a"], ["./tiles_dr/d12_3.jpg", "41d65d9c25"], ["./tiles_dr/d12_4.jpg", "3d877f724f"], ["./tiles_dr/d12_5.jpg", "48a3d347fe"], ["./tiles_dr/d12_6.jpg", "6cf5e21749"], ["./tiles_dr/d12_7.jpg", "e0dd6c1093"], ["./tiles_dr/d12_8.jpg", "a7a20d24e8"], ["./tiles_dr/d12_9.jpg", "0e81463e8b"], ["./tiles_dr/d13_0.jpg", "8f8d995555"], ["./tiles_dr/d13_1.jpg", "c973e8a60b"], ["./tiles_dr/d13_10.jpg", "fa77d6205b"], ["./tiles_dr/d13_2.jpg", "ee0b97e69b"], ["./tiles_dr/d13_3.jpg", "224bf223b4"], ["./tiles_dr/d13_4.jpg", "39d5d11646"], ["./tiles_dr/d13_5.jpg", "437f9ef800"], ["./tiles_dr/d13_6.jpg", "0a94b2c6e7"], ["./tiles_dr/d13_7.jpg", "0345501a6d"], ["./tiles_dr/d13_8.jpg", "2636ac072c"], ["./tiles_dr/d13_9.jpg", "6ae27c2a39"], ["./tiles_dr/d14_0.jpg", "aa0a6304d1"], ["./tiles_dr/d14_1.jpg", "5074c39f1e"], ["./tiles_dr/d14_10.jpg", "bc740e67c4"], ["./tiles_dr/d14_2.jpg", "f4aef2d917"], ["./tiles_dr/d14_3.jpg", "058c5bc706"], ["./tiles_dr/d14_4.jpg", "6f7a3c6034"], ["./tiles_dr/d14_5.jpg", "e688a0caff"], ["./tiles_dr/d14_6.jpg", "d215c20ce6"], ["./tiles_dr/d14_7.jpg", "27ba82729e"], ["./tiles_dr/d14_8.jpg", "b38b6f2b53"], ["./tiles_dr/d14_9.jpg", "bef36b6f07"], ["./tiles_dr/d15_1.jpg", "655e1587bd"], ["./tiles_dr/d15_10.jpg", "a2bd978568"], ["./tiles_dr/d15_2.jpg", "fdc09ce667"], ["./tiles_dr/d15_3.jpg", "a0ff674918"], ["./tiles_dr/d15_4.jpg", "d42813e4c1"], ["./tiles_dr/d15_5.jpg", "cbadaa0f86"], ["./tiles_dr/d15_6.jpg", "938d4f0de3"], ["./tiles_dr/d15_7.jpg", "e6512cd62f"], ["./tiles_dr/d15_8.jpg", "6e34168b69"], ["./tiles_dr/d15_9.jpg", "2982178fa5"], ["./tiles_dr/d16_1.jpg", "3d75dba6b0"], ["./tiles_dr/d16_10.jpg", "2ce9e62edf"], ["./tiles_dr/d16_2.jpg", "d6c501c5a4"], ["./tiles_dr/d16_3.jpg", "9295a4aa42"], ["./tiles_dr/d16_4.jpg", "e811b68eb7"], ["./tiles_dr/d16_5.jpg", "5303c2c909"], ["./tiles_dr/d16_6.jpg", "327795c0e3"], ["./tiles_dr/d16_7.jpg", "165d98e951"], ["./tiles_dr/d16_8.jpg", "94c589bce7"], ["./tiles_dr/d16_9.jpg", "de098075af"], ["./tiles_dr/d17_10.jpg", "f8312c8c3d"], ["./tiles_dr/d17_2.jpg", "aacecc3f7c"], ["./tiles_dr/d17_3.jpg", "67b82209f2"], ["./tiles_dr/d17_4.jpg", "79b4650120"], ["./tiles_dr/d17_5.jpg", "9d05226fad"], ["./tiles_dr/d17_6.jpg", "3c3b9bf651"], ["./tiles_dr/d17_7.jpg", "f86a55cf21"], ["./tiles_dr/d17_8.jpg", "590a181874"], ["./tiles_dr/d17_9.jpg", "f3e42e6933"], ["./tiles_dr/d18_10.jpg", "c491c37aa2"], ["./tiles_dr/d18_6.jpg", "8aa8528bc3"], ["./tiles_dr/d18_7.jpg", "d39748534e"], ["./tiles_dr/d18_8.jpg", "3a7921b751"], ["./tiles_dr/d18_9.jpg", "74b713d1d8"], ["./tiles_hi/h1_6.jpg", "54f9905822"], ["./tiles_hi/h5_0.jpg", "fc47c07d97"], ["./tiles_hi/h5_1.jpg", "28dd41752d"], ["./tiles_hi/h5_3.jpg", "5fd4d5fde0"], ["./tiles_hi/h5_4.jpg", "cdd6b2ed01"], ["./tiles_hi/h5_5.jpg", "7eb6683fcc"], ["./tiles_hi/h5_6.jpg", "e3efedcbe2"], ["./tiles_hi/h6_0.jpg", "fb35165d8c"], ["./tiles_hi/h6_1.jpg", "5aabcf43c1"], ["./tiles_hi/h6_2.jpg", "b40223bb59"], ["./tiles_hi/h6_3.jpg", "4295b82f78"], ["./tiles_hi/h6_4.jpg", "30b07503a0"], ["./tiles_hi/h6_5.jpg", "e093bf4649"], ["./tiles_hi/h6_6.jpg", "1198a75001"], ["./tiles_hi/h7_0.jpg", "084c5a8260"], ["./tiles_hi/h7_1.jpg", "626b63b550"], ["./tiles_hi/h7_2.jpg", "1c2349b212"], ["./tiles_hi/h7_3.jpg", "26d1dc3d17"], ["./tiles_hi/h7_4.jpg", "0737a93d1e"], ["./tiles_hi/h7_5.jpg", "cf4d75ba1a"], ["./tiles_hi/h7_6.jpg", "8b800f1c1c"], ["./tiles_hi/h8_0.jpg", "78cc06f3c8"], ["./tiles_hi/h8_1.jpg", "a577199c3e"], ["./tiles_hi/h8_2.jpg", "6c782300b2"], ["./tiles_hi/h8_3.jpg", "664033b726"], ["./tiles_hi/h8_4.jpg", "49da73520a"], ["./tiles_hi/h8_5.jpg", "47554a7da3"], ["./tiles_hi/h9_3.jpg", "f31c81ed8e"], ["./tiles_hi/h9_4.jpg", "43410ea2b4"], ["./tiles_hi/h9_5.jpg", "cac6684fdf"]];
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
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('gtf-campo-') && k !== VERSION) || k === 'gtf-mapa-dx-1' || k === 'gtf-mapa-dx-2' || k === 'gtf-mapa-dx-3' || k === 'gtf-mapa-dx-4' || k === 'gtf-mapa-dx-5' || k === 'gtf-mapa-dx-6' || k === 'gtf-mapa-dx-7').map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
  if (url.pathname.includes('/tiles_dx8/')) {
    e.respondWith(caches.open('gtf-mapa-dx-8').then(async c => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
    return;
  }
  // página da agenda, arquivos de aviso, gerador de lembretes e os apps Produção e Trato (que têm o seu próprio cache) não passam por aqui
  if (/\/(agenda\.html|avisos\/|ev\/|producao\/|trato\/|estoque\/)/.test(url.pathname)) return;
  const key = req.mode === 'navigate' ? KEY[new URL('./index.html', self.location).pathname] : KEY[url.pathname];
  if (!key) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(key)).then(hit => hit || fetch(req)).catch(() => fetch(req)));
});
