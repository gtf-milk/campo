// Envio automático: cada trato e cada sobra salvos no celular sobem sozinhos para o banco da fazenda
// (coleção "trato_campo" do Firebase do GTF Milk) quando tem internet. O Ivonei, a Ana e o Fahdo recebem no Trato e Estoque.
// O login é um só para todos os tratadores (só consegue ENVIAR; não lê nada do banco). Quem liga é o Ivonei, nos Ajustes.
const CFG = {
  apiKey: 'AIzaSyAFFWCUUoewpmMHoxbBMVp9Xgwnqy6Gm3A',
  authDomain: 'gtf-milk-campo.firebaseapp.com',
  projectId: 'gtf-milk-campo',
  storageBucket: 'gtf-milk-campo.firebasestorage.app',
  messagingSenderId: '391069218990',
  appId: '1:391069218990:web:2ff3475d712c7f8fc6553f',
};
export const EMAIL_TRAT = 'gtfmilk.campo+tratadores@gmail.com';
const COL = 'trato_campo', K_ON = 'tr.nuvem.on', K_OK = 'tr.nuvem.ok.v1'; // K_OK: { docId: marca já confirmada pelo banco }
const ler = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

export const envio = { estado: ler(K_ON, false) ? 'ligando' : 'desligado', ultimo: ler('tr.nuvem.ultimo', null), faltam: 0, erro: '' };
let FB = null, auth = null, db = null, aoMudar = () => {}, fonte = () => ({ tratos: {}, sobras: {}, tratador: '' }), vez = 0;
const st = (e, x = {}) => { Object.assign(envio, { estado: e }, x); aoMudar(); };

async function carregar() {
  if (FB) return;
  FB = await import('./vendor/firebase.js');
  const app = FB.initializeApp(CFG, 'trato');
  auth = FB.initializeAuth(app, { persistence: [FB.indexedDBLocalPersistence, FB.browserLocalPersistence] });
  try { db = FB.initializeFirestore(app, { localCache: FB.persistentLocalCache({ tabManager: FB.persistentMultipleTabManager() }) }); }
  catch { db = FB.initializeFirestore(app, { localCache: FB.memoryLocalCache() }); }
  FB.onAuthStateChanged(auth, u => {
    if (u) { gravar(K_ON, true); st('ok'); envioAgendar(0); }
    else st(ler(K_ON, false) ? 'saiu' : 'desligado');
  });
}
const slug = s => String(s || 'tratador').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tratador';
const marcaT = t => [t.em, t.alteradoEm, t.cancelado && t.cancelado.em].filter(Boolean).sort().pop() || '';
const marcaS = r => r.alteradoEm || r.salvoEm || '';
// o que tem que estar no banco: cada trato e cada dia de sobra
function docs() {
  const { tratos, sobras, tratador } = fonte(), out = {};
  for (const t of Object.values(tratos || {})) if (t && t.id) out['t_' + t.id] = { tipo: 'trato', tratador: t.tratador || tratador, dia: t.dia, marca: marcaT(t), d: t };
  for (const b of Object.values(fonte().baixas || {})) if (b && b.id) out['b_' + b.id] = { tipo: 'baixa', tratador: b.tratador || tratador, dia: b.dia, marca: (b.cancelado && b.cancelado.em) || b.em, d: b };
  for (const [dia, r] of Object.entries(sobras || {})) if (r && r.lotes && Object.keys(r.lotes).length) out[`s_${slug(r.tratador || tratador)}_${dia}`] = { tipo: 'sobra', tratador: r.tratador || tratador, dia, marca: marcaS(r), d: r };
  return out;
}
export function envioFaltam() { const ok = ler(K_OK, {}), D = docs(); return Object.entries(D).filter(([id, x]) => ok[id] !== x.marca); }
// dias que já estão inteiros no banco (para o cartão "Tudo enviado")
export function envioDiasOk() {
  const ok = ler(K_OK, {}), D = docs(), dias = {};
  for (const [id, x] of Object.entries(D)) { if (!(x.dia in dias)) dias[x.dia] = true; if (ok[id] !== x.marca) dias[x.dia] = false; }
  return dias;
}
export function envioAgendar(ms = 600) { clearTimeout(vez); vez = setTimeout(enviar, ms); }
const enviando = new Set(); // já está na fila do Firebase (sem internet ele guarda e manda quando voltar)
async function enviar() {
  const falta = envioFaltam(); envio.faltam = falta.length;
  if (!auth || !auth.currentUser) { aoMudar(); return; }
  if (!falta.length) { st('ok', { erro: '' }); return; }
  if (!navigator.onLine) st('sem-internet'); else aoMudar();
  const res = await Promise.allSettled(falta.map(([id, x]) => {
    const chave = id + '|' + x.marca; if (enviando.has(chave)) return Promise.resolve();
    enviando.add(chave);
    const doc = { ...x, d: JSON.parse(JSON.stringify(x.d)), em: FB.serverTimestamp(), app: 'Trato GTF' };
    return FB.setDoc(FB.doc(db, COL, id), doc).then(() => {
      enviando.delete(chave); const ok = ler(K_OK, {}); ok[id] = x.marca; gravar(K_OK, ok);
      envio.faltam = envioFaltam().length; envio.ultimo = new Date().toISOString(); gravar('tr.nuvem.ultimo', envio.ultimo); aoMudar();
    }, e => { enviando.delete(chave); throw e; });
  }));
  const err = res.find(r => r.status === 'rejected');
  if (err) { const c = (err.reason && err.reason.code) || ''; st(c === 'permission-denied' ? 'sem-permissao' : 'erro', { erro: c }); clearTimeout(vez); vez = setTimeout(enviar, 60000); }
  else if (!envioFaltam().length) st('ok', { erro: '' });
}
export function envioIniciar(f, cb) {
  fonte = f; aoMudar = cb;
  envio.faltam = envioFaltam().length;
  if (ler(K_ON, false)) carregar().catch(() => st('erro', { erro: 'sem-internet' }));
  addEventListener('online', () => envioAgendar(500));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) envioAgendar(800); });
}
export async function envioLigar(senha) {
  await carregar();
  st('ligando');
  try { await FB.signInWithEmailAndPassword(auth, EMAIL_TRAT, senha); }
  catch (e) { st('desligado', { erro: (e && e.code) || 'erro' }); throw e; }
}
export async function envioDesligar() { gravar(K_ON, false); if (auth) await FB.signOut(auth); st('desligado', { erro: '' }); }
