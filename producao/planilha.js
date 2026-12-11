// Planilhas: gerar o Excel da produção (ExcelJS) e ler planilhas (.xlsx/.xls) com SheetJS.
// As bibliotecas ficam em ./vendor e só são carregadas quando precisa (e depois funcionam sem internet).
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

// mesmas colunas da planilha do Paulo
const COLS = [
  { c: 'A', t: 'Dias', w: 12 },
  { c: 'B', t: 'Média de animais na ordenha', k: 'vacas', w: 11, g: 'reb' },
  { c: 'C', t: 'Vacas em Descarte', k: 'descarte', w: 10, g: 'reb' },
  { c: 'D', t: 'Vacas Aproveitando leite', calc: true, w: 11, g: 'reb' },
  { c: 'E', t: 'Vacas Parida', k: 'paridas', w: 9, g: 'reb' },
  { c: 'F', t: 'Vacas Secada', k: 'secadas', w: 9, g: 'reb' },
  { c: 'G', t: '1ª Ordenha', k: 'ord1', w: 10, g: 'ord' },
  { c: 'H', t: '2ª Ordenha', k: 'ord2', w: 10, g: 'ord' },
  { c: 'I', t: '3ª Ordenha', k: 'ord3', w: 10, g: 'ord' },
  { c: 'J', t: 'Produção Vendida', k: 'vendida', w: 12, g: 'lei' },
  { c: 'K', t: 'Leite Bezerras', k: 'leiteBezerras', w: 10, g: 'lei' },
  { c: 'L', t: 'Leite Descarte', k: 'leiteDescarte', w: 10, g: 'lei' },
  { c: 'M', t: 'Produção Total', calc: true, w: 12, g: 'lei' },
  { c: 'N', t: 'Média Produzida', calc: true, w: 12, g: 'med' },
  { c: 'O', t: 'Média Comercializada', calc: true, w: 15, g: 'med' },
  { c: 'P', t: 'Tratador', k: 'tratador', w: 20, g: 'eq' },
  { c: 'Q', t: 'Ocorrências', k: 'ocorrencias', w: 58, g: 'eq' },
];
const COR = { titulo: 'FF0F4C5C', reb: 'FF13606F', ord: 'FF3E7C88', lei: 'FF0F4C5C', med: 'FFB97A12', eq: 'FF5A6B70', A: 'FF16252A' };
const SUAVE = { reb: 'FFEAF2F3', ord: 'FFF2F6F7', lei: 'FFEAF2F3', med: 'FFFDF3E1', eq: 'FFFFFFFF' };
const LINHA = { style: 'thin', color: { argb: 'FFD5DEDE' } };
const BORDA = { top: LINHA, left: LINHA, bottom: LINHA, right: LINHA };

function contas(r) {
  const B = num(r.vacas), C = num(r.descarte), J = num(r.vendida), Kb = num(r.leiteBezerras), K = num(r.leiteDescarte);
  const D = B == null ? null : B - (C || 0), L = J == null && K == null && Kb == null ? null : (J || 0) + (Kb || 0) + (K || 0);
  return { D, L, M: L != null && B ? L / B : null, N: J != null && D ? J / D : null };
}
// dia lançado: número que ficou em branco sai como 0 na planilha (ex.: nenhuma vaca secada = 0)
const NUMS = COLS.filter(c => c.k && c.k !== 'tratador' && c.k !== 'ocorrencias').map(c => c.k);
const zerado = r => { const o = { ...r }; NUMS.forEach(k => { if (num(o[k]) == null) o[k] = 0; }); return o; };
// nestas colunas o zero quer dizer "não anotado" (não existe dia com 0 vacas ou 0 L vendidos), então a média do mês não conta o zero
const MEDIA_SEM_ZERO = 'BDJMNO';

// dias = { 'AAAA-MM-DD': {...} }; periodo = { de, ate } em 'AAAA-MM-DD' (só entram as linhas desses dias)
export async function gerarPlanilha(diasIn, periodo = {}) {
  const ExcelJS = await carregar('vendor/exceljs.min.js', 'ExcelJS');
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Produção diária GTF'; wb.created = new Date();
  const dias = Object.fromEntries(Object.entries(diasIn).map(([k, r]) => [k, zerado(r)]));
  const meses = [...new Set(Object.keys(dias).map(k => k.slice(0, 7)))].sort();
  for (const m of meses) {
    const [a, mm] = m.split('-').map(Number), nd = new Date(a, mm, 0).getDate();
    const d1 = periodo.de && periodo.de.slice(0, 7) === m ? +periodo.de.slice(8) : 1;
    const d2 = periodo.ate && periodo.ate.slice(0, 7) === m ? Math.min(+periodo.ate.slice(8), nd) : nd;
    const parcial = d1 > 1 || d2 < nd;
    const nome = `${MESES[mm - 1]} ${a}`;
    const ws = wb.addWorksheet(nome, { views: [{ state: 'frozen', xSplit: 1, ySplit: 4, showGridLines: false, zoomScale: 90 }], properties: { tabColor: { argb: COR.titulo } } });
    ws.pageSetup = { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, horizontalCentered: true, margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 } };
    ws.pageSetup.printTitlesRow = '4:4';
    COLS.forEach((c, i) => { ws.getColumn(i + 1).width = c.w; });
    // título (as mesmas palavras da planilha de sempre)
    ws.mergeCells('A1:Q1');
    const t = ws.getCell('A1');
    t.value = `${nome} ACOMPANHAMENTO DIARIO DE PRODUÇÃO E OCORRÊNCIAS`;
    t.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
    t.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COR.titulo } };
    t.alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(1).height = 34;
    ws.mergeCells('A2:Q2');
    const s = ws.getCell('A2');
    s.value = `${parcial ? `Período: ${pad(d1)}/${pad(mm)}/${a} a ${pad(d2)}/${pad(mm)}/${a} · ` : ''}GTF Milk · gerada pelo app Produção diária em ${new Date().toLocaleDateString('pt-BR')}`;
    s.font = { name: 'Arial', size: 9, italic: true, color: { argb: 'FF5A6B70' } };
    s.alignment = { horizontal: 'center' };
    // faixa de grupos (linha 3)
    const grupos = [['B3:F3', 'REBANHO', 'reb'], ['G3:I3', 'ORDENHAS (L)', 'ord'], ['J3:M3', 'LEITE (L)', 'lei'], ['N3:O3', 'MÉDIAS (L/vaca)', 'med'], ['P3:Q3', 'EQUIPE E OCORRÊNCIAS', 'eq']];
    for (const [rg, txt, g] of grupos) {
      ws.mergeCells(rg);
      const c = ws.getCell(rg.split(':')[0]);
      c.value = txt; c.font = { name: 'Arial', size: 9, bold: true, color: { argb: COR[g] } };
      c.alignment = { horizontal: 'center', vertical: 'middle' };
      c.border = { bottom: { style: 'medium', color: { argb: COR[g] } } };
    }
    ws.getRow(3).height = 18;
    // cabeçalho (linha 4)
    const h = ws.getRow(4);
    COLS.forEach((c, i) => {
      const cell = h.getCell(i + 1);
      cell.value = c.t;
      cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COR[c.g || 'A'] } };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = { left: { style: 'thin', color: { argb: 'FFFFFFFF' } }, right: { style: 'thin', color: { argb: 'FFFFFFFF' } } };
    });
    h.height = 44;
    // dias do mês
    const r0 = 5;
    for (let d = d1; d <= d2; d++) {
      const r = r0 + d - d1, key = `${m}-${pad(d)}`, rec = dias[key] || null, row = ws.getRow(r);
      const dt = new Date(Date.UTC(a, mm - 1, d)), fds = new Date(a, mm - 1, d).getDay() === 0;
      row.height = 20;
      const cA = row.getCell(1);
      cA.value = dt; cA.numFmt = 'dd/mm/yyyy';
      cA.font = { name: 'Arial', size: 10, bold: true, color: { argb: fds ? 'FFB97A12' : 'FF16252A' } };
      COLS.forEach((c, i) => {
        const cell = row.getCell(i + 1);
        cell.border = BORDA;
        if (i > 0) cell.font = { name: 'Arial', size: 10, color: { argb: 'FF16252A' }, bold: !!c.calc };
        cell.alignment = { horizontal: c.k === 'ocorrencias' || c.k === 'tratador' ? 'left' : 'center', vertical: 'middle', wrapText: c.k === 'ocorrencias' };
        const zebra = d % 2 === 0;
        const fundo = c.calc ? SUAVE[c.g] : zebra ? 'FFF7F9F9' : 'FFFFFFFF';
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fundo } };
        if (!rec) return;
        if (c.k) {
          const v = c.k === 'tratador' || c.k === 'ocorrencias' ? rec[c.k] || null : num(rec[c.k]);
          if (v != null && v !== '') cell.value = v;
        }
      });
      if (rec) {
        const k = contas(rec);
        // as mesmas contas da planilha, com o leite das bezerras somado na produção total:
        // D = B-C, M = SOMA(J:L), N = M/B, O = J/D
        row.getCell('D').value = { formula: `B${r}-C${r}`, result: k.D ?? 0 };
        row.getCell('M').value = { formula: `SUM(J${r}:L${r})`, result: k.L ?? 0 };
        row.getCell('N').value = { formula: `IFERROR(M${r}/B${r},"")`, result: k.M ?? '' };
        row.getCell('O').value = { formula: `IFERROR(J${r}/D${r},"")`, result: k.N ?? '' };
      }
      ['B', 'C', 'D', 'E', 'F'].forEach(col => (row.getCell(col).numFmt = '0'));
      ['G', 'H', 'I', 'J', 'K', 'L', 'M'].forEach(col => (row.getCell(col).numFmt = '#,##0'));
      ['N', 'O'].forEach(col => (row.getCell(col).numFmt = '0.00'));
    }
    // resumo do mês
    const rf = r0 + d2 - d1, rt = rf + 2, rm = rf + 3;
    const lin = [[rt, parcial ? 'TOTAL DO PERÍODO' : 'TOTAL DO MÊS',{ E: 'SUM', F: 'SUM', G: 'SUM', H: 'SUM', I: 'SUM', J: 'SUM', K: 'SUM', L: 'SUM', M: 'SUM' }], [rm, parcial ? 'MÉDIA DO PERÍODO' : 'MÉDIA DO MÊS',{ B: 'AVERAGE', C: 'AVERAGE', D: 'AVERAGE', J: 'AVERAGE', K: 'AVERAGE', L: 'AVERAGE', M: 'AVERAGE', N: 'AVERAGE', O: 'AVERAGE' }]];
    const dentro = k2 => k2.startsWith(m) && +k2.slice(8) >= d1 && +k2.slice(8) <= d2;
    const valores = Object.entries(dias).filter(([k2]) => dentro(k2)).map(([, rr]) => ({ ...rr, ...contas(rr) }));
    const campo = { B: 'vacas', C: 'descarte', D: 'D', E: 'paridas', F: 'secadas', G: 'ord1', H: 'ord2', I: 'ord3', J: 'vendida', K: 'leiteBezerras', L: 'leiteDescarte', M: 'L', N: 'M', O: 'N' };
    for (const [r, rot, fs] of lin) {
      const row = ws.getRow(r);
      row.height = 22;
      const c1 = row.getCell(1);
      c1.value = rot; c1.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FFFFFFFF' } };
      c1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COR.titulo } };
      c1.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      for (let i = 2; i <= 15; i++) {
        const col = COLS[i - 1].c, cell = row.getCell(i), f = fs[col];
        cell.border = BORDA;
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE3EFF0' } };
        cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF0F4C5C' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        if (!f) continue;
        const semZero = f === 'AVERAGE' && MEDIA_SEM_ZERO.includes(col), faixa = `${col}${r0}:${col}${rf}`;
        const vs = valores.map(v => num(v[campo[col]])).filter(v => v != null && (!semZero || v > 0));
        const res = !vs.length ? 0 : f === 'SUM' ? vs.reduce((x, y) => x + y, 0) : vs.reduce((x, y) => x + y, 0) / vs.length;
        const formula = f === 'SUM' ? `SUM(${faixa})` : semZero ? `IFERROR(AVERAGEIF(${faixa},">0"),"")` : `IFERROR(AVERAGE(${faixa}),"")`;
        cell.value = { formula, result: vs.length ? res : f === 'SUM' ? 0 : '' };
        cell.numFmt = 'NO'.includes(col) ? '0.00' : f === 'AVERAGE' && 'BCD'.includes(col) ? '0' : '#,##0';
      }
    }
  }
  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

// ---------- controle diário de sobras (mesmo modelo da planilha "Controle diário de sobra de alimentação") ----------
export async function gerarSobras(sobras, lotes) {
  const ExcelJS = await carregar('vendor/exceljs.min.js', 'ExcelJS');
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Produção diária GTF'; wb.created = new Date();
  const meses = [...new Set(Object.keys(sobras).map(k => k.slice(0, 7)))].sort();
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
    st.value = `GTF Milk · gerada pelo app Produção diária em ${new Date().toLocaleDateString('pt-BR')} · teórico = consumo × kg/cab/dia da dieta do dia`;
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
  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

// ---------- leitura ----------
async function abrirPlanilha(arq) {
  const XLSX = await carregar('vendor/xlsx.full.min.js', 'XLSX');
  const buf = await arq.arrayBuffer();
  return { XLSX, wb: XLSX.read(buf, { type: 'array', cellDates: false }) };
}
const serialParaIso = s => { const d = new Date(Date.UTC(1899, 11, 30) + Math.round(s) * 864e5); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const CAB = { 'media de animais na ordenha': 'vacas', 'vacas em descarte': 'descarte', 'vacas parida': 'paridas', 'vacas secada': 'secadas', '1a ordenha': 'ord1', '2a ordenha': 'ord2', '3a ordenha': 'ord3', 'producao vendida': 'vendida', 'leite descarte': 'leiteDescarte', 'leite de descarte': 'leiteDescarte', 'leite bezerras': 'leiteBezerras', 'leite bezerra': 'leiteBezerras', 'leite para bezerras': 'leiteBezerras', 'leite p/ bezerras': 'leiteBezerras', tratador: 'tratador', ocorrencias: 'ocorrencias' };

// planilha de produção (a do Paulo ou uma gerada pelo app): devolve { 'AAAA-MM-DD': {...} }
export async function lerPlanilha(arq) {
  const { XLSX, wb } = await abrirPlanilha(arq);
  const out = {};
  for (const nome of wb.SheetNames) {
    const ws = wb.Sheets[nome];
    if (!ws['!ref']) continue;
    const rg = XLSX.utils.decode_range(ws['!ref']);
    const cel = (r, c) => ws[XLSX.utils.encode_cell({ r, c })];
    let rh = -1;
    for (let r = 0; r <= Math.min(rg.e.r, 12); r++) if (norm(cel(r, 0)?.v) === 'dias') { rh = r; break; }
    if (rh < 0) continue;
    const mapa = {};
    for (let c = 1; c <= rg.e.c; c++) { const k = CAB[norm(cel(rh, c)?.v)]; if (k) mapa[c] = k; }
    for (let r = rh + 1; r <= rg.e.r; r++) {
      const a = cel(r, 0);
      if (!a || typeof a.v !== 'number' || a.v < 30000 || a.v > 80000) continue;
      const rec = {};
      for (const [c, k] of Object.entries(mapa)) {
        const x = cel(r, +c);
        if (!x || x.v === '' || x.v == null) continue;
        if (k === 'tratador' || k === 'ocorrencias') { const s = String(x.v).trim(); if (s) rec[k] = s; }
        else if (typeof x.v === 'number') rec[k] = x.v;
      }
      if (rec.vendida != null || rec.ocorrencias || rec.tratador || rec.vacas != null) out[serialParaIso(a.v)] = rec;
    }
  }
  return out;
}

// tabela de arraçoamento do nutricionista (.xls/.xlsx, uma aba por lote)
export async function lerTabelaTrato(arq) {
  const { XLSX, wb } = await abrirPlanilha(arq);
  const lotes = [];
  let data = '';
  for (const nome of wb.SheetNames) {
    const ws = wb.Sheets[nome];
    if (!ws['!ref']) continue;
    const rg = XLSX.utils.decode_range(ws['!ref']);
    const cel = (r, c) => ws[XLSX.utils.encode_cell({ r, c })];
    let ri = -1;
    for (let r = 0; r <= Math.min(rg.e.r, 30); r++) if (norm(cel(r, 0)?.v) === 'ingredientes') { ri = r; break; }
    if (ri < 0) continue;
    let tratos = 1, dieta = '';
    for (let r = 0; r < ri; r++) for (let c = 0; c <= rg.e.c; c++) {
      const v = norm(cel(r, c)?.v);
      if (v.includes('trato')) for (let cc = c + 1; cc <= rg.e.c; cc++) { const x = cel(r, cc); if (x && typeof x.v === 'number') { tratos = x.v; break; } }
      if (v.startsWith('dieta formulada')) dieta = String(cel(r, c + 1)?.v ?? '').trim();
      if (v.startsWith('data') && !data) { const x = cel(r, c + 1); if (x && typeof x.v === 'number') data = serialParaIso(x.v); }
    }
    const vacas = [];
    for (let c = 3; c <= rg.e.c; c++) { const x = cel(ri, c); if (x && typeof x.v === 'number' && x.v > 0) vacas.push(Math.round(x.v)); }
    const itens = [];
    for (let r = ri + 1; r <= rg.e.r; r++) {
      const nm = String(cel(r, 0)?.v ?? '').trim();
      if (norm(nm).startsWith('total')) break;
      const kg = cel(r, 1)?.v;
      if (nm && typeof kg === 'number' && kg > 0) itens.push({ nome: nm, kg: Math.round(kg * 10000) / 10000 });
    }
    if (itens.length) lotes.push({ aba: nome.trim(), dieta, tratos: Math.max(1, Math.round(tratos)), vacas, itens });
  }
  if (!lotes.length) throw new Error('sem lotes');
  return { arquivo: arq.name.replace(/\.(xlsx?|xls)$/i, ''), data, lotes };
}
