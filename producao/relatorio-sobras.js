// Relatório de sobras (app Produção): contas por lote no período e PDF para mandar ao Paulo.
// Sobra % do lote no período = total de sobra ÷ total da base (kg tratado, ou teórico quando não pesou o tratado).
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const num = v => (v === '' || v == null || Number.isNaN(+v) ? null : +v);
export const dm = s => { const d = deIso(s); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };

export function diasEntre(de, ate) {
  const out = [], d = deIso(de), f = deIso(ate);
  while (d <= f && out.length < 400) { out.push(iso(d)); d.setDate(d.getDate() + 1); }
  return out;
}

// sobras = { dia: { lotes: { k: { real, consumo, tratado, sobra, kgcb, por } }, tratador } }
export function calcRel(sobras, lotes, de, ate, faixa, extra = {}) {
  const dias = diasEntre(de, ate);
  const porLote = lotes.map(lt => {
    const serie = [];
    let so = 0, base = 0, soT = 0, teoE = 0, trE = 0;
    for (const dia of dias) {
      const v = sobras[dia] && sobras[dia].lotes && sobras[dia].lotes[lt.k];
      if (!v || num(v.sobra) == null) { serie.push({ dia, pct: null }); continue; }
      const con = num(v.consumo), tr = num(v.tratado), s = num(v.sobra), kg = num(v.kgcb);
      const teo = con != null && kg ? con * kg : null, b = tr || teo;
      const pct = b ? (s * 100) / b : null;
      soT += s; if (b) { so += s; base += b; }
      if (tr != null && teo) { teoE += teo; trE += tr; }
      serie.push({ dia, pct, sobra: s, base: b });
    }
    const com = serie.filter(x => x.pct != null);
    return {
      k: lt.k, nome: lt.nome, serie,
      dias: serie.filter(x => x.sobra != null).length,
      sobraKg: soT,
      pct: base ? (so * 100) / base : null,
      erro: teoE ? ((trE - teoE) * 100) / teoE : null,
      acima: com.filter(x => x.pct > faixa.max).map(x => x.dia),
      abaixo: com.filter(x => x.pct < faixa.min).map(x => x.dia),
      maxPct: com.reduce((m, x) => Math.max(m, x.pct), 0),
    };
  });
  // quem anotou: dias em que o nome aparece (no dia ou no lote que ele mandou)
  const quem = {};
  const semNada = [];
  for (const dia of dias) {
    const r = sobras[dia];
    const temSobra = r && Object.values(r.lotes || {}).some(v => num(v.sobra) != null);
    if (!temSobra) { semNada.push(dia); continue; }
    const nomes = new Set(String(r.tratador || '').split('/').map(s => s.trim()).filter(Boolean));
    Object.values(r.lotes || {}).forEach(v => v.por && nomes.add(v.por));
    if (!nomes.size) nomes.add('(sem nome)');
    nomes.forEach(nm => { quem[nm] = quem[nm] || { dias: 0, lotes: 0 }; quem[nm].dias++; });
    Object.values(r.lotes || {}).forEach(v => { if (num(v.sobra) == null) return; const nm = v.por || [...nomes][0]; quem[nm] = quem[nm] || { dias: 0, lotes: 0 }; quem[nm].lotes++; });
  }
  const f1 = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const lista = ds => ds.length > 6 ? ds.slice(0, 6).map(dm).join(', ') + ` e mais ${ds.length - 6}` : ds.map(dm).join(', ');
  const alertas = [];
  for (const l of porLote) {
    if (!l.dias) continue;
    if (l.pct != null && l.pct > faixa.max) alertas.push({ t: 'alto', txt: `${l.nome}: sobra média de ${f1(l.pct)}%, acima da faixa. Comida sobrando no cocho.` });
    else if (l.pct != null && l.pct < faixa.min) alertas.push({ t: 'baixo', txt: `${l.nome}: sobra média de ${f1(l.pct)}%, abaixo da faixa. As vacas podem estar ficando sem comida.` });
    if (l.acima.length) alertas.push({ t: 'alto', txt: `${l.nome}: ${l.acima.length === 1 ? '1 dia' : l.acima.length + ' dias'} acima de ${f1(faixa.max)}% (${lista(l.acima)}).` });
    if (l.abaixo.length) alertas.push({ t: 'baixo', txt: `${l.nome}: ${l.abaixo.length === 1 ? '1 dia' : l.abaixo.length + ' dias'} abaixo de ${f1(faixa.min)}% (${lista(l.abaixo)}).` });
    if (l.erro != null && Math.abs(l.erro) > 5) alertas.push({ t: 'erro', txt: `${l.nome}: erro de carga de ${l.erro > 0 ? '+' : ''}${f1(l.erro)}% (o vagão ${l.erro > 0 ? 'carregou mais' : 'carregou menos'} que a dieta).` });
  }
  // tratos confirmados no app dos tratadores: conta só a partir do primeiro trato confirmado, e não conta hoje (o dia ainda não acabou)
  const trs = Object.values(extra.tratos || {}).filter(t => t && !t.cancelado);
  const tratos = [];
  if (trs.length && extra.tab) {
    const inicio = trs.reduce((m, t) => (t.dia < m ? t.dia : m), '9999'), hj = extra.hoje || '';
    const diasT = dias.filter(d => d >= inicio && (!hj || d < hj));
    for (const l of extra.tab.lotes) {
      let conf = 0, esp = 0; const faltas = [];
      for (const d of diasT) {
        const c = trs.filter(t => t.dia === d && t.aba === l.aba), n = Math.max(1, Math.round(+l.tratos || 1)); // nº de tratos/dia da planilha do Paulo
        conf += Math.min(c.length, n); esp += n;
        if (c.length < n) faltas.push({ dia: d, faltam: n - c.length });
      }
      const nomeL = l.aba.replace(/^lote\s*/i, 'Lote ').toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase()).replace(/\bCcs\b/, 'CCS');
      tratos.push({ aba: l.aba, nome: nomeL, conf, esp, faltas });
      const nf = faltas.reduce((t, f) => t + f.faltam, 0);
      if (nf) alertas.push({ t: 'falta', txt: `${nomeL}: ${nf === 1 ? '1 trato' : nf + ' tratos'} sem confirmação no app dos tratadores (${lista(faltas.map(f => f.dia))}).` });
    }
  }
  // nº de vacas alterado (ou trato cancelado) pelo tratador depois de salvar: fica registrado
  const mudancas = [];
  for (const t of Object.values(extra.tratos || {})) {
    if (!t || t.dia < de || t.dia > ate) continue;
    const nomeL = t.lote || t.aba, turno = t.turno || (t.n > 1 ? `${t.ordem}º trato` : 'Trato do dia');
    for (const a of t.alteracoes || []) mudancas.push({ dia: t.dia, em: a.em, lote: nomeL, turno, tratador: t.tratador || '', txt: `de ${a.antes} para ${a.depois} ${t.un === 'kg' ? 'kg' : 'vacas'}` });
    if (t.cancelado) mudancas.push({ dia: t.dia, em: t.cancelado.em, lote: nomeL, turno, tratador: t.tratador || '', txt: `trato de ${t.vacas} ${t.un === 'kg' ? 'kg' : 'vacas'} cancelado` });
  }
  mudancas.sort((a, b) => (a.em < b.em ? -1 : 1));
  if (semNada.length) alertas.push({ t: 'falta', txt: `${semNada.length === 1 ? '1 dia' : semNada.length + ' dias'} sem nenhuma sobra anotada (${lista(semNada)}).` });
  for (const l of porLote) if (l.dias && l.dias < dias.length - semNada.length) alertas.push({ t: 'falta', txt: `${l.nome}: anotado em ${l.dias} de ${dias.length - semNada.length} dias com anotação.` });
  return { de, ate, dias, faixa, porLote, quem, semNada, alertas, tratos, mudancas };
}

function carregar(src, global) {
  if (window[global]) return Promise.resolve(window[global]);
  return new Promise((ok, erro) => {
    const s = document.createElement('script');
    s.src = src; s.onload = () => ok(window[global]); s.onerror = () => erro(new Error('não carregou ' + src));
    document.head.appendChild(s);
  });
}

// PDF A4 em pé
export async function pdfRel(R) {
  const lib = await carregar('vendor/jspdf.umd.min.js', 'jspdf');
  const doc = new lib.jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, M = 14;
  const VERDE = [44, 91, 59], VERDE_E = [31, 68, 48], FENO = [227, 174, 60], VERM = [198, 40, 40], AMB = [185, 122, 18], CINZA = [90, 107, 112], TINTA = [22, 37, 42], LINHA = [215, 222, 222];
  const f1 = v => v == null ? '-' : v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const f0 = v => v == null ? '-' : Math.round(v).toLocaleString('pt-BR');
  const cor = p => p == null ? CINZA : p > R.faixa.max ? VERM : p < R.faixa.min ? AMB : VERDE;
  let y = 0;
  const pagina = () => { doc.addPage(); y = M; };
  const cabe = h => { if (y + h > 285) pagina(); };
  // cabeçalho
  doc.setFillColor(...VERDE_E); doc.rect(0, 0, W, 30, 'F');
  doc.setFillColor(...FENO); doc.rect(0, 30, W, 1.6, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(18);
  doc.text('Relatório de sobras', M, 14);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5);
  doc.text(`GTF Milk  ·  ${dm(R.de)} a ${dm(R.ate)}/${R.ate.slice(0, 4)}  ·  faixa boa: ${f1(R.faixa.min)}% a ${f1(R.faixa.max)}%`, M, 22);
  doc.setFontSize(8.5); doc.text(`Gerado em ${new Date().toLocaleDateString('pt-BR')} pelo app ${R.app || 'Produção diária'}`, W - M, 22, { align: 'right' });
  y = 40;
  // tabela por lote
  doc.setTextColor(...TINTA); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Resumo por lote', M, y); y += 5;
  const cols = [['Lote', 40, 'left'], ['Dias', 16], ['Sobra (kg)', 26], ['Sobra %', 22], ['Acima', 18], ['Abaixo', 18], ['Erro de carga', 28]];
  const xs = []; let x = M; cols.forEach(c => { xs.push(x); x += c[1]; });
  const linhaTab = (vals, cab, corPct) => {
    doc.setFontSize(cab ? 8.5 : 10); doc.setFont('helvetica', cab ? 'bold' : 'normal');
    vals.forEach((v, i) => {
      const al = cols[i][2] || 'right', xx = al === 'left' ? xs[i] + 1 : xs[i] + cols[i][1] - 1;
      doc.setTextColor(...(cab ? CINZA : i === 3 && corPct ? corPct : TINTA));
      if (i === 3 && !cab) doc.setFont('helvetica', 'bold');
      doc.text(String(v), xx, y, { align: al });
      if (i === 3 && !cab) doc.setFont('helvetica', 'normal');
    });
    y += cab ? 2.5 : 2.8; doc.setDrawColor(...LINHA); doc.setLineWidth(0.2); doc.line(M, y, x, y); y += cab ? 4.5 : 5;
  };
  linhaTab(cols.map(c => c[0].toUpperCase()), true);
  for (const l of R.porLote) linhaTab([l.nome, l.dias, l.dias ? f0(l.sobraKg) : '-', l.pct == null ? '-' : f1(l.pct) + '%', l.acima.length || '-', l.abaixo.length || '-', l.erro == null ? '-' : (l.erro > 0 ? '+' : '') + f1(l.erro) + '%'], false, cor(l.pct));
  doc.setFontSize(8); doc.setTextColor(...CINZA);
  doc.text('Acima / Abaixo = dias com sobra fora da faixa. Erro de carga só nos dias em que o kg tratado foi pesado.', M, y); y += 9;
  // gráfico por lote: uma barra por dia
  doc.setTextColor(...TINTA); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Sobra % de cada dia', M, y); y += 3;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...CINZA);
  y += 3.5;
  const leg = [[VERDE, 'dentro da faixa'], [AMB, 'abaixo'], [VERM, 'acima']];
  let lx = M; leg.forEach(([c, t]) => { doc.setFillColor(...c); doc.rect(lx, y - 2.4, 3, 3, 'F'); doc.text(t, lx + 4.5, y); lx += doc.getTextWidth(t) + 12; });
  doc.text('faixa boa sombreada · dia sem barra = não anotado', lx, y); y += 5;
  const nD = R.dias.length, gx = M + 28, gw = W - M - gx, bw = gw / nD;
  for (const l of R.porLote) {
    const h = 20; cabe(h + 8);
    const topo = Math.max(R.faixa.max * 1.6, l.maxPct * 1.08, 4);
    const yb = y + h; // linha de base
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...TINTA); doc.text(l.nome, M, y + 8);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...CINZA); doc.text(l.pct == null ? 'sem dados' : `média ${f1(l.pct)}%`, M, y + 12.5);
    // faixa boa
    doc.setFillColor(232, 241, 228); doc.rect(gx, yb - (R.faixa.max / topo) * h, gw, ((R.faixa.max - R.faixa.min) / topo) * h, 'F');
    doc.setDrawColor(...LINHA); doc.setLineWidth(0.2); doc.line(gx, yb, gx + gw, yb);
    l.serie.forEach((s, i) => {
      if (s.pct == null) return;
      const bh = Math.max(0.6, (Math.min(s.pct, topo) / topo) * h);
      doc.setFillColor(...cor(s.pct)); doc.rect(gx + i * bw + bw * 0.18, yb - bh, bw * 0.64, bh, 'F');
    });
    doc.setFontSize(6.5); doc.setTextColor(...CINZA);
    const passo = nD > 20 ? 5 : nD > 10 ? 2 : 1;
    R.dias.forEach((d, i) => { if (i % passo === 0 || i === nD - 1) doc.text(String(+d.slice(8)), gx + i * bw + bw / 2, yb + 3.2, { align: 'center' }); });
    doc.text(`${f1(R.faixa.max)}%`, gx - 1, yb - (R.faixa.max / topo) * h + 1, { align: 'right' });
    y = yb + 8;
  }
  // pontos de atenção
  cabe(20); y += 2;
  doc.setTextColor(...TINTA); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Pontos de atenção', M, y); y += 6;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
  const corA = { alto: VERM, baixo: AMB, erro: VERM, falta: CINZA };
  if (!R.alertas.length) { doc.setTextColor(...VERDE); doc.text('Tudo dentro da faixa no período.', M, y); y += 6; }
  for (const a of R.alertas) {
    const ls = doc.splitTextToSize(a.txt, W - 2 * M - 6); cabe(ls.length * 4.6 + 2);
    doc.setFillColor(...corA[a.t]); doc.circle(M + 1.3, y - 1.2, 1.1, 'F');
    doc.setTextColor(...TINTA); doc.text(ls, M + 5, y); y += ls.length * 4.6 + 1.2;
  }
  // quem anotou
  cabe(24); y += 4;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Quem anotou', M, y); y += 6;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
  const qs = Object.entries(R.quem).sort((a, b) => b[1].dias - a[1].dias);
  if (!qs.length) { doc.setTextColor(...CINZA); doc.text('Ninguém anotou sobras no período.', M, y); y += 6; }
  for (const [nm, q] of qs) { cabe(6); doc.setTextColor(...TINTA); doc.text(nm, M, y); doc.setTextColor(...CINZA); doc.text(`${q.dias} ${q.dias === 1 ? 'dia' : 'dias'} · ${q.lotes} ${q.lotes === 1 ? 'lote pesado' : 'lotes pesados'}`, M + 50, y); y += 5.5; }
  if (R.tratos && R.tratos.length) {
    cabe(30); y += 6; doc.setTextColor(...TINTA); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Tratos confirmados pelos tratadores', M, y); y += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    for (const t of R.tratos) { cabe(6); doc.setTextColor(...TINTA); doc.text(t.nome, M, y); doc.setTextColor(...(t.conf < t.esp ? VERM : CINZA)); doc.text(`${t.conf} de ${t.esp} confirmados`, M + 70, y); y += 5.5; }
    if (R.mudancas && R.mudancas.length) {
      cabe(12); y += 2; doc.setTextColor(...TINTA); doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text('Alterações feitas pelos tratadores depois de salvar', M, y); y += 5;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
      for (const m of R.mudancas) { const h = new Date(m.em); const ls = doc.splitTextToSize(`${dm(m.dia)} ${String(h.getHours()).padStart(2, '0')}:${String(h.getMinutes()).padStart(2, '0')}  ${m.lote}, ${m.turno}: ${m.txt}${m.tratador ? ' (' + m.tratador + ')' : ''}`, W - 2 * M); cabe(ls.length * 4 + 1); doc.setTextColor(...AMB); doc.text(ls, M, y); y += ls.length * 4 + 0.6; }
      doc.setFontSize(10);
    }
  }
  // baixas do estoque fora do trato (estragou, bezerras, outro)
  if (R.baixas) {
    cabe(30); y += 6; doc.setTextColor(...TINTA); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Baixas do estoque (fora do trato)', M, y); y += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    if (!R.baixas.itens.length) { doc.setTextColor(...CINZA); doc.text('Nenhuma baixa no período.', M, y); y += 6; }
    const corM = mt => mt === 'estragou' ? VERM : mt === 'bezerras' ? AMB : CINZA;
    for (const g of R.baixas.grupos) {
      cabe(6); doc.setTextColor(...TINTA); doc.text(g.prod, M, y); doc.setTextColor(...corM(g.mot)); doc.setFont('helvetica', 'bold');
      doc.text(g.motivo + (g.vezes > 1 ? ` (${g.vezes}x)` : ''), M + 62, y); doc.setFont('helvetica', 'normal'); doc.setTextColor(...TINTA); doc.text(g.qtd, W - M, y, { align: 'right' }); y += 5.5;
    }
    if (R.baixas.itens.length) {
      y += 2; doc.setFontSize(8.5);
      for (const i of R.baixas.itens) {
        const ls = doc.splitTextToSize(`${dm(i.data)}  ${i.prod}: ${i.motivo}, ${i.qtd}${i.obs ? ' · ' + i.obs : ''}`, W - 2 * M); cabe(ls.length * 4 + 1);
        doc.setTextColor(...CINZA); doc.text(ls, M, y); y += ls.length * 4 + 0.6;
      }
      doc.setFontSize(10);
    }
  }
  const dc = R.dias.length - R.semNada.length;
  cabe(8); doc.setTextColor(...CINZA); doc.setFontSize(9);
  doc.text(`${dc} de ${R.dias.length} dias com sobra anotada.`, M, y + 1);
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(7.5); doc.setTextColor(...CINZA); doc.text(`GTF Milk · relatório de sobras · página ${i} de ${n}`, W / 2, 292, { align: 'center' }); }
  return doc.output('blob');
}
