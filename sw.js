/* Caderno de Campo GTF Milk: guarda o app no celular para abrir sem sinal. */
// Cada arquivo é guardado com a marca do seu conteúdo (hash). Numa versão nova, o que não mudou é copiado do que já
// está no celular e só o que mudou é baixado (direto do servidor, sem pegar cópia velha guardada pelo navegador).
const VERSION = 'gtf-campo-2026.12.20-2200';
const OCR_CACHE = 'gtf-ocr-5.1.1';
const ASSETS = [["./", "428886807a"], ["./app.js", "e857c9ad18"], ["./bezerra.jpg", "c675bbbf66"], ["./chunks/chunk-2SNLK4DW.js", "dd779be6c4"], ["./chunks/chunk-E765PD3O.js", "ff7334731e"], ["./chunks/chunk-XATEI273.js", "1af68c1f6b"], ["./chunks/html2canvas-I5UL5IWN.js", "40dab81a3b"], ["./chunks/index.es-46VNOQO6.js", "c30c6aa959"], ["./chunks/jspdf.es.min-FUARO66E.js", "48ed5599c2"], ["./chunks/jspdf.plugin.autotable-3BCRFA2N.js", "264970f08d"], ["./chunks/purify-4MB3RL6V.js", "c02c555935"], ["./fonts/barlow-latin-400-normal.woff2", "81419bf5ab"], ["./fonts/barlow-latin-500-normal.woff2", "8e986e86d5"], ["./fonts/barlow-latin-600-normal.woff2", "a1e2a2d7d4"], ["./fonts/barlow-latin-700-normal.woff2", "15481e4eab"], ["./fonts/barlow-semi-condensed-latin-500-normal.woff2", "69988ca9d2"], ["./fonts/barlow-semi-condensed-latin-600-normal.woff2", "64a19a7caf"], ["./fonts/barlow-semi-condensed-latin-700-normal.woff2", "d829c77621"], ["./icons/apple-touch-icon.png", "5147d83aea"], ["./icons/favicon-48.png", "97b2c6549b"], ["./icons/icon-192.png", "0162ec0ad1"], ["./icons/icon-512.png", "81e72fb1fc"], ["./icons/icon-maskable-512.png", "b81fc843b5"], ["./index.html", "428886807a"], ["./lembrete-6h.ics", "cdba6ea34f"], ["./manifest.webmanifest", "320165794a"], ["./og.jpg", "94074f39de"], ["./tiles/t0_0.jpg", "bbbaceff9a"], ["./tiles/t0_1.jpg", "5a69c2b6ea"], ["./tiles/t0_2.jpg", "03508d3683"], ["./tiles/t0_3.jpg", "886c5bd907"], ["./tiles/t0_4.jpg", "77784facc8"], ["./tiles/t1_0.jpg", "404e75a852"], ["./tiles/t1_1.jpg", "068f92a1f8"], ["./tiles/t1_2.jpg", "c93d262cde"], ["./tiles/t1_3.jpg", "6049f34945"], ["./tiles/t1_4.jpg", "9b61872129"], ["./tiles/t2_0.jpg", "de4e9d2843"], ["./tiles/t2_1.jpg", "9b785f4b64"], ["./tiles/t2_2.jpg", "e1f4abe01b"], ["./tiles/t2_3.jpg", "d24a2479c0"], ["./tiles/t2_4.jpg", "a0f52c676e"], ["./tiles/t3_0.jpg", "289110df87"], ["./tiles/t3_1.jpg", "e2df051e43"], ["./tiles/t3_2.jpg", "bf24e2af15"], ["./tiles/t3_3.jpg", "b7019c8bf3"], ["./tiles/t3_4.jpg", "c731a4bc52"], ["./tiles_dr/d11_1.jpg", "c18df39d70"], ["./tiles_dr/d11_2.jpg", "8b972b3303"], ["./tiles_dr/d11_6.jpg", "59d4cc0192"], ["./tiles_dr/d11_7.jpg", "9d5e81ff39"], ["./tiles_dr/d12_1.jpg", "44605fb828"], ["./tiles_dr/d12_10.jpg", "be257924fe"], ["./tiles_dr/d12_2.jpg", "921a9c7d15"], ["./tiles_dr/d12_3.jpg", "f628cb8e98"], ["./tiles_dr/d12_4.jpg", "6227b24cb2"], ["./tiles_dr/d12_5.jpg", "0e3cce96c7"], ["./tiles_dr/d12_6.jpg", "83c525074d"], ["./tiles_dr/d12_7.jpg", "0184cce9ed"], ["./tiles_dr/d12_8.jpg", "a6c82a8c87"], ["./tiles_dr/d12_9.jpg", "525b5e7fc5"], ["./tiles_dr/d13_0.jpg", "b48a39d553"], ["./tiles_dr/d13_1.jpg", "c8ce7c5811"], ["./tiles_dr/d13_10.jpg", "7560b9a4f7"], ["./tiles_dr/d13_2.jpg", "4c319da788"], ["./tiles_dr/d13_3.jpg", "c412faf831"], ["./tiles_dr/d13_4.jpg", "1b6fee3e49"], ["./tiles_dr/d13_5.jpg", "d620c5b4e4"], ["./tiles_dr/d13_6.jpg", "9cb27935bc"], ["./tiles_dr/d13_7.jpg", "98b29fcf30"], ["./tiles_dr/d13_8.jpg", "d44a0d304e"], ["./tiles_dr/d13_9.jpg", "d13cd8e756"], ["./tiles_dr/d14_0.jpg", "3dd079cb65"], ["./tiles_dr/d14_1.jpg", "ce10a21599"], ["./tiles_dr/d14_10.jpg", "6746885ad8"], ["./tiles_dr/d14_2.jpg", "a308bf0e87"], ["./tiles_dr/d14_3.jpg", "122bc53457"], ["./tiles_dr/d14_4.jpg", "24f6cd5d9e"], ["./tiles_dr/d14_5.jpg", "ace3c3a3df"], ["./tiles_dr/d14_6.jpg", "918ef6b247"], ["./tiles_dr/d14_7.jpg", "91092b852f"], ["./tiles_dr/d14_8.jpg", "0b1b03b3fb"], ["./tiles_dr/d14_9.jpg", "a75f1f084a"], ["./tiles_dr/d15_1.jpg", "0e0db70b04"], ["./tiles_dr/d15_10.jpg", "81970a26f0"], ["./tiles_dr/d15_2.jpg", "72e8bb0801"], ["./tiles_dr/d15_3.jpg", "29cd7eb215"], ["./tiles_dr/d15_4.jpg", "7ddae9eee2"], ["./tiles_dr/d15_5.jpg", "9c3a4f347a"], ["./tiles_dr/d15_6.jpg", "2ee04a7e2c"], ["./tiles_dr/d15_7.jpg", "dcaaad5f46"], ["./tiles_dr/d15_8.jpg", "e28ae1f800"], ["./tiles_dr/d15_9.jpg", "4523d331c3"], ["./tiles_dr/d16_1.jpg", "c707d55b4a"], ["./tiles_dr/d16_10.jpg", "4b3a79c66a"], ["./tiles_dr/d16_2.jpg", "6b5c8f1bb5"], ["./tiles_dr/d16_3.jpg", "287870527e"], ["./tiles_dr/d16_4.jpg", "7ffc15373d"], ["./tiles_dr/d16_5.jpg", "ffb606d410"], ["./tiles_dr/d16_6.jpg", "a0d2c5fcd0"], ["./tiles_dr/d16_7.jpg", "db3bb2d373"], ["./tiles_dr/d16_8.jpg", "ada9ea03ca"], ["./tiles_dr/d16_9.jpg", "86e4a01eec"], ["./tiles_dr/d17_10.jpg", "6fef76e89d"], ["./tiles_dr/d17_2.jpg", "3b2a3bdd19"], ["./tiles_dr/d17_3.jpg", "ced627048f"], ["./tiles_dr/d17_4.jpg", "5c1f37f6a1"], ["./tiles_dr/d17_5.jpg", "8e150bd086"], ["./tiles_dr/d17_6.jpg", "166c025250"], ["./tiles_dr/d17_7.jpg", "9fe1869ad4"], ["./tiles_dr/d17_8.jpg", "9c2bc7f758"], ["./tiles_dr/d17_9.jpg", "23674ebbb8"], ["./tiles_dr/d18_10.jpg", "4ebae4bccd"], ["./tiles_dr/d18_6.jpg", "b14d13371d"], ["./tiles_dr/d18_7.jpg", "5b83013c52"], ["./tiles_dr/d18_8.jpg", "0e9424488a"], ["./tiles_dr/d18_9.jpg", "b9b40d829e"], ["./tiles_hi/h1_6.jpg", "f3188a36e0"], ["./tiles_hi/h5_0.jpg", "d39ecfb674"], ["./tiles_hi/h5_1.jpg", "362adb9110"], ["./tiles_hi/h5_3.jpg", "5bcd0dba45"], ["./tiles_hi/h5_4.jpg", "12d21e0061"], ["./tiles_hi/h5_5.jpg", "5321587f4a"], ["./tiles_hi/h5_6.jpg", "a0b4ed3721"], ["./tiles_hi/h6_0.jpg", "8c34a7a999"], ["./tiles_hi/h6_1.jpg", "54b96ee68c"], ["./tiles_hi/h6_2.jpg", "1b44b287d2"], ["./tiles_hi/h6_3.jpg", "eba6ea15ae"], ["./tiles_hi/h6_4.jpg", "5a040e2d99"], ["./tiles_hi/h6_5.jpg", "10b6766a2c"], ["./tiles_hi/h6_6.jpg", "cb66a3137c"], ["./tiles_hi/h7_0.jpg", "674b2e8ba4"], ["./tiles_hi/h7_1.jpg", "ec2b200fd0"], ["./tiles_hi/h7_2.jpg", "28a3f8a6b2"], ["./tiles_hi/h7_3.jpg", "515e07d61a"], ["./tiles_hi/h7_4.jpg", "717fb1d0cf"], ["./tiles_hi/h7_5.jpg", "836af6c8c3"], ["./tiles_hi/h7_6.jpg", "36160d5fa3"], ["./tiles_hi/h8_0.jpg", "8d69977fe6"], ["./tiles_hi/h8_1.jpg", "faf8ee4f6e"], ["./tiles_hi/h8_2.jpg", "83236a9a9e"], ["./tiles_hi/h8_3.jpg", "93240944dd"], ["./tiles_hi/h8_4.jpg", "9280fb65db"], ["./tiles_hi/h8_5.jpg", "51e893541b"], ["./tiles_hi/h9_3.jpg", "ad96dee5ae"], ["./tiles_hi/h9_4.jpg", "10069f2257"], ["./tiles_hi/h9_5.jpg", "bf2fd464eb"]];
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
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('gtf-campo-') && k !== VERSION) || k === 'gtf-mapa-dx-1' || k === 'gtf-mapa-dx-2').map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
  if (url.pathname.includes('/tiles_dx3/')) {
    e.respondWith(caches.open('gtf-mapa-dx-3').then(async c => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
    return;
  }
  // página da agenda, arquivos de aviso, gerador de lembretes e os apps Produção e Trato (que têm o seu próprio cache) não passam por aqui
  if (/\/(agenda\.html|avisos\/|ev\/|producao\/|trato\/|estoque\/)/.test(url.pathname)) return;
  const key = req.mode === 'navigate' ? KEY[new URL('./index.html', self.location).pathname] : KEY[url.pathname];
  if (!key) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(key)).then(hit => hit || fetch(req)).catch(() => fetch(req)));
});
