// Estoque dos produtos da dieta (app Produção — só o Ivonei).
// O app desconta todo dia o trato: vacas de cada lote × kg/vaca/dia de cada produto na dieta.
// As vacas de cada dia vêm das sobras registradas (vacas do trato); se o dia não tem registro, usa o último número conhecido
// do lote ou o número da aba Trato. Contagem = "quanto tem agora, depois do trato de hoje": o desconto começa no dia seguinte.
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
export const maisDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
const num = v => (v === '' || v == null || Number.isNaN(+v) ? null : +v);
export const normNome = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const SEM_ESTOQUE = /^agua$/; // água não entra no estoque

// produtos da dieta: { id, nome, porLote: { aba: kg/vaca/dia } }
export function produtosDaDieta(tab) {
  const m = new Map();
  for (const l of tab.lotes) for (const i of l.itens) {
    const id = normNome(i.nome); if (!id || SEM_ESTOQUE.test(id)) continue;
    const p = m.get(id) || { id, nome: i.nome.trim(), porLote: {} };
    p.porLote[l.aba] = (p.porLote[l.aba] || 0) + i.kg; m.set(id, p);
  }
  return [...m.values()];
}

// motor de contas: precisa da dieta, das sobras (vacas do trato por dia), dos lotes de sobra e das vacas da aba Trato
export function motor({ tab, sobras, lotesSob, vacasBase, tratos = {}, hoje = '' }) {
  // tratos confirmados no app dos tratadores (cancelados não contam)
  const idx = {};
  for (const t of Object.values(tratos)) if (t && !t.cancelado) { const a = (idx[t.dia] = idx[t.dia] || {}); (a[t.aba] = a[t.aba] || []).push(t); }
  const confirmados = (d, aba) => (idx[d] && idx[d][aba]) || [];
  // lote de sobra → lote da dieta
  const mapa = {}; // aba → [k de sobras]
  for (const l of tab.lotes) mapa[l.aba] = lotesSob.filter(lt => lt.re.test(l.aba) || lt.re.test(l.dieta || '')).map(lt => lt.k);
  const diasReg = Object.keys(sobras).sort();
  const cache = new Map();
  // último nº de vacas conhecido de um lote de sobra até o dia d
  function ultimo(k, d) {
    for (let i = diasReg.length - 1; i >= 0; i--) {
      if (diasReg[i] > d) continue;
      const v = num(((sobras[diasReg[i]] || {}).lotes || {})[k]?.consumo);
      if (v != null) return v;
    }
    return null;
  }
  // vacas de um lote da dieta no dia d + se veio de registro daquele dia
  function vacasLote(l, d) {
    const c = confirmados(d, l.aba);
    if (c.length) return { v: c[c.length - 1].vacas, reg: true, conf: c.length, n: Math.max(1, Math.round(+l.tratos || 1)) }; // nº de tratos/dia da planilha do Paulo
    const ks = mapa[l.aba];
    if (ks.length) {
      const vs = ks.map(k => ultimo(k, d));
      if (vs.every(v => v != null)) {
        const reg = ks.some(k => num(((sobras[d] || {}).lotes || {})[k]?.consumo) != null);
        return { v: vs.reduce((t, x) => t + x, 0), reg };
      }
    }
    return { v: vacasBase(l), reg: false };
  }
  function dia(d) {
    if (cache.has(d)) return cache.get(d);
    const lotes = tab.lotes.map(l => ({ l, ...vacasLote(l, d) }));
    const r = { lotes, reg: lotes.some(x => x.reg) };
    cache.set(d, r); return r;
  }
  // o que saiu do estoque no dia: tratos confirmados (e, nos dias que já passaram, o trato que faltou confirmar pela média dos confirmados); sem confirmação, a estimativa pelas vacas
  function consumoDia(p, d) {
    if (p.manual != null) return p.manual;
    if (!p.porLote) return 0;
    return dia(d).lotes.reduce((t, x) => {
      const c = confirmados(d, x.l.aba);
      if (!c.length) return t + x.v * (p.porLote[x.l.aba] || 0);
      let kg = c.reduce((s, tr) => s + (tr.itens || []).reduce((s2, i) => s2 + (normNome(i.nome) === p.id ? i.kg : 0), 0), 0);
      const faltam = Math.max(0, x.n - c.length);
      if (faltam && hoje && d < hoje) kg += (faltam * kg) / c.length;
      return t + kg;
    }, 0);
  }
  // quilos de cada produto que o lote comeu no dia (para os custos): tratos confirmados; sem confirmação, vacas × dieta
  function consumoLote(l, d) {
    const x = dia(d).lotes.find(y => y.l.aba === l.aba), c = confirmados(d, l.aba), out = {};
    if (!x) return null;
    if (!c.length) { for (const i of l.itens) { const id = normNome(i.nome); out[id] = (out[id] || 0) + (x.v || 0) * i.kg; } return { kg: out, vacas: x.v || 0, estimado: true }; }
    for (const tr of c) for (const i of tr.itens || []) { const id = normNome(i.nome); out[id] = (out[id] || 0) + i.kg; }
    const faltam = Math.max(0, x.n - c.length), passou = hoje && d < hoje;
    if (faltam && passou) for (const k in out) out[k] += (faltam * out[k]) / c.length;
    return { kg: out, vacas: x.v, estimado: false, parcial: faltam > 0 && !passou };
  }
  // quanto gasta por dia daqui para frente (para dizer quantos dias dura): vacas × dieta
  function taxaDia(p, d) {
    if (p.manual != null) return p.manual;
    if (!p.porLote) return 0;
    return dia(d).lotes.reduce((t, x) => t + x.v * (p.porLote[x.l.aba] || 0), 0);
  }
  // o que saiu de verdade: média dos últimos 7 dias (antes de hoje) que têm trato salvo; precisa de pelo menos 3 dias
  function mediaReal(p, d, n = 7) {
    if (p.manual != null || !p.porLote) return null;
    let s = 0, k = 0;
    for (let i = 1; i <= n; i++) { const x = maisDias(d, -i); if (!idx[x]) continue; s += consumoDia(p, x); k++; }
    return k >= 3 ? { kg: s / k, dias: k } : null;
  }
  return { dia, consumoDia, consumoLote, taxaDia, vacasLote, confirmados, mediaReal };
}

// saldo do produto no fim do dia D (hoje, normalmente), dia a dia desde a primeira contagem
export function saldo(p, movs, M, D) {
  const ms = movs.filter(m => m.prod === p.id && m.data <= D).sort((a, b) => (a.data + a.em < b.data + b.em ? -1 : 1));
  const c0 = ms.find(m => m.tipo === 'contagem');
  if (!c0) return null;
  let s = 0, desde = c0.data, consumido = 0, entrou = 0, diasReg = 0, diasEst = 0, acabouEm = null, cheio = 0, cheioEm = c0.data, saiu = {};
  // baixa fora do trato (estragou, bezerras, outro): sai do estoque, mas não muda o 100% do silo
  const baixa = (m, d) => { s -= m.kg; saiu[m.motivo || 'outro'] = (saiu[m.motivo || 'outro'] || 0) + m.kg; if (s < 0 && !acabouEm) acabouEm = d; };
  // movimentos do primeiro dia (contagem e o que chegou depois dela)
  const doDia = d => ms.filter(m => m.data === d);
  for (const m of doDia(c0.data)) { if (m.tipo === 'contagem') { s = m.kg; desde = m.data; consumido = 0; entrou = 0; diasReg = 0; diasEst = 0; saiu = {}; } else if (m.em >= c0.em) { if (m.tipo === 'baixa') { baixa(m, m.data); continue; } s += m.kg; entrou += m.kg; } else continue; cheio = s; cheioEm = m.data; }
  for (let d = maisDias(c0.data, 1); d <= D; d = maisDias(d, 1)) {
    const c = M.consumoDia(p, d); s -= c; consumido += c;
    if (M.dia(d).reg) diasReg++; else diasEst++;
    if (s < 0 && !acabouEm) acabouEm = d;
    for (const m of doDia(d)) {
      if (m.tipo === 'contagem') { s = m.kg; desde = d; consumido = 0; entrou = 0; diasReg = 0; diasEst = 0; acabouEm = null; saiu = {}; }
      else if (m.tipo === 'baixa') { baixa(m, d); continue; }
      else { s = Math.max(0, s) + m.kg; entrou += m.kg; acabouEm = null; }
      cheio = s; cheioEm = d;
    }
  }
  // nível do silo: 100% = como ficou depois da última chegada ou contagem
  const nivel = cheio > 0 ? Math.max(0, Math.min(1, s / cheio)) : 0;
  return { kg: s, desde, consumido, entrou, saiu, diasReg, diasEst, acabouEm, cheio, cheioEm, nivel };
}

// previsão: quantos dias dura com o consumo de hoje (+ extra: média do que foi para as bezerras)
export function previsao(p, sd, M, hoje, avisoDias, extra = 0) {
  const real = M.mediaReal ? M.mediaReal(p, hoje) : null; // com 3 dias ou mais de trato salvo: o gasto real da última semana
  const cd = (real ? real.kg : M.taxaDia ? M.taxaDia(p, hoje) : M.consumoDia(p, hoje)) + (extra || 0);
  const base = real ? { real: true, dias: real.dias } : { real: false };
  if (!sd) return { cd, base, estado: 'sem' };
  if (!(cd > 0)) return { cd, base, estado: 'parado', dias: null };
  const dias = Math.max(0, sd.kg) / cd;
  const acaba = maisDias(hoje, Math.floor(dias)); // último dia que ainda dá
  const estado = sd.kg <= 0 ? 'acabou' : dias <= avisoDias ? 'pedir' : dias <= avisoDias * 2 ? 'atencao' : 'ok';
  return { cd, base, bz: extra || 0, dias, acaba, estado, avisar: maisDias(acaba, -avisoDias) };
}
