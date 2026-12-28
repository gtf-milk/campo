// Trato GTF — app dos tratadores (GTF Milk). Só trato e sobras: nenhum dado de produção de leite.
// Cada tratador entra com o usuário e a senha dele (cadastrados pelo Ivonei no GTF Milk). O que ele salva fica no celular
// e sobe sozinho para o banco da fazenda; o WhatsApp fica de reserva.
import { TRATO_PADRAO } from './trato-padrao.js';
import { PB, fechaPB, juntaPB } from './pos-baixa.js';
import { envio, envioIniciar, envioAgendar, envioDiasOk, historico, conta, entrar, sairConta, criado, historicoAtualizar } from './envio.js';
import { vacasPorDia, tabelaVacasHtml, HV_CSS } from './historico-tratos.js';
document.head.insertAdjacentHTML('beforeend', `<style>${HV_CSS}</style>`);
import { gastoDia, gastoCard, GD_CSS } from './gasto-dia.js';
document.head.insertAdjacentHTML('beforeend', `<style>${GD_CSS}</style>`);
let gdDia = null; // dia aberto no "Gasto do dia por item" (null = hoje)

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SEMANA_L = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const K_CFG = 'tr.cfg.v1', K_TLOTE = 'tr.trato.lote', K_TVACAS = 'tr.trato.vacas', K_TTRATOS = 'tr.trato.tratos', K_VIEW = 'tr.view';
const K_SOB = 'tr.sobras.v1', K_SOBR = 'tr.sobras.rasc.v1', K_ENV = 'tr.enviados.v1', K_TARA = 'tr.tara', K_TRREG = 'tr.tratos.v1', K_BX = 'tr.baixas.v1';

// ---------- armazenamento ----------
const ler = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); if (k === K_TRREG || k === K_SOB || k === K_BX) setTimeout(() => envioAgendar(), 0); return true; } catch { return false; } };
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
let cfg = null, sobras = ler(K_SOB, {}), sobRasc = ler(K_SOBR, {}), enviados = ler(K_ENV, {}), tratosReg = ler(K_TRREG, {}), baixas = ler(K_BX, {});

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
  calendario: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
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

// ---------- estado da tela ----------
const vistaSalva = () => (['sobras', 'historico'].includes(ler(K_VIEW, 'trato')) ? ler(K_VIEW, 'trato') : 'trato');
let view = vistaSalva();
let lg = { usuario: '', erro: '', busy: false }, sairConf = false; // tela de entrar / sair
const sincConta = () => { cfg = conta.estado === 'dentro' ? { nome: conta.nome, uid: conta.uid, usuario: conta.usuario } : null; };
sincConta();

// ---------- trato: tabela de arraçoamento (travada) ----------
const tabelaTrato = () => TRATO_PADRAO;
const nomeLote = l => l.aba.replace(/^lote\s*/i, 'Lote ').replace(/\s+/g, ' ').toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase()).replace(/\bCcs\b/, 'CCS');
let loteSel = null; // o tratador escolhe o lote toda vez (o app não abre com lote marcado, para não salvar no lote errado)
function loteAtual() { const tab = tabelaTrato(); return tab.lotes[Math.min(loteSel ?? 0, tab.lotes.length - 1)]; }
function tratosDe() { return { n: 1, outro: false }; } // um trato por dia: o trato leva o dia inteiro do lote
function vacasDe(l) {
  const v = Math.round(+ler(K_TVACAS, {})[l.aba]);
  return v >= 1 ? Math.min(999, v) : l.vacas[Math.floor(l.vacas.length / 2)] || 1;
}
function setVacas(v) { const l = loteAtual(), vs = ler(K_TVACAS, {}); vs[l.aba] = Math.max(1, Math.min(999, Math.round(v) || 1)); gravar(K_TVACAS, vs); }
function setTratos(l, t) { const o = ler(K_TTRATOS, {}); o[l.aba] = t; gravar(K_TTRATOS, o); }
// ---------- confirmar o trato: só depois de confirmado ele conta para o estoque do Ivonei ----------
let trConf = null; // { tipo: 'confirmar' | 'cancelar', id? }
// os tratos de todos os celulares (chegam pelo banco) + os deste celular; vale o mais novo (alterado ou cancelado depois)
const marcaT = t => [t.em, t.alteradoEm, t.obsEm, t.cancelado && t.cancelado.em].filter(Boolean).sort().pop() || '';
function todosTratos() {
  const o = { ...historico.tratos };
  for (const t of Object.values(tratosReg)) if (!o[t.id] || marcaT(t) >= marcaT(o[t.id])) o[t.id] = t;
  return o;
}
const meu = t => !!tratosReg[t.id]; // só quem salvou pode alterar ou cancelar
const tratosDoDia = (dia, aba) => Object.values(todosTratos()).filter(t => t.dia === dia && t.aba === aba && !t.cancelado).sort((a, b) => (a.em < b.em ? -1 : 1));
const hhmm = t => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const ordinal = n => `${n}º`;
// novilhas e vacas secas: o tratador digita o PESO CHEIO da mistura (kg) e o app reparte pela % de cada ingrediente. Fica em t.vacas com t.un = 'kg'.
const UN = l => (l && l.recria ? 'kg' : 'vacas');
const UT = (l, t) => (l && l.recria ? (t.un === 'kg' ? 'kg' : 'animais') : 'vacas'); // trato antigo de novilhas: nº de animais
const QT = l => (l && l.recria ? 'o peso cheio' : 'o número de vacas');
const nf = v => (+v || 0).toLocaleString('pt-BR');
const digMax = l => (l && l.recria ? 5 : 3);
const soDig = (v, l) => String(v).split(',')[0].replace(/\D/g, '').slice(0, digMax(l)); // "3.000" = 3000
function trItens(l, vacas, nT) { return l.itens.map(i => ({ nome: i.nome.trim(), kg: Math.round((l.recria ? i.pct / 100 : i.kg) * vacas * 100) / 100 })); } // cada trato leva o peso inteiro (kg × vacas do trato), mesmo com 2 tratos no dia
// cada trato (manhã e tarde) é salvo com o nº de vacas que o tratador contou; a dieta só aparece depois de salvo
const NT = l => Math.max(1, Math.round(+l.tratos || 1)); // nº de tratos por dia: vem da planilha do Paulo (travado)
const turnoNome = (k, N) => N === 2 ? (k === 1 ? 'Manhã' : 'Tarde') : N === 1 ? 'Trato do dia' : `${k}º trato`;
const turnoDe = t => t.turno || turnoNome(t.ordem || 1, t.n || 1);
const fazerTxt = (k, N) => N === 2 ? (k === 1 ? 'Fazer o trato da manhã' : 'Fazer o trato da tarde') : `Fazer o ${k}º trato`;
let trForm = { k: null, v: '', conf: false }; // digitando o nº de vacas do trato k
// observação do trato (opcional): opções rápidas + "Outro" (texto obrigatório)
const OBS_OP = [['atrasou', 'Trato atrasou'], ['vagao', 'Vagão estragou'], ['faltou', 'Faltou alimento'], ['cocho', 'Problema no cocho'], ['outro', 'Outro']];
let obsF = null; // { id (trato salvo) | null (trato novo), sel: [], txt: '' }
const obsTexto = f => { const t = OBS_OP.filter(([v]) => v !== 'outro' && f.sel.includes(v)).map(([, n]) => n); if (f.sel.includes('outro') && f.txt.trim()) t.push(f.txt.trim()); return t.join(' · ').slice(0, 300); };
const obsValida = f => !f.sel.includes('outro') || f.txt.trim().length > 0;
function obsDe(t) { if (!t || !t.obs) return { sel: [], txt: '' }; const sel = [], resto = []; for (const p of String(t.obs).split(' · ')) { const o = OBS_OP.find(([v, n]) => v !== 'outro' && n === p); if (o) sel.push(o[0]); else resto.push(p); } if (resto.length) sel.push('outro'); return { sel, txt: resto.join(' · ') }; }
function obsCampos(f) {
  return `<div class="chips" style="margin-top:6px">${OBS_OP.map(([v, n]) => `<button class="chip" data-obs="${v}" aria-pressed="${f.sel.includes(v)}">${n}</button>`).join('')}</div>
    ${f.sel.includes('outro') ? `<div class="f" style="margin-top:10px"><label for="tr-obs">Outro: o que aconteceu?</label><textarea class="txt" id="tr-obs" maxlength="200" rows="2" placeholder="Ex.: chegou tarde porque o trator atolou">${esc(f.txt)}</textarea></div>` : ''}`;
}
let trAlt = null; // { id, v, conf }: alterando o nº de vacas de um trato já salvo (fica registrado)
const soNum = (v, l) => { const x = parseInt(String(v).replace(/\D/g, ''), 10); return x >= 1 && x <= (l && l.recria ? 99999 : 999) ? x : null; };
const vacasDig = () => soNum(trForm.v, loteAtual());
function trAnterior(aba, ate) { // último trato salvo deste lote antes de "ate" (para avisar número muito diferente)
  return Object.values(todosTratos()).filter(t => t.aba === aba && !t.cancelado && t.em < ate && (!/NOVILH/i.test(aba) || t.un === 'kg')).sort((a, b) => (a.em < b.em ? 1 : -1))[0] || null;
}
const longe = (v, u) => !!u && Math.abs(v - u.vacas) > Math.max(3, u.vacas * 0.25);
function slotsDe(l) { const N = NT(l), feitos = tratosDoDia(hoje(), l.aba); return Array.from({ length: N }, (_, i) => ({ k: i + 1, t: feitos.find(t => (t.ordem || 1) === i + 1) || null })); }
function estadoTrato(l) {
  const N = NT(l), slots = slotsDe(l), feitos = slots.filter(x => x.t).map(x => x.t).sort((a, b) => (a.em < b.em ? -1 : 1));
  return { N, slots, ultimo: feitos[feitos.length - 1] || null, prox: slots.find(x => !x.t) || null };
}
const diaHoje = () => { const d = new Date(); return `${SEMANA_L[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`; };
const faixaDia = () => `<p class="tr-dia">${ic('calendario')}<span>Hoje · <b>${diaHoje()}</b></span></p>`;
// ---------- tratadores do dia: a primeira coisa do dia, antes de escolher o lote e começar a dieta ----------
const K_EQ = 'tr.equipe.v1', K_EQN = 'tr.equipe.nomes.v1';
// a equipe do dia é uma só para a fazenda: vale a marcada mais por último, neste celular ou em outro (pelo banco);
// se o outro celular ainda é da versão antiga, pega a dos tratos que ele já salvou hoje
function equipeDia() {
  const h = hoje(), c = [], vale = n => Array.isArray(n) && n.length;
  const e = ler(K_EQ, null); if (e && e.dia === h && vale(e.nomes)) c.push({ nomes: e.nomes, em: e.em || '', daqui: true });
  const b = historico.equipe; if (b && b.dia === h && vale(b.nomes)) c.push({ nomes: b.nomes, em: b.em || '', por: b.por });
  for (const t of Object.values(todosTratos())) if (t && t.dia === h && !t.cancelado && vale(t.equipe)) c.push({ nomes: t.equipe, em: t.em || '', por: t.tratador });
  c.sort((a, b) => (b.em > a.em ? 1 : b.em < a.em ? -1 : (b.daqui ? 1 : 0) - (a.daqui ? 1 : 0)));
  if (!c.length) return null;
  const r = c[0]; return { ...r, nomes: [...new Set(r.nomes.map(bonito))], daqui: r.daqui || (e && e.dia === h && JSON.stringify(e.nomes) === JSON.stringify(r.nomes)) };
}
const equipeHoje = () => { const e = equipeDia(); return e ? e.nomes : null; };
let eqF = null, eqTrocar = false; // escolhendo os tratadores do dia: { sel: [], outro: false, txt: '' }
const eqNomes = t => (t && Array.isArray(t.equipe) && t.equipe.length ? t.equipe.join(', ') : (t && t.tratador) || '');
const TRATADORES_FIXOS = ['Lucas', 'Luan', 'Otávio']; // os tratadores da fazenda: sempre aparecem para marcar
const semAc = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
// "lucas" (do login) e "Lucas" são a mesma pessoa: um nome só, escrito como na lista da fazenda (ou com a 1ª letra maiúscula)
const bonito = n => { const t = String(n || '').trim().replace(/\s+/g, ' '), f = TRATADORES_FIXOS.find(x => semAc(x) === semAc(t)); return f || (t === t.toLowerCase() ? t.replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()) : t); };
const semRepetir = l => { const v = new Set(); return l.map(bonito).filter(n => n && !v.has(semAc(n)) && v.add(semAc(n))); };
function preMarcados() { // os 3 tratadores já vêm marcados (quem não veio, desmarca); o tratador que entrou vem com o nome dele
  const eu = cfg && cfg.nome ? cfg.nome.trim() : '', pri = semAc(eu).split(/\s+/)[0];
  const fixos = TRATADORES_FIXOS.filter(n => semAc(n) !== pri && semAc(n) !== semAc(eu));
  return semRepetir([...(eu && conta.papel === 'tratador' ? [eu] : []), ...fixos]);
}
function nomesConhecidos() { // eu + os tratadores fixos + quem já tratou (de todos os celulares) + nomes digitados neste celular
  const s = new Set(), add = x => { const t = String(x || '').trim(); if (t && !/^l[íi]der$/i.test(t)) s.add(t); };
  for (const n of ler(K_EQN, [])) add(n);
  for (const t of Object.values(todosTratos())) { if (!(t.equipe || []).length) add(t.tratador); for (const n of t.equipe || []) add(n); }
  const eu = cfg && cfg.nome ? cfg.nome.trim() : '';
  const pri = semAc(eu).split(/\s+/)[0];                  // "Lucas Silva" entrou: não repete o "Lucas"
  const fixos = TRATADORES_FIXOS.filter(n => semAc(n) !== pri && semAc(n) !== semAc(eu));
  const outros = [...s].filter(n => n !== eu && !fixos.some(f => semAc(f) === semAc(n))).sort((a, b) => a.localeCompare(b, 'pt'));
  return semRepetir([...(eu ? [eu] : []), ...fixos, ...outros]);
}
function telaEquipe() {
  const ja = equipeHoje(), f = eqF || (eqF = { sel: ja ? [...ja] : preMarcados(), outro: false, txt: '' });
  f.sel = semRepetir(f.sel); const nomes = semRepetir([...nomesConhecidos(), ...f.sel]);
  return `
  ${faixaDia()}
  <section class="card">${tit('pessoa', 'Quem está no trato hoje?')}
    <p class="dica" style="margin:0 0 10px">Já vêm marcados os 3. Toque em quem <b>não</b> está no trato hoje para desmarcar. Depois escolha o lote e comece o trato.</p>
    <div class="chips">${nomes.map(n => `<button class="chip" data-eq="${esc(n)}" aria-pressed="${f.sel.includes(n)}">${esc(n)}</button>`).join('')}<button class="chip" data-eqoutro="1" aria-pressed="${f.outro}">Outro</button></div>
    ${f.outro ? `<div class="f" style="margin-top:12px"><label for="eq-outro">Outro: qual o nome?</label><input class="txt" id="eq-outro" maxlength="80" autocomplete="off" value="${esc(f.txt)}" placeholder="Ex.: João (se for mais de um: João, Pedro)"></div>` : ''}
    ${ja ? `<div class="row" style="margin-top:14px"><button class="btn lin" data-act="eq-voltar">Voltar</button><button class="btn pri" data-act="eq-ok">Confirmar</button></div>`
      : `<button class="btn pri full grande-b" style="margin-top:14px" data-act="eq-ok">Confirmar tratadores de hoje</button>`}
  </section>
  ${cartaoEnvio()}`;
}
// os tratos que os outros celulares salvaram: de quando é o que este celular tem
function faixaOutros() {
  if (conta.estado !== 'dentro') return '';
  const est = historico.estado, q = historico.quando, hm = q ? hhmm(q) : '', deHoje = q && new Date(q).toDateString() === new Date().toDateString();
  const txt = historico.buscando ? 'Buscando os tratos dos outros celulares…'
    : est === 'sem-permissao' ? 'Os tratos dos outros celulares não aparecem: falta liberar no Firebase.'
    : est === 'erro' || est === 'cache' ? `Sem ligação com o banco agora${hm ? `: mostra os tratos dos outros celulares de ${deHoje ? 'hoje às ' + hm : quando(q)}` : ''}.`
    : `Tratos dos outros celulares: atualizado ${deHoje ? 'às ' + hm : quando(q)}.`;
  return `<div class="tr-outros ${est === 'ok' && !historico.buscando ? '' : 'alerta'}"><span>${txt}</span><button class="btn lin" data-act="hist-atualizar" ${historico.buscando ? 'disabled' : ''}>Atualizar</button></div>`;
}
const faixaEquipe = () => { const e = equipeDia(); return e ? `<div class="tr-lote-sel"><span><small>Tratadores de hoje${!e.daqui && e.por ? ` · marcado por ${esc(bonito(e.por))}` : ''}</small><b>${esc(e.nomes.join(', '))}</b></span><button class="btn lin" data-act="eq-trocar">Trocar</button></div>` : ''; };
function telaEscolherLote(tab) {
  const dt = tab.data ? tab.data.split('-').reverse().join('/') : '';
  return `
  ${faixaDia()}
  ${faixaEquipe()}
  <p class="mut" style="margin:0 0 10px">Dieta${dt ? ` de <b>${dt}</b>` : ''} · ${esc(tab.arquivo || 'arraçoamento')}</p>
  <section class="card">${tit('cocho', 'Qual lote você vai tratar?')}
    <p class="dica" style="margin:0 0 10px">Toque no lote. Depois digite o nº de vacas (nas novilhas, o peso cheio) e salve.</p>
    <div class="tr-lotes">${tab.lotes.map((x, i) => { const e = estadoTrato(x), f = e.slots.filter(y => y.t).length;
      return `<button class="tr-lote ${f === e.N ? 'feito' : ''}" data-lote="${i}"><b>${f === e.N ? '✓ ' : ''}${esc(nomeLote(x))}</b><span>${e.slots.map(y => `${e.N > 1 ? turnoNome(y.k, e.N) + ': ' : ''}${y.t ? `✓ ${nf(y.t.vacas)} ${UT(x, y.t)}` : 'falta'}`).join(' · ')}</span></button>`; }).join('')}</div>
    ${faixaOutros()}
  </section>
  ${baixaHtml()}
  ${(() => { const h = hoje(), d = gdDia && gdDia < h ? gdDia : h; return gastoCard(gastoDia(todosTratos(), tab.lotes, d), { d, hoje: h, nomeLote, cab: tit('grafico', 'Gasto do dia por item') }); })()}
  <button class="btn lin full hv-ir" data-act="hv-ir">${ic('calendario')}Ver o histórico de vacas tratadas</button>
  ${cartaoEnvio()}
  <p class="trava">${ic('cadeado')}<span>A dieta é travada: só muda quando o Ivonei mandar a dieta nova do nutricionista.${VERSAO ? `<br><small>Versão do app: ${VERSAO}</small>` : ''}</span></p>`;
}
// saída do estoque fora do trato (bolas para as bezerras, o que estragou): o tratador anota e vai para o Ivonei dar baixa
const normNome = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const EM_BOLA_T = /pre ?secado|feno|palha/;
const unPadrao = id => (EM_BOLA_T.test(id || '') ? 'bola' : 'kg');
function produtosDieta() { // produtos da dieta (sem água), pré-secado primeiro
  const m = new Map();
  for (const l of tabelaTrato().lotes) for (const i of l.itens) { const id = normNome(i.nome); if (id && id !== 'agua' && !m.has(id)) m.set(id, { id, nome: i.nome.trim() }); }
  const rank = id => (/pre ?secado/.test(id) ? 0 : EM_BOLA_T.test(id) ? 1 : 2);
  return [...m.values()].sort((a, b) => rank(a.id) - rank(b.id) || a.nome.localeCompare(b.nome));
}
const soNumDec = v => { const x = parseFloat(String(v).replace(',', '.')); return x > 0 && x < 100000 ? Math.round(x * 100) / 100 : null; };
const MOT_BX = [['bezerras', 'Foi para as bezerras'], ['estragou', 'Estragou'], ['outro', 'Outro']];
const UN_BX = [['bola', 'Bolas'], ['saco', 'Sacos'], ['kg', 'kg'], ['outro', 'Outro']];
const motBx = b => b.motivo === 'outro' ? (b.motivoTxt || 'Outro') : b.motivo === 'bezerras' ? 'Bezerras' : 'Estragou';
const unBxTxt = (q, u) => { const nm = u.t === 'bola' ? ['bola', 'bolas'] : u.t === 'saco' ? ['saco', 'sacos'] : u.t === 'kg' ? ['kg', 'kg'] : [u.nome || 'un.', u.nome || 'un.']; return `${String(q).replace('.', ',')} ${q === 1 ? nm[0] : nm[1]}`; };
let bx = { f: null, conf: false, canc: null };
function bxErro() {
  const f = bx.f;
  if (!f.motivo) return 'Escolha por que saiu.';
  if (f.motivo === 'outro' && !f.motivoTxt.trim()) return 'Escreva qual foi o outro motivo.';
  if (f.prod === 'outro' && !f.prodTxt.trim()) return 'Escreva qual produto.';
  if (!soNumDec(f.qtd)) return 'Escreva quanto saiu.';
  if (f.un.t === 'outro' && !(f.un.nome || '').trim()) return 'Escreva qual é a unidade.';
  return '';
}
function baixaHtml() {
  const hojeL = Object.values(baixas).filter(b => b.dia === hoje()).sort((a, b) => (a.em < b.em ? -1 : 1));
  const lista = hojeL.length ? `<ul class="bx-l">${hojeL.map(b => `<li class="${b.cancelado ? 'canc' : ''}"><span><b>${unBxTxt(b.qtd, b.un)}</b> de ${esc(b.prodNome)} · ${esc(motBx(b))} · ${hhmm(b.em)}${b.cancelado ? ' · cancelado' : ''}</span>${b.cancelado ? '' : bx.canc === b.id ? `<span class="bx-cc"><button class="btn lin" data-act="bx-canc-nao">Não</button><button class="btn perigo" data-act="bx-cancelar" data-id="${b.id}">Cancelar</button></span>` : `<button class="hoje-btn" data-act="bx-cancelar" data-id="${b.id}">Errei</button>`}</li>`).join('')}</ul>` : '';
  if (!bx.f) return `<section class="card">${tit('ocorr', 'Saiu do estoque fora do trato')}
    <p class="dica" style="margin:0 0 10px">Bola que foi para as bezerras, comida que estragou… Anote aqui para dar baixa no estoque.</p>
    ${lista}<button class="btn lin full" data-act="bx-abrir">Anotar uma saída</button></section>`;
  const f = bx.f, P = produtosDieta(), prNome = f.prod === 'outro' ? f.prodTxt : (P.find(x => x.id === f.prod) || {}).nome;
  if (bx.conf) return `<section class="card conf" id="bx-card"><p class="conf-t">Está certo?</p>
    <p class="tr-num"><b>${unBxTxt(soNumDec(f.qtd), f.un)}</b></p><p class="tr-conf-lote">${esc(prNome || '')}</p>
    <p class="dica" style="text-align:center;margin:-4px 0 12px">${esc(motBx(f))} · hoje</p>
    <div class="row"><button class="btn lin" data-act="bx-nao">Corrigir</button><button class="btn pri" data-act="bx-sim">Sim, salvar</button></div></section>`;
  const chip = (a, v, t, on) => `<button class="chip" ${a}="${v}" aria-pressed="${on}">${t}</button>`;
  return `<section class="card conf" id="bx-card"><p class="conf-t">Saiu do estoque fora do trato</p>
    <label class="mut" style="font-weight:700;display:block">Por que saiu?</label>
    <div class="chips" style="margin-top:6px">${MOT_BX.map(([v, t]) => chip('data-bxm', v, t, f.motivo === v)).join('')}</div>
    ${f.motivo === 'outro' ? `<div class="f" style="margin-top:10px"><label for="bx-mot">Outro: qual motivo?</label><input class="txt" id="bx-mot" maxlength="60" value="${esc(f.motivoTxt)}" placeholder="Ex.: foi para as novilhas"></div>` : ''}
    <label class="mut" style="font-weight:700;display:block;margin-top:14px">O que saiu?</label>
    <div class="chips" style="margin-top:6px">${P.map(x => chip('data-bxp', x.id, esc(x.nome), f.prod === x.id)).join('')}${chip('data-bxp', 'outro', 'Outro', f.prod === 'outro')}</div>
    ${f.prod === 'outro' ? `<div class="f" style="margin-top:10px"><label for="bx-prod">Outro: qual produto?</label><input class="txt" id="bx-prod" maxlength="40" value="${esc(f.prodTxt)}" placeholder="Ex.: feno"></div>` : ''}
    <label class="mut" style="font-weight:700;display:block;margin-top:14px">Quanto saiu?</label>
    <div class="tr-dig" style="margin-top:6px"><input class="num" id="bx-qtd" inputmode="decimal" maxlength="6" autocomplete="off" value="${esc(f.qtd)}" aria-label="Quantidade"></div>
    <div class="chips" style="margin-top:10px">${UN_BX.map(([v, t]) => chip('data-bxu', v, t, f.un.t === v)).join('')}</div>
    ${f.un.t === 'outro' ? `<div class="f" style="margin-top:10px"><label for="bx-un">Outro: qual unidade?</label><input class="txt" id="bx-un" maxlength="20" value="${esc(f.un.nome || '')}" placeholder="Ex.: carrinho"></div>` : ''}
    <div class="row" style="margin-top:14px"><button class="btn lin" data-act="bx-fechar">Cancelar</button><button class="btn pri" data-act="bx-salvar">Salvar</button></div></section>`;
}
// dias passados: quantas vacas foram salvas em cada trato (só olhar, não muda nada)
// histórico de vacas tratadas por dia: os tratos deste celular + os dos outros celulares (chegam pelo envio automático)
let hvAberto = '', hvDias = 15;
function telaHistorico() {
  const tab = tabelaTrato(), h = hoje(), todos = todosTratos();
  const dias = Array.from({ length: hvDias }, (_, i) => maisDias(h, -i));
  const est = historico.estado, junto = est === 'ok' || est === 'cache' || (historico.quando && est !== 'sem-permissao');
  const aviso = est === 'sem-permissao' ? 'Os tratos dos outros celulares ainda não aparecem: falta o Ivonei liberar no Firebase.'
    : junto ? `Tratos de todos os celulares${historico.quando ? ` · atualizado ${quando(historico.quando)}` : ''}${est === 'ok' ? '' : '. Sem internet agora: mostra o que veio da última vez.'}`
    : envio.estado === 'desligado' ? 'Só os tratos deste celular. Os dos outros aparecem quando o Ivonei ligar o envio automático.' : 'Buscando os tratos dos outros celulares…';
  return `<section class="card">${tit('calendario', 'Vacas tratadas por dia')}
    <p class="dica" style="margin:0 0 10px">${aviso}</p>
    ${tabelaVacasHtml(vacasPorDia(todos, tab.lotes, dias), { aberto: hvAberto, hoje: h })}
    ${hvDias < 60 ? `<button class="btn lin full" style="margin-top:12px" data-act="hv-mais">Ver mais dias</button>` : ''}
  </section>`;
}
function dietaTrato(l, t, N) { // tabela do trato salvo (abre só quando o tratador toca nele)
  const vacas = t.vacas, n = t.n || N, tot = l.itens.reduce((s2, i) => s2 + i.kg, 0);
  if (l.recria) { const kg = t.un === 'kg', it = kg ? trItens(l, vacas) : [];
    return `<p class="tr-dieta-t">${nf(vacas)} ${UT(l, t)} · ${esc(l.dieta || nomeLote(l))}</p>
    <table class="tab"><thead><tr><th>Ingrediente</th><th>%</th>${kg ? '<th>Colocar (kg)</th>' : ''}</tr></thead><tbody>
      ${l.itens.map((i, k) => `<tr><td>${esc(i.nome.trim())}</td><td${kg ? '' : ' class="b"'}>${String(i.pct).replace('.', ',')}%</td>${kg ? `<td class="b">${fmtKg(it[k].kg)}</td>` : ''}</tr>`).join('')}
      ${kg ? `<tr class="tot"><td>Total</td><td>${String(Math.round(l.itens.reduce((s2, i) => s2 + i.pct, 0) * 100) / 100).replace('.', ',')}%</td><td class="b">${fmtKg(it.reduce((s2, i) => s2 + i.kg, 0))}</td></tr>` : ''}
    </tbody></table>
    <p class="dica" style="margin:8px 0 0">${kg ? 'A conta já está feita: peso cheio × % de cada ingrediente.' : 'Esse trato foi salvo só com o nº de animais. Toque em Alterar para pôr o peso cheio.'}</p>`; }
  return `<p class="tr-dieta-t">${N > 1 ? turnoDe(t) + ' · ' : ''}${vacas} ${UN(l)} · ${esc(l.dieta || nomeLote(l))}</p>
    <table class="tab"><thead><tr><th>Ingrediente</th><th>kg/vaca/dia</th><th>${n > 1 ? 'Este trato' : 'Trato do lote'}</th></tr></thead><tbody>
      ${l.itens.map(i => `<tr><td>${esc(i.nome.trim())}</td><td>${fmtKg(i.kg)}</td><td class="b">${fmtKg(i.kg * vacas)}</td></tr>`).join('')}
      <tr class="tot"><td>Total</td><td>${fmtKg(tot)}</td><td class="b">${fmtKg(tot * vacas)}</td></tr>
    </tbody></table>
    <p class="dica" style="margin:8px 0 0">${n > 1 ? `São ${n} tratos por dia: cada trato leva esta quantidade inteira, para o nº de ${UN(l)} do trato.` : `A conta já está feita: kg/vaca/dia × nº de ${UN(l)}.`}</p>`;
}
let trVer = null; // trato salvo com a dieta aberta
function telaTrato() {
  const tab = tabelaTrato();
  if (!equipeHoje() || eqTrocar) return telaEquipe();
  if (loteSel == null || !tab.lotes[loteSel]) return telaEscolherLote(tab);
  const li = loteSel, l = tab.lotes[li];
  const { N, slots, ultimo, prox } = estadoTrato(l);
  const alt = trAlt && tratosReg[trAlt.id] && !tratosReg[trAlt.id].cancelado ? tratosReg[trAlt.id] : null;
  const canc = trConf && trConf.tipo === 'cancelar' && tratosReg[trConf.id] && !tratosReg[trConf.id].cancelado ? tratosReg[trConf.id] : null;
  const digitando = !alt && !canc && !!prox && (trForm.k === prox.k || !ultimo);
  if (digitando && trForm.k !== prox.k) trForm = { k: prox.k, v: '', conf: false };
  const dt = tab.data ? tab.data.split('-').reverse().join('/') : '';
  const verT = trVer && slots.some(x => x.t && x.t.id === trVer) && !digitando && !alt && !canc ? trVer : null;
  const lista = `<section class="card">${tit('cocho', N > 1 ? `Tratos de hoje · ${N} por dia` : 'Trato de hoje')}
    <ul class="tr-slots">${slots.map(x => x.t
      ? `<li class="ok ${verT === x.t.id ? 'aberto' : ''}"><button class="tr-ver" data-act="tr-ver" data-id="${x.t.id}" aria-expanded="${verT === x.t.id}"><b>${turnoNome(x.k, N)}</b><span>✓ <b>${nf(x.t.vacas)}</b> ${UT(l, x.t)} · ${hhmm(x.t.em)}${x.t.equipe && x.t.equipe.length ? '' : meu(x.t) ? '' : ` · ${esc(x.t.tratador || '')}`}${(x.t.alteracoes || []).length ? ` <small>alterado (era ${nf(x.t.alteracoes[0].antes)})</small>` : ''}${x.t.equipe && x.t.equipe.length ? `<small class="tr-obs">Tratadores: ${esc(x.t.equipe.join(', '))}</small>` : ''}${x.t.obs ? `<small class="tr-obs">Obs.: ${esc(x.t.obs)}</small>` : ''}</span><i>${verT === x.t.id ? 'Fechar dieta ▴' : 'Ver dieta ▾'}</i></button>${meu(x.t) ? `<span class="tr-bts"><button class="hoje-btn" data-act="tr-alterar" data-id="${x.t.id}">Alterar</button><button class="hoje-btn" data-act="obs-abrir" data-id="${x.t.id}">${x.t.obs ? 'Obs.' : '+ Obs.'}</button></span>` : ''}</li>${verT === x.t.id ? `<li class="tr-dieta">${dietaTrato(l, x.t, N)}</li>` : ''}`
      : `<li class="${digitando && prox.k === x.k ? 'agora' : ''}"><b>${turnoNome(x.k, N)}</b><span class="falta">${digitando && prox.k === x.k ? 'contando agora' : 'ainda não'}</span></li>`).join('')}</ul>
    ${ultimo && !verT && !digitando && !alt && !canc ? `<p class="dica" style="margin:10px 0 0">Toque no trato salvo para abrir a dieta.</p>` : ''}
    ${!digitando && !alt && !canc && prox && ultimo ? `<button class="btn pri full grande-b" style="margin-top:12px" data-act="tr-proximo">${fazerTxt(prox.k, N)}</button>` : ''}
  </section>`;
  let meio = '';
  const obsT = obsF && obsF.id != null && tratosReg[obsF.id] && !tratosReg[obsF.id].cancelado ? tratosReg[obsF.id] : null;
  if (obsT && !canc && !alt && !digitando) meio = `<section class="card conf" id="conf"><p class="conf-t">Observação ${N > 1 ? `· ${turnoDe(obsT)} ` : ''}(${nf(obsT.vacas)} ${UT(l, obsT)}, ${hhmm(obsT.em)})</p>
    <p class="dica" style="margin:0 0 6px">Marque o que aconteceu. O Ivonei vê junto com o trato.</p>${obsCampos(obsF)}
    <div class="row" style="margin-top:14px"><button class="btn lin" data-act="obs-fechar">Voltar</button><button class="btn pri" data-act="obs-salvar">Salvar</button></div>
    ${obsT.obs ? '<button class="lnk" data-act="obs-tirar">Apagar a observação</button>' : ''}</section>`;
  else if (canc) meio = `<section class="card conf" id="conf"><p class="conf-t">Cancelar o trato ${N > 1 ? `da ${turnoDe(canc).toLowerCase()} ` : ''}(${nf(canc.vacas)} ${UT(l, canc)}, ${hhmm(canc.em)})?</p>
    <p class="dica" style="margin:0 0 12px">Só se esse trato não foi feito ou foi salvo no lote errado. Fica registrado para o Ivonei.</p>
    <div class="row"><button class="btn lin" data-act="tr-nao">Voltar</button><button class="btn perigo" data-act="tr-cancelar-sim">Sim, cancelar</button></div></section>`;
  else if (alt && trAlt.conf) meio = `<section class="card conf" id="conf"><p class="conf-t">Alterar ${N > 1 ? `o trato da ${turnoDe(alt).toLowerCase()}` : 'o trato'}?</p>
    <p class="tr-num tr-de"><s>${nf(alt.vacas)}</s> → <b>${nf(soNum(trAlt.v, l))}</b> ${UN(l)}</p><p class="dica" style="margin:-4px 0 12px;text-align:center">${esc(nomeLote(l))} · fica registrado que foi alterado</p>
    <div class="row"><button class="btn lin" data-act="tr-alt-nao">Corrigir</button><button class="btn pri" data-act="tr-alt-sim">Sim, alterar</button></div></section>`;
  else if (alt) meio = `<section class="card conf" id="conf"><p class="conf-t">Alterar ${l.recria ? 'o peso cheio' : 'o nº de vacas'}${N > 1 ? ` · ${turnoDe(alt)}` : ''}</p>
    <p class="dica" style="margin:0 0 10px">Salvo: <b>${nf(alt.vacas)} ${UT(l, alt)}</b> às ${hhmm(alt.em)}. Digite o número certo. A alteração fica registrada.</p>
    <div class="tr-dig"><input class="num" id="tr-alt" inputmode="numeric" pattern="[0-9]*" maxlength="7" autocomplete="off" value="${esc(trAlt.v)}" aria-label="${l.recria ? 'Peso cheio certo, em kg' : 'Número certo de vacas'}"><span>${UN(l)}</span></div>
    <div class="row" style="margin-top:12px"><button class="btn lin" data-act="tr-alt-voltar">Voltar</button><button class="btn pri" data-act="tr-alt-salvar">Salvar</button></div>
    <button class="lnk" data-act="tr-cancelar" data-id="${alt.id}">Não fiz este trato / salvei no lote errado</button></section>`;
  else if (digitando && trForm.conf && vacasDig()) {
    const v = vacasDig(), u = trAnterior(l.aba, new Date().toISOString());
    meio = `<section class="card conf" id="conf"><p class="conf-t">Está certo?</p>
    <p class="tr-num"><b>${nf(v)}</b> ${UN(l)}</p><p class="tr-conf-lote">${esc(nomeLote(l))}${N > 1 ? ` · ${turnoNome(prox.k, N)}` : ''}</p>
    ${longe(v, u) ? `<div class="aviso" style="margin:0 0 12px">No último trato deste lote foram <b>${nf(u.vacas)} ${UN(l)}</b>. Confira ${l.recria ? 'o peso' : 'a contagem'}.</div>` : l.recria && v < 200 ? `<div class="aviso" style="margin:0 0 12px">Aqui é o <b>peso cheio em kg</b>, não o nº de animais. Confira.</div>` : ''}
    ${obsF && obsF.id == null && obsTexto(obsF) ? `<p class="tr-obs-c">Observação: <b>${esc(obsTexto(obsF))}</b></p>` : ''}
    <div class="row"><button class="btn lin" data-act="tr-nao">Corrigir</button><button class="btn pri" data-act="tr-sim">Sim, salvar</button></div></section>`;
  } else if (digitando) meio = `<section class="card">${tit('cocho', l.recria ? 'Qual o peso cheio do trato?' : N > 1 ? `${turnoNome(prox.k, N)}: quantas vacas tem no lote?` : 'Quantas vacas tem no lote?')}
    <p class="dica" style="margin:0 0 10px">${l.recria ? 'Digite o peso total da mistura em kg (ex.: 3000). Depois de salvar, o app mostra quantos kg de cada ingrediente.' : 'Conte as vacas e digite o número. A dieta aparece depois de salvar.'}</p>
    <div class="tr-dig"><input class="num" id="tr-vacas" inputmode="numeric" pattern="[0-9]*" maxlength="7" autocomplete="off" value="${esc(trForm.v)}" aria-label="${l.recria ? 'Peso cheio em kg' : 'Número de vacas'}"><span>${UN(l)}</span></div>
    ${obsF && obsF.id == null ? `<label class="mut" style="font-weight:700;display:block;margin-top:14px">Aconteceu alguma coisa? (opcional)</label>${obsCampos(obsF)}` : `<button class="btn lin full" style="margin-top:12px" data-act="obs-novo">+ Observação (se aconteceu alguma coisa)</button>`}
    ${ultimo ? `<div class="row" style="margin-top:12px"><button class="btn lin" data-act="tr-voltar">Voltar</button><button class="btn pri" data-act="tr-salvar">Salvar</button></div>` : `<button class="btn pri full grande-b" style="margin-top:12px" data-act="tr-salvar">Salvar</button>`}</section>`;
  return `
  ${faixaDia()}
  <p class="mut" style="margin:0 0 10px">Dieta${dt ? ` de <b>${dt}</b>` : ''} · ${esc(tab.arquivo || 'arraçoamento')}</p>
  <div class="tr-lote-sel"><span><small>Lote</small><b>${esc(nomeLote(l))}</b></span><button class="btn lin" data-act="tr-trocar">Trocar lote</button></div>
  ${lista}
  ${meio}
  ${digitando || alt || canc ? `<section class="card tr-fechada">${ic('cadeado')}<p>A dieta abre depois de salvar ${QT(l)}.</p></section>` : ''}
  ${cartaoEnvio()}
  <p class="trava">${ic('cadeado')}<span>A dieta é travada: só muda quando o Ivonei mandar a dieta nova do nutricionista.${VERSAO ? `<br><small>Versão do app: ${VERSAO}</small>` : ''}</span></p>`;
}

// ---------- sobras do dia ----------
// diferença = vacas do cálculo − vacas reais · teórico = vacas do cálculo × kg/cab/dia · erro de carga % = (tratado − teórico) × 100 ÷ teórico · sobra % = sobra × 100 ÷ tratado (ou ÷ teórico)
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
const SB_CAMPOS = ['real', 'consumo', 'tratado', 'sobra'];
// vacas usadas no cálculo = o nº de vacas que o tratador pôs na aba Trato para esse lote (só quando o lote da dieta é só dele)
function vacasDoTrato(lt) {
  const ls = tabelaTrato().lotes.filter(x => lt.re.test(x.aba) || lt.re.test(x.dieta || ''));
  if (ls.length !== 1 || LOTES_DIETA.filter(o => o !== lt && (o.re.test(ls[0].aba) || o.re.test(ls[0].dieta || ''))).length) return null;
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
    if (lt.par) for (const c of ['vpos', 'vbaixa']) { const x = n(v[c]); if (x != null) o[c] = x; }
    const tara = n(f.tara) || 0;
    if (o.sobra != null && tara > 0) { o.bruto = o.sobra; o.tara = tara; o.sobra = r1(o.sobra - tara); }
    // só entra o lote que este tratador pesou (sobra ou kg tratado); vacas que vieram do dia anterior sozinhas não contam
    if (o.sobra != null || o.tratado != null) { if (!lt.par) o.kgcb = v.kgcb ?? kgcbDe(lt); r.lotes[lt.k] = lt.par ? parPB({ ...o, kpos: v.kpos, kbaixa: v.kbaixa }) : o; }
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
const sbCampo = lt => (lt.k === 'baixa' ? [PB, 'vbaixa'] : lt.k === 'pos' ? [PB, 'vpos'] : [lt.k, 'consumo']);
// as vacas das sobras de hoje acompanham o trato: quando chega um trato novo (deste ou de outro celular), o número entra sozinho,
// menos onde alguém já digitou outro número
function sbDoTrato() {
  const f = sb.form; if (!f || sb.modo !== 'novo' || sb.dia !== hoje()) return false;
  const auto = f._auto || (f._auto = {}); let mudou = false;
  for (const lt of LOTES_DIETA) {
    const v = vacasDoTrato(lt); if (!v) continue;
    const [k, c] = sbCampo(lt), cur = (f.lotes[k] || {})[c], ch = k + '.' + c;
    const livre = cur == null || cur === '' || (ch in auto && String(cur) === String(auto[ch]));
    if (!livre || String(cur) === String(v)) { if (livre) auto[ch] = v; continue; }
    f.lotes[k] = { ...(f.lotes[k] || {}), [c]: v }; auto[ch] = v; mudou = true;
  }
  if (mudou) { f._herdado = true; if (sobRasc[sb.dia]) { sobRasc[sb.dia] = { ...f, _em: new Date().toISOString() }; gravar(K_SOBR, sobRasc); } }
  return mudou;
}
function sbAbrir(dia) {
  sb.dia = dia; sb.conf = null;
  const r = juntaPB(sobras[dia]), rs = juntaPB(sobRasc[dia]);
  if (rs) { sb.form = JSON.parse(JSON.stringify(rs)); sb.modo = r ? 'editando' : 'novo'; }
  else if (r) { sb.form = paraForm(r); sb.modo = 'salvo'; }
  else {
    const a = juntaPB(sbAnterior(dia)), lotes = {}, auto = {};
    if (a) for (const [k, v] of Object.entries(a.lotes || {})) { lotes[k] = k === PB ? { vpos: v.vpos ?? '', vbaixa: v.vbaixa ?? '' } : { consumo: v.consumo ?? '' }; for (const [c, x] of Object.entries(lotes[k])) if (x !== '') auto[k + '.' + c] = x; }
    let doTrato = false;
    if (dia === hoje()) for (const lt of LOTES_DIETA) { const v = vacasDoTrato(lt); if (v) { const [k, c] = sbCampo(lt); lotes[k] = { ...(lotes[k] || {}), [c]: v }; auto[k + '.' + c] = v; doTrato = true; } }
    sb.form = { lotes, obs: '', tara: taraAtual(), _herdado: !!a || doTrato, _auto: auto }; sb.modo = 'novo';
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
const marcaTr = t => [t.em, t.alteradoEm, t.cancelado && t.cancelado.em].filter(Boolean).sort().pop() || '';
const mudouTrato = d => Object.values(tratosReg).some(t => t.dia === d && (!enviados[d] || marcaTr(t) > enviados[d]));
const pendentesWpp = () => [...new Set([...Object.keys(sobras).filter(k => sbTemDados(sobras[k]) && (!enviados[k] || (sobras[k].alteradoEm || sobras[k].salvoEm || '') > enviados[k])), ...Object.values(tratosReg).map(t => t.dia).filter(mudouTrato), ...Object.values(baixas).filter(b => !enviados[b.dia] || marcaTr(b) > enviados[b.dia]).map(b => b.dia)])].sort();
const pendentes = () => { const ok = envio.estado === 'desligado' ? {} : envioDiasOk(); return pendentesWpp().filter(d => !ok[d]); };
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
  if (!(tara > 0 && liq != null)) return `<div id="sb-calc-${lt.k}" hidden></div>`; // conta e % só no app dos líderes
  return `<div class="sb-calc sb-simples" id="sb-calc-${lt.k}">
    ${tara > 0 && liq != null ? `<em class="sb-liq${liq < 0 ? ' ruim' : ''}">${liq < 0 ? 'O peso está menor que o do balde. Confira.' : `Sobra: ${fk(n(v0.sobra))} − ${fk(tara)} do balde = <b>${fk(liq)} kg</b>`}</em>` : ''}</div>`;
}
function telaSobras() {
  if (!sb.form || sb.form._dia !== sb.dia) sbAbrir(sb.dia);
  sbDoTrato();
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
    ${tit('cocho', `${lt.nome} <small class="sb-kg">${lt.par ? `${fmtKg(kgPar('pos'))} e ${fmtKg(kgPar('baixa'))} kg/cab/dia` : kg ? fmtKg(kg) + ' kg/cab/dia' : 'sem dieta'}</small>`)}
    ${lt.par ? `<div class="grid2">${inp(lt, 'vpos', 'Vacas do pós', 'vacas')}${inp(lt, 'vbaixa', 'Vacas da baixa', 'vacas')}</div><div style="margin-top:12px">${inp(lt, 'sobra', 'Sobrou dos dois juntos', 'kg')}</div>` : `<div class="grid2">${inp(lt, 'consumo', 'Vacas do trato', 'vacas')}${inp(lt, 'sobra', (n(f.tara) || 0) > 0 ? 'Sobrou (com o balde)' : 'Sobrou', 'kg')}</div>`}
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
  const ligado = !!cfg; // com login, o envio é sempre automático; o WhatsApp fica de reserva se o banco não aceitar
  if (ligado) {
    const f = envio.faltam, semNet = !navigator.onLine;
    if (envio.estado === 'sem-permissao' || (envio.estado === 'erro' && f && navigator.onLine)) return `<div class="envio" id="envio"><span class="envio-t">${ic('enviar')}<span><b>O banco ainda não aceita o envio</b><small>Fale com o Ivonei. Enquanto isso, mande pelo WhatsApp.</small></span></span>${pendentes().length ? `<button class="btn amb full" data-act="sb-enviar">Enviar pelo WhatsApp</button>` : ''}</div>`;
    if (!f) return `<div class="envio ok-env" id="envio">${ic('enviar')}<span><b>Tudo enviado ao Ivonei</b><small>Envio automático${envio.ultimo ? ` · último envio ${quando(envio.ultimo)}` : ''}</small></span></div>`;
    return `<div class="envio" id="envio"><span class="envio-t">${ic('enviar')}<span><b>${f === 1 ? '1 registro' : f + ' registros'} para subir</b><small>${semNet ? 'Sem internet: vai sozinho quando tiver sinal.' : 'Enviando…'}</small></span></span></div>`;
  }
  const p = pendentes();
  if (!p.length) {
    const ult = Object.values(enviados).sort().pop();
    return ult ? `<div class="envio ok-env" id="envio">${ic('enviar')}<span><b>Tudo enviado ao Ivonei</b><small>Último envio em ${quando(ult)}</small></span></div>` : '';
  }
  return `<div class="envio" id="envio">
    <span class="envio-t">${ic('enviar')}<span><b>${p.length === 1 ? '1 dia' : p.length + ' dias'} para enviar ao Ivonei</b><small>tratos confirmados e sobras</small><small>${p.map(dm).join(', ')}</small></span></span>
    <button class="btn amb full" data-act="sb-enviar">Enviar pelo WhatsApp</button></div>`;
}
function sbAcoes(dt) {
  const d = `${dt.getDate()}/${pad(dt.getMonth() + 1)}`;
  const linhas = r => `<ul class="conf-l">${LOTES_SOB.filter(lt => r.lotes[lt.k]).map(lt => { const v = r.lotes[lt.k], c = sbContas(v, v.kgcb); return `<li><span>${lt.nome}</span><b>${v.consumo ?? '—'} vacas · sobrou ${v.sobra != null ? fk(v.sobra) + ' kg' : '—'}${v.tara ? ` (pesou ${fk(v.bruto)} − balde ${fk(v.tara)})` : ''}</b></li>`; }).join('')}</ul>`;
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
    const bxs = Object.fromEntries(Object.entries(baixas).filter(([, x]) => dias.includes(x.dia)));
    const blob = await gerarSobras(sel, LOTES_SOB.map(lt => ({ k: lt.k, nome: lt.nome, kgcb: kgcbDe(lt) })), { tratador: cfg.nome, tratos: trs, baixas: bxs, simples: true });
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
// ---------- entrar, conta e sem acesso ----------
const msgLogin = c => (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c) ? 'Usuário ou senha errados.' : /too-many/.test(c) ? 'Muitas tentativas. Espere alguns minutos.' : /network/.test(c) ? 'Sem internet. Para entrar precisa de sinal ou Wi-Fi.' : /disabled/.test(c) ? 'Esse acesso foi desativado. Fale com o Ivonei.' : `Não consegui entrar (${c || 'erro'}).`);
function telaLogin() {
  return `
  <section class="card login">${tit('pessoa', 'Entrar no Trato GTF')}
    <p class="dica" style="margin:0 0 12px">Use o usuário e a senha que o Ivonei passou para você.</p>
    <form id="lg" novalidate>
      <div class="f"><label for="lg-usuario">Usuário ou e-mail</label><input class="txt" id="lg-usuario" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" value="${esc(lg.usuario)}" placeholder="ex.: lucas"></div>
      <div class="f" style="margin-top:10px"><label for="lg-senha">Senha</label><input class="txt" id="lg-senha" type="password" autocomplete="current-password"></div>
      ${lg.erro ? `<p class="dica" style="color:var(--danger);font-weight:700">${esc(lg.erro)}</p>` : ''}
      <button class="btn pri full grande-b" style="margin-top:14px" type="submit" ${lg.busy ? 'disabled' : ''}>${lg.busy ? 'Entrando…' : 'Entrar'}</button>
    </form>
    <p class="dica">Esqueceu a senha? Fale com o Ivonei: ele manda uma nova.</p>
  </section>`;
}
// abrindo: se o banco demora (internet fraca ou o celular travou a conexão), não fica parado sem saída
let lento = false; setTimeout(() => { lento = true; if (conta.estado === 'carregando') render(); }, 8000);
function telaAbrindo() {
  if (!lento) return '<p class="dica" style="text-align:center;margin-top:40px">Abrindo…</p>';
  return `<section class="card">${tit('info', 'Está demorando para abrir')}<p class="dica" style="margin:0 0 14px">O app está esperando o banco da fazenda responder. Confira se tem internet e toque em <b>Tentar de novo</b>. Se continuar assim, feche o app de vez (arraste para cima) e abra de novo.</p>
    <button class="btn pri full" data-act="recarregar">Tentar de novo</button>
    <button class="btn lin full" style="margin-top:10px" data-act="sair-sim">Entrar com o usuário de novo</button></section>`;
}
function telaSemAcesso() {
  const m = { 'sem-cadastro': ['Seu usuário não tem acesso ao Trato GTF', 'Fale com o Ivonei para ele cadastrar você em Tratadores.'], bloqueado: ['Seu acesso está bloqueado', 'Fale com o Ivonei.'], 'so-leite': ['Seu acesso é da Produção diária', 'Este login é só para lançar o leite no app Produção diária. O app do trato é dos tratadores e líderes.'], erro: ['Não consegui falar com o banco da fazenda', 'Confira a internet. O app tenta de novo sozinho a cada 30 segundos; ou feche o app de vez e abra de novo.'], 'sem-regra': ['O app ainda não foi liberado no banco da fazenda', 'Fale com o Ivonei: falta ele publicar a regra no Firebase.'], erro: ['Não consegui conferir seu acesso', 'Confira a internet e abra o app de novo.'] }[conta.estado] || ['Sem acesso', 'Fale com o Ivonei.'];
  return `<section class="card">${tit('cadeado', m[0])}<p class="dica" style="margin:0 0 14px">${m[1]} O que já foi anotado neste celular continua guardado.</p>
    <button class="btn lin full" data-act="sair-sim">Sair e entrar com outro usuário</button></section>`;
}
function telaConta() {
  const f = envio.faltam;
  return `
  <section class="card">${tit('pessoa', esc(conta.nome || 'Tratador'))}
    <p class="dica" style="margin:0">Usuário: <b>${esc(conta.usuario || '')}</b>${conta.papel && conta.papel !== 'tratador' ? ` · ${esc(conta.papel)}` : ''}</p>
  </section>
  ${cartaoEnvio()}
  <section class="card">${tit('cadeado', 'Sair da conta')}
    ${sairConf ? `<p class="dica" style="margin:0 0 10px">${f ? `<b style="color:var(--danger)">Ainda ${f === 1 ? 'tem 1 registro' : `tem ${f} registros`} para subir.</b> Eles ficam guardados neste celular e sobem quando alguém entrar de novo com internet. ` : ''}Para usar o app de novo, precisa do usuário e da senha.</p>
      <div class="row"><button class="btn perigo" data-act="sair-sim">Sair</button><button class="btn lin" data-act="sair-nao">Cancelar</button></div>`
    : `<p class="dica" style="margin:0 0 10px">Só saia se outra pessoa for usar este celular.</p><button class="btn lin full" data-act="sair">Sair da conta</button>`}
  </section>
  <section class="card">${tit('info', 'Sobre')}
    <p class="dica" style="margin:0">Dieta de <b>${(() => { const t = tabelaTrato(); return t.data ? t.data.split('-').reverse().join('/') : '—'; })()}</b>. Os tratos, as sobras e o que saiu do estoque ficam guardados neste celular e sobem sozinhos para o Ivonei quando tem internet.${VERSAO ? `<br>Versão do app: ${VERSAO}` : ''}</p>
  </section>
  <button class="btn lin full grande-b" data-act="conta-voltar">Voltar</button>`;
}

const VERSAO = (() => { try { const v = new URL(document.querySelector('script[src*="app.js"]').src).searchParams.get('v') || ''; const m = v.match(/^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})/); return m ? `${m[3]}/${m[2]} ${m[4]}:${m[5]}` : v; } catch { return ''; } })();
// ---------- desenho ----------
function render() {
  sincConta();
  const dentro = !!cfg, nav = $('nav'); nav.hidden = !dentro || view === 'conta';
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === view ? 'page' : 'false'));
  $('#quem').textContent = cfg ? `Tratador: ${cfg.nome}` : 'GTF Milk';
  $('#aj').hidden = !dentro || view === 'conta';
  $('#main').innerHTML = conta.estado === 'carregando' ? telaAbrindo()
    : conta.estado === 'fora' ? telaLogin() : !dentro ? telaSemAcesso()
    : view === 'conta' ? telaConta() : view === 'sobras' ? telaSobras() : view === 'historico' ? telaHistorico() : telaTrato();
}

// ---------- eventos ----------
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'lg-usuario') { lg.usuario = t.value; return; }
  if (bx.f && t.id === 'bx-qtd') { t.value = t.value.replace(/[^\d,.]/g, '').slice(0, 6); bx.f.qtd = t.value; return; }
  if (bx.f && t.id === 'bx-mot') { bx.f.motivoTxt = t.value; return; }
  if (bx.f && t.id === 'bx-prod') { bx.f.prodTxt = t.value; return; }
  if (bx.f && t.id === 'bx-un') { bx.f.un.nome = t.value; return; }
  if (t.id === 'tr-obs' && obsF) { obsF.txt = t.value; return; }
  if (t.id === 'eq-outro' && eqF) { eqF.txt = t.value; return; }
  if (t.id === 'tr-vacas') { t.value = soDig(t.value, loteAtual()); trForm.v = t.value; return; }
  if (t.id === 'tr-alt' && trAlt) { t.value = soDig(t.value, loteAtual()); trAlt.v = t.value; return; }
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
  if (e.target.id === 'tr-alt') { e.preventDefault(); e.target.blur(); $('[data-act="tr-alt-salvar"]')?.click(); }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'lg') return;
  e.preventDefault();
  const u = ($('#lg-usuario') || {}).value || '', sn = ($('#lg-senha') || {}).value || '';
  lg.usuario = u.trim();
  if (!lg.usuario || !sn) { lg.erro = 'Digite o usuário e a senha.'; render(); (lg.usuario ? $('#lg-senha') : $('#lg-usuario'))?.focus(); return; }
  lg.busy = true; lg.erro = ''; render();
  try { await entrar(lg.usuario, sn); lg.busy = false; lg.erro = ''; view = 'trato'; loteSel = null; }
  catch (err) { lg.busy = false; lg.erro = msgLogin((err && err.code) || ''); render(); setTimeout(() => $('#lg-senha')?.focus(), 30); }
});
document.addEventListener('click', async e => {
  const hv = e.target.closest('tr[data-hvd]'); if (hv) { hvAberto = hvAberto === hv.dataset.hvd ? '' : hv.dataset.hvd; render(); return; }
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (b.closest('nav') && d.v) { view = d.v; gravar(K_VIEW, view); if (view === 'sobras') sb.form = null; render(); scrollTo(0, 0); return; }
  if (d.eq != null && eqF) { const i = eqF.sel.indexOf(d.eq); if (i >= 0) eqF.sel.splice(i, 1); else eqF.sel.push(d.eq); render(); return; }
  if (d.eqoutro != null && eqF) { eqF.outro = !eqF.outro; render(); if (eqF.outro) setTimeout(() => $('#eq-outro')?.focus(), 40); return; }
  if (d.obs != null && obsF) { const i = obsF.sel.indexOf(d.obs); if (i >= 0) obsF.sel.splice(i, 1); else obsF.sel.push(d.obs); render(); if (d.obs === 'outro' && i < 0) setTimeout(() => $('#tr-obs')?.focus(), 40); return; }
  if (d.bxm != null || d.bxp != null || d.bxu != null) { const f = bx.f; if (d.bxm != null) f.motivo = d.bxm; if (d.bxp != null) { f.prod = d.bxp; f.un = { t: unPadrao(d.bxp) }; } if (d.bxu != null) f.un = { t: d.bxu }; render(); const alvo = d.bxm === 'outro' ? '#bx-mot' : d.bxp === 'outro' ? '#bx-prod' : d.bxu === 'outro' ? '#bx-un' : null; if (alvo) setTimeout(() => $(alvo)?.focus(), 40); return; }
  if (d.lote != null && d.lote !== '') { trVer = null; obsF = null; loteSel = +d.lote; trConf = null; trAlt = null; trForm = { k: null, v: '', conf: false }; render(); scrollTo(0, 0); setTimeout(() => $('#tr-vacas')?.focus(), 60); return; }
  if (d.tv) { setVacas(vacasDe(loteAtual()) + +d.tv); render(); return; }
  if (d.tvset) { setVacas(+d.tvset); render(); return; }
  if (d.ttr) {
    const l = loteAtual();
    if (d.ttr === 'outro') { const t = ler(K_TTRATOS, {})[l.aba]; setTratos(l, t && t.outro ? null : { outro: true, n: null }); render(); if (!(t && t.outro)) setTimeout(() => $('#t-tratos-n')?.focus(), 50); return; }
    setTratos(l, { n: +d.ttr, outro: false }); render(); return;
  }
  switch (d.act) {
    case 'eq-ok': {
      const f = eqF || { sel: [], outro: false, txt: '' };
      const extra = f.outro ? f.txt.split(/,|;|\/|\s+e\s+/i).map(x => x.trim().replace(/\s+/g, ' ').slice(0, 40)).filter(Boolean) : [];
      if (f.outro && !extra.length) { toast('Escreva o nome no "Outro".'); $('#eq-outro')?.focus(); return; }
      const nomes = semRepetir([...f.sel, ...extra]);
      if (!nomes.length) { toast('Marque quem está no trato hoje.'); return; }
      gravar(K_EQ, { dia: hoje(), nomes, em: new Date().toISOString() });
      envioAgendar(300); // vai para os outros celulares
      if (extra.length) gravar(K_EQN, [...new Set([...ler(K_EQN, []), ...extra])].slice(-40));
      eqF = null; eqTrocar = false; render(); scrollTo(0, 0); toast('Tratadores de hoje: ' + nomes.join(', ')); return;
    }
    case 'eq-trocar': eqF = null; eqTrocar = true; loteSel = null; trVer = null; obsF = null; trConf = null; trAlt = null; trForm = { k: null, v: '', conf: false }; render(); scrollTo(0, 0); return;
    case 'eq-voltar': eqF = null; eqTrocar = false; render(); scrollTo(0, 0); return;
    case 'recarregar': location.reload(); return;
    case 'hist-atualizar': if (!historicoAtualizar(true)) toast('Entre na conta para ver os tratos dos outros celulares.'); return;
    case 'hv-ir': view = 'historico'; gravar(K_VIEW, view); render(); scrollTo(0, 0); return;
    case 'gd-ant': case 'gd-prox': { const h = hoje(), d = gdDia && gdDia < h ? gdDia : h, nd = maisDias(d, b.dataset.act === 'gd-ant' ? -1 : 1); gdDia = nd >= h ? null : nd < maisDias(h, -60) ? d : nd; render(); return; }
    case 'hv-mais': hvDias = Math.min(60, hvDias + 15); render(); return;
    case 'aj': view = 'conta'; sairConf = false; render(); scrollTo(0, 0); return;
    case 'conta-voltar': view = vistaSalva(); render(); scrollTo(0, 0); return;
    case 'sair': sairConf = true; render(); return;
    case 'sair-nao': sairConf = false; render(); return;
    case 'sair-sim': sairConf = false; loteSel = null; await sairConta(); view = 'trato'; render(); scrollTo(0, 0); toast('Saiu da conta.'); return;
    case 'sb-dia': { if (sobRasc[sb.dia]) toast('Esse dia ficou SEM SALVAR.'); const nd = maisDias(sb.dia, +d.d); if (nd <= hoje()) { sb.dia = nd; sb.form = null; render(); } return; }
    case 'sb-hoje': sb.dia = hoje(); sb.form = null; render(); return;
    case 'sb-salvar': clearTimeout(tSb); if (!sbTemDados(sbLimpo(sb.form))) { toast('Anote o peso da sobra de pelo menos um lote.'); return; } if (faltaPB(sbLimpo(sb.form))) { toast(AVISO_PB); return; } sb.conf = 'salvar'; render(); irConf(); return;
    case 'sb-salvar-sim': {
      const r = sbLimpo(sb.form); r.salvoEm = new Date().toISOString(); sobras[sb.dia] = r; delete sobRasc[sb.dia];
      if (!gravar(K_SOB, sobras)) { toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      gravar(K_SOBR, sobRasc); sb.form = null; render(); scrollTo(0, 0); toast('Sobras do dia salvas ✓'); return;
    }
    case 'sb-alterar': sb.conf = 'alterar'; render(); irConf(); return;
    case 'sb-alterar-sim': sb.modo = 'editando'; sb.conf = null; render(); scrollTo(0, 0); toast('Pode alterar. No fim, toque em Salvar alteração.'); return;
    case 'sb-salvar-alt': clearTimeout(tSb); if (faltaPB(sbLimpo(sb.form))) { toast(AVISO_PB); return; }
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
    case 'tr-salvar': { if (!vacasDig()) { toast(loteAtual().recria ? 'Digite o peso cheio do trato.' : 'Digite o número de vacas do lote.'); $('#tr-vacas')?.focus(); return; } if (obsF && obsF.id == null && !obsValida(obsF)) { toast('Escreva o que aconteceu no "Outro".'); $('#tr-obs')?.focus(); return; } trForm.conf = true; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); return; }
    case 'tr-proximo': { const e = estadoTrato(loteAtual()); if (e.prox) trForm = { k: e.prox.k, v: '', conf: false }; render(); setTimeout(() => { const i = $('#tr-vacas'); if (i) { i.focus(); i.select(); } }, 50); return; }
    case 'tr-voltar': trForm = { k: null, v: '', conf: false }; obsF = null; render(); return;
    case 'tr-ver': trVer = trVer === d.id ? null : d.id; render(); return;
    case 'obs-novo': obsF = { id: null, sel: [], txt: '' }; render(); return;
    case 'obs-abrir': { const t = tratosReg[d.id]; if (!t) return; obsF = { id: t.id, ...obsDe(t) }; trAlt = null; trConf = null; trForm = { k: null, v: '', conf: false }; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); return; }
    case 'obs-fechar': obsF = null; render(); return;
    case 'obs-tirar': case 'obs-salvar': {
      const t = obsF && tratosReg[obsF.id]; if (!t) { obsF = null; render(); return; }
      if (b.dataset.act === 'obs-salvar' && !obsValida(obsF)) { toast('Escreva o que aconteceu no "Outro".'); $('#tr-obs')?.focus(); return; }
      const novo = b.dataset.act === 'obs-tirar' ? '' : obsTexto(obsF), velho = { ...t };
      if (novo === (t.obs || '')) { obsF = null; render(); return; }
      t.obs = novo; t.obsEm = new Date().toISOString();
      if (!gravar(K_TRREG, tratosReg)) { tratosReg[t.id] = velho; toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      obsF = null; render(); toast(novo ? 'Observação salva ✓' : 'Observação apagada.'); return;
    }
    case 'bx-abrir': bx.f = { motivo: '', motivoTxt: '', prod: produtosDieta()[0]?.id || 'outro', prodTxt: '', qtd: '', un: { t: unPadrao(produtosDieta()[0]?.id || '') } }; bx.conf = false; render(); setTimeout(() => $('#bx-card')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 40); return;
    case 'bx-fechar': bx.f = null; bx.conf = false; render(); return;
    case 'bx-salvar': { const e = bxErro(); if (e) { toast(e); return; } bx.conf = true; render(); setTimeout(() => $('#bx-card')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 40); return; }
    case 'bx-nao': bx.conf = false; render(); return;
    case 'bx-sim': {
      const f = bx.f, id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), P = produtosDieta(), pr = P.find(x => x.id === f.prod);
      baixas[id] = { id, dia: hoje(), em: new Date().toISOString(), motivo: f.motivo, ...(f.motivo === 'outro' ? { motivoTxt: f.motivoTxt.trim() } : {}),
        prod: f.prod === 'outro' ? normNome(f.prodTxt) : f.prod, prodNome: f.prod === 'outro' ? f.prodTxt.trim() : pr ? pr.nome : f.prod,
        qtd: soNumDec(f.qtd), un: f.un.t === 'outro' ? { t: 'outro', nome: (f.un.nome || '').trim() } : { t: f.un.t }, tratador: cfg.nome };
      if (!gravar(K_BX, baixas)) { delete baixas[id]; toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      bx.f = null; bx.conf = false; render(); toast('Saída salva ✓ Vai para o Ivonei.'); return;
    }
    case 'bx-cancelar': { const b0 = baixas[d.id]; if (!b0) return; if (bx.canc !== d.id) { bx.canc = d.id; render(); return; } b0.cancelado = { em: new Date().toISOString() }; bx.canc = null; gravar(K_BX, baixas); render(); toast('Saída cancelada. Fica registrado.'); return; }
    case 'bx-canc-nao': bx.canc = null; render(); return;
    case 'tr-trocar': trVer = null; loteSel = null; trConf = null; trAlt = null; trForm = { k: null, v: '', conf: false }; render(); scrollTo(0, 0); return;
    case 'tr-alterar': obsF = null; trAlt = { id: d.id, v: '', conf: false }; trForm = { k: null, v: '', conf: false }; trConf = null; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); setTimeout(() => { const i = $('#tr-alt'); if (i) { i.focus(); i.select(); } }, 50); return;
    case 'tr-alt-voltar': trAlt = null; render(); return;
    case 'tr-alt-nao': trAlt.conf = false; render(); setTimeout(() => { const i = $('#tr-alt'); if (i) { i.focus(); i.select(); } }, 50); return;
    case 'tr-alt-salvar': { const t = tratosReg[trAlt.id], v = soNum(trAlt.v, loteAtual()); if (!v) { toast(loteAtual().recria ? 'Digite o peso cheio certo.' : 'Digite o número certo de vacas.'); $('#tr-alt')?.focus(); return; } if (t && v === t.vacas && UT(loteAtual(), t) === UN(loteAtual())) { toast('É o mesmo número que já está salvo.'); return; } trAlt.conf = true; render(); return; }
    case 'tr-alt-sim': {
      const t = tratosReg[trAlt.id], v = soNum(trAlt.v, loteAtual()); if (!t || !v) { trAlt = null; render(); return; }
      const l = tabelaTrato().lotes.find(x => x.aba === t.aba) || loteAtual(), agora = new Date().toISOString(), velho = JSON.parse(JSON.stringify(t));
      t.alteracoes = [...(t.alteracoes || []), { em: agora, antes: t.vacas, depois: v }]; t.vacas = v; if (l.recria) t.un = 'kg'; t.itens = trItens(l, v, t.n || NT(l));
      t.total = Math.round(t.itens.reduce((s2, i) => s2 + i.kg, 0) * 100) / 100; t.alteradoEm = agora;
      if (!gravar(K_TRREG, tratosReg)) { tratosReg[t.id] = velho; toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      trAlt = null; render(); toast('Alterado ✓ Fica registrado.'); return;
    }
    case 'tr-cancelar': trConf = { tipo: 'cancelar', id: d.id }; trAlt = null; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); return;
    case 'tr-nao': { const volta = trForm.conf && !trConf; const t = trConf && tratosReg[trConf.id]; trConf = null; trForm.conf = false; if (t && !volta) trAlt = { id: t.id, v: '', conf: false }; render(); if (volta) setTimeout(() => { const i = $('#tr-vacas'); if (i) { i.focus(); i.select(); } }, 50); return; }
    case 'tr-sim': {
      const l = loteAtual(), vacas = vacasDig(), e = estadoTrato(l), nT = e.N, feitos = tratosDoDia(hoje(), l.aba);
      if (!vacas || !e.prox) { trForm = { k: null, v: '', conf: false }; render(); return; }
      const itens = trItens(l, vacas, nT), turno = turnoNome(e.prox.k, nT);
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), em = new Date().toISOString();
      tratosReg[id] = { id, dia: hoje(), em, aba: l.aba, lote: nomeLote(l), vacas, ...(l.recria ? { un: 'kg' } : {}), n: nT, ordem: e.prox.k, turno, itens, total: Math.round(itens.reduce((t, i) => t + i.kg, 0) * 100) / 100, tratador: cfg.nome, equipe: equipeHoje() || [cfg.nome], dieta: tabelaTrato().data };
      const ob = obsF && obsF.id == null ? obsTexto(obsF) : ''; if (ob) { tratosReg[id].obs = ob; tratosReg[id].obsEm = em; }
      if (!gravar(K_TRREG, tratosReg)) { delete tratosReg[id]; toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      obsF = null;
      if (!l.recria) setVacas(vacas); trConf = null; trForm = { k: null, v: '', conf: false }; render(); scrollTo(0, 0); trVer = null; toast(nT > 1 ? `${turno}: salvo ✓ Toque nele para ver a dieta.` : 'Trato salvo ✓ Toque nele para ver a dieta.'); return;
    }
    case 'tr-cancelar-sim': { const t = tratosReg[trConf.id]; t.cancelado = { em: new Date().toISOString() }; gravar(K_TRREG, tratosReg); trConf = null; trAlt = null; trForm = { k: null, v: '', conf: false }; render(); scrollTo(0, 0); toast('Trato cancelado. Fica registrado.'); return; }
  }
});

// ---------- início ----------
render();
let ultConta = conta.estado + '|' + conta.nome, ultHoje = '';
envioIniciar(() => ({ tratos: tratosReg, sobras, baixas, equipe: (e => (e && e.dia === hoje() ? e : null))(ler(K_EQ, null)) }), () => {
  const a = document.activeElement, dig = a && /^(INPUT|TEXTAREA)$/.test(a.tagName), el = $('#envio'), agora = conta.estado + '|' + conta.nome;
  if (agora !== ultConta) { const entrou = conta.estado === 'dentro' && !ultConta.startsWith('dentro'); ultConta = agora; if (entrou) { view = vistaSalva(); loteSel = null; } if (!(dig && conta.estado === 'fora')) render(); return; }
  // o líder corrigiu ou pôs observação num trato deste celular: fica igual aqui também (para uma mudança depois não desfazer a dele)
  let adot = false;
  for (const [id, h] of Object.entries(historico.tratos)) { const l = tratosReg[id]; if (l && marcaT(h) > marcaT(l)) { const n = { ...l, ...h }; if (!h.obs) delete n.obs; if (Array.isArray(n.itens)) n.total = Math.round(n.itens.reduce((t, i) => t + (+i.kg || 0), 0) * 100) / 100; tratosReg[id] = n; adot = true; } }
  if (adot) gravar(K_TRREG, tratosReg);
  const eqd = equipeDia(), hj = JSON.stringify([Object.values(historico.tratos).filter(t => t.dia === hoje()).map(t => [t.id, t.vacas, t.cancelado ? 1 : 0]).sort(), eqd && [eqd.nomes, eqd.em]]); // tratos de hoje e tratadores do dia
  if (hj !== ultHoje) { ultHoje = hj; if (!dig && !$('#conf') && view !== 'conta') { render(); return; } } // outro tratador salvou: aparece aqui na hora
  if (view === 'sobras' && dig && sbDoTrato()) for (const i of document.querySelectorAll('input[data-sb]')) { if (i === a) continue; const [k, c] = i.dataset.sb.split('.'); const v = ((sb.form.lotes[k] || {})[c]) ?? ''; if (i.value !== String(v)) i.value = v; } // digitando: só troca os números das vacas que vieram do trato
  const fo = $('.tr-outros'); if (fo) fo.outerHTML = faixaOutros();
  if (el) el.outerHTML = cartaoEnvio(); else if (!dig && !$('#conf') && view !== 'conta') render();
}, ids => { for (const id of ids) delete tratosReg[id]; gravar(K_TRREG, tratosReg); if (trVer && ids.includes(trVer)) trVer = null; render(); },
c => { // o administrador começou do zero: o que este celular tem de antes sai
  const fora = o => { let m = false; for (const [k, x] of Object.entries(o)) if (criado(x) < c) { delete o[k]; m = true; } return m; };
  if (fora(tratosReg)) gravar(K_TRREG, tratosReg); if (fora(sobras)) gravar(K_SOB, sobras); if (fora(sobRasc)) gravar(K_SOBR, sobRasc); if (fora(baixas)) gravar(K_BX, baixas);
  trVer = null; trConf = null; trAlt = null; sb.form = null; render();
});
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
let escondidoEm = 0; // voltou para o app depois de um tempo: pede o lote de novo
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { escondidoEm = Date.now(); return; }
  const a = document.activeElement, digitando = a && /^(INPUT|TEXTAREA)$/.test(a.tagName);
  if (view === 'trato' && loteSel != null && escondidoEm && Date.now() - escondidoEm > 15 * 60 * 1000 && !digitando && !$('#conf')) { loteSel = null; trForm = { k: null, v: '', conf: false }; trAlt = null; trConf = null; render(); scrollTo(0, 0); }
});
document.addEventListener('visibilitychange', () => { // virou o dia com o app aberto
  if (document.visibilityState === 'visible' && view === 'sobras' && sb.dia !== hoje() && sb.form && sb.form._herdado && !sobRasc[sb.dia] && !sobras[sb.dia]) { sb.dia = hoje(); sb.form = null; render(); }
});
