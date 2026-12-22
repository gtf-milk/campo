/* Caderno de Campo GTF Milk: guarda o app no celular para abrir sem sinal. */
// Cada arquivo é guardado com a marca do seu conteúdo (hash). Numa versão nova, o que não mudou é copiado do que já
// está no celular e só o que mudou é baixado (direto do servidor, sem pegar cópia velha guardada pelo navegador).
const VERSION = 'gtf-campo-2026.12.21-2213';
const OCR_CACHE = 'gtf-ocr-5.1.1';
const ASSETS = [["./", "63b9cbeb3e"], ["./app.js", "03bcd3d9d1"], ["./bezerra.jpg", "c675bbbf66"], ["./chunks/chunk-2SNLK4DW.js", "dd779be6c4"], ["./chunks/chunk-E765PD3O.js", "ff7334731e"], ["./chunks/chunk-XATEI273.js", "1af68c1f6b"], ["./chunks/html2canvas-I5UL5IWN.js", "40dab81a3b"], ["./chunks/index.es-46VNOQO6.js", "c30c6aa959"], ["./chunks/jspdf.es.min-FUARO66E.js", "48ed5599c2"], ["./chunks/jspdf.plugin.autotable-3BCRFA2N.js", "264970f08d"], ["./chunks/purify-4MB3RL6V.js", "c02c555935"], ["./fonts/barlow-latin-400-normal.woff2", "81419bf5ab"], ["./fonts/barlow-latin-500-normal.woff2", "8e986e86d5"], ["./fonts/barlow-latin-600-normal.woff2", "a1e2a2d7d4"], ["./fonts/barlow-latin-700-normal.woff2", "15481e4eab"], ["./fonts/barlow-semi-condensed-latin-500-normal.woff2", "69988ca9d2"], ["./fonts/barlow-semi-condensed-latin-600-normal.woff2", "64a19a7caf"], ["./fonts/barlow-semi-condensed-latin-700-normal.woff2", "d829c77621"], ["./icons/apple-touch-icon.png", "5147d83aea"], ["./icons/favicon-48.png", "97b2c6549b"], ["./icons/icon-192.png", "0162ec0ad1"], ["./icons/icon-512.png", "81e72fb1fc"], ["./icons/icon-maskable-512.png", "b81fc843b5"], ["./index.html", "63b9cbeb3e"], ["./lembrete-6h.ics", "cdba6ea34f"], ["./manifest.webmanifest", "320165794a"], ["./og.jpg", "94074f39de"], ["./tiles/t0_0.jpg", "bbbaceff9a"], ["./tiles/t0_1.jpg", "b4ad7f409f"], ["./tiles/t0_2.jpg", "e3839366e4"], ["./tiles/t0_3.jpg", "886c5bd907"], ["./tiles/t0_4.jpg", "77784facc8"], ["./tiles/t1_0.jpg", "3750714f19"], ["./tiles/t1_1.jpg", "998cac9c83"], ["./tiles/t1_2.jpg", "a14a059478"], ["./tiles/t1_3.jpg", "69777e750b"], ["./tiles/t1_4.jpg", "9b61872129"], ["./tiles/t2_0.jpg", "c53ff71ecd"], ["./tiles/t2_1.jpg", "c987eb05c7"], ["./tiles/t2_2.jpg", "4c94b7e74d"], ["./tiles/t2_3.jpg", "d24a2479c0"], ["./tiles/t2_4.jpg", "a0f52c676e"], ["./tiles/t3_0.jpg", "9e92d28004"], ["./tiles/t3_1.jpg", "4ff269d87b"], ["./tiles/t3_2.jpg", "3500ed40f0"], ["./tiles/t3_3.jpg", "b7019c8bf3"], ["./tiles/t3_4.jpg", "c731a4bc52"], ["./tiles_dr/d11_1.jpg", "fd737ea220"], ["./tiles_dr/d11_2.jpg", "11eb79f092"], ["./tiles_dr/d11_6.jpg", "57df7fdadd"], ["./tiles_dr/d11_7.jpg", "7b233c7309"], ["./tiles_dr/d12_1.jpg", "682b498d35"], ["./tiles_dr/d12_10.jpg", "46744d2523"], ["./tiles_dr/d12_2.jpg", "c9092c64d9"], ["./tiles_dr/d12_3.jpg", "e9a3739fcf"], ["./tiles_dr/d12_4.jpg", "a03490d89b"], ["./tiles_dr/d12_5.jpg", "a7cc0ff652"], ["./tiles_dr/d12_6.jpg", "ae7d3ebd27"], ["./tiles_dr/d12_7.jpg", "e2415b508a"], ["./tiles_dr/d12_8.jpg", "75107ab0bf"], ["./tiles_dr/d12_9.jpg", "cde73bd496"], ["./tiles_dr/d13_0.jpg", "108b389720"], ["./tiles_dr/d13_1.jpg", "7addbd8917"], ["./tiles_dr/d13_10.jpg", "3792f0b052"], ["./tiles_dr/d13_2.jpg", "12479286a0"], ["./tiles_dr/d13_3.jpg", "34ecf0e482"], ["./tiles_dr/d13_4.jpg", "28946063df"], ["./tiles_dr/d13_5.jpg", "5f31b6d681"], ["./tiles_dr/d13_6.jpg", "c835814089"], ["./tiles_dr/d13_7.jpg", "36c7276268"], ["./tiles_dr/d13_8.jpg", "f9273e8e98"], ["./tiles_dr/d13_9.jpg", "608208a550"], ["./tiles_dr/d14_0.jpg", "32a2a7e26c"], ["./tiles_dr/d14_1.jpg", "a0a1f5171d"], ["./tiles_dr/d14_10.jpg", "5ff4f0fe19"], ["./tiles_dr/d14_2.jpg", "fd5fd969cc"], ["./tiles_dr/d14_3.jpg", "08e3e11adb"], ["./tiles_dr/d14_4.jpg", "5bb8ef2909"], ["./tiles_dr/d14_5.jpg", "4622d1a326"], ["./tiles_dr/d14_6.jpg", "8c79e6892a"], ["./tiles_dr/d14_7.jpg", "a7f608db66"], ["./tiles_dr/d14_8.jpg", "c797d5abd8"], ["./tiles_dr/d14_9.jpg", "8a6d01188e"], ["./tiles_dr/d15_1.jpg", "0efd704a34"], ["./tiles_dr/d15_10.jpg", "06b6bafc07"], ["./tiles_dr/d15_2.jpg", "537e96750f"], ["./tiles_dr/d15_3.jpg", "50f53f5b65"], ["./tiles_dr/d15_4.jpg", "c213ea6ce6"], ["./tiles_dr/d15_5.jpg", "8692990ddc"], ["./tiles_dr/d15_6.jpg", "c7c4809b66"], ["./tiles_dr/d15_7.jpg", "bbb9e387d4"], ["./tiles_dr/d15_8.jpg", "73cb563cd4"], ["./tiles_dr/d15_9.jpg", "7d0dfb6f92"], ["./tiles_dr/d16_1.jpg", "aeebbdb3a2"], ["./tiles_dr/d16_10.jpg", "89bdfbcb35"], ["./tiles_dr/d16_2.jpg", "06971778d1"], ["./tiles_dr/d16_3.jpg", "5486f09037"], ["./tiles_dr/d16_4.jpg", "491bc35c48"], ["./tiles_dr/d16_5.jpg", "9a2908e723"], ["./tiles_dr/d16_6.jpg", "e3b0e52659"], ["./tiles_dr/d16_7.jpg", "ab46fdc447"], ["./tiles_dr/d16_8.jpg", "cd4ffbd78e"], ["./tiles_dr/d16_9.jpg", "e508e4b75e"], ["./tiles_dr/d17_10.jpg", "228d438ec0"], ["./tiles_dr/d17_2.jpg", "9469615407"], ["./tiles_dr/d17_3.jpg", "48ead72d44"], ["./tiles_dr/d17_4.jpg", "8b9ed40b57"], ["./tiles_dr/d17_5.jpg", "1eacb48404"], ["./tiles_dr/d17_6.jpg", "334810dcda"], ["./tiles_dr/d17_7.jpg", "becdbe1bc5"], ["./tiles_dr/d17_8.jpg", "f5e99a17b6"], ["./tiles_dr/d17_9.jpg", "9e551e04b3"], ["./tiles_dr/d18_10.jpg", "ec92b52b88"], ["./tiles_dr/d18_6.jpg", "16907b0189"], ["./tiles_dr/d18_7.jpg", "1352c3a2f2"], ["./tiles_dr/d18_8.jpg", "e987080859"], ["./tiles_dr/d18_9.jpg", "c5e0dbbc9d"], ["./tiles_hi/h1_6.jpg", "e0f1274b78"], ["./tiles_hi/h5_0.jpg", "76455a402f"], ["./tiles_hi/h5_1.jpg", "045032aeee"], ["./tiles_hi/h5_3.jpg", "b3544d6e6f"], ["./tiles_hi/h5_4.jpg", "7079c48c14"], ["./tiles_hi/h5_5.jpg", "04b7292208"], ["./tiles_hi/h5_6.jpg", "45aac0e05f"], ["./tiles_hi/h6_0.jpg", "9384451200"], ["./tiles_hi/h6_1.jpg", "25cce93514"], ["./tiles_hi/h6_2.jpg", "bf7f9b69d5"], ["./tiles_hi/h6_3.jpg", "28e0fe9cc6"], ["./tiles_hi/h6_4.jpg", "ad50530376"], ["./tiles_hi/h6_5.jpg", "ba3f41c577"], ["./tiles_hi/h6_6.jpg", "34f60eee16"], ["./tiles_hi/h7_0.jpg", "eb19093354"], ["./tiles_hi/h7_1.jpg", "71773e824c"], ["./tiles_hi/h7_2.jpg", "c7f2e16754"], ["./tiles_hi/h7_3.jpg", "a2a61de5d0"], ["./tiles_hi/h7_4.jpg", "37fe0974a6"], ["./tiles_hi/h7_5.jpg", "f93437bf32"], ["./tiles_hi/h7_6.jpg", "f899856c55"], ["./tiles_hi/h8_0.jpg", "bf55f25f47"], ["./tiles_hi/h8_1.jpg", "250137c47c"], ["./tiles_hi/h8_2.jpg", "a0cb409cb2"], ["./tiles_hi/h8_3.jpg", "61cb6a97b3"], ["./tiles_hi/h8_4.jpg", "1125f38e13"], ["./tiles_hi/h8_5.jpg", "4ae0cee9bd"], ["./tiles_hi/h9_3.jpg", "170596a40e"], ["./tiles_hi/h9_4.jpg", "d4fd7dcaeb"], ["./tiles_hi/h9_5.jpg", "0d75fe5d2d"]];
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
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('gtf-campo-') && k !== VERSION) || k === 'gtf-mapa-dx-1' || k === 'gtf-mapa-dx-2' || k === 'gtf-mapa-dx-3' || k === 'gtf-mapa-dx-4' || k === 'gtf-mapa-dx-5' || k === 'gtf-mapa-dx-6').map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
  if (url.pathname.includes('/tiles_dx7/')) {
    e.respondWith(caches.open('gtf-mapa-dx-7').then(async c => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
    return;
  }
  // página da agenda, arquivos de aviso, gerador de lembretes e os apps Produção e Trato (que têm o seu próprio cache) não passam por aqui
  if (/\/(agenda\.html|avisos\/|ev\/|producao\/|trato\/|estoque\/)/.test(url.pathname)) return;
  const key = req.mode === 'navigate' ? KEY[new URL('./index.html', self.location).pathname] : KEY[url.pathname];
  if (!key) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(key)).then(hit => hit || fetch(req)).catch(() => fetch(req)));
});
