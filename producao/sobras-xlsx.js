// Planilha do controle diário de sobras (mesmo modelo da planilha "Controle diário de sobra de alimentação").
// Usado pelo app Produção (Ivonei) e pelo app Trato (tratadores). Não tem nada de produção de leite.
// A aba escondida "dados" leva os números exatos, para o Ivonei importar no app Produção.
function carregar(src, global) {
  if (window[global]) return Promise.resolve(window[global]);
  return new Promise((ok, erro) => {
    const s = document.createElement('script');
    s.src = src; s.onload = () => ok(window[global]); s.onerror = () => erro(new Error('não carregou ' + src));
    document.head.appendChild(s);
  });
}
const MESES = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
const pad = n => String(n).padStart(2, '0');
const num = v => (v === '' || v == null || Number.isNaN(+v) ? null : +v);
const COR = { titulo: 'FF0F4C5C', reb: 'FF13606F', ord: 'FF3E7C88', lei: 'FF0F4C5C', med: 'FFB97A12', eq: 'FF5A6B70', A: 'FF16252A' };
const SUAVE = { reb: 'FFEAF2F3', ord: 'FFF2F6F7', lei: 'FFEAF2F3', med: 'FFFDF3E1', eq: 'FFFFFFFF' };
const LINHA = { style: 'thin', color: { argb: 'FFD5DEDE' } };
const BORDA = { top: LINHA, left: LINHA, bottom: LINHA, right: LINHA };
const MARCA = 'GTF-SOBRAS-v1';

export async function gerarSobras(sobras, lotes, opts = {}) {
  const ExcelJS = await carregar('vendor/exceljs.min.js', 'ExcelJS');
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Produção diária GTF'; wb.created = new Date();
  // simples = planilha do tratador: só o que ele preencheu (vacas e kg de sobra), sem contas — relatório é só dos líderes
  const meses = opts.simples ? [] : [...new Set(Object.keys(sobras).map(k => k.slice(0, 7)))].sort();
  const CAB = ['DATA', 'REAL', 'CONSUMO', 'DIFERENÇA', 'TEÓRICO', 'KG TRATADO', 'ERRO CARGA %', 'KG SOBRA', 'SOBRA %', 'TRATADOR'];
  const LARG = [11, 8, 10, 10, 10, 11, 10, 10, 9, 16];
  const branco = { argb: 'FFFFFFFF' };
  const fonte = (o = {}) => ({ name: 'Arial', size: 10, color: { argb: 'FF16252A' }, ...o });
  const pinta = (c, argb) => (c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } });
  for (const m of meses) {
    const [a, mm] = m.split('-').map(Number), nd = new Date(a, mm, 0).getDate();
    const ws = wb.addWorksheet(`${MESES[mm - 1]} SOBRAS`, { views: [{ showGridLines: false, zoomScale: 90 }], properties: { tabColor: { argb: COR.titulo } } });
    ws.pageSetup = { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 } };
    ws.getColumn(1).width = 2; ws.getColumn(12).width = 3;
    LARG.forEach((w, i) => { ws.getColumn(2 + i).width = w; ws.getColumn(13 + i).width = w; });
    ws.mergeCells(1, 2, 1, 22);
    const t = ws.getCell(1, 2);
    t.value = `CONTROLE DIÁRIO DE SOBRA DE ALIMENTAÇÃO · ${MESES[mm - 1]} ${a}`;
    t.font = fonte({ size: 15, bold: true, color: branco }); pinta(t, COR.titulo); t.alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(1).height = 30;
    ws.mergeCells(2, 2, 2, 22);
    const st = ws.getCell(2, 2);
    st.value = `GTF Milk · ${opts.tratador ? 'enviada pelo tratador ' + opts.tratador + ' (app Trato)' : 'gerada pelo app Produção diária'} em ${new Date().toLocaleDateString('pt-BR')} · teórico = consumo × kg/cab/dia da dieta do dia`;
    st.font = fonte({ size: 9, italic: true, color: { argb: 'FF5A6B70' } }); st.alignment = { horizontal: 'center' };
    const dMes = Object.keys(sobras).filter(k => k.startsWith(m)).sort();
    const blocos = [...lotes.map(l => ({ tipo: 'lote', ...l })), { tipo: 'obs' }];
    const altura = nd + 6;
    blocos.forEach((bl, i) => {
      const r0 = 4 + Math.floor(i / 2) * altura, c0 = i % 2 === 0 ? 2 : 13;
      if (bl.tipo === 'obs') {
        ws.mergeCells(r0, c0, r0, c0 + 9);
        const h = ws.getCell(r0, c0); h.value = 'OBSERVAÇÕES DO DIA'; h.font = fonte({ size: 12, bold: true, color: branco }); pinta(h, COR.eq); h.alignment = { vertical: 'middle', indent: 1 };
        ws.getRow(r0).height = 22;
        const hc = ws.getCell(r0 + 2, c0); hc.value = 'DATA'; hc.font = fonte({ bold: true, color: branco }); pinta(hc, COR.A); hc.alignment = { horizontal: 'center' };
        ws.mergeCells(r0 + 2, c0 + 1, r0 + 2, c0 + 9);
        const ho = ws.getCell(r0 + 2, c0 + 1); ho.value = 'OBSERVAÇÕES · TRATADOR'; ho.font = fonte({ bold: true, color: branco }); pinta(ho, COR.A);
        for (let d = 1; d <= nd; d++) {
          const r = r0 + 2 + d, key = `${m}-${pad(d)}`, rec = sobras[key];
          const cd = ws.getCell(r, c0); cd.value = new Date(Date.UTC(a, mm - 1, d)); cd.numFmt = 'dd/mm'; cd.font = fonte({ bold: true }); cd.border = BORDA; cd.alignment = { horizontal: 'center' };
          ws.mergeCells(r, c0 + 1, r, c0 + 9);
          const co = ws.getCell(r, c0 + 1); co.border = BORDA; co.font = fonte(); co.alignment = { vertical: 'middle', wrapText: false };
          if (rec && (rec.obs || rec.tratador)) co.value = [rec.obs, rec.tratador ? `Tratador: ${rec.tratador}` : ''].filter(Boolean).join(' · ');
        }
        return;
      }
      // cabeçalho do lote: nome e kg/cab/dia
      const kgs = dMes.map(k => (sobras[k].lotes || {})[bl.k]).filter(v => v && v.kgcb).map(v => v.kgcb);
      ws.mergeCells(r0, c0, r0, c0 + 5);
      const h = ws.getCell(r0, c0); h.value = `LOTE ${bl.nome.toUpperCase()}`; h.font = fonte({ size: 12, bold: true, color: branco }); pinta(h, COR.reb); h.alignment = { vertical: 'middle', indent: 1 };
      ws.mergeCells(r0, c0 + 6, r0, c0 + 7);
      const hk = ws.getCell(r0, c0 + 6); hk.value = 'KG/CB/DIA'; hk.font = fonte({ bold: true, color: branco }); pinta(hk, COR.reb); hk.alignment = { horizontal: 'right', vertical: 'middle' };
      ws.mergeCells(r0, c0 + 8, r0, c0 + 9);
      const hv = ws.getCell(r0, c0 + 8); hv.value = kgs.length ? kgs[kgs.length - 1] : bl.kgcb ?? '—'; hv.numFmt = '0.00'; hv.font = fonte({ size: 12, bold: true, color: branco }); pinta(hv, COR.reb); hv.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
      ws.getRow(r0).height = 22;
      // faixa de grupos e cabeçalho das colunas (como na planilha: ANIMAIS / TRATADO / SOBRAS)
      const grupos = [[1, 3, 'ANIMAIS', 'reb'], [4, 6, 'TRATADO', 'lei'], [7, 8, 'SOBRAS', 'med']];
      for (const [x, y, txt, g] of grupos) {
        ws.mergeCells(r0 + 1, c0 + x, r0 + 1, c0 + y);
        const c = ws.getCell(r0 + 1, c0 + x); c.value = txt; c.font = fonte({ size: 9, bold: true, color: { argb: COR[g] } }); c.alignment = { horizontal: 'center' };
        c.border = { bottom: { style: 'medium', color: { argb: COR[g] } } };
      }
      CAB.forEach((txt, j) => {
        const c = ws.getCell(r0 + 2, c0 + j); c.value = txt; c.font = fonte({ size: 9, bold: true, color: branco });
        pinta(c, j === 0 || j === 9 ? COR.A : j <= 3 ? COR.reb : j <= 6 ? COR.lei : COR.med);
        c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        c.border = { left: { style: 'thin', color: branco }, right: { style: 'thin', color: branco } };
      });
      ws.getRow(r0 + 2).height = 30;
      const L = j => ws.getColumn(c0 + j).letter;
      const ri = r0 + 3, rf = r0 + 2 + nd;
      for (let d = 1; d <= nd; d++) {
        const r = r0 + 2 + d, key = `${m}-${pad(d)}`, rec = sobras[key], v = rec && (rec.lotes || {})[bl.k];
        for (let j = 0; j < 10; j++) {
          const c = ws.getCell(r, c0 + j); c.border = BORDA; c.font = fonte({ bold: j === 0 || j === 8 }); c.alignment = { horizontal: j === 9 ? 'left' : 'center', vertical: 'middle' };
          pinta(c, [3, 4, 6, 8].includes(j) ? SUAVE[j === 8 ? 'med' : 'reb'] : d % 2 === 0 ? 'FFF7F9F9' : 'FFFFFFFF');
        }
        const cd = ws.getCell(r, c0); cd.value = new Date(Date.UTC(a, mm - 1, d)); cd.numFmt = 'dd/mm';
        if (!v) continue;
        const real = num(v.real), con = num(v.consumo), tr = num(v.tratado), so = num(v.sobra), kg = num(v.kgcb);
        const teo = con != null && kg ? con * kg : null;
        if (real != null) ws.getCell(r, c0 + 1).value = real;
        if (con != null) ws.getCell(r, c0 + 2).value = con;
        if (real != null && con != null) ws.getCell(r, c0 + 3).value = { formula: `${L(2)}${r}-${L(1)}${r}`, result: con - real };
        if (teo != null) ws.getCell(r, c0 + 4).value = { formula: `${L(2)}${r}*${kg}`, result: teo };
        if (tr != null) ws.getCell(r, c0 + 5).value = tr;
        if (tr != null && teo) ws.getCell(r, c0 + 6).value = { formula: `IFERROR((${L(5)}${r}-${L(4)}${r})*100/${L(4)}${r},"")`, result: ((tr - teo) * 100) / teo };
        if (so != null) ws.getCell(r, c0 + 7).value = so;
        const base = tr || teo;
        if (so != null && base) ws.getCell(r, c0 + 8).value = { formula: `IFERROR(${L(7)}${r}*100/IF(${L(5)}${r}="",${L(4)}${r},${L(5)}${r}),"")`, result: (so * 100) / base };
        if (rec.tratador) ws.getCell(r, c0 + 9).value = rec.tratador;
        [1, 2, 3].forEach(j => (ws.getCell(r, c0 + j).numFmt = '0'));
        [4, 5, 7].forEach(j => (ws.getCell(r, c0 + j).numFmt = '#,##0'));
        [6, 8].forEach(j => (ws.getCell(r, c0 + j).numFmt = '0.0'));
      }
      // linha de total / média do mês
      const rt = rf + 1, vals = dMes.map(k => (sobras[k].lotes || {})[bl.k]).filter(Boolean);
      const soma = f => vals.reduce((x, v) => x + (num(f(v)) || 0), 0);
      const sTr = soma(v => v.tratado), sSo = soma(v => v.sobra), sTeo = soma(v => (num(v.consumo) != null && v.kgcb ? v.consumo * v.kgcb : null));
      const rot = ws.getCell(rt, c0); rot.value = 'MÊS'; rot.font = fonte({ size: 9, bold: true, color: branco }); pinta(rot, COR.titulo); rot.alignment = { horizontal: 'center' };
      const tot = [
        [1, `IFERROR(AVERAGE(${L(1)}${ri}:${L(1)}${rf}),"")`, '0', null], [2, `IFERROR(AVERAGE(${L(2)}${ri}:${L(2)}${rf}),"")`, '0', null],
        [4, `SUM(${L(4)}${ri}:${L(4)}${rf})`, '#,##0', sTeo], [5, `SUM(${L(5)}${ri}:${L(5)}${rf})`, '#,##0', sTr],
        [7, `SUM(${L(7)}${ri}:${L(7)}${rf})`, '#,##0', sSo], [8, `IFERROR(AVERAGE(${L(8)}${ri}:${L(8)}${rf}),"")`, '0.0', null],
      ];
      for (let j = 1; j < 10; j++) { const c = ws.getCell(rt, c0 + j); c.border = BORDA; pinta(c, 'FFE3EFF0'); c.font = fonte({ bold: true, color: { argb: 'FF0F4C5C' } }); c.alignment = { horizontal: 'center' }; }
      for (const [j, f, fmt, res] of tot) { const c = ws.getCell(rt, c0 + j); c.value = { formula: f, result: res ?? '' }; c.numFmt = `${fmt};-${fmt};""`; }
    });
  }
  if (opts.simples) {
    const ws = wb.addWorksheet('SOBRAS', { views: [{ showGridLines: false }], properties: { tabColor: { argb: COR.titulo } } });
    const cab = ['DATA', 'LOTE', 'VACAS DO TRATO', 'SOBROU (KG)', 'QUEM ANOTOU'], larg = [12, 16, 15, 14, 18];
    larg.forEach((w, i) => (ws.getColumn(i + 1).width = w));
    cab.forEach((t, j) => { const c = ws.getCell(1, j + 1); c.value = t; c.font = fonte({ bold: true, color: branco }); pinta(c, COR.titulo); c.alignment = { horizontal: 'center' }; c.border = BORDA; });
    let r = 2;
    for (const k of Object.keys(sobras).sort()) {
      const rec = sobras[k] || {}, [a, mm, dd] = k.split('-').map(Number);
      for (const l of lotes) {
        const v = (rec.lotes || {})[l.k]; if (!v || (v.sobra == null && v.consumo == null)) continue;
        const vals = [new Date(Date.UTC(a, mm - 1, dd)), l.nome, v.consumo ?? '', v.sobra ?? '', v.por || rec.tratador || opts.tratador || ''];
        vals.forEach((x, j) => { const c = ws.getCell(r, j + 1); c.value = x; c.font = fonte(); c.border = BORDA; c.alignment = { horizontal: j === 1 || j === 4 ? 'left' : 'center' }; });
        ws.getCell(r, 1).numFmt = 'dd/mm/yyyy'; r++;
      }
    }
  }
  const bxs = Object.values(opts.baixas || {}).sort((a, b) => (a.em < b.em ? -1 : 1));
  if (bxs.length) {
    const wb2 = wb.addWorksheet('SAÍDAS DO ESTOQUE', { views: [{ showGridLines: false }], properties: { tabColor: { argb: 'FFB97A12' } } });
    const cab = ['DATA', 'PRODUTO', 'QUANTO', 'MOTIVO', 'QUEM', 'SITUAÇÃO'], larg = [12, 22, 14, 24, 14, 16];
    larg.forEach((w, i) => (wb2.getColumn(i + 1).width = w));
    cab.forEach((t, j) => { const c = wb2.getCell(1, j + 1); c.value = t; c.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4B2E1A' } }; c.border = BORDA; });
    bxs.forEach((x, i) => {
      const [a, m, d] = x.dia.split('-').map(Number), un = x.un || {}, nm = un.t === 'bola' ? 'bolas' : un.t === 'saco' ? 'sacos' : un.t === 'kg' ? 'kg' : (un.nome || '');
      const vals = [new Date(Date.UTC(a, m - 1, d)), x.prodNome || x.prod, `${String(x.qtd).replace('.', ',')} ${nm}`, x.motivo === 'outro' ? (x.motivoTxt || 'Outro') : x.motivo === 'bezerras' ? 'Foi para as bezerras' : 'Estragou', x.tratador || '', x.cancelado ? 'CANCELADO' : 'anotado'];
      vals.forEach((v, j) => { const c = wb2.getCell(i + 2, j + 1); c.value = v; c.border = BORDA; c.font = { name: 'Arial', size: 10, strike: !!x.cancelado && j < 4 }; });
      wb2.getCell(i + 2, 1).numFmt = 'dd/mm/yyyy';
    });
  }
  // tratos confirmados pelo tratador (aba que dá para ler)
  const trs = Object.values(opts.tratos || {}).sort((a, b) => (a.dia + a.em < b.dia + b.em ? -1 : 1));
  if (trs.length) {
    const wt = wb.addWorksheet('TRATOS CONFIRMADOS', { views: [{ showGridLines: false }], properties: { tabColor: { argb: 'FF8A4B22' } } });
    const cab = ['DATA', 'HORA', 'LOTE', 'TRATO', 'VACAS', 'TOTAL (KG)', 'TRATADOR', 'SITUAÇÃO'], larg = [11, 8, 26, 12, 9, 12, 16, 30];
    cab.forEach((t, j) => { const c = wt.getCell(1, j + 1); c.value = t; c.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4B2E1A' } }; c.alignment = { horizontal: 'center' }; wt.getColumn(j + 1).width = larg[j]; });
    trs.forEach((t, i) => {
      const r = i + 2, d = new Date(t.em), [a, m, dd] = t.dia.split('-').map(Number);
      const vals = [new Date(Date.UTC(a, m - 1, dd)), `${pad(d.getHours())}:${pad(d.getMinutes())}`, t.lote || t.aba, t.turno || `${t.ordem}º de ${t.n}`, t.un === 'kg' ? '—' : t.vacas, t.total, t.tratador || '', t.cancelado ? `CANCELADO ${new Date(t.cancelado.em).toLocaleDateString('pt-BR')}` : (t.alteracoes || []).length ? `confirmado · alterado ${t.alteracoes.map(x => `${x.antes}→${x.depois}`).join(', ')}` : 'confirmado'];
      vals.forEach((v, j) => { const c = wt.getCell(r, j + 1); c.value = v; c.border = BORDA; c.font = { name: 'Arial', size: 10, color: { argb: t.cancelado ? 'FF9A1B1B' : 'FF16252A' }, strike: !!t.cancelado && j < 6 }; c.alignment = { horizontal: j === 2 || j === 6 || j === 7 ? 'left' : 'center' }; });
      wt.getCell(r, 1).numFmt = 'dd/mm/yyyy'; wt.getCell(r, 6).numFmt = '#,##0.0';
    });
  }
  // aba escondida com os números exatos de cada dia (para importar no app Trato e Estoque)
  const wd = wb.addWorksheet('dados', { state: 'hidden' });
  wd.getCell('A1').value = MARCA; wd.getCell('B1').value = opts.tratador || ''; wd.getCell('C1').value = new Date().toISOString();
  let lin = 2;
  Object.keys(sobras).sort().forEach(k => {
    const { alteracoes, ...r } = sobras[k];
    wd.getCell(lin, 1).value = k; wd.getCell(lin, 2).value = JSON.stringify(r); lin++;
  });
  for (const t of trs) { wd.getCell(lin, 1).value = 'T:' + t.id; wd.getCell(lin, 2).value = JSON.stringify(t); lin++; }
  for (const b of Object.values(opts.baixas || {})) { wd.getCell(lin, 1).value = 'B:' + b.id; wd.getCell(lin, 2).value = JSON.stringify(b); lin++; }
  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

// lê uma planilha de sobras gerada pelos apps (aba "dados"): { tratador, dias: { 'AAAA-MM-DD': {...} } }
export async function lerSobras(arq) {
  const ExcelJS = await carregar('vendor/exceljs.min.js', 'ExcelJS');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await arq.arrayBuffer());
  const wd = wb.getWorksheet('dados');
  if (!wd || String(wd.getCell('A1').value) !== MARCA) throw new Error('nao-e-sobras');
  const txt = c => { const v = c.value; return v == null ? '' : typeof v === 'object' && v.richText ? v.richText.map(x => x.text).join('') : String(v); };
  const dias = {}, tratos = {}, baixas = {};
  for (let i = 2; i <= wd.rowCount; i++) {
    const k = txt(wd.getCell(i, 1)), j = txt(wd.getCell(i, 2));
    if (!j) continue;
    if (k.startsWith('T:')) { try { const t = JSON.parse(j); if (t && t.id && t.dia && t.aba) tratos[t.id] = t; } catch {} continue; }
    if (k.startsWith('B:')) { try { const b = JSON.parse(j); if (b && b.id && b.dia && b.prod) baixas[b.id] = b; } catch {} continue; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
    try { const r = JSON.parse(j); if (r && r.lotes) dias[k] = r; } catch {}
  }
  return { tratador: txt(wd.getCell('B1')), enviadaEm: txt(wd.getCell('C1')), dias, tratos, baixas };
}

