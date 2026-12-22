// Histórico de vacas tratadas por dia (tipo a tabela da produção): um dia por linha, um lote por coluna.
// Usado no app dos tratadores (Trato GTF) e no dos líderes (Trato e Estoque). Junta os tratos de todos os celulares.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const SEM_L = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const hora = iso => { try { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
export const maisDias = (iso, n) => { const d = deIso(iso); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function curto(l) {
  const s = `${l.aba || ''} ${l.dieta || ''}`;
  return /ALTA/i.test(s) ? 'Alta' : /P[OÓ]S/i.test(s) ? 'Pós/CCS' : /PRIM/i.test(s) ? 'Prim.' : /BAIXA/i.test(s) ? 'Baixa' : /PR[EÉ]\W*PARTO/i.test(s) ? 'Pré' : /NOVILH/i.test(s) ? 'Nov.' : String(l.aba || '').replace(/^lote\s*\d*\s*/i, '');
}
const NT = l => Math.max(1, Math.round(+(l && l.tratos) || 1));
const turno = (k, N) => (N === 2 ? (k === 1 ? 'Manhã' : 'Tarde') : N === 1 ? 'Trato' : `${k}º trato`);
const porOrdem = (a, b) => ((a.ordem || 1) - (b.ordem || 1)) || (a.em < b.em ? -1 : 1);

// dias = ['2026-12-14', '2026-12-13', ...] (do mais novo para o mais velho)
export function vacasPorDia(tratos, lotes, dias) {
  const idx = {};
  for (const t of Object.values(tratos || {})) { if (!t || !t.dia || !t.aba) continue; const a = (idx[t.dia] = idx[t.dia] || {}); (a[t.aba] = a[t.aba] || []).push(t); }
  return dias.map(d => {
    const L = lotes.map(l => {
      const N = NT(l), ts = ((idx[d] || {})[l.aba] || []).slice().sort(porOrdem), ativos = ts.filter(t => !t.cancelado);
      const slots = Array.from({ length: N }, (_, k) => ativos.filter(t => (t.ordem || 1) === k + 1).sort((a, b) => (a.em < b.em ? -1 : 1)).pop() || null);
      const ult = ativos.slice().sort((a, b) => (a.em < b.em ? -1 : 1)).pop() || null;
      return { l, N, ts, slots, ult, alterado: ativos.some(t => (t.alteracoes || []).length), canc: ts.length - ativos.length };
    });
    return { d, L, total: L.reduce((s, x) => s + (x.ult && !x.l.recria ? +x.ult.vacas || 0 : 0), 0), algum: L.some(x => x.ts.length) };
  });
}

// tabela (tela): toque no dia abre quem tratou, a hora e o que foi alterado
export function tabelaVacasHtml(linhas, { aberto = '', hoje = '', act = 'hv-dia' } = {}) {
  if (!linhas.length) return '';
  const lotes = linhas[0].L.map(x => x.l), ontem = hoje ? maisDias(hoje, -1) : '';
  const cel = (x, d) => {
    if (!x.ts.length) return '<span class="hv-nada">–</span>';
    const v = x.slots.map(t => (t ? (t.un === 'kg' ? `${(+t.vacas).toLocaleString('pt-BR')}<small> kg</small>` : `${t.vacas}`) : d === hoje ? '<span class="hv-ainda">…</span>' : '<span class="hv-falta">?</span>')).join('<i>/</i>');
    return `${v}${x.alterado ? '<sup>*</sup>' : ''}`;
  };
  const rotulo = d => { const dt = deIso(d); return d === hoje ? '<b>Hoje</b>' : d === ontem ? '<b>Ontem</b>' : `<b>${dt.getDate()}/${String(dt.getMonth() + 1).padStart(2, '0')}</b><small>${SEM[dt.getDay()]}</small>`; };
  const det = r => {
    const dt = deIso(r.d);
    const itens = r.L.filter(x => x.ts.length).map(x => `<li><b>${esc(curto(x.l))}</b><span>${x.slots.map((t, k) => `${x.N > 1 ? turno(k + 1, x.N) + ': ' : ''}${t ? `<b>${(+t.vacas).toLocaleString('pt-BR')}</b> ${t.un === 'kg' ? 'kg (peso cheio)' : x.l.recria ? 'animais' : 'vacas'}${t.equipe && t.equipe.length ? ` · ${esc(t.equipe.join(', '))}` : t.tratador ? ` · ${esc(t.tratador)}` : ''}${t.lancado ? ' · lançado depois pelo líder' : hora(t.em) ? ` · ${hora(t.em)}` : ''}${(t.alteracoes || []).length ? ` <small>(alterado, era ${t.alteracoes[0].antes})</small>` : ''}${t.obs ? `<br><small class="hv-obs">Obs.: ${esc(t.obs)}</small>` : ''}` : '<span class="hv-falta">não salvo</span>'}`).join('<br>')}${x.canc ? `<br><small>${x.canc === 1 ? '1 cancelado' : x.canc + ' cancelados'} (não fez)</small>` : ''}</span></li>`).join('');
    return `<tr class="hv-det"><td colspan="${lotes.length + 2}"><p class="hv-det-t">${SEM_L[dt.getDay()]}, ${dt.getDate()}/${String(dt.getMonth() + 1).padStart(2, '0')}</p>${itens ? `<ul class="hv-ul">${itens}</ul>` : '<p class="hv-det-t" style="font-weight:600">Nenhum trato salvo nesse dia.</p>'}</td></tr>`;
  };
  return `<div class="hv-wrap"><table class="hv"><thead><tr><th>Dia</th>${lotes.map(l => `<th>${esc(curto(l))}</th>`).join('')}<th>Total</th></tr></thead><tbody>
    ${linhas.map(r => `<tr class="hv-l${r.d === aberto ? ' aberto' : ''}${r.algum ? '' : ' vazio'}" data-act="${act}" data-hvd="${r.d}"><td>${rotulo(r.d)}</td>${r.L.map(x => `<td>${cel(x, r.d)}</td>`).join('')}<td class="hv-tot">${r.algum ? r.total : '–'}</td></tr>${r.d === aberto ? det(r) : ''}`).join('')}
  </tbody></table></div>
  <p class="hv-leg">${lotes.some(l => NT(l) > 1) ? `${lotes.filter(l => NT(l) > 1).map(curto).join(' e ')}: manhã/tarde. ` : ''}Toque no dia para ver quem tratou e a hora. <span class="hv-falta">?</span> = trato não salvo · <span class="hv-ainda">…</span> = ainda vai ser feito hoje · <sup>*</sup> = alterado depois de salvar. Total: vacas do último trato de cada lote${lotes.some(l => l.recria) ? ' (sem novilhas e secas)' : ''}.</p>`;
}
export const HV_CSS = `.hv-wrap{overflow-x:auto;margin:0 -4px}.hv{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:13.5px}
.hv th{font-size:11.5px;font-weight:800;color:var(--ink-2);text-align:right;padding:6px 3px;border-bottom:1.5px solid var(--line);line-height:1.15;vertical-align:bottom}
.hv th small{display:block;font-weight:600;font-size:10px}.hv th:first-child,.hv td:first-child{text-align:left;padding-left:4px}.hv th:last-child,.hv td:last-child{padding-right:4px}
.hv td{padding:9px 3px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap}.hv td:first-child small{display:block;font-size:11px;color:var(--ink-2)}
.hv td i{font-style:normal;color:var(--ink-2)}.hv sup{color:var(--warn);font-weight:800}
.hv-l{cursor:pointer}.hv-l.aberto td{background:var(--brand-soft)}.hv-l.vazio td{color:var(--ink-2)}
.hv-tot{font-weight:800}.hv-ainda{color:var(--ink-2)}.hv-nada{color:var(--line)}.hv-falta{color:var(--danger);font-weight:800}.hv-obs{color:#6B4300;font-weight:700}
.hv-det td{background:var(--brand-soft);white-space:normal;text-align:left;padding:4px 8px 12px}.hv-det-t{margin:4px 0 6px;font-weight:800;font-size:13px}
.hv-ul{list-style:none;margin:0;padding:0;display:grid;gap:8px;font-size:13.5px}.hv-ul li{display:grid;grid-template-columns:72px 1fr;gap:8px}.hv-ul small{color:var(--ink-2)}
.hv-leg{font-size:12px;color:var(--ink-2);margin:8px 0 0;line-height:1.4}`;
