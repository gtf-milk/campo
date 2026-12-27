// Conta e envio automático do app dos tratadores (Trato GTF).
// Cada tratador tem login próprio (usuário e senha), cadastrado pelo Ivonei no GTF Milk (Admin → Tratadores).
// Só entra quem tem cadastro ativo na coleção "tratadores". Bloqueado ou excluído perde o acesso na hora.
// Cada trato, sobra e saída do estoque salvos no celular sobem sozinhos para a coleção "trato_campo" (com o uid de quem salvou);
// o Ivonei, a Ana e o Fahdo recebem no Trato e Estoque. Do banco, o tratador só lê os tratos (nº de vacas) para o histórico.
const CFG = {
  apiKey: 'AIzaSyAFFWCUUoewpmMHoxbBMVp9Xgwnqy6Gm3A',
  authDomain: 'gtf-milk-campo.firebaseapp.com',
  projectId: 'gtf-milk-campo',
  storageBucket: 'gtf-milk-campo.firebasestorage.app',
  messagingSenderId: '391069218990',
  appId: '1:391069218990:web:2ff3475d712c7f8fc6553f',
};
const ADMIN = 'gtfmilk.campo@gmail.com', COL = 'trato_campo', K_OK = 'tr.nuvem.ok.v1', K_PERFIL = 'tr.perfil.v1'; // K_OK: { docId: marca já confirmada pelo banco }
const ler = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
// usuário "lucas" vira o e-mail gtfmilk.campo+lucas@gmail.com (o mesmo jeito do GTF Milk)
export function emailDe(u) {
  const t = String(u || '').trim().toLowerCase();
  if (!t || t.includes('@')) return t;
  const a = t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9._-]+/g, '');
  return a ? `gtfmilk.campo+${a}@gmail.com` : '';
}

// conta.estado: carregando | fora | dentro | sem-cadastro | bloqueado | sem-regra | erro
const p0 = ler(K_PERFIL, null);
export const conta = { estado: p0 ? 'dentro' : 'carregando', uid: p0 ? p0.uid : '', nome: p0 ? p0.nome : '', usuario: p0 ? p0.usuario : '', papel: p0 ? p0.papel || 'tratador' : '' };
export const envio = { estado: 'parado', ultimo: ler('tr.nuvem.ultimo', null), faltam: 0, erro: '' };
const K_CORTE = 'tr.corte'; // "Começar do zero" do administrador: o que foi criado antes disso não sobe mais
export const criado = x => (x && (x.em || x.salvoEm || x._em)) || '';
let aoCortar = () => {};
let FB = null, auth = null, db = null, aoMudar = () => {}, aoApagar = () => {}, fonte = () => ({ tratos: {}, sobras: {}, baixas: {} }), vez = 0, pararPerfil = null;
const st = (e, x = {}) => { Object.assign(envio, { estado: e }, x); aoMudar(); };

async function carregar() {
  if (FB) return;
  FB = await import('./vendor/firebase.js');
  const app = FB.initializeApp(CFG, 'trato');
  auth = FB.initializeAuth(app, { persistence: [FB.indexedDBLocalPersistence, FB.browserLocalPersistence] });
  try { db = FB.initializeFirestore(app, { localCache: FB.persistentLocalCache({ tabManager: FB.persistentMultipleTabManager() }) }); }
  catch { db = FB.initializeFirestore(app, { localCache: FB.memoryLocalCache() }); }
  FB.onAuthStateChanged(auth, u => {
    if (pararPerfil) { pararPerfil(); pararPerfil = null; }
    if (!u) { pararHistorico(); gravar(K_PERFIL, null); Object.assign(conta, { estado: 'fora', uid: '', nome: '', usuario: '' }); st('parado'); return; }
    // o administrador não precisa esperar o banco responder para abrir (é só pelo e-mail)
    if (String(u.email || '').toLowerCase() === ADMIN && conta.estado !== 'dentro') { const q = ler(K_PERFIL, null); abrir(u, (q && q.uid === u.uid && q.nome) || 'Ivonei', u.email, 'administrador'); }
    ouvirPerfil(u);
  });
}
// o cadastro do tratador: precisa existir e estar ativo
function ouvirPerfil(u) {
  pararPerfil = FB.onSnapshot(FB.doc(db, 'tratadores', u.uid), snap => {
    const p = snap.exists() ? snap.data() : null;
    if (!p) {
      if (snap.metadata && snap.metadata.fromCache) return; // ainda não ouviu o banco (ou sem internet): vale o que já sabia
      lider(u); return; // não é tratador: o administrador e os líderes de produção e estoque também podem anotar
    }
    if (p.excluido) { fechar('sem-cadastro'); return; }
    if (p.ativo !== true) { fechar('bloqueado'); return; }
    abrir(u, p.nome || '', p.usuario || '', 'tratador');
  }, e => {
    pararPerfil = null;
    if ((e && e.code) === 'permission-denied') { fechar('sem-regra'); return; }
    // sem internet, banco ocupado ou fora do ar: quem já estava dentro continua anotando no celular; tenta de novo daqui a pouco
    if (conta.estado !== 'dentro') { Object.assign(conta, { estado: 'erro' }); st('erro', { erro: (e && e.code) || 'erro' }); }
    setTimeout(() => { if (!pararPerfil && auth && auth.currentUser) ouvirPerfil(auth.currentUser); }, 30000);
  });
}
function abrir(u, nome, usuario, papel) {
  Object.assign(conta, { estado: 'dentro', uid: u.uid, nome, usuario, papel });
  gravar(K_PERFIL, { uid: u.uid, nome, usuario, papel });
  if (envio.estado === 'parado') st('ok');
  envioAgendar(0); ouvirHistorico(); aoMudar();
}
async function lider(u) {
  const adm = String(u.email || '').toLowerCase() === ADMIN;
  let q = null;
  try { const sn = await FB.getDoc(FB.doc(db, 'usuarios', u.uid)); q = sn.exists() ? sn.data() : null; } catch {}
  if (adm) { abrir(u, (q && q.nome) || 'Ivonei', u.email, 'administrador'); return; }
  if (q && q.soLeite) { fechar('so-leite'); return; } // liberado só para a Produção diária
  if (q && q.ativo === true && q.podeProducao === true && !q.excluido) { abrir(u, q.nome || 'Líder', u.email, 'líder'); return; }
  fechar('sem-cadastro');
}
function fechar(estado) { // sem acesso: para de enviar e de ler (o que está no celular continua guardado)
  pararHistorico(); if (estado !== 'erro') gravar(K_PERFIL, null);
  Object.assign(conta, { estado, nome: '', usuario: '' }); st('parado');
}
export async function entrar(usuario, senha) {
  await carregar();
  const email = emailDe(usuario);
  if (!email) throw Object.assign(new Error('usuario'), { code: 'auth/invalid-email' });
  await FB.signInWithEmailAndPassword(auth, email, senha);
}
export async function sairConta() { if (auth) await FB.signOut(auth); }

const slug = s => String(s || 'tratador').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tratador';
const marcaT = t => [t.em, t.alteradoEm, t.obsEm, t.cancelado && t.cancelado.em].filter(Boolean).sort().pop() || '';
const marcaS = r => r.alteradoEm || r.salvoEm || '';
// o que tem que estar no banco: cada trato, cada dia de sobra e cada saída do estoque
function docs() {
  const { tratos, sobras, baixas, equipe } = fonte(), out = {}, nome = conta.nome, c = ler(K_CORTE, '');
  const vale = x => !c || criado(x) >= c;
  // os tratadores do dia: quem marcar primeiro manda, e os outros celulares já abrem com eles (um documento por conta)
  if (equipe && equipe.dia && Array.isArray(equipe.nomes) && equipe.nomes.length && vale(equipe))
    out['eq_' + (conta.uid || slug(nome))] = { tipo: 'trato', sub: 'equipe', tratador: nome, dia: equipe.dia, marca: equipe.em || equipe.dia, d: { equipe: equipe.nomes, dia: equipe.dia, em: equipe.em || '', por: nome } };
  for (const t of Object.values(tratos || {})) if (t && t.id && vale(t)) out['t_' + t.id] = { tipo: 'trato', tratador: t.tratador || nome, dia: t.dia, marca: marcaT(t), d: t };
  for (const b of Object.values(baixas || {})) if (b && b.id && vale(b)) out['b_' + b.id] = { tipo: 'baixa', tratador: b.tratador || nome, dia: b.dia, marca: (b.cancelado && b.cancelado.em) || b.em, d: b };
  for (const [dia, r] of Object.entries(sobras || {})) if (r && r.lotes && Object.keys(r.lotes).length && vale(r)) out[`s_${slug(r.tratador || nome)}_${dia}`] = { tipo: 'sobra', tratador: r.tratador || nome, dia, marca: marcaS(r), d: r };
  return out;
}
export function envioFaltam() { const ok = ler(K_OK, {}), D = docs(); return Object.entries(D).filter(([id, x]) => ok[id] !== x.marca); }
// dias que já estão inteiros no banco (para o cartão "Tudo enviado")
export function envioDiasOk() {
  const ok = ler(K_OK, {}), D = docs(), dias = {};
  for (const [id, x] of Object.entries(D)) { if (x.sub === 'equipe') continue; if (!(x.dia in dias)) dias[x.dia] = true; if (ok[id] !== x.marca) dias[x.dia] = false; }
  return dias;
}
export function envioAgendar(ms = 600) { clearTimeout(vez); vez = setTimeout(enviar, ms); }
const enviando = new Set(); // já está na fila do Firebase (sem internet ele guarda e manda quando voltar)
async function enviar() {
  const falta = envioFaltam(); envio.faltam = falta.length;
  if (!auth || !auth.currentUser || conta.estado !== 'dentro') { aoMudar(); return; }
  if (!falta.length) { st('ok', { erro: '' }); return; }
  if (!navigator.onLine) st('sem-internet'); else aoMudar();
  const uid = auth.currentUser.uid;
  const res = await Promise.allSettled(falta.map(([id, x]) => {
    const chave = id + '|' + x.marca; if (enviando.has(chave)) return Promise.resolve();
    enviando.add(chave);
    const doc = { ...x, uid, d: JSON.parse(JSON.stringify(x.d)), em: FB.serverTimestamp(), app: 'Trato GTF' };
    return FB.setDoc(FB.doc(db, COL, id), doc).then(() => {
      enviando.delete(chave); const ok = ler(K_OK, {}); ok[id] = x.marca; gravar(K_OK, ok);
      envio.faltam = envioFaltam().length; envio.ultimo = new Date().toISOString(); gravar('tr.nuvem.ultimo', envio.ultimo); aoMudar();
    }, e => { enviando.delete(chave); throw e; });
  }));
  const err = res.find(r => r.status === 'rejected');
  if (err) { const c = (err.reason && err.reason.code) || ''; st(c === 'permission-denied' ? 'sem-permissao' : 'erro', { erro: c }); clearTimeout(vez); vez = setTimeout(enviar, 60000); }
  else if (!envioFaltam().length) st('ok', { erro: '' });
}

// ---------- histórico: os tratos de todos os celulares (só o nº de vacas de cada trato) ----------
const K_HIST = 'tr.hist.v1', DIAS_HIST = 62;
export const historico = { tratos: ler(K_HIST, {}), estado: 'local', quando: ler('tr.hist.quando', null), equipe: ler('tr.hist.eq', null) };
let pararH = null, tentaH = 0;
function ouvirHistorico() {
  if (pararH || !db || !FB.query) return;
  const q = FB.query(FB.collection(db, COL), FB.where('tipo', '==', 'trato')); // a regra só deixa ler os tratos
  pararH = FB.onSnapshot(q, { includeMetadataChanges: false }, snap => {
    const ini = new Date(Date.now() - DIAS_HIST * 864e5).toISOString().slice(0, 10), o = {}, noBanco = new Set();
    let mk = ''; snap.forEach(d => { if (d.id === 'corte') { const x = d.data(); mk = (x && x.corte) || ''; } });
    if (mk && mk > ler(K_CORTE, '')) { gravar(K_CORTE, mk); aoCortar(mk); }
    const c = ler(K_CORTE, '');
    let eq = null; // os tratadores do dia marcados mais por último, em qualquer celular
    snap.forEach(d => { const x = d.data(), t = x && x.d; if (x && x.sub === 'equipe' && t && Array.isArray(t.equipe) && t.equipe.length && (!c || (t.em || '') >= c) && (!eq || (t.em || '') > (eq.em || ''))) eq = { dia: t.dia, nomes: t.equipe.map(String), em: t.em || '', por: t.por || x.tratador || '' }; });
    historico.equipe = eq; gravar('tr.hist.eq', eq);
    snap.forEach(d => { noBanco.add(d.id); const x = d.data(); const t = x && x.d; if (t && t.id && t.dia >= ini && (!c || (t.em || '') >= c)) o[t.id] = { id: t.id, dia: t.dia, em: t.em, aba: t.aba, lote: t.lote, vacas: t.vacas, ...(t.un ? { un: t.un } : {}), n: t.n, ordem: t.ordem, turno: t.turno, tratador: t.tratador || x.tratador || '', ...(Array.isArray(t.itens) ? { itens: t.itens.map(i => ({ nome: String(i.nome || ''), kg: +i.kg || 0 })) } : {}), ...(t.obs ? { obs: String(t.obs) } : {}), ...(t.obsEm ? { obsEm: t.obsEm } : {}), ...(Array.isArray(t.equipe) && t.equipe.length ? { equipe: t.equipe } : {}), ...(t.alteradoEm ? { alteradoEm: t.alteradoEm } : {}), ...(t.lancado ? { lancado: t.lancado } : {}), ...(t.alteracoes ? { alteracoes: t.alteracoes.map(a => ({ em: a.em, antes: a.antes, depois: a.depois })) } : {}), ...(t.cancelado ? { cancelado: t.cancelado } : {}) }; });
    historico.tratos = o; historico.estado = snap.metadata && snap.metadata.fromCache ? 'cache' : 'ok'; if (historico.estado === 'ok') historico.buscando = false;
    if (historico.estado === 'ok') { historico.quando = new Date().toISOString(); gravar('tr.hist.quando', historico.quando); }
    gravar(K_HIST, o); tentaH = 0;
    if (historico.estado === 'ok') { // o que já tinha subido e o administrador apagou do banco (tratos de teste) sai deste celular também
      const ok = ler(K_OK, {}), sumiram = Object.values(fonte().tratos || {}).filter(t => t && t.id && ok['t_' + t.id] && !noBanco.has('t_' + t.id)).map(t => t.id);
      if (sumiram.length) { for (const id of sumiram) delete ok['t_' + id]; gravar(K_OK, ok); aoApagar(sumiram); }
    }
    aoMudar();
  }, e => {
    pararH = null; historico.buscando = false; historico.estado = (e && e.code) === 'permission-denied' ? 'sem-permissao' : 'erro'; aoMudar();
    clearTimeout(tentaH); tentaH = setTimeout(ouvirHistorico, 5 * 60000);
  });
}
function pararHistorico() { if (pararH) { pararH(); pararH = null; } }
// o celular deixa o app parado em segundo plano e a ligação com o banco pode morrer sem avisar:
// ao voltar para a tela (ou a internet voltar, ou tocar em Atualizar) a escuta recomeça e busca de novo no banco
let reH = 0;
export function historicoAtualizar(forca) {
  if (!db || conta.estado !== 'dentro') return false;
  if (!forca && Date.now() - reH < 60000) return false;
  reH = Date.now(); clearTimeout(tentaH); pararHistorico(); historico.buscando = true; aoMudar(); ouvirHistorico();
  setTimeout(() => { if (historico.buscando) { historico.buscando = false; aoMudar(); } }, 12000); // sem internet: não fica "buscando" para sempre
  return true;
}
export function envioIniciar(f, cb, apagou, cortou) {
  fonte = f; aoMudar = cb; if (apagou) aoApagar = apagou; if (cortou) aoCortar = cortou;
  envio.faltam = envioFaltam().length;
  carregar().catch(() => { if (conta.estado === 'carregando') conta.estado = 'fora'; st('erro', { erro: 'sem-internet' }); });
  addEventListener('online', () => { envioAgendar(500); historicoAtualizar(true); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { envioAgendar(800); historicoAtualizar(); } });
  addEventListener('pageshow', e => { if (e.persisted) historicoAtualizar(); });
}
