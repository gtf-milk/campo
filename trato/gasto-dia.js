// Gasto do dia por item: soma de cada ingrediente da dieta em todos os tratos lançados no dia (de todos os celulares).
// Usado no app dos tratadores (Trato GTF) e no dos líderes (Trato e Estoque). Só quilos, sem preço.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const SEM = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const chave = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const NT = l => Math.max(1, Math.round(+(l && l.tratos) || 1));
const kgF = v => v.toLocaleString('pt-BR', { maximumFractionDigits: v < 10 ? 2 : v < 100 ? 1 : 0 });
const turno = (k, N) => (N === 2 ? (k === 1 ? 'manhã' : 'tarde') : N === 1 ? '' : `${k}º trato`);

// quilos de cada item de um trato: o que ficou salvo nele; trato antigo sem itens → conta pela dieta
function itensDe(t, l) {
  if (Array.isArray(t.itens) && t.itens.length) return t.itens;
  if (!l) return [];
  if (l.recria) return t.un === 'kg' ? l.itens.map(i => ({ nome: i.nome, kg: (+i.pct || 0) / 100 * (+t.vacas || 0) })) : [];
  return l.itens.map(i => ({ nome: i.nome, kg: (+i.kg || 0) * (+t.vacas || 0) }));
}

export function gastoDia(tratos, lotes, d) {
  const porAba = {}, soma = new Map(), ordem = [];
  for (const l of lotes) for (const i of l.itens) { const k = chave(i.nome); if (k && !ordem.includes(k)) ordem.push(k); }
  const ts = Object.values(tratos || {}).filter(t => t && t.dia === d && !t.cancelado && t.aba);
  for (const t of ts) {
    (porAba[t.aba] = porAba[t.aba] || []).push(t);
    for (const i of itensDe(t, lotes.find(l => l.aba === t.aba))) {
      const k = chave(i.nome), kg = +i.kg || 0; if (!k || !(kg > 0)) continue;
      const s = soma.get(k) || { nome: String(i.nome).trim(), kg: 0 }; s.kg += kg; soma.set(k, s);
    }
  }
  const pos = k => { const p = ordem.indexOf(k); return p < 0 ? 999 : p; };
  const itens = [...soma.entries()].sort((a, b) => pos(a[0]) - pos(b[0]) || b[1].kg - a[1].kg).map(([, s]) => ({ nome: s.nome, kg: Math.round(s.kg * 100) / 100 }));
  let previstos = 0, feitos = 0; const faltam = [];
  for (const l of lotes) {
    const N = NT(l), c = porAba[l.aba] || [];
    for (let k = 1; k <= N; k++) { const ok = c.some(t => Math.min(N, t.ordem || 1) === k); previstos++; if (ok) feitos++; else faltam.push({ l, k, N }); }
  }
  return { itens, total: Math.round(itens.reduce((s, i) => s + i.kg, 0) * 100) / 100, feitos, previstos, faltam, n: ts.length };
}

// cartão com navegação de dia (‹ ›): data-act="gd-ant" / "gd-prox"; nomeLote(l) dá o nome do lote
export function gastoCard(g, { d, hoje, nomeLote = l => l.aba, cab = `<h2 class="gd-t">Gasto do dia por item</h2>` } = {}) {
  const dt = deIso(d), ontem = (() => { const x = deIso(hoje); x.setDate(x.getDate() - 1); return x.toDateString(); })();
  const quando = d === hoje ? 'Hoje' : dt.toDateString() === ontem ? 'Ontem' : SEM[dt.getDay()];
  const nav = `<div class="gd-nav"><button class="btn lin" data-act="gd-ant" aria-label="Dia anterior">‹</button><span><b>${quando}</b> · ${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}</span><button class="btn lin" data-act="gd-prox" aria-label="Dia seguinte" ${d >= hoje ? 'disabled' : ''}>›</button></div>`;
  if (!g.n) return `<section class="card gd">${cab}${nav}<p class="dica" style="margin:10px 0 0">Nenhum trato lançado ${d === hoje ? 'hoje ainda' : 'neste dia'}. O gasto aparece conforme os tratos são salvos.</p></section>`;
  const fim = g.feitos >= g.previstos;
  const st = fim ? `<p class="gd-st ok">✓ Todos os ${g.previstos} tratos lançados: este é o gasto do dia.</p>`
    : `<p class="gd-st">${g.feitos} de ${g.previstos} tratos lançados. ${d === hoje ? 'O total ainda vai subir' : 'Ficaram sem lançar'}: ${g.faltam.slice(0, 6).map(x => esc(nomeLote(x.l)) + (turno(x.k, x.N) ? ` (${turno(x.k, x.N)})` : '')).join(', ')}${g.faltam.length > 6 ? '…' : ''}.</p>`;
  return `<section class="card gd">${cab}${nav}${st}
    <div class="tab-x"><table class="tab"><thead><tr><th>Item</th><th>Gasto no dia</th></tr></thead><tbody>
      ${g.itens.map(i => `<tr><td>${esc(i.nome)}</td><td class="b">${kgF(i.kg)} kg</td></tr>`).join('')}
      <tr class="tot"><td>Total</td><td class="b">${kgF(g.total)} kg</td></tr>
    </tbody></table></div>
    <p class="dica" style="margin:8px 0 0">Soma de todos os tratos salvos no dia, de todos os celulares (o peso inteiro de cada trato).</p>
  </section>`;
}
export const GD_CSS = `.gd .gd-t{font-size:18px;margin:0 0 10px}
.gd-nav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px}
.gd-nav .btn{flex:none;min-width:48px;padding:8px 0;font-size:22px;line-height:1}
.gd-nav span{font-size:15.5px}.gd-nav .btn[disabled]{opacity:.35}
.gd-st{margin:0 0 10px;font-size:14px;font-weight:600;line-height:1.4}.gd-st.ok{color:var(--ok,#2E6B3F)}
.gd .tab td.b{text-align:right;white-space:nowrap}.gd .tab th:last-child{text-align:right}`;
