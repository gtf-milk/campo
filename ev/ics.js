// Monta o arquivo de agenda (.ics) de um lembrete do Caderno de campo. Usado pela página agenda.html e pelo ev/sw.js.
function gtfIcsParams(sp) {
  const t = (sp.get('t') || '').trim().slice(0, 200), d = sp.get('d') || '', h = sp.get('h') || '', n = (sp.get('n') || '').trim().slice(0, 400);
  return t && /^\d{4}-\d{2}-\d{2}$/.test(d) && /^\d\d:\d\d$/.test(h) ? (n ? { t, d, h, n } : { t, d, h }) : null;
}
function gtfIcs(p) {
  const esc = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const enc = new TextEncoder();
  const fold = line => {   // linhas de no máximo 75 bytes (regra do formato)
    const out = []; let cur = '', n = 0;
    for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 73) { out.push(cur); cur = ' ' + ch; n = 1 + b; } else { cur += ch; n += b; } }
    out.push(cur); return out.join('\r\n');
  };
  const D = p.d.replace(/-/g, ''), H = p.h.replace(':', '');
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const uid = 'lembrete-' + D + H + '-' + Math.random().toString(36).slice(2, 10) + '@gtf-milk.github.io';
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GTF Milk//Caderno de campo//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE', 'TZID:America/Sao_Paulo', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:-0300', 'TZOFFSETTO:-0300', 'TZNAME:-03', 'END:STANDARD', 'END:VTIMEZONE',
    'BEGIN:VEVENT', 'UID:' + uid, 'DTSTAMP:' + now, 'DTSTART;TZID=America/Sao_Paulo:' + D + 'T' + H + '00', 'DURATION:PT10M',
    'SUMMARY:' + esc('Lembrete: ' + p.t), 'DESCRIPTION:' + esc((p.n ? p.n + '\n\n' : '') + 'Caderno de campo GTF Milk. Depois de fazer, marque como feito no app.'),
    'URL:https://gtf-milk.github.io/campo/', 'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(p.t), 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
  return L.map(fold).join('\r\n') + '\r\n';
}

// Aviso diário (repete todo dia) na hora escolhida
function gtfIcsAvisoParam(sp) { const h = sp.get('aviso') || sp.get('h') || ''; return /^\d\d:\d\d$/.test(h) ? h : null; }
function gtfIcsDaily(h) {
  const H = h.replace(':', ''), now = new Date(), d = new Date(now.getTime() - 3 * 3600e3 + 86400e3);   // começa amanhã (horário de Brasília)
  const D = d.toISOString().slice(0, 10).replace(/-/g, ''), st = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GTF Milk//Caderno de campo//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE', 'TZID:America/Sao_Paulo', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:-0300', 'TZOFFSETTO:-0300', 'TZNAME:-03', 'END:STANDARD', 'END:VTIMEZONE',
    'BEGIN:VEVENT', 'UID:lembretes-diarios-' + H + '@gtf-milk.github.io', 'DTSTAMP:' + st, 'DTSTART;TZID=America/Sao_Paulo:' + D + 'T' + H + '00', 'DURATION:PT5M', 'RRULE:FREQ=DAILY',
    'SUMMARY:Ver os lembretes do dia', 'DESCRIPTION:Abrir o Caderno de campo. Lembretes não marcados continuam aparecendo até serem feitos.',
    'URL:https://gtf-milk.github.io/campo/', 'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Ver os lembretes do dia', 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
}
