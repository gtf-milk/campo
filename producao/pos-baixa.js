// Pós-parto e Baixas: a sobra é pesada junto (um peso só para os dois lotes). O CCS fica separado.
// No banco fica lotes.posbx = { vpos, vbaixa, kpos, kbaixa, consumo, kgcb, sobra }: consumo = soma das vacas; kgcb = média das duas dietas pelo nº de vacas.
// Os dias salvos antes (pos e baixa separados) não são mexidos: só aparecem somados.
const num = v => (v === '' || v == null || Number.isNaN(+v) ? null : +v);
const r1 = v => Math.round(v * 10) / 10;
export const PB = 'posbx';
export function fechaPB(o) { // calcula as vacas somadas e o kg/cab/dia médio
  const a = num(o.vpos), b = num(o.vbaixa), ka = num(o.kpos) || 0, kb = num(o.kbaixa) || 0, r = { ...o };
  delete r.consumo; delete r.kgcb;
  if (a != null || b != null) {
    const v = (a || 0) + (b || 0); r.consumo = v;
    if (v > 0) r.kgcb = Math.round((((a || 0) * ka + (b || 0) * kb) / v) * 10000) / 10000;
  }
  return r;
}
export function juntaPB(r) { // um dia (ou rascunho) com pos/baixa separados → somados
  if (!r || !r.lotes || !(r.lotes.pos || r.lotes.baixa)) return r;
  const { pos, baixa, posbx, ...resto } = r.lotes;
  if (posbx) return { ...r, lotes: { ...resto, posbx } };
  const o = {}, soma = c => { const x = [pos, baixa].map(v => num(v && v[c])).filter(v => v != null); return x.length ? r1(x.reduce((t, v) => t + v, 0)) : null; };
  // um lote sem a sobra pesada não entra na conta do dia (senão a % sai errada)
  const pesou = v => v && (num(v.sobra) != null || num(v.tratado) != null), algum = pesou(pos) || pesou(baixa);
  if (pos && (!algum || pesou(pos))) { if (num(pos.consumo) != null) o.vpos = num(pos.consumo); if (pos.kgcb) o.kpos = pos.kgcb; }
  if (baixa && (!algum || pesou(baixa))) { if (num(baixa.consumo) != null) o.vbaixa = num(baixa.consumo); if (baixa.kgcb) o.kbaixa = baixa.kgcb; }
  for (const c of ['real', 'tratado', 'sobra']) { const s = soma(c); if (s != null) o[c] = s; }
  const por = [...new Set([pos, baixa].map(v => v && v.por).filter(Boolean))].join('/'); if (por) o.por = por;
  return { ...r, lotes: { ...resto, posbx: fechaPB(o) } };
}
export const juntaTudo = s => Object.fromEntries(Object.entries(s || {}).map(([k, r]) => [k, juntaPB(r)]));
// para o estoque e os custos (dietas diferentes): reparte a sobra pelo tamanho do trato de cada lote
export function abreTudo(s) {
  return Object.fromEntries(Object.entries(s || {}).map(([k, r]) => {
    const x = r && r.lotes && r.lotes.posbx; if (!x) return [k, r];
    const { posbx, pos, baixa, ...resto } = r.lotes, a = (num(x.vpos) || 0) * (num(x.kpos) || 0), b = (num(x.vbaixa) || 0) * (num(x.kbaixa) || 0), so = num(x.sobra);
    const p = a + b > 0 ? a / (a + b) : 0, lote = (v, kg, f) => ({ ...(num(v) != null ? { consumo: num(v) } : {}), kgcb: kg, ...(so != null && f > 0 ? { sobra: so * f } : {}) });
    return [k, { ...r, lotes: { ...resto, pos: lote(x.vpos, x.kpos, p), baixa: lote(x.vbaixa, x.kbaixa, 1 - p) } }];
  }));
}
