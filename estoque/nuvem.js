// Banco da fazenda: produção, sobras e estoque ficam no Firebase do GTF Milk (coleção "producao"),
// iguais para todos os líderes com "Pode ver produção e estoque" (e o admin). Login = mesma conta do GTF Milk.
// O app continua funcionando sem internet: grava no celular e o Firebase manda quando volta o sinal.
const CFG = {
  apiKey: 'AIzaSyAFFWCUUoewpmMHoxbBMVp9Xgwnqy6Gm3A',
  authDomain: 'gtf-milk-campo.firebaseapp.com',
  projectId: 'gtf-milk-campo',
  storageBucket: 'gtf-milk-campo.firebasestorage.app',
  messagingSenderId: '391069218990',
  appId: '1:391069218990:web:2ff3475d712c7f8fc6553f',
};
export const ADMIN = 'gtfmilk.campo@gmail.com';
const COL = 'producao';
import { APP } from './modo.js';
const K_ON = 'prod.nuvem.on', K_SOMBRA = 'prod.nuvem.sombra.' + APP.id; // cada app guarda o que já mandou

export const REGRA = `    // Caderno de campo: máquinas, manutenções e tarefas futuras
    match /extras/{id} {
      allow read: if request.auth != null && (request.auth.token.email == "gtfmilk.campo@gmail.com" || get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.ativo == true);
      allow create: if request.auth != null && request.resource.data.autorUid == request.auth.uid && (request.auth.token.email == "gtfmilk.campo@gmail.com" || (request.resource.data.tipo != "maquina" && get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.ativo == true));
      allow update, delete: if request.auth != null && (request.auth.token.email == "gtfmilk.campo@gmail.com" || resource.data.autorUid == request.auth.uid);
    }
    // App Produção: leite, sobras e estoque (admin e líderes com "Pode ver produção e estoque")
    match /producao/{id} {
      allow read, write: if request.auth != null && (request.auth.token.email == "gtfmilk.campo@gmail.com" || (get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.ativo == true && get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.podeProducao == true));
    }
`;

// o que vai para o banco: chave do celular → documentos
const MAPAS = { 'prod.dias.v1': 'dia_', 'prod.sobras.v1': 'sob_', 'prod.tratos.v1': 'tra_' };
const DOCS = { 'prod.sobras.faixa': 'cfg_faixa', 'prod.tratadores': 'cfg_trat', 'prod.trato.vacas': 'cfg_vacas', 'prod.precos.v1': 'cfg_precos', 'prod.trato.corte': 'cfg_corte' };
const K_EST = 'prod.estoque.v1';
export const CHAVES = [...Object.keys(MAPAS), ...Object.keys(DOCS), K_EST];

const ler = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const gravarLocal = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const limpo = v => JSON.parse(JSON.stringify(v ?? null)); // tira undefined (o Firebase não aceita)
function estavel(v) { // JSON com as chaves em ordem (o Firebase devolve os campos em outra ordem)
  if (Array.isArray(v)) return '[' + v.map(estavel).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + estavel(v[k])).join(',') + '}';
  return JSON.stringify(v);
}
const enc = s => encodeURIComponent(s).replace(/\./g, '%2E');
const dec = s => decodeURIComponent(s);

function achatar(k, v) {
  const o = {};
  if (MAPAS[k]) for (const [id, x] of Object.entries(v || {})) o[MAPAS[k] + id] = x;
  else if (DOCS[k]) { if (v != null) o[DOCS[k]] = { v }; }
  else if (k === K_EST && v) {
    for (const [id, p] of Object.entries(v.produtos || {})) o['ep_' + enc(id)] = { id, ...p };
    for (const m of v.movs || []) o['em_' + m.id] = m;
    o.ecfg = { aviso: v.aviso ?? 3, avOutro: !!v.avOutro };
  }
  for (const id in o) o[id] = limpo(o[id]);
  return o;
}
function montar(k, docs) { // docs: { docId: dado }
  if (MAPAS[k]) { const v = {}; for (const [id, x] of Object.entries(docs)) v[id.slice(MAPAS[k].length)] = x; return v; }
  if (DOCS[k]) { const x = docs[DOCS[k]]; return x ? x.v : null; }
  const v = { produtos: {}, movs: [], aviso: 3 };
  for (const [id, x] of Object.entries(docs)) {
    if (id.startsWith('ep_')) { const { id: pid, ...p } = x; v.produtos[pid || dec(id.slice(3))] = p; }
    else if (id.startsWith('em_')) v.movs.push(x);
    else if (id === 'ecfg') { v.aviso = x.aviso ?? 3; v.avOutro = !!x.avOutro; }
  }
  v.movs.sort((a, b) => (a.em < b.em ? -1 : 1));
  return v;
}
const dono = id => (id.startsWith('dia_') ? 'prod.dias.v1' : id.startsWith('sob_') ? 'prod.sobras.v1' : id.startsWith('tra_') ? 'prod.tratos.v1' : id.startsWith('ep_') || id.startsWith('em_') || id === 'ecfg' ? K_EST : Object.keys(DOCS).find(k => DOCS[k] === id));

export const nuvem = { estado: ler(K_ON, false) ? 'entrando' : 'desligado', email: '', erro: '', ultimo: null };
let pararCampo = null, aoCampo = null, tentarCampo = 0; // o que os celulares dos tratadores mandam sozinhos (coleção trato_campo)
export function nuvemCampo(cb) { aoCampo = cb; }
// "Começar do zero" (só o administrador): apaga do banco dos tratadores tudo o que foi criado antes do corte
// e deixa o aviso "corte" (os celulares dos tratadores leem e limpam o que têm de antes)
let campoDocs = {};
const comPrazo = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('prazo'), { code: 'prazo' })), ms))]);
export async function campoZerar(corte, criado) {
  if (!FB || !db || !auth || !auth.currentUser || nuvem.email !== ADMIN) return { ok: false, erro: 'sem-admin' };
  if (nuvem.campo !== 'ok') return { ok: false, erro: 'sem-banco' };
  const ids = Object.keys(campoDocs).filter(id => id !== 'corte' && (criado(campoDocs[id]) || '') < corte);
  try {
    const ps = [];
    for (let i = 0; i < ids.length; i += 400) { const b = FB.writeBatch(db); for (const id of ids.slice(i, i + 400)) b.delete(FB.doc(db, 'trato_campo', id)); ps.push(b.commit()); }
    ps.push(FB.setDoc(FB.doc(db, 'trato_campo', 'corte'), { tipo: 'trato', corte, dia: corte.slice(0, 10), marca: corte, em: FB.serverTimestamp(), app: APP.nome, uid: auth.currentUser.uid }));
    await comPrazo(Promise.all(ps), 30000);
    return { ok: true, n: ids.length };
  } catch (e) { console.warn('zerar trato_campo', e && e.code); return { ok: false, erro: (e && e.code) || 'erro', n: ids.length }; }
}
export async function campoApagarDocs(ids) { // o que chegou de antes do corte (celular que estava sem internet): some do banco
  if (!ids.length || !FB || !db || !auth || !auth.currentUser || nuvem.email !== ADMIN) return false;
  try { await Promise.all(ids.map(id => FB.deleteDoc(FB.doc(db, 'trato_campo', id)))); return true; }
  catch (e) { console.warn('apagar trato_campo', e && e.code); return false; }
}
// tratos lançados pelo líder (dias atrasados ou correções) também vão para a coleção dos tratadores, para aparecer no histórico dos celulares
export async function campoGravar(docs) { // docs: { docId: { tipo, tratador, dia, marca, d } }
  if (!FB || !db || !auth || !auth.currentUser || APP.id !== 'trato') return false;
  try { await Promise.all(Object.entries(docs).map(([id, x]) => FB.setDoc(FB.doc(db, 'trato_campo', id), { ...x, d: JSON.parse(JSON.stringify(x.d)), em: FB.serverTimestamp(), app: APP.nome }))); return true; }
  catch (e) { console.warn('trato_campo', e && e.code); return false; }
}
function ouvirCampo() {
  if (!aoCampo || !db) return; // Trato e Estoque: tudo dos tratadores; Produção diária: só quem tratou em cada dia
  if (pararCampo) { pararCampo(); pararCampo = null; }
  clearTimeout(tentarCampo);
  pararCampo = FB.onSnapshot(FB.collection(db, 'trato_campo'), { includeMetadataChanges: false }, snap => {
    const docs = {}; snap.forEach(d => { docs[d.id] = d.data(); }); campoDocs = docs;
    if (nuvem.campo !== 'ok') { nuvem.campo = 'ok'; aoEstado(); }
    try { aoCampo(docs); } catch (e) { console.warn('campo', e); }
  }, err => {
    pararCampo = null; nuvem.campo = (err && err.code) || 'erro'; aoEstado();
    tentarCampo = setTimeout(() => { if (auth && auth.currentUser) ouvirCampo(); }, 60000);
  });
}
let FB = null, auth = null, db = null, parar = null, sombra = ler(K_SOMBRA, {}), aoMudar = () => {}, aoEstado = () => {}, juntou = false;
const salvarSombra = () => gravarLocal(K_SOMBRA, sombra);
const status = (e, extra = {}) => { Object.assign(nuvem, { estado: e }, extra); aoEstado(); };

async function carregarFB() {
  if (FB) return FB;
  FB = await import('./vendor/firebase.js');
  const app = FB.initializeApp(CFG);
  auth = FB.initializeAuth(app, { persistence: [FB.indexedDBLocalPersistence, FB.browserLocalPersistence] });
  try { db = FB.initializeFirestore(app, { localCache: FB.persistentLocalCache({ tabManager: FB.persistentMultipleTabManager() }) }); }
  catch { db = FB.initializeFirestore(app, { localCache: FB.memoryLocalCache() }); }
  FB.onAuthStateChanged(auth, u => {
    if (parar) { parar(); parar = null; }
    if (!u) { status(ler(K_ON, false) ? 'saiu' : 'desligado', { email: '' }); return; }
    gravarLocal(K_ON, true);
    status('lendo', { email: u.email || '' });
    if (APP.id === 'trato' && String(u.email || '').toLowerCase() !== ADMIN) {
      // quem foi liberado "só a Produção diária" (ex.: quem lança o leite) não entra no Trato e Estoque
      FB.getDoc(FB.doc(db, 'usuarios', u.uid)).then(sn => { const q = sn.exists() ? sn.data() : null; if (q && q.soLeite) status('so-leite', { email: u.email || '' }); else ouvir(); }).catch(() => ouvir());
      return;
    }
    ouvir();
  });
  return FB;
}
// escuta a coleção; se o banco recusar (regra ainda não publicada), tenta de novo de tempos em tempos
let tentar = 0;
function ouvir() {
  if (parar) { parar(); parar = null; }
  clearTimeout(tentar); juntou = false;
  parar = FB.onSnapshot(FB.collection(db, COL), { includeMetadataChanges: true }, snap => receber(snap), err => {
    console.warn('producao', err && err.code); parar = null;
    status(err && err.code === 'permission-denied' ? 'sem-permissao' : 'erro', { erro: (err && err.code) || '' });
    tentar = setTimeout(() => { if (auth && auth.currentUser) ouvir(); }, 45000);
  });
}
export function nuvemTentarDeNovo() { if (auth && auth.currentUser && (nuvem.estado === 'sem-permissao' || nuvem.estado === 'erro')) { status('lendo'); ouvir(); } }

// o celular deixa o app parado em segundo plano e a ligação com o banco pode morrer sem avisar: ao voltar para a tela,
// a escuta dos tratos dos tratadores recomeça (no máximo a cada 20 s)
let reCampo = 0;
function campoDeNovo() { if (!pararCampo || !aoCampo || Date.now() - reCampo < 60000) return; reCampo = Date.now(); ouvirCampo(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) campoDeNovo(); });
addEventListener('online', () => { reCampo = 0; campoDeNovo(); });
export function nuvemIniciar(mudou, estadoMudou) {
  aoMudar = mudou; aoEstado = estadoMudou;
  if (ler(K_ON, false)) carregarFB().catch(e => { console.warn(e); status('erro', { erro: 'sem-internet' }); });
}
// usuário curto ("ana") vira gtfmilk.campo+ana@gmail.com, igual no GTF Milk e no app do trato
export const emailDe = e => { const t = String(e || '').trim().toLowerCase(); if (!t || t.includes('@')) return t; const a = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9._-]+/g, ''); return a ? `gtfmilk.campo+${a}@gmail.com` : t; };
export async function entrar(email, senha) {
  await carregarFB();
  status('entrando');
  try { await FB.signInWithEmailAndPassword(auth, emailDe(email), senha); }
  catch (e) { const c = (e && e.code) || ''; status('desligado', { erro: c }); throw e; }
}
export async function sair() { if (!FB) return; if (parar) { parar(); parar = null; } if (pararCampo) { pararCampo(); pararCampo = null; } gravarLocal(K_ON, false); await FB.signOut(auth); sombra = {}; salvarSombra(); status('desligado', { email: '' }); }
export async function esqueci(email) { await carregarFB(); await FB.sendPasswordResetEmail(auth, emailDe(email)); }

// celular → banco: só o que mudou desde a última vez
export function nuvemEnviar(k, v) {
  if (!db || !CHAVES.includes(k) || !juntou || !['ok', 'lendo', 'sem-permissao', 'erro'].includes(nuvem.estado)) return; // recusou antes: tenta de novo
  const novo = achatar(k, v), ops = [];
  for (const [id, x] of Object.entries(novo)) { const j = estavel(x); if (sombra[id] !== j) { ops.push(['set', id, x]); sombra[id] = j; } }
  for (const id of Object.keys(sombra)) if (dono(id) === k && !(id in novo)) { ops.push(['del', id]); delete sombra[id]; }
  if (!ops.length) return;
  salvarSombra(); escrever(ops);
}
// grava no banco. Um documento com problema não trava os outros; se o banco recusar, o que estava no celular
// continua no celular e vai de novo depois (nunca é apagado por causa de uma gravação que não deu certo)
const pend = new Set(); // ids gravando agora
function escrever(ops) {
  for (let i = 0; i < ops.length; i += 150) { // lotes pequenos: o banco recusa lote grande (cada carimbo de hora conta como mais uma gravação)
    const b = FB.writeBatch(db), lote = [];
    for (const [t, id, x] of ops.slice(i, i + 150)) {
      try {
        const r = FB.doc(db, COL, id);
        if (t === 'set') b.set(r, { k: dono(id), d: x, por: nuvem.email, em: FB.serverTimestamp() }); else b.delete(r);
        lote.push(id); pend.add(id);
      } catch (e) { console.warn('não deu para gravar', id, e && e.message); delete sombra[id]; }
    }
    if (!lote.length) continue;
    b.commit().then(() => { for (const id of lote) pend.delete(id); if (nuvem.estado === 'sem-permissao' || nuvem.estado === 'erro') status('ok', { erro: '' }); else aoEstado(); }).catch(e => {
      for (const id of lote) { pend.delete(id); delete sombra[id]; } salvarSombra(); aoEstado();
      console.warn('gravar', e && e.code); if (e && e.code === 'permission-denied') status('sem-permissao', { erro: e.code });
    });
  }
  salvarSombra();
}
// o banco já confirmou este registro (gravou e respondeu)? — para o app mostrar "no banco ✓" ou "só no celular"
// o que não chegou no banco vai de novo: quando a internet volta, ao voltar para a tela e a cada minuto
function reenviar() { if (!db || !juntou || pend.size) return; for (const k of CHAVES) nuvemEnviar(k, ler(k, null)); }
addEventListener('online', () => setTimeout(reenviar, 1500));
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(reenviar, 1500); });
setInterval(reenviar, 60000);
export function nuvemFaltam(k) {
  if (!db || !juntou || !MAPAS[k]) return null;
  const loc = achatar(k, ler(k, null)); return Object.keys(loc).filter(id => pend.has(id) || sombra[id] !== estavel(loc[id])).map(id => id.slice(MAPAS[k].length));
}
// os dias de leite são da Produção diária: lá, o banco nunca apaga um dia que está no celular (só quem apaga é o próprio app)
const guardaDias = id => APP.id !== 'trato' && dono(id) === 'prod.dias.v1';

// banco → celular
let idsBanco = null; // o que o banco tem agora (para mostrar onde estão os dias)
export const nuvemIds = () => idsBanco;
function receber(snap) {
  const remoto = {};
  snap.forEach(d => { const x = d.data(); if (x && 'd' in x) remoto[d.id] = x.d; });
  if (!snap.metadata || !snap.metadata.fromCache) idsBanco = Object.keys(remoto);
  if (!juntou) {
    if (snap.metadata && snap.metadata.fromCache) { status('lendo'); return; } // espera a resposta do servidor antes de juntar
    let m; try { m = juntar(remoto); } catch (e) { console.warn('juntar', e); status('erro', { erro: 'juntar' }); return; }
    juntou = true; ouvirCampo(); if (m) aoMudar(); // depois de juntar: o que o app mudar já vai para o banco
  } else aplicar(remoto);
  status('ok', { ultimo: new Date().toISOString(), erro: '' });
}
// primeira vez neste aparelho (ou depois de ficar sem sinal): junta o que tem no celular com o que tem no banco
// cópia de segurança no celular: antes de o banco tirar ou trocar algo que estava aqui (guarda as 5 últimas)
const K_BAK = 'prod.backup.v1', COPIA = ['prod.dias.v1', 'prod.sobras.v1'];
function guardarCopia(motivo, perdas) {
  try {
    for (const k of Object.keys(perdas)) if (!COPIA.includes(k)) delete perdas[k]; // só o que não dá para refazer: leite e sobras
    const ks = Object.keys(perdas); if (!ks.length) return;
    const l = ler(K_BAK, []); l.push({ em: new Date().toISOString(), app: APP.id, email: nuvem.email || '', motivo, dados: perdas });
    while (l.length > 5) l.shift();
    gravarLocal(K_BAK, l);
  } catch {}
}
// quando muda por último: o dia salvo/alterado mais novo ganha (antes, na primeira vez, o do banco ganhava sempre)
const carimbo = x => (x && typeof x === 'object' ? [x.alteradoEm, x.salvoEm, x.atualizado, x.em].filter(v => typeof v === 'string').sort().pop() || '' : '');
function juntar(remoto) {
  const ops = []; let mudou = false; const perdas = {};
  for (const k of CHAVES) {
    const local = achatar(k, ler(k, null)), res = {};
    const ids = new Set([...Object.keys(local), ...Object.keys(remoto).filter(id => dono(id) === k)]);
    for (const id of ids) {
      const l = local[id], r = remoto[id], jl = l === undefined ? null : estavel(l), jr = r === undefined ? null : estavel(r), base = sombra[id] ?? null;
      if (jl === jr) { if (r !== undefined) res[id] = r; continue; }
      if (r === undefined) { // só no celular
        if (base !== null && base === jl && !guardaDias(id)) continue; // já esteve no banco e alguém apagou
        res[id] = l; ops.push(['set', id, l]);
      } else if (l === undefined) { // só no banco
        if (base !== null && base === jr) { ops.push(['del', id]); continue; } // apagado aqui sem sinal
        res[id] = r;
      } else if (base === null && carimbo(l) > carimbo(r)) { res[id] = l; ops.push(['set', id, l]); } // primeira vez: o daqui é mais novo, fica o daqui
      else if (base === null || base === jl) res[id] = r; // primeira vez neste aparelho, ou só o banco mudou: fica o do banco
      else { res[id] = l; ops.push(['set', id, l]); } // mudou aqui sem sinal: fica o do celular
    }
    for (const id of Object.keys(local)) if (!(id in res) || estavel(res[id]) !== estavel(local[id])) { perdas[k] = ler(k, null); break; }
    const v = montar(k, res);
    if (estavel(v) !== estavel(ler(k, null)) && (v != null || ler(k, null) != null)) { gravarLocal(k, v); mudou = true; }
  }
  guardarCopia('juntar com o banco', perdas);
  sombra = {}; for (const [id, x] of Object.entries(remoto)) sombra[id] = estavel(x);
  for (const [t, id, x] of ops) { if (t === 'set') sombra[id] = estavel(x); else delete sombra[id]; }
  salvarSombra();
  if (ops.length) escrever(ops);
  return mudou;
}
// depois de juntar: o que mudou no banco (por outro líder) vem para o celular
function aplicar(remoto) {
  const porK = {}; let mudou = false;
  const ids = new Set([...Object.keys(remoto), ...Object.keys(sombra)]);
  const devolver = [];
  for (const id of ids) {
    if (pend.has(id)) continue; // ainda gravando: espera a resposta do banco
    const r = remoto[id], jr = r === undefined ? null : estavel(r);
    if ((sombra[id] ?? null) === jr) continue;
    const k = dono(id); if (!k) continue;
    if (r === undefined && guardaDias(id)) { const l = achatar(k, ler(k, null))[id]; if (l !== undefined) { devolver.push(['set', id, l]); continue; } }
    (porK[k] = porK[k] || []).push([id, r]);
    if (jr === null) delete sombra[id]; else sombra[id] = jr;
  }
  const perdas = {};
  for (const [k, lista] of Object.entries(porK)) {
    const local = achatar(k, ler(k, null));
    if (lista.some(([id, r]) => r === undefined && id in local)) perdas[k] = ler(k, null); // o banco apagou algo que estava aqui
    for (const [id, r] of lista) { if (r === undefined) delete local[id]; else local[id] = r; }
    gravarLocal(k, montar(k, local)); mudou = true;
  }
  guardarCopia('apagado no banco', perdas);
  salvarSombra();
  if (devolver.length) escrever(devolver);
  if (mudou) aoMudar();
}
