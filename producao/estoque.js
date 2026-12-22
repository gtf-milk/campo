// Estoque dos produtos da dieta (app Trato e Estoque — líderes).
// Só desconta o trato que os tratadores LANÇAM no app do trato (ou o líder lança depois em Sobras → Tratos do dia):
// cada trato salvo (nº de vacas × dieta) sai do estoque na hora em que foi salvo. Lote sem trato lançado não desconta.
// Contagem = "quanto tem agora": o trato salvo depois dela desconta; o de antes já está na contagem.
// O nº de vacas da aba Trato/sobras só serve para PREVER quantos dias dura enquanto não há tratos lançados.
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
export const maisDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
const num = v => (v === '' || v == null || Number.isNaN(+v) ? null : +v);
export const normNome = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const SEM_ESTOQUE = /^agua$/; // água não entra no estoque
// hora local de um registro ('AAAA-MM-DDTHH:MM:SS') para pôr na ordem do dia: contagem, chegada e trato
const local = em => { const t = new Date(em || ''); return Number.isNaN(t.getTime()) ? '' : `${iso(t)}T${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}`; };
const chaveMov = m => { const l = local(m.em); return l && l.slice(0, 10) === m.data ? l : m.data + 'T23:59:59'; };   // lançado noutro dia: fim daquele dia
const chaveTr = (t, d) => { const l = local(t.em || t.salvoEm); return l && l.slice(0, 10) === d ? l : d + 'T00:00:00'; }; // lançado depois: começo daquele dia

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
    if (c.length) return { v: c[c.length - 1].vacas, tot: c.reduce((t, x) => t + (+x.vacas || 0), 0), cada: c.map(x => +x.vacas || 0), reg: true, conf: c.length, n: Math.max(1, Math.round(+l.tratos || 1)) }; // nº de tratos/dia da planilha do Paulo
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
    const r = { lotes, reg: lotes.some(x => x.reg), lanc: lotes.some(x => x.conf) };
    cache.set(d, r); return r;
  }
  // tratos lançados no dia (todos os lotes) e quanto de um produto cada um levou
  const tratosDia = d => Object.values(idx[d] || {}).flat();
  const kgTr = (p, tr) => (tr.itens || []).reduce((s2, i) => s2 + (normNome(i.nome) === p.id ? i.kg : 0), 0);
  // o que saiu do estoque no dia: SÓ os tratos lançados (o kg de cada trato salvo). Lote sem trato lançado não desconta.
  function consumoDia(p, d) {
    if (p.manual != null) return p.manual;
    if (!p.porLote) return 0;
    return tratosDia(d).reduce((t, tr) => t + kgTr(p, tr), 0);
  }
  // quilos de cada produto que o lote comeu no dia (para os custos): tratos confirmados; sem confirmação, vacas × dieta
  function consumoLote(l, d) {
    const x = dia(d).lotes.find(y => y.l.aba === l.aba), c = confirmados(d, l.aba), out = {};
    if (!x) return null;
    if (!c.length) { const nT = Math.max(1, Math.round(+l.tratos || 1)); for (const i of l.itens) { const id = normNome(i.nome); out[id] = (out[id] || 0) + (x.v || 0) * i.kg * nT; } return { kg: out, vacas: x.v || 0, estimado: true }; }   // cada trato leva o peso inteiro
    for (const tr of c) for (const i of tr.itens || []) { const id = normNome(i.nome); out[id] = (out[id] || 0) + i.kg; }
    const faltam = Math.max(0, x.n - c.length), passou = hoje && d < hoje;
    if (faltam && passou) for (const k in out) out[k] += (faltam * out[k]) / c.length;
    return { kg: out, vacas: x.v, estimado: false, parcial: faltam > 0 && !passou };
  }
  // quanto gasta por dia daqui para frente (só para dizer quantos dias dura, enquanto não tem 3 dias de trato):
  // por lote, o último dia com trato lançado (dia incompleto vira dia cheio); lote que nunca lançou: vacas × dieta
  function taxaDia(p, d) {
    if (p.manual != null) return p.manual;
    if (!p.porLote) return 0;
    return tab.lotes.reduce((t, l) => {
      for (let i = 0; i <= 14; i++) {
        const c = confirmados(maisDias(d, -i), l.aba); if (!c.length) continue;
        const n = Math.max(1, Math.round(+l.tratos || 1)), kg = c.reduce((s2, tr) => s2 + kgTr(p, tr), 0);
        return t + (c.length < n ? (kg * n) / c.length : kg);
      }
      return t + vacasLote(l, d).v * (p.porLote[l.aba] || 0) * Math.max(1, Math.round(+l.tratos || 1));   // cada trato leva o peso inteiro
    }, 0);
  }
  // o que saiu de verdade: média dos últimos 7 dias (antes de hoje) que têm trato salvo; precisa de pelo menos 3 dias
  function mediaReal(p, d, n = 7) {
    if (p.manual != null || !p.porLote) return null;
    let s = 0, k = 0;
    for (let i = 1; i <= n; i++) { const x = maisDias(d, -i); if (!idx[x]) continue; s += consumoDia(p, x); k++; }
    return k >= 3 ? { kg: s / k, dias: k } : null;
  }
  return { dia, consumoDia, consumoLote, taxaDia, vacasLote, confirmados, mediaReal, tratosDia, kgTr };
}

// saldo do produto no fim do dia D (hoje, normalmente). Começa na primeira contagem (sem contagem: na primeira chegada, do zero)
// e segue na ordem da hora: chegada soma, baixa tira, contagem acerta, e cada trato lançado tira o que levou daquele produto.
export function saldo(p, movs, M, D) {
  const ms = movs.filter(m => m.prod === p.id && m.data <= D).map(m => ({ m, k: chaveMov(m) })).sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
  const cont = ms.find(x => x.m.tipo === 'contagem'), ini = cont || ms.find(x => x.m.tipo === 'entrada');
  if (!ini) return null;
  const semCont = !cont, d0 = ini.m.data;
  const ev = ms.filter(x => x.k >= ini.k).map(x => ({ k: x.k, d: x.m.data, m: x.m }));
  for (let d = d0; d <= D; d = maisDias(d, 1)) {
    if (p.manual != null) { if (d > d0) ev.push({ k: d + 'T00:00:00', d, kg: p.manual }); continue; }
    if (M.tratosDia) for (const tr of M.tratosDia(d)) { const kg = M.kgTr(p, tr), k = chaveTr(tr, d); if (kg > 0 && k > ini.k) ev.push({ k, d, kg }); }
    else if (d > d0) ev.push({ k: d + 'T00:00:00', d, kg: M.consumoDia(p, d) });
  }
  ev.sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
  let s = 0, desde = d0, consumido = 0, entrou = 0, acabouEm = null, cheio = 0, cheioEm = d0, saiu = {};
  for (const e of ev) {
    if (e.kg != null) { s -= e.kg; consumido += e.kg; if (s < 0 && !acabouEm) acabouEm = e.d; continue; }
    const m = e.m;
    if (m.tipo === 'contagem') { s = m.kg; desde = e.d; consumido = 0; entrou = 0; acabouEm = null; saiu = {}; }
    else if (m.tipo === 'baixa') { s -= m.kg; saiu[m.motivo || 'outro'] = (saiu[m.motivo || 'outro'] || 0) + m.kg; if (s < 0 && !acabouEm) acabouEm = e.d; continue; } // baixa não muda o 100% do silo
    else { s = Math.max(0, s) + m.kg; entrou += m.kg; acabouEm = null; }
    cheio = s; cheioEm = e.d;
  }
  let diasReg = 0, diasEst = 0; // dias com trato lançado / sem trato lançado (esses não descontaram)
  for (let d = desde; d <= D; d = maisDias(d, 1)) { if (M.dia(d).lanc) diasReg++; else diasEst++; }
  // nível do silo: 100% = como ficou depois da última chegada ou contagem
  const nivel = cheio > 0 ? Math.max(0, Math.min(1, s / cheio)) : 0;
  return { kg: s, desde, consumido, entrou, saiu, diasReg, diasEst, acabouEm, cheio, cheioEm, nivel, semCont: semCont && desde === d0 };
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
