/* Caderno de Campo GTF Milk: guarda o app no celular para abrir sem sinal. */
// Cada arquivo é guardado com a marca do seu conteúdo (hash). Numa versão nova, o que não mudou é copiado do que já
// está no celular e só o que mudou é baixado (direto do servidor, sem pegar cópia velha guardada pelo navegador).
const VERSION = 'gtf-campo-2026.12.21-1254';
const OCR_CACHE = 'gtf-ocr-5.1.1';
const ASSETS = [["./", "4896ac2c92"], ["./app.js", "8ff97a260d"], ["./bezerra.jpg", "c675bbbf66"], ["./chunks/chunk-2SNLK4DW.js", "dd779be6c4"], ["./chunks/chunk-E765PD3O.js", "ff7334731e"], ["./chunks/chunk-XATEI273.js", "1af68c1f6b"], ["./chunks/html2canvas-I5UL5IWN.js", "40dab81a3b"], ["./chunks/index.es-46VNOQO6.js", "c30c6aa959"], ["./chunks/jspdf.es.min-FUARO66E.js", "48ed5599c2"], ["./chunks/jspdf.plugin.autotable-3BCRFA2N.js", "264970f08d"], ["./chunks/purify-4MB3RL6V.js", "c02c555935"], ["./fonts/barlow-latin-400-normal.woff2", "81419bf5ab"], ["./fonts/barlow-latin-500-normal.woff2", "8e986e86d5"], ["./fonts/barlow-latin-600-normal.woff2", "a1e2a2d7d4"], ["./fonts/barlow-latin-700-normal.woff2", "15481e4eab"], ["./fonts/barlow-semi-condensed-latin-500-normal.woff2", "69988ca9d2"], ["./fonts/barlow-semi-condensed-latin-600-normal.woff2", "64a19a7caf"], ["./fonts/barlow-semi-condensed-latin-700-normal.woff2", "d829c77621"], ["./icons/apple-touch-icon.png", "5147d83aea"], ["./icons/favicon-48.png", "97b2c6549b"], ["./icons/icon-192.png", "0162ec0ad1"], ["./icons/icon-512.png", "81e72fb1fc"], ["./icons/icon-maskable-512.png", "b81fc843b5"], ["./index.html", "4896ac2c92"], ["./lembrete-6h.ics", "cdba6ea34f"], ["./manifest.webmanifest", "320165794a"], ["./og.jpg", "94074f39de"], ["./tiles/t0_0.jpg", "bbbaceff9a"], ["./tiles/t0_1.jpg", "2a8681df66"], ["./tiles/t0_2.jpg", "bb20baa706"], ["./tiles/t0_3.jpg", "886c5bd907"], ["./tiles/t0_4.jpg", "77784facc8"], ["./tiles/t1_0.jpg", "c530f197d1"], ["./tiles/t1_1.jpg", "f796f45346"], ["./tiles/t1_2.jpg", "7ecc71cdb1"], ["./tiles/t1_3.jpg", "a36827f498"], ["./tiles/t1_4.jpg", "9b61872129"], ["./tiles/t2_0.jpg", "3eb81f6918"], ["./tiles/t2_1.jpg", "1a3af6e5df"], ["./tiles/t2_2.jpg", "b33b8b188d"], ["./tiles/t2_3.jpg", "d24a2479c0"], ["./tiles/t2_4.jpg", "a0f52c676e"], ["./tiles/t3_0.jpg", "a3daf07615"], ["./tiles/t3_1.jpg", "8880b43243"], ["./tiles/t3_2.jpg", "82c694ef70"], ["./tiles/t3_3.jpg", "b7019c8bf3"], ["./tiles/t3_4.jpg", "c731a4bc52"], ["./tiles_dr/d11_1.jpg", "0cc4244497"], ["./tiles_dr/d11_2.jpg", "0be0b7b946"], ["./tiles_dr/d11_6.jpg", "c36d1daed1"], ["./tiles_dr/d11_7.jpg", "8d2d6b9c7f"], ["./tiles_dr/d12_1.jpg", "fec059f90e"], ["./tiles_dr/d12_10.jpg", "84717ede4e"], ["./tiles_dr/d12_2.jpg", "c3b701c0a5"], ["./tiles_dr/d12_3.jpg", "d748f61a3f"], ["./tiles_dr/d12_4.jpg", "31cb2387c8"], ["./tiles_dr/d12_5.jpg", "03b2347ee4"], ["./tiles_dr/d12_6.jpg", "1ccbb1b61f"], ["./tiles_dr/d12_7.jpg", "a29bb5708b"], ["./tiles_dr/d12_8.jpg", "fbd5c306b4"], ["./tiles_dr/d12_9.jpg", "0315f961c1"], ["./tiles_dr/d13_0.jpg", "1ad7ae27e8"], ["./tiles_dr/d13_1.jpg", "a3d485ef54"], ["./tiles_dr/d13_10.jpg", "bb134155ef"], ["./tiles_dr/d13_2.jpg", "50e2b5ff97"], ["./tiles_dr/d13_3.jpg", "27192e6c6e"], ["./tiles_dr/d13_4.jpg", "710da815e3"], ["./tiles_dr/d13_5.jpg", "d9a3b57540"], ["./tiles_dr/d13_6.jpg", "a5391732e7"], ["./tiles_dr/d13_7.jpg", "1fa533a1d7"], ["./tiles_dr/d13_8.jpg", "44550093ff"], ["./tiles_dr/d13_9.jpg", "545973b2ec"], ["./tiles_dr/d14_0.jpg", "8513deb527"], ["./tiles_dr/d14_1.jpg", "9c47b26f09"], ["./tiles_dr/d14_10.jpg", "313cd6dd9c"], ["./tiles_dr/d14_2.jpg", "b0bfc34f2b"], ["./tiles_dr/d14_3.jpg", "f530f783b1"], ["./tiles_dr/d14_4.jpg", "2204914c48"], ["./tiles_dr/d14_5.jpg", "3b33b943e6"], ["./tiles_dr/d14_6.jpg", "d22f32cefe"], ["./tiles_dr/d14_7.jpg", "7d74b4ed1f"], ["./tiles_dr/d14_8.jpg", "84ad684b51"], ["./tiles_dr/d14_9.jpg", "ddaed11670"], ["./tiles_dr/d15_1.jpg", "bdcdc91c27"], ["./tiles_dr/d15_10.jpg", "9ce90c7d56"], ["./tiles_dr/d15_2.jpg", "61495eb3be"], ["./tiles_dr/d15_3.jpg", "a1547ca002"], ["./tiles_dr/d15_4.jpg", "986c176640"], ["./tiles_dr/d15_5.jpg", "c3514ddbab"], ["./tiles_dr/d15_6.jpg", "a380724180"], ["./tiles_dr/d15_7.jpg", "12d942278b"], ["./tiles_dr/d15_8.jpg", "1752600967"], ["./tiles_dr/d15_9.jpg", "65c3d3ef9a"], ["./tiles_dr/d16_1.jpg", "43fb00ab37"], ["./tiles_dr/d16_10.jpg", "2ec628b900"], ["./tiles_dr/d16_2.jpg", "dcf6bb718a"], ["./tiles_dr/d16_3.jpg", "673df34416"], ["./tiles_dr/d16_4.jpg", "39ade88763"], ["./tiles_dr/d16_5.jpg", "01d0ce7b52"], ["./tiles_dr/d16_6.jpg", "2536123d8d"], ["./tiles_dr/d16_7.jpg", "9f0364c19f"], ["./tiles_dr/d16_8.jpg", "9f3258058d"], ["./tiles_dr/d16_9.jpg", "1be5d3afcb"], ["./tiles_dr/d17_10.jpg", "c056f42f1d"], ["./tiles_dr/d17_2.jpg", "d1734c7964"], ["./tiles_dr/d17_3.jpg", "aac47406ca"], ["./tiles_dr/d17_4.jpg", "05d53884f8"], ["./tiles_dr/d17_5.jpg", "d89c23c507"], ["./tiles_dr/d17_6.jpg", "8d114941b8"], ["./tiles_dr/d17_7.jpg", "9f2b518fb1"], ["./tiles_dr/d17_8.jpg", "94466a32e6"], ["./tiles_dr/d17_9.jpg", "5eb7cd47ac"], ["./tiles_dr/d18_10.jpg", "281cf84990"], ["./tiles_dr/d18_6.jpg", "a5fb5add00"], ["./tiles_dr/d18_7.jpg", "888a33a487"], ["./tiles_dr/d18_8.jpg", "81456a2c71"], ["./tiles_dr/d18_9.jpg", "550682f7e7"], ["./tiles_hi/h1_6.jpg", "5ffe41fa86"], ["./tiles_hi/h5_0.jpg", "0071a0869d"], ["./tiles_hi/h5_1.jpg", "369f0fc4c3"], ["./tiles_hi/h5_3.jpg", "b86d5bde1d"], ["./tiles_hi/h5_4.jpg", "bb85a3cb8f"], ["./tiles_hi/h5_5.jpg", "ad1bc1ce6b"], ["./tiles_hi/h5_6.jpg", "23a24f628f"], ["./tiles_hi/h6_0.jpg", "2dec3c19db"], ["./tiles_hi/h6_1.jpg", "33532f6d51"], ["./tiles_hi/h6_2.jpg", "86a7ccaffc"], ["./tiles_hi/h6_3.jpg", "5f791f8555"], ["./tiles_hi/h6_4.jpg", "3a3d6e2d51"], ["./tiles_hi/h6_5.jpg", "8117161313"], ["./tiles_hi/h6_6.jpg", "172ef23fc9"], ["./tiles_hi/h7_0.jpg", "c6fea0f671"], ["./tiles_hi/h7_1.jpg", "a86be6596a"], ["./tiles_hi/h7_2.jpg", "76ca76945d"], ["./tiles_hi/h7_3.jpg", "478f86afbc"], ["./tiles_hi/h7_4.jpg", "b626b0d10f"], ["./tiles_hi/h7_5.jpg", "8ee9ff2a11"], ["./tiles_hi/h7_6.jpg", "37b4a3f426"], ["./tiles_hi/h8_0.jpg", "99da4226cc"], ["./tiles_hi/h8_1.jpg", "f99b4ce6de"], ["./tiles_hi/h8_2.jpg", "152f69f722"], ["./tiles_hi/h8_3.jpg", "bf700d4a36"], ["./tiles_hi/h8_4.jpg", "827be1aa31"], ["./tiles_hi/h8_5.jpg", "4580baaef0"], ["./tiles_hi/h9_3.jpg", "081db702b1"], ["./tiles_hi/h9_4.jpg", "88a0ee1ace"], ["./tiles_hi/h9_5.jpg", "686c083026"]];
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
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('gtf-campo-') && k !== VERSION) || k === 'gtf-mapa-dx-1' || k === 'gtf-mapa-dx-2' || k === 'gtf-mapa-dx-3' || k === 'gtf-mapa-dx-4' || k === 'gtf-mapa-dx-5').map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
  if (url.pathname.includes('/tiles_dx6/')) {
    e.respondWith(caches.open('gtf-mapa-dx-6').then(async c => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
    return;
  }
  // página da agenda, arquivos de aviso, gerador de lembretes e os apps Produção e Trato (que têm o seu próprio cache) não passam por aqui
  if (/\/(agenda\.html|avisos\/|ev\/|producao\/|trato\/|estoque\/)/.test(url.pathname)) return;
  const key = req.mode === 'navigate' ? KEY[new URL('./index.html', self.location).pathname] : KEY[url.pathname];
  if (!key) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(key)).then(hit => hit || fetch(req)).catch(() => fetch(req)));
});
