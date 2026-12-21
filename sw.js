/* Caderno de Campo GTF Milk: guarda o app no celular para abrir sem sinal. */
// Cada arquivo é guardado com a marca do seu conteúdo (hash). Numa versão nova, o que não mudou é copiado do que já
// está no celular e só o que mudou é baixado (direto do servidor, sem pegar cópia velha guardada pelo navegador).
const VERSION = 'gtf-campo-2026.12.21-0843';
const OCR_CACHE = 'gtf-ocr-5.1.1';
const ASSETS = [["./", "6cd7b2ff2e"], ["./app.js", "12943f742e"], ["./bezerra.jpg", "c675bbbf66"], ["./chunks/chunk-2SNLK4DW.js", "dd779be6c4"], ["./chunks/chunk-E765PD3O.js", "ff7334731e"], ["./chunks/chunk-XATEI273.js", "1af68c1f6b"], ["./chunks/html2canvas-I5UL5IWN.js", "40dab81a3b"], ["./chunks/index.es-46VNOQO6.js", "c30c6aa959"], ["./chunks/jspdf.es.min-FUARO66E.js", "48ed5599c2"], ["./chunks/jspdf.plugin.autotable-3BCRFA2N.js", "264970f08d"], ["./chunks/purify-4MB3RL6V.js", "c02c555935"], ["./fonts/barlow-latin-400-normal.woff2", "81419bf5ab"], ["./fonts/barlow-latin-500-normal.woff2", "8e986e86d5"], ["./fonts/barlow-latin-600-normal.woff2", "a1e2a2d7d4"], ["./fonts/barlow-latin-700-normal.woff2", "15481e4eab"], ["./fonts/barlow-semi-condensed-latin-500-normal.woff2", "69988ca9d2"], ["./fonts/barlow-semi-condensed-latin-600-normal.woff2", "64a19a7caf"], ["./fonts/barlow-semi-condensed-latin-700-normal.woff2", "d829c77621"], ["./icons/apple-touch-icon.png", "5147d83aea"], ["./icons/favicon-48.png", "97b2c6549b"], ["./icons/icon-192.png", "0162ec0ad1"], ["./icons/icon-512.png", "81e72fb1fc"], ["./icons/icon-maskable-512.png", "b81fc843b5"], ["./index.html", "6cd7b2ff2e"], ["./lembrete-6h.ics", "cdba6ea34f"], ["./manifest.webmanifest", "320165794a"], ["./og.jpg", "94074f39de"], ["./tiles/t0_0.jpg", "bbbaceff9a"], ["./tiles/t0_1.jpg", "b4448eb0a6"], ["./tiles/t0_2.jpg", "d1dab6071b"], ["./tiles/t0_3.jpg", "886c5bd907"], ["./tiles/t0_4.jpg", "77784facc8"], ["./tiles/t1_0.jpg", "a4e8273bbd"], ["./tiles/t1_1.jpg", "79b8846a70"], ["./tiles/t1_2.jpg", "4cd9ccb35a"], ["./tiles/t1_3.jpg", "0902540ca6"], ["./tiles/t1_4.jpg", "9b61872129"], ["./tiles/t2_0.jpg", "052c419ed8"], ["./tiles/t2_1.jpg", "bc43bb07f3"], ["./tiles/t2_2.jpg", "a971241877"], ["./tiles/t2_3.jpg", "d24a2479c0"], ["./tiles/t2_4.jpg", "a0f52c676e"], ["./tiles/t3_0.jpg", "d568fa08c8"], ["./tiles/t3_1.jpg", "dc6e0c77f8"], ["./tiles/t3_2.jpg", "4a0195b293"], ["./tiles/t3_3.jpg", "b7019c8bf3"], ["./tiles/t3_4.jpg", "c731a4bc52"], ["./tiles_dr/d11_1.jpg", "a263094c5c"], ["./tiles_dr/d11_2.jpg", "e211a061b7"], ["./tiles_dr/d11_6.jpg", "e2482deb3b"], ["./tiles_dr/d11_7.jpg", "ae91f543dd"], ["./tiles_dr/d12_1.jpg", "ee58c6ba28"], ["./tiles_dr/d12_10.jpg", "0b0c237ddc"], ["./tiles_dr/d12_2.jpg", "f8404945f9"], ["./tiles_dr/d12_3.jpg", "7132d0f470"], ["./tiles_dr/d12_4.jpg", "84930b79b0"], ["./tiles_dr/d12_5.jpg", "b6f89c1de2"], ["./tiles_dr/d12_6.jpg", "41b27cf992"], ["./tiles_dr/d12_7.jpg", "98753d9539"], ["./tiles_dr/d12_8.jpg", "18b72dfb07"], ["./tiles_dr/d12_9.jpg", "09632a414e"], ["./tiles_dr/d13_0.jpg", "362605a5d3"], ["./tiles_dr/d13_1.jpg", "07f11f03cf"], ["./tiles_dr/d13_10.jpg", "8ee18acf9b"], ["./tiles_dr/d13_2.jpg", "302883f74b"], ["./tiles_dr/d13_3.jpg", "b71db5b72c"], ["./tiles_dr/d13_4.jpg", "bf3aa46981"], ["./tiles_dr/d13_5.jpg", "5ce8c08bb4"], ["./tiles_dr/d13_6.jpg", "1d48d82fa6"], ["./tiles_dr/d13_7.jpg", "a07c91f269"], ["./tiles_dr/d13_8.jpg", "10f7845855"], ["./tiles_dr/d13_9.jpg", "79b00cfed9"], ["./tiles_dr/d14_0.jpg", "94dde4597c"], ["./tiles_dr/d14_1.jpg", "22037fd1a9"], ["./tiles_dr/d14_10.jpg", "eb227aa446"], ["./tiles_dr/d14_2.jpg", "d953ad0122"], ["./tiles_dr/d14_3.jpg", "4c4e8f9bca"], ["./tiles_dr/d14_4.jpg", "270da4712b"], ["./tiles_dr/d14_5.jpg", "d201a9673e"], ["./tiles_dr/d14_6.jpg", "926e7c0112"], ["./tiles_dr/d14_7.jpg", "78c99eafd2"], ["./tiles_dr/d14_8.jpg", "4ea142f804"], ["./tiles_dr/d14_9.jpg", "43aed6aa94"], ["./tiles_dr/d15_1.jpg", "a934aeb917"], ["./tiles_dr/d15_10.jpg", "6fa4e8c58a"], ["./tiles_dr/d15_2.jpg", "c1209082e3"], ["./tiles_dr/d15_3.jpg", "cddf5eab5b"], ["./tiles_dr/d15_4.jpg", "b6be8e0582"], ["./tiles_dr/d15_5.jpg", "be85089624"], ["./tiles_dr/d15_6.jpg", "95ac600798"], ["./tiles_dr/d15_7.jpg", "76d82abe34"], ["./tiles_dr/d15_8.jpg", "a8f002b89b"], ["./tiles_dr/d15_9.jpg", "d15a8241e2"], ["./tiles_dr/d16_1.jpg", "0c3d70c04e"], ["./tiles_dr/d16_10.jpg", "54a346ab89"], ["./tiles_dr/d16_2.jpg", "a42548cfff"], ["./tiles_dr/d16_3.jpg", "f5ca134226"], ["./tiles_dr/d16_4.jpg", "374a30b25b"], ["./tiles_dr/d16_5.jpg", "389e086983"], ["./tiles_dr/d16_6.jpg", "60706d5107"], ["./tiles_dr/d16_7.jpg", "023aaa19f0"], ["./tiles_dr/d16_8.jpg", "1104c1c894"], ["./tiles_dr/d16_9.jpg", "75304a551b"], ["./tiles_dr/d17_10.jpg", "f441c225a6"], ["./tiles_dr/d17_2.jpg", "bd72e1a7b2"], ["./tiles_dr/d17_3.jpg", "9db7c7115e"], ["./tiles_dr/d17_4.jpg", "24a754adcf"], ["./tiles_dr/d17_5.jpg", "579d26d8a9"], ["./tiles_dr/d17_6.jpg", "ac4de2125e"], ["./tiles_dr/d17_7.jpg", "bca088afd8"], ["./tiles_dr/d17_8.jpg", "1f75e0a734"], ["./tiles_dr/d17_9.jpg", "0a64a255b0"], ["./tiles_dr/d18_10.jpg", "1ed9c8360d"], ["./tiles_dr/d18_6.jpg", "59267332f2"], ["./tiles_dr/d18_7.jpg", "2debb72f62"], ["./tiles_dr/d18_8.jpg", "a5cae674dc"], ["./tiles_dr/d18_9.jpg", "afaf0913d9"], ["./tiles_hi/h1_6.jpg", "ff9460382a"], ["./tiles_hi/h5_0.jpg", "671d95f5d2"], ["./tiles_hi/h5_1.jpg", "c031ae6627"], ["./tiles_hi/h5_3.jpg", "8679a7a9d6"], ["./tiles_hi/h5_4.jpg", "c7600fa7a0"], ["./tiles_hi/h5_5.jpg", "ab973a72b2"], ["./tiles_hi/h5_6.jpg", "e65e0f1a79"], ["./tiles_hi/h6_0.jpg", "00c66e2449"], ["./tiles_hi/h6_1.jpg", "bcc5395ef0"], ["./tiles_hi/h6_2.jpg", "aa12a1ba82"], ["./tiles_hi/h6_3.jpg", "dc7856fc52"], ["./tiles_hi/h6_4.jpg", "c8c559541a"], ["./tiles_hi/h6_5.jpg", "ee0bb1aa88"], ["./tiles_hi/h6_6.jpg", "6807414ead"], ["./tiles_hi/h7_0.jpg", "20de876de9"], ["./tiles_hi/h7_1.jpg", "a6b09a7d11"], ["./tiles_hi/h7_2.jpg", "385d72e18c"], ["./tiles_hi/h7_3.jpg", "2b729df5a0"], ["./tiles_hi/h7_4.jpg", "52abea3825"], ["./tiles_hi/h7_5.jpg", "9b5a8ddf83"], ["./tiles_hi/h7_6.jpg", "36f9faf33a"], ["./tiles_hi/h8_0.jpg", "9e4a42d90a"], ["./tiles_hi/h8_1.jpg", "92b9040c8b"], ["./tiles_hi/h8_2.jpg", "81141399ff"], ["./tiles_hi/h8_3.jpg", "23c936ac7b"], ["./tiles_hi/h8_4.jpg", "cf504fcf77"], ["./tiles_hi/h8_5.jpg", "a60adca848"], ["./tiles_hi/h9_3.jpg", "e8b4d8f658"], ["./tiles_hi/h9_4.jpg", "82e37064fa"], ["./tiles_hi/h9_5.jpg", "de0d06c536"]];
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
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('gtf-campo-') && k !== VERSION) || k === 'gtf-mapa-dx-1' || k === 'gtf-mapa-dx-2' || k === 'gtf-mapa-dx-3' || k === 'gtf-mapa-dx-4').map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
  if (url.pathname.includes('/tiles_dx5/')) {
    e.respondWith(caches.open('gtf-mapa-dx-5').then(async c => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
    return;
  }
  // página da agenda, arquivos de aviso, gerador de lembretes e os apps Produção e Trato (que têm o seu próprio cache) não passam por aqui
  if (/\/(agenda\.html|avisos\/|ev\/|producao\/|trato\/|estoque\/)/.test(url.pathname)) return;
  const key = req.mode === 'navigate' ? KEY[new URL('./index.html', self.location).pathname] : KEY[url.pathname];
  if (!key) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(key)).then(hit => hit || fetch(req)).catch(() => fetch(req)));
});
