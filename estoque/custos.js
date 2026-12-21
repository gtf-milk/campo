// Custos da alimentação (só no app dos líderes): preço de cada ingrediente (R$/kg, da "dieta aberta" do Paulo)
// × o que os lotes comeram: só os tratos salvos (pelos tratadores ou lançados pelo líder). Dia sem trato salvo não entra (fica zerado).
function carregar(src, global) {
  if (window[global]) return Promise.resolve(window[global]);
  return new Promise((ok, erro) => {
    const s = document.createElement('script');
    s.src = src; s.onload = () => ok(window[global]); s.onerror = () => erro(new Error('não carregou ' + src));
    document.head.appendChild(s);
  });
}
export const normNome = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// nome na planilha do Paulo → produto da dieta do app
const CHAVES = [
  [/tampon|bicarbon|bovimix b/, 'bovimix buffer'], [/sequestr|vitasor/, 'vitasorb'], [/nucl\w* pre parto/, 'nucleo pre parto'],
  [/nucleo (lact|bovimix 380|lac)/, 'nucleo lac 380 ar'], [/^ureia/, 'ureia'], [/milho seco/, 'milho seco'], [/milho grao/, 'milho grao umido'],
  [/caroco/, 'caroco de algodao'], [/casca de soja/, 'casca de soja'], [/farelo de soja/, 'farelo de soja 46'], [/ddgs/, 'ddgs'],
  [/palha/, 'palha de trigo'], [/^feno/, 'feno'], [/pre ?secado/, 'pre secado'], [/silagem de milho/, 'silagem de milho'],
  [/silagem de inverno/, 'silagem de inverno'], [/^racao/, 'racao'], [/colina/, 'colina protegida'], [/gordura/, 'gordura protegida'],
];
export function idDaPlanilha(nome) { const n = normNome(nome); for (const [re, id] of CHAVES) if (re.test(n)) return id; return n; }

// lê a "dieta aberta" (xlsx do Paulo): aba mais nova, coluna B = alimento, C = R$/kg; "Preço do Leite" no quadro de baixo
export async function lerPrecos(arq) {
  const XLSX = await carregar('vendor/xlsx.full.min.js', 'XLSX');
  const wb = XLSX.read(await arq.arrayBuffer(), { type: 'array' });
  const abas = wb.SheetNames.filter(n => { const ws = wb.Sheets[n]; return ws && ws.B4 && /aliment/i.test(String(ws.B4.v)); });
  if (!abas.length) throw new Error('nao-e-dieta');
  const aba = abas.slice().sort((a, b) => (a.match(/^\d{2}-\d{2}-\d{2}/) || [''])[0].localeCompare((b.match(/^\d{2}-\d{2}-\d{2}/) || [''])[0])).pop();
  const ws = wb.Sheets[aba], cel = a => (ws[a] ? ws[a].v : null), itens = {}, nomes = {};
  for (let r = 6; r <= 39; r++) {
    const nome = cel('B' + r), p = cel('C' + r);
    if (!nome || /^livre$/i.test(String(nome).trim()) || /^(agua|leite)/.test(normNome(nome))) continue;
    if (typeof p !== 'number' || !(p > 0)) continue;
    const id = idDaPlanilha(nome); itens[id] = Math.round(p * 10000) / 10000; nomes[id] = String(nome).trim();
  }
  let leite = null;
  for (let r = 80; r <= 100; r++) for (const c of ['I', 'H', 'J']) if (/pre[cç]o do leite/i.test(String(cel(c + r) || ''))) for (const v of ['M', 'L', 'N', 'K']) if (typeof cel(v + r) === 'number') { leite = cel(v + r); break; }
  const m = aba.match(/^(\d{2})-(\d{2})-(\d{2})/), data = m ? `20${m[1]}-${m[2]}-${m[3]}` : '';
  return { data, aba: aba.trim(), arquivo: arq.name || '', itens, nomes, leite, em: new Date().toISOString() };
}

// contas do período
export function calcCustos({ tab, M, precos, de, ate, hoje, sobras, lotesSob, movs, kgDe, leite }) {
  tab = { ...tab, lotes: tab.lotes.filter(l => !(l.recria && !l.kgCab)) }; // novilhas e secas: só quando o Paulo passar os kg por cabeça
  const pr = (precos && precos.itens) || {}, dias = [];
  // preço das cargas que chegaram (R$/kg), por produto e por dia: vale a partir do dia que chegou
  const cargas = {};
  for (const m of movs || []) if (m && m.tipo === 'entrada' && m.preco && m.preco.rsKg > 0) (cargas[m.prod] = cargas[m.prod] || []).push([m.data, m.preco.rsKg, m.em || '']);
  for (const k in cargas) cargas[k].sort((a, b) => (a[0] + a[2] < b[0] + b[2] ? -1 : 1));
  const precoDia = (id, d) => { const l = cargas[id]; if (l) for (let i = l.length - 1; i >= 0; i--) if (l[i][0] <= d) return l[i][1]; return pr[id]; };
  for (let d = de; d <= ate; d = maisDias(d, 1)) dias.push(d);
  const porLote = tab.lotes.map(l => ({ l, nome: nomeLote(l), rs: 0, kg: 0, vacasDia: 0, diasCom: 0, estimados: 0 }));
  const porProd = {}, semPreco = new Set();
  let total = 0, diasEst = 0, diasParc = 0; const rsDiaDe = {}, completo = {};
  for (const d of dias) {
    let estDia = false, rsD = 0, falta = false;
    porLote.forEach(x => {
      const c = M.consumoLote(x.l, d);
      if (c && c.estimado && c.vacas > 0) falta = true; // lote com vacas e sem trato salvo
      if (!c || !(c.vacas > 0) || c.estimado) return; // sem trato salvo nesse dia: não entra
      let rs = 0, kg = 0;
      for (const [id, q] of Object.entries(c.kg)) {
        if (!(q > 0)) continue;
        kg += q; // a água entra nos quilos (como na planilha do Paulo: custo/kg da matéria natural), sem custo
        if (id === 'agua') continue;
        const p = precoDia(id, d);
        const o = (porProd[id] = porProd[id] || { id, kg: 0, rs: 0, nome: (precos && precos.nomes && precos.nomes[id]) || id });
        o.kg += q;
        if (p == null) { semPreco.add(id); continue; }
        rs += q * p; o.rs += q * p;
      }
      x.rs += rs; x.kg += kg; x.vacasDia += c.vacas; x.diasCom++; total += rs; rsD += rs;
      if (c.estimado) { x.estimados++; estDia = true; }
      if (c.parcial) diasParc++;
    });
    if (estDia) diasEst++;
    rsDiaDe[d] = rsD; completo[d] = rsD > 0 && !falta;
  }
  porLote.forEach(x => { x.rsVaca = x.vacasDia ? x.rs / x.vacasDia : null; x.vacasMed = x.diasCom ? x.vacasDia / x.diasCom : null; x.rsKg = x.kg ? x.rs / x.kg : null; });
  const vacasDia = porLote.reduce((t, x) => t + x.vacasDia, 0);
  // perdas: sobras (kg × custo/kg do lote) e baixas fora do trato (estragou, bezerras, outro)
  const custoKgLote = {}; porLote.forEach(x => { custoKgLote[x.l.aba] = x.rsKg; });
  let sobraKg = 0, sobraRs = 0;
  for (const d of dias) {
    const r = sobras[d]; if (!r || !r.lotes) continue;
    for (const [k, v] of Object.entries(r.lotes)) {
      const s = num(v.sobra); if (s == null) continue;
      const lt = lotesSob.find(z => z.k === k), l = lt && tab.lotes.find(y => lt.re.test(y.aba) || lt.re.test(y.dieta || ''));
      sobraKg += s; const ck = l ? custoKgLote[l.aba] : null; if (ck != null) sobraRs += s * ck;
    }
  }
  const baixas = { estragou: { kg: 0, rs: 0 }, bezerras: { kg: 0, rs: 0 }, outro: { kg: 0, rs: 0 } };
  for (const m of movs || []) {
    if (m.tipo !== 'baixa' || m.data < de || m.data > ate || !(m.kg > 0)) continue;
    const b = baixas[m.motivo] || baixas.outro, p = pr[m.prod]; b.kg += m.kg; if (p != null) b.rs += m.kg * p;
  }
  // leite (Produção diária) no período: custo de toda a comida ÷ litros produzidos, como na planilha do Paulo; só os dias que têm leite lançado
  let litros = 0, diasLeite = 0, rsComLeite = 0;
  for (const d of dias) { const L = leite ? leite(d) : null; if (L > 0 && completo[d]) { litros += L; diasLeite++; rsComLeite += rsDiaDe[d] || 0; } } // só dias com todos os lotes tratados
  const precoLeite = precos && precos.leite ? precos.leite : null;
  return {
    de, ate, dias: dias.length, diasTrato: dias.filter(d => rsDiaDe[d] > 0).length, total, rsDia: dias.filter(d => rsDiaDe[d] > 0).length ? total / dias.filter(d => rsDiaDe[d] > 0).length : 0, rsVacaDia: vacasDia ? total / vacasDia : null,
    porLote, porProd: Object.values(porProd).filter(o => o.kg > 0).sort((a, b) => b.rs - a.rs), semPreco: [...semPreco],
    diasEst, diasParc, sobraKg, sobraRs, baixas, litros, diasLeite,
    rsLitro: litros > 0 ? rsComLeite / litros : null,
    precoLeite, precos,
  };
}
const maisDias = (iso, n) => { const [a, m, d] = iso.split('-').map(Number), x = new Date(Date.UTC(a, m - 1, d + n)); return x.toISOString().slice(0, 10); };
const num = v => { if (v == null || v === '') return null; const x = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : null; };
const nomeLote = l => { let s = String(l.aba || '').replace(/^lote\s*/i, 'Lote ').toLowerCase().replace(/\s+/g, ' '); s = s.replace(/(^|\s)\S/g, c => c.toUpperCase()); return s.replace('Ccs', 'CCS'); };
export const rs = v => v == null || !isFinite(v) ? '—' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const rs0 = v => v == null || !isFinite(v) ? '—' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 0 });

// PDF A4
export async function pdfCustos(C, app) {
  const lib = await carregar('vendor/jspdf.umd.min.js', 'jspdf');
  const doc = new lib.jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, M = 14, MARROM = [75, 46, 26], FENO = [227, 174, 60], TINTA = [22, 37, 42], CINZA = [90, 107, 112], LINHA = [215, 222, 222], VERM = [198, 40, 40];
  const dm = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7);
  const kg = v => Math.round(v).toLocaleString('pt-BR') + ' kg';
  const R = v => (v == null || !isFinite(v) ? '-' : 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  let y = 0; const cabe = h => { if (y + h > 285) { doc.addPage(); y = M; } };
  doc.setFillColor(...MARROM); doc.rect(0, 0, W, 30, 'F'); doc.setFillColor(...FENO); doc.rect(0, 30, W, 1.6, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('Custo da alimentação', M, 14);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.text(`GTF Milk  ·  ${dm(C.de)} a ${dm(C.ate)}/${C.ate.slice(0, 4)}  ·  ${C.dias} dias`, M, 22);
  doc.setFontSize(8.5); doc.text(`Gerado em ${new Date().toLocaleDateString('pt-BR')} pelo app ${app || 'Trato e Estoque'}`, W - M, 22, { align: 'right' });
  y = 42;
  const caixa = (x, t, v) => { doc.setDrawColor(...LINHA); doc.roundedRect(x, y - 6, 58, 17, 2, 2); doc.setTextColor(...CINZA); doc.setFontSize(8.5); doc.text(t, x + 3, y - 1); doc.setTextColor(...TINTA); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(v, x + 3, y + 7); doc.setFont('helvetica', 'normal'); };
  caixa(M, 'Total no período', R(C.total)); caixa(M + 62, 'Por dia (dias com trato)', R(C.rsDia)); caixa(M + 124, 'Por vaca por dia', R(C.rsVacaDia)); y += 18;
  if (C.litros > 0) { caixa(M, 'Leite no período', Math.round(C.litros).toLocaleString('pt-BR') + ' L'); caixa(M + 62, 'Custo por litro de leite', R(C.rsLitro) + (C.diasLeite < C.dias ? ' *' : '')); if (C.precoLeite && C.rsLitro != null) caixa(M + 124, `% do preço do leite (${R(C.precoLeite)})`, (C.rsLitro / C.precoLeite * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%'); y += 18; }
  const tabela = (tit, cab, larg, linhas) => {
    cabe(16); y += 4; doc.setTextColor(...TINTA); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(tit, M, y); y += 6;
    const xs = []; let x = M; larg.forEach(w => { xs.push(x); x += w; });
    const lin = (vals, b) => { cabe(6); doc.setFontSize(b ? 8.5 : 10); doc.setFont('helvetica', b ? 'bold' : 'normal'); doc.setTextColor(...(b ? CINZA : TINTA)); vals.forEach((v, i) => doc.text(String(v), i ? xs[i] + larg[i] - 1 : xs[i] + 1, y, { align: i ? 'right' : 'left' })); y += 1.8; doc.setDrawColor(...LINHA); doc.line(M, y, M + larg.reduce((a, b) => a + b, 0), y); y += 4; };
    lin(cab, true); linhas.forEach(l => lin(l, false));
  };
  tabela('Por lote', ['Lote', 'Vacas (média)', 'R$/vaca/dia', 'R$/kg', 'Total'], [60, 30, 30, 24, 38],
    C.porLote.filter(x => x.diasCom).map(x => [x.nome + (x.estimados ? ' *' : ''), x.vacasMed != null ? Math.round(x.vacasMed) : '-', R(x.rsVaca), R(x.rsKg), R(x.rs)]));
  tabela('Por ingrediente', ['Ingrediente', 'Quilos', 'R$/kg', 'Total', '% do custo'], [60, 32, 24, 38, 28],
    C.porProd.map(o => [o.nome, kg(o.kg), o.kg > 0 && o.rs > 0 ? R(o.rs / o.kg) : C.precos && C.precos.itens[o.id] != null ? R(C.precos.itens[o.id]) : 'sem preço', R(o.rs), C.total ? (o.rs / C.total * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : '-']));
  tabela('Perdas e saídas fora do trato', ['O quê', 'Quilos', 'Valor'], [90, 40, 52], [
    ['Sobras de cocho', kg(C.sobraKg), R(C.sobraRs)], ['Estragou', kg(C.baixas.estragou.kg), R(C.baixas.estragou.rs)],
    ['Foi para as bezerras', kg(C.baixas.bezerras.kg), R(C.baixas.bezerras.rs)], ['Outros motivos', kg(C.baixas.outro.kg), R(C.baixas.outro.rs)]].filter((x, i) => i === 0 || x[1] !== '0 kg'));
  cabe(16); y += 2; doc.setFontSize(8.5); doc.setTextColor(...CINZA);
  const notas = [`Preços: ${C.precos && C.precos.aba ? C.precos.aba : 'planilha do Paulo'}${C.precos && C.precos.data ? ' (' + dm(C.precos.data) + '/' + C.precos.data.slice(0, 4) + ')' : ''}.`,
    'Só entram os tratos salvos (pelos tratadores ou lançados em Sobras → Tratos do dia). Dia sem trato salvo não entra no custo.', 'Sobras de cocho: kg pesado × custo por kg da dieta do lote (água conta no peso, como na planilha do Paulo).'];
  if (C.semPreco.length) notas.push('Sem preço (não entram no custo): ' + C.semPreco.join(', ') + '.');
  if (C.litros > 0 && C.diasLeite < C.dias) notas.push(`* Custo por litro só com os ${C.diasLeite} dias que têm todos os lotes tratados e o leite lançado no app Produção diária.`);
  notas.forEach(t => { const ls = doc.splitTextToSize(t, W - 2 * M); cabe(ls.length * 4); if (/Sem preço/.test(t)) doc.setTextColor(...VERM); doc.text(ls, M, y); doc.setTextColor(...CINZA); y += ls.length * 4 + 1; });
  return doc.output('blob');
}

// PDF do estoque e das compras: cargas que chegaram (dia, produto, quanto, preço, pago), por produto e estoque de hoje
export async function pdfEstoque(E, app, precoTxt) {
  const lib = await carregar('vendor/jspdf.umd.min.js', 'jspdf');
  const doc = new lib.jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, M = 14, MARROM = [75, 46, 26], FENO = [227, 174, 60], TINTA = [22, 37, 42], CINZA = [90, 107, 112], LINHA = [215, 222, 222];
  const dm = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7);
  const kg = v => Math.round(v).toLocaleString('pt-BR') + ' kg';
  const R = v => (v == null || !isFinite(v) ? '-' : 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  const sem = s => String(s || '').replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '');
  let y = 0; const cabe = h => { if (y + h > 285) { doc.addPage(); y = M; } };
  doc.setFillColor(...MARROM); doc.rect(0, 0, W, 30, 'F'); doc.setFillColor(...FENO); doc.rect(0, 30, W, 1.6, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('Estoque e compras', M, 14);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.text(`GTF Milk  ·  ${dm(E.de)} a ${dm(E.ate)}/${E.ate.slice(0, 4)}`, M, 22);
  doc.setFontSize(8.5); doc.text(`Gerado em ${new Date().toLocaleDateString('pt-BR')} pelo app ${app || 'Trato e Estoque'}`, W - M, 22, { align: 'right' });
  y = 42;
  const caixa = (x, t, v) => { doc.setDrawColor(...LINHA); doc.roundedRect(x, y - 6, 58, 17, 2, 2); doc.setTextColor(...CINZA); doc.setFontSize(8.5); doc.text(t, x + 3, y - 1); doc.setTextColor(...TINTA); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(v, x + 3, y + 7); doc.setFont('helvetica', 'normal'); };
  caixa(M, 'Pago nas cargas', R(E.total)); caixa(M + 62, 'Cargas que chegaram', String(E.cargas.length)); caixa(M + 124, 'Quilos que chegaram', kg(E.cargas.reduce((t, c) => t + c.kg, 0))); y += 18;
  const tabela = (tit, cab, larg, al, linhas, tot) => {
    cabe(16); y += 4; doc.setTextColor(...TINTA); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(tit, M, y); y += 6;
    const xs = []; let x = M; larg.forEach(w => { xs.push(x); x += w; });
    const lin = (vals, b) => {
      const partes = vals.map((v, i) => doc.splitTextToSize(sem(v), larg[i] - 2)); const h = Math.max(...partes.map(p => p.length)) * 4;
      cabe(h + 2); doc.setFontSize(b ? 8.5 : 9.5); doc.setFont('helvetica', b ? 'bold' : 'normal'); doc.setTextColor(...(b ? CINZA : TINTA));
      partes.forEach((p, i) => doc.text(p, al[i] === 'r' ? xs[i] + larg[i] - 1 : xs[i] + 1, y, { align: al[i] === 'r' ? 'right' : 'left' }));
      y += h - 2.2; doc.setDrawColor(...LINHA); doc.line(M, y, M + larg.reduce((a, b) => a + b, 0), y); y += 4;
    };
    lin(cab, true); linhas.forEach(l => lin(l, false)); if (tot) lin(tot, true);
  };
  if (E.cargas.length) tabela('Cargas que chegaram', ['Dia', 'Produto', 'Quanto', 'Preço', 'Pago'], [16, 56, 34, 46, 30], ['l', 'l', 'r', 'r', 'r'],
    E.cargas.map(c => [dm(c.data), c.nome + (c.obs ? ' (' + c.obs + ')' : ''), c.qtd, c.preco ? precoTxt(c.preco) : 'sem preço', c.rs != null ? R(c.rs) : '-']), ['', 'Total pago', '', '', R(E.total)]);
  if (E.porProd.length) tabela('Por produto', ['Produto', 'Chegou', 'Pago', 'R$/kg', 'Gasto no trato', 'Tem hoje'], [48, 26, 30, 20, 28, 30], ['l', 'r', 'r', 'r', 'r', 'r'],
    E.porProd.map(x => [x.nome, x.chegou ? kg(x.chegou) : '-', x.rs != null ? R(x.rs) : '-', x.rsKg != null ? R(x.rsKg) : '-', x.gasto > 0.5 ? kg(x.gasto) : '-', x.hoje != null ? kg(x.hoje) : '-']));
  cabe(14); y += 2; doc.setFontSize(8.5); doc.setTextColor(...CINZA);
  ['Pago: preço informado ao registrar a chegada (por kg, tonelada, saco/bola ou total da carga). Carga sem preço não entra no total.',
    'Gasto no trato: só os tratos lançados no período (pelos tratadores ou em Sobras -> Tratos do dia). Tem hoje: pela conta do app no dia em que o PDF foi gerado.']
    .forEach(t => { const ls = doc.splitTextToSize(t, W - 2 * M); cabe(ls.length * 4); doc.text(ls, M, y); y += ls.length * 4 + 1; });
  return doc.output('blob');
}
