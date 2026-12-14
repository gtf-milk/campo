// Trato GTF — app dos tratadores (GTF Milk). Só trato e sobras: nenhum dado de produção de leite.
// Os dados ficam neste celular; as sobras vão para o Ivonei por planilha (WhatsApp) e ele importa no app Produção.
import { TRATO_PADRAO } from './trato-padrao.js';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SEMANA_L = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const TRAT_PADRAO = ['Lucas', 'Luan', 'Matheus', 'Otávio'];
const K_CFG = 'tr.cfg.v1', K_TLOTE = 'tr.trato.lote', K_TVACAS = 'tr.trato.vacas', K_TTRATOS = 'tr.trato.tratos', K_VIEW = 'tr.view';
const K_SOB = 'tr.sobras.v1', K_SOBR = 'tr.sobras.rasc.v1', K_ENV = 'tr.enviados.v1', K_TARA = 'tr.tara', K_TRREG = 'tr.tratos.v1';

// ---------- armazenamento ----------
const ler = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
let cfg = ler(K_CFG, null), sobras = ler(K_SOB, {}), sobRasc = ler(K_SOBR, {}), enviados = ler(K_ENV, {}), tratosReg = ler(K_TRREG, {});

// ---------- datas e números ----------
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hoje = () => iso(new Date());
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const maisDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
const mesDe = s => s.slice(0, 7);
const nomeMes = m => { const [a, mm] = m.split('-').map(Number); return `${MESES[mm - 1]} de ${a}`; };
const dm = s => { const d = deIso(s); return `${d.getDate()}/${pad(d.getMonth() + 1)}`; };
const quando = t => { if (!t) return ''; const d = new Date(t); return `${d.toLocaleDateString('pt-BR')} às ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const n = v => (v === '' || v == null || Number.isNaN(+v) ? null : +v);
const fmtKg = v => v.toLocaleString('pt-BR', { minimumFractionDigits: v < 100 ? 2 : 1, maximumFractionDigits: v < 100 ? 2 : 1 });
const f1 = v => v == null ? '—' : v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f0 = v => v == null ? '—' : Math.round(v).toLocaleString('pt-BR');
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(t) {
  document.querySelectorAll('.toast').forEach(e => e.remove());
  const e = document.createElement('div'); e.className = 'toast'; e.textContent = t; document.body.appendChild(e);
  setTimeout(() => e.remove(), 2800);
}

// ---------- ícones ----------
const ICO = {
  trato: '<path d="M12 22V7"/><path d="M12 7c-2.2 0-3.5-1.6-3.5-4 2.2 0 3.5 1.6 3.5 4Zm0 0c2.2 0 3.5-1.6 3.5-4-2.2 0-3.5 1.6-3.5 4Z"/><path d="M12 12c-2.4 0-4-1.5-4.3-3.8 2.4 0 4 1.5 4.3 3.8Zm0 0c2.4 0 4-1.5 4.3-3.8-2.4 0-4 1.5-4.3 3.8Z"/><path d="M12 17c-2.4 0-4-1.5-4.3-3.8 2.4 0 4 1.5 4.3 3.8Zm0 0c2.4 0 4-1.5 4.3-3.8-2.4 0-4 1.5-4.3 3.8Z"/>',
  cocho: '<path d="M2.5 9h19l-2 9.5a1.5 1.5 0 0 1-1.5 1.2H6a1.5 1.5 0 0 1-1.5-1.2Z"/><path d="M5 9c.8-2.6 3.6-4.5 7-4.5s6.2 1.9 7 4.5"/>',
  ocorr: '<path d="M5 21V4"/><path d="M5 4h11l-2.2 4L16 12H5"/>',
  grafico: '<path d="M3 3v18h18"/><path d="m6.5 15 4-5 3.5 3 6-7"/>',
  enviar: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4Z"/>',
  cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
};
const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const tit = (k, t) => `<h2><span class="ico">${ic(k)}</span><span>${t}</span></h2>`;

// ---------- PIN do Ivonei (só para mexer nos ajustes deste celular) ----------
async function hashPin(pin, sal) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`gtf-trato|${sal}|${pin}`));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const novoSal = () => [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join('');
let liberado = false, erros = 0, travadoAte = 0;

// ---------- estado da tela ----------
let view = cfg ? (ler(K_VIEW, 'trato') === 'sobras' ? 'sobras' : 'trato') : 'config';
let cf = { nome: '', outro: false, outroTxt: '', pin1: '', pin2: '' }; // formulário de configuração / ajustes

// ---------- trato: tabela de arraçoamento (travada) ----------
const tabelaTrato = () => TRATO_PADRAO;
const nomeLote = l => l.aba.replace(/^lote\s*/i, 'Lote ').replace(/\s+/g, ' ').toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase()).replace(/\bCcs\b/, 'CCS');
function loteAtual() { const tab = tabelaTrato(); return tab.lotes[Math.min(ler(K_TLOTE, 0), tab.lotes.length - 1)]; }
function tratosDe() { return { n: 1, outro: false }; } // um trato por dia: o trato leva o dia inteiro do lote
function vacasDe(l) {
  const v = Math.round(+ler(K_TVACAS, {})[l.aba]);
  return v >= 1 ? Math.min(999, v) : l.vacas[Math.floor(l.vacas.length / 2)] || 1;
}
function setVacas(v) { const l = loteAtual(), vs = ler(K_TVACAS, {}); vs[l.aba] = Math.max(1, Math.min(999, Math.round(v) || 1)); gravar(K_TVACAS, vs); }
function setTratos(l, t) { const o = ler(K_TTRATOS, {}); o[l.aba] = t; gravar(K_TTRATOS, o); }
// ---------- confirmar o trato: só depois de confirmado ele conta para o estoque do Ivonei ----------
let trConf = null; // { tipo: 'confirmar' | 'cancelar', id? }
const tratosDoDia = (dia, aba) => Object.values(tratosReg).filter(t => t.dia === dia && t.aba === aba && !t.cancelado).sort((a, b) => (a.em < b.em ? -1 : 1));
const hhmm = t => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const ordinal = n => `${n}º`;
function trItens(l, vacas, nT) { return l.itens.map(i => ({ nome: i.nome.trim(), kg: Math.round(((i.kg * vacas) / nT) * 100) / 100 })); }
let trForm = { v: '', conf: false }; // nº de vacas digitado pelo tratador (a dieta só aparece depois de salvar)
const vacasDig = () => { const v = parseInt(String(trForm.v).replace(/\D/g, ''), 10); return v >= 1 && v <= 999 ? v : null; };
function ultimoTrato(aba) { // último trato salvo deste lote antes de hoje (para avisar número muito diferente)
  return Object.values(tratosReg).filter(t => t.aba === aba && !t.cancelado && t.dia < hoje()).sort((a, b) => (a.dia + a.em < b.dia + b.em ? 1 : -1))[0] || null;
}
function telaTrato() {
  const tab = tabelaTrato(), li = Math.min(ler(K_TLOTE, 0), tab.lotes.length - 1), l = tab.lotes[li];
  const feitos = tratosDoDia(hoje(), l.aba), feito = feitos[feitos.length - 1] || null;
  const dt = tab.data ? tab.data.split('-').reverse().join('/') : '';
  let topo = '';
  if (feito && trConf && trConf.tipo === 'cancelar') topo = `<section class="card conf" id="conf"><p class="conf-t">Corrigir o número de vacas?</p>
    <p class="dica" style="margin:0 0 12px">O trato das ${hhmm(feito.em)} com <b>${feito.vacas} vacas</b> sai da conta e você digita o número certo.</p>
    <div class="row"><button class="btn lin" data-act="tr-nao">Voltar</button><button class="btn pri" data-act="tr-cancelar-sim">Sim, corrigir</button></div></section>`;
  else if (feito) topo = `<section class="card tr-salvo"><div class="tr-salvo-cab"><b>✓ Trato salvo</b><span>hoje às ${hhmm(feito.em)}</span></div>
    <p class="tr-num"><b>${feito.vacas}</b> vacas</p>
    <button class="btn lin full" data-act="tr-cancelar" data-id="${feito.id}">Errou o número? Corrigir</button></section>`;
  else if (trForm.conf && vacasDig()) {
    const v = vacasDig(), u = ultimoTrato(l.aba), longe = u && Math.abs(v - u.vacas) > Math.max(3, u.vacas * 0.25);
    topo = `<section class="card conf" id="conf"><p class="conf-t">Está certo?</p>
    <p class="tr-num"><b>${v}</b> vacas</p><p class="dica" style="margin:-4px 0 12px;text-align:center">${esc(nomeLote(l))}</p>
    ${longe ? `<div class="aviso" style="margin:0 0 12px">No último trato deste lote foram <b>${u.vacas} vacas</b>. Confira a contagem.</div>` : ''}
    <div class="row"><button class="btn lin" data-act="tr-nao">Corrigir</button><button class="btn pri" data-act="tr-sim">Sim, salvar</button></div></section>`;
  } else topo = `<section class="card">${tit('cocho', 'Quantas vacas tem no lote?')}
    <p class="dica" style="margin:0 0 10px">Conte as vacas e digite o número. A dieta aparece depois de salvar.</p>
    <div class="tr-dig"><input class="num" id="tr-vacas" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" value="${esc(trForm.v)}" aria-label="Número de vacas"><span>vacas</span></div>
    <button class="btn pri full grande-b" style="margin-top:12px" data-act="tr-salvar">Salvar</button></section>`;
  const dieta = !feito ? `<section class="card tr-fechada">${ic('cadeado')}<p>A dieta deste lote aparece aqui<br>depois de salvar o número de vacas.</p></section>` : (() => {
    const vacas = feito.vacas, tot = l.itens.reduce((t, i) => t + i.kg, 0);
    return `<section class="card">${tit('trato', esc(l.dieta || nomeLote(l)))}
    <p class="dica" style="margin:0 0 8px">Para <b>${vacas} vacas</b></p>
    <table class="tab"><thead><tr><th>Ingrediente</th><th>kg/vaca/dia</th><th>Trato do lote</th></tr></thead><tbody>
      ${l.itens.map(i => `<tr><td>${esc(i.nome.trim())}</td><td>${fmtKg(i.kg)}</td><td class="b">${fmtKg(i.kg * vacas)}</td></tr>`).join('')}
      <tr class="tot"><td>Total</td><td>${fmtKg(tot)}</td><td class="b">${fmtKg(tot * vacas)}</td></tr>
    </tbody></table>
    <p class="dica">A conta já está feita: kg/vaca/dia × nº de vacas.</p></section>`;
  })();
  return `
  <p class="mut" style="margin:0 0 10px">Dieta${dt ? ` de <b>${dt}</b>` : ''} · ${esc(tab.arquivo || 'arraçoamento')}</p>
  <div class="lotes">${tab.lotes.map((x, i) => `<button class="chip ${tratosDoDia(hoje(), x.aba).length ? 'feito' : ''}" data-lote="${i}" aria-pressed="${i === li}">${tratosDoDia(hoje(), x.aba).length ? '✓ ' : ''}${esc(nomeLote(x))}</button>`).join('')}</div>
  ${topo}
  ${dieta}
  ${cartaoEnvio()}
  <p class="trava">${ic('cadeado')}<span>A dieta é travada: só muda quando o Ivonei mandar a dieta nova do nutricionista.</span></p>`;
}

// ---------- sobras do dia ----------
// diferença = vacas do cálculo − vacas reais · teórico = vacas do cálculo × kg/cab/dia · erro de carga % = (tratado − teórico) × 100 ÷ teórico · sobra % = sobra × 100 ÷ tratado (ou ÷ teórico)
const LOTES_SOB = [
  { k: 'prim', nome: 'Primíparas', re: /PRIM/i },
  { k: 'alta', nome: 'Alta', re: /ALTA/i },
  { k: 'baixa', nome: 'Baixas', re: /BAIXA/i },
  { k: 'ccs', nome: 'CCS', re: /CCS/i },
  { k: 'pos', nome: 'Pós-parto', re: /P[ÓO]S[\s-]*PARTO/i },
];
const SB_CAMPOS = ['real', 'consumo', 'tratado', 'sobra'];
// vacas usadas no cálculo = o nº de vacas que o tratador pôs na aba Trato para esse lote (só quando o lote da dieta é só dele)
function vacasDoTrato(lt) {
  const ls = tabelaTrato().lotes.filter(x => lt.re.test(x.aba) || lt.re.test(x.dieta || ''));
  if (ls.length !== 1 || LOTES_SOB.filter(o => o !== lt && (o.re.test(ls[0].aba) || o.re.test(ls[0].dieta || ''))).length) return null;
  const conf = tratosDoDia(hoje(), ls[0].aba); if (conf.length) return conf[conf.length - 1].vacas; // o trato confirmado manda
  const v = Math.round(+ler(K_TVACAS, {})[ls[0].aba]);
  return v >= 1 ? v : null;
}
const taraAtual = () => 0; // sem tara: o tratador anota só as vacas e quanto sobrou
const r1 = v => Math.round(v * 10) / 10;
const fk = v => v == null ? '—' : Number.isInteger(v) ? v.toLocaleString('pt-BR') : f1(v);
// sobra líquida do formulário (o que foi pesado menos a tara)
function liquida(v, tara) { const x = n(v.sobra); return x == null ? null : tara > 0 ? r1(x - tara) : x; }
let sb = { dia: hoje(), modo: 'novo', conf: null, form: null };
function kgcbDe(lt) {
  const l = tabelaTrato().lotes.find(x => lt.re.test(x.aba) || lt.re.test(x.dieta || ''));
  return l ? Math.round(l.itens.reduce((t, i) => t + i.kg, 0) * 100) / 100 : null;
}
function sbContas(v, kgcb) {
  const real = n(v.real), con = n(v.consumo), tr = n(v.tratado), so = n(v.sobra);
  const dif = real != null && con != null ? con - real : null;
  const teo = con != null && kgcb ? con * kgcb : null;
  const erro = tr != null && teo ? ((tr - teo) * 100) / teo : null;
  const base = tr || teo, pct = so != null && base ? (so * 100) / base : null;
  return { dif, teo, erro, pct, sobreTeo: !tr && !!teo };
}
const sbNum = s => { let v = String(s ?? '').replace(/\s/g, ''); if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); return v.replace(',', '.'); };
function sbLimpo(f) {
  const r = { lotes: {} };
  for (const lt of LOTES_SOB) {
    const v = (f.lotes || {})[lt.k] || {}, o = {};
    for (const c of SB_CAMPOS) { const x = n(v[c]); if (x != null) o[c] = x; }
    const tara = n(f.tara) || 0;
    if (o.sobra != null && tara > 0) { o.bruto = o.sobra; o.tara = tara; o.sobra = r1(o.sobra - tara); }
    // só entra o lote que este tratador pesou (sobra ou kg tratado); vacas que vieram do dia anterior sozinhas não contam
    if (o.sobra != null || o.tratado != null) { o.kgcb = v.kgcb ?? kgcbDe(lt); r.lotes[lt.k] = o; }
  }
  if (cfg && cfg.nome) r.tratador = cfg.nome;
  if ((f.obs || '').trim()) r.obs = f.obs.trim();
  return r;
}
const sbTemDados = r => r && Object.keys(r.lotes || {}).length > 0;
// dia salvo → formulário: no campo da sobra volta o peso da balança (com o balde), e a tara usada naquele dia
function paraForm(r) {
  const f = JSON.parse(JSON.stringify(r)); f.tara = 0;
  for (const v of Object.values(f.lotes || {})) if (v.bruto != null) { f.tara = v.tara || 0; v.sobra = v.bruto; delete v.bruto; delete v.tara; }
  return f;
}
const sbLimpoSem = r => { const { salvoEm, alteradoEm, alteracoes, ...x } = r; return x; };
function sbAnterior(dia) { const ks = Object.keys(sobras).filter(k => k !== dia).sort(), antes = ks.filter(k => k < dia); return antes.length ? sobras[antes[antes.length - 1]] : ks.length ? sobras[ks[0]] : null; }
function sbAbrir(dia) {
  sb.dia = dia; sb.conf = null;
  const r = sobras[dia], rs = sobRasc[dia];
  if (rs) { sb.form = JSON.parse(JSON.stringify(rs)); sb.modo = r ? 'editando' : 'novo'; }
  else if (r) { sb.form = paraForm(r); sb.modo = 'salvo'; }
  else {
    const a = sbAnterior(dia), lotes = {};
    if (a) for (const [k, v] of Object.entries(a.lotes || {})) lotes[k] = { consumo: v.consumo ?? '' };
    let doTrato = false;
    if (dia === hoje()) for (const lt of LOTES_SOB) { const v = vacasDoTrato(lt); if (v) { lotes[lt.k] = { ...(lotes[lt.k] || {}), consumo: v }; doTrato = true; } }
    sb.form = { lotes, obs: '', tara: taraAtual(), _herdado: !!a || doTrato }; sb.modo = 'novo';
  }
  sb.form._dia = dia;
}
let tSb = 0;
function sbRascunho() {
  if (sb.modo === 'salvo') return;
  clearTimeout(tSb);
  tSb = setTimeout(() => {
    const r = sbLimpo(sb.form), salvo = sobras[sb.dia];
    const soHerdado = !sbTemDados(r) && !r.obs;
    const igual = salvo ? JSON.stringify(sbLimpoSem(salvo)) === JSON.stringify(sbLimpoSem(r)) : !sbTemDados(r) || (sb.form._herdado && soHerdado);
    if (igual) delete sobRasc[sb.dia]; else sobRasc[sb.dia] = { ...sb.form, _em: new Date().toISOString() };
    gravar(K_SOBR, sobRasc);
    const e = $('#sb-estado'); if (e) e.outerHTML = sbEstado();
  }, 300);
}
// envio para o Ivonei: um dia está pendente se nunca foi enviado ou se foi alterado depois do envio
const mudouTrato = d => Object.values(tratosReg).some(t => t.dia === d && (!enviados[d] || (t.cancelado ? t.cancelado.em : t.em) > enviados[d]));
const pendentes = () => [...new Set([...Object.keys(sobras).filter(k => sbTemDados(sobras[k]) && (!enviados[k] || (sobras[k].alteradoEm || sobras[k].salvoEm || '') > enviados[k])), ...Object.values(tratosReg).map(t => t.dia).filter(mudouTrato)])].sort();
function sbEstado() {
  const r = sobras[sb.dia];
  if (sb.modo === 'salvo') {
    const env = enviados[sb.dia] && !pendentes().includes(sb.dia);
    return `<div class="aviso ok estado" id="sb-estado"><b>✓ Sobras do dia salvas</b>${r && r.salvoEm ? ` em ${quando(r.salvoEm)}` : ''}${r && r.alteradoEm ? `<br><small>Alterado em ${quando(r.alteradoEm)}</small>` : ''}<br><small>${env ? `Enviado ao Ivonei em ${quando(enviados[sb.dia])}` : '<b>Ainda não enviado ao Ivonei</b>'}</small><br><small>Para mudar, toque em <b>Alterar este dia</b> lá embaixo.</small></div>`;
  }
  if (sb.modo === 'editando') return `<div class="aviso estado alt" id="sb-estado"><b>Alterando um dia já salvo.</b><br><small>Só vale quando tocar em <b>Salvar alteração</b>.</small></div>`;
  if (sobRasc[sb.dia]) return `<div class="aviso estado alt" id="sb-estado"><b>Ainda NÃO salvo.</b><br><small>Confira e toque em <b>Salvar sobras do dia</b> lá embaixo.</small></div>`;
  return `<span id="sb-estado" hidden></span>`;
}
function sbCalcHtml(lt) {
  const v0 = sb.form.lotes[lt.k] || {}, tara = n(sb.form.tara) || 0, liq = liquida(v0, tara), v = { ...v0, sobra: liq }, kg = v.kgcb ?? kgcbDe(lt), c = sbContas(v, kg);
  return `<div class="sb-calc sb-simples" id="sb-calc-${lt.k}">
    <span><small>Trato do lote</small><b>${c.teo == null ? '—' : f0(c.teo) + ' kg'}</b></span>
    <span><small>Sobrou</small><b>${c.pct == null ? '—' : f1(c.pct) + '%'}</b></span>
    ${tara > 0 && liq != null ? `<em class="sb-liq${liq < 0 ? ' ruim' : ''}">${liq < 0 ? 'O peso está menor que o do balde. Confira.' : `Sobra: ${fk(n(v0.sobra))} − ${fk(tara)} do balde = <b>${fk(liq)} kg</b>`}</em>` : ''}</div>`;
}
function telaSobras() {
  if (!sb.form || sb.form._dia !== sb.dia) sbAbrir(sb.dia);
  const dt = deIso(sb.dia), eHoje = sb.dia === hoje(), f = sb.form, trava = sb.modo === 'salvo';
  const inp = (lt, c, lbl, un) => `<div class="f"><label for="sb-${lt.k}-${c}">${lbl}</label><div class="unid"><input class="num" id="sb-${lt.k}-${c}" data-sb="${lt.k}.${c}" inputmode="decimal" autocomplete="off" value="${esc(((f.lotes[lt.k] || {})[c]) ?? '')}"><span>${un}</span></div></div>`;
  return `
  ${cartaoEnvio()}
  <div class="dia-nav">
    <button class="ic-btn" data-act="sb-dia" data-d="-1" aria-label="Dia anterior">‹</button>
    <b><small>${SEMANA_L[dt.getDay()]}${eHoje ? ' · hoje' : ''}</small>${dt.getDate()} de ${MESES[dt.getMonth()]}</b>
    <button class="ic-btn" data-act="sb-dia" data-d="1" aria-label="Próximo dia" ${sb.dia >= hoje() ? 'disabled style="opacity:.35"' : ''}>›</button>
  </div>
  ${eHoje ? '' : `<p style="text-align:center;margin:-4px 0 10px"><button class="hoje-btn" data-act="sb-hoje">Voltar para hoje</button></p>`}
  ${sbEstado()}
  ${sb.modo === 'novo' && f._herdado ? `<div class="aviso">As vacas já vieram do Trato. Confira e pese o que sobrou nos lotes que você tratou: só esses lotes entram.</div>` : ''}
  <fieldset class="ff" ${trava ? 'disabled' : ''}>

  ${LOTES_SOB.map(lt => { const kg = ((f.lotes[lt.k] || {}).kgcb) ?? kgcbDe(lt); return `<section class="card sb-lote">
    ${tit('cocho', `${lt.nome} <small class="sb-kg">${kg ? fmtKg(kg) + ' kg/cab/dia' : 'sem dieta'}</small>`)}
    <div class="grid2">${inp(lt, 'consumo', 'Vacas do trato', 'vacas')}${inp(lt, 'sobra', (n(f.tara) || 0) > 0 ? 'Sobrou (com o balde)' : 'Sobrou', 'kg')}</div>
    ${sbCalcHtml(lt)}
  </section>`; }).join('')}
  <section class="card">${tit('ocorr', 'Observações')}
    <textarea class="txt" id="sb-obs" data-sb="obs" rows="3" maxlength="400" placeholder="Ex.: ajuste da balança, chuva forte, troca de silo">${esc(f.obs || '')}</textarea>
    <p class="dica">Tratador: <b>${esc(cfg.nome)}</b> (deste celular)</p>
  </section>
  </fieldset>
  ${sbAcoes(dt)}`;
}
function cartaoEnvio() {
  const p = pendentes();
  if (!p.length) {
    const ult = Object.values(enviados).sort().pop();
    return ult ? `<div class="envio ok-env">${ic('enviar')}<span><b>Tudo enviado ao Ivonei</b><small>Último envio em ${quando(ult)}</small></span></div>` : '';
  }
  return `<div class="envio">
    <span class="envio-t">${ic('enviar')}<span><b>${p.length === 1 ? '1 dia' : p.length + ' dias'} para enviar ao Ivonei</b><small>tratos confirmados e sobras</small><small>${p.map(dm).join(', ')}</small></span></span>
    <button class="btn amb full" data-act="sb-enviar">Enviar pelo WhatsApp</button></div>`;
}
function sbAcoes(dt) {
  const d = `${dt.getDate()}/${pad(dt.getMonth() + 1)}`;
  const linhas = r => `<ul class="conf-l">${LOTES_SOB.filter(lt => r.lotes[lt.k]).map(lt => { const v = r.lotes[lt.k], c = sbContas(v, v.kgcb); return `<li><span>${lt.nome}</span><b>${v.consumo ?? '—'} vacas · sobrou ${v.sobra != null ? fk(v.sobra) + ' kg' : '—'}${v.tara ? ` (pesou ${fk(v.bruto)} − balde ${fk(v.tara)})` : ''}${c.pct != null ? ` · ${f1(c.pct)}%` : ''}</b></li>`; }).join('')}</ul>`;
  if (sb.conf === 'salvar') return `<div class="card conf" id="conf"><p class="conf-t">Salvar as sobras do dia ${d}?</p>${linhas(sbLimpo(sb.form))}<div class="row"><button class="btn lin" data-act="sb-conf-nao">Voltar</button><button class="btn pri" data-act="sb-salvar-sim">Confirmar e salvar</button></div></div>`;
  if (sb.conf === 'alterar') return `<div class="card conf" id="conf"><p class="conf-t">As sobras do dia ${d} já estão salvas.<br>Tem certeza que quer alterar?</p><div class="row"><button class="btn lin" data-act="sb-conf-nao">Não</button><button class="btn amb" data-act="sb-alterar-sim">Sim, alterar</button></div></div>`;
  if (sb.conf === 'salvar-alt') return `<div class="card conf" id="conf"><p class="conf-t">Confirma a alteração do dia ${d}? Fica assim:</p>${linhas(sbLimpo(sb.form))}<div class="row"><button class="btn lin" data-act="sb-conf-nao">Voltar</button><button class="btn pri" data-act="sb-salvar-alt-sim">Confirmar alteração</button></div></div>`;
  if (sb.modo === 'salvo') return `<button class="btn lin full grande-b" data-act="sb-alterar">Alterar este dia</button>`;
  if (sb.modo === 'editando') return `<div class="row"><button class="btn lin" data-act="sb-cancelar-alt">Cancelar alteração</button><button class="btn pri" data-act="sb-salvar-alt">Salvar alteração</button></div>`;
  return `<button class="btn pri full grande-b" data-act="sb-salvar">Salvar sobras do dia</button>`;
}
const irConf = () => setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30);
async function enviar(botao) {
  const dias = pendentes();
  if (!dias.length) { toast('Não há dias para enviar.'); return; }
  const sel = Object.fromEntries(dias.filter(k => sobras[k]).map(k => [k, sobras[k]]));
  const trs = Object.fromEntries(Object.entries(tratosReg).filter(([, t]) => dias.includes(t.dia)));
  botao.disabled = true; const txt = botao.textContent; botao.textContent = 'Gerando a planilha…';
  try {
    const { gerarSobras } = await import('./sobras-xlsx.js');
    const blob = await gerarSobras(sel, LOTES_SOB.map(lt => ({ k: lt.k, nome: lt.nome, kgcb: kgcbDe(lt) })), { tratador: cfg.nome, tratos: trs });
    const nome = `Trato e sobras ${cfg.nome} ${dm(dias[0]).replace('/', '-')}${dias.length > 1 ? ' a ' + dm(dias[dias.length - 1]).replace('/', '-') : ''}.xlsx`;
    const arq = new File([blob], nome, { type: blob.type });
    let foi = false;
    if (navigator.canShare && navigator.canShare({ files: [arq] })) {
      try { await navigator.share({ files: [arq], title: `Sobras · ${cfg.nome}` }); foi = true; }
      catch (err) { if (!err || err.name !== 'AbortError') throw err; }
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      foi = true; toast('Planilha baixada: mande para o Ivonei pelo WhatsApp.');
    }
    if (foi) { const agora = new Date().toISOString(); dias.forEach(k => (enviados[k] = agora)); gravar(K_ENV, enviados); render(); if (navigator.canShare) toast('Enviado ✓'); return; }
  } catch (err) { console.error(err); toast('Não consegui gerar a planilha.'); }
  botao.disabled = false; botao.textContent = txt;
}

// ---------- configuração (primeira vez) e ajustes (com PIN) ----------
function campoNome() {
  const nomes = TRAT_PADRAO;
  return `<div class="chips">${nomes.map(t => `<button class="chip" data-cfnome="${esc(t)}" aria-pressed="${!cf.outro && cf.nome === t}">${esc(t)}</button>`).join('')}<button class="chip" data-act="cf-outro" aria-pressed="${cf.outro}">Outro</button></div>
    ${cf.outro ? `<div class="f" style="margin-top:10px"><label for="cf-outro">Outro: qual o nome?</label><input class="txt" id="cf-outro" maxlength="30" autocomplete="off" value="${esc(cf.outroTxt)}" placeholder="Nome do tratador"><small id="cf-outro-falta" style="color:var(--danger);font-weight:600;font-size:13px" ${cf.outroTxt.trim() ? 'hidden' : ''}>Escreva o nome.</small></div>` : ''}`;
}
const nomeEscolhido = () => (cf.outro ? cf.outroTxt.trim() : cf.nome);
const pinIn = (id, lbl) => `<div class="f"><label for="${id}">${lbl}</label><input class="num pin" id="${id}" type="password" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="••••"></div>`;
function telaConfig() {
  return `
  <div class="aviso ok"><b>Configurar este celular</b><br><small>Feito pelo Ivonei uma vez só. Depois o tratador abre o app direto, sem senha.</small></div>
  <section class="card">${tit('pessoa', 'Quem vai usar este celular?')}${campoNome()}</section>
  <section class="card">${tit('cadeado', 'PIN do Ivonei')}
    <p class="dica" style="margin:0 0 10px">4 números. Só serve para mudar o nome ou os ajustes deste celular. O tratador não precisa saber.</p>
    <div class="grid2">${pinIn('cf-pin1', 'PIN')}${pinIn('cf-pin2', 'Repita o PIN')}</div>
  </section>
  <button class="btn pri full grande-b" data-act="cf-salvar">Salvar e travar o celular</button>`;
}
function telaAjustes() {
  if (!liberado) return `
  <section class="card">${tit('cadeado', 'Ajustes do celular')}
    <p class="dica" style="margin:0 0 10px">Só o Ivonei. Digite o PIN.</p>
    ${pinIn('aj-pin', 'PIN')}
    <div class="row" style="margin-top:12px"><button class="btn lin" data-act="aj-voltar">Voltar</button><button class="btn pri" data-act="aj-entrar">Entrar</button></div>
  </section>`;
  const tab = tabelaTrato();
  return `
  <section class="card">${tit('pessoa', 'Tratador deste celular')}${campoNome()}
    <button class="btn pri full" style="margin-top:12px" data-act="aj-nome">Salvar o nome</button></section>
  <section class="card">${tit('cadeado', 'Trocar o PIN')}
    <div class="grid2">${pinIn('cf-pin1', 'PIN novo')}${pinIn('cf-pin2', 'Repita')}</div>
    <button class="btn lin full" style="margin-top:12px" data-act="aj-pin">Trocar o PIN</button></section>
  <section class="card">${tit('info', 'Sobre')}
    <p class="dica" style="margin:0">Dieta de <b>${tab.data ? tab.data.split('-').reverse().join('/') : '—'}</b> (${esc(tab.arquivo || '')}).<br>As sobras ficam guardadas neste celular e vão para o Ivonei pelo botão Enviar. Este app não tem nenhum dado de produção de leite.<br>Versão ${esc(document.querySelector('script[type=module]')?.src.split('v=')[1] || '')}</p></section>
  <button class="btn lin full grande-b" data-act="aj-sair">Travar e sair</button>`;
}

// ---------- desenho ----------
function render() {
  const nav = $('nav'); nav.hidden = view === 'config' || view === 'ajustes';
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === view ? 'page' : 'false'));
  $('#quem').textContent = cfg ? `Tratador: ${cfg.nome}` : 'GTF Milk';
  $('#aj').hidden = !cfg || view === 'ajustes';
  $('#main').innerHTML = view === 'config' ? telaConfig() : view === 'ajustes' ? telaAjustes() : view === 'sobras' ? telaSobras() : telaTrato();
}

// ---------- eventos ----------
document.addEventListener('input', e => {
  const t = e.target;
  if (t.classList.contains('pin')) { t.value = t.value.replace(/\D/g, '').slice(0, 4); return; }
  if (t.id === 'tr-vacas') { t.value = t.value.replace(/\D/g, '').slice(0, 3); trForm.v = t.value; return; }
  if (t.id === 'cf-outro') { cf.outroTxt = t.value; const f = $('#cf-outro-falta'); if (f) f.hidden = !!t.value.trim(); return; }
  if (t.id === 't-tratos-n') {
    const v = parseInt(t.value.replace(/\D/g, ''), 10), l = loteAtual();
    setTratos(l, { outro: true, n: v >= 1 && v <= 6 ? v : null });
    const f = $('#t-tratos-falta'); if (f) f.hidden = v >= 1 && v <= 6;
    return;
  }
  const k = t.dataset.sb; if (!k || !sb.form) return;
  if (k === 'obs') { sb.form.obs = t.value; sbRascunho(); return; }
  if (k === 'tara') {
    const v = n(sbNum(t.value)); sb.form.tara = v != null && v > 0 ? v : 0; gravar(K_TARA, sb.form.tara || '');
    LOTES_SOB.forEach(lt => { const c = $('#sb-calc-' + lt.k); if (c) c.outerHTML = sbCalcHtml(lt); });
    sbRascunho(); return;
  }
  const [lote, campo] = k.split('.'), lt = LOTES_SOB.find(x => x.k === lote);
  sb.form.lotes[lote] = sb.form.lotes[lote] || {}; sb.form.lotes[lote][campo] = sbNum(t.value);
  const c = $('#sb-calc-' + lote); if (c && lt) c.outerHTML = sbCalcHtml(lt);
  sbRascunho();
});
document.addEventListener('change', e => { if (e.target.id === 't-tratos-n' || e.target.id === 'sb-tara') render(); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.id === 'aj-pin') $('[data-act="aj-entrar"]')?.click();
  if (e.target.id === 'tr-vacas') { e.preventDefault(); e.target.blur(); $('[data-act="tr-salvar"]')?.click(); }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (b.closest('nav') && d.v) { view = d.v; gravar(K_VIEW, view); if (view === 'sobras') sb.form = null; render(); scrollTo(0, 0); return; }
  if (d.cfnome) { cf.nome = d.cfnome; cf.outro = false; render(); return; }
  if (d.lote != null && d.lote !== '') { gravar(K_TLOTE, +d.lote); trConf = null; trForm = { v: '', conf: false }; render(); scrollTo(0, 0); return; }
  if (d.tv) { setVacas(vacasDe(loteAtual()) + +d.tv); render(); return; }
  if (d.tvset) { setVacas(+d.tvset); render(); return; }
  if (d.ttr) {
    const l = loteAtual();
    if (d.ttr === 'outro') { const t = ler(K_TTRATOS, {})[l.aba]; setTratos(l, t && t.outro ? null : { outro: true, n: null }); render(); if (!(t && t.outro)) setTimeout(() => $('#t-tratos-n')?.focus(), 50); return; }
    setTratos(l, { n: +d.ttr, outro: false }); render(); return;
  }
  switch (d.act) {
    case 'cf-outro': cf.outro = !cf.outro; render(); if (cf.outro) setTimeout(() => $('#cf-outro')?.focus(), 50); return;
    case 'cf-salvar': {
      const nome = nomeEscolhido(), p1 = $('#cf-pin1').value, p2 = $('#cf-pin2').value;
      if (!nome) { toast(cf.outro ? 'Escreva o nome do tratador.' : 'Escolha quem vai usar este celular.'); return; }
      if (!/^\d{4}$/.test(p1)) { toast('O PIN precisa ter 4 números.'); $('#cf-pin1').focus(); return; }
      if (p1 !== p2) { toast('Os dois PINs não estão iguais.'); $('#cf-pin2').value = ''; $('#cf-pin2').focus(); return; }
      const sal = novoSal();
      cfg = { nome, sal, pin: await hashPin(p1, sal), em: new Date().toISOString() };
      if (!gravar(K_CFG, cfg)) { toast('Não consegui salvar: celular sem espaço.'); cfg = null; return; }
      view = 'trato'; render(); scrollTo(0, 0); toast(`Pronto: celular do ${nome}.`); return;
    }
    case 'aj': view = 'ajustes'; liberado = false; render(); setTimeout(() => $('#aj-pin')?.focus(), 60); return;
    case 'aj-voltar': case 'aj-sair': liberado = false; view = ler(K_VIEW, 'trato') === 'sobras' ? 'sobras' : 'trato'; render(); scrollTo(0, 0); return;
    case 'aj-entrar': {
      if (Date.now() < travadoAte) { toast(`Espere ${Math.ceil((travadoAte - Date.now()) / 1000)} segundos.`); return; }
      const p = $('#aj-pin').value;
      if ((await hashPin(p, cfg.sal)) === cfg.pin) { liberado = true; erros = 0; cf = { nome: TRAT_PADRAO.includes(cfg.nome) ? cfg.nome : '', outro: !TRAT_PADRAO.includes(cfg.nome), outroTxt: TRAT_PADRAO.includes(cfg.nome) ? '' : cfg.nome, pin1: '', pin2: '' }; render(); return; }
      erros++; $('#aj-pin').value = '';
      if (erros >= 5) { travadoAte = Date.now() + 60000; erros = 0; toast('PIN errado 5 vezes. Espere 1 minuto.'); } else toast('PIN errado.');
      return;
    }
    case 'aj-nome': {
      const nome = nomeEscolhido();
      if (!nome) { toast(cf.outro ? 'Escreva o nome do tratador.' : 'Escolha o nome.'); return; }
      cfg = { ...cfg, nome }; gravar(K_CFG, cfg); render(); toast(`Nome salvo: ${nome}.`); return;
    }
    case 'aj-pin': {
      const p1 = $('#cf-pin1').value, p2 = $('#cf-pin2').value;
      if (!/^\d{4}$/.test(p1)) { toast('O PIN precisa ter 4 números.'); return; }
      if (p1 !== p2) { toast('Os dois PINs não estão iguais.'); return; }
      const sal = novoSal(); cfg = { ...cfg, sal, pin: await hashPin(p1, sal) }; gravar(K_CFG, cfg); render(); toast('PIN trocado.'); return;
    }
    case 'sb-dia': { if (sobRasc[sb.dia]) toast('Esse dia ficou SEM SALVAR.'); const nd = maisDias(sb.dia, +d.d); if (nd <= hoje()) { sb.dia = nd; sb.form = null; render(); } return; }
    case 'sb-hoje': sb.dia = hoje(); sb.form = null; render(); return;
    case 'sb-salvar': clearTimeout(tSb); if (!sbTemDados(sbLimpo(sb.form))) { toast('Anote o peso da sobra de pelo menos um lote.'); return; } sb.conf = 'salvar'; render(); irConf(); return;
    case 'sb-salvar-sim': {
      const r = sbLimpo(sb.form); r.salvoEm = new Date().toISOString(); sobras[sb.dia] = r; delete sobRasc[sb.dia];
      if (!gravar(K_SOB, sobras)) { toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      gravar(K_SOBR, sobRasc); sb.form = null; render(); scrollTo(0, 0); toast('Sobras do dia salvas ✓'); return;
    }
    case 'sb-alterar': sb.conf = 'alterar'; render(); irConf(); return;
    case 'sb-alterar-sim': sb.modo = 'editando'; sb.conf = null; render(); scrollTo(0, 0); toast('Pode alterar. No fim, toque em Salvar alteração.'); return;
    case 'sb-salvar-alt': clearTimeout(tSb);
      if (JSON.stringify(sbLimpoSem(sobras[sb.dia] || {})) === JSON.stringify(sbLimpoSem(sbLimpo(sb.form)))) { delete sobRasc[sb.dia]; gravar(K_SOBR, sobRasc); sb.form = null; render(); toast('Nada foi mudado.'); return; }
      sb.conf = 'salvar-alt'; render(); irConf(); return;
    case 'sb-salvar-alt-sim': {
      const velho = sobras[sb.dia] || {}, r = sbLimpo(sb.form), agora = new Date().toISOString();
      r.salvoEm = velho.salvoEm || agora; r.alteradoEm = agora; r.alteracoes = [...(velho.alteracoes || []), { em: agora, antes: sbLimpoSem(velho) }].slice(-10);
      sobras[sb.dia] = r; delete sobRasc[sb.dia]; if (!gravar(K_SOB, sobras)) { toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      gravar(K_SOBR, sobRasc); sb.form = null; render(); scrollTo(0, 0); toast('Alteração salva ✓ Lembre de enviar de novo.'); return;
    }
    case 'sb-cancelar-alt': delete sobRasc[sb.dia]; gravar(K_SOBR, sobRasc); sb.form = null; render(); scrollTo(0, 0); toast('Alteração cancelada.'); return;
    case 'sb-conf-nao': sb.conf = null; render(); return;
    case 'sb-enviar': enviar(b); return;
    case 'tr-salvar': { if (!vacasDig()) { toast('Digite o número de vacas do lote.'); $('#tr-vacas')?.focus(); return; } trForm.conf = true; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); return; }
    case 'tr-cancelar': trConf = { tipo: 'cancelar', id: d.id }; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); return;
    case 'tr-nao': { const volta = trForm.conf; trConf = null; trForm.conf = false; render(); if (volta) setTimeout(() => { const i = $('#tr-vacas'); if (i) { i.focus(); i.select(); } }, 40); return; }
    case 'tr-sim': {
      const l = loteAtual(), vacas = vacasDig(), nT = 1, feitos = tratosDoDia(hoje(), l.aba);
      if (!vacas || feitos.length) { trForm = { v: '', conf: false }; render(); return; }
      const itens = trItens(l, vacas, nT);
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), em = new Date().toISOString();
      tratosReg[id] = { id, dia: hoje(), em, aba: l.aba, lote: nomeLote(l), vacas, n: nT, ordem: feitos.length + 1, itens, total: Math.round(itens.reduce((t, i) => t + i.kg, 0) * 100) / 100, tratador: cfg.nome, dieta: tabelaTrato().data };
      if (!gravar(K_TRREG, tratosReg)) { delete tratosReg[id]; toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      setVacas(vacas); trConf = null; trForm = { v: '', conf: false }; render(); scrollTo(0, 0); toast('Trato salvo ✓'); return;
    }
    case 'tr-cancelar-sim': { const t = tratosReg[trConf.id]; t.cancelado = { em: new Date().toISOString() }; gravar(K_TRREG, tratosReg); trConf = null; trForm = { v: '', conf: false }; render(); scrollTo(0, 0); setTimeout(() => $('#tr-vacas')?.focus(), 60); toast('Digite o número certo de vacas.'); return; }
  }
});

// ---------- início ----------
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
document.addEventListener('visibilitychange', () => { // virou o dia com o app aberto
  if (document.visibilityState === 'visible' && view === 'sobras' && sb.dia !== hoje() && sb.form && sb.form._herdado && !sobRasc[sb.dia] && !sobras[sb.dia]) { sb.dia = hoje(); sb.form = null; render(); }
});
