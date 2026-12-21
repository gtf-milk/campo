/* Caderno de Campo GTF Milk: guarda o app no celular para abrir sem sinal. */
// Cada arquivo é guardado com a marca do seu conteúdo (hash). Numa versão nova, o que não mudou é copiado do que já
// está no celular e só o que mudou é baixado (direto do servidor, sem pegar cópia velha guardada pelo navegador).
const VERSION = 'gtf-campo-2026.12.21-0339';
const OCR_CACHE = 'gtf-ocr-5.1.1';
const ASSETS = [["./", "990aebf567"], ["./app.js", "6dcfc682f1"], ["./bezerra.jpg", "c675bbbf66"], ["./chunks/chunk-2SNLK4DW.js", "dd779be6c4"], ["./chunks/chunk-E765PD3O.js", "ff7334731e"], ["./chunks/chunk-XATEI273.js", "1af68c1f6b"], ["./chunks/html2canvas-I5UL5IWN.js", "40dab81a3b"], ["./chunks/index.es-46VNOQO6.js", "c30c6aa959"], ["./chunks/jspdf.es.min-FUARO66E.js", "48ed5599c2"], ["./chunks/jspdf.plugin.autotable-3BCRFA2N.js", "264970f08d"], ["./chunks/purify-4MB3RL6V.js", "c02c555935"], ["./fonts/barlow-latin-400-normal.woff2", "81419bf5ab"], ["./fonts/barlow-latin-500-normal.woff2", "8e986e86d5"], ["./fonts/barlow-latin-600-normal.woff2", "a1e2a2d7d4"], ["./fonts/barlow-latin-700-normal.woff2", "15481e4eab"], ["./fonts/barlow-semi-condensed-latin-500-normal.woff2", "69988ca9d2"], ["./fonts/barlow-semi-condensed-latin-600-normal.woff2", "64a19a7caf"], ["./fonts/barlow-semi-condensed-latin-700-normal.woff2", "d829c77621"], ["./icons/apple-touch-icon.png", "5147d83aea"], ["./icons/favicon-48.png", "97b2c6549b"], ["./icons/icon-192.png", "0162ec0ad1"], ["./icons/icon-512.png", "81e72fb1fc"], ["./icons/icon-maskable-512.png", "b81fc843b5"], ["./index.html", "990aebf567"], ["./lembrete-6h.ics", "cdba6ea34f"], ["./manifest.webmanifest", "320165794a"], ["./og.jpg", "94074f39de"], ["./tiles/t0_0.jpg", "bbbaceff9a"], ["./tiles/t0_1.jpg", "df75782d1f"], ["./tiles/t0_2.jpg", "7c9b6cdc0f"], ["./tiles/t0_3.jpg", "886c5bd907"], ["./tiles/t0_4.jpg", "77784facc8"], ["./tiles/t1_0.jpg", "f68676f19c"], ["./tiles/t1_1.jpg", "a08a669af3"], ["./tiles/t1_2.jpg", "44a660992b"], ["./tiles/t1_3.jpg", "d7634ceb61"], ["./tiles/t1_4.jpg", "9b61872129"], ["./tiles/t2_0.jpg", "ecd3be4d59"], ["./tiles/t2_1.jpg", "1f83e01da5"], ["./tiles/t2_2.jpg", "13c4da301e"], ["./tiles/t2_3.jpg", "d24a2479c0"], ["./tiles/t2_4.jpg", "a0f52c676e"], ["./tiles/t3_0.jpg", "7527bd5b7b"], ["./tiles/t3_1.jpg", "3e28991c38"], ["./tiles/t3_2.jpg", "837a027828"], ["./tiles/t3_3.jpg", "b7019c8bf3"], ["./tiles/t3_4.jpg", "c731a4bc52"], ["./tiles_dr/d11_1.jpg", "3d4d8bdf62"], ["./tiles_dr/d11_2.jpg", "29ffb1eeeb"], ["./tiles_dr/d11_6.jpg", "9eb11e0fb3"], ["./tiles_dr/d11_7.jpg", "0c770e5a10"], ["./tiles_dr/d12_1.jpg", "5a72085cab"], ["./tiles_dr/d12_10.jpg", "c6496733d4"], ["./tiles_dr/d12_2.jpg", "26d21c1578"], ["./tiles_dr/d12_3.jpg", "05ecdb8abf"], ["./tiles_dr/d12_4.jpg", "7c3f3182ed"], ["./tiles_dr/d12_5.jpg", "ad60e1b941"], ["./tiles_dr/d12_6.jpg", "94f0b72391"], ["./tiles_dr/d12_7.jpg", "d16c057032"], ["./tiles_dr/d12_8.jpg", "5f55017b9b"], ["./tiles_dr/d12_9.jpg", "ce00d486fc"], ["./tiles_dr/d13_0.jpg", "0b4f0fa10a"], ["./tiles_dr/d13_1.jpg", "b0a17c7ff1"], ["./tiles_dr/d13_10.jpg", "52c10f17e9"], ["./tiles_dr/d13_2.jpg", "8d052fe937"], ["./tiles_dr/d13_3.jpg", "95d539b29f"], ["./tiles_dr/d13_4.jpg", "4dd18c302f"], ["./tiles_dr/d13_5.jpg", "835616280a"], ["./tiles_dr/d13_6.jpg", "dbf89a612b"], ["./tiles_dr/d13_7.jpg", "7a6df4fc31"], ["./tiles_dr/d13_8.jpg", "69c9c34a3e"], ["./tiles_dr/d13_9.jpg", "dc04816b8f"], ["./tiles_dr/d14_0.jpg", "fd404727fc"], ["./tiles_dr/d14_1.jpg", "094a6a544a"], ["./tiles_dr/d14_10.jpg", "628fd29b3b"], ["./tiles_dr/d14_2.jpg", "a1c531331f"], ["./tiles_dr/d14_3.jpg", "07d459ec87"], ["./tiles_dr/d14_4.jpg", "90966013d2"], ["./tiles_dr/d14_5.jpg", "3f3c20257e"], ["./tiles_dr/d14_6.jpg", "22e7c5a5b2"], ["./tiles_dr/d14_7.jpg", "1b21009784"], ["./tiles_dr/d14_8.jpg", "331501d7c9"], ["./tiles_dr/d14_9.jpg", "e494dbcb93"], ["./tiles_dr/d15_1.jpg", "5b5a2fb3db"], ["./tiles_dr/d15_10.jpg", "c52738bd74"], ["./tiles_dr/d15_2.jpg", "89c6c4a34c"], ["./tiles_dr/d15_3.jpg", "c221e9e8d1"], ["./tiles_dr/d15_4.jpg", "9d027ff805"], ["./tiles_dr/d15_5.jpg", "70b9402f1b"], ["./tiles_dr/d15_6.jpg", "97c70bf560"], ["./tiles_dr/d15_7.jpg", "5134e7f1a4"], ["./tiles_dr/d15_8.jpg", "36237c8037"], ["./tiles_dr/d15_9.jpg", "b712089aa1"], ["./tiles_dr/d16_1.jpg", "c91bd291e0"], ["./tiles_dr/d16_10.jpg", "8c0fea0420"], ["./tiles_dr/d16_2.jpg", "46601d901e"], ["./tiles_dr/d16_3.jpg", "0379ced1ba"], ["./tiles_dr/d16_4.jpg", "1f074547a6"], ["./tiles_dr/d16_5.jpg", "fcfa371989"], ["./tiles_dr/d16_6.jpg", "5cb26998a3"], ["./tiles_dr/d16_7.jpg", "3988a90cb4"], ["./tiles_dr/d16_8.jpg", "1694b8b91f"], ["./tiles_dr/d16_9.jpg", "1a4f212a25"], ["./tiles_dr/d17_10.jpg", "3848ecade7"], ["./tiles_dr/d17_2.jpg", "02a0357054"], ["./tiles_dr/d17_3.jpg", "849ef50f24"], ["./tiles_dr/d17_4.jpg", "8f100bf306"], ["./tiles_dr/d17_5.jpg", "9c24b73234"], ["./tiles_dr/d17_6.jpg", "ee27acb3ca"], ["./tiles_dr/d17_7.jpg", "ef8e8f2cf6"], ["./tiles_dr/d17_8.jpg", "fe49da5d1c"], ["./tiles_dr/d17_9.jpg", "5cd2360127"], ["./tiles_dr/d18_10.jpg", "2f40181d83"], ["./tiles_dr/d18_6.jpg", "248a69fcad"], ["./tiles_dr/d18_7.jpg", "079058e421"], ["./tiles_dr/d18_8.jpg", "3f80c8f5bf"], ["./tiles_dr/d18_9.jpg", "27817e9e41"], ["./tiles_hi/h1_6.jpg", "eed03e0c2a"], ["./tiles_hi/h5_0.jpg", "63fabc78c7"], ["./tiles_hi/h5_1.jpg", "81cf16ac89"], ["./tiles_hi/h5_3.jpg", "538109e122"], ["./tiles_hi/h5_4.jpg", "fdaf604e6b"], ["./tiles_hi/h5_5.jpg", "3c642f2337"], ["./tiles_hi/h5_6.jpg", "3ac73b7409"], ["./tiles_hi/h6_0.jpg", "b07be1564d"], ["./tiles_hi/h6_1.jpg", "2aeb2979d0"], ["./tiles_hi/h6_2.jpg", "a1cc21bcd8"], ["./tiles_hi/h6_3.jpg", "01a91c557d"], ["./tiles_hi/h6_4.jpg", "ced138a619"], ["./tiles_hi/h6_5.jpg", "d6b376cae1"], ["./tiles_hi/h6_6.jpg", "5665185a6a"], ["./tiles_hi/h7_0.jpg", "3fdcb1544b"], ["./tiles_hi/h7_1.jpg", "07ae36c9f6"], ["./tiles_hi/h7_2.jpg", "a75d9d8875"], ["./tiles_hi/h7_3.jpg", "085531473c"], ["./tiles_hi/h7_4.jpg", "e1bc644ae2"], ["./tiles_hi/h7_5.jpg", "4fdd4748e8"], ["./tiles_hi/h7_6.jpg", "c53f64df3f"], ["./tiles_hi/h8_0.jpg", "5ccba3b825"], ["./tiles_hi/h8_1.jpg", "b08a7e601d"], ["./tiles_hi/h8_2.jpg", "fd1c3edce4"], ["./tiles_hi/h8_3.jpg", "813f6cd84e"], ["./tiles_hi/h8_4.jpg", "656c9c70ba"], ["./tiles_hi/h8_5.jpg", "8858db1878"], ["./tiles_hi/h9_3.jpg", "c093690a03"], ["./tiles_hi/h9_4.jpg", "c765cafa03"], ["./tiles_hi/h9_5.jpg", "f3f659a799"]];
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
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('gtf-campo-') && k !== VERSION) || k === 'gtf-mapa-dx-1' || k === 'gtf-mapa-dx-2' || k === 'gtf-mapa-dx-3').map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
  if (url.pathname.includes('/tiles_dx4/')) {
    e.respondWith(caches.open('gtf-mapa-dx-4').then(async c => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
    return;
  }
  // página da agenda, arquivos de aviso, gerador de lembretes e os apps Produção e Trato (que têm o seu próprio cache) não passam por aqui
  if (/\/(agenda\.html|avisos\/|ev\/|producao\/|trato\/|estoque\/)/.test(url.pathname)) return;
  const key = req.mode === 'navigate' ? KEY[new URL('./index.html', self.location).pathname] : KEY[url.pathname];
  if (!key) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(key)).then(hit => hit || fetch(req)).catch(() => fetch(req)));
});
