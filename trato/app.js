// Trato GTF — app dos tratadores (GTF Milk). Só trato e sobras: nenhum dado de produção de leite.
// Os dados ficam neste celular; as sobras vão para o Ivonei por planilha (WhatsApp) e ele importa no app Produção.
import { TRATO_PADRAO } from './trato-padrao.js';
import { envio, envioIniciar, envioAgendar, envioLigar, envioDesligar, envioDiasOk, EMAIL_TRAT } from './envio.js';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SEMANA_L = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const TRAT_PADRAO = ['Lucas', 'Luan', 'Matheus', 'Otávio'];
const K_CFG = 'tr.cfg.v1', K_TLOTE = 'tr.trato.lote', K_TVACAS = 'tr.trato.vacas', K_TTRATOS = 'tr.trato.tratos', K_VIEW = 'tr.view';
const K_SOB = 'tr.sobras.v1', K_SOBR = 'tr.sobras.rasc.v1', K_ENV = 'tr.enviados.v1', K_TARA = 'tr.tara', K_TRREG = 'tr.tratos.v1', K_BX = 'tr.baixas.v1';

// ---------- armazenamento ----------
const ler = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); if (k === K_TRREG || k === K_SOB || k === K_BX) setTimeout(() => envioAgendar(), 0); return true; } catch { return false; } };
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
let cfg = ler(K_CFG, null), sobras = ler(K_SOB, {}), sobRasc = ler(K_SOBR, {}), enviados = ler(K_ENV, {}), tratosReg = ler(K_TRREG, {}), baixas = ler(K_BX, {});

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
const tratosDoDia = (dia, aba) => Object.values(tratosReg).filter(t => t.dia === dia && t.aba === aba && !t.cancelado).sort((a, b) => (a.em < b.em ? -1 : 1));
const hhmm = t => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const ordinal = n => `${n}º`;
function trItens(l, vacas, nT) { return l.itens.map(i => ({ nome: i.nome.trim(), kg: Math.round(((i.kg * vacas) / nT) * 100) / 100 })); }
// cada trato (manhã e tarde) é salvo com o nº de vacas que o tratador contou; a dieta só aparece depois de salvo
const NT = l => Math.max(1, Math.round(+l.tratos || 1)); // nº de tratos por dia: vem da planilha do Paulo (travado)
const turnoNome = (k, N) => N === 2 ? (k === 1 ? 'Manhã' : 'Tarde') : N === 1 ? 'Trato do dia' : `${k}º trato`;
const turnoDe = t => t.turno || turnoNome(t.ordem || 1, t.n || 1);
const fazerTxt = (k, N) => N === 2 ? (k === 1 ? 'Fazer o trato da manhã' : 'Fazer o trato da tarde') : `Fazer o ${k}º trato`;
let trForm = { k: null, v: '', conf: false }; // digitando o nº de vacas do trato k
let trAlt = null; // { id, v, conf }: alterando o nº de vacas de um trato já salvo (fica registrado)
const soNum = v => { const x = parseInt(String(v).replace(/\D/g, ''), 10); return x >= 1 && x <= 999 ? x : null; };
const vacasDig = () => soNum(trForm.v);
function trAnterior(aba, ate) { // último trato salvo deste lote antes de "ate" (para avisar número muito diferente)
  return Object.values(tratosReg).filter(t => t.aba === aba && !t.cancelado && t.em < ate).sort((a, b) => (a.em < b.em ? 1 : -1))[0] || null;
}
const longe = (v, u) => !!u && Math.abs(v - u.vacas) > Math.max(3, u.vacas * 0.25);
function slotsDe(l) { const N = NT(l), feitos = tratosDoDia(hoje(), l.aba); return Array.from({ length: N }, (_, i) => ({ k: i + 1, t: feitos.find(t => (t.ordem || 1) === i + 1) || null })); }
function estadoTrato(l) {
  const N = NT(l), slots = slotsDe(l), feitos = slots.filter(x => x.t).map(x => x.t).sort((a, b) => (a.em < b.em ? -1 : 1));
  return { N, slots, ultimo: feitos[feitos.length - 1] || null, prox: slots.find(x => !x.t) || null };
}
function telaEscolherLote(tab) {
  const dt = tab.data ? tab.data.split('-').reverse().join('/') : '';
  return `
  <p class="mut" style="margin:0 0 10px">Dieta${dt ? ` de <b>${dt}</b>` : ''} · ${esc(tab.arquivo || 'arraçoamento')}</p>
  <section class="card">${tit('cocho', 'Qual lote você vai tratar?')}
    <p class="dica" style="margin:0 0 10px">Toque no lote. Depois conte as vacas e salve.</p>
    <div class="tr-lotes">${tab.lotes.map((x, i) => { const e = estadoTrato(x), f = e.slots.filter(y => y.t).length;
      return `<button class="tr-lote ${f === e.N ? 'feito' : ''}" data-lote="${i}"><b>${f === e.N ? '✓ ' : ''}${esc(nomeLote(x))}</b><span>${e.slots.map(y => `${e.N > 1 ? turnoNome(y.k, e.N) + ': ' : ''}${y.t ? `✓ ${y.t.vacas} vacas` : 'falta'}`).join(' · ')}</span></button>`; }).join('')}</div>
  </section>
  ${baixaHtml()}
  ${historicoHtml(tab)}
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
let histDia = null;
function historicoHtml(tab) {
  const ontem = maisDias(hoje(), -1), dias = [...new Set(Object.values(tratosReg).map(t => t.dia).filter(d => d < hoje()))].sort();
  if (!dias.length) return '';
  const dia = histDia && dias.includes(histDia) ? histDia : dias[dias.length - 1], i = dias.indexOf(dia);
  const dt = deIso(dia), nome = dia === ontem ? 'Ontem' : SEMANA_L[dt.getDay()];
  const linhas = tab.lotes.map(l => {
    const N = NT(l), ts = Object.values(tratosReg).filter(t => t.dia === dia && t.aba === l.aba).sort((a, b) => ((a.ordem || 1) - (b.ordem || 1)) || (a.em < b.em ? -1 : 1));
    const ativos = ts.filter(t => !t.cancelado), canc = ts.filter(t => t.cancelado);
    const partes = Array.from({ length: N }, (_, k) => { const t = ativos.find(x => (x.ordem || 1) === k + 1); return `${N > 1 ? turnoNome(k + 1, N) + ': ' : ''}${t ? `<b>${t.vacas}</b> vacas${(t.alteracoes || []).length ? ` <small>(alterado, era ${t.alteracoes[0].antes})</small>` : ''}` : '<span class="falta">não salvo</span>'}`; });
    return `<li><span class="hl">${esc(nomeLote(l))}</span><span>${partes.join(' · ')}${canc.length ? ` <small>· ${canc.length === 1 ? '1 cancelado' : canc.length + ' cancelados'}</small>` : ''}</span></li>`;
  }).join('');
  return `<section class="card">${tit('calendario', 'Dias anteriores')}
    <div class="hist-nav"><button class="ic-btn" data-hd="${i > 0 ? dias[i - 1] : ''}" ${i > 0 ? '' : 'disabled'} aria-label="Dia anterior">‹</button><b>${nome}, ${dt.getDate()} de ${MESES[dt.getMonth()]}</b><button class="ic-btn" data-hd="${i < dias.length - 1 ? dias[i + 1] : ''}" ${i < dias.length - 1 ? '' : 'disabled'} aria-label="Próximo dia">›</button></div>
    <ul class="hist">${linhas}</ul></section>`;
}
function dietaTrato(l, t, N) { // tabela do trato salvo (abre só quando o tratador toca nele)
  const vacas = t.vacas, n = t.n || N, tot = l.itens.reduce((s2, i) => s2 + i.kg, 0);
  return `<p class="tr-dieta-t">${N > 1 ? turnoDe(t) + ' · ' : ''}${vacas} vacas · ${esc(l.dieta || nomeLote(l))}</p>
    <table class="tab"><thead><tr><th>Ingrediente</th><th>kg/vaca/dia</th><th>${n > 1 ? 'Este trato' : 'Trato do lote'}</th></tr></thead><tbody>
      ${l.itens.map(i => `<tr><td>${esc(i.nome.trim())}</td><td>${fmtKg(i.kg)}</td><td class="b">${fmtKg((i.kg * vacas) / n)}</td></tr>`).join('')}
      <tr class="tot"><td>Total</td><td>${fmtKg(tot)}</td><td class="b">${fmtKg((tot * vacas) / n)}</td></tr>
    </tbody></table>
    <p class="dica" style="margin:8px 0 0">${n > 1 ? `São ${n} tratos por dia: cada trato leva esta quantidade, como na planilha do Paulo.` : 'A conta já está feita: kg/vaca/dia × nº de vacas.'}</p>`;
}
let trVer = null; // trato salvo com a dieta aberta
function telaTrato() {
  const tab = tabelaTrato();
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
      ? `<li class="ok ${verT === x.t.id ? 'aberto' : ''}"><button class="tr-ver" data-act="tr-ver" data-id="${x.t.id}" aria-expanded="${verT === x.t.id}"><b>${turnoNome(x.k, N)}</b><span>✓ <b>${x.t.vacas}</b> vacas · ${hhmm(x.t.em)}${(x.t.alteracoes || []).length ? ` <small>alterado (era ${x.t.alteracoes[0].antes})</small>` : ''}</span><i>${verT === x.t.id ? 'Fechar dieta ▴' : 'Ver dieta ▾'}</i></button><button class="hoje-btn" data-act="tr-alterar" data-id="${x.t.id}">Alterar</button></li>${verT === x.t.id ? `<li class="tr-dieta">${dietaTrato(l, x.t, N)}</li>` : ''}`
      : `<li class="${digitando && prox.k === x.k ? 'agora' : ''}"><b>${turnoNome(x.k, N)}</b><span class="falta">${digitando && prox.k === x.k ? 'contando agora' : 'ainda não'}</span></li>`).join('')}</ul>
    ${ultimo && !verT && !digitando && !alt && !canc ? `<p class="dica" style="margin:10px 0 0">Toque no trato salvo para abrir a dieta.</p>` : ''}
    ${!digitando && !alt && !canc && prox && ultimo ? `<button class="btn pri full grande-b" style="margin-top:12px" data-act="tr-proximo">${fazerTxt(prox.k, N)}</button>` : ''}
  </section>`;
  let meio = '';
  if (canc) meio = `<section class="card conf" id="conf"><p class="conf-t">Cancelar o trato ${N > 1 ? `da ${turnoDe(canc).toLowerCase()} ` : ''}(${canc.vacas} vacas, ${hhmm(canc.em)})?</p>
    <p class="dica" style="margin:0 0 12px">Só se esse trato não foi feito ou foi salvo no lote errado. Fica registrado para o Ivonei.</p>
    <div class="row"><button class="btn lin" data-act="tr-nao">Voltar</button><button class="btn perigo" data-act="tr-cancelar-sim">Sim, cancelar</button></div></section>`;
  else if (alt && trAlt.conf) meio = `<section class="card conf" id="conf"><p class="conf-t">Alterar ${N > 1 ? `o trato da ${turnoDe(alt).toLowerCase()}` : 'o trato'}?</p>
    <p class="tr-num tr-de"><s>${alt.vacas}</s> → <b>${soNum(trAlt.v)}</b> vacas</p><p class="dica" style="margin:-4px 0 12px;text-align:center">${esc(nomeLote(l))} · fica registrado que foi alterado</p>
    <div class="row"><button class="btn lin" data-act="tr-alt-nao">Corrigir</button><button class="btn pri" data-act="tr-alt-sim">Sim, alterar</button></div></section>`;
  else if (alt) meio = `<section class="card conf" id="conf"><p class="conf-t">Alterar o nº de vacas${N > 1 ? ` · ${turnoDe(alt)}` : ''}</p>
    <p class="dica" style="margin:0 0 10px">Salvo: <b>${alt.vacas} vacas</b> às ${hhmm(alt.em)}. Digite o número certo. A alteração fica registrada.</p>
    <div class="tr-dig"><input class="num" id="tr-alt" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" value="${esc(trAlt.v)}" aria-label="Número certo de vacas"><span>vacas</span></div>
    <div class="row" style="margin-top:12px"><button class="btn lin" data-act="tr-alt-voltar">Voltar</button><button class="btn pri" data-act="tr-alt-salvar">Salvar</button></div>
    <button class="lnk" data-act="tr-cancelar" data-id="${alt.id}">Não fiz este trato / salvei no lote errado</button></section>`;
  else if (digitando && trForm.conf && vacasDig()) {
    const v = vacasDig(), u = trAnterior(l.aba, new Date().toISOString());
    meio = `<section class="card conf" id="conf"><p class="conf-t">Está certo?</p>
    <p class="tr-num"><b>${v}</b> vacas</p><p class="tr-conf-lote">${esc(nomeLote(l))}${N > 1 ? ` · ${turnoNome(prox.k, N)}` : ''}</p>
    ${longe(v, u) ? `<div class="aviso" style="margin:0 0 12px">No último trato deste lote foram <b>${u.vacas} vacas</b>. Confira a contagem.</div>` : ''}
    <div class="row"><button class="btn lin" data-act="tr-nao">Corrigir</button><button class="btn pri" data-act="tr-sim">Sim, salvar</button></div></section>`;
  } else if (digitando) meio = `<section class="card">${tit('cocho', N > 1 ? `${turnoNome(prox.k, N)}: quantas vacas tem no lote?` : 'Quantas vacas tem no lote?')}
    <p class="dica" style="margin:0 0 10px">Conte as vacas e digite o número. A dieta aparece depois de salvar.</p>
    <div class="tr-dig"><input class="num" id="tr-vacas" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" value="${esc(trForm.v)}" aria-label="Número de vacas"><span>vacas</span></div>
    ${ultimo ? `<div class="row" style="margin-top:12px"><button class="btn lin" data-act="tr-voltar">Voltar</button><button class="btn pri" data-act="tr-salvar">Salvar</button></div>` : `<button class="btn pri full grande-b" style="margin-top:12px" data-act="tr-salvar">Salvar</button>`}</section>`;
  return `
  <p class="mut" style="margin:0 0 10px">Dieta${dt ? ` de <b>${dt}</b>` : ''} · ${esc(tab.arquivo || 'arraçoamento')}</p>
  <div class="tr-lote-sel"><span><small>Lote</small><b>${esc(nomeLote(l))}</b></span><button class="btn lin" data-act="tr-trocar">Trocar lote</button></div>
  ${lista}
  ${meio}
  ${digitando || alt || canc ? `<section class="card tr-fechada">${ic('cadeado')}<p>A dieta abre depois de salvar o número de vacas.</p></section>` : ''}
  ${cartaoEnvio()}
  <p class="trava">${ic('cadeado')}<span>A dieta é travada: só muda quando o Ivonei mandar a dieta nova do nutricionista.${VERSAO ? `<br><small>Versão do app: ${VERSAO}</small>` : ''}</span></p>`;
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
  const ligado = envio.estado !== 'desligado' && envio.estado !== 'saiu';
  if (ligado) {
    const f = envio.faltam, semNet = !navigator.onLine;
    if (envio.estado === 'sem-permissao') return `<div class="envio" id="envio"><span class="envio-t">${ic('enviar')}<span><b>O banco ainda não aceita o envio</b><small>Fale com o Ivonei. Enquanto isso, mande pelo WhatsApp.</small></span></span>${pendentes().length ? `<button class="btn amb full" data-act="sb-enviar">Enviar pelo WhatsApp</button>` : ''}</div>`;
    if (!f) return `<div class="envio ok-env" id="envio">${ic('enviar')}<span><b>Tudo enviado ao Ivonei</b><small>Envio automático ligado${envio.ultimo ? ` · último envio ${quando(envio.ultimo)}` : ''}</small></span></div>`;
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
  <section class="card">${tit('enviar', 'Envio automático pela internet')}
    ${envio.estado === 'desligado' || envio.estado === 'saiu'
      ? `<p class="dica" style="margin:0 0 10px">Ligado, cada trato e sobra salvos vão sozinhos para o Ivonei quando tiver internet. Sem sinal, guarda e manda depois.</p>
    <p class="dica" style="margin:0 0 6px">Login dos tratadores: <b>${EMAIL_TRAT}</b></p>
    <div class="f"><label for="aj-nsenha">Senha do login dos tratadores</label><input class="txt" id="aj-nsenha" type="password" autocomplete="off" autocapitalize="none"></div>
    ${envio.erro ? `<p class="dica" style="color:var(--danger);font-weight:700">${envio.erro.includes('credential') || envio.erro.includes('password') || envio.erro.includes('user') ? 'Senha errada.' : envio.erro.includes('network') ? 'Sem internet agora.' : 'Não ligou (' + esc(envio.erro) + ').'}</p>` : ''}
    <button class="btn pri full" style="margin-top:12px" data-act="aj-nligar">Ligar envio automático</button>`
      : `<p class="dica" style="margin:0 0 10px"><b style="color:var(--brand)">Ligado ✓</b> ${envio.estado === 'ligando' ? '· ligando…' : envio.estado === 'sem-permissao' ? '· o banco ainda não aceita (falta a regra no Firebase)' : envio.faltam ? `· ${envio.faltam} para subir` : '· tudo enviado'}${envio.ultimo ? ` · último envio ${quando(envio.ultimo)}` : ''}</p>
    <button class="btn lin full" data-act="aj-ndesligar">Desligar</button>`}
  </section>
  <section class="card">${tit('info', 'Sobre')}
    <p class="dica" style="margin:0">Dieta de <b>${tab.data ? tab.data.split('-').reverse().join('/') : '—'}</b> (${esc(tab.arquivo || '')}).<br>Os tratos e as sobras ficam guardados neste celular e vão para o Ivonei sozinhos pela internet (envio automático) ou pelo WhatsApp. Este app não tem nenhum dado de produção de leite.</p></section>
  <button class="btn lin full grande-b" data-act="aj-sair">Travar e sair</button>`;
}

const VERSAO = (() => { try { const v = new URL(document.querySelector('script[src*="app.js"]').src).searchParams.get('v') || ''; const m = v.match(/^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})/); return m ? `${m[3]}/${m[2]} ${m[4]}:${m[5]}` : v; } catch { return ''; } })();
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
  if (bx.f && t.id === 'bx-qtd') { t.value = t.value.replace(/[^\d,.]/g, '').slice(0, 6); bx.f.qtd = t.value; return; }
  if (bx.f && t.id === 'bx-mot') { bx.f.motivoTxt = t.value; return; }
  if (bx.f && t.id === 'bx-prod') { bx.f.prodTxt = t.value; return; }
  if (bx.f && t.id === 'bx-un') { bx.f.un.nome = t.value; return; }
  if (t.id === 'tr-vacas') { t.value = t.value.replace(/\D/g, '').slice(0, 3); trForm.v = t.value; return; }
  if (t.id === 'tr-alt' && trAlt) { t.value = t.value.replace(/\D/g, '').slice(0, 3); trAlt.v = t.value; return; }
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
  if (e.target.id === 'tr-alt') { e.preventDefault(); e.target.blur(); $('[data-act="tr-alt-salvar"]')?.click(); }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (b.closest('nav') && d.v) { view = d.v; gravar(K_VIEW, view); if (view === 'sobras') sb.form = null; render(); scrollTo(0, 0); return; }
  if (d.cfnome) { cf.nome = d.cfnome; cf.outro = false; render(); return; }
  if (d.hd) { histDia = d.hd; render(); return; }
  if (d.bxm != null || d.bxp != null || d.bxu != null) { const f = bx.f; if (d.bxm != null) f.motivo = d.bxm; if (d.bxp != null) { f.prod = d.bxp; f.un = { t: unPadrao(d.bxp) }; } if (d.bxu != null) f.un = { t: d.bxu }; render(); const alvo = d.bxm === 'outro' ? '#bx-mot' : d.bxp === 'outro' ? '#bx-prod' : d.bxu === 'outro' ? '#bx-un' : null; if (alvo) setTimeout(() => $(alvo)?.focus(), 40); return; }
  if (d.lote != null && d.lote !== '') { trVer = null; loteSel = +d.lote; trConf = null; trAlt = null; trForm = { k: null, v: '', conf: false }; render(); scrollTo(0, 0); setTimeout(() => $('#tr-vacas')?.focus(), 60); return; }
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
    case 'aj-nligar': {
      const sn = ($('#aj-nsenha') || {}).value || ''; if (!sn) { toast('Digite a senha do login dos tratadores.'); return; }
      b.disabled = true; b.textContent = 'Ligando…';
      try { await envioLigar(sn); toast('Envio automático ligado ✓'); } catch { toast('Não ligou: confira a senha e a internet.'); }
      render(); return;
    }
    case 'aj-ndesligar': await envioDesligar(); render(); toast('Envio automático desligado.'); return;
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
    case 'tr-proximo': { const e = estadoTrato(loteAtual()); if (e.prox) trForm = { k: e.prox.k, v: '', conf: false }; render(); setTimeout(() => { const i = $('#tr-vacas'); if (i) { i.focus(); i.select(); } }, 50); return; }
    case 'tr-voltar': trForm = { k: null, v: '', conf: false }; render(); return;
    case 'tr-ver': trVer = trVer === d.id ? null : d.id; render(); return;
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
    case 'tr-alterar': trAlt = { id: d.id, v: '', conf: false }; trForm = { k: null, v: '', conf: false }; trConf = null; render(); setTimeout(() => $('#conf')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); setTimeout(() => { const i = $('#tr-alt'); if (i) { i.focus(); i.select(); } }, 50); return;
    case 'tr-alt-voltar': trAlt = null; render(); return;
    case 'tr-alt-nao': trAlt.conf = false; render(); setTimeout(() => { const i = $('#tr-alt'); if (i) { i.focus(); i.select(); } }, 50); return;
    case 'tr-alt-salvar': { const t = tratosReg[trAlt.id], v = soNum(trAlt.v); if (!v) { toast('Digite o número certo de vacas.'); $('#tr-alt')?.focus(); return; } if (t && v === t.vacas) { toast('É o mesmo número que já está salvo.'); return; } trAlt.conf = true; render(); return; }
    case 'tr-alt-sim': {
      const t = tratosReg[trAlt.id], v = soNum(trAlt.v); if (!t || !v) { trAlt = null; render(); return; }
      const l = tabelaTrato().lotes.find(x => x.aba === t.aba) || loteAtual(), agora = new Date().toISOString(), velho = JSON.parse(JSON.stringify(t));
      t.alteracoes = [...(t.alteracoes || []), { em: agora, antes: t.vacas, depois: v }]; t.vacas = v; t.itens = trItens(l, v, t.n || NT(l));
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
      tratosReg[id] = { id, dia: hoje(), em, aba: l.aba, lote: nomeLote(l), vacas, n: nT, ordem: e.prox.k, turno, itens, total: Math.round(itens.reduce((t, i) => t + i.kg, 0) * 100) / 100, tratador: cfg.nome, dieta: tabelaTrato().data };
      if (!gravar(K_TRREG, tratosReg)) { delete tratosReg[id]; toast('NÃO SALVOU: o celular está sem espaço.'); return; }
      setVacas(vacas); trConf = null; trForm = { k: null, v: '', conf: false }; render(); scrollTo(0, 0); trVer = null; toast(nT > 1 ? `${turno}: salvo ✓ Toque nele para ver a dieta.` : 'Trato salvo ✓ Toque nele para ver a dieta.'); return;
    }
    case 'tr-cancelar-sim': { const t = tratosReg[trConf.id]; t.cancelado = { em: new Date().toISOString() }; gravar(K_TRREG, tratosReg); trConf = null; trAlt = null; trForm = { k: null, v: '', conf: false }; render(); scrollTo(0, 0); toast('Trato cancelado. Fica registrado.'); return; }
  }
});

// ---------- início ----------
render();
envioIniciar(() => ({ tratos: tratosReg, sobras, baixas, tratador: cfg && cfg.nome }), () => {
  const a = document.activeElement, dig = a && /^(INPUT|TEXTAREA)$/.test(a.tagName), el = $('#envio');
  if (view === 'ajustes' || view === 'config') { if (!dig) render(); return; }
  if (el) el.outerHTML = cartaoEnvio(); else if (!dig && !$('#conf')) render();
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
