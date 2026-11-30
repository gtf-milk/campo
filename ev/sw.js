// Funciona sem internet depois da primeira vez: guarda a página da agenda e monta os arquivos de aviso aqui
// mesmo no celular (o texto do lembrete não sai do aparelho).
const C = 'gtf-ev-3';
const FILES = ['./agenda.html', './ics.js'];
importScripts('ics.js');
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gtf-ev-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const cal = body => new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' } });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  if (u.pathname.endsWith('/ev/lembrete.ics')) {
    const p = gtfIcsParams(u.searchParams);
    e.respondWith(p ? cal(gtfIcs(p)) : new Response('Lembrete incompleto. Volte ao app e toque de novo.', { status: 400, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
    return;
  }
  if (u.pathname.endsWith('/ev/aviso.ics')) {
    const h = gtfIcsAvisoParam(u.searchParams);
    e.respondWith(h ? cal(gtfIcsDaily(h)) : new Response('Hora inválida.', { status: 400 }));
    return;
  }
  // página e script: da rede quando tem sinal (e atualiza a cópia), senão da cópia guardada
  if (e.request.method === 'GET' && /\/ev\/(agenda\.html|ics\.js)?$/.test(u.pathname)) {
    const key = u.pathname.endsWith('ics.js') ? './ics.js' : './agenda.html';
    e.respondWith(fetch(e.request).then(r => { if (r.ok) caches.open(C).then(c => c.put(key, r.clone())); return r; })
      .catch(() => caches.open(C).then(c => c.match(key))));
  }
});
