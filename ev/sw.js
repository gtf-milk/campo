// Gera o arquivo de agenda do lembrete aqui mesmo no celular: o texto do lembrete não sai do aparelho.
importScripts('ics.js');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (!u.pathname.endsWith('/ev/lembrete.ics')) return;
  const p = gtfIcsParams(u.searchParams);
  e.respondWith(p ? new Response(gtfIcs(p), { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' } })
                  : new Response('Lembrete incompleto. Volte ao app e toque de novo.', { status: 400, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
});
