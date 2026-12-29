// Dois apps do mesmo código (modo.js): Produção diária (só leite) e Trato e Estoque (dieta, sobras, relatório e estoque).
// Os dois usam o mesmo banco e as mesmas chaves, para depois cruzar a produção com as sobras do trato.
// GTF Milk. Sem login, os dados ficam só neste celular (localStorage).
// Com o login do GTF Milk, produção, sobras e estoque vão para o banco da fazenda (nuvem.js) e ficam iguais para os líderes com acesso.
// A planilha do Excel (aba Planilha) tem as mesmas colunas da planilha do Paulo e serve de cópia de segurança.
import { SEMENTE } from './semente.js';
import { APP } from './modo.js';
import { TRATO_PADRAO } from './trato-padrao.js';
import { PB, fechaPB, juntaPB, juntaTudo, abreTudo } from './pos-baixa.js';
import { calcRel, dm as dmR } from './relatorio-sobras.js';
import { produtosDaDieta, motor, saldo, previsao, normNome } from './estoque.js';
import { calcCustos, rs as R$, rs0 as R$0 } from './custos.js';
import { PRECOS_PADRAO } from './precos-padrao.js';
import { vacasPorDia, tabelaVacasHtml, HV_CSS } from './historico-tratos.js';
document.head.insertAdjacentHTML('beforeend', `<style>${HV_CSS}</style>`);
import { gastoDia, gastoCard, GD_CSS } from './gasto-dia.js';
document.head.insertAdjacentHTML('beforeend', `<style>${GD_CSS}</style>`);
let gdDia = null; // dia aberto no "Gasto do dia por item" (null = hoje)
import { nuvem, nuvemIniciar, nuvemCampo, campoGravar, campoZerar, campoApagarDocs, nuvemEnviar, nuvemTentarDeNovo, entrar, sair, esqueci, REGRA, ADMIN, CHAVES, nuvemIds, nuvemFaltam } from './nuvem.js';

const K_TRATO = 'prod.trato.v1', K_TVACAS = 'prod.trato.vacas', K_TLOTE = 'prod.trato.lote', K_TTRATOS = 'prod.trato.tratos';
const K_DIAS = 'prod.dias.v1', K_EXP = 'prod.ultimaPlanilha', K_SEM = 'prod.semente.v1', K_TRAT = 'prod.tratadores';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const SEMANA_L = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const TRAT_PADRAO = ['Lucas', 'Luan', 'Matheus', 'Otávio'];
const OCORR_PADRAO = ['Manejo reprodutivo', 'Coleta CCS', 'Atraso na ordenha', 'Falta de energia', 'Dia chuvoso', 'Troca de silo'];
const NUMS = ['vacas', 'descarte', 'paridas', 'secadas', 'ord1', 'ord2', 'ord3', 'vendida', 'leiteBezerras', 'leiteDescarte'];

// ---------- armazenamento ----------
const ler = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { return false; } if (CHAVES.includes(k)) nuvemEnviar(k, v); return true; };
let dias = ler(K_DIAS, {});
const salvarTudo = () => gravar(K_DIAS, dias);
// rascunho: o que foi digitado e ainda NÃO foi salvo (fica no celular para não perder, mas não conta em nada)
const K_RASC = 'prod.rascunhos.v1';
let rasc = ler(K_RASC, {});
const gravarRasc = () => gravar(K_RASC, rasc);
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// ---------- datas ----------
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hoje = () => iso(new Date());
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const maisDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
const mesDe = s => s.slice(0, 7);
const mesMais = (m, n) => { const [a, mm] = m.split('-').map(Number); const d = new Date(a, mm - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const nomeMes = m => { const [a, mm] = m.split('-').map(Number); return `${MESES[mm - 1]} de ${a}`; };
const diasDoMes = m => { const [a, mm] = m.split('-').map(Number); return new Date(a, mm, 0).getDate(); };

// ---------- contas (iguais às da planilha) ----------
const n = v => (v === '' || v == null || Number.isNaN(+v) ? null : +v);
function contas(r) {
  const B = n(r.vacas), C = n(r.descarte), J = n(r.vendida), Kb = n(r.leiteBezerras), K = n(r.leiteDescarte);
  const D = B == null ? null : B - (C || 0);                 // D = B - C
  const L = J == null && K == null && Kb == null ? null : (J || 0) + (Kb || 0) + (K || 0); // total = vendida + bezerras + descarte
  const M = L != null && B ? L / B : null;                    // M = L / B
  const N = J != null && D ? J / D : null;                    // N = J / D
  return { D, L, M, N };
}
const fmt = (v, dec = 0) => (v == null ? '–' : v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }));
const temDados = r => r && (NUMS.some(k => n(r[k]) != null) || (r.tratador || '').trim() || (r.ocorrencias || '').trim());

// ---------- estado da tela ----------
const TRATO = APP.id === 'trato';
const NAV = TRATO ? [['estoque', 'Estoque', 'estoque'], ['trato', 'Dieta', 'trato'], ['sobras', 'Sobras', 'cocho'], ['relatorio', 'Relatório', 'grafico']] : [['lancar', 'Lançar', 'lancar'], ['mes', 'Mês', 'mes'], ['planilha', 'Planilha', 'planilha']];
const K_VIEW = 'prod.view.' + APP.id;
let view = TRATO ? (NAV.some(x => x[0] === ler(K_VIEW, '')) ? ler(K_VIEW, '') : 'estoque') : 'lancar', diaSel = hoje(), mesSel = mesDe(hoje()), form = null, outroTrat = false, modo = 'novo', conf = null;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(t) {
  document.querySelectorAll('.toast').forEach(e => e.remove());
  const e = document.createElement('div'); e.className = 'toast'; e.textContent = t; document.body.appendChild(e);
  setTimeout(() => e.remove(), 2600);
}

function anterior(dia) { // último dia antes de "dia" que tem número de vacas
  const ks = Object.keys(dias).filter(k => k < dia && n(dias[k].vacas) != null).sort();
  return ks.length ? dias[ks[ks.length - 1]] : null;
}
// Tratador do dia: vem sozinho do app do trato (quem os tratadores marcaram lá), enquanto o dia não está salvo e você não mexeu
const K_EQTR = 'prod.equipeTrato.v1';
function puxarTratadores() {
  if (!form || modo === 'salvo' || form._tratMexido) return false;
  if ((form.tratador || '').trim() && !form._tratAuto) return false;
  const l = (ler(K_EQTR, {}) || {})[diaSel]; if (!l || !l.length) return false;
  const nv = nomesUnicos(l).join('/'); if (nv === form.tratador) return false;
  form.tratador = nv; form._tratAuto = true; return true;
}
function abrirDia(dia) {
  if (form && diaSel !== dia && rasc[diaSel]) { const d0 = deIso(diaSel); toast(`O dia ${d0.getDate()}/${pad(d0.getMonth() + 1)} ficou SEM SALVAR.`); }
  diaSel = dia; conf = null; outroTrat = false;
  const r = dias[dia], rs = rasc[dia];
  if (rs) { form = { ...rs }; modo = r ? 'editando' : 'novo'; }
  else if (r) { form = { ...r }; modo = 'salvo'; }
  else {
    const a = anterior(dia) || {};
    form = { vacas: a.vacas ?? '', descarte: a.descarte ?? '', _herdado: true }; modo = 'novo';
  }
  lerOcorr(form.ocorrencias);
  puxarTratadores();
}
function tratadores() {
  const usados = new Set(TRAT_PADRAO.concat(ler(K_TRAT, [])));
  Object.values(dias).forEach(r => String(r.tratador || '').split('/').map(s => s.trim()).filter(Boolean).forEach(t => usados.add(t)));
  return [...usados];
}
// ocorrências: opções para tocar + "Outros" (abre campo para escrever o que ocorreu)
const OCORRENCIAS = ['Manejo reprodutivo', 'Coleta CCS', 'Atraso na ordenha', 'Atraso no trato', 'Falta de energia', 'Dia chuvoso', 'Troca de silo', 'Reorganização dos lotes', 'Desmame de bezerras'];
const semAcento = t => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
let oc = { sel: [], outros: false, texto: '' };
function lerOcorr(txt) { // texto salvo -> opções marcadas + o que sobra vai para "Outros"
  const sel = [], resto = [];
  String(txt || '').split('/').map(x => x.trim()).filter(Boolean).forEach(x => {
    const o = OCORRENCIAS.find(op => semAcento(op) === semAcento(x));
    o ? !sel.includes(o) && sel.push(o) : resto.push(x);
  });
  oc = { sel, outros: resto.length > 0, texto: resto.join(' / ') };
}
function comporOcorr() {
  const partes = OCORRENCIAS.filter(o => oc.sel.includes(o));
  if (oc.outros && oc.texto.trim()) partes.push(oc.texto.trim());
  form.ocorrencias = partes.join(' / ');
}

// ---------- salvar: só quando a pessoa confirma ----------
const CAMPOS = [['vendida', 'Produção vendida', 'L'], ['leiteBezerras', 'Leite p/ bezerras', 'L'], ['leiteDescarte', 'Leite descarte', 'L'], ['ord1', '1ª ordenha', 'L'], ['ord2', '2ª ordenha', 'L'], ['ord3', '3ª ordenha', 'L'],
  ['vacas', 'Vacas na ordenha', ''], ['descarte', 'Vacas em descarte', ''], ['paridas', 'Vacas paridas', ''], ['secadas', 'Vacas secadas', ''], ['tratador', 'Tratador', ''], ['ocorrencias', 'Ocorrências', '']];
function limpo(f) { // só o que conta: números e textos preenchidos
  const r = {};
  NUMS.forEach(k => { const v = n(f[k]); if (v != null) r[k] = v; });
  if ((f.tratador || '').trim()) r.tratador = f.tratador.trim();
  if ((f.ocorrencias || '').trim()) r.ocorrencias = f.ocorrencias.trim();
  return r;
}
const valorTxt = (k, v, un) => v == null || v === '' ? '—' : typeof v === 'number' ? fmt(v, v % 1 ? 1 : 0) + (un ? ' ' + un : '') : esc(v);
function mudancas(antes, depois) {
  return CAMPOS.filter(([k]) => (antes[k] ?? null) !== (depois[k] ?? null)).map(([k, t, un]) => ({ k, t, de: valorTxt(k, antes[k], un), para: valorTxt(k, depois[k], un) }));
}
const quando = t => { if (!t) return ''; const d = new Date(t); return `${d.toLocaleDateString('pt-BR')} às ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
let tRasc = 0;
function guardarRascunho() { // guarda o que foi digitado como rascunho (não é o dia salvo)
  if (modo === 'salvo') return;
  clearTimeout(tRasc);
  tRasc = setTimeout(() => {
    const r = limpo(form), salvo = dias[diaSel];
    const igual = salvo ? mudancas(salvo, r).length === 0 : !temDados(r) || (Object.keys(r).every(k => ['vacas', 'descarte'].includes(k)) && form._herdado);
    if (igual) delete rasc[diaSel]; else rasc[diaSel] = { ...form, _em: new Date().toISOString() };
    gravarRasc(); marcarEstado();
  }, 300);
}
function marcarEstado() {
  const e = $('#salvo'); if (!e) return;
  e.textContent = view !== 'lancar' ? '' : rasc[diaSel] ? 'Não salvo' : dias[diaSel] ? 'Salvo ✓' : '';
  e.classList.toggle('pend', !!rasc[diaSel] && view === 'lancar');
  const st = $('#estado'); if (st) st.outerHTML = estadoHtml();
}
function estadoHtml() {
  const r = dias[diaSel];
  const falta = nuvemFaltam(K_DIAS), noBanco = falta && !falta.includes(diaSel);
  if (modo === 'salvo') return `<div class="aviso ok estado" id="estado"><b>✓ Dia salvo</b>${r && (r.salvoEm || r.atualizado) ? ` em ${quando(r.salvoEm || r.atualizado)}` : ''}${TRATO ? '' : falta === null ? '' : noBanco ? ' · <b>no banco ✓</b>' : '<br><small><b>Ainda só no celular:</b> vai para o banco assim que tiver internet.</small>'}${r && r.alteradoEm ? `<br><small>Alterado em ${quando(r.alteradoEm)}</small>` : ''}<div style="margin-top:10px"><button class="btn lin" data-act="alterar" style="padding:9px 14px;font-size:15px">Alterar este dia</button></div></div>`;
  if (modo === 'editando') return `<div class="aviso estado alt" id="estado"><b>Alterando um dia já salvo.</b><br><small>A mudança só vale quando você tocar em <b>Salvar alteração</b>.</small></div>`;
  if (rasc[diaSel]) return `<div class="aviso estado alt" id="estado"><b>Ainda NÃO salvo.</b><br><small>Confira os números e toque em <b>Salvar o dia</b> lá embaixo.</small></div>`;
  return `<span id="estado" hidden></span>`;
}

// ---------- ícones (linha, 24px) ----------
const ICO = {
  dinheiro: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  leite: '<path d="M9 3h6"/><path d="M10 3v2.5L7.5 8.5V19a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2V8.5L14 5.5V3"/><path d="M7.5 12.5h9"/>',
  rebanho: '<path d="M7 7c0-1.7 2.2-3 5-3s5 1.3 5 3c0 2.5-.6 4.8-1.6 6.6H8.6C7.6 11.8 7 9.5 7 7Z"/><rect x="7.4" y="13.4" width="9.2" height="6.8" rx="3.3"/><path d="M7.1 7.6C5.6 7 4 7.3 2.8 8.5c1.2 1.1 2.8 1.4 4.6 1"/><path d="M16.9 7.6c1.5-.6 3.1-.3 4.3.9-1.2 1.1-2.8 1.4-4.6 1"/><path d="M10.3 16.8h.01M13.7 16.8h.01M10.2 9.3h.01M13.8 9.3h.01" stroke-width="2.6"/>',
  tratador: '<path d="M2.5 15.2c3.6 1.6 15.4 1.6 19 0"/><path d="M6.5 15.2v-4.4C6.5 8.2 9 6 12 6s5.5 2.2 5.5 4.8v4.4"/><path d="M6.6 12.4h10.8"/>',
  ocorr: '<path d="M5 21V4"/><path d="M5 4h11l-2.2 4L16 12H5"/>',
  grafico: '<path d="M3 3v18h18"/><path d="m6.5 15 4-5 3.5 3 6-7"/>',
  planilha: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  importar: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
  trato: '<path d="M12 22V7"/><path d="M12 7c-2.2 0-3.5-1.6-3.5-4 2.2 0 3.5 1.6 3.5 4Zm0 0c2.2 0 3.5-1.6 3.5-4-2.2 0-3.5 1.6-3.5 4Z"/><path d="M12 12c-2.4 0-4-1.5-4.3-3.8 2.4 0 4 1.5 4.3 3.8Zm0 0c2.4 0 4-1.5 4.3-3.8-2.4 0-4 1.5-4.3 3.8Z"/><path d="M12 17c-2.4 0-4-1.5-4.3-3.8 2.4 0 4 1.5 4.3 3.8Zm0 0c2.4 0 4-1.5 4.3-3.8-2.4 0-4 1.5-4.3 3.8Z"/>',
  cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  nuvem: '<path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4 4 0 0 1 .5 7.97V18Z"/>',
  lancar: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M8.5 10h7M8.5 14h7M8.5 18h4"/>',
  mes: '<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6" rx="1"/><rect x="12" y="8" width="3" height="10" rx="1"/><rect x="17" y="5" width="3" height="13" rx="1"/>',
  cocho: '<path d="M2.5 9h19l-2 9.5a1.5 1.5 0 0 1-1.5 1.2H6a1.5 1.5 0 0 1-1.5-1.2Z"/><path d="M5 9c.8-2.6 3.6-4.5 7-4.5s6.2 1.9 7 4.5"/>',
  estoque: '<path d="M3 21V9.5L12 4l9 5.5V21"/><path d="M7 21v-8h10v8"/><path d="M7 17h10"/>',
};
const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const tit = (k, t) => `<h2><span class="ico">${ic(k)}</span><span>${t}</span></h2>`;

// ---------- telas ----------
function avisoTrest() {
  return ''; // aviso tirado (o Ivonei pediu): a Produção diária fica só para o leite
  if (TRATO || ler('prod.aviso.trest', false)) return '';
  return `<div class="aviso aviso-trest"><img src="../estoque/icons/icon-192.png" alt=""><span><b>Dieta, sobras e estoque mudaram de app</b><br><small>Agora ficam no app <b>Trato e Estoque</b>. Este fica só para o leite.</small><br><a class="btn amb" style="margin-top:8px;padding:8px 12px;font-size:14px" href="../estoque/">Abrir o Trato e Estoque</a> <button class="hoje-btn" data-act="trest-ok">Entendi</button></span></div>`;
}
// aviso no topo: dia salvo que ainda não chegou no banco
function avisoBanco() {
  if (TRATO) return ''; const f = nuvemFaltam(K_DIAS); if (!f || !f.length) return '';
  return `<div class="aviso alt" id="aviso-banco"><b>${f.length === 1 ? '1 dia salvo ainda não chegou' : f.length + ' dias salvos ainda não chegaram'} no banco.</b><br><small>Eles estão guardados neste celular e vão sozinhos quando tiver internet. Não saia da conta nem apague o app até sumir este aviso.</small></div>`;
}
function telaLancar() {
  const r = form, c = contas(r), a = anterior(diaSel), ex = !!dias[diaSel];
  const dt = deIso(diaSel), eHoje = diaSel === hoje();
  const trats = tratadores(), sel = String(r.tratador || '').split('/').map(s => s.trim()).filter(Boolean);
  const extras = sel.filter(t => !trats.includes(t));
  const somaOrd = ['ord1', 'ord2', 'ord3'].reduce((t, k) => t + (n(r[k]) || 0), 0);
  const numIn = (k, lbl, un, cls = '', dica = '') => `<div class="f"><label for="f-${k}">${lbl}</label><div class="unid"><input class="num ${cls}" id="f-${k}" data-k="${k}" inputmode="decimal" enterkeyhint="next" autocomplete="off" value="${esc(r[k] ?? '')}"><span>${un}</span></div>${dica ? `<small class="mut" style="font-size:12px">${esc(dica)}</small>` : ''}</div>`;
  const stepIn = (k, lbl) => `<div class="f"><label for="f-${k}">${lbl}</label><div class="step"><button data-step="${k}" data-d="-1" aria-label="Menos">−</button><input id="f-${k}" data-k="${k}" inputmode="numeric" value="${esc(r[k] ?? '')}" placeholder="0"><button data-step="${k}" data-d="1" aria-label="Mais">+</button></div></div>`;
  return `
  <div class="dia-nav">
    <button class="ic-btn" data-act="dia" data-d="-1" aria-label="Dia anterior">‹</button>
    <b><small>${SEMANA_L[dt.getDay()]}${eHoje ? ' · hoje' : ''}</small>${dt.getDate()} de ${MESES[dt.getMonth()]}${dt.getFullYear() !== new Date().getFullYear() ? ' de ' + dt.getFullYear() : ''}</b>
    <button class="ic-btn" data-act="dia" data-d="1" aria-label="Próximo dia" ${diaSel >= hoje() ? 'disabled style="opacity:.35"' : ''}>›</button>
  </div>
  ${eHoje ? '' : `<p style="text-align:center;margin:-4px 0 12px"><button class="hoje-btn" data-act="hoje">Voltar para hoje</button></p>`}
  ${estadoHtml()}
  ${modo === 'novo' && r._herdado && a ? `<div class="aviso">Vacas em ordenha e em descarte vieram do último dia lançado. Confira e preencha o resto.</div>` : ''}
  <div class="res">
    <div><small>Produção total do dia</small><b>${fmt(c.L)}</b> <i>L</i></div>
    <div><small>Média produzida</small><b>${fmt(c.M, 2)}</b> <i>L/vaca</i></div>
    <div><small>Média comerc.</small><b>${fmt(c.N, 2)}</b> <i>L/vaca</i></div>
  </div>
  <fieldset class="ff" ${modo === 'salvo' ? 'disabled' : ''}>
  <section class="card">${tit('leite', 'Leite')}
    ${numIn('vendida', 'Produção vendida', 'L', 'grande', a && a.vendida ? 'Último dia: ' + fmt(a.vendida) + ' L' : '')}
    <div class="grid2" style="margin-top:12px">${numIn('leiteBezerras', 'Leite p/ bezerras', 'L', '', a && a.leiteBezerras != null ? 'Último dia: ' + fmt(a.leiteBezerras) + ' L' : '')}${numIn('leiteDescarte', 'Leite descarte', 'L', '', a && a.leiteDescarte != null ? 'Último dia: ' + fmt(a.leiteDescarte) + ' L' : '')}</div>
    <p class="dica" style="margin:14px 0 8px"><b>Ordenhas</b> <i>(opcional)</i></p>
    <div class="grid3">${numIn('ord1', '1ª ordenha', 'L')}${numIn('ord2', '2ª ordenha', 'L')}${numIn('ord3', '3ª ordenha', 'L')}</div>
    ${somaOrd ? `<div class="calc"><span>Soma das ordenhas</span><b>${fmt(somaOrd)} L</b></div>` : ''}
  </section>
  <section class="card">${tit('rebanho', 'Rebanho')}
    <div class="grid2">${numIn('vacas', 'Vacas na ordenha', 'vacas')}${numIn('descarte', 'Vacas em descarte', 'vacas')}</div>
    <div class="calc"><span>Vacas aproveitando leite</span><b>${fmt(c.D)}</b></div>
    <div class="grid2" style="margin-top:12px">${stepIn('paridas', 'Vacas paridas')}${stepIn('secadas', 'Vacas secadas')}</div>
  </section>
  <section class="card">${tit('tratador', 'Tratador')}
    <div class="chips">${trats.concat(extras).map(t => `<button class="chip" data-trat="${esc(t)}" aria-pressed="${sel.includes(t)}">${esc(t)}</button>`).join('')}<button class="chip" data-act="outro-trat" aria-pressed="${outroTrat}">Outro</button></div>
    ${TRATO ? '' : dicaTrato(r)}
    ${outroTrat ? `<div class="f" style="margin-top:10px"><label for="f-trat-outro">Outro: quem foi?</label><div class="row"><input class="txt" id="f-trat-outro" placeholder="Nome" style="flex:1"><button class="btn pri" data-act="add-trat" style="flex:0 0 auto">Pôr</button></div></div>` : ''}
  </section>
  <section class="card">${tit('ocorr', 'Ocorrências')}
    <div class="chips">${OCORRENCIAS.map(o => `<button class="chip" data-oc="${esc(o)}" aria-pressed="${oc.sel.includes(o)}">${esc(o)}</button>`).join('')}<button class="chip" data-act="oc-outros" aria-pressed="${oc.outros}">Outros</button></div>
    ${oc.outros ? `<div class="f" style="margin-top:12px"><label for="f-oc-outros">Outros: o que ocorreu?</label><textarea id="f-oc-outros" rows="2" placeholder="Escreva o que aconteceu">${esc(oc.texto)}</textarea><small id="oc-falta" class="mut" style="color:var(--danger);font-weight:600" ${oc.texto.trim() ? 'hidden' : ''}>Escreva o que ocorreu para ficar registrado.</small></div>` : ''}
  </section>
  </fieldset>
  ${acoesHtml(dt)}`;
}

function acoesHtml(dt) {
  const dm = `${dt.getDate()}/${pad(dt.getMonth() + 1)}`;
  const lista = ms => `<ul class="conf-l">${ms.map(m => `<li><span>${m.t}</span><b>${m.de === '—' ? '' : `<s>${m.de}</s> → `}${m.para}</b></li>`).join('')}</ul>`;
  if (conf === 'salvar') {
    const ms = mudancas({}, limpo(form));
    return `<div class="card conf" id="conf"><p class="conf-t">Salvar o dia ${dm} com estes números?</p>${lista(ms)}<div class="row"><button class="btn lin" data-act="conf-nao">Voltar</button><button class="btn pri" data-act="salvar-sim">Confirmar e salvar</button></div></div>`;
  }
  if (conf === 'alterar') return `<div class="card conf" id="conf"><p class="conf-t">O dia ${dm} já está salvo.<br>Tem certeza que quer alterar?</p><div class="row"><button class="btn lin" data-act="conf-nao">Não</button><button class="btn amb" data-act="alterar-sim">Sim, alterar</button></div></div>`;
  if (conf === 'salvar-alt') {
    const ms = mudancas(dias[diaSel] || {}, limpo(form));
    return `<div class="card conf" id="conf"><p class="conf-t">Confirma a alteração do dia ${dm}?</p>${lista(ms)}<div class="row"><button class="btn lin" data-act="conf-nao">Voltar</button><button class="btn pri" data-act="salvar-alt-sim">Confirmar alteração</button></div></div>`;
  }
  if (conf === 'apagar') return `<div class="card conf" id="conf"><p class="conf-t">Apagar tudo do dia ${dm}?<br><small>Não tem como desfazer.</small></p><div class="row"><button class="btn lin" data-act="conf-nao">Não</button><button class="btn perigo" data-act="apagar-sim">Apagar</button></div></div>`;
  if (modo === 'salvo') return `<button class="btn lin full grande-b" data-act="alterar">Alterar este dia</button>`;
  if (modo === 'editando') return `<div class="row"><button class="btn lin" data-act="cancelar-alt">Cancelar alteração</button><button class="btn pri" data-act="salvar-alt">Salvar alteração</button></div>
    <p style="text-align:center;margin-top:14px"><button class="btn perigo" data-act="apagar">Apagar este dia</button></p>`;
  return `<button class="btn pri full grande-b" data-act="salvar">Salvar o dia</button>
  <p class="dica" style="text-align:center">Enquanto não salvar, o que você digitou fica guardado como rascunho e não entra no mês nem na planilha.</p>`;
}

function resumoMes(m) {
  const ks = Object.keys(dias).filter(k => mesDe(k) === m && temDados(dias[k])).sort();
  const rs = ks.map(k => ({ k, r: dias[k], c: contas(dias[k]) }));
  const soma = f => rs.reduce((t, x) => t + (f(x) || 0), 0);
  const media = f => { const v = rs.map(f).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  return {
    rs, n: rs.length,
    vendida: soma(x => n(x.r.vendida)), descarte: soma(x => n(x.r.leiteDescarte)), bezerras: soma(x => n(x.r.leiteBezerras)), total: soma(x => x.c.L),
    mediaVend: media(x => n(x.r.vendida)), M: media(x => x.c.M), N: media(x => x.c.N), vacas: media(x => n(x.r.vacas)),
    paridas: soma(x => n(x.r.paridas)), secadas: soma(x => n(x.r.secadas)),
  };
}
// dias fora do comum no leite vendido: compara cada dia com a semana anterior e com os dias em volta;
// se ficou mais de 5% longe dos dois (para o mesmo lado), marca em vermelho.
const LIM_FORA = 0.05;
const mediana = a => { const x = [...a].sort((p, q) => p - q), m = x.length >> 1; return x.length % 2 ? x[m] : (x[m - 1] + x[m]) / 2; };
function foraDoComum() {
  const ks = Object.keys(dias).filter(k => n(dias[k].vendida) != null).sort(), vs = ks.map(k => n(dias[k].vendida)), out = {};
  ks.forEach((k, i) => {
    let ant = vs.slice(Math.max(0, i - 7), i);
    if (ant.length < 4) ant = vs.slice(i + 1, i + 8);
    const viz = vs.slice(Math.max(0, i - 3), i).concat(vs.slice(i + 1, i + 4));
    if (ant.length < 3 || viz.length < 3) return;
    const b1 = mediana(ant), b2 = mediana(viz), d1 = (vs[i] - b1) / b1, d2 = (vs[i] - b2) / b2;
    if (Math.abs(d1) > LIM_FORA && Math.abs(d2) > LIM_FORA && Math.sign(d1) === Math.sign(d2)) out[k] = { dev: Math.abs(d1) < Math.abs(d2) ? d1 : d2, base: Math.abs(d1) < Math.abs(d2) ? b1 : b2 };
  });
  return out;
}
let pontoSel = null;
function passoBonito(faixa) { const p = Math.pow(10, Math.floor(Math.log10(faixa / 4))); return [1, 2, 2.5, 5, 10].map(x => x * p).find(x => faixa / x <= 5) || p * 10; }
function grafico(m, s, fora) {
  const nd = diasDoMes(m), pts = [];
  for (let d = 1; d <= nd; d++) { const k = `${m}-${pad(d)}`, v = dias[k] ? n(dias[k].vendida) : null; if (v != null) pts.push({ d, k, v }); }
  if (!pts.length) return '';
  const W = 360, H = 230, ml = 46, mr = 10, mt = 14, mb = 28, w = W - ml - mr, h = H - mt - mb;
  let lo = Math.min(...pts.map(p => p.v)), hi = Math.max(...pts.map(p => p.v));
  const passo = passoBonito(Math.max(hi - lo, hi * 0.04));
  lo = Math.floor((lo - passo * 0.3) / passo) * passo; hi = Math.ceil((hi + passo * 0.3) / passo) * passo;
  const x = d => ml + ((d - 1) / Math.max(nd - 1, 1)) * w, y = v => mt + h - ((v - lo) / (hi - lo || 1)) * h;
  const ticks = []; for (let t = lo; t <= hi + 1e-6; t += passo) ticks.push(t);
  const med = s.mediaVend, mil = v => (v >= 1000 ? fmt(v / 1000, passo < 1000 ? 1 : 0) + ' mil' : fmt(v));
  const linha = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.d).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const sel = pontoSel && pts.find(p => p.k === pontoSel);
  return `<svg class="graf2" viewBox="0 0 ${W} ${H}" role="img" aria-label="Leite vendido por dia em ${nomeMes(m)}">
    ${ticks.map(t => `<line x1="${ml}" x2="${W - mr}" y1="${y(t)}" y2="${y(t)}" stroke="#E4DAC4" stroke-width="1"/><text x="${ml - 6}" y="${y(t) + 4}" font-size="10.5" text-anchor="end" fill="#6A6956">${mil(t)}</text>`).join('')}
    ${[1, 5, 10, 15, 20, 25, nd].filter((d, i, a) => a.indexOf(d) === i && (d === nd || nd - d > 2)).map(d => `<text x="${x(d)}" y="${H - 9}" font-size="10.5" text-anchor="middle" fill="#6A6956">${d}</text>`).join('')}
    ${med ? `<line x1="${ml}" x2="${W - mr}" y1="${y(med)}" y2="${y(med)}" stroke="#7A5232" stroke-dasharray="5 4" stroke-width="1.4" opacity=".85"/>` : ''}
    <defs><linearGradient id="g-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A7550" stop-opacity=".22"/><stop offset="1" stop-color="#3A7550" stop-opacity="0"/></linearGradient></defs>
    <path d="${linha} L${x(pts[pts.length - 1].d).toFixed(1)},${mt + h} L${x(pts[0].d).toFixed(1)},${mt + h} Z" fill="url(#g-area)"/>
    <path d="${linha}" fill="none" stroke="#2C5B3B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
    ${sel ? `<line x1="${x(sel.d)}" x2="${x(sel.d)}" y1="${mt}" y2="${mt + h}" stroke="#16252A" stroke-width="1" opacity=".35"/>` : ''}
    ${pts.map(p => { const f = fora[p.k], on = sel && sel.k === p.k; return `<circle cx="${x(p.d)}" cy="${y(p.v)}" r="${f ? 5.5 : on ? 5 : 3.5}" fill="${f ? '#C62828' : '#2C5B3B'}" stroke="#fff" stroke-width="${f || on ? 2 : 1}"/>`; }).join('')}
    ${pts.map(p => `<rect class="toque" data-ponto="${p.k}" x="${x(p.d) - w / nd / 2}" y="${mt}" width="${w / nd}" height="${h}" fill="transparent"/>`).join('')}
  </svg>
  ${sel ? (() => { const r = dias[sel.k], f = fora[sel.k], dt = deIso(sel.k); return `<div class="ponto${f ? ' fora' : ''}"><b>${SEMANA[dt.getDay()]} ${dt.getDate()}/${pad(dt.getMonth() + 1)}: ${fmt(sel.v)} L vendidos</b><span>${f ? `${f.dev < 0 ? '▼' : '▲'} ${fmt(Math.abs(f.dev) * 100, 0)}% ${f.dev < 0 ? 'abaixo' : 'acima'} do normal (${fmt(f.base)} L)` : med ? `${sel.v >= med ? '+' : '−'}${fmt(Math.abs(sel.v - med))} L da média do mês` : ''}${r.ocorrencias ? ` · ${esc(r.ocorrencias)}` : ''}</span><button class="btn lin" data-abrir="${sel.k}" style="padding:7px 12px;font-size:14px">Abrir o dia</button></div>`; })() : `<p class="dica">Toque num ponto para ver o dia.</p>`}`;
}
function telaMes() {
  const s = resumoMes(mesSel), nd = diasDoMes(mesSel), ult = mesSel === mesDe(hoje()) ? new Date().getDate() : nd;
  const fora = foraDoComum(), foraMes = Object.keys(fora).filter(k => mesDe(k) === mesSel).sort();
  const linhas = [];
  for (let d = ult; d >= 1; d--) {
    const k = `${mesSel}-${pad(d)}`, r = dias[k], dt = deIso(k);
    if (rasc[k]) { linhas.push(`<button class="dl rasc" data-abrir="${k}"><span class="d"><b>${d}</b><small>${SEMANA[dt.getDay()]}</small></span><span class="t"><b>${r ? 'Alteração NÃO salva' : 'Lançamento NÃO salvo'}</b><small>Toque para conferir e salvar</small></span></button>`); continue; }
    if (!r || !temDados(r)) { linhas.push(`<button class="dl vazio" data-abrir="${k}"><span class="d"><b>${d}</b><small>${SEMANA[dt.getDay()]}</small></span><span class="t"><small>Sem lançamento — toque para lançar</small></span></button>`); continue; }
    const c = contas(r);
    linhas.push(`<button class="dl${fora[k] ? ' fora' : ''}" data-abrir="${k}"><span class="d"><b>${d}</b><small>${SEMANA[dt.getDay()]}</small></span><span class="t"><b>${fmt(n(r.vendida))} L vendidos · ${fmt(c.N, 1)} L/vaca</b><small>${[n(r.vacas) != null ? fmt(n(r.vacas)) + ' vacas' : '', n(r.leiteBezerras) ? 'bezerras ' + fmt(n(r.leiteBezerras)) + ' L' : '', n(r.leiteDescarte) ? 'descarte ' + fmt(n(r.leiteDescarte)) + ' L' : '', r.tratador || ''].filter(Boolean).join(' · ')}</small>${r.ocorrencias ? `<small class="oc">⚑ ${esc(r.ocorrencias)}</small>` : ''}</span></button>`);
  }
  return `
  <div class="mes-nav"><button class="ic-btn" data-act="mes" data-d="-1" aria-label="Mês anterior">‹</button><b>${nomeMes(mesSel)}</b><button class="ic-btn" data-act="mes" data-d="1" aria-label="Próximo mês" ${mesSel >= mesDe(hoje()) ? 'disabled style="opacity:.35"' : ''}>›</button></div>
  ${s.n ? `
  <div class="kpis">
    <div class="kpi dest"><small>Leite vendido no mês</small><b>${fmt(s.vendida)}</b> <i>L</i></div>
    <div class="kpi dest"><small>Média comercializada</small><b>${fmt(s.N, 2)}</b> <i>L/vaca</i></div>
    <div class="kpi"><small>Média vendida por dia</small><b>${fmt(s.mediaVend)}</b> <i>L</i></div>
    <div class="kpi"><small>Média produzida</small><b>${fmt(s.M, 2)}</b> <i>L/vaca</i></div>
    <div class="kpi"><small>Leite p/ bezerras no mês</small><b>${fmt(s.bezerras)}</b> <i>L</i></div>
    <div class="kpi"><small>Leite descarte no mês</small><b>${fmt(s.descarte)}</b> <i>L</i></div>
    <div class="kpi"><small>Vacas na ordenha (média)</small><b>${fmt(s.vacas)}</b></div>
    <div class="kpi"><small>Paridas · Secadas</small><b>${fmt(s.paridas)} · ${fmt(s.secadas)}</b></div>
    <div class="kpi"><small>Dias lançados</small><b>${s.n}</b> <i>de ${nd}</i></div>
  </div>
  <section class="card">${tit('grafico', 'Leite vendido por dia')}${grafico(mesSel, s, fora)}
    <p class="leg"><span><i class="bola"></i>dia normal</span><span><i class="bola v"></i>fora do comum (mais de 5% longe do normal)</span><span><i class="tr"></i>média do mês${s.mediaVend ? ` (${fmt(s.mediaVend)} L)` : ''}</span></p>
    ${foraMes.length ? `<h3 style="margin:14px 0 6px;font-size:15px">Dias fora do comum</h3><div class="lista">${foraMes.map(k => { const r = dias[k], f = fora[k], dt = deIso(k); return `<button class="dl fora" data-abrir="${k}"><span class="d"><b>${dt.getDate()}</b><small>${SEMANA[dt.getDay()]}</small></span><span class="t"><b>${fmt(n(r.vendida))} L · ${f.dev < 0 ? '▼' : '▲'} ${fmt(Math.abs(f.dev) * 100, 0)}% ${f.dev < 0 ? 'abaixo' : 'acima'}</b><small>${r.ocorrencias ? esc(r.ocorrencias) : 'Sem ocorrência anotada'}</small></span></button>`; }).join('')}</div>` : `<p class="dica">Nenhum dia fora do comum neste mês.</p>`}
  </section>` : `<p class="vazio-p">Nenhum dia lançado em ${nomeMes(mesSel)}.</p>`}
  <h3>Dias</h3><div class="lista">${linhas.join('')}</div>`;
}

// período da planilha: Este mês, Últimos 3 meses, Tudo ou Outro período (De/Até, obrigatório)
let per = 'tudo', perDe = '', perAte = '';
const dataBR = s => s.split('-').reverse().join('/');
const fimDoMes = m => `${m}-${pad(diasDoMes(m))}`;
function periodo() {
  const mAtual = mesDe(hoje());
  if (per === 'mes') return { de: `${mAtual}-01`, ate: fimDoMes(mAtual), txt: `em ${MESES[+mAtual.slice(5) - 1]}` };
  if (per === '3m') return { de: `${mesMais(mAtual, -2)}-01`, ate: fimDoMes(mAtual), txt: 'nos últimos 3 meses' };
  if (per === 'outro') {
    if (!perDe || !perAte) return { erro: 'Escolha as duas datas: De e Até.' };
    if (perDe > perAte) return { erro: 'A data "De" está depois da data "Até".' };
    return { de: perDe, ate: perAte, txt: `de ${dataBR(perDe)} a ${dataBR(perAte)}` };
  }
  return { de: '0000-01-01', ate: fimDoMes(mAtual), txt: '' };
}
const diasNoPeriodo = p => Object.entries(dias).filter(([k, r]) => k >= p.de && k <= p.ate && temDados(r));
function infoPeriodo() {
  const p = periodo();
  if (p.erro) return '';
  if (per === 'tudo') { const ks = Object.keys(dias), ms = new Set(ks.map(mesDe)).size; return ks.length ? `${ks.length} dias lançados · ${ms} ${ms === 1 ? 'mês' : 'meses'}` : 'Nenhum dia lançado ainda.'; }
  const q = diasNoPeriodo(p).length;
  return `${q ? q : 'Nenhum'} ${q === 1 ? 'dia lançado' : 'dias lançados'} ${p.txt}.`;
}
function atualizarPeriodo() { // sem redesenhar a tela (não fecha o calendário)
  const p = periodo(), i = $('#per-info'), f = $('#per-falta');
  if (i) i.textContent = infoPeriodo();
  if (f) { f.textContent = p.erro || ''; f.hidden = !p.erro; }
}

// onde estão os dias de leite: no celular (salvos e não salvos), no banco e nas cópias guardadas
function ondeDias() {
  const ids = nuvemIds(), banco = ids ? ids.filter(i => i.startsWith('dia_')).map(i => i.slice(4)) : null;
  const bak = (ler('prod.backup.v1', []) || []).filter(b => b && b.dados && b.dados['prod.dias.v1']);
  const ult = bak[bak.length - 1], copia = ult ? ult.dados['prod.dias.v1'] || {} : {};
  const meses = [...new Set([...Object.keys(dias), ...Object.keys(rasc), ...(banco || []), ...Object.keys(copia)].map(mesDe))].sort().reverse().slice(0, 4);
  const conta = (l, m) => l.filter(k => mesDe(k) === m).length;
  const falta = Object.keys(copia).filter(k => !dias[k]);
  return `<section class="card">${tit('planilha', 'Onde estão os dias de leite')}
    <div class="tab-x"><table class="tab"><thead><tr><th>Mês</th><th>Salvos no celular</th><th>Não salvos</th><th>No banco</th></tr></thead><tbody>
      ${meses.map(m => `<tr><td>${nomeMes(m).replace(' de ', '/')}</td><td class="b">${conta(Object.keys(dias), m)}</td><td>${conta(Object.keys(rasc), m)}</td><td>${banco ? conta(banco, m) : '—'}</td></tr>`).join('') || '<tr><td colspan="4">Nenhum dia no celular.</td></tr>'}
    </tbody></table></div>
    <p class="dica" style="margin:8px 0 0">${banco ? 'Banco lido agora.' : nuvem.estado === 'desligado' || nuvem.estado === 'saiu' ? 'Entre na conta para ver o que tem no banco.' : 'Lendo o banco…'}${bak.length ? ` · Cópias guardadas no celular: ${bak.length} (a última de ${quando(ult.em)}).` : ''}</p>
    ${falta.length ? `<button class="btn amb full" style="margin-top:10px" data-act="copia-voltar">Trazer de volta ${falta.length === 1 ? '1 dia' : falta.length + ' dias'} da cópia</button>` : ''}
  </section>`;
}
function telaPlanilha() {
  const ult = ler(K_EXP, null);
  const semPend = Object.keys(SEMENTE).filter(k => !dias[k]).length;
  const velha = !ult || (Date.now() - new Date(ult).getTime()) / 864e5 > 7;
  const pend = Object.keys(rasc).sort();
  return `
  ${TRATO ? '' : ondeDias()}
  ${pend.length ? `<div class="aviso alt"><b>${pend.length === 1 ? '1 dia NÃO salvo' : pend.length + ' dias NÃO salvos'}</b> (não vão para a planilha):<div class="chips" style="margin-top:8px">${pend.map(k => { const d = deIso(k); return `<button class="chip mini" data-abrir="${k}">${d.getDate()}/${pad(d.getMonth() + 1)}</button>`; }).join('')}</div></div>` : ''}
  ${semPend && !ler(K_SEM, false) ? `<div class="aviso"><b>Trazer os dados da planilha do Paulo?</b><br>São ${Object.keys(SEMENTE).length} dias já preenchidos (outubro e novembro de 2026).<div class="row" style="margin-top:10px"><button class="btn amb" data-act="semente">Trazer</button><button class="btn lin" data-act="semente-nao">Agora não</button></div></div>` : ''}
  <section class="card">${tit('planilha', 'Gerar a planilha do Excel')}
    <p class="mut" style="margin-top:0">Mesmas colunas da planilha de sempre, um mês por aba, com as contas prontas.</p>
    <div class="chips" id="per">${[['mes', 'Este mês'], ['3m', 'Últimos 3 meses'], ['tudo', 'Tudo'], ['outro', 'Outro período']].map(([v, t]) => `<button class="chip" data-per="${v}" aria-pressed="${per === v}">${t}</button>`).join('')}</div>
    ${per === 'outro' ? `<p class="dica" style="margin:14px 0 6px"><b>Outro período: de que dia até que dia?</b></p>
    <div class="grid2">
      <div class="f"><label for="per-de">De</label><input type="date" class="txt data" id="per-de" value="${perDe}" max="${hoje()}"></div>
      <div class="f"><label for="per-ate">Até</label><input type="date" class="txt data" id="per-ate" value="${perAte}" max="${hoje()}"></div>
    </div>
    <small id="per-falta" class="mut" style="display:block;margin-top:6px;color:var(--danger);font-weight:600" ${periodo().erro ? '' : 'hidden'}>${periodo().erro || ''}</small>` : ''}
    <div class="row" style="margin-top:12px">
      ${navigator.canShare ? `<button class="btn pri" data-act="exp-share">Enviar / salvar</button>` : ''}
      <button class="btn ${navigator.canShare ? 'lin' : 'pri'}" data-act="exp-baixar">Baixar</button>
    </div>
    <p class="dica" id="per-info">${infoPeriodo()}</p>
  </section>
  <div class="aviso ${velha ? '' : 'ok'}">${ult ? `Última planilha gerada em ${new Date(ult).toLocaleDateString('pt-BR')}.` : 'Você ainda não gerou nenhuma planilha.'} ${velha ? 'Os dados ficam só neste celular: gere a planilha de vez em quando e guarde (WhatsApp, e-mail, Arquivos). Ela é a sua cópia de segurança.' : 'A planilha é a sua cópia de segurança.'}</div>
  <section class="card">${tit('importar', 'Trazer dados de uma planilha')}
    <p class="mut" style="margin-top:0">Escolha uma planilha no formato de sempre (ou uma gerada por aqui). Só entram os dias que ainda não estão no app.</p>
    <label class="btn lin full" style="cursor:pointer">Escolher planilha (.xlsx)<input type="file" id="imp" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden></label>
  </section>`;
}


// ---------- trato: tabela de arraçoamento (só consulta) ----------
const tabelaTrato = () => TRATO_PADRAO; // travada: só muda quando vier planilha nova
try { localStorage.removeItem(K_TRATO); } catch {}
const nomeLote = l => l.aba.replace(/^lote\s*/i, 'Lote ').replace(/\s+/g, ' ').toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase()).replace(/\bCcs\b/, 'CCS');
const fmtKg = v => v.toLocaleString('pt-BR', { minimumFractionDigits: v < 100 ? 2 : 1, maximumFractionDigits: v < 100 ? 2 : 1 });
function loteAtual() { const tab = tabelaTrato(); return tab.lotes[Math.min(ler(K_TLOTE, 0), tab.lotes.length - 1)]; }
function tratosDe(l) { return { n: Math.max(1, Math.round(+(l && l.tratos) || 1)), outro: false }; } // nº de tratos por dia: vem da planilha do Paulo (travado)
function vacasDe(l) {
  const v = Math.round(+ler(K_TVACAS, {})[l.aba]);
  return v >= 1 ? Math.min(999, v) : l.vacas[Math.floor(l.vacas.length / 2)] || 1;
}
const K_PESO = 'prod.trato.pesocheio';
function dietaPeso(l) { // novilhas: peso cheio × %
  const p = Math.max(0, +ler(K_PESO, 3000) || 0);
  return `<table class="tab" id="t-peso-tab"><thead><tr><th>Ingrediente</th><th>%</th><th>Kg no trato</th></tr></thead><tbody>
      ${l.itens.map(i => `<tr><td>${esc(i.nome.trim())}</td><td>${String(i.pct).replace('.', ',')}%</td><td class="b">${fmtKg((p * i.pct) / 100)}</td></tr>`).join('')}
      <tr class="tot"><td>Total</td><td>${String(Math.round(l.itens.reduce((t, i) => t + i.pct, 0) * 100) / 100).replace('.', ',')}%</td><td class="b">${fmtKg((p * l.itens.reduce((t, i) => t + i.pct, 0)) / 100)}</td></tr>
    </tbody></table>`;
}
function telaTrato() {
  const tab = tabelaTrato(), li = Math.min(ler(K_TLOTE, 0), tab.lotes.length - 1), l = tab.lotes[li];
  const vacas = vacasDe(l), tr = tratosDe(l), nT = tr.n;
  const porTrato = kg => kg * vacas;   // cada trato leva o peso inteiro para as vacas do trato (não divide pelos 2 tratos)
  const tot = l.itens.reduce((t, i) => t + i.kg, 0);
  const dt = tab.data ? tab.data.split('-').reverse().join('/') : '';
  return `
  <p class="mut" style="margin:0 0 10px">Tabela: <b>${esc(tab.arquivo || 'arraçoamento')}</b>${dt ? ` · ${dt}` : ''}</p>
  <div class="lotes">${tab.lotes.map((x, i) => `<button class="chip" data-lote="${i}" aria-pressed="${i === li}">${esc(nomeLote(x))}</button>`).join('')}</div>
  <section class="card">
    ${tit('trato', `${esc(l.dieta || nomeLote(l))}`)}
    ${l.recria ? `<div class="f"><label for="t-peso">Peso cheio do trato</label><div class="unid"><input class="num" id="t-peso" inputmode="numeric" maxlength="7" autocomplete="off" value="${ler(K_PESO, 3000) || ''}"><span>kg</span></div></div>` : `<label class="mut" for="t-vacas" style="font-weight:700">Nº de vacas no lote</label>
    <div class="vacas-in" style="margin-top:6px"><div class="step"><button data-tv="-1" aria-label="Menos uma vaca" ${vacas <= 1 ? 'disabled style="opacity:.35"' : ''}>−</button><output id="t-vacas" aria-live="polite">${vacas}</output><button data-tv="1" aria-label="Mais uma vaca" ${vacas >= 999 ? 'disabled style="opacity:.35"' : ''}>+</button></div></div>`}
    ${l.vacas.length ? `<p class="dica" style="margin:8px 0 4px">De uma em uma no − e +. Atalhos da tabela:</p>
    <div class="chips">${l.vacas.map(v => `<button class="chip mini" data-tvset="${v}" aria-pressed="${v === vacas}">${v}</button>`).join('')}</div>` : ''}
  </section>
  ${l.recria ? `<section class="card">
    ${dietaPeso(l)}
    <p class="dica">Peso cheio × % de cada ingrediente. O tratador digita o peso no app do trato e o estoque desconta esses quilos.</p>
  </section>` : `<section class="card">
    <p class="dica" style="margin:0 0 8px"><b>${vacas} vacas</b></p>
    ${nT > 1 ? `<p class="dica" style="margin:-4px 0 8px"><b>${nT} tratos por dia</b>${nT === 2 ? ' (manhã e tarde)' : ''}: cada trato leva o peso inteiro, para as vacas daquele trato.</p>` : ''}
    <table class="tab"><thead><tr><th>Ingrediente</th><th>kg/vaca/dia</th><th>${nT > 1 ? 'Por trato' : 'Trato do lote'}</th></tr></thead><tbody>
      ${l.itens.map(i => `<tr><td>${esc(i.nome.trim())}</td><td>${fmtKg(i.kg)}</td><td class="b">${fmtKg(porTrato(i.kg))}</td></tr>`).join('')}
      <tr class="tot"><td>Total</td><td>${fmtKg(tot)}</td><td class="b">${fmtKg(porTrato(tot))}</td></tr>
    </tbody></table>
    <p class="dica">Conta igual à da planilha: kg/vaca/dia × nº de vacas.</p>
    ${APP.id === 'trato' ? (() => { const c = custoVacaDia(l); return c.rs ? `<p class="custo-l">${ic('dinheiro')}<span>Custo: <b>${R$(c.rs)}</b> por vaca/dia · <b>${R$0(c.rs * vacas)}</b> por dia no lote${c.falta.length ? ` <small>(sem preço: ${esc(c.falta.join(', '))})</small>` : ''}</span></p>` : ''; })() : ''}
  </section>`}
  <p class="trava">${ic('cadeado')}<span>Os quilos por vaca da dieta são travados: só mudam quando chegar planilha nova do nutricionista. Vacas e tratos você escolhe aqui.</span></p>`;
}
function setVacas(v) {
  const l = loteAtual(), vs = ler(K_TVACAS, {}); vs[l.aba] = Math.max(1, Math.min(999, Math.round(v) || 1)); gravar(K_TVACAS, vs);
}
function setTratos(l, t) { const o = ler(K_TTRATOS, {}); o[l.aba] = t; gravar(K_TTRATOS, o); }

// ---------- controle diário de sobras (aba Trato → Sobras do dia) ----------
// Mesmas contas da planilha "Controle diário de sobra de alimentação":
// diferença = consumo − real · teórico = consumo × kg/cab/dia · erro de carga % = (tratado − teórico) × 100 ÷ teórico · sobra % = sobra × 100 ÷ tratado
const K_SOB = 'prod.sobras.v1', K_SOBR = 'prod.sobras.rasc.v1', K_TABA = 'prod.trato.aba';
let sobras = ler(K_SOB, {}), sobRasc = ler(K_SOBR, {});
const K_TRR = 'prod.tratos.v1'; // tratos confirmados no app dos tratadores (chegam pela planilha do WhatsApp)
let tratosReg = ler(K_TRR, {});
const LOTES_DIETA = [
  { k: 'prim', nome: 'Primíparas', re: /PRIM/i },
  { k: 'alta', nome: 'Alta', re: /ALTA/i },
  { k: 'baixa', nome: 'Baixas', re: /BAIXA/i },
  { k: 'ccs', nome: 'CCS', re: /CCS/i },
  { k: 'pos', nome: 'Pós-parto', re: /P[ÓO]S[\s-]*PARTO/i },
];
// sobras: Pós-parto e Baixas são pesadas juntas (pos-baixa.js); o CCS fica separado
const LOTES_SOB = [...LOTES_DIETA.filter(l => l.k !== 'pos' && l.k !== 'baixa'), { k: PB, nome: 'Pós + Baixas', re: /(?!)/, par: true }];
const kgPar = k => kgcbDe(LOTES_DIETA.find(l => l.k === k));
const parPB = v => fechaPB({ ...v, kpos: v.kpos ?? kgPar('pos'), kbaixa: v.kbaixa ?? kgPar('baixa') });
const faltaPB = r => { const v = r.lotes[PB]; return !!v && (v.vpos == null || v.vbaixa == null); };
const AVISO_PB = 'Ponha as vacas do pós-parto e da baixa (0 se não tiver).';
const SB_CAMPOS = [['real', 'Animais (real)', 'cab'], ['consumo', 'Animais no consumo', 'cab'], ['tratado', 'Kg tratado', 'kg'], ['sobra', 'Kg sobra', 'kg']];
let sb = { dia: hoje(), modo: 'novo', conf: null, form: null, outroTrat: false };
function kgcbDe(lt) { // kg/cabeça/dia do lote, pela tabela do nutricionista (travada)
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
    for (const [c] of SB_CAMPOS) { const x = n(v[c]); if (x != null) o[c] = x; }
    if (lt.par) for (const c of ['vpos', 'vbaixa']) { const x = n(v[c]); if (x != null) o[c] = x; }
    if (o.sobra != null || o.tratado != null) { if (!lt.par) o.kgcb = v.kgcb ?? kgcbDe(lt); r.lotes[lt.k] = lt.par ? parPB({ ...o, kpos: v.kpos, kbaixa: v.kbaixa }) : o; } // só entra o lote em que a sobra foi pesada
  }
  if ((f.tratador || '').trim()) r.tratador = f.tratador.trim();
  if ((f.obs || '').trim()) r.obs = f.obs.trim();
  return r;
}
const sbTemDados = r => r && Object.keys(r.lotes || {}).length > 0;
function sbAnterior(dia) { const ks = Object.keys(sobras).filter(k => k !== dia).sort(), antes = ks.filter(k => k < dia); return antes.length ? sobras[antes[antes.length - 1]] : ks.length ? sobras[ks[0]] : null; }
function sbAbrir(dia) {
  sb.dia = dia; sb.conf = null; sb.outroTrat = false;
  const r = juntaPB(sobras[dia]), rs = juntaPB(sobRasc[dia]);
  if (rs) { sb.form = JSON.parse(JSON.stringify(rs)); sb.modo = r ? 'editando' : 'novo'; }
  else if (r) { sb.form = JSON.parse(JSON.stringify(r)); sb.modo = 'salvo'; }
  else { // dia novo: traz o nº de animais do último dia salvo
    const a = juntaPB(sbAnterior(dia)), lotes = {};
    if (a) for (const [k, v] of Object.entries(a.lotes || {})) lotes[k] = k === PB ? { vpos: v.vpos ?? '', vbaixa: v.vbaixa ?? '' } : { consumo: v.consumo ?? '' };
    for (const lt of LOTES_DIETA) { // trato confirmado no app dos tratadores manda
      const ls = tabelaTrato().lotes.filter(x => lt.re.test(x.aba) || lt.re.test(x.dieta || ''));
      if (ls.length !== 1 || LOTES_DIETA.some(o => o !== lt && (o.re.test(ls[0].aba) || o.re.test(ls[0].dieta || '')))) continue;
      const c = Object.values(tratosReg).filter(t => t.dia === dia && t.aba === ls[0].aba && !t.cancelado).sort((x, y) => (x.em < y.em ? -1 : 1));
      if (c.length) { const [k, cp] = lt.k === 'baixa' ? [PB, 'vbaixa'] : lt.k === 'pos' ? [PB, 'vpos'] : [lt.k, 'consumo']; lotes[k] = { ...(lotes[k] || {}), [cp]: c[c.length - 1].vacas }; }
    }
    sb.form = { lotes, tratador: '', obs: '', _herdado: !!a }; sb.modo = 'novo';
  }
}
let tSb = 0;
const sobrasTodas = () => sobras;
function sbRascunho() {
  if (sb.modo === 'salvo') return;
  clearTimeout(tSb);
  tSb = setTimeout(() => {
    const r = sbLimpo(sb.form), salvo = sobras[sb.dia];
    const soHerdado = Object.values(r.lotes).every(v => Object.keys(v).every(c => ['real', 'consumo', 'kgcb'].includes(c))) && !r.tratador && !r.obs;
    const igual = salvo ? JSON.stringify(sbLimpoSem(salvo)) === JSON.stringify(sbLimpoSem(r)) : !sbTemDados(r) || (sb.form._herdado && soHerdado);
    if (igual) delete sobRasc[sb.dia]; else sobRasc[sb.dia] = { ...sb.form, _em: new Date().toISOString() };
    gravar(K_SOBR, sobRasc);
    const e = $('#sb-estado'); if (e) e.outerHTML = sbEstado();
  }, 300);
}
const sbLimpoSem = r => { const { salvoEm, alteradoEm, alteracoes, importado, ...x } = r; if (x.lotes) x.lotes = Object.fromEntries(Object.entries(x.lotes).map(([k, v]) => { const { por, ...o } = v; return [k, o]; })); return x; };
function sbEstado() {
  const r = sobras[sb.dia];
  if (sb.modo === 'salvo') return `<div class="aviso ok estado" id="sb-estado"><b>✓ Sobras do dia salvas</b>${r && r.salvoEm ? ` em ${quando(r.salvoEm)}` : ''}${r && r.alteradoEm ? `<br><small>Alterado em ${quando(r.alteradoEm)}</small>` : ''}<br><small>Para mudar, toque em <b>Alterar este dia</b> lá embaixo.</small></div>`;
  if (sb.modo === 'editando') return `<div class="aviso estado alt" id="sb-estado"><b>Alterando um dia já salvo.</b><br><small>Só vale quando tocar em <b>Salvar alteração</b>.</small></div>`;
  if (sobRasc[sb.dia]) return `<div class="aviso estado alt" id="sb-estado"><b>Ainda NÃO salvo.</b><br><small>Confira e toque em <b>Salvar sobras do dia</b> lá embaixo.</small></div>`;
  return `<span id="sb-estado" hidden></span>`;
}
const f1 = v => v == null ? '—' : v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f0 = v => v == null ? '—' : Math.round(v).toLocaleString('pt-BR');
function sbCalcHtml(lt) {
  const v0 = sb.form.lotes[lt.k] || {}, v = lt.par ? parPB(v0) : v0, kg = v.kgcb ?? kgcbDe(lt), c = sbContas(v, kg);
  return `<div class="sb-calc sb-simples" id="sb-calc-${lt.k}">
    <span><small>Trato do lote</small><b>${c.teo == null ? '—' : f0(c.teo) + ' kg'}</b></span>
    <span><small>Sobrou</small><b>${c.pct == null ? '—' : f1(c.pct) + '%'}</b></span></div>`;
}
function sbResumoMes(m) {
  const sobras = juntaTudo(sobrasTodas());
  const ks = Object.keys(sobras).filter(k => mesDe(k) === m);
  return LOTES_SOB.map(lt => {
    let tr = 0, so = 0, teo = 0, trE = 0, nd = 0;
    let soT = 0, base = 0;
    for (const k of ks) { const v = (sobras[k].lotes || {})[lt.k]; if (!v) continue; nd++; const c = sbContas(v, v.kgcb); if (v.tratado != null) tr += v.tratado;
      if (v.sobra != null) { soT += v.sobra; const bs = v.tratado || c.teo; if (bs) { so += v.sobra; base += bs; } }
      if (c.teo && v.tratado != null) { teo += c.teo; trE += v.tratado; } }
    return { lt, nd, tr, soT, pct: base ? (so * 100) / base : null, erro: teo ? ((trE - teo) * 100) / teo : null };
  });
}
function telaSobras() {
  if (!sb.form || sb.dia !== sb.form._dia) { sbAbrir(sb.dia); sb.form._dia = sb.dia; }
  const dt = deIso(sb.dia), eHoje = sb.dia === hoje(), f = sb.form, trava = sb.modo === 'salvo';
  const trats = nomesUnicos([...tratadores(), ...Object.values(sobras).flatMap(r => separaNomes(r.tratador))]);
  const sel = nomesUnicos(separaNomes(f.tratador)), extras = sel.filter(s => !trats.includes(s));
  const inp = (lt, c, lbl, un) => `<div class="f"><label for="sb-${lt.k}-${c}">${lbl}</label><div class="unid"><input class="num" id="sb-${lt.k}-${c}" data-sb="${lt.k}.${c}" inputmode="decimal" autocomplete="off" value="${esc(((f.lotes[lt.k] || {})[c]) ?? '')}"><span>${un}</span></div></div>`;
  const m = mesDe(sb.dia), res = sbResumoMes(m), temMes = res.some(x => x.nd);
  return `
  ${sbImpHtml()}
  <div class="dia-nav">
    <button class="ic-btn" data-act="sb-dia" data-d="-1" aria-label="Dia anterior">‹</button>
    <b><small>${SEMANA_L[dt.getDay()]}${eHoje ? ' · hoje' : ''}</small>${dt.getDate()} de ${MESES[dt.getMonth()]}</b>
    <button class="ic-btn" data-act="sb-dia" data-d="1" aria-label="Próximo dia" ${sb.dia >= hoje() ? 'disabled style="opacity:.35"' : ''}>›</button>
  </div>
  ${eHoje ? '' : `<p style="text-align:center;margin:-4px 0 10px"><button class="hoje-btn" data-act="sb-hoje">Voltar para hoje</button></p>`}
  ${APP.id === 'trato' ? tlHtml() : ''}
  ${sbEstado()}
  ${sb.modo === 'novo' && f._herdado ? `<div class="aviso">As vacas vieram do trato confirmado ou do último dia. Confira e anote quanto sobrou: só entram os lotes com a sobra pesada.</div>` : ''}
  <fieldset class="ff" ${trava ? 'disabled' : ''}>
  ${LOTES_SOB.map(lt => { const kg = ((f.lotes[lt.k] || {}).kgcb) ?? kgcbDe(lt); return `<section class="card sb-lote">
    ${tit('trato', `${lt.nome} <small class="sb-kg">${lt.par ? `${fmtKg(kgPar('pos'))} e ${fmtKg(kgPar('baixa'))} kg/cab/dia` : kg ? fmtKg(kg) + ' kg/cab/dia' : 'sem dieta na tabela'}</small>`)}
    ${lt.par ? `<div class="grid2">${inp(lt, 'vpos', 'Vacas do pós', 'vacas')}${inp(lt, 'vbaixa', 'Vacas da baixa', 'vacas')}</div><div style="margin-top:12px">${inp(lt, 'sobra', 'Sobrou dos dois juntos', 'kg')}</div>` : `<div class="grid2">${inp(lt, 'consumo', 'Vacas do trato', 'vacas')}${inp(lt, 'sobra', 'Sobrou', 'kg')}</div>`}
    ${sbCalcHtml(lt)}
  </section>`; }).join('')}
  <section class="card">${tit('tratador', 'Tratador')}
    <div class="chips">${trats.concat(extras).map(t => `<button class="chip" data-sbtrat="${esc(t)}" aria-pressed="${sel.includes(t)}">${esc(t)}</button>`).join('')}<button class="chip" data-act="sb-outro-trat" aria-pressed="${sb.outroTrat}">Outro</button></div>
    ${sb.outroTrat ? `<div class="f" style="margin-top:10px"><label for="sb-trat-outro">Outro: quem foi?</label><div class="row"><input class="txt" id="sb-trat-outro" placeholder="Nome" style="flex:1"><button class="btn pri" data-act="sb-add-trat" style="flex:0 0 auto">Pôr</button></div></div>` : ''}
  </section>
  <section class="card">${tit('ocorr', 'Observações')}
    <textarea class="txt" id="sb-obs" data-sb="obs" rows="3" maxlength="400" placeholder="Ex.: ajuste da balança, chuva forte, troca de silo">${esc(f.obs || '')}</textarea>
  </section>
  </fieldset>
  ${sbAcoes(dt)}
  <section class="card" style="margin-top:14px">${tit('grafico', `Resumo de ${nomeMes(m)}`)}
    ${temMes ? `<table class="tab"><thead><tr><th>Lote</th><th>Dias</th><th>Sobra (kg)</th><th>Sobra %</th><th>Erro carga</th></tr></thead><tbody>
      ${res.map(x => `<tr><td>${x.lt.nome}</td><td>${x.nd}</td><td>${x.nd ? f0(x.soT) : '—'}</td><td class="b">${x.pct == null ? '—' : f1(x.pct) + '%'}</td><td>${x.erro == null ? '—' : (x.erro > 0 ? '+' : '') + f1(x.erro) + '%'}</td></tr>`).join('')}
    </tbody></table><p class="dica">Sobra % = sobra ÷ kg tratado (ou ÷ teórico, nos dias sem o kg tratado). Erro de carga = tratado contra o teórico.</p>` : `<p class="dica" style="margin:0">Nenhum dia salvo neste mês ainda.</p>`}
  </section>
  <section class="card">${tit('planilha', 'Planilha de sobras')}
    <p class="dica" style="margin:0 0 10px">Mesmo modelo da planilha "Controle diário de sobra de alimentação": uma aba por mês, um bloco por lote, com as contas prontas.</p>
    <div class="chips" id="sb-per" style="margin-bottom:12px"><button class="chip" data-sbper="mes" aria-pressed="true">Este mês</button><button class="chip" data-sbper="tudo" aria-pressed="false">Tudo</button></div>
    <div class="row">${navigator.canShare ? `<button class="btn pri" data-act="sb-exp-share">Enviar / salvar</button>` : ''}<button class="btn ${navigator.canShare ? 'lin' : 'pri'}" data-act="sb-exp-baixar">Baixar</button></div>
  </section>`;
}
function sbAcoes(dt) {
  const dm = `${dt.getDate()}/${pad(dt.getMonth() + 1)}`;
  const linhas = r => `<ul class="conf-l">${LOTES_SOB.filter(lt => r.lotes[lt.k]).map(lt => { const v = r.lotes[lt.k], c = sbContas(v, v.kgcb); return `<li><span>${lt.nome}</span><b>${v.consumo ?? '—'} vacas · sobrou ${v.sobra != null ? f0(v.sobra) + ' kg' : '—'}${c.pct != null ? ` · ${f1(c.pct)}%` : ''}</b></li>`; }).join('')}${r.tratador ? `<li><span>Tratador</span><b>${esc(r.tratador)}</b></li>` : ''}</ul>`;
  if (sb.conf === 'salvar') return `<div class="card conf" id="conf"><p class="conf-t">Salvar as sobras do dia ${dm}?</p>${linhas(sbLimpo(sb.form))}<div class="row"><button class="btn lin" data-act="sb-conf-nao">Voltar</button><button class="btn pri" data-act="sb-salvar-sim">Confirmar e salvar</button></div></div>`;
  if (sb.conf === 'alterar') return `<div class="card conf" id="conf"><p class="conf-t">As sobras do dia ${dm} já estão salvas.<br>Tem certeza que quer alterar?</p><div class="row"><button class="btn lin" data-act="sb-conf-nao">Não</button><button class="btn amb" data-act="sb-alterar-sim">Sim, alterar</button></div></div>`;
  if (sb.conf === 'salvar-alt') return `<div class="card conf" id="conf"><p class="conf-t">Confirma a alteração do dia ${dm}? Fica assim:</p>${linhas(sbLimpo(sb.form))}<div class="row"><button class="btn lin" data-act="sb-conf-nao">Voltar</button><button class="btn pri" data-act="sb-salvar-alt-sim">Confirmar alteração</button></div></div>`;
  if (sb.conf === 'apagar') return `<div class="card conf" id="conf"><p class="conf-t">Apagar as sobras do dia ${dm}?<br><small>Não tem como desfazer.</small></p><div class="row"><button class="btn lin" data-act="sb-conf-nao">Não</button><button class="btn perigo" data-act="sb-apagar-sim">Apagar</button></div></div>`;
  if (sb.modo === 'salvo') return `<button class="btn lin full grande-b" data-act="sb-alterar">Alterar este dia</button>`;
  if (sb.modo === 'editando') return `<div class="row"><button class="btn lin" data-act="sb-cancelar-alt">Cancelar alteração</button><button class="btn pri" data-act="sb-salvar-alt">Salvar alteração</button></div><p style="text-align:center;margin-top:14px"><button class="btn perigo" data-act="sb-apagar">Apagar este dia</button></p>`;
  return `<button class="btn pri full grande-b" data-act="sb-salvar">Salvar sobras do dia</button>`;
}
const sbIrConf = () => setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30);
// ---------- tratos do dia lançados pelo líder: dias que passaram (desde 1º de dezembro) ou correção ----------
// Ficam marcados como lançados pelo líder; corrigir o número de um tratador fica registrado (antes → depois), igual no celular.
let tl = null, tlAberto = false;
// observação de um trato salvo (o líder anota depois): as mesmas opções do app dos tratadores + "Outro" (texto obrigatório)
const OBS_OP = [['atrasou', 'Trato atrasou'], ['vagao', 'Vagão estragou'], ['faltou', 'Faltou alimento'], ['cocho', 'Problema no cocho'], ['outro', 'Outro']];
let tlObs = null; // { id, sel: [], txt: '' }
const obsTextoL = f => { const t = OBS_OP.filter(([v]) => v !== 'outro' && f.sel.includes(v)).map(([, n]) => n); if (f.sel.includes('outro') && f.txt.trim()) t.push(f.txt.trim()); return t.join(' · ').slice(0, 300); };
function obsDeL(t) { if (!t || !t.obs) return { sel: [], txt: '' }; const sel = [], resto = []; for (const p of String(t.obs).split(' · ')) { const o = OBS_OP.find(([v, n]) => v !== 'outro' && n === p); if (o) sel.push(o[0]); else resto.push(p); } if (resto.length) sel.push('outro'); return { sel, txt: resto.join(' · ') }; }
// manda os tratos mexidos para o banco (vão para os celulares dos tratadores e não voltam como "chegou pela internet")
function tlEnviar(ts) {
  const vistos = ler(K_CAMPO, {}), docs = {};
  for (const t of ts) { const marca = [t.em, t.alteradoEm, t.obsEm, t.cancelado && t.cancelado.em].filter(Boolean).sort().pop(); vistos['t_' + t.id] = marca; docs['t_' + t.id] = { tipo: 'trato', tratador: t.tratador || '', dia: t.dia, marca, d: t, ...(t.uid ? { uid: t.uid } : {}) }; }
  gravar(K_CAMPO, vistos); campoGravar(docs);
}
function tlObsHtml(t) {
  const f = tlObs;
  return `<div class="tl-obs-ed" id="tl-obs-ed"><p class="mut" style="font-weight:700;margin:0 0 6px">Observação do trato (${nfT(t.vacas)} ${unTr(t)})</p>
    <div class="chips">${OBS_OP.map(([v, n]) => `<button class="chip" data-tlobsop="${v}" aria-pressed="${f.sel.includes(v)}">${n}</button>`).join('')}</div>
    ${f.sel.includes('outro') ? `<div class="f" style="margin-top:10px"><label for="tl-obs-txt">Outro: o que aconteceu?</label><textarea class="txt" id="tl-obs-txt" maxlength="200" rows="2" placeholder="Ex.: chegou tarde porque o trator atolou">${esc(f.txt)}</textarea></div>` : ''}
    <div class="row" style="margin-top:10px"><button class="btn pri" data-act="tlobs-salvar">Salvar observação</button><button class="btn lin" data-act="tlobs-fechar">Voltar</button></div>
    ${t.obs ? '<button class="lnk" data-act="tlobs-tirar">Apagar a observação</button>' : ''}</div>`;
}
const tlK = (aba, k) => aba + '|' + k, tlNum = (v, l) => { const x = parseInt(String(v ?? '').split(',')[0].replace(/\D/g, ''), 10); return x > 0 ? Math.min(l && l.recria ? 99999 : 999, x) : null; };
// novilhas e vacas secas: o número é o peso cheio da mistura em kg (t.un = 'kg'); trato antigo sem t.un é nº de animais
const unTr = t => (t && t.un === 'kg' ? 'kg' : /NOVILH/i.test((t && t.aba) || '') ? 'animais' : 'vacas'), nfT = v => (+v || 0).toLocaleString('pt-BR');
const tlTurno = (k, N) => (N === 2 ? (k === 1 ? 'Manhã' : 'Tarde') : N === 1 ? 'Trato do dia' : `${k}º trato`);
function tlSlots(dia) {
  return tabelaTrato().lotes.map(l => {
    const N = tratosDe(l).n, ts = Object.values(tratosReg).filter(t => t.dia === dia && t.aba === l.aba && !t.cancelado);
    return { l, N, slots: Array.from({ length: N }, (_, i) => ts.filter(t => (t.ordem || 1) === i + 1).sort((a, b) => (a.em < b.em ? -1 : 1)).pop() || null) };
  });
}
// "lucas" e "Lucas" são a mesma pessoa: fica o nome do cadastro, sem repetir
const semAcN = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const nomeCerto = x => { const t = String(x || '').trim(); return tratadores().find(y => semAcN(y) === semAcN(t)) || (t ? t[0].toUpperCase() + t.slice(1) : ''); };
const nomesUnicos = a => { const m = new Map(); for (const x of a) { const y = nomeCerto(x); if (y && !m.has(semAcN(y))) m.set(semAcN(y), y); } return [...m.values()]; };
const separaNomes = x => String(x || '').split(/[\/,]/).map(y => y.trim()).filter(Boolean);
const tlQuem = () => nomesUnicos([...tl.quem, ...(tl.outro ? separaNomes(tl.outroTxt) : [])]);
function tlAbrir(dia) { const v = {}; for (const x of tlSlots(dia)) x.slots.forEach((t, i) => { v[tlK(x.l.aba, i + 1)] = t ? String(t.vacas) : ''; }); tl = { dia, v, quem: [], outro: false, outroTxt: '', conf: false }; }
function tlMudancas() {
  const out = [];
  for (const x of tlSlots(tl.dia)) x.slots.forEach((t, i) => { const nv = tlNum(tl.v[tlK(x.l.aba, i + 1)], x.l), antes = t ? t.vacas : null; if (nv !== antes) out.push({ l: x.l, N: x.N, k: i + 1, t, antes, depois: nv }); });
  return out;
}
const tlItens = (l, vacas, N) => l.itens.map(i => ({ nome: i.nome.trim(), kg: Math.round((l.recria ? i.pct / 100 : i.kg) * vacas * 100) / 100 }));   // peso inteiro por trato
function tlHtml() {
  if (!tl || tl.dia !== sb.dia) tlAbrir(sb.dia);
  const L = tlSlots(tl.dia), dm2 = dmR(tl.dia);
  const resumo = L.filter(x => x.slots.some(Boolean)).map(x => `${esc(nomeLote(x.l).replace(/^Lote \d+ /, ''))} <b>${x.slots.map(t => (t ? (t.un === 'kg' ? nfT(t.vacas) + ' kg' : t.vacas) : '?')).join('/')}</b>`).join(' · ');
  if (!tlAberto) return `<section class="card tl">${tit('cocho', 'Tratos do dia')}
    <p class="dica" style="margin:0 0 10px">${resumo || 'Nenhum trato salvo nesse dia.'}</p>
    <button class="btn lin full" data-act="tl-abrir">${resumo ? 'Anotar ou corrigir os tratos deste dia' : 'Anotar os tratos deste dia'}</button></section>`;
  if (tl.conf) {
    const M = tlMudancas(), quem = tlQuem().join(', ');
    return `<section class="card conf tl" id="tl">${tit('cocho', `Salvar os tratos de ${dm2}?`)}
      <ul class="conf-l">${M.map(m => `<li><span>${esc(nomeLote(m.l))}${m.N > 1 ? ' · ' + tlTurno(m.k, m.N) : ''}</span><b>${m.t ? (m.depois ? `${nfT(m.antes)} → ${nfT(m.depois)} ${m.l.recria ? 'kg' : 'vacas'}` : `apagar (${nfT(m.antes)} ${unTr(m.t)}: não fez)`) : `${nfT(m.depois)} ${m.l.recria ? 'kg' : 'vacas'}`}</b></li>`).join('')}</ul>
      <p class="dica">${quem ? `Quem tratou: <b>${esc(quem)}</b>. ` : ''}Fica registrado que foi lançado por você${M.some(m => m.t) ? ', e o que mudou fica no histórico (antes → depois)' : ''}. Desconta do estoque e entra no relatório e nos custos.</p>
      <div class="row" style="margin-top:12px"><button class="btn pri" data-act="tl-sim">Sim, salvar</button><button class="btn lin" data-act="tl-nao">Voltar</button></div></section>`;
  }
  const trats = nomesUnicos([...tratadores(), ...Object.values(tratosReg).flatMap(t => (t.equipe && t.equipe.length ? t.equipe : separaNomes(t.tratador))).filter(t => t && !/líder|lider/i.test(t))]);
  return `<section class="card tl" id="tl">${tit('cocho', `Tratos de ${dm2}`)}
    <p class="dica" style="margin:0 0 12px">Para lançar os tratos de dias que passaram ou corrigir um número. Deixe em branco o trato que não foi feito.</p>
    ${L.map(x => `<div class="tl-l"><b>${esc(nomeLote(x.l))}</b><div class="tl-in">${x.slots.map((t, i) => `<label><span>${x.N > 1 ? tlTurno(i + 1, x.N) : x.l.recria ? 'Peso (kg)' : 'Vacas'}</span><input class="num" data-tl="${esc(tlK(x.l.aba, i + 1))}" inputmode="numeric" pattern="[0-9]*" maxlength="${x.l.recria ? 6 : 3}" autocomplete="off" value="${esc(tl.v[tlK(x.l.aba, i + 1)] || '')}"></label>`).join('')}</div>
      ${x.slots.some(Boolean) ? `<div class="tl-q">${x.slots.map((t, i) => (t ? `<div class="tl-qi"><span>${x.N > 1 ? `<b>${tlTurno(i + 1, x.N)}:</b> ` : ''}${esc(t.equipe && t.equipe.length ? nomesUnicos(t.equipe).join(', ') : nomesUnicos(separaNomes(t.tratador)).join(', ') || t.tratador || '')}${t.lancado ? ' (lançado depois)' : ''}${t.obs ? `<br><span class="tl-obs">Obs.: ${esc(t.obs)}</span>` : ''}</span>${tlObs && tlObs.id === t.id ? '' : `<button class="btn lin mini-b" data-tlobs="${esc(t.id)}">${t.obs ? 'Mudar obs.' : '+ Obs.'}</button>`}</div>${tlObs && tlObs.id === t.id ? tlObsHtml(t) : ''}` : '')).join('')}</div>` : ''}</div>`).join('')}
    <p class="mut" style="font-weight:700;margin:14px 0 6px">Quem tratou? <small style="font-weight:600">(pode marcar mais de um)</small></p>
    <div class="chips">${trats.map(t => `<button class="chip" data-tlq="${esc(t)}" aria-pressed="${tl.quem.includes(t)}">${esc(t)}</button>`).join('')}<button class="chip" data-act="tl-outro" aria-pressed="${tl.outro}">Outro</button></div>
    ${tl.outro ? `<div class="f" style="margin-top:10px"><label for="tl-outro">Outro: quem foi?</label><input class="txt" id="tl-outro" value="${esc(tl.outroTxt)}" placeholder="Nome" autocomplete="off"></div>` : ''}
    <div class="row" style="margin-top:14px"><button class="btn pri" data-act="tl-salvar">Salvar tratos de ${dm2}</button><button class="btn lin" data-act="tl-fechar">Fechar</button></div></section>`;
}
function tlSalvar() {
  const agora = new Date().toISOString(), nomes = tlQuem(), quem = nomes.join(', '), mexidos = {};
  for (const m of tlMudancas()) {
    if (m.t) {
      const t = tratosReg[m.t.id]; if (!t) continue;
      if (m.depois) { t.alteracoes = [...(t.alteracoes || []), { em: agora, antes: t.vacas, depois: m.depois, por: 'líder' }].slice(-10); t.vacas = m.depois; if (m.l.recria) t.un = 'kg'; t.itens = tlItens(m.l, m.depois, m.N); t.total = Math.round(t.itens.reduce((s2, i) => s2 + i.kg, 0) * 100) / 100; t.alteradoEm = agora; }
      else t.cancelado = { em: agora, por: 'líder' };
      mexidos[t.id] = t;
    } else if (m.depois) {
      const id = 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), itens = tlItens(m.l, m.depois, m.N);
      mexidos[id] = tratosReg[id] = { id, dia: tl.dia, em: agora, aba: m.l.aba, lote: nomeLote(m.l), vacas: m.depois, ...(m.l.recria ? { un: 'kg' } : {}), n: m.N, ordem: m.k, turno: tlTurno(m.k, m.N), itens, total: Math.round(itens.reduce((s2, i) => s2 + i.kg, 0) * 100) / 100, tratador: quem || 'Lançado pelo líder', ...(nomes.length ? { equipe: nomes } : {}), lancado: { em: agora }, dieta: tabelaTrato().data };
    }
  }
  if (!gravar(K_TRR, tratosReg)) { toast('NÃO SALVOU: o celular está sem espaço.'); return false; }
  tlEnviar(Object.values(mexidos)); // também vai para o histórico dos celulares dos tratadores
  return true;
}
function sbClique(b, d) { // devolve true se tratou o clique
  if (d.tlobs != null) { const t = tratosReg[d.tlobs]; if (t) { tlObs = { id: t.id, ...obsDeL(t) }; render(); setTimeout(() => $('#tl-obs-ed')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 40); } return true; }
  if (d.tlobsop != null && tlObs) { const i = tlObs.sel.indexOf(d.tlobsop); i >= 0 ? tlObs.sel.splice(i, 1) : tlObs.sel.push(d.tlobsop); render(); if (d.tlobsop === 'outro' && i < 0) setTimeout(() => $('#tl-obs-txt')?.focus(), 40); return true; }
  if (d.tlq != null) { tl.quem = tl.quem.includes(d.tlq) ? tl.quem.filter(x => x !== d.tlq) : [...tl.quem, d.tlq]; render(); return true; }
  if (d.sbtrat != null) {
    const sel = nomesUnicos(separaNomes(sb.form.tratador)), i = sel.indexOf(d.sbtrat);
    i < 0 ? sel.push(d.sbtrat) : sel.splice(i, 1); sb.form.tratador = sel.join('/'); b.setAttribute('aria-pressed', i < 0); sbRascunho(); return true;
  }
  if (d.sbper) { document.querySelectorAll('#sb-per .chip').forEach(c => c.setAttribute('aria-pressed', c === b)); return true; }
  if (d.relper) { rel.per = d.relper; render(); if (rel.per === 'outro') setTimeout(() => $('#rel-de')?.focus(), 50); return true; }
  switch (d.act) {
    case 'trato-aba': gravar(K_TABA, d.aba); render(); scrollTo(0, 0); return true;
    case 'sb-dia': { if (sobRasc[sb.dia]) toast('Esse dia ficou SEM SALVAR.'); const nd = maisDias(sb.dia, +d.d); if (nd <= hoje()) { sb.dia = nd; sb.form = null; render(); } return true; }
    case 'sb-hoje': sb.dia = hoje(); sb.form = null; render(); return true;
    case 'zr-abrir': zr = { conf: false, busy: false }; render(); setTimeout(() => $('#zr')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 50); return true;
    case 'zr-fechar': zr = null; render(); return true;
    case 'zr-ok': if (zrPronto()) { zr.conf = true; render(); $('#zr')?.scrollIntoView({ block: 'start' }); } return true;
    case 'zr-nao': zr.conf = false; render(); return true;
    case 'zr-sim': zrZerar(); return true;
    case 'tl-abrir': tlAberto = true; tlAbrir(sb.dia); render(); setTimeout(() => $('#tl input')?.focus(), 60); return true;
    case 'tl-fechar': tlAberto = false; tl = null; tlObs = null; render(); return true;
    case 'tlobs-fechar': tlObs = null; render(); return true;
    case 'tlobs-salvar': case 'tlobs-tirar': {
      const t = tlObs && tratosReg[tlObs.id]; if (!t) { tlObs = null; render(); return true; }
      if (d.act === 'tlobs-salvar' && tlObs.sel.includes('outro') && !tlObs.txt.trim()) { toast('Escreva o que aconteceu no "Outro".'); $('#tl-obs-txt')?.focus(); return true; }
      const novo = d.act === 'tlobs-tirar' ? '' : obsTextoL(tlObs), velho = { ...t };
      if (d.act === 'tlobs-salvar' && !novo) { toast('Marque o que aconteceu.'); return true; }
      if (novo === (t.obs || '')) { tlObs = null; render(); return true; }
      if (novo) t.obs = novo; else delete t.obs; t.obsEm = new Date().toISOString();
      if (!gravar(K_TRR, tratosReg)) { tratosReg[t.id] = velho; toast('NÃO SALVOU: o celular está sem espaço.'); return true; }
      tlEnviar([t]); tlObs = null; render(); toast(novo ? 'Observação salva ✓' : 'Observação apagada.'); return true;
    }
    case 'tl-outro': tl.outro = !tl.outro; render(); if (tl.outro) setTimeout(() => $('#tl-outro')?.focus(), 60); return true;
    case 'tl-salvar': {
      if (tl.outro && !separaNomes(tl.outroTxt).length) { toast('Escreva quem tratou.'); $('#tl-outro')?.focus(); return true; }
      if (!tlMudancas().length) { toast('Nada mudou.'); return true; }
      tl.conf = true; render(); $('#tl')?.scrollIntoView({ block: 'start' }); return true; }
    case 'tl-nao': tl.conf = false; render(); return true;
    case 'tl-sim': { const n2 = tlMudancas().length; if (!tlSalvar()) return true; const dd = tl.dia; tlAbrir(dd); render(); toast(`Tratos de ${dmR(dd)} salvos ✓ (${n2})`); return true; }
    case 'sb-outro-trat': sb.outroTrat = !sb.outroTrat; render(); if (sb.outroTrat) setTimeout(() => $('#sb-trat-outro')?.focus(), 50); return true;
    case 'sb-add-trat': { const v = ($('#sb-trat-outro')?.value || '').trim(); if (!v) { toast('Escreva o nome.'); return true; } const sel = String(sb.form.tratador || '').split('/').map(s => s.trim()).filter(Boolean); if (!sel.includes(v)) sel.push(v); sb.form.tratador = sel.join('/'); sb.outroTrat = false; sbRascunho(); render(); return true; }
    case 'sb-salvar': clearTimeout(tSb); if (!sbTemDados(sbLimpo(sb.form))) { toast('Preencha pelo menos um lote.'); return true; } if (faltaPB(sbLimpo(sb.form))) { toast(AVISO_PB); return true; } sb.conf = 'salvar'; render(); sbIrConf(); return true;
    case 'sb-salvar-sim': { const r = sbLimpo(sb.form); r.salvoEm = new Date().toISOString(); sobras[sb.dia] = r; delete sobRasc[sb.dia];
      if (!gravar(K_SOB, sobras)) { toast('NÃO SALVOU: o celular está sem espaço.'); return true; }
      gravar(K_SOBR, sobRasc); sb.form = null; render(); scrollTo(0, 0); toast('Sobras do dia salvas ✓'); return true; }
    case 'sb-alterar': sb.conf = 'alterar'; render(); sbIrConf(); return true;
    case 'sb-alterar-sim': sb.modo = 'editando'; sb.conf = null; render(); scrollTo(0, 0); toast('Pode alterar. No fim, toque em Salvar alteração.'); return true;
    case 'sb-salvar-alt': clearTimeout(tSb); if (faltaPB(sbLimpo(sb.form))) { toast(AVISO_PB); return true; }
      if (JSON.stringify(sbLimpoSem(sobras[sb.dia] || {})) === JSON.stringify(sbLimpoSem(sbLimpo(sb.form)))) { delete sobRasc[sb.dia]; gravar(K_SOBR, sobRasc); sb.form = null; render(); toast('Nada foi mudado.'); return true; }
      sb.conf = 'salvar-alt'; render(); sbIrConf(); return true;
    case 'sb-salvar-alt-sim': { const velho = sobras[sb.dia] || {}, r = sbLimpo(sb.form), agora = new Date().toISOString();
      r.salvoEm = velho.salvoEm || agora; r.alteradoEm = agora; r.alteracoes = [...(velho.alteracoes || []), { em: agora, antes: sbLimpoSem(velho) }].slice(-10);
      sobras[sb.dia] = r; delete sobRasc[sb.dia]; if (!gravar(K_SOB, sobras)) { toast('NÃO SALVOU: o celular está sem espaço.'); return true; }
      gravar(K_SOBR, sobRasc); sb.form = null; render(); scrollTo(0, 0); toast('Alteração salva ✓'); return true; }
    case 'sb-cancelar-alt': delete sobRasc[sb.dia]; gravar(K_SOBR, sobRasc); sb.form = null; render(); scrollTo(0, 0); toast('Alteração cancelada. Ficou como estava.'); return true;
    case 'sb-conf-nao': sb.conf = null; render(); return true;
    case 'sb-apagar': sb.conf = 'apagar'; render(); sbIrConf(); return true;
    case 'sb-apagar-sim': delete sobras[sb.dia]; delete sobRasc[sb.dia]; gravar(K_SOB, sobras); gravar(K_SOBR, sobRasc); sb.form = null; render(); toast('Dia apagado.'); return true;
    case 'sb-exp-share': case 'sb-exp-baixar': sbExportar(d.act === 'sb-exp-share', b); return true;
    case 'sb-imp-nao': sbImp = null; render(); return true;
    case 'rel-share': case 'rel-baixar': relPdf(d.act === 'rel-share', b); return true;
    case 'cu-share': case 'cu-baixar': cuPdf(d.act === 'cu-share', b); return true;
    case 're-share': case 're-baixar': rePdf(d.act === 're-share', b); return true;
    case 're-ver': reVer = !reVer; render(); return true;
    case 'cu-ver': cuVer = !cuVer; render(); return true;
    case 'cu-imp-nao': cuImp = null; render(); return true;
    case 'cu-imp-sim': { const p = { ...cuImp.novo, em: new Date().toISOString() }; delete p.padrao;
      if (!gravar(K_PRECOS, p)) { toast('NÃO SALVOU: o celular está sem espaço.'); return true; }
      cuImp = null; render(); toast('Preços atualizados ✓'); return true; }
    case 'sb-imp-sim': sbImportar(); return true;
  }
  return false;
}
function sbInput(e) { // devolve true se tratou a digitação
  const k = e.target.dataset.sb; if (!k || !sb.form) return false;
  if (k === 'obs') { sb.form.obs = e.target.value; sbRascunho(); return true; }
  const [lote, campo] = k.split('.'); const lt = LOTES_SOB.find(x => x.k === lote);
  sb.form.lotes[lote] = sb.form.lotes[lote] || {}; sb.form.lotes[lote][campo] = sbNum(e.target.value);
  const c = $('#sb-calc-' + lote); if (c && lt) c.outerHTML = sbCalcHtml(lt);
  sbRascunho(); return true;
}
async function sbExportar(compartilhar, botao) {
  const per = document.querySelector('#sb-per .chip[aria-pressed=true]')?.dataset.sbper || 'mes';
  const m = mesDe(hoje());
  const sel = Object.fromEntries(Object.entries(juntaTudo(sobras)).filter(([k, r]) => (per === 'tudo' || mesDe(k) === m) && sbTemDados(r)));
  if (!Object.keys(sel).length) { toast('Não há dias de sobras salvos nesse período.'); return; }
  botao.disabled = true; const txt = botao.textContent; botao.textContent = 'Gerando…';
  try {
    const { gerarSobras } = await import('./sobras-xlsx.js');
    const blob = await gerarSobras(sel, LOTES_SOB.map(lt => ({ k: lt.k, nome: lt.nome, kgcb: kgcbDe(lt) })));
    const nome = `Controle de sobras GTF ${hoje()}.xlsx`, arq = new File([blob], nome, { type: blob.type });
    if (compartilhar && navigator.canShare && navigator.canShare({ files: [arq] })) {
      try { await navigator.share({ files: [arq], title: 'Controle de sobras GTF' }); } catch (err) { if (err && err.name !== 'AbortError') throw err; }
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    }
  } catch (err) { console.error(err); toast('Não consegui gerar a planilha.'); }
  botao.disabled = false; botao.textContent = txt;
}

// ---------- importar as sobras que os tratadores mandam (app Trato → WhatsApp → aqui) ----------
let sbImp = null; // { tratador, dias, plano: [{ dia, novos: [], trocas: [], iguais: [] }] }
const nomeLt = k => ([...LOTES_SOB, ...LOTES_DIETA].find(x => x.k === k) || { nome: k }).nome;
const mesmoLote = (a, b) => ['real', 'consumo', 'tratado', 'sobra', 'vpos', 'vbaixa'].every(c => (a[c] ?? null) === (b[c] ?? null));
function sbPlano(dias) {
  return Object.keys(dias).sort().map(dia => {
    const cur = sobras[dia], p = { dia, novos: [], trocas: [], iguais: [], rasc: !!sobRasc[dia] };
    for (const [k, v] of Object.entries(dias[dia].lotes || {})) {
      if (v.sobra == null && v.tratado == null) continue; // lote sem pesagem não entra
      const c = cur && cur.lotes && cur.lotes[k];
      (!c ? p.novos : mesmoLote(c, v) ? p.iguais : p.trocas).push(k);
    }
    return p;
  }).filter(p => p.novos.length || p.trocas.length || p.iguais.length);
}
function trPlano(trs) { // tratos novos e os que foram cancelados depois
  const novos = [], cancel = [];
  const marca = t => [t.em, t.alteradoEm, t.obsEm, t.cancelado && t.cancelado.em].filter(Boolean).sort().pop() || '';
  const altera = [];
  for (const t of Object.values(trs || {})) { const c = tratosReg[t.id]; if (!c) novos.push(t); else if (t.cancelado && !c.cancelado) cancel.push(t); else if (marca(t) > marca(c)) altera.push(t); }
  return { novos, cancel, altera };
}
function sbImpHtml() {
  if (!sbImp) return `<div class="row" style="margin-bottom:12px"><label class="btn lin full imp-trat" for="sb-imp">${ic('importar')}Importar tratos e sobras de um tratador</label><input type="file" id="sb-imp" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden></div>`;
  const p = sbImp.plano, mudam = p.filter(x => x.novos.length || x.trocas.length), tp = sbImp.tr, temTr = tp.novos.length || tp.cancel.length || (tp.altera || []).length || novasSaidas(sbImp.baixas);
  const trTxt = temTr ? (() => { const c = tp.novos.filter(t => !t.cancelado).length, x = tp.cancel.length + tp.novos.filter(t => t.cancelado).length, a = (tp.altera || []).length;
    const nbx = novasSaidas(sbImp.baixas);
    return `${c || x || a ? `<li><span>Tratos</span><b>${[c ? `${c} confirmados` : '', x ? `${x} cancelados` : '', a ? `${a} com nº de vacas alterado` : ''].filter(Boolean).join(' · ')}</b></li>` : ''}${nbx ? `<li><span>Saídas do estoque</span><b>${nbx}</b></li>` : ''}`; })() : '';
  const dd = s => { const d = deIso(s); return `${d.getDate()}/${pad(d.getMonth() + 1)}`; };
  return `<div class="card conf" id="conf"><p class="conf-t">Sobras enviadas por ${esc(sbImp.tratador || 'tratador')}</p>
    ${mudam.length || temTr ? `<ul class="conf-l">${trTxt}${mudam.map(x => `<li><span>${dd(x.dia)}</span><b>${x.novos.length ? `entra ${x.novos.map(nomeLt).join(', ')}` : ''}${x.novos.length && x.trocas.length ? ' · ' : ''}${x.trocas.length ? `<s>troca</s> ${x.trocas.map(nomeLt).join(', ')}` : ''}${x.rasc ? '<br><small style="color:var(--warn)">você tem alteração não salva neste dia</small>' : ''}</b></li>`).join('')}</ul>
      ${p.some(x => x.trocas.length) ? `<p class="dica" style="margin:-6px 0 12px">"Troca" = você já tinha esse lote nesse dia com outros números. Fica o do tratador (o seu vai para o histórico).</p>` : ''}
      <div class="row"><button class="btn lin" data-act="sb-imp-nao">Cancelar</button><button class="btn pri" data-act="sb-imp-sim">Confirmar e juntar</button></div>`
    : `<p class="dica" style="margin:0 0 12px">Nada novo: tudo o que veio já está igual no seu app.</p><button class="btn lin full" data-act="sb-imp-nao">Fechar</button>`}</div>`;
}
// junta o que veio de um tratador (planilha do WhatsApp ou envio automático pela internet)
const novasSaidas = bxs => APP.id !== 'trato' ? 0 : Object.values(bxs || {}).filter(b => b.cancelado ? est.movs.some(m => m.id === 'tb_' + b.id) : !est.movs.some(m => m.id === 'tb_' + b.id)).length;
function acertarSemPeso() { // saída que chegou sem peso: quando o produto ganha o peso da bola/saco, a baixa passa a contar
  let mudou = false;
  for (const m of est.movs) if (m.semPeso) { const kg = bxKg(m.prod, m.qtd, m.un); if (kg != null) { m.kg = kg; delete m.semPeso; mudou = true; } }
  if (mudou) gravarEst();
}
function bxKg(prod, qtd, un) { // quilos da saída anotada pelo tratador (bola e saco pelo peso cadastrado no produto)
  if (!un || !(qtd > 0)) return null;
  if (un.t === 'kg') return qtd; if (un.t === 't') return qtd * 1000;
  const u = unDe(prod); return u && u.t === un.t && n(u.kg) > 0 ? qtd * n(u.kg) : null;
}
function juntarBaixas(bxs, t) { // saídas do estoque anotadas no celular do tratador viram baixa no estoque
  let nb = 0, mudou = false;
  for (const b of Object.values(bxs || {})) {
    const id = 'tb_' + b.id, i = est.movs.findIndex(m => m.id === id);
    if (b.cancelado) { if (i >= 0) { est.movs.splice(i, 1); mudou = true; nb++; } continue; }
    if (i >= 0) continue;
    const kg = bxKg(b.prod, b.qtd, b.un);
    est.movs.push({ id, prod: b.prod, tipo: 'baixa', motivo: b.motivo, ...(b.motivoTxt ? { motivoTxt: b.motivoTxt } : {}), data: b.dia, kg: kg ?? 0, qtd: b.qtd, un: b.un, ...(kg == null ? { semPeso: true } : {}), em: b.em, por: b.tratador || t, prodNome: b.prodNome, deTratador: true });
    mudou = true; nb++;
  }
  if (mudou && !gravarEst()) return -1;
  return nb;
}
function juntarTratador(imp, origem) {
  const agora = new Date().toISOString(), t = imp.tratador || 'tratador';
  let nd = 0, nt = 0;
  const nb = APP.id === 'trato' ? juntarBaixas(imp.baixas, t) : 0;
  if (nb < 0) return { erro: true, nd, nt };
  for (const tr of [...imp.tr.novos, ...imp.tr.cancel, ...(imp.tr.altera || [])]) { tratosReg[tr.id] = tr; nt++; }
  if (nt && !gravar(K_TRR, tratosReg)) return { erro: true, nd, nt };
  for (const x of imp.plano) {
    if (!x.novos.length && !x.trocas.length) continue;
    const vem = imp.dias[x.dia], velho = sobras[x.dia], r = velho ? JSON.parse(JSON.stringify(velho)) : { lotes: {} };
    for (const k of [...x.novos, ...x.trocas]) r.lotes[k] = { ...vem.lotes[k], por: t };
    const nomes = new Set(String(r.tratador || '').split('/').map(s => s.trim()).filter(Boolean)); nomes.add(t); r.tratador = [...nomes].join('/');
    if (vem.obs && !String(r.obs || '').includes(vem.obs)) r.obs = r.obs ? `${r.obs} · ${t}: ${vem.obs}` : `${t}: ${vem.obs}`;
    r.importado = [...(r.importado || []), { de: t, em: agora, ...(origem ? { por: origem } : {}) }].slice(-10);
    if (velho) { r.alteradoEm = agora; r.alteracoes = [...(velho.alteracoes || []), { em: agora, antes: sbLimpoSem(velho), origem: `${origem === 'internet' ? 'enviado pelo celular de' : 'importado de'} ${t}` }].slice(-10); }
    else r.salvoEm = agora;
    sobras[x.dia] = r; nd++;
  }
  if (nd && !gravar(K_SOB, sobras)) return { erro: true, nd, nt };
  return { nd, nt, nb };
}
const K_CAMPO = 'prod.campo.vistos.v1';
const REGRA_CAMPO = `    // Tratadores (app Trato GTF): login proprio de cada um, cadastrado pelo administrador no GTF Milk (Admin -> Tratadores).
    match /tratadores/{uid} {
      allow read: if admin() || (logado() && request.auth.uid == uid);
      allow write: if admin();
    }
    // O que os tratadores salvam: cada um so grava o que e dele e le so os tratos (historico de vacas). Os lideres de producao e estoque leem tudo e lancam tratos atrasados.
    match /trato_campo/{id} {
      function tratador() {
        return logado() && exists(/databases/$(database)/documents/tratadores/$(request.auth.uid))
          && get(/databases/$(database)/documents/tratadores/$(request.auth.uid)).data.ativo == true;
      }
      allow create: if (tratador() && request.resource.data.uid == request.auth.uid)
        || admin() || (lider() && perfil().get('podeProducao', false) == true);
      allow update: if (tratador() && resource.data.get('uid', '') == request.auth.uid && request.resource.data.uid == request.auth.uid)
        || admin() || (lider() && perfil().get('podeProducao', false) == true);
      allow read: if admin() || (lider() && perfil().get('podeProducao', false) == true)
        || (tratador() && resource.data.tipo == 'trato');
      allow delete: if admin();
    }`;
function chegouDoCampo(docs) { // envio automático dos celulares dos tratadores
  const mk = docs && docs.corte && docs.corte.corte; // o administrador começou do zero em outro celular
  if (mk && mk > ler(K_CORTE, '')) { gravar(K_CORTE, mk); if (aplicarCorte()) renderSeguro(); }
  const vistos = ler(K_CAMPO, {}), porT = {}, c = ler(K_CORTE, ''), velhos = [];
  for (const [id, x] of Object.entries(docs || {})) {
    if (!x || !x.d || vistos[id] === x.marca) continue;
    if (c && criadoCampo(x) < c) { vistos[id] = x.marca; velhos.push(id); continue; } // de antes do "Começar do zero": não entra

    const t = x.tratador || 'tratador', g = (porT[t] = porT[t] || { tratador: t, dias: {}, tratos: {}, ids: [] });
    if (x.tipo === 'trato' && x.d.id) g.tratos[x.d.id] = x.uid ? { ...x.d, uid: x.uid } : x.d; else if (x.tipo === 'sobra' && x.dia) g.dias[x.dia] = x.d; else if (x.tipo === 'baixa' && x.d.id) (g.baixas = g.baixas || {})[x.d.id] = x.d;
    g.ids.push([id, x.marca]);
  }
  const msgs = [];
  for (const g of Object.values(porT)) {
    const r = juntarTratador({ tratador: g.tratador, dias: g.dias, baixas: g.baixas, plano: sbPlano(g.dias), tr: trPlano(g.tratos) }, 'internet');
    if (r.erro) return;
    for (const [id, m] of g.ids) vistos[id] = m;
    if (r.nd || r.nt || r.nb) msgs.push(`${g.tratador}: ${[r.nt ? (r.nt === 1 ? '1 trato' : r.nt + ' tratos') : '', r.nd ? (r.nd === 1 ? 'sobras de 1 dia' : `sobras de ${r.nd} dias`) : '', r.nb ? (r.nb === 1 ? '1 saída do estoque' : r.nb + ' saídas do estoque') : ''].filter(Boolean).join(' e ')}`);
  }
  gravar(K_CAMPO, vistos); campoApagarDocs(velhos);
  if (msgs.length) { renderSeguro(); toast(`Chegou pela internet · ${msgs.join(' · ')} ✓`); }
}
function sbImportar() {
  const t = sbImp.tratador || 'tratador', { erro, nd, nt, nb: sbImp0nb } = juntarTratador(sbImp);
  if (erro) { toast('NÃO SALVOU: o celular está sem espaço.'); return; }
  sbImp = null; sb.form = null; render(); scrollTo(0, 0);
  const nb = sbImp0nb; toast(`${t}: ${[nd ? (nd === 1 ? '1 dia de sobras' : nd + ' dias de sobras') : '', nt ? (nt === 1 ? '1 trato' : nt + ' tratos') : '', nb ? (nb === 1 ? '1 saída do estoque' : nb + ' saídas do estoque') : ''].filter(Boolean).join(' e ')} ✓`);
}
async function sbLerArquivo(arq) {
  toast('Lendo a planilha do tratador…');
  try {
    const { lerSobras } = await import('./sobras-xlsx.js');
    const r = await lerSobras(arq);
    if (!Object.keys(r.dias).length && !Object.keys(r.tratos || {}).length && !Object.keys(r.baixas || {}).length) { toast('Essa planilha não tem sobras nem tratos.'); return; }
    sbImp = { ...r, plano: sbPlano(r.dias), tr: trPlano(r.tratos) }; render(); sbIrConf();
  } catch (err) { console.error(err); toast(err && err.message === 'nao-e-sobras' ? 'Essa não é uma planilha de sobras do app Trato.' : 'Não consegui ler essa planilha.'); }
}

// ---------- relatório de sobras (aba Trato → Relatório) ----------
const K_FAIXA = 'prod.sobras.faixa';
let rel = { per: 'mes', de: '', ate: '' };
const faixa = () => { const f = ler(K_FAIXA, null); return f && f.min >= 0 && f.max > f.min ? f : { min: 2, max: 5 }; };
function relPeriodo() {
  const h = hoje();
  if (rel.per === 'passado') { const m = mesMais(mesDe(h), -1); return [m + '-01', `${m}-${pad(diasDoMes(m))}`]; }
  if (rel.per === '7') return [maisDias(h, -6), h];
  if (rel.per === 'outro') { let de = rel.de || mesDe(h) + '-01', ate = rel.ate || h; if (ate > h) ate = h; if (de > ate) [de, ate] = [ate, de]; return [de, ate]; }
  return [mesDe(h) + '-01', h];
}
const corPct = (p, fx) => p == null ? '' : p > fx.max ? 'alto' : p < fx.min ? 'baixo' : 'bom';
function barrasSvg(l, R) {
  const n = R.dias.length, W = 300, H = 64, bw = W / n, topo = Math.max(R.faixa.max * 1.6, l.maxPct * 1.08, 4), y = v => H - (Math.min(v, topo) / topo) * H;
  const band = `<rect x="0" y="${y(R.faixa.max)}" width="${W}" height="${y(R.faixa.min) - y(R.faixa.max)}" class="rb-faixa"/>`;
  const bars = l.serie.map((s, i) => s.pct == null ? '' : `<rect x="${(i * bw + bw * .16).toFixed(1)}" y="${y(s.pct).toFixed(1)}" width="${(bw * .68).toFixed(1)}" height="${Math.max(1.5, H - y(s.pct)).toFixed(1)}" rx="${Math.min(2, bw * .25).toFixed(1)}" class="rb-${corPct(s.pct, R.faixa)}"><title>${dmR(s.dia)}: ${f1(s.pct)}% (${f0(s.sobra)} kg)</title></rect>`).join('');
  const passo = n > 20 ? 5 : n > 10 ? 2 : 1;
  const eixo = R.dias.map((d, i) => i % passo === 0 || i === n - 1 ? `<text x="${(i * bw + bw / 2).toFixed(1)}" y="${H + 11}" text-anchor="middle">${+d.slice(8)}</text>` : '').join('');
  return `<svg class="rel-barras" viewBox="0 -2 ${W} ${H + 15}" role="img" aria-label="Sobra % por dia de ${l.nome}">${band}<line x1="0" x2="${W}" y1="${H}" y2="${H}" class="rb-base"/>${bars}${eixo}</svg>`;
}
function telaRelatorio() {
  const [de, ate] = relPeriodo(), fx = faixa(), R = calcRel(juntaTudo(sobras), LOTES_SOB, de, ate, fx, { tratos: tratosReg, tab: tabelaTrato(), hoje: hoje() });
  const temDados = R.porLote.some(l => l.dias), BX = APP.id === 'trato' ? baixasPeriodo(de, ate) : { itens: [], grupos: [] };
  const chip = (v, t) => `<button class="chip" data-relper="${v}" aria-pressed="${rel.per === v}">${t}</button>`;
  const qs = Object.entries(R.quem).sort((a, b) => b[1].dias - a[1].dias);
  return `
  <section class="card">${tit('grafico', 'Relatório de sobras')}
    <div class="chips">${chip('mes', 'Este mês')}${chip('passado', 'Mês passado')}${chip('7', 'Últimos 7 dias')}${chip('outro', 'Outro período')}</div>
    ${rel.per === 'outro' ? `<div class="grid2" style="margin-top:10px"><div class="f"><label for="rel-de">De</label><input type="date" class="txt data" id="rel-de" value="${de}" max="${hoje()}"></div><div class="f"><label for="rel-ate">Até</label><input type="date" class="txt data" id="rel-ate" value="${ate}" max="${hoje()}"></div></div>` : ''}
    <p class="dica">${dmR(de)} a ${dmR(ate)} · ${R.dias.length} dias · ${R.dias.length - R.semNada.length} com sobra anotada</p>
    <div class="faixa-in"><span>Faixa boa de sobra</span><input class="num" id="rel-min" inputmode="decimal" value="${String(fx.min).replace('.', ',')}" aria-label="Mínimo"><span>% a</span><input class="num" id="rel-max" inputmode="decimal" value="${String(fx.max).replace('.', ',')}" aria-label="Máximo"><span>%</span></div>
    <p class="dica" style="margin-top:4px">Combine a faixa com o Paulo. Abaixo dela as vacas podem estar ficando sem comida. Acima, é comida sobrando no cocho.</p>
  </section>
  ${APP.id === 'trato' ? telaCustos(de, ate) + telaRelEstoque(de, ate) + telaVacasDia(de, ate) : ''}
  ${!temDados ? `<section class="card"><p class="dica" style="margin:0">Nenhuma sobra anotada nesse período.</p></section>` : `
  <div class="rel-lotes">${R.porLote.map(l => `<section class="card rel-lote">
    <div class="rel-cab"><b>${l.nome}</b><span class="rel-pct ${corPct(l.pct, fx)}">${l.pct == null ? '—' : f1(l.pct) + '%'}</span></div>
    <p class="dica" style="margin:0 0 6px">${l.dias ? `${l.dias} ${l.dias === 1 ? 'dia' : 'dias'} · ${f0(l.sobraKg)} kg de sobra${l.erro != null ? ` · erro de carga ${l.erro > 0 ? '+' : ''}${f1(l.erro)}%` : ''}` : 'Sem anotação no período'}</p>
    ${l.dias ? barrasSvg(l, R) : ''}
    ${l.acima.length || l.abaixo.length ? `<p class="rel-fora">${l.acima.length ? `<span class="alto">${l.acima.length} acima</span>` : ''}${l.abaixo.length ? `<span class="baixo">${l.abaixo.length} abaixo</span>` : ''}</p>` : ''}
  </section>`).join('')}</div>
  <p class="rel-leg"><span class="bom"></span>dentro da faixa <span class="baixo"></span>abaixo <span class="alto"></span>acima <span class="faixa"></span>faixa boa</p>
  <section class="card">${tit('ocorr', 'Pontos de atenção')}
    ${R.alertas.length ? `<ul class="rel-al">${R.alertas.map(a => `<li class="${a.t}">${esc(a.txt)}</li>`).join('')}</ul>` : `<p class="dica" style="margin:0">Tudo dentro da faixa no período.</p>`}
  </section>
  ${R.tratos && R.tratos.length ? `<section class="card">${tit('cocho', 'Tratos confirmados')}
    <table class="tab"><thead><tr><th>Lote</th><th>Confirmados</th><th>Faltaram</th></tr></thead><tbody>
    ${R.tratos.map(t => `<tr><td>${esc(t.nome)}</td><td>${t.conf} de ${t.esp}</td><td class="b" style="${t.esp - t.conf ? 'color:#C62828' : ''}">${t.esp - t.conf || '—'}</td></tr>`).join('')}</tbody></table>
    <p class="dica">Conta desde o primeiro trato confirmado no app dos tratadores, até ontem. Alta e Primíparas: 2 tratos por dia, como na planilha do Paulo.</p>
    ${R.mudancas && R.mudancas.length ? `<p class="mut" style="font-weight:700;margin:12px 0 4px">Alterado depois de salvar</p><ul class="est-movs rel-bx">${R.mudancas.map(m => `<li><span>${dmR(m.dia)}</span><span>${esc(m.lote)} · ${esc(m.turno)}: <b>${esc(m.txt)}</b>${m.tratador ? ` · ${esc(m.tratador)}` : ''} <small class="mut">às ${new Date(m.em).toTimeString().slice(0, 5)}</small></span></li>`).join('')}</ul>` : ''}</section>` : ''}
  <section class="card">${tit('tratador', 'Quem anotou')}
    <table class="tab"><thead><tr><th>Tratador</th><th>Dias</th><th>Lotes pesados</th></tr></thead><tbody>
    ${qs.map(([nm, q]) => `<tr><td>${esc(nm)}</td><td>${q.dias}</td><td>${q.lotes}</td></tr>`).join('')}</tbody></table>
    ${R.semNada.length ? `<p class="dica">Sem anotação: ${R.semNada.map(dmR).join(', ')}</p>` : ''}
  </section>`}
  ${APP.id === 'trato' ? `<section class="card">${tit('estoque', 'Baixas do estoque')}
    ${BX.itens.length ? `<table class="tab"><thead><tr><th>Produto</th><th>Motivo</th><th>Quanto</th></tr></thead><tbody>
    ${BX.grupos.map(g => `<tr><td>${esc(g.prod)}</td><td><span class="bx ${g.mot === 'estragou' ? 'estr' : g.mot === 'bezerras' ? 'bez' : ''}">${esc(g.motivo)}</span>${g.vezes > 1 ? ` <small class="mut">${g.vezes}×</small>` : ''}</td><td class="b">${esc(g.qtd)}</td></tr>`).join('')}</tbody></table>
    <ul class="est-movs rel-bx">${BX.itens.map(i => `<li><span>${dmR(i.data)}</span><span>${esc(i.prod)} · <span class="bx ${i.mot === 'estragou' ? 'estr' : i.mot === 'bezerras' ? 'bez' : ''}">${esc(i.motivo)}</span> <b>${esc(i.qtd)}</b>${i.obs ? ` · ${esc(i.obs)}` : ''}</span></li>`).join('')}</ul>` : `<p class="dica" style="margin:0">Nenhuma baixa fora do trato nesse período.</p>`}
    <p class="dica">O que estragou, foi para as bezerras ou saiu por outro motivo. Para dar baixa: Estoque → toque no produto → Dar baixa.</p>
  </section>` : ''}
  <section class="card">${tit('planilha', 'Mandar o relatório')}
    <p class="dica" style="margin:0 0 10px">PDF com o resumo por lote, o gráfico de cada dia, os pontos de atenção, quem anotou${APP.id === 'trato' ? ' e as baixas do estoque' : ''}. Bom para mandar ao Paulo.</p>
    <div class="row">${navigator.canShare ? `<button class="btn pri" data-act="rel-share" ${temDados || BX.itens.length ? '' : 'disabled'}>Enviar PDF</button>` : ''}<button class="btn ${navigator.canShare ? 'lin' : 'pri'}" data-act="rel-baixar" ${temDados || BX.itens.length ? '' : 'disabled'}>Baixar PDF</button></div>
  </section>
  ${APP.id === 'trato' && nuvem.email === ADMIN ? zrHtml() : ''}`;
}
// ---------- custo da alimentação (só no app dos líderes) ----------
// Preço de cada ingrediente (R$/kg) da "dieta aberta" do Paulo × o que os lotes comeram (tratos confirmados; sem trato confirmado, vacas × dieta)
const K_PRECOS = 'prod.precos.v1';
let cuImp = null, cuVer = false;
function precos() { const p = ler(K_PRECOS, null); return p && p.itens && (p.em || '') >= (PRECOS_PADRAO.em || '') ? p : PRECOS_PADRAO; } // a mais nova vale: a planilha importada aqui ou a que veio com o app
function custoVacaDia(l) {
  const P = precos().itens; let rs = 0; const falta = [];
  for (const i of l.itens) { const id = normNome(i.nome); if (id === 'agua') continue; if (P[id] == null) falta.push(i.nome.trim()); else rs += i.kg * P[id]; }
  return { rs, falta };
}
function custosPeriodo(de, ate) {
  const C = calcCustos({ tab: tabelaTrato(), M: motorEst(), precos: precos(), de, ate, hoje: hoje(), sobras: abreTudo(sobras), lotesSob: LOTES_DIETA, movs: est.movs, leite: d => (dias[d] ? contas(dias[d]).L : null) });
  C.porLote.forEach(x => { x.nome = nomeLote(x.l); });
  return C;
}
const nomeProd = id => (listaProdutos().find(p => p.id === id) || {}).nome || '';
const pct0 = v => v.toLocaleString('pt-BR', { maximumFractionDigits: v < 10 ? 1 : 0 });
const dataBr = iso => (iso ? iso.split('-').reverse().join('/') : '');
function telaCustos(de, ate) {
  const C = custosPeriodo(de, ate), P = C.precos, lts = C.porLote.filter(x => x.diasCom);
  const pctL = C.rsLitro != null && P.leite ? (C.rsLitro / P.leite) * 100 : null;
  const perdas = [['Sobras de cocho', C.sobraKg, C.sobraRs], ['Estragou', C.baixas.estragou.kg, C.baixas.estragou.rs], ['Foi para as bezerras', C.baixas.bezerras.kg, C.baixas.bezerras.rs], ['Outros motivos', C.baixas.outro.kg, C.baixas.outro.rs]].filter(x => x[1] > 0);
  const est1 = lts.some(x => x.estimados);
  return `<section class="card" id="custos">${tit('dinheiro', 'Custo da alimentação')}
    <div class="kpis cu-kpis">
      <div class="kpi dest"><small>Total no período</small><b>${R$0(C.total)}</b></div>
      <div class="kpi"><small>Por vaca por dia</small><b>${R$(C.rsVacaDia)}</b></div>
      <div class="kpi"><small>Por dia${C.diasTrato && C.diasTrato < C.dias ? ` (${C.diasTrato} ${C.diasTrato === 1 ? 'dia' : 'dias'} com trato)` : ''}</small><b>${R$0(C.rsDia)}</b></div>
      ${C.litros ? `<div class="kpi"><small>Por litro de leite${C.diasLeite < C.dias ? ' *' : ''}</small><b>${R$(C.rsLitro)}</b>${pctL != null ? `<i>${pct0(pctL)}% do preço do leite</i>` : ''}</div>` : ''}
    </div>
    <table class="tab"><thead><tr><th>Lote</th><th>Vacas</th><th>R$/vaca/dia</th><th>Total</th></tr></thead><tbody>
    ${lts.map(x => `<tr><td>${esc(x.nome)}</td><td>${f0(x.vacasMed)}</td><td>${R$(x.rsVaca)}</td><td class="b">${R$0(x.rs)}</td></tr>`).join('')}
    <tr class="tot"><td>Total</td><td>${f0(lts.reduce((t, x) => t + (x.vacasMed || 0), 0))}</td><td>${R$(C.rsVacaDia)}</td><td class="b">${R$0(C.total)}</td></tr></tbody></table>
    <p class="dica">${C.total ? `Só entram os tratos salvos: ${lts.reduce((t, x) => t + x.diasCom, 0)} ${lts.reduce((t, x) => t + x.diasCom, 0) === 1 ? 'dia de lote' : 'dias de lote'} no período.` : 'Nenhum trato salvo no período: o custo entra quando os tratos forem salvos pelos tratadores ou lançados em Sobras → Tratos do dia.'}</p>
    ${C.litros && C.diasLeite < C.dias ? `<p class="dica">* Por litro: só os ${C.diasLeite} ${C.diasLeite === 1 ? 'dia' : 'dias'} com todos os lotes tratados e o leite lançado.</p>` : ''}
    <details class="cu-det"><summary>Por ingrediente</summary>
      <table class="tab"><thead><tr><th>Ingrediente</th><th>Quilos</th><th>Total</th><th>%</th></tr></thead><tbody>
      ${C.porProd.map(o => `<tr><td>${esc(nomeProd(o.id) || o.nome)}</td><td>${f0(o.kg)}</td><td class="b">${P.itens[o.id] == null && !(o.rs > 0) ? '<span class="cu-sem">sem preço</span>' : R$0(o.rs)}</td><td>${C.total && (P.itens[o.id] != null || o.rs > 0) ? pct0((o.rs / C.total) * 100) + '%' : '—'}</td></tr>`).join('')}</tbody></table>
    </details>
    ${perdas.length ? `<p class="mut" style="font-weight:700;margin:14px 0 4px">Comida que não foi para as vacas</p>
    <table class="tab"><tbody>${perdas.map(x => `<tr><td>${x[0]}</td><td>${f0(x[1])} kg</td><td class="b">${R$0(x[2])}</td></tr>`).join('')}</tbody></table>
    <p class="dica">Sobras: kg pesado × custo por kg da dieta do lote. Baixas: quilos × preço do produto.</p>` : ''}
    ${C.semPreco.length ? `<p class="dica cu-sem">Sem preço na planilha (não entram no custo): ${esc(C.semPreco.map(id => nomeProd(id) || id).join(', '))}.</p>` : ''}
    <div class="row" style="margin-top:12px">${navigator.canShare ? `<button class="btn pri" data-act="cu-share">PDF dos custos</button>` : ''}<button class="btn ${navigator.canShare ? 'lin' : 'pri'}" data-act="cu-baixar">${navigator.canShare ? 'Baixar PDF' : 'PDF dos custos'}</button></div>
    <div class="cu-precos">
      <p class="dica" style="margin:0">Preços: <b>planilha do Paulo de ${dataBr(P.data)}</b>${P.leite ? ` · leite a ${R$(P.leite)}/L` : ''}. <button class="lnk" data-act="cu-ver">${cuVer ? 'Esconder preços' : 'Ver preços'}</button></p>
      ${cuVer ? `<table class="tab" style="margin-top:8px"><thead><tr><th>Ingrediente</th><th>R$/kg</th></tr></thead><tbody>${Object.keys(P.itens).map(id => `<tr><td>${esc(P.nomes && P.nomes[id] ? P.nomes[id] : id)}</td><td>${R$(P.itens[id])}</td></tr>`).join('')}</tbody></table>` : ''}
      ${cuImp ? cuImpHtml() : `<label class="btn lin full imp-trat" for="cu-imp" style="margin-top:10px">${ic('importar')}Atualizar preços (planilha nova do Paulo)</label><input type="file" id="cu-imp" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden>`}
    </div>
  </section>`;
}
function cuImpHtml() {
  const n = cuImp.novo, v = precos(), ids = [...new Set([...Object.keys(v.itens), ...Object.keys(n.itens)])];
  const mud = ids.filter(id => v.itens[id] !== n.itens[id]);
  return `<div class="conf cu-conf" id="cu-conf"><p style="margin:0 0 6px"><b>Usar os preços desta planilha?</b></p>
    <p class="dica" style="margin:0 0 8px">${esc(n.arquivo)} · aba ${esc(n.aba)}${n.data ? ` (${dataBr(n.data)})` : ''}</p>
    ${mud.length ? `<table class="tab"><thead><tr><th>Ingrediente</th><th>Antes</th><th>Agora</th></tr></thead><tbody>${mud.map(id => `<tr><td>${esc((n.nomes && n.nomes[id]) || (v.nomes && v.nomes[id]) || id)}</td><td>${v.itens[id] == null ? '—' : R$(v.itens[id])}</td><td class="b">${n.itens[id] == null ? '—' : R$(n.itens[id])}</td></tr>`).join('')}</tbody></table>` : `<p class="dica">Os preços são iguais aos de agora.</p>`}
    ${n.leite && n.leite !== v.leite ? `<p class="dica">Preço do leite: ${v.leite ? R$(v.leite) : '—'} → <b>${R$(n.leite)}</b></p>` : ''}
    <p class="dica">A dieta (quilos por vaca) não muda: só os preços.</p>
    <div class="row" style="margin-top:10px"><button class="btn pri" data-act="cu-imp-sim">Usar estes preços</button><button class="btn lin" data-act="cu-imp-nao">Cancelar</button></div></div>`;
}
async function cuLerArquivo(arq) {
  toast('Lendo a planilha…');
  try {
    const { lerPrecos } = await import('./custos.js');
    const novo = await lerPrecos(arq);
    if (!Object.keys(novo.itens).length) { toast('Não achei preços nessa planilha.'); return; }
    if (!novo.data) novo.data = hoje();
    cuImp = { novo }; render(); setTimeout(() => $('#cu-conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
  } catch (err) { console.error(err); toast(err && err.message === 'nao-e-dieta' ? 'Essa não é a planilha da dieta aberta do Paulo.' : 'Não consegui ler essa planilha.'); }
}
// ---------- relatório do estoque: cargas que chegaram (quanto pagou e quando), gasto no trato e estoque de hoje ----------
const rsCarga = m => { const pr = m.preco; if (!pr || !(pr.valor > 0)) return null; if (pr.por === 'total') return pr.valor; return pr.rsKg != null ? pr.rsKg * m.kg : null; };
function relEstoque(de, ate) {
  const P = listaProdutos(), h = hoje(), M = motorEst();
  const nomeP = id => (P.find(p => p.id === id) || {}).nome || (est.produtos[id] && est.produtos[id].nome) || id;
  const cargas = est.movs.filter(m => m.tipo === 'entrada' && m.data >= de && m.data <= ate).sort((x, y) => (x.data + x.em < y.data + y.em ? -1 : 1))
    .map(m => ({ data: m.data, prod: m.prod, nome: nomeP(m.prod), kg: m.kg, qtd: qtdTxt(m), preco: m.preco || null, rs: rsCarga(m), obs: m.obs || '', por: m.por || '' }));
  const porProd = P.map(p => {
    const cs = cargas.filter(c => c.prod === p.id), comP = cs.filter(c => c.rs != null);
    let gasto = 0; for (let d = de; d <= ate && d <= h; d = maisDias(d, 1)) gasto += M.consumoDia(p, d);
    const sd = saldo(p, est.movs, M, h), rs = comP.reduce((t, c) => t + c.rs, 0), kgP = comP.reduce((t, c) => t + c.kg, 0);
    return { id: p.id, nome: p.nome, chegou: cs.reduce((t, c) => t + c.kg, 0), cargas: cs.length, rs: comP.length ? rs : null, rsKg: kgP ? rs / kgP : null, gasto, hoje: sd ? Math.max(0, sd.kg) : null };
  }).filter(x => x.chegou || x.gasto > 0.5 || x.hoje != null);
  const total = cargas.reduce((t, c) => t + (c.rs || 0), 0);
  return { de, ate, cargas, porProd, total, semPreco: cargas.filter(c => c.rs == null).length };
}
let reVer = false;
function telaRelEstoque(de, ate) {
  const E = relEstoque(de, ate);
  return `<section class="card" id="rel-est">${tit('estoque', 'Estoque e compras')}
    <div class="kpis cu-kpis">
      <div class="kpi dest"><small>Pago nas cargas</small><b>${R$0(E.total)}</b>${E.semPreco ? `<i>${E.semPreco} ${E.semPreco === 1 ? 'carga' : 'cargas'} sem preço</i>` : ''}</div>
      <div class="kpi"><small>Cargas que chegaram</small><b>${E.cargas.length}</b></div>
      <div class="kpi"><small>Quilos que chegaram</small><b>${f0(E.cargas.reduce((t, c) => t + c.kg, 0))} kg</b></div>
    </div>
    ${E.cargas.length ? `<p class="mut" style="font-weight:700;margin:12px 0 4px">Cargas que chegaram</p>
    <div class="tab-x"><table class="tab"><thead><tr><th>Dia</th><th>Produto</th><th>Quanto</th><th>Preço</th><th>Pago</th></tr></thead><tbody>
    ${(reVer ? E.cargas : E.cargas.slice(-12)).map(c => `<tr><td>${dmR(c.data)}</td><td>${esc(c.nome)}${c.obs ? `<br><small class="mut">${esc(c.obs)}</small>` : ''}</td><td>${esc(c.qtd)}</td><td style="font-size:12.5px">${c.preco ? esc(precoTxt(c.preco)) : '<span class="cu-sem">sem preço</span>'}</td><td class="b">${c.rs != null ? R$0(c.rs) : '—'}</td></tr>`).join('')}
    <tr class="tot"><td colspan="4">Total pago</td><td class="b">${R$0(E.total)}</td></tr></tbody></table></div>
    ${E.cargas.length > 12 ? `<button class="btn lin full" style="margin-top:8px" data-act="re-ver">${reVer ? 'Mostrar só as últimas' : `Ver todas as ${E.cargas.length} cargas`}</button>` : ''}` : '<p class="dica">Nenhuma carga registrada nesse período. Registre em Estoque → toque no silo → Chegou.</p>'}
    ${E.porProd.length ? `<p class="mut" style="font-weight:700;margin:14px 0 4px">Por produto</p>
    <div class="tab-x"><table class="tab"><thead><tr><th>Produto</th><th>Chegou</th><th>Pago (R$/kg)</th><th>Gasto no trato</th><th>Tem hoje</th></tr></thead><tbody>
    ${E.porProd.map(x => `<tr><td>${esc(x.nome)}</td><td>${x.chegou ? f0(x.chegou) + ' kg' : '—'}</td><td>${x.rs != null ? `${R$0(x.rs)}<br><small class="mut">${R$(x.rsKg)}/kg</small>` : '—'}</td><td>${x.gasto > 0.5 ? f0(x.gasto) + ' kg' : '—'}</td><td class="b">${x.hoje != null ? f0(x.hoje) + ' kg' : '—'}</td></tr>`).join('')}</tbody></table></div>
    <p class="dica">Gasto no trato: só os tratos lançados no período. Tem hoje: pela conta do app agora.</p>` : ''}
    <div class="row" style="margin-top:12px">${navigator.canShare ? `<button class="btn pri" data-act="re-share">PDF do estoque</button>` : ''}<button class="btn ${navigator.canShare ? 'lin' : 'pri'}" data-act="re-baixar">${navigator.canShare ? 'Baixar PDF' : 'PDF do estoque'}</button></div>
  </section>`;
}
async function rePdf(compartilhar, botao) {
  const [de, ate] = relPeriodo(), E = relEstoque(de, ate);
  botao.disabled = true; const txt = botao.textContent; botao.textContent = 'Gerando…';
  try {
    const { pdfEstoque } = await import('./custos.js');
    const blob = await pdfEstoque(E, APP.nome, precoTxt), nome = `Estoque e compras GTF ${dmR(de).replace('/', '-')} a ${dmR(ate).replace('/', '-')}.pdf`, arq = new File([blob], nome, { type: 'application/pdf' });
    if (compartilhar && navigator.canShare && navigator.canShare({ files: [arq] })) {
      try { await navigator.share({ files: [arq], title: 'Estoque e compras GTF' }); } catch (err) { if (err && err.name !== 'AbortError') throw err; }
    } else {
      const el = document.createElement('a'); el.href = URL.createObjectURL(blob); el.download = nome; document.body.appendChild(el); el.click();
      setTimeout(() => { URL.revokeObjectURL(el.href); el.remove(); }, 4000);
    }
  } catch (err) { console.error(err); toast('Não consegui gerar o PDF.'); }
  botao.disabled = false; botao.textContent = txt;
}
async function cuPdf(compartilhar, botao) {
  const [de, ate] = relPeriodo(), C = custosPeriodo(de, ate);
  botao.disabled = true; const txt = botao.textContent; botao.textContent = 'Gerando…';
  try {
    const { pdfCustos } = await import('./custos.js');
    const blob = await pdfCustos(C, APP.nome), nome = `Custo da alimentação GTF ${dmR(de).replace('/', '-')} a ${dmR(ate).replace('/', '-')}.pdf`, arq = new File([blob], nome, { type: 'application/pdf' });
    if (compartilhar && navigator.canShare && navigator.canShare({ files: [arq] })) {
      try { await navigator.share({ files: [arq], title: 'Custo da alimentação GTF' }); } catch (err) { if (err && err.name !== 'AbortError') throw err; }
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    }
  } catch (err) { console.error(err); toast('Não consegui gerar o PDF.'); }
  botao.disabled = false; botao.textContent = txt;
}
// vacas tratadas por dia (o mesmo quadro que os tratadores veem no celular)
let hvAberto = '';
function telaVacasDia(de, ate) {
  const dias = []; for (let d = ate; d >= de; d = maisDias(d, -1)) dias.push(d);
  const linhas = vacasPorDia(tratosReg, tabelaTrato().lotes, dias);
  if (!linhas.some(r => r.algum)) return '';
  return `<section class="card">${tit('cocho', 'Vacas tratadas por dia')}
    <p class="dica" style="margin:0 0 10px">O que os tratadores salvaram em cada trato. Os tratadores veem este mesmo quadro no celular.</p>
    ${tabelaVacasHtml(linhas, { aberto: hvAberto, hoje: hoje() })}</section>`;
}
// ---------- começar do zero (só o administrador) ----------
// Apaga tudo o que foi lançado até agora (tratos, sobras, saídas e o estoque: contagens e entradas), no banco e em todos os celulares.
// Fica gravado o "corte" (data e hora): o que foi criado antes dele não volta, nem de celular que estava sem internet.
// Ficam: produção de leite, tratadores, dieta, preços e a lista de produtos do estoque.
let zr = null; // { conf, busy }
function zrConta() {
  const movs = est.movs || [];
  return { tratos: Object.keys(tratosReg).length, sobras: Object.keys(sobras).length, saidas: movs.filter(m => m.tipo === 'baixa').length, estoque: movs.filter(m => m.tipo !== 'baixa').length };
}
const zrPronto = () => nuvem.email === ADMIN && nuvem.estado === 'ok' && nuvem.campo === 'ok';
function zrHtml() {
  const c = ler(K_CORTE, ''), quando = c ? new Date(c) : null;
  const feito = quando ? `<p class="dica" style="margin:0 0 10px">Zerado em <b>${quando.getDate()}/${pad(quando.getMonth() + 1)} às ${pad(quando.getHours())}:${pad(quando.getMinutes())}</b>. O que foi lançado antes disso não conta mais e não volta de nenhum celular.</p>` : '';
  if (!zr) return `<section class="card" id="zr">${tit('ocorr', 'Começar do zero')}${feito}
    <p class="dica" style="margin:0 0 10px">Apaga os testes: tratos, sobras, saídas de feno e pré-secado, contagens e entradas do estoque. Só o administrador vê isto.</p>
    <button class="btn lin full" data-act="zr-abrir">Começar do zero…</button></section>`;
  const k = zrConta(), tot = k.tratos + k.sobras + k.saidas + k.estoque, pr = zrPronto();
  const li = (t, v) => `<li><span>${t}</span><b>${v}</b></li>`;
  return `<section class="card" id="zr">${tit('ocorr', 'Começar do zero')}${feito}
    <p class="dica" style="margin:0 0 8px">Vai apagar <b>tudo o que foi lançado até agora</b>:</p>
    <ul class="conf-l">${li('Tratos', k.tratos)}${li('Sobras', k.sobras === 1 ? '1 dia' : k.sobras + ' dias')}${li('Saídas de feno e pré-secado', k.saidas)}${li('Contagens e entradas do estoque', k.estoque)}</ul>
    <p class="dica">Sai deste app, do app da Ana e do Fahdo, do banco da fazenda e dos celulares dos tratadores. <b>Ficam:</b> produção de leite, tratadores, dieta, preços e a lista de produtos do estoque.<br>Depois, faça uma <b>contagem nova</b> de cada produto no Estoque.</p>
    ${!pr ? `<p class="dica" style="color:var(--danger)"><b>Precisa estar com internet e ligado ao banco da fazenda.</b> Espere a bolinha verde em Conta e tente de novo.</p>` : ''}
    ${zr.conf ? `<div class="conf" style="padding:12px;border-radius:14px;margin-top:10px"><p style="margin:0 0 8px"><b>Apagar tudo isso para sempre?</b></p>
      <p class="dica" style="margin:0 0 10px">Não dá para desfazer.</p>
      <div class="row"><button class="btn perigo" data-act="zr-sim" ${zr.busy ? 'disabled' : ''}>${zr.busy ? 'Apagando…' : 'Sim, apagar tudo'}</button><button class="btn lin" data-act="zr-nao" ${zr.busy ? 'disabled' : ''}>Cancelar</button></div></div>`
    : `<div class="row" style="margin-top:10px"><button class="btn perigo" data-act="zr-ok" ${pr ? '' : 'disabled'}>Apagar ${tot ? tot + ' ' : ''}registros</button><button class="btn lin" data-act="zr-fechar">Fechar</button></div>`}</section>`;
}
async function zrZerar() {
  if (!zr || zr.busy || !zrPronto()) return;
  zr.busy = true; render();
  const corte = new Date().toISOString();
  if (!gravar(K_CORTE, corte)) { zr.busy = false; render(); toast('NÃO SALVOU: o celular está sem espaço.'); return; }
  sobRasc = {}; gravar(K_SOBR, sobRasc); tl = null; tlAberto = false;
  aplicarCorte();
  const r = await campoZerar(corte, criadoCampo);
  zr = null; render(); scrollTo(0, 0);
  toast(r.ok ? 'Pronto: começou do zero ✓' : r.erro === 'prazo' ? 'Apagado aqui. O banco ainda não respondeu: deixe o app aberto com internet.' : 'Apagado aqui, mas não consegui apagar dos celulares dos tratadores. Tente de novo.');
  if (!r.ok && r.erro !== 'prazo') zr = { conf: false, busy: false };
}
async function relPdf(compartilhar, botao) {
  const [de, ate] = relPeriodo(), R = calcRel(juntaTudo(sobras), LOTES_SOB, de, ate, faixa(), { tratos: tratosReg, tab: tabelaTrato(), hoje: hoje() });
  R.app = APP.nome; if (APP.id === 'trato') R.baixas = baixasPeriodo(de, ate);
  botao.disabled = true; const txt = botao.textContent; botao.textContent = 'Gerando…';
  try {
    const { pdfRel } = await import('./relatorio-sobras.js');
    const blob = await pdfRel(R), nome = `Relatório de sobras GTF ${dmR(de).replace('/', '-')} a ${dmR(ate).replace('/', '-')}.pdf`, arq = new File([blob], nome, { type: 'application/pdf' });
    if (compartilhar && navigator.canShare && navigator.canShare({ files: [arq] })) {
      try { await navigator.share({ files: [arq], title: 'Relatório de sobras GTF' }); } catch (err) { if (err && err.name !== 'AbortError') throw err; }
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    }
  } catch (err) { console.error(err); toast('Não consegui gerar o PDF.'); }
  botao.disabled = false; botao.textContent = txt;
}

function telaTratoAbas() {
  const aba = ler(K_TABA, 'dieta');
  return `<div class="seg" role="tablist"><button data-act="trato-aba" data-aba="dieta" aria-pressed="${aba !== 'sobras' && aba !== 'relatorio'}">Dieta</button><button data-act="trato-aba" data-aba="sobras" aria-pressed="${aba === 'sobras'}">Sobras do dia</button><button data-act="trato-aba" data-aba="relatorio" aria-pressed="${aba === 'relatorio'}">Relatório</button></div>
  ${aba === 'sobras' ? telaSobras() : aba === 'relatorio' ? telaRelatorio() : telaTrato()}`;
}
// ---------- estoque dos produtos da dieta (só no app do Ivonei) ----------
const K_EST = 'prod.estoque.v1';
let est = ler(K_EST, null) || { produtos: {}, movs: [], aviso: 3 };
// corte do "Começar do zero": o que foi criado antes dele sai (e não volta de celular nenhum)
const K_CORTE = 'prod.trato.corte';
const criado = x => (x && (x.em || x.salvoEm || (x.lancado && x.lancado.em))) || '';
const criadoCampo = x => (x && x.d && (x.d.em || x.d.salvoEm)) || (x && x.marca) || '';
function aplicarCorte() {
  const c = ler(K_CORTE, ''); if (!c) return false;
  let mt = false, ms = false, me = false, mr = false;
  for (const [id, t] of Object.entries(tratosReg)) if (criado(t) < c) { delete tratosReg[id]; mt = true; }
  for (const [d, r] of Object.entries(sobras)) if (criado(r) < c) { delete sobras[d]; ms = true; }
  for (const [d, r] of Object.entries(sobRasc)) if (r && r._em && r._em < c) { delete sobRasc[d]; mr = true; }
  const movs = (est.movs || []).filter(m => criado(m) >= c); if (movs.length !== (est.movs || []).length) { est.movs = movs; me = true; }
  if (mt) gravar(K_TRR, tratosReg); if (ms) gravar(K_SOB, sobras); if (mr) gravar(K_SOBR, sobRasc); if (me) gravar(K_EST, est);
  return mt || ms || me || mr;
}
let eq = null, estAberto = null, estApagar = null, lembF = null, lembAberto = null;
// lembrete de cada celular: fica só neste aparelho (não vai para o banco); cada líder marca o dia que quiser
const K_LEMB = 'prod.lembretes.cel.v1';
const lembretes = () => ler(K_LEMB, {});
const UN_NOME = { kg: 'kg', t: 'toneladas', saco: 'sacos', bola: 'bolas' };
const EM_BOLA = /pre ?secado|feno/; // pré-secado vem em bolas
const gravarEst = () => gravar(K_EST, est);
function lembreteParaCelular() { // versão anterior guardava no produto (ia para todos): agora fica só no celular
  let mud = false; const L = lembretes();
  for (const [id, p] of Object.entries(est.produtos || {})) if (p && p.lembrete) { if (!L[id]) L[id] = p.lembrete; const { lembrete, ...r } = p; est.produtos[id] = r; mud = true; }
  if (mud) { gravar(K_LEMB, L); gravarEst(); }
}
function listaProdutos() {
  const dieta = produtosDaDieta(tabelaTrato());
  const ids = new Set(dieta.map(p => p.id));
  const extras = Object.entries(est.produtos).filter(([id, p]) => p.extra && !ids.has(id)).map(([id, p]) => ({ id, nome: p.nome, manual: n(p.manual) ?? 0, extra: true }));
  return [...dieta, ...extras];
}
const motorEst = () => motor({ tab: tabelaTrato(), sobras: abreTudo(sobras), lotesSob: LOTES_DIETA, vacasBase: vacasDe, tratos: tratosReg, hoje: hoje() });
const unDe = id => (est.produtos[id] && est.produtos[id].un) || { t: EM_BOLA.test(id) ? 'bola' : 'kg' };
const porUnidade = u => u.t === 'saco' || u.t === 'bola' || u.t === 'outro';
const fatorUn = u => u.t === 't' ? 1000 : porUnidade(u) ? n(u.kg) : 1;
function kgTxt(kg) {
  if (kg == null) return '—';
  const a = Math.abs(kg);
  return a >= 1000 ? `${(kg / 1000).toLocaleString('pt-BR', { minimumFractionDigits: a >= 1e5 ? 0 : 1, maximumFractionDigits: a >= 1e5 ? 0 : 1 })} t` : `${Math.round(kg).toLocaleString('pt-BR')} kg`;
}
function emUn(kg, u) { // "34 sacos" quando o produto é contado em saco ou outra unidade
  if (!porUnidade(u)) return '';
  const f = fatorUn(u); if (!f) return '';
  const q = kg / f, nm = u.t === 'saco' ? ['saco', 'sacos'] : u.t === 'bola' ? ['bola', 'bolas'] : [u.nome || 'un.', u.nome || 'un.'];
  return ` · ${u.t === 'bola' ? '≈ ' + Math.round(q).toLocaleString('pt-BR') : q.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${esc(Math.abs(q) === 1 ? nm[0] : nm[1])}`;
}
const ddmm = s => { const d = deIso(s); return `${d.getDate()}/${pad(d.getMonth() + 1)}`; };
function situacao() {
  const M = motorEst(), h = hoje(), av = est.aviso || 3;
  return listaProdutos().map(p => { const sd = saldo(p, est.movs, M, h), pv = previsao(p, sd, M, h, av, bezerrasDia(p.id, h)); return { p, sd, pv }; });
}
// ---- baixas fora do trato: estragou, foi para as bezerras, outro motivo ----
const MOTIVOS_BX = [['estragou', 'Estragou'], ['bezerras', 'Foi para as bezerras'], ['outro', 'Outro']];
const MOT_CURTO = { estragou: 'Estragou', bezerras: 'Bezerras' };
const motivoTxt = m => m.motivo === 'outro' ? (m.motivoTxt || 'Outro motivo') : MOT_CURTO[m.motivo] || 'Baixa';
function unTxt(q, u) { // "3 bolas", "2 sacos"; kg e t ficam em kg/t
  if (!u || !porUnidade(u) || q == null) return '';
  const nm = u.t === 'saco' ? ['saco', 'sacos'] : u.t === 'bola' ? ['bola', 'bolas'] : [u.nome || 'un.', u.nome || 'un.'];
  return `${q.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${q === 1 ? nm[0] : nm[1]}`;
}
const qtdTxt = m => { const t = unTxt(m.qtd, m.un) || (m.un && m.un.t === 'kg' ? `${m.qtd} kg` : ''); if (m.semPeso) return `${t || m.qtd} (sem peso)`; return t && !(m.un && m.un.t === 'kg') ? `${t} (${kgTxt(m.kg)})` : kgTxt(m.kg); };
const BZ_DIAS = 14; // o que foi para as bezerras nos últimos 14 dias entra na previsão (média por dia)
const bezerrasDia = (id, h) => { const ini = maisDias(h, -BZ_DIAS); return est.movs.filter(m => m.prod === id && m.tipo === 'baixa' && m.motivo === 'bezerras' && m.data > ini && m.data <= h).reduce((t, m) => t + m.kg, 0) / BZ_DIAS; };
function baixasPeriodo(de, ate) {
  const P = listaProdutos(), nomeP = id => (P.find(p => p.id === id) || {}).nome || id;
  const itens = est.movs.filter(m => m.tipo === 'baixa' && m.data >= de && m.data <= ate).sort((a, b) => (a.data + a.em < b.data + b.em ? -1 : 1))
    .map(m => ({ data: m.data, prod: m.prodNome && !listaProdutos().some(p => p.id === m.prod) ? m.prodNome : nomeP(m.prod), motivo: motivoTxt(m), mot: m.motivo, qtd: qtdTxt(m), kg: m.kg, obs: [m.obs, m.deTratador && m.por ? 'anotado por ' + m.por : ''].filter(Boolean).join(' · '), _q: m.qtd, _u: m.un, _sp: !!m.semPeso }));
  const g = new Map();
  for (const i of itens) {
    const k = i.prod + '|' + i.motivo, x = g.get(k) || { prod: i.prod, motivo: i.motivo, mot: i.mot, kg: 0, vezes: 0, q: 0, u: i._u, mesmaUn: true, semPeso: false };
    x.kg += i.kg; x.vezes++; x.q += i._q || 0; if (i._sp) x.semPeso = true;
    if (!i._u || !x.u || i._u.t !== x.u.t || n(i._u.kg) !== n(x.u.kg)) x.mesmaUn = false;
    g.set(k, x);
  }
  const grupos = [...g.values()].map(x => { const t = x.mesmaUn ? unTxt(x.q, x.u) : ''; return { prod: x.prod, motivo: x.motivo, mot: x.mot, vezes: x.vezes, kg: x.kg, qtd: t ? `${t} (${x.semPeso ? 'sem peso' : kgTxt(x.kg)})` : kgTxt(x.kg) }; })
    .sort((a, b) => a.prod.localeCompare(b.prod) || a.motivo.localeCompare(b.motivo));
  return { itens: itens.map(({ _q, _u, _sp, ...r }) => r), grupos };
}
const ORDEM = { acabou: 0, pedir: 1, atencao: 2, ok: 3, parado: 4, sem: 5 };
const PILL = { acabou: ['ruim', 'Acabou'], pedir: ['ruim', 'Pedir já'], atencao: ['atencao', 'Atenção'], ok: ['bom', 'OK'], parado: ['neutro', 'Sem consumo'], sem: ['neutro', 'Sem estoque'] };
function diasTxt(pv) {
  if (pv.estado === 'acabou') return 'Pela conta já acabou. Conte o estoque.';
  if (pv.estado === 'sem') return 'Toque para cadastrar quanto tem.';
  if (pv.estado === 'parado') return 'Nenhuma vaca consome hoje.';
  const d = Math.floor(pv.dias);
  return `dura ${d < 1 ? 'menos de 1 dia' : d === 1 ? '1 dia' : d + ' dias'} · até ${ddmm(pv.acaba)}`;
}
function alertasEstoque() {
  if (!est.movs.length) return [];
  return situacao().filter(x => x.pv.estado === 'pedir' || x.pv.estado === 'acabou').sort((a, b) => (a.pv.dias ?? -1) - (b.pv.dias ?? -1));
}
function bannerEstoque() {
  const al = alertasEstoque(); if (!al.length) return '';
  return `<button class="est-banner" data-v-ir="estoque">${ic('estoque')}<span><b>Estoque baixo</b>${al.slice(0, 3).map(x => `<small>${esc(x.p.nome)}: ${x.pv.estado === 'acabou' ? 'acabou pela conta' : diasTxt(x.pv)}</small>`).join('')}${al.length > 3 ? `<small>e mais ${al.length - 3}</small>` : ''}</span></button>`;
}
function agUrl(texto, data, hora, notas) { // mesmo esquema do Caderno: Android → Google Agenda; iPhone → página que gera o evento
  if (/Android/i.test(navigator.userAgent)) {
    const t = data.replace(/-/g, ''), [a, i] = hora.split(':'), f = String(Math.min(59, +i + 10)).padStart(2, '0');
    return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: texto, details: notas + '\n\nApp Produção diária · GTF Milk', dates: `${t}T${a}${i}00/${t}T${a}${f}00`, ctz: 'America/Sao_Paulo' }).toString();
  }
  const u = new URL('../ev/agenda.html', location.href).href + '#' + new URLSearchParams({ t: texto, d: data, h: hora, n: notas }).toString();
  return navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches) ? 'x-safari-' + u : u;
}
// controle de unidade (kg, toneladas, sacos, Outro): chips no formulário de um produto
// preço da carga que chegou: por kg, por tonelada, por saco/bola, total da carga ou Outro (texto)
const brl = v => 'R$ ' + (+v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: v < 10 ? 4 : 2 });
const unSing = u => u.t === 'saco' ? 'saco' : u.t === 'bola' ? 'bola' : u.t === 'outro' ? (u.nome || 'unidade') : '';
function precoOps(u) { return [['kg', 'R$ por kg'], ['t', 'R$ por tonelada'], ...(porUnidade(u) ? [['un', `R$ por ${unSing(u)}`]] : []), ['total', 'Total da carga'], ['outro', 'Outro']]; }
function precoDe(f) { // { valor, por, texto?, rsKg } ou null (sem preço)
  const v = n(sbNum(f.pv)); if (v == null || !(v > 0)) return null;
  const kg = n(sbNum(f.q)) * fatorUn(f.un), por = f.ppor || 'kg';
  const rsKg = por === 'kg' ? v : por === 't' ? v / 1000 : por === 'un' ? (n(f.un.kg) > 0 ? v / n(f.un.kg) : null) : por === 'total' ? (kg > 0 ? v / kg : null) : null;
  return { valor: v, por, ...(por === 'outro' ? { texto: (f.ptxt || '').trim() } : {}), ...(por === 'un' ? { un: unSing(f.un) } : {}), rsKg: rsKg != null ? Math.round(rsKg * 10000) / 10000 : null };
}
function precoTxt(pr) {
  if (!pr) return '';
  const base = pr.por === 'kg' ? `${brl(pr.valor)}/kg` : pr.por === 't' ? `${brl(pr.valor)}/t` : pr.por === 'un' ? `${brl(pr.valor)} por ${pr.un || 'unidade'}` : pr.por === 'total' ? `${brl(pr.valor)} a carga` : `${brl(pr.valor)} (${pr.texto || 'outro'})`;
  return pr.rsKg != null && pr.por !== 'kg' ? `${base} = ${brl(pr.rsKg)}/kg` : base;
}
function unChips(u) {
  const c = (v, t) => `<button class="chip" data-eun="${v}" aria-pressed="${u.t === v}">${t}</button>`;
  return `<div class="chips">${c('kg', 'kg')}${c('t', 'Toneladas')}${c('saco', 'Sacos')}${c('bola', 'Bolas')}${c('outro', 'Outro')}</div>
  ${u.t === 'saco' || u.t === 'bola' ? `<div class="f" style="margin-top:10px;max-width:240px"><label for="eq-unkg">Quantos kg tem cada ${u.t === 'bola' ? 'bola' : 'saco'}?</label><div class="unid"><input class="num" id="eq-unkg" inputmode="decimal" value="${esc(u.kg ?? '')}" placeholder="${u.t === 'bola' ? 'Ex.: 600' : 'Ex.: 25'}"><span>kg</span></div>${u.t === 'bola' ? '<small class="dica">Use o peso médio de uma bola. Fica guardado.</small>' : ''}</div>` : ''}
  ${u.t === 'outro' ? `<div class="grid2" style="margin-top:10px"><div class="f"><label for="eq-unnome">Outro: qual unidade?</label><input class="txt" id="eq-unnome" maxlength="20" value="${esc(u.nome || '')}" placeholder="Ex.: big bag"></div><div class="f"><label for="eq-unkg">Quantos kg cada uma?</label><div class="unid"><input class="num" id="eq-unkg" inputmode="decimal" value="${esc(u.kg ?? '')}"><span>kg</span></div></div></div>` : ''}`;
}
function unSelect(id, u) { // na contagem de todos: um seletor por linha
  const o = (v, t) => `<option value="${v}" ${u.t === v ? 'selected' : ''}>${t}</option>`;
  return `<select class="txt est-un" data-estun="${id}">${o('kg', 'kg')}${o('t', 't')}${o('saco', 'sacos')}${o('bola', 'bolas')}${o('outro', 'Outro')}</select>`;
}
function dataChips(f) {
  const c = (v, t) => `<button class="chip" data-edata="${v}" aria-pressed="${f.dataOp === v}">${t}</button>`;
  return `<div class="chips">${c('hoje', 'Hoje')}${c('ontem', 'Ontem')}${c('outro', 'Outro dia')}</div>
  ${f.dataOp === 'outro' ? `<div class="f" style="margin-top:10px;max-width:220px"><label for="eq-data">Qual dia?</label><input type="date" class="txt data" id="eq-data" value="${f.data || ''}" max="${hoje()}"></div>` : ''}`;
}
const eqData = f => f.dataOp === 'hoje' ? hoje() : f.dataOp === 'ontem' ? maisDias(hoje(), -1) : f.data;
function eqErro(f) {
  if (f.tipo === 'novo' && !(f.nome || '').trim()) return 'Escreva o nome do produto.';
  if (f.tipo === 'todos') {
    for (const [id, r] of Object.entries(f.linhas)) if (n(sbNum(r.q)) != null) { const u = r.un; if (porUnidade(u) && !(n(u.kg) > 0)) return `Diga quantos kg tem cada ${u.t === 'saco' ? 'saco' : u.t === 'bola' ? 'bola' : 'unidade'} (${f.nomes[id]}).`; if (u.t === 'outro' && !(u.nome || '').trim()) return `Escreva qual é a outra unidade (${f.nomes[id]}).`; }
    if (!Object.values(f.linhas).some(r => n(sbNum(r.q)) != null)) return 'Escreva quanto tem de pelo menos um produto.';
  } else {
    if (f.tipo === 'baixa' && !f.motivo) return 'Escolha por que saiu.';
    if (f.tipo === 'baixa' && f.motivo === 'outro' && !(f.motivoTxt || '').trim()) return 'Escreva qual foi o outro motivo.';
    const q = n(sbNum(f.q)); if (q == null || q < 0 || ((f.tipo === 'chegou' || f.tipo === 'baixa') && q === 0)) return f.tipo === 'chegou' ? 'Escreva quanto chegou.' : f.tipo === 'baixa' ? 'Escreva quanto saiu.' : 'Escreva quanto tem.';
    if (porUnidade(f.un) && !(n(f.un.kg) > 0)) return `Diga quantos kg tem cada ${f.un.t === 'saco' ? 'saco' : f.un.t === 'bola' ? 'bola' : 'unidade'}.`;
    if (f.un.t === 'outro' && !(f.un.nome || '').trim()) return 'Escreva qual é a outra unidade.';
  }
  if (f.tipo === 'chegou' && f.ppor === 'outro' && n(sbNum(f.pv)) > 0 && !(f.ptxt || '').trim()) return 'Escreva como é o preço no "Outro".';
  if (f.tipo === 'chegou' && (f.pv || '').trim() && !(n(sbNum(f.pv)) > 0)) return 'Escreva o preço com números (ex.: 1,45) ou deixe em branco.';
  if (!eqData(f)) return 'Escolha o dia.';
  if (f.tipo === 'novo' && f.temCons && !(n(sbNum(f.manual)) > 0)) return 'Escreva quanto gasta por dia, ou marque que não sabe.';
  return '';
}
function eqHtml() {
  const f = eq, P = listaProdutos(), nomeP = id => (P.find(p => p.id === id) || {}).nome || '';
  const tit2 = f.editId ? `Alterar ${f.tipo === 'chegou' ? 'chegada' : f.tipo === 'baixa' ? 'baixa' : 'contagem'} de ${esc(nomeP(f.prod))}` : f.tipo === 'chegou' ? `Chegou ${esc(nomeP(f.prod))}` : f.tipo === 'baixa' ? `Baixa de ${esc(nomeP(f.prod))}` : f.tipo === 'contar' ? `Contar ${esc(nomeP(f.prod))}` : f.tipo === 'todos' ? 'Contar o estoque de todos' : 'Outro produto (fora da dieta)';
  if (f.conf) {
    const d = eqData(f);
    let corpo = '';
    if (f.tipo === 'todos') corpo = `<ul class="conf-l">${Object.entries(f.linhas).filter(([, r]) => n(sbNum(r.q)) != null).map(([id, r]) => `<li><span>${esc(f.nomes[id])}</span><b>${kgTxt(n(sbNum(r.q)) * fatorUn(r.un))}</b></li>`).join('')}</ul>`;
    else if (f.tipo === 'baixa') {
      const kg = n(sbNum(f.q)) * fatorUn(f.un), p = P.find(x => x.id === f.prod), sd = p ? saldo(p, est.movs, motorEst(), d) : null;
      corpo = `<ul class="conf-l"><li><span>Motivo</span><b>${esc(motivoTxt(f))}</b></li><li><span>Saiu</span><b>${kgTxt(kg)}${emUn(kg, f.un)}</b></li>${f.obs ? `<li><span>Obs.</span><b>${esc(f.obs)}</b></li>` : ''}</ul>
      ${sd && kg > Math.max(0, sd.kg) + 0.5 ? `<div class="aviso" style="margin:-4px 0 12px">Pela conta do app só tem ${kgTxt(Math.max(0, sd.kg))}. Se tiver mais, depois faça uma contagem.</div>` : ''}
      <p class="dica" style="margin:-6px 0 12px">Sai do estoque nesse dia e fica no histórico como <b>${esc(motivoTxt(f))}</b>. Não conta como trato.</p>`;
    }
    else { const kg = n(sbNum(f.q)) * fatorUn(f.un), cDep = f.tipo === 'chegou' ? (est.movs || []).filter(m => m.prod === f.prod && m.tipo === 'contagem' && m.data > d).map(m => m.data).sort().pop() : null;
      const prc = f.tipo === 'chegou' ? precoDe(f) : null;
      corpo = (cDep ? `<div class="aviso" style="margin:0 0 12px"><b>Tem uma contagem depois desse dia (${ddmm(cDep)}).</b> A contagem já vale como o estoque daquele dia, então esta chegada fica no histórico mas <b>não muda o estoque</b>. Se ela não entrou na contagem, volte e use a data de hoje.</div>` : '') + `<ul class="conf-l"><li><span>${f.tipo === 'chegou' ? 'Chegou' : 'Tem agora'}</span><b>${kgTxt(kg)}${emUn(kg, f.un)}</b></li>${prc ? `<li><span>Preço</span><b>${esc(precoTxt(prc))}</b></li>` : ''}${f.tipo === 'novo' ? `<li><span>Gasta por dia</span><b>${f.temCons ? kgTxt(n(sbNum(f.manual))) : 'não sei'}</b></li>` : ''}${f.obs ? `<li><span>Obs.</span><b>${esc(f.obs)}</b></li>` : ''}</ul>`; }
    return `<div class="card conf" id="conf"><p class="conf-t">${tit2} · ${ddmm(d)}${d === hoje() ? ' (hoje)' : ''}</p>${corpo}
      ${f.tipo !== 'chegou' && f.tipo !== 'baixa' ? `<p class="dica" style="margin:-6px 0 12px">É o que tem ${d === hoje() ? 'agora' : 'no fim desse dia'}, depois do trato. O app desconta o trato a partir do dia seguinte.</p>` : ''}
      <div class="row"><button class="btn lin" data-act="eq-voltar">Voltar</button><button class="btn pri" data-act="eq-ok">Confirmar</button></div></div>`;
  }
  let campos = '';
  if (f.tipo === 'todos') {
    campos = `<p class="dica" style="margin:0 0 10px">Escreva o que tem de cada produto agora, depois do trato. Pode deixar em branco o que não contou.</p>
    <label class="mut" style="font-weight:700;display:block;margin-bottom:6px">Dia</label><div style="margin-bottom:12px">${dataChips(f)}</div>
    <div class="est-todos">${P.map(p => { const r = f.linhas[p.id]; return `<div class="est-linha"><label for="eqt-${p.id.replace(/ /g, '_')}">${esc(p.nome)}</label><input class="num" id="eqt-${p.id.replace(/ /g, '_')}" data-eqt="${esc(p.id)}" inputmode="decimal" autocomplete="off" value="${esc(r.q)}">${unSelect(p.id, r.un)}
      ${porUnidade(r.un) ? `<div class="est-un-extra">${r.un.t === 'outro' ? `<input class="txt" data-eqtn="${esc(p.id)}" maxlength="20" placeholder="Qual unidade?" value="${esc(r.un.nome || '')}">` : ''}<div class="unid"><input class="num" data-eqtk="${esc(p.id)}" inputmode="decimal" placeholder="${r.un.t === 'bola' ? 'kg por bola' : 'kg cada'}" value="${esc(r.un.kg ?? '')}"><span>kg</span></div></div>` : ''}</div>`; }).join('')}</div>`;
  } else {
    campos = `${f.tipo === 'novo' ? `<div class="f"><label for="eq-nome">Nome do produto</label><input class="txt" id="eq-nome" maxlength="40" value="${esc(f.nome || '')}" placeholder="Ex.: Sal mineral das secas"></div>
      <div class="f" style="margin-top:12px"><label>Quanto gasta por dia?</label><div class="chips"><button class="chip" data-ecns="1" aria-pressed="${!!f.temCons}">Sei quanto gasta</button><button class="chip" data-ecns="0" aria-pressed="${!f.temCons}">Não sei</button></div>
      ${f.temCons ? `<div class="unid" style="margin-top:8px;max-width:220px"><input class="num" id="eq-manual" inputmode="decimal" value="${esc(f.manual || '')}" placeholder="kg por dia"><span>kg/dia</span></div>` : `<p class="dica">Sem o gasto por dia, o app só guarda o estoque, sem avisar quando acaba.</p>`}</div>
      <label class="mut" style="font-weight:700;display:block;margin-top:14px">Quanto tem agora</label>` : f.tipo === 'baixa' ? `<label class="mut" style="font-weight:700;display:block">Por que saiu?</label>
      <div class="chips" style="margin-top:6px">${MOTIVOS_BX.map(([v, t]) => `<button class="chip" data-emot="${v}" aria-pressed="${f.motivo === v}">${t}</button>`).join('')}</div>
      ${f.motivo === 'outro' ? `<div class="f" style="margin-top:10px"><label for="eq-mot">Outro: qual motivo?</label><input class="txt" id="eq-mot" maxlength="60" value="${esc(f.motivoTxt || '')}" placeholder="Ex.: foi para as novilhas"></div>` : ''}
      <label class="mut" style="font-weight:700;display:block;margin-top:14px">Quanto saiu</label>` : `<label class="mut" style="font-weight:700;display:block">${f.tipo === 'chegou' ? 'Quanto chegou' : 'Quanto tem agora, depois do trato'}</label>`}
      <div class="unid" style="margin-top:6px;max-width:240px"><input class="num" id="eq-q" inputmode="decimal" autocomplete="off" value="${esc(f.q || '')}"><span>${f.un.t === 'outro' ? esc(f.un.nome || 'un.') : UN_NOME[f.un.t]}</span></div>
      <div style="margin-top:10px">${unChips(f.un)}</div>
      <label class="mut" style="font-weight:700;display:block;margin-top:14px">Dia</label><div style="margin-top:6px">${dataChips(f)}</div>
      ${f.tipo === 'chegou' ? `<label class="mut" style="font-weight:700;display:block;margin-top:14px">Preço desta carga (opcional)</label>
      <div class="chips" style="margin-top:6px">${precoOps(f.un).map(([v, t]) => `<button class="chip" data-epr="${v}" aria-pressed="${(f.ppor || 'kg') === v}">${esc(t)}</button>`).join('')}</div>
      ${f.ppor === 'outro' ? `<div class="f" style="margin-top:10px"><label for="eq-ptxt">Outro: como é esse preço?</label><input class="txt" id="eq-ptxt" maxlength="60" value="${esc(f.ptxt || '')}" placeholder="Ex.: com frete, por big bag"></div>` : ''}
      <div class="unid" style="margin-top:8px;max-width:240px"><span>R$</span><input class="num" id="eq-pv" inputmode="decimal" autocomplete="off" value="${esc(f.pv || '')}" placeholder="0,00"></div>
      <p class="dica" style="margin:6px 0 0">Com o preço por kg, o custo da alimentação passa a usar o preço desta carga a partir do dia que ela chegou.</p>` : ''}
      ${f.tipo !== 'novo' ? `<div class="f" style="margin-top:12px"><label for="eq-obs">${f.tipo === 'chegou' ? 'Fornecedor ou nota (opcional)' : 'Observação (opcional)'}</label><input class="txt" id="eq-obs" maxlength="80" value="${esc(f.obs || '')}"></div>` : ''}`;
  }
  return `<div class="card conf" id="conf"><p class="conf-t">${tit2}</p>${campos}
    <div class="row" style="margin-top:14px"><button class="btn lin" data-act="eq-cancelar">Cancelar</button><button class="btn pri" data-act="eq-seguir">Seguir</button></div></div>`;
}
// desenho do silo: o nível desce conforme o trato consome (100% = depois da última chegada ou contagem)
const TRINCHEIRA = /silagem|pre ?secado|palha/;
function bolasSvg(p, sd, estado) { // produto em bolas: pilha de bolas que vai diminuindo
  const u = unDe(p.id), q = sd && n(u.kg) > 0 ? Math.round(Math.max(0, sd.kg) / n(u.kg)) : null;
  const nv = sd ? sd.nivel : 0, tot = 6; // poucas bolas: desenha só as que tem
  const vis = sd && sd.kg > 0 ? Math.min(Math.max(1, Math.ceil(nv * tot)), q != null ? Math.max(1, q) : tot) : 0;
  const cor = { acabou: '#F2A7A0', pedir: '#F2A7A0', atencao: '#F0CF85', ok: '#B9D8A0', parado: '#D5D9D2', sem: '#E4E0D4' }[estado];
  const pos = [[30, 96], [60, 96], [90, 96], [45, 68], [75, 68], [60, 40]];
  return `<svg viewBox="0 0 120 130" class="silo" aria-hidden="true"><path d="M8 116h104" class="silo-chao"/>
    ${pos.map(([x, y], i) => i < vis ? `<g><circle cx="${x}" cy="${y}" r="15" fill="${cor}" stroke="#6F7F66" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#6F7F66" stroke-width="1" opacity=".6"/><circle cx="${x}" cy="${y}" r="3.5" fill="#6F7F66" opacity=".7"/></g>` : `<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="#C8C1AE" stroke-width="1.4" stroke-dasharray="3 3"/>`).join('')}
    <text x="60" y="20" class="silo-pct">${sd ? (q != null ? q + (q === 1 ? ' bola' : ' bolas') : Math.round(nv * 100) + '%') : '—'}</text></svg>`;
}
function siloSvg(p, sd, estado) {
  if (unDe(p.id).t === 'bola') return bolasSvg(p, sd, estado);
  const nv = sd ? sd.nivel : 0, cor = { acabou: '#C62828', pedir: '#C62828', atencao: '#D99A1E', ok: '#3E8E5A', parado: '#8C9A8F', sem: '#C9C2B0' }[estado];
  const pct = sd ? Math.round(nv * 100) + '%' : '—', uid = 's' + p.id.replace(/[^a-z0-9]/g, '');
  if (TRINCHEIRA.test(p.id)) { // silo trincheira (silagem, pré-secado): monte entre duas paredes
    const h = 58 * nv, topo = 112 - h;
    return `<svg viewBox="0 0 120 130" class="silo" aria-hidden="true"><defs><linearGradient id="g${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cor}" stop-opacity=".95"/><stop offset="1" stop-color="${cor}" stop-opacity=".7"/></linearGradient></defs>
      <path d="M6 116h108" class="silo-chao"/>
      <path d="M10 112V48h8v64ZM102 112V48h8v64Z" class="silo-parede"/>
      ${nv > 0 ? `<path d="M18 112V${topo + 8}C40 ${topo - 2} 80 ${topo - 2} 102 ${topo + 8}V112Z" fill="url(#g${uid})"/><path d="M18 ${topo + 8}C40 ${topo - 2} 80 ${topo - 2} 102 ${topo + 8}" class="silo-lona"/>` : ''}
      <text x="60" y="${nv > .45 ? 104 : 40}" class="silo-pct ${nv > .45 ? 'dentro' : ''}">${pct}</text></svg>`;
  }
  const H = 78, h = H * nv, y0 = 112 - h;
  return `<svg viewBox="0 0 120 130" class="silo" aria-hidden="true"><defs><clipPath id="c${uid}"><rect x="28" y="34" width="64" height="78"/></clipPath><linearGradient id="g${uid}" x1="0" x2="1"><stop offset="0" stop-color="${cor}" stop-opacity=".78"/><stop offset=".5" stop-color="${cor}"/><stop offset="1" stop-color="${cor}" stop-opacity=".78"/></linearGradient></defs>
    <path d="M14 116h92" class="silo-chao"/>
    <path d="M22 36L60 17L98 36Z" class="silo-teto"/><path d="M60 17L36 36M60 17L48 36M60 17L72 36M60 17L84 36" class="silo-gomo"/><path d="M22 36h76" class="silo-beiral"/><path d="M55 17h10l-5-5Z" class="silo-teto"/>
    <rect x="28" y="34" width="64" height="78" class="silo-corpo"/>
    <g clip-path="url(#c${uid})">${nv > 0 ? `<rect x="28" y="${y0.toFixed(1)}" width="64" height="${h.toFixed(1)}" fill="url(#g${uid})" opacity=".92"/>` : ''}${[40, 46, 52, 58, 64, 70, 76, 82, 88, 94, 100, 106].map(y => `<path d="M28 ${y}h64" class="silo-anel"/>`).join('')}${[36, 50, 66, 82].map(x => `<path d="M${x} 34v78" class="silo-mont"/>`).join('')}</g>
    <path d="M96 40v72M101 40v72M96 48h5M96 60h5M96 72h5M96 84h5M96 96h5M96 108h5" class="silo-escada"/>
    <text x="60" y="${nv > .3 ? Math.min(106, y0 + 18).toFixed(0) : 28 + 78 / 2 + 6}" class="silo-pct ${nv > .3 ? 'dentro' : ''}">${pct}</text></svg>`;
}
function telaEstoque() {
  lembreteParaCelular();
  const S = situacao().sort((a, b) => ORDEM[a.pv.estado] - ORDEM[b.pv.estado] || (a.pv.dias ?? 1e9) - (b.pv.dias ?? 1e9) || a.p.nome.localeCompare(b.p.nome));
  const M = motorEst(), h = hoje(), dh = M.dia(h), av = est.aviso || 3, temAlgum = S.some(x => x.sd);
  const al = S.filter(x => x.pv.estado === 'pedir' || x.pv.estado === 'acabou');
  const fonte = x => x.conf ? `${x.conf} de ${x.n} ${x.n === 1 ? 'trato lançado' : 'tratos lançados'}${x.cada && x.cada.length > 1 ? ` (${x.cada.join(' + ')})` : ''}` : 'ainda não lançado (não desconta)';
  return `
  ${eq ? eqHtml() : ''}
  ${est.movs.some(m => m.semPeso) ? `<div class="aviso"><b>Saída sem peso:</b> ${est.movs.filter(m => m.semPeso).map(m => `${esc(qtdTxt(m).replace(' (sem peso)', ''))} de ${esc(m.prodNome || m.prod)}${m.por ? ` (${esc(m.por)})` : ''}`).join(', ')}. Cadastre quantos kg tem cada bola/saco desse produto (toque no produto → Contar) para a baixa entrar no estoque.</div>` : ''}
  ${al.length ? `<div class="aviso est-al"><b>Pedir já:</b> ${al.map(x => `${esc(x.p.nome)} (${x.pv.estado === 'acabou' ? 'acabou pela conta' : 'até ' + ddmm(x.pv.acaba)})`).join(', ')}</div>` : ''}
  <section class="card">${tit('estoque', 'Estoque da dieta')}
    ${!temAlgum ? `<p class="dica" style="margin:0 0 12px">Comece contando o que tem de cada produto. Depois, cada trato que os tratadores lançam sai do estoque na hora, e o app avisa ${av} dias antes de acabar.</p>` : ''}
    <div class="silos">${S.map(x => { const [cls, txt] = PILL[x.pv.estado]; return `<button class="silo-b ${estAberto === x.p.id ? 'sel' : ''}" data-estab="${esc(x.p.id)}" aria-pressed="${estAberto === x.p.id}">
      ${siloSvg(x.p, x.sd, x.pv.estado)}
      <b class="silo-n">${esc(x.p.nome)}</b><span class="silo-q">${x.sd ? kgTxt(Math.max(0, x.sd.kg)) : '—'}</span><span class="pill ${cls}">${x.pv.estado === 'ok' || x.pv.estado === 'atencao' || x.pv.estado === 'pedir' ? (Math.floor(x.pv.dias) < 1 ? '< 1 dia' : Math.floor(x.pv.dias) + (Math.floor(x.pv.dias) === 1 ? ' dia' : ' dias')) : txt}</span></button>`; }).join('')}</div>
    ${(() => { const x = S.find(y => y.p.id === estAberto); if (!x) return `<p class="dica" style="margin:10px 0 0">Toque num silo para ver, registrar o que chegou ou contar.</p>`; const u = unDe(x.p.id), [cls, txt] = PILL[x.pv.estado]; return `<div class="est-det" id="est-det">
      <div class="est-det-cab"><b>${esc(x.p.nome)}</b><span class="pill ${cls}">${txt}</span><button class="btn lin mini-b" data-act="est-fechar">Fechar</button></div>
      <p class="dica" style="margin:4px 0 0"><b>${x.sd ? kgTxt(Math.max(0, x.sd.kg)) : 'Sem estoque cadastrado'}</b>${x.sd ? emUn(Math.max(0, x.sd.kg), u) : ''}${x.sd && x.sd.cheio ? ` · ${Math.round(x.sd.nivel * 100)}% de ${kgTxt(x.sd.cheio)} (${ddmm(x.sd.cheioEm)})` : ''}</p>
      <p class="dica" style="margin:4px 0 0">${diasTxt(x.pv)} · gasta ${kgTxt(x.pv.cd)} por dia${x.p.extra ? ' (você informou)' : x.pv.base && x.pv.base.real ? ` (média dos tratos salvos nos últimos ${x.pv.base.dias} dias)` : ' (pelo último trato lançado de cada lote, até ter 3 dias de tratos)'}${x.pv.bz ? `, contando ${kgTxt(x.pv.bz)} por dia das bezerras (média de ${BZ_DIAS} dias)` : ''}</p>
      ${x.sd ? `<p class="dica" style="margin:4px 0 0">${x.sd.semCont ? `Desde a primeira chegada (${ddmm(x.sd.desde)}), sem contagem` : `Desde a contagem de ${ddmm(x.sd.desde)}`}: saiu ${kgTxt(x.sd.consumido)} no trato${x.sd.entrou ? `, chegou ${kgTxt(x.sd.entrou)}` : ''}${Object.entries(x.sd.saiu || {}).map(([k, kg]) => `, <b>${k === 'estragou' ? 'estragou' : k === 'bezerras' ? 'foi para as bezerras' : 'baixa por outro motivo'} ${kgTxt(kg)}</b>${emUn(kg, u)}`).join('')}.${x.sd.diasEst ? ` ${x.sd.diasReg} ${x.sd.diasReg === 1 ? 'dia' : 'dias'} com trato lançado; ${x.sd.diasEst} ${x.sd.diasEst === 1 ? 'dia' : 'dias'} sem trato lançado (não descontou).` : ''}</p>` : ''}
      <div class="row" style="margin-top:10px"><button class="btn pri" data-act="est-chegou" data-id="${esc(x.p.id)}">Chegou</button><button class="btn lin" data-act="est-contar" data-id="${esc(x.p.id)}">Contar</button>${x.sd ? `<button class="btn lin est-bx-b" data-act="est-baixa" data-id="${esc(x.p.id)}">Dar baixa: estragou, bezerras…</button>` : ''}</div>
      ${(() => { // lembrete no celular: fechado num botão; depois de criar, fica só uma linha "Lembrete marcado"
        const sug = x.pv.avisar ? (x.pv.avisar < h ? h : x.pv.avisar) : maisDias(h, 1), lb = lembretes()[x.p.id];
        if (lembAberto !== x.p.id) return lb && lb.data >= h
          ? `<div class="lemb-ok">${ic('ocorr')}<span>Lembrete para <b>${ddmm(lb.data)} às ${esc(lb.hora)}</b> <small>(se salvou na agenda)</small></span><button class="btn lin mini-b" data-act="lb-abrir" data-id="${esc(x.p.id)}">Mudar</button></div>`
          : `<button class="btn lin full" style="margin-top:10px" data-act="lb-abrir" data-id="${esc(x.p.id)}">${ic('ocorr')} Lembrete no celular${x.pv.avisar ? ` (sugestão: ${ddmm(sug)})` : ''}</button>`;
        if (!lembF || lembF.prod !== x.p.id) lembF = { prod: x.p.id, data: lb && lb.data >= h ? lb.data : sug, hora: (lb && lb.hora) || '07:00' };
        const dv = lembF.data && lembF.data >= h ? lembF.data : sug, hv = /^\d\d:\d\d$/.test(lembF.hora) ? lembF.hora : '07:00';
        const txt = x.pv.avisar ? `Pedir ${x.p.nome}` : `Conferir estoque: ${x.p.nome}`;
        const notas = x.pv.acaba ? `Pela conta do app, ${x.p.nome} acaba por volta de ${ddmm(x.pv.acaba)} (gasta ${kgTxt(x.pv.cd)} por dia). Confira o estoque e faça o pedido.` : `Conferir o estoque de ${x.p.nome} no app Trato e Estoque.`;
        return `<div class="lemb-b"><div class="lemb-t"><b>Lembrete no celular</b><button class="ic-btn mini" data-act="lb-fechar" aria-label="Fechar">×</button></div>${x.pv.avisar ? `<small>O app sugere ${ddmm(sug)} (${est.aviso || 3} dias antes de acabar). Pode escolher outro dia.</small>` : '<small>Escolha o dia e a hora do aviso.</small>'}<small>O lembrete é só deste celular: cada um marca o seu.</small>${/Android/i.test(navigator.userAgent) ? '<small>No Calendário, deixe a notificação na hora do evento e toque em <b>Salvar</b>.</small>' : '<small><b>No iPhone:</b> abre a página verde; siga o que ela pedir. Na primeira vez ela instala o atalho <b>GTF Lembrete</b>; depois o lembrete entra direto na agenda.</small>'}
          <div class="lemb-c"><div class="f"><label for="lb-data">Dia</label><input type="date" class="txt data" id="lb-data" value="${dv}" min="${h}"></div><div class="f"><label for="lb-hora">Hora</label><input type="time" class="txt data" id="lb-hora" value="${hv}"></div></div>
          <a class="btn amb full lemb-a" data-lbcriar="${esc(x.p.id)}" data-d="${dv}" data-h="${hv}" data-t="${esc(txt)}" data-n="${esc(notas)}" href="${esc(agUrl(txt, dv, hv, notas))}" ${/Android/i.test(navigator.userAgent) ? 'target="_blank" rel="noopener"' : ''}>Criar lembrete para ${ddmm(dv)} às ${hv}</a></div>`; })()}
      ${movsHtml(x.p.id)}
      ${x.p.extra ? `<p style="margin:10px 0 0"><button class="btn perigo" data-act="est-tirar" data-id="${esc(x.p.id)}">Tirar este produto</button></p>` : ''}
    </div>`; })()}
    <div class="row" style="margin-top:12px"><button class="btn pri" data-act="est-todos">Contar todos</button><button class="btn lin" data-act="est-novo">Outro produto</button></div>
    <button class="btn lin full" style="margin-top:8px" data-act="est-rel">Relatório do estoque e das compras</button>
  </section>
  <section class="card">${tit('rebanho', 'Trato lançado hoje')}
    <table class="tab"><thead><tr><th>Lote da dieta</th><th>Vacas (soma dos tratos)</th><th>Tratadores</th></tr></thead><tbody>
    ${dh.lotes.map(x => `<tr><td>${esc(nomeLote(x.l))}</td><td class="b">${!x.conf ? '—' : M.confirmados(h, x.l.aba).some(t => t.un === 'kg') ? nfT(x.tot) + ' kg' : x.tot}</td><td style="font-size:12.5px;color:var(--ink-2)">${fonte(x)}</td></tr>`).join('')}</tbody></table>
    <p class="dica">O estoque desconta <b>só o que os tratadores lançam</b> no app do trato: cada trato salvo (nº de vacas × dieta) sai do estoque na hora. Lote sem trato lançado não desconta. Se esqueceram de lançar, anote em <b>Sobras → Tratos do dia</b>.</p>
  </section>
  ${(() => { const d = gdDia && gdDia < h ? gdDia : h; return gastoCard(gastoDia(tratosReg, tabelaTrato().lotes, d), { d, hoje: h, nomeLote, cab: tit('estoque', 'Gasto do dia por item') }); })()}
  <section class="card">${tit('ocorr', 'Avisar quando faltar')}
    <div class="chips">${[2, 3, 5, 7].map(v => `<button class="chip" data-eav="${v}" aria-pressed="${av === v && !est.avOutro}">${v} dias</button>`).join('')}<button class="chip" data-eav="outro" aria-pressed="${!!est.avOutro}">Outro</button></div>
    ${est.avOutro ? `<div class="f" style="margin-top:10px;max-width:200px"><label for="est-av">Outro: quantos dias antes?</label><input class="num" id="est-av" inputmode="numeric" maxlength="2" value="${est.avOutro ? av : ''}"></div>` : ''}
    <p class="dica">O aviso aparece aqui e na tela de lançamento. Para tocar no celular, abra o produto (toque no silo): em "Lembrete no celular" você escolhe o dia e a hora.</p>
  </section>`;
}
let movsTodos = null; // produto com a lista de registros aberta inteira
function movsHtml(id) {
  const todos = est.movs.filter(m => m.prod === id).sort((a, b) => (b.data + b.em > a.data + a.em ? 1 : -1));
  if (!todos.length) return '';
  const ms = movsTodos === id ? todos : todos.slice(0, 6);
  return `<p class="mut" style="font-weight:700;margin:14px 0 0">Cargas, contagens e baixas <small style="font-weight:600">(toque em Alterar para corrigir)</small></p>
  <ul class="est-movs">${ms.map(m => `<li><span>${ddmm(m.data)}</span><span>${m.tipo === 'entrada' ? `Chegou <b>+${kgTxt(m.kg)}</b>${m.preco ? ` · ${esc(precoTxt(m.preco))}` : ''}` : m.tipo === 'baixa' ? `<span class="bx ${m.motivo === 'estragou' ? 'estr' : m.motivo === 'bezerras' ? 'bez' : ''}">${esc(motivoTxt(m))}</span> <b>−${esc(qtdTxt(m))}</b>${m.deTratador && m.por ? ` · ${esc(m.por)}` : ''}` : `Contagem <b>${kgTxt(m.kg)}</b>`}${m.obs ? ` · ${esc(m.obs)}` : ''}${m.alteradoEm ? ' <small class="mut">(alterado)</small>' : ''}</span>${estApagar === m.id ? `<span class="est-apg"><button class="btn lin" data-act="est-apg-nao">Não</button><button class="btn perigo" data-act="est-apg-sim" data-id="${m.id}">Apagar</button></span>` : `<span class="est-acs">${m.deTratador ? '' : `<button class="btn lin mini-b" data-act="est-alt" data-id="${m.id}">Alterar</button>`}<button class="ic-btn mini" data-act="est-apg" data-id="${m.id}" aria-label="Apagar este registro">×</button></span>`}</li>`).join('')}</ul>
  ${todos.length > 6 ? `<button class="btn lin full" style="margin-top:8px" data-act="est-mtodos" data-id="${esc(id)}">${movsTodos === id ? 'Mostrar só os últimos' : `Ver todos (${todos.length})`}</button>` : ''}`;
}
function abrirAlterar(mid) {
  const m = est.movs.find(x => x.id === mid); if (!m || m.deTratador) return;
  const tipo = m.tipo === 'entrada' ? 'chegou' : m.tipo === 'baixa' ? 'baixa' : 'contar', h = hoje();
  const fmt = v => (v == null ? '' : String(+v).replace('.', ','));
  eq = { tipo, prod: m.prod, q: fmt(m.qtd ?? m.kg), un: { ...(m.un || { t: 'kg' }) }, dataOp: m.data === h ? 'hoje' : m.data === maisDias(h, -1) ? 'ontem' : 'outro', data: m.data, obs: m.obs || '', nome: '', temCons: true, manual: '',
    motivo: m.motivo || '', motivoTxt: m.motivoTxt || '', pv: m.preco ? fmt(m.preco.valor) : '', ppor: m.preco ? m.preco.por : 'kg', ptxt: (m.preco && m.preco.texto) || '', editId: m.id, conf: false };
  estAberto = m.prod; render(); setTimeout(() => { $('#conf')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); $('#eq-q')?.focus(); }, 40);
}
function abrirEq(tipo, id) {
  if (tipo === 'todos') {
    const P = listaProdutos(), linhas = {}, nomes = {};
    P.forEach(p => { linhas[p.id] = { q: '', un: { ...unDe(p.id) } }; nomes[p.id] = p.nome; });
    eq = { tipo, linhas, nomes, dataOp: 'hoje', data: '', conf: false };
  } else eq = { tipo, prod: id, q: '', un: { ...(id ? unDe(id) : { t: 'kg' }) }, dataOp: 'hoje', data: '', obs: '', nome: '', temCons: true, manual: '', motivo: '', motivoTxt: '', pv: '', ppor: 'kg', ptxt: '', conf: false };
  render(); setTimeout(() => { $('#conf')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); if (tipo !== 'baixa') (tipo === 'novo' ? $('#eq-nome') : $('#eq-q'))?.focus(); }, 40);
}
function salvarEq() {
  const f = eq, d = eqData(f), em = new Date().toISOString(), novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  if (f.tipo === 'todos') {
    for (const [id, r] of Object.entries(f.linhas)) {
      const q = n(sbNum(r.q)); if (q == null) continue;
      est.produtos[id] = { ...(est.produtos[id] || {}), un: r.un };
      est.movs.push({ id: novoId(), prod: id, tipo: 'contagem', data: d, kg: q * fatorUn(r.un), qtd: q, un: r.un, em });
    }
  } else {
    let id = f.prod;
    if (f.tipo === 'novo') {
      id = 'x-' + normNome(f.nome);
      if (listaProdutos().some(p => p.id === id || normNome(p.nome) === normNome(f.nome))) { toast('Já existe um produto com esse nome.'); return false; }
      est.produtos[id] = { extra: true, nome: f.nome.trim(), manual: f.temCons ? n(sbNum(f.manual)) : 0, un: f.un };
    } else est.produtos[id] = { ...(est.produtos[id] || {}), un: f.un };
    const q = n(sbNum(f.q));
    const mv = { id: novoId(), prod: id, tipo: f.tipo === 'chegou' ? 'entrada' : f.tipo === 'baixa' ? 'baixa' : 'contagem', data: d, kg: q * fatorUn(f.un), qtd: q, un: f.un, obs: (f.obs || '').trim() || undefined, em };
    if (f.tipo === 'baixa') { mv.motivo = f.motivo; if (f.motivo === 'outro') mv.motivoTxt = f.motivoTxt.trim(); }
    if (f.tipo === 'chegou') { const pr = precoDe(f); if (pr) mv.preco = pr; }
    if (nuvem.email) mv.por = nuvem.email;
    const ix = f.editId ? est.movs.findIndex(m => m.id === f.editId) : -1;
    if (ix >= 0) {
      const v = est.movs[ix], antes = { data: v.data, qtd: v.qtd, un: v.un, kg: v.kg, ...(v.preco ? { preco: v.preco } : {}), ...(v.obs ? { obs: v.obs } : {}) };
      mv.id = v.id; mv.em = v.em; mv.alteradoEm = em; mv.alteracoes = [...(v.alteracoes || []), { em, por: nuvem.email || undefined, antes }].slice(-10);
      if (v.por && !mv.por) mv.por = v.por;
      est.movs[ix] = JSON.parse(JSON.stringify(mv));
    } else est.movs.push(JSON.parse(JSON.stringify(mv)));
    estAberto = id;
  }
  if (!gravarEst()) { toast('NÃO SALVOU: o celular está sem espaço.'); return false; }
  acertarSemPeso();
  return true;
}
function estClique(b, d) {
  if (d.vIr) { view = d.vIr; render(); scrollTo(0, 0); return true; }
  if (view !== 'estoque') return false;
  if (d.estab != null) { estAberto = estAberto === d.estab ? null : d.estab; estApagar = null; lembAberto = null; render(); if (estAberto) setTimeout(() => $('#est-det')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30); return true; }
  if (d.eun) { eq.un = { ...eq.un, t: d.eun }; render(); if (porUnidade({ t: d.eun })) setTimeout(() => $(d.eun === 'outro' ? '#eq-unnome' : '#eq-unkg')?.focus(), 40); return true; }
  if (d.edata) { eq.dataOp = d.edata; render(); if (d.edata === 'outro') setTimeout(() => $('#eq-data')?.focus(), 40); return true; }
  if (d.ecns != null) { eq.temCons = d.ecns === '1'; render(); return true; }
  if (d.emot) { eq.motivo = d.emot; render(); if (d.emot === 'outro') setTimeout(() => $('#eq-mot')?.focus(), 40); return true; }
  if (d.epr) { eq.ppor = d.epr; render(); setTimeout(() => $(d.epr === 'outro' ? '#eq-ptxt' : '#eq-pv')?.focus(), 40); return true; }
  if (d.eav) {
    if (d.eav === 'outro') { est.avOutro = true; gravarEst(); render(); setTimeout(() => $('#est-av')?.focus(), 40); return true; }
    est.aviso = +d.eav; est.avOutro = false; gravarEst(); render(); return true;
  }
  switch (d.act) {
    case 'est-chegou': abrirEq('chegou', d.id); return true;
    case 'est-contar': abrirEq('contar', d.id); return true;
    case 'est-baixa': abrirEq('baixa', d.id); return true;
    case 'est-todos': abrirEq('todos'); return true;
    case 'est-novo': abrirEq('novo'); return true;
    case 'eq-cancelar': eq = null; render(); return true;
    case 'eq-seguir': { const e = eqErro(eq); if (e) { toast(e); return true; } eq.conf = true; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); return true; }
    case 'eq-voltar': eq.conf = false; render(); return true;
    case 'eq-ok': { const t = eq.tipo, ed = !!eq.editId; if (salvarEq()) { eq = null; render(); scrollTo(0, 0); toast(ed ? 'Alteração salva ✓' : t === 'chegou' ? 'Entrada salva ✓' : t === 'baixa' ? 'Baixa salva ✓' : t === 'novo' ? 'Produto cadastrado ✓' : 'Estoque salvo ✓'); } return true; }
    case 'est-alt': abrirAlterar(d.id); return true;
    case 'est-fechar': estAberto = null; lembAberto = null; estApagar = null; movsTodos = null; render(); return true;
    case 'lb-abrir': lembAberto = d.id; lembF = null; render(); setTimeout(() => $('.lemb-b')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 40); return true;
    case 'lb-fechar': lembAberto = null; render(); return true;
    case 'gd-ant': case 'gd-prox': { const h = hoje(), dd = gdDia && gdDia < h ? gdDia : h, nd = maisDias(dd, d.act === 'gd-ant' ? -1 : 1); gdDia = nd >= h ? null : nd; render(); return true; }
    case 'est-rel': view = 'relatorio'; render(); setTimeout(() => $('#rel-est')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); return true;
    case 'est-mtodos': movsTodos = movsTodos === d.id ? null : d.id; render(); return true;
    case 'est-apg': estApagar = d.id; render(); return true;
    case 'est-apg-nao': estApagar = null; render(); return true;
    case 'est-apg-sim': est.movs = est.movs.filter(m => m.id !== d.id); estApagar = null; gravarEst(); render(); toast('Registro apagado.'); return true;
    case 'est-tirar': { const id = d.id; delete est.produtos[id]; est.movs = est.movs.filter(m => m.prod !== id); estAberto = null; gravarEst(); render(); toast('Produto tirado.'); return true; }
  }
  return false;
}
function estInput(e) {
  const t = e.target; if (view !== 'estoque' || !eq) return false;
  const d = t.dataset;
  if (d.eqt) { eq.linhas[d.eqt].q = t.value; return true; }
  if (d.eqtk) { eq.linhas[d.eqtk].un.kg = n(sbNum(t.value)); return true; }
  if (d.eqtn) { eq.linhas[d.eqtn].un.nome = t.value; return true; }
  const map = { 'eq-q': 'q', 'eq-obs': 'obs', 'eq-nome': 'nome', 'eq-manual': 'manual', 'eq-mot': 'motivoTxt', 'eq-pv': 'pv', 'eq-ptxt': 'ptxt' };
  if (map[t.id]) { eq[map[t.id]] = t.value; return true; }
  if (t.id === 'eq-unkg') { eq.un.kg = n(sbNum(t.value)); return true; }
  if (t.id === 'eq-unnome') { eq.un.nome = t.value; return true; }
  return false;
}
function estChange(e) {
  const t = e.target; if (view !== 'estoque') return false;
  if (t.dataset.estun && eq) { eq.linhas[t.dataset.estun].un = { ...eq.linhas[t.dataset.estun].un, t: t.value }; render(); return true; }
  if (t.id === 'eq-data' && eq) { eq.data = t.value; t.blur(); return true; }
  if ((t.id === 'lb-data' || t.id === 'lb-hora') && lembF) {   // não fecha a roda da hora no meio: só atualiza o botão
    if (t.value) lembF[t.id === 'lb-data' ? 'data' : 'hora'] = t.value;
    const a = document.querySelector('.lemb-a'), h = hoje();
    if (a) {
      const dv = lembF.data && lembF.data >= h ? lembF.data : a.dataset.d, hv = /^\d\d:\d\d$/.test(lembF.hora) ? lembF.hora : a.dataset.h;
      a.dataset.d = dv; a.dataset.h = hv; a.href = agUrl(a.dataset.t, dv, hv, a.dataset.n); a.textContent = `Criar lembrete para ${ddmm(dv)} às ${hv}`;
    }
    return true;
  }
  if (t.id === 'est-av') { const v = parseInt(t.value, 10); if (v >= 1 && v <= 60) { est.aviso = v; gravarEst(); render(); } else toast('Escreva de 1 a 60 dias.'); return true; }
  return false;
}

// ---------- conta do GTF Milk e banco da fazenda ----------
let ct = { email: '', msg: '', regraAberta: false };
const ESTADO_TXT = { desligado: 'Entrar', entrando: 'Entrando', lendo: 'Conectando', ok: 'Banco', 'sem-permissao': 'Sem acesso', 'so-leite': 'Sem acesso', erro: 'Sem sinal', saiu: 'Entrar' };
function marcarNuvem() {
  const b = $('#conta-b'); if (!b) return;
  b.dataset.st = nuvem.estado; b.querySelector('span').textContent = ESTADO_TXT[nuvem.estado] || '';
  const sub = $('#sub-hd'); if (sub) sub.textContent = nuvem.estado === 'ok' ? 'GTF Milk · banco da fazenda' : APP.sub;
}
const ERRO_LOGIN = { 'auth/invalid-credential': 'E-mail ou senha errados.', 'auth/wrong-password': 'E-mail ou senha errados.', 'auth/user-not-found': 'Esse e-mail não tem conta no GTF Milk.', 'auth/invalid-email': 'E-mail inválido.', 'auth/too-many-requests': 'Muitas tentativas. Espere uns minutos.', 'auth/network-request-failed': 'Sem internet agora. Tente com sinal.', 'auth/user-disabled': 'Essa conta está desativada.' };
// embaixo do Tratador: de onde veio (ou por que ainda não veio) do app do trato, com o botão para puxar
function dicaTrato(r) {
  if (modo === 'salvo') return '';
  if (r._tratAuto && !r._tratMexido && (r.tratador || '').trim()) return `<p class="dica" id="trat-auto" style="margin:8px 0 0">✓ Veio do app do trato: quem os tratadores marcaram neste dia. Toque num nome para mudar.</p>`;
  const l = (ler(K_EQTR, {}) || {})[diaSel];
  const pq = semLogin() ? '' : nuvem.campo && nuvem.campo !== 'ok' ? `Não consegui ler o app do trato agora (${esc(nuvem.campo)}).`
    : nuvem.campo !== 'ok' ? 'Lendo o app do trato…'
    : l && l.length ? `No app do trato: <b>${esc(nomesUnicos(l).join(', '))}</b>.`
    : `No app do trato ainda ninguém marcou os tratadores ${diaSel === hoje() ? 'de hoje' : 'deste dia'}. Quando marcarem lá, aparece aqui sozinho.`;
  return `<div class="trat-puxa" style="margin-top:8px"><p class="dica" style="margin:0">${pq}</p>${l && l.length ? '<button class="btn lin" style="margin-top:8px" data-act="trat-puxar">Puxar do app do trato</button>' : ''}</div>`;
}
const semLogin = () => !TRATO && (nuvem.estado === 'desligado' || nuvem.estado === 'saiu');
let eraParede = null;
function telaConta() {
  const e = nuvem.estado, adm = nuvem.email === ADMIN;
  const regra = `<details class="regra" ${ct.regraAberta ? 'open' : ''}><summary>Ver o bloco da regra</summary><pre id="regra-txt">${esc(REGRA)}</pre><button class="btn lin full" data-act="regra-copiar">Copiar o bloco</button></details>`;
  if (e === 'desligado' || e === 'saiu' || e === 'entrando') return `
  <section class="card">${tit('nuvem', 'Entrar com a conta do GTF Milk')}
    ${TRATO ? `<p class="dica" style="margin:0 0 12px">Com o login, a produção, as sobras, o estoque e os relatórios ficam no <b>banco da fazenda</b>: iguais para você, a Ana, o Fahdo e quem tiver acesso no GTF Milk. Sem login, ficam só neste celular.</p>`
      : `<div class="aviso alt" style="margin:0 0 12px"><b>Para usar a Produção diária, entre com a conta.</b><br><small>Assim cada dia salvo vai na hora para o banco da fazenda e não se perde se algo acontecer com o celular.</small></div>`}
    <div class="f"><label for="ct-email">Usuário ou e-mail do GTF Milk</label><input class="txt" id="ct-email" type="text" inputmode="email" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="username" placeholder="ex.: ana" value="${esc(ct.email)}"></div>
    <div class="f" style="margin-top:10px"><label for="ct-senha">Senha do GTF Milk</label><input class="txt" id="ct-senha" type="password" autocomplete="current-password"></div>
    ${ct.msg ? `<p class="dica" style="color:var(--danger);font-weight:700">${esc(ct.msg)}</p>` : ''}
    <button class="btn pri full grande-b" style="margin-top:12px" data-act="ct-entrar" ${e === 'entrando' ? 'disabled' : ''}>${e === 'entrando' ? 'Entrando…' : 'Entrar'}</button>
    <p style="text-align:center;margin:10px 0 0"><button class="hoje-btn" data-act="ct-esqueci">Esqueci a senha</button></p>
    <p class="dica">Os dados que já estão neste celular sobem junto na primeira vez.</p>
  </section>`;
  const cab = `<section class="card">${tit('nuvem', 'Conta do GTF Milk')}<p style="margin:0 0 6px"><b>${esc(nuvem.email)}</b></p>`;
  if (e === 'ok') return cab + `<div class="aviso ok" style="margin:0"><b>✓ Ligado ao banco da fazenda</b><br><small>Produção, sobras e estoque iguais para todos os líderes com acesso. Sem sinal, o app guarda no celular e manda depois.${nuvem.ultimo ? ` Última atualização ${quando(nuvem.ultimo)}.` : ''}</small></div>
    <button class="btn lin full" style="margin-top:12px" data-act="ct-sair">Sair da conta</button></section>
    ${adm ? `<section class="card">${tit('rebanho', 'Quem vê')}<p class="dica" style="margin:0">Para a Ana, o Fahdo ou outro líder: no GTF Milk, Líderes → Editar → marque <b>Pode ver produção e estoque</b>. Eles entram neste app com o mesmo e-mail e senha do GTF Milk. Para quem só lança o leite (ex.: a veterinária): marque <b>Só a Produção diária (leite)</b>; essa pessoa entra só na Produção diária.</p></section>` : ''}
    ${APP.id === 'trato' ? `<section class="card">${tit('cocho', 'Envio automático dos tratadores')}${nuvem.campo === 'ok' ? `<p class="dica" style="margin:0"><b style="color:var(--brand)">✓ Recebendo</b>: o que os tratadores salvam chega sozinho aqui quando o celular deles tem internet.</p>` : nuvem.campo === 'permission-denied' && adm ? `<p class="dica" style="margin:0 0 8px">O banco ainda não aceita o envio dos tratadores. No Firebase → Firestore → Regras, cole este bloco acima de <code>// Todo o resto fica fechado.</code> e publique:</p><pre class="regra">${esc(REGRA_CAMPO)}</pre>` : `<p class="dica" style="margin:0">Conectando…</p>`}</section>` : ''}`;
  if (e === 'lendo') return cab + `<p class="dica">Conectando ao banco da fazenda…</p></section>`;
  if (e === 'so-leite') return cab + `<div class="aviso est-al" style="margin:0"><b>Seu acesso é só da Produção diária.</b><br><small>Este login lança o leite no app Produção diária. O Trato e Estoque é dos líderes.</small></div>
      <a class="btn pri full" href="../producao/" style="margin-top:12px;text-decoration:none;text-align:center">Abrir a Produção diária</a><button class="btn lin full" style="margin-top:10px" data-act="ct-sair">Sair</button></section>`;
  if (e === 'sem-permissao') return cab + (adm ? `<div class="aviso est-al" style="margin:0"><b>O banco ainda não aceita estes dados.</b><br><small>Falta publicar a regra no Firebase (uma vez só). Enquanto isso, tudo fica neste celular e sobe sozinho quando a regra estiver publicada.</small></div>
    <ol class="passos"><li>No computador, abra <b>console.firebase.google.com</b> → projeto <b>gtf-milk-campo</b> → Firestore Database → <b>Regras</b>.</li><li>Cole o bloco abaixo <b>antes das duas últimas linhas</b> que têm só <code>}</code>.</li><li>Toque em <b>Publicar</b> e depois em <b>Tentar de novo</b> aqui.</li></ol>${regra}`
    : `<div class="aviso est-al" style="margin:0"><b>Seu usuário ainda não tem acesso.</b><br><small>${TRATO ? 'Peça ao Ivonei para marcar <b>Pode ver produção e estoque</b> para você no GTF Milk (Líderes → Editar).' : 'Peça ao Ivonei para marcar <b>Só a Produção diária (leite)</b> para você no GTF Milk (Admin → Líderes → Editar) e salvar. Depois toque em <b>Tentar de novo</b>.'}</small></div>`) +
    `<div class="row" style="margin-top:12px"><button class="btn pri" data-act="ct-tentar">Tentar de novo</button><button class="btn lin" data-act="ct-sair">Sair</button></div></section>`;
  return cab + `<div class="aviso" style="margin:0"><b>Sem conexão com o banco agora.</b><br><small>Os dados ficam neste celular e sobem quando voltar o sinal.</small></div><div class="row" style="margin-top:12px"><button class="btn pri" data-act="ct-tentar">Tentar de novo</button><button class="btn lin" data-act="ct-sair">Sair</button></div></section>`;
}
async function contaClique(b, d) {
  switch (d.act) {
    case 'trest-ok': gravar('prod.aviso.trest', true); render(); return true;
    case 'conta': view = 'conta'; ct.msg = ''; render(); scrollTo(0, 0); return true;
    case 'ct-entrar': {
      const em = ($('#ct-email')?.value || '').trim(), se = $('#ct-senha')?.value || '';
      ct.email = em; if (!em || !se) { ct.msg = 'Escreva o e-mail e a senha.'; render(); return true; }
      ct.msg = ''; try { await entrar(em, se); } catch (e) { ct.msg = ERRO_LOGIN[e && e.code] || 'Não consegui entrar. Confira e tente de novo.'; } render(); return true;
    }
    case 'ct-esqueci': {
      const em = ($('#ct-email')?.value || '').trim(); ct.email = em;
      if (!em) { ct.msg = 'Escreva o seu e-mail primeiro.'; render(); return true; }
      try { await esqueci(em); toast('Mandamos um link para trocar a senha. Veja o e-mail.'); ct.msg = ''; } catch (e) { ct.msg = ERRO_LOGIN[e && e.code] || 'Não consegui mandar o e-mail.'; render(); }
      return true;
    }
    case 'ct-sair': { const f = TRATO ? null : nuvemFaltam(K_DIAS); if (f && f.length) { toast(`Ainda tem ${f.length === 1 ? '1 dia' : f.length + ' dias'} que não chegou no banco. Espere ter internet para sair.`); return true; } }
      await sair(); render(); toast('Saiu da conta. Os dados continuam neste celular.'); return true;
    case 'ct-tentar': nuvemTentarDeNovo(); render(); return true;
    case 'regra-copiar': {
      ct.regraAberta = true;
      try { await navigator.clipboard.writeText(REGRA); toast('Bloco copiado ✓'); }
      catch { const r = document.createRange(), el = $('#regra-txt'); if (el) { r.selectNodeContents(el); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } toast('Selecionei o bloco: toque em Copiar.'); }
      return true;
    }
  }
  return false;
}
// quando outro líder muda algo no banco: recarrega e redesenha (sem atrapalhar quem está digitando)
let redesenhar = false;
function recarregar() {
  dias = ler(K_DIAS, {}); sobras = ler(K_SOB, {}); tratosReg = ler(K_TRR, {}); est = ler(K_EST, null) || { produtos: {}, movs: [], aviso: 3 };
  aplicarCorte(); // os dois apps dividem o mesmo armazenamento no celular
  if (view === 'lancar' && modo === 'salvo') form = null;
  if ((view === 'trato' || view === 'sobras') && sb.form && sb.modo === 'salvo') sb.form = null;
  renderSeguro();
}
function renderSeguro() {
  const a = document.activeElement;
  if (a && a.closest && a.closest('#main') && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { redesenhar = true; return; }
  render(); redesenhar = false;
}
document.addEventListener('focusout', () => setTimeout(() => { if (redesenhar) renderSeguro(); }, 50));

function montarNav() {
  const nv = $('nav div'); if (!nv) return;
  nv.innerHTML = NAV.map(([v, t, i]) => `<button data-v="${v}">${ic(i)}${t}</button>`).join('');
  nv.classList.toggle('n4', NAV.length === 4);
}
function render() {
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === view ? 'page' : 'false'));
  if (view === 'lancar' && !form) abrirDia(diaSel);
  // Produção diária: só com login (assim cada dia salvo vai na hora para o banco da fazenda e não fica só no celular)
  const parede = semLogin() || (TRATO && nuvem.estado === 'so-leite'); $('nav').hidden = parede;
  if (parede) { $('#main').innerHTML = telaConta(); marcarNuvem(); marcarEstado(); return; }
  $('#main').innerHTML = view === 'lancar' ? avisoTrest() + avisoBanco() + telaLancar() : view === 'mes' ? telaMes() : view === 'trato' ? (TRATO ? bannerEstoque() + telaTrato() : telaTratoAbas()) : view === 'sobras' ? bannerEstoque() + telaSobras() : view === 'relatorio' ? telaRelatorio() : view === 'estoque' ? telaEstoque() : view === 'conta' ? telaConta() : telaPlanilha();
  marcarNuvem();
  marcarEstado();
}
function atualizarContas() { // só os números calculados, sem redesenhar a tela (não fecha o teclado)
  const c = contas(form);
  const res = document.querySelectorAll('.res b');
  if (res.length === 3) { res[0].textContent = fmt(c.L); res[1].textContent = fmt(c.M, 2); res[2].textContent = fmt(c.N, 2); }
  const calc = document.querySelectorAll('.calc');
  calc.forEach(e => { if (e.firstElementChild.textContent.startsWith('Vacas aproveitando')) e.lastElementChild.textContent = fmt(c.D); });
}

// ---------- eventos ----------
document.addEventListener('input', e => {
  if (e.target.dataset && e.target.dataset.tl && tl) { tl.v[e.target.dataset.tl] = e.target.value.split(',')[0].replace(/\D/g, '').slice(0, /NOVILH/i.test(e.target.dataset.tl) ? 5 : 3); return; }
  if (e.target.id === 't-peso') { gravar(K_PESO, +e.target.value.split(',')[0].replace(/\D/g, '').slice(0, 5) || ''); const x = $('#t-peso-tab'); if (x) x.outerHTML = dietaPeso(loteAtual()); return; }
  if (e.target.id === 'tl-outro' && tl) { tl.outroTxt = e.target.value; return; }
  if (e.target.id === 'tl-obs-txt' && tlObs) { tlObs.txt = e.target.value; return; }
  if (sbInput(e) || estInput(e)) return;
  if (e.target.id === 'per-de' || e.target.id === 'per-ate') {
    if (e.target.id === 'per-de') perDe = e.target.value; else perAte = e.target.value;
    atualizarPeriodo(); return;
  }
  if (e.target.id === 't-tratos-n') {
    const v = parseInt(e.target.value.replace(/\D/g, ''), 10), l = loteAtual();
    setTratos(l, { outro: true, n: v >= 1 && v <= 6 ? v : null });
    const f = $('#t-tratos-falta'); if (f) f.hidden = v >= 1 && v <= 6;
    return;
  }
  if (e.target.id === 'f-oc-outros') {
    oc.texto = e.target.value; comporOcorr(); guardarRascunho();
    const f = $('#oc-falta'); if (f) f.hidden = !!oc.texto.trim();
    return;
  }
  const k = e.target.dataset.k;
  if (!k || view !== 'lancar') return;
  let v = e.target.value;
  if (k !== 'ocorrencias') { v = v.replace(/\s/g, ''); if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); v = v.replace(',', '.'); }
  form[k] = v;
  atualizarContas(); guardarRascunho();
});
document.addEventListener('click', async e => {
  const lk = e.target.closest('a[data-lbcriar]');
  if (lk) { const id = lk.dataset.lbcriar, L = lembretes(); L[id] = { data: lk.dataset.d, hora: lk.dataset.h, em: new Date().toISOString() }; gravar(K_LEMB, L); lembAberto = null; setTimeout(() => { render(); toast('Siga a página verde para salvar o lembrete na agenda.'); }, 600); return; }
  const hv = e.target.closest('tr[data-hvd]'); if (hv) { hvAberto = hvAberto === hv.dataset.hvd ? '' : hv.dataset.hvd; render(); return; }
  const pt = e.target.closest('[data-ponto]');
  if (pt) { pontoSel = pontoSel === pt.dataset.ponto ? null : pt.dataset.ponto; render(); return; }
  const b = e.target.closest('button,[data-abrir]');
  if (!b) return;
  const d = b.dataset;
  if ((view === 'trato' || view === 'sobras' || view === 'relatorio') && sbClique(b, d)) return;
  if (b.closest('nav') && d.v) { view = d.v; if (TRATO) gravar(K_VIEW, view); if (view === 'lancar') abrirDia(diaSel); if (view === 'estoque') eq = null; if (view === 'sobras') sb.form = null; render(); scrollTo(0, 0); return; }
  if (estClique(b, d)) return;
  if (await contaClique(b, d)) return;
  if (d.abrir) { abrirDia(d.abrir); view = 'lancar'; render(); scrollTo(0, 0); return; }
  if (d.step) { const v = Math.max(0, (n(form[d.step]) || 0) + +d.d); form[d.step] = v || ''; $('#f-' + d.step).value = form[d.step]; guardarRascunho(); return; }
  if (d.trat) {
    const sel = String(form.tratador || '').split('/').map(s => s.trim()).filter(Boolean);
    const i = sel.indexOf(d.trat); i >= 0 ? sel.splice(i, 1) : sel.push(d.trat);
    form.tratador = sel.join('/'); form._tratMexido = true; b.setAttribute('aria-pressed', i < 0); $('#trat-auto')?.remove(); guardarRascunho(); return;
  }
  if (d.oc) {
    const i = oc.sel.indexOf(d.oc); i >= 0 ? oc.sel.splice(i, 1) : oc.sel.push(d.oc);
    b.setAttribute('aria-pressed', i < 0); comporOcorr(); guardarRascunho(); return;
  }
  if (d.lote != null && d.lote !== '') { gravar(K_TLOTE, +d.lote); render(); return; }
  if (d.tv) { const l = loteAtual(); setVacas(vacasDe(l) + +d.tv); render(); return; }
  if (d.ttr) {
    const l = loteAtual();
    if (d.ttr === 'outro') { const t = ler(K_TTRATOS, {})[l.aba]; setTratos(l, t && t.outro ? null : { outro: true, n: null }); render(); if (!(t && t.outro)) setTimeout(() => $('#t-tratos-n')?.focus(), 50); return; }
    setTratos(l, { n: +d.ttr, outro: false }); render(); return;
  }
  if (d.tvset) { setVacas(+d.tvset); render(); return; }
  if (d.per) {
    per = d.per;
    if (per === 'outro' && !perDe && !perAte) { perDe = `${mesDe(hoje())}-01`; perAte = hoje(); } // começa com este mês até hoje; troque as datas
    render(); return;
  }
  switch (d.act) {
    case 'dia': { const nd = maisDias(diaSel, +d.d); if (nd > hoje()) return; abrirDia(nd); render(); return; }
    case 'hoje': abrirDia(hoje()); render(); return;
    case 'mes': { const m = mesMais(mesSel, +d.d); if (m > mesDe(hoje())) return; mesSel = m; pontoSel = null; render(); return; }
    case 'oc-outros': oc.outros = !oc.outros; comporOcorr(); guardarRascunho(); render(); if (oc.outros) setTimeout(() => $('#f-oc-outros')?.focus(), 50); return;
    case 'trat-puxar': { const l = (ler(K_EQTR, {}) || {})[diaSel]; if (!l || !l.length) { toast('No app do trato não tem tratadores marcados neste dia.'); return; }
      form.tratador = nomesUnicos(l).join('/'); form._tratAuto = true; form._tratMexido = false; guardarRascunho(); render(); toast('Tratadores puxados do app do trato ✓'); return; }
    case 'outro-trat': outroTrat = !outroTrat; render(); if (outroTrat) setTimeout(() => $('#f-trat-outro')?.focus(), 50); return;
    case 'add-trat': {
      const nome = ($('#f-trat-outro')?.value || '').trim().replace(/\//g, ' ');
      if (!nome) { toast('Escreva o nome.'); $('#f-trat-outro')?.focus(); return; }
      const novos = ler(K_TRAT, []); if (!novos.includes(nome)) { novos.push(nome); gravar(K_TRAT, novos); }
      const sel = String(form.tratador || '').split('/').map(s => s.trim()).filter(Boolean); if (!sel.includes(nome)) sel.push(nome);
      form.tratador = sel.join('/'); form._tratMexido = true; outroTrat = false; guardarRascunho(); render(); return;
    }
    case 'salvar': {
      clearTimeout(tRasc);
      if (oc.outros && !oc.texto.trim()) { toast('Escreva o que ocorreu em Outros, ou desmarque.'); $('#f-oc-outros')?.focus(); return; }
      if (n(form.vendida) == null) { toast('Preencha a produção vendida antes de salvar.'); $('#f-vendida')?.focus(); return; }
      conf = 'salvar'; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); return;
    }
    case 'salvar-sim': {
      const r = limpo(form); r.salvoEm = new Date().toISOString();
      dias[diaSel] = r; delete rasc[diaSel];
      if (!salvarTudo()) { toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      gravarRasc(); modo = 'salvo'; conf = null; form = { ...r }; render(); scrollTo(0, 0);
      const d0 = deIso(diaSel); toast(`Dia ${d0.getDate()}/${pad(d0.getMonth() + 1)} salvo ✓`); return;
    }
    case 'alterar': conf = 'alterar'; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); return;
    case 'alterar-sim': modo = 'editando'; conf = null; render(); scrollTo(0, 0); toast('Pode alterar. No fim, toque em Salvar alteração.'); return;
    case 'salvar-alt': {
      clearTimeout(tRasc);
      if (oc.outros && !oc.texto.trim()) { toast('Escreva o que ocorreu em Outros, ou desmarque.'); $('#f-oc-outros')?.focus(); return; }
      if (n(form.vendida) == null) { toast('A produção vendida não pode ficar vazia.'); $('#f-vendida')?.focus(); return; }
      if (!mudancas(dias[diaSel] || {}, limpo(form)).length) { delete rasc[diaSel]; gravarRasc(); abrirDia(diaSel); render(); toast('Nada foi mudado.'); return; }
      conf = 'salvar-alt'; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); return;
    }
    case 'salvar-alt-sim': {
      const velho = dias[diaSel] || {}, r = limpo(form), agora = new Date().toISOString();
      r.salvoEm = velho.salvoEm || velho.atualizado || agora; r.alteradoEm = agora;
      r.alteracoes = [...(velho.alteracoes || []), { em: agora, mud: mudancas(velho, r).map(m => [m.t, m.de, m.para]) }].slice(-10);
      dias[diaSel] = r; delete rasc[diaSel];
      if (!salvarTudo()) { toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      gravarRasc(); modo = 'salvo'; conf = null; form = { ...r }; lerOcorr(form.ocorrencias); render(); scrollTo(0, 0); toast('Alteração salva ✓'); return;
    }
    case 'cancelar-alt': delete rasc[diaSel]; gravarRasc(); form = null; abrirDia(diaSel); render(); scrollTo(0, 0); toast('Alteração cancelada. Ficou como estava.'); return;
    case 'conf-nao': conf = null; render(); return;
    case 'apagar': conf = 'apagar'; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); return;
    case 'apagar-sim': delete dias[diaSel]; delete rasc[diaSel]; salvarTudo(); gravarRasc(); form = null; abrirDia(diaSel); render(); toast('Dia apagado.'); return;
    case 'semente': {
      let c = 0; for (const [k, r] of Object.entries(SEMENTE)) if (!dias[k]) { dias[k] = { ...r }; c++; }
      salvarTudo(); gravar(K_SEM, true); render(); toast(`${c} dias trazidos da planilha do Paulo.`); return;
    }
    case 'copia-voltar': { // só traz os dias que não estão no celular (não troca nenhum)
      const bak = (ler('prod.backup.v1', []) || []).filter(b => b && b.dados && b.dados['prod.dias.v1']), c = bak.length ? bak[bak.length - 1].dados['prod.dias.v1'] : {};
      let nv = 0; for (const [k, r] of Object.entries(c || {})) if (!dias[k]) { dias[k] = r; nv++; }
      if (!nv) { toast('Nada para trazer.'); return; }
      if (!salvarTudo()) { toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      render(); toast(`${nv} dias trazidos de volta ✓`); return;
    }
    case 'semente-nao': gravar(K_SEM, true); render(); return;
    case 'exp-share': case 'exp-baixar': exportar(d.act === 'exp-share', b); return;
  }
});
document.addEventListener('change', async e => {
  if (estChange(e)) return;
  if (e.target.id === 'rel-de' || e.target.id === 'rel-ate') { rel[e.target.id === 'rel-de' ? 'de' : 'ate'] = e.target.value; e.target.blur(); render(); return; }
  if (e.target.id === 'rel-min' || e.target.id === 'rel-max') {
    const a = n(sbNum($('#rel-min').value)), z = n(sbNum($('#rel-max').value));
    if (a == null || z == null || a < 0 || z <= a || z > 50) { toast('Faixa inválida: o mínimo tem que ser menor que o máximo.'); render(); return; }
    gravar(K_FAIXA, { min: a, max: z }); render(); return;
  }
  if (e.target.id === 'sb-imp') { const a = e.target.files && e.target.files[0]; e.target.value = ''; if (a) sbLerArquivo(a); return; }
  if (e.target.id === 'cu-imp') { const a = e.target.files && e.target.files[0]; e.target.value = ''; if (a) cuLerArquivo(a); return; }
  if (e.target.id === 't-tratos-n') { render(); return; }
  if (e.target.id === 'per-de' || e.target.id === 'per-ate') {
    if (e.target.id === 'per-de') perDe = e.target.value; else perAte = e.target.value;
    atualizarPeriodo(); return;
  }
  if (e.target.id !== 'imp' || !e.target.files[0]) return;
  const arq = e.target.files[0]; e.target.value = '';
  toast('Lendo a planilha…');
  try {
    const { lerPlanilha } = await import('./planilha.js');
    const achados = await lerPlanilha(arq);
    let novos = 0, ja = 0;
    for (const [k, r] of Object.entries(achados)) { if (dias[k]) { ja++; continue; } dias[k] = r; novos++; }
    salvarTudo(); render();
    toast(novos ? `${novos} dias trazidos${ja ? `, ${ja} já estavam no app` : ''}.` : ja ? `Nada novo: os ${ja} dias já estavam no app.` : 'Não achei dias lançados nessa planilha.');
  } catch (err) { console.error(err); toast('Não consegui ler essa planilha.'); }
});

async function exportar(compartilhar, botao) {
  const p = periodo();
  if (p.erro) { toast(p.erro); atualizarPeriodo(); $(perDe ? '#per-ate' : '#per-de')?.focus(); return; }
  const sel = Object.fromEntries(diasNoPeriodo(p));
  if (!Object.keys(sel).length) { toast('Não há dias lançados nesse período.'); return; }
  botao.disabled = true; const txt = botao.textContent; botao.textContent = 'Gerando…';
  try {
    const { gerarPlanilha } = await import('./planilha.js');
    const blob = await gerarPlanilha(sel, per === 'outro' ? { de: p.de, ate: p.ate } : {});
    const nome = per === 'outro' ? `Producao diaria GTF ${dataBR(p.de).replace(/\//g, '-')} a ${dataBR(p.ate).replace(/\//g, '-')}.xlsx` : `Producao diaria GTF ${hoje()}.xlsx`;
    const arq = new File([blob], nome, { type: blob.type });
    gravar(K_EXP, new Date().toISOString());
    if (compartilhar && navigator.canShare && navigator.canShare({ files: [arq] })) {
      try { await navigator.share({ files: [arq], title: 'Produção diária GTF' }); } catch (err) { if (err && err.name !== 'AbortError') throw err; }
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    }
    render();
  } catch (err) { console.error(err); toast('Não consegui gerar a planilha.'); botao.disabled = false; botao.textContent = txt; }
}

// ---------- início ----------
if (!TRATO && !Object.keys(dias).length && !ler(K_SEM, false) && !ler('prod.nuvem.on', false)) view = 'planilha'; // primeira vez: oferece trazer os dados do Paulo
aplicarCorte();
montarNav();
render();
if (APP.id === 'trato') nuvemCampo(chegouDoCampo);
else nuvemCampo(docs => { // Produção diária: quem tratou em cada dia, do app do trato (Trato GTF)
  const por = {}, eq = {};
  for (const x of Object.values(docs || {})) {
    const t = x && x.tipo === 'trato' && x.d; if (!t || !t.dia) continue;
    if (x.sub === 'equipe') { if (Array.isArray(t.equipe) && (!eq[t.dia] || (t.em || '') > eq[t.dia].em)) eq[t.dia] = { nomes: t.equipe, em: t.em || '' }; continue; }
    if (!t.id || t.cancelado) continue;
    (por[t.dia] = por[t.dia] || []).push(...(t.equipe && t.equipe.length ? t.equipe : separaNomes(t.tratador).filter(y => !/l[ií]der/i.test(y))));
  }
  const out = {};
  for (const d of new Set([...Object.keys(por), ...Object.keys(eq)])) { const l = nomesUnicos([...(eq[d] ? eq[d].nomes : []), ...(por[d] || [])]); if (l.length) out[d] = l; }
  if (JSON.stringify(out) === JSON.stringify(ler(K_EQTR, {}))) return;
  gravar(K_EQTR, out);
  if (puxarTratadores() && view === 'lancar' && !conf && !document.activeElement?.matches('input,textarea')) render();
});
nuvemIniciar(recarregar, () => { marcarNuvem(); const p = semLogin() || (TRATO && nuvem.estado === 'so-leite'); if (view === 'lancar' && !p) { const tp = $('.trat-puxa'); if (tp && form) tp.outerHTML = dicaTrato(form); const e = $('#estado'); if (e && modo === 'salvo') e.outerHTML = estadoHtml(); const a = $('#aviso-banco'), h = avisoBanco(); if (a) a.outerHTML = h || ''; else if (h) $('#main').insertAdjacentHTML('afterbegin', h); } if (view === 'conta' || view === 'planilha' || p || p !== eraParede) renderSeguro(); eraParede = p; });
// atualização automática: ao voltar para o app, procura versão nova; quando ela assume, recarrega (sem atrapalhar quem está digitando)
if ('serviceWorker' in navigator) {
  const tinhaSW = !!navigator.serviceWorker.controller;
  let pendente = false, recarregou = false;
  const ocioso = () => { const a = document.activeElement; return !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && !document.querySelector('#conf'); };
  const recarregar = () => { if (recarregou) return; recarregou = true; location.reload(); };
  navigator.serviceWorker.register('sw.js').then(reg => {
    const checar = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (pendente) recarregar(); else checar(); });
    setInterval(checar, 20 * 60 * 1000);
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!tinhaSW) return; // primeira vez que instala: já está na versão nova
    if (ocioso()) recarregar(); else pendente = true;
  });
}
document.addEventListener('visibilitychange', () => { // virou o dia com o app aberto
  if (document.visibilityState === 'visible' && view === 'lancar' && !dias[diaSel] && diaSel !== hoje() && form && form._herdado) { abrirDia(hoje()); render(); }
});
