import { cargarAvatar, Animador } from './avatar.js';
import { escena } from './ilustraciones.js';
import { CONSEJOS, TIPOS } from './consejos.js';
import { FICHA_INFO } from './fichas_contenido.js';
import { conectarSupabase, TIPOS_PERMITIDOS, tipoDe } from './supa.js';
import { GIROS, PREGUNTAS_SEMILLA, SECTORES, FICHAS } from './contenido.js';
import { MOV, RED, NIVELES, ORDEN_NIV, SIM, INDICADORES, DIMENSIONES, ESCALA, nivelSugerido } from './mov/index.js';
{
// ================= Utilidades =================
const $ = s => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fecha = f => { if (!f) return ''; const m = String(f).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${+m[3]} ${MESES[+m[2] - 1]} ${m[1]}` : String(f); };
const fechaTs = ts => { if (!ts) return ''; const d = new Date(ts); return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`; };
const azar = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const toast = txt => { $$('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = txt; document.body.append(t); setTimeout(() => t.remove(), 3200); };
const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;
const EQUIPO = { felipe: ['Felipe Bogotá', 'Director Ejecutivo'], paulaj: ['Paula A. Jaime', 'Enlace Territorial, Aprendizaje y Acompañamiento'], leidy: ['Leidy V. Moreno', 'Coordinadora Administrativa y Financiera'], simon: ['Simón Luna', 'Investigación, Acompañamiento y Aprendizaje'], sebastian: ['Sebastián D. Cera', 'Gestor de Movilización de Recursos'] };
const QUIENES = ['felipe', 'paulaj', 'leidy', 'simon', 'sebastian'];
const ALIAS = { paulau: 'paulaj' };
const qn = id => ALIAS[id] || id;
const primer = id => EQUIPO[qn(id)]?.[0].split(' ')[0] || 'El equipo';
TIPOS.advertencia.nombre = 'Advertencia';
// Cada grupo puede tener su propio orden de movimientos. El número cambia con el orden; el nombre se mantiene.
const ORDEN0 = [0, 1, 2, 3, 4];
const ordenDe = gid => { const o = gid ? S.estados?.[gid]?.orden : null; return Array.isArray(o) && o.length === 5 && ORDEN0.every(x => o.map(Number).includes(x)) ? o.map(Number) : ORDEN0; };
const numDe = (n, gid) => n === 0 ? 0 : ordenDe(gid).filter(x => x !== 0).indexOf(n) + 1;
const etapa = (n, gid) => { if (gid === undefined) gid = miGrupo()?.id; return n === 0 ? 'El Centro' : `Movimiento ${numDe(n, gid)} · ${GIROS[n].etapa}`; };
const corto = n => n === 0 ? 'El Centro' : GIROS[n].etapa;
const foto = (n, chica = true) => escena(n, chica);
const NOMBRE = 'Espiral Regenerativa del Territorio';
const ICO = {
  archivo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  ruta: '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="17" cy="17" r="15" stroke-opacity=".25"/><path d="M17 17c0-1.5 2-1.5 2 0s-3 3-5 0 3-6 7-2-2 10-8 7-3-13 6-11 9 12-1 16"/></svg>',
  equipo: '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="17" cy="17" r="15" stroke-opacity=".25"/><circle cx="13" cy="14" r="3.4"/><circle cx="22" cy="15" r="2.8"/><path d="M7.5 25c.8-4 3-6 5.5-6s4.7 2 5.5 6M18.5 21c.8-1.5 2-2.3 3.5-2.3 2.4 0 4 1.8 4.6 5.3"/></svg>',
  evid: '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="17" cy="17" r="15" stroke-opacity=".25"/><path d="M11 9.5h8l4 4V24a1.5 1.5 0 0 1-1.5 1.5h-10.5A1.5 1.5 0 0 1 9.5 24V11A1.5 1.5 0 0 1 11 9.5z"/><path d="M13.5 18.5l2.3 2.3 4.7-4.8"/></svg>',
};

// ================= Estado y datos =================
// Colecciones: grupos, estado (ruta de cada grupo), solicitudes (cierres), miembros (personas y su progreso),
// aportes (aportes y evidencias), diagnostico (privado), retro (mensajes del equipo al grupo),
// revisados (marcas de revisión, solo equipo) y contenido (textos editados y cápsulas de video).
const S = { db: null, user: null, dl: null, sb: null, me: null, demo: false, equipo: false, email: null,
  grupos: [], estados: {}, solicitudes: {}, miembros: {}, aportes: {}, diag: {}, retro: {}, revisados: {}, ediciones: {}, capsulas: [], yo: null,
  vista: 'inicio', mov: 0, act: 'lectura', bibTab: 'documentos', bibDoc: null, codigos: {}, noHay: new Set() };
const mem = {}; const subs = [];
const store = {
  async set(path, data) { if (S.sb) return S.sb.set(path, data); if (S.db) return S.db.doc(path).set(data); mem[path] = JSON.parse(JSON.stringify(data)); guardarDemo(); subs.forEach(f => f()); },
  async del(path) { if (S.sb) return S.sb.del(path); if (S.db) return S.db.doc(path).delete(); delete mem[path]; guardarDemo(); subs.forEach(f => f()); },
  listen(col, cb) {
    if (S.sb) return S.sb.listen(col, cb);
    if (S.db) return S.db.collection(col).onSnapshot(s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => console.warn(col, e?.code || e));
    const run = () => cb(Object.entries(mem).filter(([k]) => k.startsWith(col + '/') && k.split('/').length === 2).map(([k, v]) => ({ id: k.split('/')[1], ...v }))); subs.push(run); run();
  },
  listenDoc(path, cb) {
    if (S.sb) return S.sb.listenDoc(path, cb);
    if (S.db) return S.db.doc(path).onSnapshot(s => cb(s.exists ? { id: s.id, ...s.data() } : null), e => console.warn(path, e?.code || e));
    const run = () => cb(mem[path] ? { id: path.split('/')[1], ...mem[path] } : null); subs.push(run); run();
  },
};
const CFG = window.ESPIRAL_CONFIG || {};
const DOMINIO = CFG.dominio || 'territoriacolombia.org';
// El panel del equipo es una página aparte (equipo.html). La Espiral de los grupos (index.html) no lo muestra.
// Si se publican en direcciones distintas, config.js dice dónde está cada una.
const PANEL = window.ESPIRAL_MODO === 'equipo';
const URL_ESPIRAL = CFG.espiral || new URL('./', location.href).href;
const URL_PANEL = CFG.panel || new URL('equipo.html', location.href).href;
async function conectarEnLinea() {
  try {
    const b = await conectarSupabase(CFG, { alError: m => toast(m) });
    S.sb = b; S.me = b.me; S.equipo = b.equipo; S.email = b.email;
    document.body.classList.add('en-linea');
    arrancar();
    if (b.volverAlPanel()) ir('equipo');
  } catch (e) {
    console.warn(e);
    const a = $('#avisoDemo'); a.hidden = false; a.classList.add('error');
    a.textContent = 'No pudimos conectar con la base de datos. Revise la conexión a internet y recargue la página.';
  }
}
async function conectar() {
  if (CFG.url && CFG.clave) return conectarEnLinea();
  const timer = setTimeout(() => { if (!S.me) prueba(); }, 10000);
  try {
    const c = window.claude; const [db, user, dl] = await Promise.all([c?.use?.('db') ?? null, c?.use?.('user') ?? null, c?.use?.('downloads') ?? null]);
    clearTimeout(timer); S.dl = dl;
    if (!db || !user) return prueba();
    S.db = db; S.user = user; S.me = await user.id(); S.equipo = !!(await user.canEdit()); arrancar();
  } catch (e) { clearTimeout(timer); console.warn(e); prueba(); }
}
// Sin base de datos: versión de demostración que guarda en este navegador, con el grupo DEMO-2026.
const CLAVE_DEMO = 'espiral-demo', COD_DEMO = 'DEMO-2026';
let tDemo; function guardarDemo() { if (S.db || S.sb) return; clearTimeout(tDemo); tDemo = setTimeout(() => { try { localStorage.setItem(CLAVE_DEMO, JSON.stringify(mem)); } catch (e) { } }, 300); }
function prueba() {
  if (S.me) return; S.demo = true; S.me = PANEL ? 'equipo-demo' : 'prueba'; S.equipo = PANEL;
  try { Object.assign(mem, JSON.parse(localStorage.getItem(CLAVE_DEMO) || '{}')); } catch (e) { }
  if (!Object.keys(mem).some(k => k.startsWith('grupos/'))) mem['grupos/gdemo'] = { nombre: 'Grupo de demostración', territorio: 'Territorio de prueba', codigo: COD_DEMO, referente: 'sebastian', fecha: hoy(), ts: 1 };
  $('#avisoDemo').hidden = false;
  // La Espiral y el panel pueden estar abiertos en dos pestañas: si la otra guarda algo, se recarga aquí.
  addEventListener('storage', e => { if (e.key !== CLAVE_DEMO || !e.newValue) return; try { const d = JSON.parse(e.newValue); for (const k of Object.keys(mem)) if (!(k in d)) delete mem[k]; Object.assign(mem, d); subs.forEach(f => f()); } catch (x) { } });
  arrancar();
}
const BASE_GIROS = JSON.parse(JSON.stringify(GIROS));
function aplicarEdiciones() {
  GIROS.forEach((G, n) => {
    const e = S.ediciones['giro' + n]; const b = BASE_GIROS[n];
    for (const k of ['nombre', 'pregunta', 'metafora', 'promesa', 'dice', 'criterio']) G[k] = e?.[k]?.length ? e[k] : b[k];
  });
  S.capsulas = (S.ediciones.capsulas?.lista || []).slice().sort((a, b) => (a.giro - b.giro) || ((a.orden ?? a.ts) - (b.orden ?? b.ts)));
}
function arrancar() {
  store.listen('contenido', l => { S.ediciones = Object.fromEntries(l.map(x => [x.id, x])); aplicarEdiciones(); pintar(); });
  store.listen('grupos', l => { S.grupos = l.sort((a, b) => (a.ts || 0) - (b.ts || 0)); pintar(); });
  store.listen('estado', l => { S.estados = Object.fromEntries(l.map(x => [x.id, x])); pintar(); });
  store.listen('solicitudes', l => { S.solicitudes = Object.fromEntries(l.map(x => [x.id, x])); pintar(); });
  store.listen('miembros', l => { S.miembros = Object.fromEntries(l.map(x => [x.id, x])); S.yo = S.miembros[S.me] || null; pintar(); });
  store.listen('aportes', l => { S.aportes = Object.fromEntries(l.map(x => [x.id, x])); pintar(); });
  store.listen('retro', l => { S.retro = Object.fromEntries(l.map(x => [x.id, x])); pintar(); });
  if (S.equipo) {
    store.listen('diagnostico', l => { S.diag = Object.fromEntries(l.map(x => [x.id, x])); pintar(); });
    store.listen('revisados', l => { S.revisados = Object.fromEntries(l.map(x => [x.id, x])); pintar(); });
  } else store.listenDoc('diagnostico/' + S.me, d => { if (d) S.diag[S.me] = d; else delete S.diag[S.me]; pintar(); });
  $('#btnEquipo').hidden = !(S.equipo && S.db);
  mostrar(PANEL ? 'equipo' : HASH0 || 'inicio', true);
}

// ================= Grupos, ruta y progreso =================
const grupoDe = id => S.grupos.find(g => g.id === id);
const miGrupo = () => S.yo?.grupo ? grupoDe(S.yo.grupo) : null;
const miembrosDe = gid => Object.entries(S.miembros).filter(([, m]) => m.grupo === gid);
const sol = (gid, n) => S.solicitudes[gid + '_' + n];
const nombreDe = id => S.miembros[id]?.nombre || (id === 'prueba' ? 'Tú (prueba)' : 'Participante');
const itemsDe = uid => S.aportes[uid]?.items || [];
const aportesDe = (uid, n) => itemsDe(uid).filter(i => n == null || i.giro === n).length;
const claveAp = (uid, it, ix) => uid + '_a' + (it.ts || ix);
const aportesTodos = () => { const all = []; for (const [uid, a] of Object.entries(S.aportes)) (a.items || []).forEach((it, ix) => all.push({ ...it, uid, key: claveAp(uid, it, ix) })); return all; };
const retroDe = ref => Object.values(S.retro).filter(r => r.ref === ref).sort((a, b) => (a.ts || 0) - (b.ts || 0));
const ESTADOS = { cerrado: 'Cerrado', abierto: 'Abierto', completo: 'Completado', convalidado: 'Convalidado', omitido: 'No aplica' };
const ETQ_EST = { cerrado: '', abierto: 'info', completo: 'ok', convalidado: 'ok', omitido: '' };
// Cómo lo leen los grupos: «Cerrado» se confundía con «terminado».
const ESTADOS_G = { cerrado: 'Todavía no abre', abierto: 'En curso', completo: 'Completado', convalidado: 'Convalidado', omitido: 'No aplica' };
const AYUDA_EST = { cerrado: 'El equipo de TerritoriA lo abre según el avance del grupo. Mientras tanto se puede leer su documento.', abierto: 'El grupo está trabajando en este movimiento.', completo: 'El grupo terminó y el equipo aprobó el cierre.', convalidado: 'El equipo lo dio por hecho porque el grupo ya tiene esa experiencia.', omitido: 'El equipo lo dejó por fuera de la ruta de este grupo.' };
const etqG = e => `<span class="etq ${ETQ_EST[e]}" title="${esc(AYUDA_EST[e])}">${ESTADOS_G[e]}</span>`;
const accesible = e => e === 'abierto' || e === 'completo' || e === 'convalidado';
// La ruta de cada grupo es modular: el equipo abre, cierra, convalida o deja por fuera cada movimiento
// y escoge el nivel (inicial, intermedio, avanzado) del movimiento y de cada actividad.
function rutaDe(gid) {
  const E = S.estados[gid] || {}; const g = grupoDe(gid);
  const base = E.nivelBase || g?.nivelBase || 'inicial'; const nv = E.nivel ?? 0;
  return GIROS.map(G => {
    const r = E.ruta?.[G.n];
    const e = r?.e || (nv >= 5 ? 'completo' : G.n < nv ? 'completo' : G.n === nv ? 'abierto' : 'cerrado');
    return { n: G.n, e, niv: r?.niv || base, acts: r?.acts || {}, opc: r?.opc || [] };
  });
}
const rutaOrd = gid => { const R = rutaDe(gid); return ordenDe(gid).map(n => R[n]); };
const miRuta = () => { const g = miGrupo(); return g ? rutaDe(g.id) : GIROS.map(G => ({ n: G.n, e: 'cerrado', niv: 'inicial', acts: {}, opc: [] })); };
const miRutaOrd = () => { const g = miGrupo(); const R = miRuta(); return ordenDe(g?.id).map(n => R[n]); };
const nivelDe = (n, act) => { const r = miRuta()[n]; return r.acts?.[act] || r.niv; };
const prog = (n, m = S.yo) => m?.progreso?.[n] || {};
const ACTS = n => [
  ['lectura', 'Documento del movimiento', 'Conceptos, objetivos y relatos'],
  ['capsulas', 'Cápsulas y relatos', 'Videos cortos del equipo y las Fundaciones'],
  ['fichas', 'Fichas de trabajo', 'Herramientas para las sesiones'],
  ...(n === 0 ? [['dgrupo', 'Diagnóstico del grupo', 'Seis dimensiones y nivel sugerido'], ['diag', 'Autodiagnóstico personal', 'Privado: solo lo lee el equipo']] : []),
  ['caso', 'Casos y simulación', 'Decisiones en situaciones del territorio'],
  ['comprobacion', 'Comprobación de conceptos', 'Preguntas con explicación'],
  ['aportes', 'Aportes y evidencias', 'Lo que el grupo comparte con el equipo'],
  ['cierre', 'Cierre del movimiento', 'Revisión del equipo de TerritoriA'],
];
// Actividades obligatorias del movimiento. El equipo puede volver opcional cualquiera para un grupo.
const REQ_BASE = n => n === 0 ? ['lectura', 'dgrupo', 'diag', 'caso', 'comprobacion', 'aportes'] : ['lectura', 'caso', 'comprobacion', 'aportes'];
const REQ = (n, gid) => { if (gid === undefined) gid = miGrupo()?.id; const o = gid ? (rutaDe(gid)[n].opc || []) : []; const r = REQ_BASE(n).filter(k => !o.includes(k)); return r.length ? r : ['lectura']; };
function hecho(n, k, uid = S.me) {
  const m = S.miembros[uid] || (uid === S.me ? S.yo : null); const P = m?.progreso?.[n] || {};
  switch (k) {
    case 'lectura': return !!(P.leido || P.visto);
    case 'diag': return !!S.diag[uid] || !!(n === 0 && P.juego);
    case 'caso': return Object.keys(P.casos || {}).length > 0 || !!P.sim?.fin;
    case 'dgrupo': return !!m?.dgrupo?.fecha;
    case 'comprobacion': return !!P.quiz?.aprobada;
    case 'aportes': return aportesDe(uid, n) > 0;
    case 'capsulas': return Object.keys(P.caps || {}).length > 0;
    case 'cierre': return sol(m?.grupo, n)?.estado === 'aprobada';
  }
  return false;
}
const avanceMov = (n, uid = S.me) => { const gid = (S.miembros[uid] || (uid === S.me ? S.yo : null))?.grupo; const r = REQ(n, gid || null); return r.filter(k => hecho(n, k, uid)).length / r.length; };
function avancePersona(uid, gid) {
  const R = rutaDe(gid).filter(r => r.e !== 'omitido'); if (!R.length) return 0;
  return R.reduce((a, r) => a + (r.e === 'convalidado' || r.e === 'completo' ? 1 : r.e === 'abierto' ? avanceMov(r.n, uid) : 0), 0) / R.length;
}
function avanceGrupo(gid) { const ms = miembrosDe(gid); if (!ms.length) { const R = rutaDe(gid).filter(r => r.e !== 'omitido'); return R.length ? R.filter(r => r.e === 'completo' || r.e === 'convalidado').length / R.length : 0; } return ms.reduce((a, [uid]) => a + avancePersona(uid, gid), 0) / ms.length; }
const pct = x => Math.round(x * 100) + '%';
async function guardarYo(patch) { const b = S.yo ? JSON.parse(JSON.stringify(S.yo)) : {}; delete b.id; const n = { ...b, ...patch, act: Date.now() }; S.yo = { id: S.me, ...n }; await store.set('miembros/' + S.me, n); }
async function guardarProg(n, patch) { const p = JSON.parse(JSON.stringify(S.yo?.progreso || {})); p[n] = { ...(p[n] || {}), ...patch }; await guardarYo({ progreso: p }); }

// ================= Códigos de grupo =================
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const sinTildes = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const normCod = s => sinTildes(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
function nuevoCodigo(terr) {
  const base = (normCod(terr).replace(/[0-9]/g, '') + 'XXX').slice(0, 3);
  for (;;) { const c = base + '-' + Array.from({ length: 4 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join(''); if (!S.grupos.some(g => normCod(g.codigo) === normCod(c))) return c; }
}
const MIN_COD = 4, MAX_COD = 12;
const formatoCod = s => sinTildes(s).toUpperCase().trim().replace(/\s+/g, '-').replace(/[^A-Z0-9-]/g, '').replace(/-{2,}/g, '-').replace(/^-|-$/g, '').slice(0, 16);
function revisarCod(c, excepto) {
  const n = normCod(c);
  if (!n) return { ok: false, vacio: true, msg: `Lo crean ustedes: de ${MIN_COD} a ${MAX_COD} letras o números, fácil de dictar. Puede llevar guion.` };
  if (n.length < MIN_COD) return { ok: false, msg: `Muy corto. Usen al menos ${MIN_COD} letras o números.` };
  if (n.length > MAX_COD) return { ok: false, msg: `Muy largo. Usen máximo ${MAX_COD} letras o números.` };
  const otro = S.grupos.find(g => g.id !== excepto && g.codigo && normCod(g.codigo) === n);
  if (otro) return { ok: false, msg: `Ese código ya es de «${otro.nombre}». Escriban otro.` };
  return { ok: true, msg: `Código disponible: ${formatoCod(c)}` };
}
const grupoPorCodigo = c => { const n = normCod(c); return n.length >= MIN_COD ? S.grupos.find(g => g.codigo && normCod(g.codigo) === n) || S.codigos[n] || null : null; };
async function buscarCodigo(c) {
  const n = normCod(c); if (!S.sb || n.length < MIN_COD) return null; if (S.codigos[n]) return S.codigos[n];
  try { const g = await S.sb.buscarCodigo(c); if (g) S.codigos[n] = g; else S.noHay.add(n); return g || null; }
  catch (e) { console.warn(e); S.noHay.add(n); return null; }
}

// ================= Avatares del equipo =================
// Quietos por defecto. Solo en la apertura de un movimiento hacen un saludo breve y quedan en reposo.
const AVS = {}; const avatar = id => AVS[id] || (AVS[id] = cargarAvatar('av', id));
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lienzo = (id, cls = '', W = 240, H = 280) => `<canvas class="${cls}" data-av="${qn(id)}" width="${W}" height="${H}" role="img" aria-label="${esc(EQUIPO[qn(id)]?.[0] || '')}"></canvas>`;
function dibujarAvatares(root = document, saludo = false) {
  $$('canvas[data-av]:not([data-listo])', root).forEach(c => {
    c.dataset.listo = '1';
    avatar(c.dataset.av).then(av => {
      const an = new Animador(av, { fase: 2 }); const ctx = c.getContext('2d'); const W = c.width, H = c.height;
      const alto = H * 1.42, k = alto / av.ref, pies = H * 0.11 + alto;
      const cuadro = (t, pose) => { const st = an.estado(t, { pose, mira: [0, 0], s: 1, sombra: false, salto: 0.3 }); ctx.clearRect(0, 0, W, H); av.dibujar(ctx, st, W / 2, pies, k, { sombra: false }); };
      if (!saludo || QUIETO) { cuadro(30, 'normal'); return; }
      const t0 = performance.now() / 1000;
      const paso = () => { if (!document.contains(c)) return; const t = performance.now() / 1000 - t0; if (t < 1.6) { cuadro(t, 'saludo'); requestAnimationFrame(paso); } else cuadro(30, 'normal'); };
      paso();
    }).catch(e => console.warn('avatar', e));
  });
}

// ================= Navegación =================
// Vistas: inicio, ruta, mov-N (un movimiento), biblioteca y equipo. La dirección guarda la vista para poder volver atrás.
const VISTAS = { inicio: '#vInicio', ruta: '#vRuta', mov: '#vMov', biblioteca: '#vBib', equipo: '#vEquipo' };
const HASH0 = (() => { const h = location.hash.slice(1); const m = h.match(/^llave=([0-9a-f-]{36})$/i); if (m) { try { localStorage.setItem('espiral-llave', m[1].toLowerCase()); } catch (e) { } return ''; } return h; })();
function hashDe(v) { return v === 'mov' ? 'mov-' + S.mov : v; }
function mostrar(h, quieto) {
  let v = h, n = null; const m = /^mov-(\d)$/.exec(h || ''); if (m) { v = 'mov'; n = +m[1]; }
  if (!VISTAS[v]) v = 'inicio';
  if (PANEL) v = 'equipo';
  // En línea, el panel vive en su propia página; los enlaces viejos a #equipo llevan allá.
  else if (v === 'equipo' && !S.db && S.me) { location.replace(URL_PANEL); return; }
  if (v === 'equipo' && !S.equipo && S.db) v = 'inicio';
  if (n != null) { if (S.mov !== n) { S.act = 'lectura'; aperturaVista = null; } S.mov = n; }
  S.vista = v;
  for (const [k, sel] of Object.entries(VISTAS)) $(sel).hidden = k !== v;
  $$('.nav [data-v]').forEach(b => b.setAttribute('aria-current', b.dataset.v === v || (v === 'mov' && b.dataset.v === 'ruta') ? 'page' : 'false'));
  if (!quieto) scrollTo({ top: 0 });
  pintarYa();
}
function ir(v, extra) {
  if (v === 'mov' && extra != null) { if (S.mov !== extra) { S.act = 'lectura'; aperturaVista = null; } S.mov = extra; }
  const h = hashDe(v);
  if (location.hash.slice(1) !== h) { history.pushState(null, '', '#' + h); }
  mostrar(h);
}
addEventListener('popstate', () => mostrar(location.hash.slice(1) || 'inicio'));
$$('[data-v]').forEach(b => b.onclick = () => ir(b.dataset.v));

// Repintar: cuando llegan datos nuevos se vuelve a dibujar la vista actual, conservando lo que la persona escribe.
let pintando = 0;
function pintar() { if (pintando) return; pintando = requestAnimationFrame(() => { pintando = 0; pintarYa(); }); }
function pintarYa() {
  barra();
  if (!S.me) { $('#vInicio').innerHTML = '<div class="envol"><p class="ayuda">Cargando…</p></div>'; return; }
  const R = { inicio: inicio, ruta: ruta, mov: movimiento, biblioteca: biblioteca, equipo: panel }[S.vista];
  const root = $(VISTAS[S.vista]); conservar(root, () => R(root));
}
function barra() {
  const y = S.yo; const g = miGrupo();
  if (PANEL) { $('#lnkEspiral').href = URL_ESPIRAL; $('#pieEq').textContent = ''; return; }
  $('#yoNom').textContent = y?.nombre ? y.nombre.split(' ')[0] + (g ? ' · ' + g.nombre : '') : 'Entrar';
  $('#yoIni').textContent = y?.nombre ? y.nombre.trim()[0].toUpperCase() : '·';
  $('#btnEquipo').hidden = !(S.equipo && S.db);
  $('#pieEq').innerHTML = S.sb || S.demo ? `<a class="enlace" href="${esc(URL_PANEL)}">Equipo de TerritoriA: abrir el panel</a>` : '';
}
// Guarda lo que alguien está escribiendo cuando la vista se vuelve a dibujar
function conservar(root, fn) {
  const vals = {}; root.querySelectorAll('input[id],textarea[id],select[id]').forEach(e => { if (e.type === 'file') return; vals[e.id] = e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value; });
  const a = document.activeElement; const act = a && root.contains(a) && a.id ? a.id : null; let sel = null; try { sel = act && a.setSelectionRange ? [a.selectionStart, a.selectionEnd] : null; } catch (e) { }
  const yy = scrollY; fn();
  for (const [id, v] of Object.entries(vals)) { const e = root.querySelector('#' + CSS.escape(id)); if (!e || e.dataset.fijo) continue; if (e.type === 'checkbox' || e.type === 'radio') e.checked = v; else if (v !== '' && e.value !== v) e.value = v; }
  if (act) { const e = root.querySelector('#' + CSS.escape(act)); if (e) { e.focus({ preventScroll: true }); try { if (sel) e.setSelectionRange(sel[0], sel[1]); } catch (x) { } } }
  if (Math.abs(scrollY - yy) > 2) scrollTo({ top: yy });
  dibujarAvatares(root);
}
function confirmar(titulo, texto, boton, clase = 'peligro lleno', opcion = null) {
  return new Promise(res => {
    let listo = false; const fin = v => { if (listo) return; listo = true; $('#dlg').onclose = null; if ($('#dlg').open) $('#dlg').close(); res(v); };
    $('#dlgBox').innerHTML = `<div class="conf"><h2>${esc(titulo)}</h2><p class="lead" style="margin-top:8px">${texto}</p>${opcion ? `<label class="cf-op"><input type="checkbox" id="cfOp"><span>${esc(opcion)}</span></label>` : ''}<div class="fila"><button class="btn ${clase}" id="cfSi">${esc(boton)}</button><button class="btn sec" id="cfNo">Cancelar</button></div></div>`;
    $('#cfSi').onclick = () => fin(opcion && $('#cfOp').checked ? 2 : true); $('#cfNo').onclick = () => fin(false); $('#dlg').onclose = () => fin(false);
    $('#dlg').showModal(); $('#cfNo').focus();
  });
}
async function copiar(txt, msg) {
  try { await navigator.clipboard.writeText(txt); toast(msg); return; } catch (e) { }
  const t = document.createElement('textarea'); t.value = txt; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } t.remove();
  toast(ok ? msg : 'Selecciona el texto y cópialo a mano');
}
async function descargar(nombre, contenido, tipo = 'text/csv;charset=utf-8') {
  const blob = new Blob(['\ufeff' + contenido], { type: tipo });
  if (S.dl) { try { await S.dl.save({ filename: nombre, data: blob }); return; } catch (e) { } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
const csv = filas => filas.map(f => f.map(v => { const s = String(v ?? ''); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n');

// ================= Entrada con el código del grupo =================
function formEntrada(modo) {
  const y = S.yo || {}; const g = miGrupo(); const dlg = modo === 'dialogo';
  return `<form class="entrada" id="fEnt" novalidate>
    <h2>${dlg ? 'Mis datos' : 'Entrar con el código del grupo'}</h2>
    <p class="ayuda">${dlg ? 'Puede cambiar sus datos o pasarse a otro grupo con el código de ese grupo.' : 'La persona de TerritoriA que acompaña a su grupo les entrega el código. Con él, lo que hagan queda registrado en la ruta del grupo.'}</p>
    <label for="eCod">Código del grupo</label>
    <input type="text" id="eCod" class="cod" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Por ejemplo: CHOCO-2026" value="${esc(dlg && g ? g.codigo || '' : '')}">
    <p class="cod-ok" id="eCodOk" aria-live="polite"></p>
    <div class="ent-dos"><div><label for="eNom">Nombre y apellido</label><input type="text" id="eNom" maxlength="80" autocomplete="name" value="${esc(y.nombre || '')}"></div>
    <div><label for="eSec">Sector desde el que participa</label><select id="eSec"><option value="">Elija una opción</option>${SECTORES.map(s => `<option ${y.sector === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div>
    <label for="eOrg">Organización o rol en el territorio (opcional)</label><input type="text" id="eOrg" maxlength="100" value="${esc(y.org || '')}" placeholder="Por ejemplo: JAC vereda El Salitre, docente, comerciante">
    <p class="fila" style="margin-top:18px"><button class="btn" type="submit">${dlg ? 'Guardar' : 'Entrar'}</button>${dlg ? '<button class="btn sec" type="button" id="cerrar">Cerrar</button>' : ''}</p>
    <p class="ent-err" id="eErr" role="alert"></p>
    ${S.demo && !dlg ? `<p class="ent-demo">Para probar, use el código <button type="button" class="cod-demo" id="codDemo">${COD_DEMO}</button></p>` : ''}
  </form>`;
}
function enlazarEntrada(alEntrar) {
  const cod = $('#eCod'), ok = $('#eCodOk'); if (!cod) return;
  let tBus;
  const revisar = () => {
    const n = normCod(cod.value), g = grupoPorCodigo(cod.value), largo = n.length >= 5;
    const buscando = !!S.sb && !g && n.length >= MIN_COD && !S.noHay.has(n);
    ok.className = 'cod-ok' + (g ? ' si' : largo && !buscando ? ' no' : '');
    ok.textContent = g ? `${g.nombre} · ${g.territorio}` : buscando ? 'Buscando el grupo…' : largo ? (S.grupos.length || S.sb ? 'No encontramos ese código. Revíselo con quien acompaña al grupo desde TerritoriA.' : 'Cargando los grupos…') : '';
    if (buscando) { clearTimeout(tBus); tBus = setTimeout(async () => { await buscarCodigo(cod.value); if (normCod(cod.value) === n) revisar(); }, 350); }
  };
  cod.oninput = () => { const p = cod.selectionStart; cod.value = cod.value.toUpperCase(); try { cod.setSelectionRange(p, p); } catch (e) { } revisar(); };
  $('#codDemo') && ($('#codDemo').onclick = () => { cod.value = COD_DEMO; revisar(); $('#eNom').focus(); });
  revisar();
  $('#fEnt').onsubmit = async e => {
    e.preventDefault(); const err = $('#eErr'); err.textContent = '';
    if (!S.me) { err.textContent = 'Todavía estamos conectando. Intente de nuevo en unos segundos.'; return; }
    let g = grupoPorCodigo(cod.value); const nom = $('#eNom').value.trim(), sec = $('#eSec').value;
    if (!g && S.sb) { S.noHay.delete(normCod(cod.value)); g = await buscarCodigo(cod.value); }
    if (!g) { err.textContent = 'Escriba el código del grupo. Si no lo tiene, pídalo a la persona de TerritoriA que acompaña al grupo.'; cod.focus(); return; }
    if (!nom) { err.textContent = 'Escriba su nombre y apellido.'; $('#eNom').focus(); return; }
    if (!sec) { err.textContent = 'Elija el sector desde el que participa.'; $('#eSec').focus(); return; }
    const nuevo = S.yo?.grupo !== g.id;
    if (S.sb && nuevo) S.sb.precargar('grupos/' + g.id, { nombre: g.nombre, territorio: g.territorio, codigo: g.codigo });
    try { await guardarYo({ nombre: nom, sector: sec, org: $('#eOrg').value.trim(), grupo: g.id, codigo: g.codigo || formatoCod(cod.value) }); }
    catch (x) { err.textContent = 'No se pudo entrar al grupo. Revise el código e intente de nuevo.'; return; }
    toast(nuevo ? `Bienvenida o bienvenido, ${nom.split(' ')[0]}. Ya está en la ruta de ${g.nombre}.` : 'Datos guardados');
    alEntrar?.(g, nuevo);
  };
}
function perfil() {
  if (!S.me) return;
  if (!miGrupo()) { ir('inicio'); setTimeout(() => $('#eCod')?.focus(), 80); return; }
  $('#dlgBox').innerHTML = formEntrada('dialogo') + (S.sb && !S.equipo ? `<div class="caja" style="margin-top:18px"><h3>Seguir en otro celular o computador</h3><p class="ayuda" style="margin-top:6px">Abra este enlace en el otro dispositivo y entrará con su avance. Es personal: no lo comparta.</p><div class="cod-campo"><input type="text" id="llaveUrl" readonly data-fijo="1" value="${esc(location.origin + location.pathname + '#llave=' + S.sb.llave)}" aria-label="Enlace personal"><button type="button" class="btn sec" id="cpLlave">Copiar enlace</button></div></div>` : '');
  $('#cerrar').onclick = () => $('#dlg').close();
  $('#cpLlave') && ($('#cpLlave').onclick = () => copiar($('#llaveUrl').value, 'Enlace copiado. Ábralo en el otro dispositivo'));
  enlazarEntrada(() => $('#dlg').close());
  $('#dlg').showModal();
}
$('#btnYo').onclick = perfil;

// ================= Inicio =================
function inicio(R) {
  const g = miGrupo();
  const tarjeta = g ? continuar(g) : `<div class="caja">${formEntrada()}${S.equipo ? '<p class="ayuda" style="margin-top:14px">Usted es parte del equipo: <button type="button" class="enlace" data-ir="equipo">ir al panel del equipo</button>.</p>' : ''}</div>`;
  R.innerHTML = `<div class="envol">
  <div class="ini-hero"><div>
    <span class="sobre">TerritoriA · Movimiento de Fundaciones Territoriales</span>
    <h1>${NOMBRE}</h1>
    <p class="lead">Plataforma de aprendizaje y acompañamiento para grupos promotores que quieren construir una Fundación Territorial. Cada grupo recorre una ruta ajustada a su experiencia, con documentos, casos prácticos, evidencias y la revisión del equipo de TerritoriA.</p>
    <ul class="ini-puntos">
      <li>${ICO.ruta}<div><b>Una ruta que se ajusta a cada grupo</b><span>El equipo abre los movimientos que corresponden y elige el nivel de cada actividad: inicial, intermedio o avanzado.</span></div></li>
      <li>${ICO.evid}<div><b>Evidencias y seguimiento</b><span>El grupo comparte aportes, documentos y fotos; el equipo los revisa y responde.</span></div></li>
      <li>${ICO.equipo}<div><b>Acompañamiento cercano</b><span>Cada grupo tiene una persona de TerritoriA que lo sigue durante todo el recorrido.</span></div></li>
    </ul></div>${tarjeta}</div>
  <section class="sec"><h2>Un centro y cuatro movimientos</h2><p class="lead">La ruta se dibuja como una espiral porque los temas vuelven con más profundidad: la confianza, el territorio y los recursos aparecen en cada movimiento. No todos los grupos la recorren igual.</p>
    <div class="movs">${ordenDe(g?.id).map(n => GIROS[n]).map(G => `<button class="mv" data-mv="${G.n}" style="--c:${G.color}"><span class="foto">${foto(G.n)}</span><div class="tx"><span class="n">${G.n === 0 ? 'Punto de partida' : 'Movimiento ' + numDe(G.n, g?.id)}</span><h3>${esc(corto(G.n))}</h3><p>${esc(G.pregunta)}</p></div></button>`).join('')}</div></section>
  <section class="sec"><h2>Biblioteca abierta</h2><p class="lead">Cualquier persona puede consultarla, aunque su grupo esté en otro movimiento.</p>
    <div class="bib-ini">${[['documentos', 'Documentos', 'Un documento por movimiento: conceptos, relatos y lecturas.'], ['capsulas', 'Cápsulas', 'Videos cortos del equipo y de las Fundaciones Territoriales.'], ['red', 'Red y referentes', 'El Movimiento, sus aliados y la filantropía comunitaria en el mundo.'], ['glosario', 'Glosario', 'Los términos de la ruta explicados en pocas palabras.']].map(([k, t, d]) => `<button class="bib-card" data-bib="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div></section>
  <section class="sec"><h2>Quién los acompaña</h2><p class="lead">El equipo de TerritoriA acompaña a los grupos en cada movimiento, revisa sus avances y conversa con ellos en los cierres.</p>
    <div class="equipo-ini">${QUIENES.map(q => `<div class="persona">${lienzo(q, '', 240, 280)}<b>${esc(EQUIPO[q][0])}</b><span>${esc(EQUIPO[q][1])}</span></div>`).join('')}</div></section>
    </div>`;
  enlazarEntrada((gg, nuevo) => { if (nuevo) ir('ruta'); });
  $$('[data-ir]', R).forEach(b => b.onclick = () => ir(b.dataset.ir));
  $$('[data-mv]', R).forEach(b => b.onclick = () => abrirMov(+b.dataset.mv));
  $$('[data-bib]', R).forEach(b => b.onclick = () => { S.bibTab = b.dataset.bib; S.bibDoc = null; ir('biblioteca'); });
  $$('[data-cont]', R).forEach(b => b.onclick = () => b.dataset.cont === 'ruta' ? ir('ruta') : ir('mov', +b.dataset.cont));
}
function continuar(g) {
  const sig = siguienteAct(); const R = rutaOrd(g.id); const pend = Object.values(S.solicitudes).filter(s => s.grupo === g.id && s.estado === 'pendiente').length;
  const abiertos = R.filter(r => r.e === 'abierto').map(r => corto(r.n));
  return `<div class="caja continuar"><span class="sobre">Su grupo</span><h2>${esc(g.nombre)}</h2><p class="g-nom">${esc(g.territorio || '')}</p>
    <div class="dato"><span>Movimiento en curso</span><b>${esc(abiertos.join(', ') || 'Sin movimientos abiertos')}</b></div>
    <div class="dato"><span>Avance de su ruta</span><b>${pct(avancePersona(S.me, g.id))}</b></div>
    <div class="dato"><span>Cierres en revisión</span><b>${pend}</b></div>
    ${sig ? `<p style="margin:14px 0 6px" class="ayuda">Siguiente actividad: ${esc(ACTS(sig.n).find(a => a[0] === sig.k)[1])} · ${esc(corto(sig.n))}</p>` : ''}
    <p class="fila" style="margin-top:8px">${sig ? `<button class="btn" id="irSig">Continuar</button>` : ''}<button class="btn sec" data-cont="ruta">Ver mi ruta</button></p></div>`;
}
function siguienteAct() {
  if (!miGrupo()) return null;
  for (const r of miRutaOrd()) { if (r.e !== 'abierto') continue; for (const k of REQ(r.n)) if (!hecho(r.n, k)) return { n: r.n, k }; }
  return null;
}
function abrirMov(n, act) {
  const r = miRuta()[n];
  if (miGrupo() && accesible(r.e)) { if (act) { S.mov = n; S.act = act; } ir('mov', n); if (act) { S.act = act; pintar(); } return; }
  S.bibTab = 'documentos'; S.bibDoc = n; ir('biblioteca');
}
document.addEventListener('click', e => { const b = e.target.closest('#irSig'); if (!b) return; const s = siguienteAct(); if (s) { S.mov = s.n; S.act = s.k; ir('mov', s.n); S.act = s.k; pintar(); } });

// ================= Mi ruta =================
const notaEq = r => `<div class="nota-eq"><span class="q">Equipo de TerritoriA · ${esc(fechaTs(r.ts))}${r.mov != null ? ' · ' + esc(corto(r.mov)) : ''}</span><div>${esc(r.texto)}</div></div>`;
function ruta(R) {
  const g = miGrupo();
  if (!g) { R.innerHTML = `<div class="envol"><h1>Mi ruta</h1><p class="lead" style="margin-top:10px">Para ver la ruta, entre con el código de su grupo.</p><p><button class="btn" data-ir="inicio">Entrar con el código</button></p></div>`; $$('[data-ir]', R).forEach(b => b.onclick = () => ir(b.dataset.ir)); return; }
  const RT = rutaOrd(g.id); const vis = RT.filter(r => r.e !== 'omitido'); const ref = EQUIPO[qn(g.referente)];
  const base = S.estados[g.id]?.nivelBase || g.nivelBase || 'inicial';
  const terminados = vis.filter(r => r.e === 'completo' || r.e === 'convalidado').length;
  const enCurso = vis.filter(r => r.e === 'abierto'); const pend = enCurso.reduce((a, r) => a + REQ(r.n).filter(k => !hecho(r.n, k)).length, 0);
  const evid = aportesTodos().filter(a => a.grupo === g.id).length; const sig = siguienteAct();
  const mensajes = Object.values(S.retro).filter(r => r.grupo === g.id).sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 3);
  R.innerHTML = `<div class="envol">
    <div class="ruta-cab"><div><span class="sobre">Ruta del grupo</span><h1>${esc(g.nombre)}</h1><p class="lead" style="margin-top:6px">${esc(g.territorio || '')}${ref ? ' · Acompaña ' + esc(ref[0]) : ''}</p></div></div>
    <div class="resumen">
      <div class="cifra"><b>${pct(avancePersona(S.me, g.id))}</b><span>Avance de su ruta</span></div>
      <div class="cifra"><b>${terminados} de ${vis.length}</b><span>Movimientos completados o convalidados</span></div>
      <div class="cifra"><b>${pend}</b><span>Actividades pendientes en los movimientos abiertos</span></div>
      <div class="cifra"><b>${evid}</b><span>Aportes y evidencias del grupo</span></div>
    </div>
    ${sig ? `<div class="siguiente"><div><span>Siguiente actividad</span><b>${esc(ACTS(sig.n).find(a => a[0] === sig.k)[1])} · ${esc(etapa(sig.n))}</b></div><button class="btn" id="irSig">Continuar</button></div>` : enCurso.length ? '<div class="siguiente"><div><span>Movimientos abiertos</span><b>Completaron las actividades. Pueden enviar el cierre para revisión del equipo.</b></div></div>' : ''}
    ${mensajes.length ? `<section class="caja" style="margin-bottom:26px"><h3>Mensajes del equipo</h3>${mensajes.map(notaEq).join('')}</section>` : ''}
    <div class="nivel-caja"><div><span class="sobre">Nivel de partida del grupo</span><b>${esc(NIVELES[base].nombre)}</b><p>${esc(NIVELES[base].para)}</p></div><button class="btn sec chico" id="verNiveles">Qué significa cada nivel</button></div>
    <ol class="lista-mov">${vis.map(filaMov).join('')}</ol>
    <p class="ayuda" style="margin-top:16px">El equipo de TerritoriA ajusta esta ruta según la experiencia del grupo: puede cambiar el orden de los movimientos, abrir varios a la vez, convalidar los que el grupo ya recorrió y elegir el nivel de cada actividad.</p>
  </div>`;
  $$('[data-abrir]', R).forEach(b => b.onclick = () => abrirMov(+b.dataset.abrir));
  $$('[data-doc]', R).forEach(b => b.onclick = () => { S.bibTab = 'documentos'; S.bibDoc = +b.dataset.doc; ir('biblioteca'); });
  $('#verNiveles').onclick = () => { S.bibTab = 'ruta'; S.bibDoc = null; ir('biblioteca'); };
}
function filaMov(r) {
  const G = GIROS[r.n]; const acc = accesible(r.e); const av = r.e === 'completo' || r.e === 'convalidado' ? 1 : r.e === 'abierto' ? avanceMov(r.n) : 0;
  const s = sol(miGrupo()?.id, r.n);
  const est = s?.estado === 'pendiente' && r.e === 'abierto' ? '<span class="etq warn">Cierre en revisión</span>' : s?.estado === 'reforzar' && r.e === 'abierto' ? '<span class="etq bad">Reforzar</span>' : etqG(r.e);
  const rq = REQ(r.n); const nh = rq.filter(k => hecho(r.n, k)).length;
  const txt = r.e === 'abierto' ? `${nh} de ${rq.length} actividades hechas` : r.e === 'cerrado' ? 'Se abre cuando el equipo lo indique' : r.e === 'omitido' ? 'Fuera de la ruta del grupo' : r.e === 'convalidado' ? 'El equipo lo dio por hecho' : 'Cierre aprobado';
  return `<li class="fila-mov ${acc ? '' : 'cerrado'}" style="--c:${G.color}"><span class="foto">${foto(r.n)}</span><div><span class="n">${esc(etapa(r.n))}</span><h3>${esc(G.nombre)}</h3><p>${esc(G.pregunta)}</p></div>
    <div class="lado"><div class="fila">${est}<span class="nivel-chip">Nivel ${esc(NIVELES[r.niv].nombre.toLowerCase())}</span></div><div class="barra-av" role="img" aria-label="Avance ${pct(av)}"><i style="width:${pct(av)}"></i></div><span class="av-txt">${txt}</span>
    ${acc ? `<button class="btn chico" data-abrir="${r.n}">${r.e === 'abierto' ? (av > 0 ? 'Continuar' : 'Empezar') : 'Revisar'}</button>` : `<button class="btn sec chico" data-doc="${r.n}">Leer el documento</button>`}</div></li>`;
}

// ================= Un movimiento =================
let aperturaVista = null;
function movimiento(R) {
  const n = S.mov; const G = GIROS[n]; const g = miGrupo(); const r = miRuta()[n];
  if (!g || !accesible(r.e)) {
    R.innerHTML = `<div class="envol"><nav class="migas" aria-label="Ubicación"><button data-ir="ruta">Mi ruta</button><span aria-hidden="true">/</span><span aria-current="page">${esc(etapa(n))}</span></nav><h1>${esc(G.nombre)}</h1><p class="lead" style="margin-top:10px">${g ? 'Este movimiento todavía no está abierto para su grupo. El equipo de TerritoriA lo abre según el avance y la experiencia del grupo.' : 'Para trabajar en este movimiento, entre con el código de su grupo.'}</p><p class="fila"><button class="btn" data-doc="${n}">Leer el documento del movimiento</button></p></div>`;
    $$('[data-ir]', R).forEach(b => b.onclick = () => ir(b.dataset.ir)); $$('[data-doc]', R).forEach(b => b.onclick = () => { S.bibTab = 'documentos'; S.bibDoc = n; ir('biblioteca'); }); return;
  }
  const acts = ACTS(n); if (!acts.some(a => a[0] === S.act)) S.act = 'lectura';
  const req = REQ(n); const opcional = k => REQ_BASE(n).includes(k) && !req.includes(k);
  const s = sol(g.id, n);
  const cuenta = k => req.includes(k) || k === 'cierre'; const nh = req.filter(k => hecho(n, k)).length;
  const estAct = k => k === 'cierre' ? (s?.estado === 'aprobada' ? 'hecho' : s?.estado === 'pendiente' ? 'pend' : '') : (REQ_BASE(n).includes(k) || k === 'capsulas') && hecho(n, k) ? 'hecho' : '';
  const iAct = acts.findIndex(a => a[0] === S.act); const prev = acts[iAct - 1], next = acts[iAct + 1];
  const guias = [G.guia, G.guia2].filter(Boolean).map(q => primer(q)).join(' y ');
  R.innerHTML = `<div class="envol">
    <nav class="migas" aria-label="Ubicación"><button data-ir="ruta">Mi ruta</button><span aria-hidden="true">/</span><span>${esc(etapa(n))}</span><span aria-hidden="true">/</span><span aria-current="page">${esc(acts[iAct][1])}</span></nav>
    <header class="mov-cab" style="--c:${G.color}"><div><span class="sobre">${esc(etapa(n))}</span><h1>${esc(G.nombre)}</h1><p class="pregunta"><b>Pregunta del movimiento:</b> ${esc(G.pregunta)}</p>
      <p class="fila" style="margin:14px 0 0">${etqG(r.e)}<span class="nivel-chip">Nivel ${esc(NIVELES[r.niv].nombre.toLowerCase())}</span><span class="nivel-chip">· ${G.guia2 ? 'Acompañan' : 'Acompaña'} ${esc(guias)}</span></p></div><div class="foto">${foto(n, false)}</div></header>
    <div class="mov-cuerpo"><nav aria-label="Actividades del movimiento">
      <label class="sel-act" for="selAct">Actividad</label><select id="selAct" class="sel-act" data-fijo="1">${acts.map(([k, t], i) => `<option value="${k}" ${k === S.act ? 'selected' : ''}>${i + 1}. ${esc(t)}${estAct(k) === 'hecho' ? ' (hecha)' : ''}${opcional(k) ? ' (opcional)' : ''}</option>`).join('')}</select>
      <div class="acts-av"><b>${nh} de ${req.length}</b> actividades hechas<div class="barra-av"><i style="width:${pct(nh / req.length)}"></i></div><span>Las de círculo punteado son de consulta: no cuentan para el avance.</span></div>
      <ol class="acts">${acts.map(([k, t, d]) => `<li class="${estAct(k)} ${cuenta(k) ? '' : 'consulta'}"><button data-act="${k}" aria-current="${S.act === k}"><span class="ic" aria-hidden="true"></span><span>${esc(t)}${opcional(k) ? ' <em class="opc">opcional</em>' : !cuenta(k) ? ' <em class="opc cons">consulta</em>' : ''}<small>${esc(d)}</small></span></button></li>`).join('')}</ol></nav>
    <div><div class="hoja" id="hoja"></div>
      <div class="pasos-nav">${prev ? `<button class="btn sec chico" data-act="${prev[0]}">Anterior: ${esc(prev[1])}</button>` : '<span></span>'}${next ? `<button class="btn sec chico" data-act="${next[0]}">Siguiente: ${esc(next[1])}</button>` : ''}</div></div></div></div>`;
  $$('[data-ir]', R).forEach(b => b.onclick = () => ir(b.dataset.ir));
  const irAct = k => { S.act = k; pintarYa(); $('#hoja').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $$('[data-act]', R).forEach(b => b.onclick = () => irAct(b.dataset.act));
  $('#selAct').onchange = e => irAct(e.target.value);
  const hoja = $('#hoja');
  ({ lectura, capsulas, fichas, diag: autodiagnostico, dgrupo: diagGrupo, caso, comprobacion, aportes, cierre })[S.act](hoja, n);
}
function apertura(n) {
  const G = GIROS[n]; const q = G.guia;
  return `<div class="apertura no-imp">${lienzo(q, '', 240, 280)}<div><div class="quien">${esc(EQUIPO[qn(q)][0])}<span>${esc(EQUIPO[qn(q)][1])}</span></div><blockquote>${esc(G.metafora)}</blockquote><p class="ayuda" style="margin:8px 0 0"><b>Al terminar:</b> ${esc(G.promesa)}</p></div></div>`;
}

// --- Documento del movimiento (también se lee desde la Biblioteca) ---
const docNiv = {};
function docHTML(n, nivel) {
  const D = MOV[n].doc; const nv = docNiv[n] || nivel || 'inicial'; const L = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
  return `<article class="doc">
    <p class="resumen-doc">${esc(D.resumen)}</p>
    <section class="objetivos"><h3>Lo que el grupo va a aprender</h3><div class="tabs-niv" role="group" aria-label="Nivel">${ORDEN_NIV.map(k => `<button data-dniv="${n}:${k}" aria-pressed="${k === nv}">${esc(NIVELES[k].nombre)}</button>`).join('')}</div><p class="ayuda">${esc(NIVELES[nv].desc)}</p><ul>${L(D.objetivos[nv])}</ul></section>
    ${D.secciones.map(s => `<section><h3>${esc(s.titulo)}</h3>${s.parrafos.map(p => `<p>${esc(p)}</p>`).join('')}</section>`).join('')}
    <section><h3>Ideas clave</h3><ul>${L(D.claves)}</ul></section>
    <section><h3>Relatos</h3><p class="ayuda">Relatos ilustrativos construidos a partir de situaciones frecuentes en los territorios; no corresponden a una persona o fundación específica. Las historias reales están en las cápsulas.</p>
      ${D.relatos.map(r => `<div class="relato"><span class="rl-et">Relato ilustrativo</span><h4>${esc(r.titulo)}</h4><div class="lugar">${esc(r.lugar)}</div>${r.texto.map(p => `<p>${esc(p)}</p>`).join('')}<p class="preg">${esc(r.pregunta)}</p></div>`).join('')}</section>
    <section><h3>Para conversar en grupo</h3><ol>${L(D.conversar)}</ol></section>
    <section><h3>Para profundizar</h3>${nv !== 'avanzado' ? '<p class="ayuda">Recomendado para grupos de nivel avanzado.</p>' : ''}<ul>${L(D.profundizar)}</ul></section>
    <section class="glosario"><h3>Glosario</h3><dl>${D.glosario.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl></section>
    ${D.recursos?.length ? `<section class="recursos"><h3>Para leer más</h3><ul>${D.recursos.map(([t, u, d]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a><span>${esc(d)}</span></li>`).join('')}</ul></section>` : ''}
  </article>`;
}
function enlazarDoc(root) { $$('[data-dniv]', root).forEach(b => b.onclick = () => { const [n, k] = b.dataset.dniv.split(':'); docNiv[n] = k; pintarYa(); }); }
function lectura(el, n) {
  const saludo = aperturaVista !== n; aperturaVista = n;
  const P = prog(n); const leido = hecho(n, 'lectura');
  el.innerHTML = `${apertura(n)}<h2>Documento del movimiento</h2>${docHTML(n, nivelDe(n, 'lectura'))}
    <div class="marcar">${leido ? `<span class="etq ok">Leído${P.leidoF ? ' el ' + esc(fecha(P.leidoF)) : ''}</span>` : '<button class="btn" id="leido">Marcar como leído</button>'}<button class="btn sec" id="imprimir">Imprimir o guardar en PDF</button></div>`;
  dibujarAvatares(el, saludo); enlazarDoc(el);
  $('#leido') && ($('#leido').onclick = async () => { await guardarProg(n, { leido: true, leidoF: hoy() }); toast('Documento marcado como leído'); });
  $('#imprimir').onclick = () => print();
}

// --- Cápsulas de video ---
function embed(url, titulo) {
  let u; try { u = new URL(url); } catch (e) { return null; } if (u.protocol !== 'https:') return null;
  const h = u.hostname.replace(/^(www|m)\./, ''); let id;
  if (h === 'youtu.be') id = u.pathname.slice(1);
  else if (h === 'youtube.com' || h === 'youtube-nocookie.com') id = u.searchParams.get('v') || (u.pathname.match(/\/(embed|shorts|live)\/([^/?]+)/) || [])[2];
  if (id && /^[\w-]{6,20}$/.test(id)) return `<iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${esc(titulo)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`;
  if (h === 'vimeo.com' || h === 'player.vimeo.com') { const v = u.pathname.match(/(\d{6,})/)?.[1]; if (v) return `<iframe src="https://player.vimeo.com/video/${v}" title="${esc(titulo)}" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`; }
  if (h === 'drive.google.com') { const d = u.pathname.match(/\/file\/d\/([\w-]+)/)?.[1]; if (d) return `<iframe src="https://drive.google.com/file/d/${d}/preview" title="${esc(titulo)}" allow="fullscreen" loading="lazy"></iframe>`; }
  if (/\.(mp4|webm)$/i.test(u.pathname)) return `<video controls preload="metadata" src="${esc(u.href)}"></video>`;
  return null;
}
const tarjetaCapsula = (c, n, marcable) => { const P = prog(n); const visto = P.caps?.[c.id]; const e = embed(c.url, c.titulo);
  return `<article class="capsula">${e ? `<div class="marco">${e}</div>` : ''}<div class="tx"><h3>${esc(c.titulo)}</h3><div class="quien">${esc([c.quien, c.rol, c.org].filter(Boolean).join(' · '))}${c.dur ? ' · ' + esc(c.dur) : ''}</div>${c.desc ? `<p class="desc">${esc(c.desc)}</p>` : ''}
  <p class="fila" style="margin:10px 0 0">${e ? '' : `<a class="btn sec chico" href="${esc(c.url)}" target="_blank" rel="noopener">Abrir el video</a>`}${marcable ? (visto ? `<span class="etq ok">Vista el ${esc(fecha(visto))}</span>` : `<button class="btn sec chico" data-vista="${esc(c.id)}">Marcar como vista</button>`) : ''}</p></div></article>`; };
function capsulas(el, n) {
  const lista = S.capsulas.filter(c => c.giro === n);
  el.innerHTML = `<h2>Cápsulas y relatos</h2><p class="lead">Videos cortos grabados por personas del equipo de TerritoriA y de las Fundaciones Territoriales: experiencias reales, aprendizajes y explicaciones breves.</p>
    ${lista.length ? `<div class="capsulas">${lista.map(c => tarjetaCapsula(c, n, true)).join('')}</div>` : '<div class="vacio">Todavía no hay cápsulas publicadas para este movimiento. El equipo de TerritoriA las está grabando con personas de las Fundaciones Territoriales y las publicará aquí.</div>'}`;
  $$('[data-vista]', el).forEach(b => b.onclick = async () => { const caps = { ...(prog(n).caps || {}), [b.dataset.vista]: hoy() }; await guardarProg(n, { caps }); });
}

// --- Fichas de trabajo ---
function fichas(el, n) {
  const lista = FICHAS[n];
  el.innerHTML = `<h2>Fichas de trabajo</h2><p class="lead">Herramientas para preparar y conducir las sesiones del grupo. Se pueden leer aquí o descargar en PDF para imprimir.</p>
    <div class="fichas">${lista.map(f => `<button class="ficha" data-f="${f.id}"><span class="tp">${esc(f.tipo)} · ${f.min} min</span><strong>${esc(f.titulo)}</strong><span class="p">${esc(FICHA_INFO[f.id]?.para || '')}</span></button>`).join('')}</div>`;
  $$('[data-f]', el).forEach(b => b.onclick = () => abrirFicha(lista.find(f => f.id === b.dataset.f), n));
}
function abrirFicha(f, n) {
  const I = FICHA_INFO[f.id] || {}; const L = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
  $('#dlgBox').innerHTML = `<div class="fa">
    <header class="fa-cab"><div><span class="sobre">${esc(f.tipo)} · ${esc(corto(n))} · ${f.min} minutos</span><h2 style="margin-top:4px">${esc(f.titulo)}</h2>${I.para ? `<p class="ayuda" style="margin:6px 0 0"><b>Para qué:</b> ${esc(I.para)}</p>` : ''}</div><button class="btn sec chico" id="cerrar">Cerrar</button></header>
    <div class="fila" style="margin-bottom:18px"><a class="btn sec chico" href="${f.pdf}" target="_blank" rel="noopener">Abrir el PDF</a><a class="btn sec chico" href="${f.pdf}" download>Descargar</a></div>
    <article class="fa-art">
      ${I.aprender ? `<section><h3>Lo que van a aprender</h3><ul>${L(I.aprender)}</ul></section>` : ''}
      ${I.entender ? `<section><h3>Para entender</h3>${I.entender.map(x => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
      ${I.claves ? `<section><h3>Ideas clave</h3><ul>${L(I.claves)}</ul></section>` : ''}
      ${I.ejemplo ? `<section><h3>Un ejemplo</h3><p>${esc(I.ejemplo)}</p></section>` : ''}
      <section><h3>Cómo hacerlo</h3>${f.cuerpo.map(([a, b]) => `<div class="fa-paso"><b>${esc(a)}</b><p style="margin:2px 0 0">${esc(b)}</p></div>`).join('')}</section>
      ${I.reflexion ? `<section><h3>Para conversar en grupo</h3><ol>${L(I.reflexion)}</ol></section>` : ''}
      ${I.sigue ? `<section><h3>Lo que sigue</h3><ol>${L(I.sigue)}</ol></section>` : ''}
    </article></div>`;
  $('#cerrar').onclick = () => $('#dlg').close();
  $('#dlg').showModal(); $('#dlgBox').scrollTop = 0;
}

// --- Autodiagnóstico (Centro) ---
function autodiagnostico(el) {
  const r = S.diag[S.me] || {};
  el.innerHTML = `<h2>Autodiagnóstico: qué traigo a este equipo</h2><p class="estado pend" style="margin-top:10px">Privado. Sus respuestas solo las lee el equipo de TerritoriA, para acompañar mejor al grupo. El grupo no las ve.</p>
  <form id="fs">${PREGUNTAS_SEMILLA.map(([k, p, a]) => `<label for="d_${k}">${esc(p)}</label><p class="ayuda" style="margin:0 0 6px">${esc(a)}</p><textarea id="d_${k}" maxlength="1200">${esc(r[k] || '')}</textarea>`).join('')}
  <label for="conf">Mi confianza en este equipo: <output id="co">${r.confianza ?? 5}</output> de 10</label><input type="range" id="conf" min="1" max="10" value="${r.confianza ?? 5}">
  <label for="esp">Mi esperanza en este camino: <output id="eo">${r.esperanza ?? 5}</output> de 10</label><input type="range" id="esp" min="1" max="10" value="${r.esperanza ?? 5}">
  <p style="margin-top:18px"><button class="btn" type="submit">${S.diag[S.me] ? 'Actualizar mi autodiagnóstico' : 'Guardar mi autodiagnóstico'}</button></p></form>`;
  $('#conf').oninput = e => $('#co').textContent = e.target.value; $('#esp').oninput = e => $('#eo').textContent = e.target.value;
  $('#fs').onsubmit = async e => { e.preventDefault(); const d = { grupo: S.yo.grupo, nombre: S.yo.nombre, confianza: +$('#conf').value, esperanza: +$('#esp').value, fecha: hoy() }; PREGUNTAS_SEMILLA.forEach(([k]) => d[k] = $('#d_' + k).value.trim().slice(0, 1200)); const ya = !!S.diag[S.me]; await store.set('diagnostico/' + S.me, d); S.diag[S.me] = d; toast(ya ? 'Autodiagnóstico actualizado' : 'Autodiagnóstico guardado'); pintar(); };
}

// --- Consejos del equipo (con su avatar quieto) ---
const tipIdx = {};
function tipsDe(n) { const G = GIROS[n]; return [...G.dice.map((x, i) => ({ t: 'consejo', q: (i % 2 && G.guia2) ? G.guia2 : G.guia, x })), ...CONSEJOS.filter(c => c.m === n || c.m === -1)]; }
function consejo(n) {
  const L = tipsDe(n); if (!L.length) return ''; if (tipIdx[n] == null) tipIdx[n] = Math.floor(Math.random() * L.length); const i = tipIdx[n] % L.length; const t = L[i];
  return `<aside class="consejo no-imp">${lienzo(t.q, '', 240, 280)}<div><span class="t">${esc(TIPOS[t.t].nombre)} · ${esc(EQUIPO[qn(t.q)][0])}</span><p>${esc(t.x)}</p><div class="acc"><button type="button" class="enlace" data-tip="${n}">Otro consejo</button><span>${i + 1} de ${L.length}</span></div></div></aside>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-tip]'); if (!b) return; tipIdx[b.dataset.tip] = (tipIdx[b.dataset.tip] || 0) + 1; pintarYa(); });

// --- Diagnóstico del grupo (El Centro) ---
// Cada persona responde 24 afirmaciones; el grupo ve el promedio y las diferencias; el equipo, un nivel sugerido por movimiento.
function resDiag(gid) {
  const resp = miembrosDe(gid).map(([uid, m]) => m.dgrupo?.r).filter(Boolean);
  const dims = DIMENSIONES.map(d => {
    const vals = resp.flatMap(r => d.ids.map(id => +r[id]).filter(Boolean));
    const dif = d.ids.filter(id => { const v = resp.map(r => +r[id]).filter(Boolean); return v.length > 1 && Math.max(...v) - Math.min(...v) >= 2; });
    return { ...d, prom: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null, dif };
  });
  const porMov = GIROS.map(G => { const ds = dims.filter(d => d.movs.includes(G.n) && d.prom != null); return ds.length ? nivelSugerido(ds.reduce((a, d) => a + d.prom, 0) / ds.length) : null; });
  return { n: resp.length, dims, porMov };
}
const barraDiag = (x, mio) => `<div class="dg-barra" role="img" aria-label="Promedio ${x == null ? 'sin datos' : x.toFixed(1)} de 4"><i style="width:${x == null ? 0 : (x - 1) / 3 * 100}%"></i>${mio != null ? `<b style="left:${(mio - 1) / 3 * 100}%" title="Su respuesta"></b>` : ''}</div>`;
function diagResultados(gid, uid) {
  const D = resDiag(gid); const mio = uid ? (S.miembros[uid]?.dgrupo || (uid === S.me ? S.yo?.dgrupo : null))?.r : null;
  const promMio = d => { if (!mio) return null; const v = d.ids.map(id => +mio[id]).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  return `<div class="dg-res"><p class="ayuda">${plural(D.n, 'persona ha respondido', 'personas han respondido')}. La barra muestra el promedio del grupo de 1 (todavía no) a 4 (sí, y lo podemos mostrar)${mio ? '; la marca, su propia respuesta' : ''}.</p>
    ${D.dims.map(d => `<div class="dg-fila"><div><b>${esc(d.nombre)}</b><span>${d.prom == null ? 'Sin respuestas' : d.prom.toFixed(1) + ' de 4'}${d.dif.length ? ` · <em>${plural(d.dif.length, 'afirmación con respuestas muy distintas', 'afirmaciones con respuestas muy distintas')}</em>` : ''}</span></div>${barraDiag(d.prom, promMio(d))}</div>`).join('')}
    ${D.dims.some(d => d.dif.length) ? `<div class="caja" style="margin-top:16px"><h3>Para conversar en grupo</h3><p class="ayuda" style="margin:6px 0 8px">En estas afirmaciones hay al menos dos puntos de diferencia entre las respuestas. Vale la pena hablar de qué evidencia tiene cada quien.</p><ul>${D.dims.flatMap(d => d.dif.map(id => `<li>${esc(d.items[d.ids.indexOf(id)])}</li>`)).join('')}</ul></div>` : ''}</div>`;
}
function diagGrupo(el, n) {
  const g = miGrupo(); const mio = S.yo?.dgrupo?.r || {};
  const total = DIMENSIONES.reduce((a, d) => a + d.ids.length, 0);
  el.innerHTML = `<h2>Diagnóstico del grupo</h2><p class="lead">Veinticuatro afirmaciones en seis dimensiones. Cada persona responde por su cuenta; el grupo ve el promedio y las diferencias. El equipo de TerritoriA usa los resultados para ajustar el nivel de cada movimiento.</p>
    ${S.yo?.dgrupo ? `<h3 style="margin:18px 0 6px">Resultados del grupo</h3>${diagResultados(g.id, S.me)}<h3 style="margin:28px 0 6px">Sus respuestas</h3><p class="ayuda">Puede cambiarlas cuando quiera.</p>` : ''}
    <form id="fdg">${DIMENSIONES.map(d => `<fieldset class="dg-dim"><legend>${esc(d.nombre)}</legend>${d.items.map((it, j) => { const id = d.ids[j]; return `<div class="dg-item" role="radiogroup" aria-label="${esc(it)}"><p>${esc(it)}</p><div class="esc">${ESCALA.map(([v, l]) => `<label><input type="radio" name="dg_${id}" id="dg_${id}_${v}" value="${v}" ${+mio[id] === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div>`; }).join('')}</fieldset>`).join('')}
    <div class="dg-pie"><span id="dgCuenta" class="ayuda"></span><button class="btn" type="submit">${S.yo?.dgrupo ? 'Actualizar mis respuestas' : 'Guardar y ver resultados'}</button></div><p class="ent-err" id="dgErr" role="alert"></p></form>`;
  const contar = () => { const k = $$('#fdg input:checked').length; $('#dgCuenta').textContent = `${k} de ${total} respondidas`; return k; };
  contar(); $('#fdg').onchange = contar;
  $('#fdg').onsubmit = async e => {
    e.preventDefault(); if (contar() < total) { $('#dgErr').textContent = `Faltan ${total - contar()} afirmaciones por responder.`; const f = DIMENSIONES.flatMap(d => d.ids).find(id => !$(`#fdg input[name="dg_${id}"]:checked`)); f && $(`#dg_${f}_1`)?.closest('.dg-item').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const r = {}; $$('#fdg input:checked').forEach(i => r[i.name.slice(3)] = +i.value);
    await guardarYo({ dgrupo: { r, fecha: hoy() } }); toast('Diagnóstico guardado'); pintarYa(); $('#hoja').scrollIntoView({ block: 'start' });
  };
}

// --- Casos y simulación ---
const VALOR = [['Decisión riesgosa', 'mal'], ['Funciona, con riesgos', 'med'], ['Decisión sólida', 'ok']];
let casoS = null, simS = null;
const pasosSim = (n, nv) => SIM[n].pasos.filter(p => !p.min || ORDEN_NIV.indexOf(nv) >= ORDEN_NIV.indexOf(p.min));
const IND_BAJO = { c: 'La confianza del grupo quedó baja: revisen cómo se toman las decisiones y cómo se tratan los desacuerdos.', p: 'La participación de la comunidad quedó baja: el proceso corre el riesgo de quedarse en el grupo promotor.', r: 'Los recursos y alianzas quedaron bajos: falta diversificar fuentes y cuidar las relaciones con aliados.', l: 'La legitimidad quedó baja: hace falta más transparencia en criterios, decisiones y cuentas.' };
function veredicto(ind) { const v = Object.values(ind); const min = Math.min(...v), prom = v.reduce((a, b) => a + b, 0) / v.length; return min <= 2 ? ['Proceso en riesgo', 'bad'] : prom >= 7 ? ['Proceso sólido', 'ok'] : ['Proceso en construcción', 'warn']; }
const panelInd = (ind, delta = {}) => `<div class="ind-panel">${INDICADORES.map(([k, t]) => `<div class="ind"><span>${t}</span><div class="ind-barra"><i style="width:${ind[k] * 10}%" class="${ind[k] <= 3 ? 'bajo' : ind[k] >= 7 ? 'alto' : ''}"></i></div><b>${ind[k]}${delta[k] ? `<em class="${delta[k] > 0 ? 'sube' : 'baja'}">${delta[k] > 0 ? '+' : ''}${delta[k]}</em>` : ''}</b></div>`).join('')}</div>`;
function caso(el, n) {
  const nv = nivelDe(n, 'caso'); const P = prog(n);
  if (simS && simS.n === n) return jugarSim(el, n);
  if (casoS && casoS.n === n) return jugarCaso(el, n);
  const SM = SIM[n]; const ps = pasosSim(n, nv);
  const item = c => { const h = P.casos?.[c.id]; return `<div class="item-act"><div><h3>${esc(c.titulo)}</h3><p>${esc(c.lugar)} · ${plural(c.pasos.length, 'decisión', 'decisiones')}</p></div><div class="fila">${h ? `<span class="etq ok">Hecho el ${esc(fecha(h.fecha))}</span>` : ''}<button class="btn ${h ? 'sec' : ''} chico" data-caso="${c.id}">${h ? 'Repetir' : 'Empezar'}</button></div></div>`; };
  const otros = ORDEN_NIV.filter(k => k !== nv);
  el.innerHTML = `<div class="dos-col"><div><h2>Casos y simulación</h2><p class="lead">Situaciones que suelen vivir los grupos promotores. Lo ideal es resolverlas en grupo, en una sesión, y conversar las diferencias. Basta con terminar la simulación o uno de los casos para completar la actividad.</p>
    <div class="sim-card"><span class="sobre">Simulación · ${plural(ps.length, 'decisión', 'decisiones')} · nivel ${esc(NIVELES[nv].nombre.toLowerCase())}</span><h3>${esc(SM.titulo)}</h3><p class="ayuda" style="margin:2px 0 8px">${esc(SM.lugar)}</p><p>${esc(SM.intro)}</p>
      <p class="ayuda">Cada decisión mueve cuatro indicadores: ${INDICADORES.map(i => i[1].toLowerCase()).join(', ')}. Al final verán en qué estado queda el proceso.</p>
      ${P.sim?.fin ? `<p style="margin:8px 0 0"><span class="etq ${veredicto(P.sim.ind)[1]}">Última partida: ${veredicto(P.sim.ind)[0]}</span> <span class="ayuda">${esc(fecha(P.sim.fecha))}</span></p>` : ''}
      <p style="margin:14px 0 0"><button class="btn" id="simEmp">${P.sim?.fin ? 'Jugar de nuevo' : 'Empezar la simulación'}</button></p></div>
    <h3 style="margin:26px 0 10px">Casos de nivel ${esc(NIVELES[nv].nombre.toLowerCase())}</h3><div class="lista-act">${MOV[n].casos[nv].map(item).join('')}</div>
    <details style="margin-top:22px"><summary class="enlace" style="cursor:pointer">Ver casos de otros niveles</summary>${otros.map(k => `<h3 style="margin:16px 0 10px">Nivel ${esc(NIVELES[k].nombre.toLowerCase())}</h3><div class="lista-act">${MOV[n].casos[k].map(item).join('')}</div>`).join('')}</details></div>
    <div>${consejo(n)}</div></div>`;
  $('#simEmp').onclick = () => { simS = { n, nv, pasos: ps, i: 0, ind: { c: 5, p: 5, r: 5, l: 5 }, elec: [], orden: ps.map(p => azar(p.ops.map((_, i) => i))) }; pintarYa(); $('#hoja').scrollIntoView({ block: 'start' }); };
  $$('[data-caso]', el).forEach(b => b.onclick = () => { const c = ORDEN_NIV.flatMap(k => MOV[n].casos[k]).find(x => x.id === b.dataset.caso); casoS = { n, c, paso: 0, elec: [], orden: c.pasos.map(p => azar(p.ops.map((_, i) => i))) }; pintarYa(); });
}
function jugarSim(el, n) {
  const z = simS; const SM = SIM[n];
  if (z.i >= z.pasos.length) {
    const [vd, cl] = veredicto(z.ind); const bajos = INDICADORES.filter(([k]) => z.ind[k] <= 3);
    el.innerHTML = `<h2>${esc(SM.titulo)}: resultado</h2><div class="estado ${cl === 'ok' ? 'ok' : cl === 'bad' ? 'ref' : 'pend'}" style="font-size:17px"><b>${vd}.</b> ${cl === 'ok' ? 'Las decisiones sostuvieron la confianza, la participación, los recursos y la legitimidad.' : cl === 'bad' ? 'Al menos un indicador quedó en un punto crítico.' : 'El proceso avanza, pero hay frentes por fortalecer.'}</div>
      ${panelInd(z.ind)}
      ${bajos.length ? `<ul class="ind-notas">${bajos.map(([k]) => `<li>${IND_BAJO[k]}</li>`).join('')}</ul>` : ''}
      <h3 style="margin:22px 0 8px">Sus decisiones</h3><ol class="sim-hist">${z.pasos.map((p, i) => { const o = p.ops[z.elec[i]]; return `<li><p>${esc(p.sit)}</p><b>${esc(o[0])}</b><span class="ayuda"> · ${INDICADORES.filter(([k]) => o[1][k]).map(([k, t]) => `${t.split(' ')[0]} ${o[1][k] > 0 ? '+' : ''}${o[1][k]}`).join(', ') || 'sin cambios'}</span></li>`; }).join('')}</ol>
      <div class="caja" style="margin-top:16px"><h3>Para conversar</h3><p style="margin-top:6px">¿Qué decisión cambiarían si la volvieran a jugar? ¿Cuál de estas situaciones ya han vivido en su territorio?</p>
      <label for="simRefl">Reflexión del grupo (opcional)</label><textarea id="simRefl" maxlength="1500" placeholder="Si la escriben, queda como aporte del movimiento y el equipo la lee."></textarea>
      <p class="fila" style="margin-top:12px"><button class="btn" id="simFin">Terminar</button><button class="btn sec" id="simOtra">Jugar de nuevo</button></p></div>`;
    const guardar = async () => { if (z.guardado) return; z.guardado = true; await guardarProg(n, { sim: { fin: true, fecha: hoy(), ind: z.ind, nivel: z.nv, partidas: (prog(n).sim?.partidas || 0) + 1 } }); };
    $('#simFin').onclick = async () => { await guardar(); const t = $('#simRefl').value.trim(); if (t) await nuevoAporte(n, 'Reflexión del caso', `${SM.titulo}: ${t}`, []); simS = null; toast('Simulación registrada'); pintar(); };
    $('#simOtra').onclick = async () => { await guardar(); simS = { ...z, i: 0, ind: { c: 5, p: 5, r: 5, l: 5 }, elec: [], guardado: false, orden: z.pasos.map(p => azar(p.ops.map((_, i) => i))) }; pintarYa(); };
    return;
  }
  const p = z.pasos[z.i]; const el2 = z.elec[z.i]; const o = el2 != null ? p.ops[el2] : null;
  el.innerHTML = `<div class="sim"><div class="sim-top"><div><span class="sobre">${esc(SM.titulo)} · decisión ${z.i + 1} de ${z.pasos.length}</span>${z.i === 0 ? `<p style="margin:6px 0 0">${esc(SM.intro)}</p>` : ''}</div><button class="enlace" id="simSalir">Salir</button></div>
    ${panelInd(z.ind, o ? o[1] : {})}
    <h3 class="sit">${esc(p.sit)}${p.min ? ` <span class="etq warn">Complicación de nivel ${esc(NIVELES[p.min].nombre.toLowerCase())}</span>` : ''}</h3>
    <ul class="opciones">${z.orden[z.i].map((i, k) => `<li><button data-sop="${i}" ${o ? 'disabled' : ''} class="${o && i === el2 ? 'elegida' : ''}" aria-pressed="${i === el2}"><span class="let">${'ABC'[k]}</span><span>${esc(p.ops[i][0])}</span></button></li>`).join('')}</ul>
    ${o ? `<div class="retro med"><b>Qué pasa:</b> ${esc(o[2])}</div><p><button class="btn" id="simSig">${z.i + 1 < z.pasos.length ? 'Siguiente decisión' : 'Ver el resultado'}</button></p>` : '<p class="ayuda">Discútanlo en grupo antes de elegir.</p>'}</div>`;
  $$('[data-sop]', el).forEach(b => b.onclick = () => { const i = +b.dataset.sop; z.elec[z.i] = i; const ef = p.ops[i][1]; for (const [k] of INDICADORES) z.ind[k] = Math.max(0, Math.min(10, z.ind[k] + (ef[k] || 0))); pintarYa(); });
  $('#simSig') && ($('#simSig').onclick = () => { z.i++; pintarYa(); $('#hoja').scrollIntoView({ block: 'start' }); });
  $('#simSalir').onclick = () => { simS = null; pintarYa(); };
}
function jugarCaso(el, n) {
  const { c } = casoS; const fin = casoS.paso >= c.pasos.length;
  if (fin) {
    el.innerHTML = `<h2>${esc(c.titulo)}</h2><p class="ayuda">${esc(c.lugar)}</p><h3 style="margin:18px 0 10px">Sus decisiones</h3>
      <ol>${c.pasos.map((p, i) => { const o = p.ops[casoS.elec[i]]; const [et, cl] = VALOR[o[1]]; return `<li style="margin-bottom:12px"><p style="margin:0 0 4px">${esc(p.sit)}</p><p style="margin:0"><b>${esc(o[0])}</b> <span class="etq ${cl === 'ok' ? 'ok' : cl === 'med' ? 'warn' : 'bad'}">${et}</span></p></li>`; }).join('')}</ol>
      <div class="caja" style="margin-top:16px"><h3>Para conversar</h3><p style="margin-top:6px">${esc(c.cierre)}</p>
      <label for="refl">Reflexión del grupo (opcional)</label><textarea id="refl" maxlength="1500" placeholder="Lo que el grupo concluyó al conversar el caso. Si la escriben, queda como aporte del movimiento y el equipo la lee."></textarea>
      <p class="fila" style="margin-top:12px"><button class="btn" id="cFin">Terminar el caso</button><button class="btn sec" id="cOtro">Volver a los casos</button></p></div>`;
    const terminar = async guardar => {
      const sol = casoS.elec.filter((x, i) => c.pasos[i].ops[x][1] === 2).length, mal = casoS.elec.filter((x, i) => c.pasos[i].ops[x][1] === 0).length;
      const casos = { ...(prog(n).casos || {}), [c.id]: { fecha: hoy(), sol, mal, de: c.pasos.length } };
      await guardarProg(n, { casos });
      const t = $('#refl')?.value.trim();
      if (guardar && t) await nuevoAporte(n, 'Reflexión del caso', `${c.titulo}: ${t}`, []);
      casoS = null; toast('Caso registrado'); pintar();
    };
    $('#cFin').onclick = () => terminar(true); $('#cOtro').onclick = () => { casoS = null; pintarYa(); };
    return;
  }
  const p = c.pasos[casoS.paso]; const orden = casoS.orden[casoS.paso]; const elegido = casoS.elec[casoS.paso];
  el.innerHTML = `<div class="dos-col"><div><h2>${esc(c.titulo)}</h2><p class="ayuda" style="margin:2px 0 12px">${esc(c.lugar)}</p>${casoS.paso === 0 ? `<p>${esc(c.intro)}</p>` : ''}
    <div class="progreso-q" aria-hidden="true">${c.pasos.map((_, i) => `<i class="${i <= casoS.paso ? 'on' : ''}"></i>`).join('')}</div>
    <p class="ayuda" style="margin:0">Paso ${casoS.paso + 1} de ${c.pasos.length}</p><h3 class="sit">${esc(p.sit)}</h3>
    <ul class="opciones">${orden.map((i, k) => { const o = p.ops[i]; const cls = elegido == null ? '' : i === elegido ? (o[1] === 2 ? 'bien' : o[1] === 0 ? 'mal' : 'elegida') : ''; return `<li><button data-op="${i}" ${elegido != null ? 'disabled' : ''} class="${cls}" aria-pressed="${i === elegido}"><span class="let">${'ABC'[k]}</span><span>${esc(o[0])}</span></button></li>`; }).join('')}</ul>
    ${elegido != null ? (() => { const o = p.ops[elegido]; const [et, cl] = VALOR[o[1]]; return `<div class="retro ${cl}"><b>${et}.</b> ${esc(o[2])}</div><p><button class="btn" id="cSig">${casoS.paso + 1 < c.pasos.length ? 'Siguiente situación' : 'Ver el resumen'}</button></p>`; })() : ''}
    <p style="margin-top:14px"><button class="enlace" id="cSalir">Salir del caso</button></p></div><div>${consejo(n)}</div></div>`;
  $$('[data-op]', el).forEach(b => b.onclick = () => { casoS.elec[casoS.paso] = +b.dataset.op; pintarYa(); });
  $('#cSig') && ($('#cSig').onclick = () => { casoS.paso++; pintarYa(); $('#hoja').scrollIntoView({ block: 'start' }); });
  $('#cSalir').onclick = () => { casoS = null; pintarYa(); };
}

// --- Comprobación de conceptos ---
// Rondas al azar del nivel asignado (8, 10 o 12 preguntas); primero las que la persona no ha respondido bien ni ha visto hace poco.
// Tipos de pregunta: una respuesta, varias correctas u ordenar pasos.
let quizS = null;
function elegirPreguntas(n, nv, N) {
  const pool = MOV[n].quiz[nv]; const P = prog(n); const ok = new Set(P.qok || []); const recientes = new Set((P.qv || []).slice(-N * 2));
  const t1 = azar(pool.filter(q => !ok.has(q.id) && !recientes.has(q.id))), t2 = azar(pool.filter(q => !ok.has(q.id) && recientes.has(q.id))), t3 = azar(pool.filter(q => ok.has(q.id)));
  return [...t1, ...t2, ...t3].slice(0, N);
}
const tipoQ = q => q.t || 'unica';
const AYUDA_Q = { unica: 'Elija una respuesta.', varias: 'Marque todas las que apliquen.', ordenar: 'Ordene de arriba hacia abajo con las flechas.' };
function correctaTxt(q) { return tipoQ(q) === 'varias' ? q.ok.join(' · ') : tipoQ(q) === 'ordenar' ? q.orden.map((x, i) => `${i + 1}. ${x}`).join('  ') : q.ok; }
function comprobacion(el, n) {
  const nv = nivelDe(n, 'comprobacion'); const L = NIVELES[nv]; const P = prog(n); const Q = P.quiz && typeof P.quiz === 'object' ? P.quiz : null;
  if (!quizS || quizS.n !== n) {
    el.innerHTML = `<div class="dos-col"><div><h2>Comprobación de conceptos</h2><p class="lead">${L.nQ} preguntas de nivel ${esc(L.nombre.toLowerCase())}, con explicación en cada respuesta. Hay preguntas de una respuesta, de varias respuestas correctas y de ordenar pasos. Se aprueba con ${L.minQ} correctas; si no, se puede intentar de nuevo con otras preguntas.</p>
      ${Q ? `<div class="estado ${Q.aprobada ? 'ok' : 'pend'}">${Q.aprobada ? 'Aprobada' : 'Aún no aprobada'} · mejor resultado ${Q.mejor} de ${Q.de || L.nQ} · ${plural(Q.intentos || 1, 'intento', 'intentos')}</div>` : ''}
      <p><button class="btn" id="qEmp">${Q ? 'Hacer otra ronda' : 'Empezar'}</button></p>
      <p class="ayuda">Hay ${MOV[n].quiz[nv].length} preguntas en este nivel. En cada ronda aparecen primero las que no ha respondido bien.</p></div><div>${consejo(n)}</div></div>`;
    $('#qEmp').onclick = () => { const qs = elegirPreguntas(n, nv, L.nQ); quizS = { n, nv, N: qs.length, min: Math.min(L.minQ, qs.length), qs, i: 0, sel: null, resp: [], orden: Object.fromEntries(qs.map(q => [q.id, tipoQ(q) === 'unica' ? azar([q.ok, ...q.no]) : tipoQ(q) === 'varias' ? azar([...q.ok, ...q.no]) : azar(q.orden)])) }; pintarYa(); };
    return;
  }
  const z = quizS;
  if (z.i >= z.qs.length) {
    const bien = z.resp.filter(r => r.ok).length; const aprob = bien >= z.min;
    el.innerHTML = `<h2>Resultado</h2><div class="estado ${aprob ? 'ok' : 'pend'}" style="font-size:17px"><b>${bien} de ${z.qs.length}</b> respuestas correctas. ${aprob ? 'Comprobación aprobada.' : `Se necesitan ${z.min} para aprobar. Pueden intentarlo de nuevo con otras preguntas.`}</div>
      <h3 style="margin:18px 0 8px">Repaso</h3><ol class="repaso">${z.qs.map((q, i) => `<li><p>${esc(q.q)}</p><p class="ayuda"><b>Respuesta:</b> ${esc(correctaTxt(q))}${z.resp[i].ok ? '' : ' <span class="etq bad">Su respuesta fue otra</span>'}</p></li>`).join('')}</ol>
      <p class="fila"><button class="btn" id="qOtra">Hacer otra ronda</button><button class="btn sec" id="qSalir">Terminar</button></p>`;
    $('#qOtra').onclick = () => { quizS = null; pintarYa(); $('#qEmp')?.click(); };
    $('#qSalir').onclick = () => { quizS = null; pintarYa(); };
    if (!z.guardado) { z.guardado = true; const P2 = prog(n); const prev = P2.quiz && typeof P2.quiz === 'object' ? P2.quiz : {}; const qok = [...new Set([...(P2.qok || []), ...z.qs.filter((q, i) => z.resp[i].ok).map(q => q.id)])]; const qv = [...(P2.qv || []), ...z.qs.map(q => q.id)].slice(-40);
      guardarProg(n, { quiz: { aprobada: !!prev.aprobada || aprob, mejor: Math.max(prev.mejor || 0, bien), de: z.qs.length, intentos: (prev.intentos || 0) + 1, nivel: z.nv, fecha: hoy() }, qok, qv }).catch(e => console.warn(e)); }
    return;
  }
  const q = z.qs[z.i]; const t = tipoQ(q); const ops = z.orden[q.id]; const r = z.resp[z.i];
  if (t === 'varias' && !Array.isArray(z.sel)) z.sel = [];
  let cuerpo = '';
  if (t === 'ordenar') {
    const lista = r ? r.dada : ops;
    cuerpo = `<ol class="ordenar">${lista.map((x, k) => `<li class="${r ? (x === q.orden[k] ? 'bien' : 'mal') : ''}"><span class="num">${k + 1}</span><span class="tx">${esc(x)}</span>${r ? '' : `<span class="flechas"><button type="button" data-sube="${k}" ${k === 0 ? 'disabled' : ''} aria-label="Subir">↑</button><button type="button" data-baja="${k}" ${k === lista.length - 1 ? 'disabled' : ''} aria-label="Bajar">↓</button></span>`}</li>`).join('')}</ol>
      ${r && !r.ok ? `<p class="ayuda"><b>Orden correcto:</b> ${esc(correctaTxt(q))}</p>` : ''}`;
  } else {
    cuerpo = `<ul class="opciones ${t === 'varias' ? 'multi' : ''}">${ops.map((o, k) => {
      let cls = '';
      if (r) { const esOk = t === 'varias' ? q.ok.includes(o) : o === q.ok; const marcada = t === 'varias' ? r.dada.includes(o) : o === r.dada; cls = esOk ? (marcada ? 'bien' : 'falto') : marcada ? 'mal' : ''; }
      const pres = t === 'varias' ? z.sel.includes(k) : z.sel === k;
      return `<li><button data-qo="${k}" ${r ? 'disabled' : ''} class="${cls}" aria-pressed="${!r && pres}"><span class="let">${t === 'varias' ? (pres || (r && r.dada.includes(o)) ? '✓' : '') : 'ABCD'[k]}</span><span>${esc(o)}</span></button></li>`; }).join('')}</ul>`;
  }
  const listo = t === 'varias' ? z.sel.length > 0 : t === 'ordenar' ? true : z.sel != null;
  el.innerHTML = `<div class="dos-col"><div><h2>Comprobación de conceptos</h2><div class="progreso-q" aria-hidden="true">${z.qs.map((_, i) => `<i class="${i < z.i ? (z.resp[i]?.ok ? 'on' : 'off') : i === z.i ? 'on act' : ''}"></i>`).join('')}</div><p class="ayuda" style="margin:0">Pregunta ${z.i + 1} de ${z.qs.length} · nivel ${esc(NIVELES[z.nv].nombre.toLowerCase())} · ${AYUDA_Q[t]}</p>
    <h3 class="sit">${esc(q.q)}</h3>${cuerpo}
    ${r ? `<div class="retro ${r.ok ? 'ok' : 'mal'}"><b>${r.ok ? 'Correcto.' : t === 'varias' ? 'No es la combinación correcta.' : t === 'ordenar' ? 'El orden no es el adecuado.' : 'No es la respuesta más adecuada.'}</b> ${esc(q.exp)}</div><p><button class="btn" id="qSig">${z.i + 1 < z.qs.length ? 'Siguiente pregunta' : 'Ver el resultado'}</button></p>`
      : `<p><button class="btn" id="qComp" ${listo ? '' : 'disabled'}>Comprobar</button></p>`}
    <p style="margin-top:14px"><button class="enlace" id="qSalir">Salir de la comprobación</button></p></div><div>${consejo(n)}</div></div>`;
  $$('[data-qo]', el).forEach(b => b.onclick = () => { const k = +b.dataset.qo; if (t === 'varias') z.sel = z.sel.includes(k) ? z.sel.filter(x => x !== k) : [...z.sel, k]; else z.sel = k; pintarYa(); });
  const mover = (k, d) => { const a = z.orden[q.id]; [a[k], a[k + d]] = [a[k + d], a[k]]; pintarYa(); };
  $$('[data-sube]', el).forEach(b => b.onclick = () => mover(+b.dataset.sube, -1));
  $$('[data-baja]', el).forEach(b => b.onclick = () => mover(+b.dataset.baja, 1));
  $('#qComp') && ($('#qComp').onclick = () => {
    if (t === 'unica') { const dada = ops[z.sel]; z.resp[z.i] = { dada, ok: dada === q.ok }; }
    else if (t === 'varias') { const dada = z.sel.map(k => ops[k]); z.resp[z.i] = { dada, ok: dada.length === q.ok.length && dada.every(x => q.ok.includes(x)) }; }
    else { const dada = [...ops]; z.resp[z.i] = { dada, ok: dada.every((x, k) => x === q.orden[k]) }; }
    pintarYa();
  });
  $('#qSig') && ($('#qSig').onclick = () => { z.i++; z.sel = null; pintarYa(); $('#hoja').scrollIntoView({ block: 'start' }); });
  $('#qSalir').onclick = () => { quizS = null; pintarYa(); };
}

// --- Aportes y evidencias ---
const TIPOS_AP = ['Reflexión', 'Evidencia de trabajo', 'Aprendizaje', 'Pregunta para el equipo', 'Idea para el territorio'];
const MAX_ARCH = 5, MAX_MB = 15;
let pendientes = [], subiendo = false, errArch = '';
const tam = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const chipArchivo = (a, abrir) => abrir ? `<button type="button" class="archivo" data-arch="${esc(a.ruta)}" title="Abrir ${esc(a.nombre)}">${ICO.archivo}${esc(a.nombre)} <span class="ayuda">${tam(a.tam || 0)}</span></button>` : `<span class="archivo">${ICO.archivo}${esc(a.nombre)} <span class="ayuda">${tam(a.tam || 0)}</span></span>`;
async function nuevoAporte(n, tipo, texto, archivos) {
  const g = miGrupo(); const mine = JSON.parse(JSON.stringify(itemsDe(S.me)));
  mine.push({ giro: n, grupo: g.id, tipo, texto: texto.slice(0, 2000), archivos, fecha: hoy(), ts: Date.now() });
  await store.set('aportes/' + S.me, { items: mine.slice(-300) });
}
async function comprimir(f) {
  if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size < 900 * 1024) return f;
  try { const img = await createImageBitmap(f); const k = Math.min(1, 1800 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.84)); return b && b.size < f.size ? new File([b], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f; } catch (e) { return f; }
}
function aportes(el, n) {
  const g = miGrupo(); const lista = aportesTodos().filter(a => a.grupo === g.id && a.giro === n).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const puedeArch = !!S.sb;
  el.innerHTML = `<div class="dos-col"><div><h2>Aportes y evidencias</h2><p class="lead">Lo que compartan aquí lo leen su grupo y el equipo de TerritoriA. Pueden escribir reflexiones o preguntas y adjuntar evidencias del trabajo: actas, fotos, mapas, documentos.</p>
    <form id="fa" class="caja"><label for="tipo" style="margin-top:0">Tipo de aporte</label><select id="tipo">${TIPOS_AP.map(t => `<option>${t}</option>`).join('')}</select>
    <label for="txt">Descripción</label><textarea id="txt" maxlength="2000" placeholder="Por ejemplo: acta de la sesión de historias de vida, con los acuerdos del grupo sobre cómo tomar decisiones."></textarea>
    ${puedeArch ? `<label for="fArch">Archivos (opcional)</label><div class="subida"><input type="file" id="fArch" multiple accept="image/jpeg,image/png,image/webp,.heic,.heif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.mp3,.m4a,.aac,.wav,.ogg,.opus,.mp4,.mov"><p class="ayuda" style="margin:6px 0 0">Hasta ${MAX_ARCH} archivos de máximo ${MAX_MB} MB cada uno: documentos, fotos, audios o videos cortos. Las fotos se reducen automáticamente. Solo el equipo de TerritoriA puede abrir los archivos.</p>${pendientes.length ? `<ul>${pendientes.map((f, i) => `<li>${ICO.archivo}<span>${esc(f.name)} · ${tam(f.size)}</span><button type="button" class="enlace" data-quitar="${i}">Quitar</button></li>`).join('')}</ul>` : ''}</div>`
      : '<p class="ayuda" style="margin-top:12px">Adjuntar archivos está disponible en la versión en línea de la plataforma.</p>'}
    <p style="margin-top:16px"><button class="btn" type="submit" ${subiendo ? 'disabled' : ''}>${subiendo ? 'Enviando…' : 'Publicar aporte'}</button></p><p class="ent-err" id="aErr" role="alert">${esc(errArch)}</p></form>
    <h3 style="margin:28px 0 0">Aportes del grupo en este movimiento</h3>
    <div class="feed">${lista.length ? lista.map(a => `<article class="ap"><div class="m"><span class="etq">${esc(a.tipo)}</span><b>${esc(nombreDe(a.uid))}</b><span>${esc(fecha(a.fecha))}</span></div><div class="tx">${esc(a.texto)}</div>${a.archivos?.length ? `<div class="archivos">${a.archivos.map(x => chipArchivo(x, false)).join('')}</div>` : ''}${retroDe(a.key).map(notaEq).join('')}</article>`).join('') : '<div class="vacio">Todavía no hay aportes del grupo en este movimiento.</div>'}</div></div>
    <div>${consejo(n)}</div></div>`;
  $('#fArch') && ($('#fArch').onchange = e => { errArch = ''; for (const f of e.target.files) { if (pendientes.length >= MAX_ARCH) { errArch = `Máximo ${MAX_ARCH} archivos por aporte.`; break; } if (!TIPOS_PERMITIDOS.has(tipoDe(f))) { errArch = `«${f.name}» no tiene un formato admitido. Se aceptan PDF, Word, Excel, PowerPoint, texto, fotos (JPG, PNG, WEBP, HEIC), audio y video MP4 o MOV.`; continue; } if (f.size > MAX_MB * 1048576 && !/^image\//.test(f.type)) { errArch = `«${f.name}» pesa más de ${MAX_MB} MB.`; continue; } pendientes.push(f); } e.target.value = ''; pintarYa(); });
  $$('[data-quitar]', el).forEach(b => b.onclick = () => { pendientes.splice(+b.dataset.quitar, 1); errArch = ''; pintarYa(); });
  $('#fa').onsubmit = async e => {
    e.preventDefault(); const err = $('#aErr'); const texto = $('#txt').value.trim();
    if (!texto && !pendientes.length) { err.textContent = 'Escriba una descripción o adjunte al menos un archivo.'; $('#txt').focus(); return; }
    if (subiendo) return; subiendo = true; errArch = ''; const tipo = $('#tipo').value; pintarYa();
    try {
      const archivos = [];
      for (const f0 of pendientes) { const f = await comprimir(f0); if (f.size > MAX_MB * 1048576) throw new Error(`«${f.name}» pesa más de ${MAX_MB} MB.`); archivos.push(await S.sb.subir(f)); }
      await nuevoAporte(n, tipo, texto || 'Evidencia adjunta', archivos);
      pendientes = []; const t = $('#txt'); if (t) t.value = ''; toast(archivos.length ? `Aporte publicado con ${plural(archivos.length, 'archivo', 'archivos')}` : 'Aporte publicado');
    } catch (x) { console.warn(x); subiendo = false; errArch = 'No se pudo enviar el aporte: ' + (x.message && x.message.startsWith('«') ? x.message : /mime|tipo/i.test(x.message || '') ? 'uno de los archivos no tiene un formato admitido.' : /exceed|size|grande/i.test(x.message || '') ? 'uno de los archivos es demasiado pesado.' : /límite/i.test(x.message || '') ? x.message : 'revise la conexión e intente de nuevo.'); pintarYa(); return; }
    subiendo = false; pintarYa();
  };
}

// --- Cierre del movimiento ---
function cierre(el, n) {
  const G = GIROS[n]; const g = miGrupo(); const s = sol(g.id, n);
  const reqs = REQ(n).map(k => [ACTS(n).find(a => a[0] === k)[1], hecho(n, k)]);
  const listo = reqs.every(r => r[1]); const rv = retroDe('cierre:' + n);
  const est = !s ? '' : s.estado === 'aprobada' ? `<div class="estado ok">Cierre aprobado por el equipo de TerritoriA el ${esc(fecha(s.fechaRev))}.${s.nota ? ' «' + esc(s.nota) + '»' : ''}</div>`
    : s.estado === 'reforzar' ? `<div class="estado ref">El equipo pidió reforzar este movimiento${s.nota ? ': «' + esc(s.nota) + '»' : '.'} Ajusten lo necesario y vuelvan a enviar.</div>`
    : `<div class="estado pend">Solicitud enviada el ${esc(fecha(s.fecha))}. El equipo de TerritoriA la está revisando.</div>`;
  el.innerHTML = `<h2>Cierre del movimiento</h2><p class="lead">El paso al siguiente movimiento no es automático. El equipo de TerritoriA revisa con el grupo lo que hizo y aprueba el cierre o pide reforzar algún punto.</p>${est}${rv.map(notaEq).join('')}
    <div class="caja" style="margin-top:16px"><h3>Su parte</h3><p class="ayuda" style="margin:4px 0 8px">Son sus actividades en este movimiento. Cuando estén todas, puede enviar el cierre en nombre del grupo.</p><ul class="req">${reqs.map(r => `<li class="${r[1] ? 'si' : ''}">${esc(r[0])}${r[1] ? '' : ' <span class="falta">Falta</span>'}</li>`).join('')}</ul>
    <form id="fp"><h3 style="margin-top:8px">Lo que el grupo debe tener</h3>${G.criterio.map((c, i) => `<label class="check"><input type="checkbox" id="cr${i}" ${s?.criterios?.[i] ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}
    <label for="ev">Comentarios o evidencias para el equipo</label><textarea id="ev" maxlength="2000" placeholder="Qué hizo el grupo, dónde están los documentos, qué quieren conversar en la revisión.">${esc(s?.evidencias || '')}</textarea>
    <p class="ayuda">Los documentos y fotos se adjuntan en «Aportes y evidencias».</p>
    <p style="margin-top:14px"><button class="btn ok" type="submit" ${listo && s?.estado !== 'aprobada' ? '' : 'disabled'}>${s && s.estado !== 'aprobada' ? 'Actualizar la solicitud' : 'Enviar a revisión'}</button></p>${listo ? '' : '<p class="ayuda">Complete su parte para poder enviar la solicitud.</p>'}</form></div>`;
  $('#fp').onsubmit = async e => { e.preventDefault(); await store.set(`solicitudes/${g.id}_${n}`, { grupo: g.id, giro: n, criterios: G.criterio.map((_, i) => $('#cr' + i).checked), evidencias: $('#ev').value.trim().slice(0, 2000), por: S.me, fecha: hoy(), ts: Date.now(), estado: 'pendiente' }); toast('Solicitud enviada al equipo de TerritoriA'); };
}

// ================= Biblioteca =================
const BTABS = [['documentos', 'Documentos'], ['fichas', 'Fichas de trabajo'], ['capsulas', 'Cápsulas'], ['red', 'Red y referentes'], ['glosario', 'Glosario'], ['ruta', 'Cómo funciona la ruta']];
function comoFunciona() {
  const g = miGrupo(); const orden = ordenDe(g?.id);
  return `<p class="lead">La ruta tiene un centro y cuatro movimientos. El equipo de TerritoriA la ajusta para cada grupo: el orden de los movimientos, cuáles se abren, cuáles se convalidan y el nivel de cada actividad.</p>
    <section class="sec-b"><h2>Los movimientos${g ? ' en el orden de su grupo' : ''}</h2><ol class="mov-mini">${orden.map(n => `<li style="--c:${GIROS[n].color}"><b>${esc(etapa(n))}</b><span>${esc(GIROS[n].pregunta)}</span></li>`).join('')}</ol>
      <p class="ayuda">Si el equipo cambia el orden para su grupo, cambia el número, pero cada movimiento conserva su nombre y su contenido.</p></section>
    <section class="sec-b"><h2>Los tres niveles</h2><p class="ayuda">El nivel no cambia el tema; cambia la profundidad. Se elige para todo el grupo, se puede ajustar por movimiento y, si hace falta, por actividad.</p>
      <div class="niveles">${ORDEN_NIV.map(k => { const L = NIVELES[k]; return `<article class="nivel"><h3>${esc(L.nombre)}</h3><p class="para">${esc(L.para)}</p><dl><dt>Documento</dt><dd>${esc(L.lectura)}</dd><dt>Casos y simulación</dt><dd>${esc(L.caso)}</dd><dt>Comprobación</dt><dd>${esc(L.comprobacion)}</dd></dl></article>`; }).join('')}</div></section>
    <section class="sec-b"><h2>Estado de cada movimiento</h2><dl class="glosario caja"><dt>Abierto</dt><dd>El grupo trabaja en él. Puede haber varios abiertos a la vez.</dd><dt>Completado</dt><dd>El grupo terminó sus actividades y el equipo aprobó el cierre.</dd><dt>Convalidado</dt><dd>El grupo ya traía esa experiencia; el equipo lo reconoce sin que tenga que recorrerlo.</dd><dt>Cerrado</dt><dd>Todavía no le corresponde; se puede leer su documento en la biblioteca.</dd><dt>No aplica</dt><dd>No hace parte de la ruta de este grupo.</dd></dl></section>
    <section class="sec-b"><h2>Actividades obligatorias y opcionales</h2><p>Para cerrar un movimiento, cada persona completa el documento, los casos o la simulación, la comprobación y al menos un aporte. En El Centro también el diagnóstico del grupo y el autodiagnóstico personal. El equipo puede volver opcional alguna actividad para un grupo; en ese caso aparece marcada como «opcional».</p></section>`;
}
function redHTML() {
  const M = RED.movimiento; const grupos = [...new Set(RED.referentes.map(r => r.grupo))];
  return `<p class="lead">${esc(RED.intro)}</p>
    <section class="caja" style="margin-bottom:18px"><h2 style="font-size:22px">${esc(M.titulo)}</h2>${M.parrafos.map(p => `<p style="margin-top:8px">${esc(p)}</p>`).join('')}
      <div class="dos-listas"><div><h4>Fundaciones Territoriales</h4><div class="nombres">${M.fundaciones.map(f => `<span class="etq">${esc(f)}</span>`).join('')}</div></div><div><h4>Grupos promotores</h4><div class="nombres">${M.grupos.map(f => `<span class="etq">${esc(f)}</span>`).join('')}</div></div></div></section>
    <section class="sec-b"><h2>Ideas que mueven a la filantropía comunitaria</h2><div class="conceptos">${RED.conceptos.map(c => `<div class="concepto"><h3>${esc(c.t)}</h3><p>${esc(c.d)}</p></div>`).join('')}</div></section>
    <section class="sec-b"><h2>Referentes</h2>${grupos.map(gr => `<h3 class="sub-b">${esc(gr)}</h3><div class="red-lista">${RED.referentes.filter(r => r.grupo === gr).map(r => `<div class="caja"><h3>${esc(r.titulo)}</h3><p>${esc(r.texto)}</p><a href="${esc(r.url)}" target="_blank" rel="noopener">Visitar el sitio</a></div>`).join('')}</div>`).join('')}</section>
    <section class="sec-b"><h2>Aliados de TerritoriA</h2><div class="nombres">${RED.aliados.map(a => `<span class="etq">${esc(a)}</span>`).join('')}</div></section>
    <section class="sec-b"><h2>Intercambios</h2><p>${esc(RED.intercambios)}</p><h3 class="sub-b">Cómo prepararse</h3><ul>${RED.preparar.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
}
function biblioteca(R) {
  const t = S.bibTab; let cuerpo = '';
  if (t === 'documentos' && S.bibDoc != null) {
    const n = S.bibDoc; const r = miRuta()[n]; const puede = miGrupo() && accesible(r.e);
    cuerpo = `<button class="btn sec chico volver" id="bVolver">Todos los documentos</button><span class="sobre" style="display:block">${esc(etapa(n))}</span><h2 style="margin:4px 0 14px">${esc(GIROS[n].nombre)}</h2>${docHTML(n, miGrupo() ? nivelDe(n, 'lectura') : 'inicial')}
      <div class="marcar">${puede ? `<button class="btn" data-abrir="${n}">Ir a las actividades del movimiento</button>` : ''}<button class="btn sec" id="imprimir">Imprimir o guardar en PDF</button></div>`;
  } else if (t === 'documentos') {
    cuerpo = `<p class="lead">Un documento por movimiento: conceptos, objetivos de aprendizaje por nivel, relatos, preguntas para el grupo y lecturas recomendadas.</p><div class="docs-lista">${ordenDe(miGrupo()?.id).map(n => GIROS[n]).map(G => `<div class="item-act" style="border-left:4px solid ${G.color}"><div><span class="sobre">${esc(etapa(G.n))}</span><h3>${esc(G.nombre)}</h3><p>${esc(MOV[G.n].doc.resumen.split('. ')[0])}.</p></div><button class="btn sec chico" data-ldoc="${G.n}">Leer</button></div>`).join('')}</div>`;
  } else if (t === 'fichas') {
    cuerpo = ordenDe(miGrupo()?.id).map(n => GIROS[n]).map(G => `<h3 style="margin:22px 0 10px">${esc(etapa(G.n))}</h3><div class="fichas">${FICHAS[G.n].map(f => `<button class="ficha" data-bf="${G.n}:${f.id}"><span class="tp">${esc(f.tipo)} · ${f.min} min</span><strong>${esc(f.titulo)}</strong><span class="p">${esc(FICHA_INFO[f.id]?.para || '')}</span></button>`).join('')}</div>`).join('');
  } else if (t === 'capsulas') {
    cuerpo = S.capsulas.length ? ordenDe(miGrupo()?.id).map(n => GIROS[n]).map(G => { const l = S.capsulas.filter(c => c.giro === G.n); return l.length ? `<h3 style="margin:22px 0 10px">${esc(etapa(G.n))}</h3><div class="capsulas">${l.map(c => tarjetaCapsula(c, G.n, false)).join('')}</div>` : ''; }).join('') : '<div class="vacio">Todavía no hay cápsulas publicadas. El equipo de TerritoriA está grabando relatos con personas del equipo y de las Fundaciones Territoriales.</div>';
  } else if (t === 'red') {
    cuerpo = redHTML();
  } else if (t === 'ruta') {
    cuerpo = comoFunciona();
  } else {
    const m = new Map(); MOV.forEach(M => M.doc.glosario.forEach(([a, b]) => { if (!m.has(a)) m.set(a, b); })); RED.conceptos.forEach(c => { if (!m.has(c.t)) m.set(c.t, c.d); });
    cuerpo = `<dl class="glosario caja">${[...m].sort((a, b) => a[0].localeCompare(b[0], 'es')).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;
  }
  R.innerHTML = `<div class="envol"><h1>Biblioteca</h1><p class="lead" style="margin-top:8px">Documentos, herramientas, videos y referentes para consultar en cualquier momento, sin importar en qué movimiento esté el grupo.</p>
    <div class="tabs" role="tablist">${BTABS.map(([k, l]) => `<button role="tab" aria-selected="${t === k}" data-bt="${k}">${l}</button>`).join('')}</div><div id="bCuerpo">${cuerpo}</div></div>`;
  $$('[data-bt]', R).forEach(b => b.onclick = () => { S.bibTab = b.dataset.bt; S.bibDoc = null; pintarYa(); });
  $$('[data-ldoc]', R).forEach(b => b.onclick = () => { S.bibDoc = +b.dataset.ldoc; pintarYa(); scrollTo({ top: 0 }); });
  $$('[data-bf]', R).forEach(b => b.onclick = () => { const [n, id] = b.dataset.bf.split(':'); abrirFicha(FICHAS[n].find(f => f.id === id), +n); });
  $$('[data-abrir]', R).forEach(b => b.onclick = () => abrirMov(+b.dataset.abrir));
  $('#bVolver') && ($('#bVolver').onclick = () => { S.bibDoc = null; pintarYa(); });
  $('#imprimir') && ($('#imprimir').onclick = () => print());
  enlazarDoc(R);
}

// ================= Panel del equipo =================
// Resumen de grupos, bandeja de revisión (aportes, evidencias y cierres), detalle de cada grupo con su ruta
// personalizada, contenidos (cápsulas y textos), autodiagnósticos privados y herramientas.
let eqTab = 'resumen', eqGrupo = null, eqSub = 'ruta';
const fil = { grupo: '', mov: '', tipo: '', estado: 'sin', q: '' };
const abiertos = new Set(); const subRuta = new Set(); let edMov = 0;
const quienSoy = () => S.email || 'Equipo de TerritoriA';
const rid = () => 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
const revisado = a => !!S.revisados[a.grupo]?.items?.[a.key];
const porRevisar = gid => aportesTodos().filter(a => a.grupo && grupoDe(a.grupo) && (!gid || a.grupo === gid) && !revisado(a));
const cierresPend = gid => Object.values(S.solicitudes).filter(s => s.estado === 'pendiente' && grupoDe(s.grupo) && (!gid || s.grupo === gid));
function ultimaAct(gid) { let t = 0; for (const [uid, m] of miembrosDe(gid)) { t = Math.max(t, m.act || 0); for (const i of itemsDe(uid)) t = Math.max(t, i.ts || 0); } for (const s of Object.values(S.solicitudes)) if (s.grupo === gid) t = Math.max(t, s.ts || 0); return t; }
const haceCuanto = ts => { if (!ts) return 'Sin actividad'; const d = Math.floor((Date.now() - ts) / 864e5); return d <= 0 ? 'Hoy' : d === 1 ? 'Ayer' : 'Hace ' + d + ' días'; };
const bajo = d => d && (d.confianza <= 4 || d.esperanza <= 4);
const celdas = gid => { const R = rutaOrd(gid); return `<span class="celdas" aria-label="${R.map(r => corto(r.n) + ': ' + ESTADOS[r.e]).join(', ')}">${R.map(r => `<i class="${r.e === 'completo' ? 'c2' : r.e === 'convalidado' ? 'cv' : r.e === 'abierto' ? 'c1' : r.e === 'omitido' ? 'co' : ''}" title="${esc(corto(r.n) + ': ' + ESTADOS[r.e])}"></i>`).join('')}</span>`; };
const invitacion = g => `Hola, ${g.nombre}: ya pueden entrar a la ${NOMBRE}, la plataforma de aprendizaje y acompañamiento de TerritoriA.\n\n1. Abran este enlace: ${URL_ESPIRAL}\n2. Escriban el código de su grupo: ${g.codigo}\n3. Pongan su nombre y entren a «Mi ruta».\n\nCualquier duda, escríbanle a ${EQUIPO[qn(g.referente)]?.[0] || 'el equipo de TerritoriA'}.`;

function accesoEquipo(R) {
  if (!S.sb) { R.innerHTML = '<div class="envol"><div class="vacio" style="margin-top:20px">El panel del equipo solo está disponible para quienes pueden editar esta página.</div></div>'; return; }
  const otra = S.email && !S.equipo;
  R.innerHTML = `<div class="envol" style="max-width:640px"><div class="caja" style="margin-top:20px"><h1 style="font-size:30px">Panel del equipo</h1>
    ${otra ? `<p class="lead" style="margin-top:10px">Entró con <b>${esc(S.email)}</b>, que no es una cuenta del equipo de TerritoriA. Use su cuenta de Google que termina en @${esc(DOMINIO)}.</p>`
      : `<p class="lead" style="margin-top:10px">Es solo para el equipo de TerritoriA. Entre con su cuenta de Google que termina en @${esc(DOMINIO)}.</p><p class="ayuda">Los grupos promotores no entran aquí: usan la Espiral con el código de su grupo.</p>`}
    <p class="fila" style="margin-top:18px"><button class="btn" id="btnGoogle">${otra ? 'Entrar con otra cuenta' : 'Entrar con Google'}</button>${otra ? '<button class="btn sec" id="btnSalirEq">Cerrar esa sesión</button>' : ''}</p>
    <p class="ayuda" style="margin-top:14px">¿Busca la Espiral de los grupos? <a class="enlace" href="${esc(URL_ESPIRAL)}">Ábrala aquí</a>.</p>
    <p class="ent-err" id="accErr" role="alert"></p></div></div>`;
  $('#btnGoogle').onclick = async () => { if (!S.sb) return; $('#btnGoogle').disabled = true; try { await S.sb.entrarEquipo(); } catch (e) { console.warn(e); $('#btnGoogle').disabled = false; $('#accErr').textContent = 'No se pudo abrir el inicio de sesión de Google. Intente de nuevo.'; } };
  $('#btnSalirEq') && ($('#btnSalirEq').onclick = () => S.sb.salir());
}
function panel(R) {
  if (!S.equipo) return accesoEquipo(R);
  if (eqTab === 'grupo' && !grupoDe(eqGrupo)) eqTab = 'grupos';
  const nRev = porRevisar().length + cierresPend().length;
  const TABS = [['resumen', 'Resumen'], ['revision', 'Revisión' + (nRev ? ` (${nRev})` : '')], ['grupos', 'Grupos'], ['contenidos', 'Contenidos'], ['diag', 'Autodiagnósticos'], ['herramientas', 'Herramientas']];
  R.innerHTML = `<div class="envol"><div class="pan-cab"><div><span class="sobre">${PANEL ? 'Espiral Regenerativa del Territorio' : 'TerritoriA'}</span><h1>${PANEL ? 'Acompañamiento a los grupos' : 'Panel del equipo'}</h1></div>${S.sb ? `<div class="pan-quien"><span>${esc(S.email || '')}</span><button class="btn sec chico" id="btnSalir">Salir</button></div>` : S.demo ? '<div class="pan-quien"><span>Versión de demostración</span></div>' : ''}</div>
    <div class="tabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" data-et="${k}" aria-selected="${eqTab === k || (eqTab === 'grupo' && k === 'grupos')}">${l}</button>`).join('')}</div><div id="pan"></div></div>`;
  $$('[data-et]', R).forEach(b => b.onclick = () => { eqTab = b.dataset.et; pintarYa(); });
  $('#btnSalir') && ($('#btnSalir').onclick = () => S.sb.salir());
  const P = $('#pan');
  ({ resumen: panResumen, revision: panRevision, grupos: panGrupos, grupo: panGrupo, contenidos: panContenidos, diag: panDiag, herramientas: panHerr })[eqTab](P);
  $$('[data-gr]', P).forEach(b => b.onclick = e => { if (e.target.closest('button[data-edg],button[data-borg]')) return; eqGrupo = b.dataset.gr; eqTab = 'grupo'; eqSub = 'ruta'; pintarYa(); scrollTo({ top: 0 }); });
  $$('[data-edg]', P).forEach(b => b.onclick = () => editarGrupo(grupoDe(b.dataset.edg)));
  $$('[data-borg]', P).forEach(b => b.onclick = () => borrarGrupo(grupoDe(b.dataset.borg)));
  $$('[data-arch]', P).forEach(b => b.onclick = () => abrirArchivo(b.dataset.arch, b));
}
async function abrirArchivo(ruta, b) {
  if (!S.sb) { toast('Los archivos solo se pueden abrir en la versión en línea.'); return; }
  const w = window.open('', '_blank'); b && (b.disabled = true);
  try { const url = await S.sb.urlArchivo(ruta); if (w) w.location = url; else location.href = url; }
  catch (e) { console.warn(e); w?.close(); toast('No se pudo abrir el archivo. Revise que haya entrado con su cuenta del equipo.'); }
  finally { b && (b.disabled = false); }
}

// --- Resumen ---
function panResumen(P) {
  const activos = S.grupos.filter(g => Date.now() - ultimaAct(g.id) < 7 * 864e5).length;
  const personas = Object.values(S.miembros).filter(m => grupoDe(m.grupo)).length;
  const cp = cierresPend();
  P.innerHTML = `<div class="kpis">
    <div class="cifra"><b>${S.grupos.length}</b><span>Grupos</span></div>
    <div class="cifra"><b>${personas}</b><span>Personas en los grupos</span></div>
    <div class="cifra ${porRevisar().length ? 'alerta' : ''}"><b>${porRevisar().length}</b><span>Aportes por revisar</span></div>
    <div class="cifra ${cp.length ? 'alerta' : ''}"><b>${cp.length}</b><span>Cierres por revisar</span></div>
    <div class="cifra"><b>${activos}</b><span>Grupos con actividad en 7 días</span></div></div>
    ${cp.length ? `<div class="siguiente"><div><span>Pendiente</span><b>${plural(cp.length, 'cierre de movimiento espera', 'cierres de movimiento esperan')} su revisión</b></div><button class="btn" data-et2="revision">Ir a revisión</button></div>` : ''}
    <h2 style="margin-bottom:12px">Grupos</h2>
    ${S.grupos.length ? `<div class="tabla-wrap"><table class="t"><thead><tr><th>Grupo</th><th>Acompaña</th><th>Ruta</th><th>Nivel base</th><th class="num">Personas</th><th class="num">Avance</th><th class="num">Por revisar</th><th>Última actividad</th></tr></thead><tbody>
      ${S.grupos.map(g => { const E = S.estados[g.id] || {}; const pr = porRevisar(g.id).length + cierresPend(g.id).length; const al = Object.entries(S.diag).filter(([u, d]) => (d.grupo || S.miembros[u]?.grupo) === g.id && bajo(d)).length;
        return `<tr class="clic" data-gr="${esc(g.id)}" tabindex="0"><td class="nm"><b>${esc(g.nombre)}</b><span>${esc(g.territorio || '')}</span></td><td>${esc(EQUIPO[qn(g.referente)]?.[0] || '—')}</td><td>${celdas(g.id)}</td><td>${esc(NIVELES[E.nivelBase || g.nivelBase || 'inicial'].nombre)}</td><td class="num">${miembrosDe(g.id).length}</td><td class="num">${pct(avanceGrupo(g.id))}</td><td class="num">${pr ? `<span class="etq warn">${pr}</span>` : '0'}${al ? ` <span class="etq bad" title="Autodiagnósticos con confianza o esperanza baja">${al}</span>` : ''}</td><td>${haceCuanto(ultimaAct(g.id))}</td></tr>`; }).join('')}
    </tbody></table></div><p class="ayuda" style="margin-top:10px">Ruta: cada cuadro es un movimiento, en el orden que tiene cada grupo (empieza por El Centro). Verde: completado; verde claro: abierto; azul: convalidado; vacío: cerrado; punteado: no aplica.</p>`
      : `<div class="vacio">Todavía no hay grupos. <button class="enlace" data-et2="grupos">Crear el primer grupo</button></div>`}`;
  $$('[data-et2]', P).forEach(b => b.onclick = () => { eqTab = b.dataset.et2; pintarYa(); });
  $$('tr[data-gr]', P).forEach(tr => tr.onkeydown = e => { if (e.key === 'Enter') tr.click(); });
}

// --- Revisión: aportes, evidencias y cierres ---
const TIPOS_REV = [...TIPOS_AP, 'Reflexión del caso'];
function itemRev(a, conGrupo = true) {
  const rv = revisado(a); const notas = retroDe(a.key); const abierto = abiertos.has(a.key); const m = S.miembros[a.uid];
  return `<details class="rev-item ${rv ? 'revisado' : ''}" data-k="${esc(a.key)}" ${abierto ? 'open' : ''}>
    <summary><span class="nm"><b>${esc(nombreDe(a.uid))}</b><span>${esc(conGrupo ? (grupoDe(a.grupo)?.nombre || '') : (m?.sector || ''))}</span></span>
      <span class="mv-c">${esc(corto(a.giro))} · ${esc(a.tipo)}</span><span class="pre">${esc(a.texto)}</span>
      <span class="fila">${a.archivos?.length ? `<span class="etq info">${plural(a.archivos.length, 'archivo', 'archivos')}</span>` : ''}${notas.length ? `<span class="etq">${plural(notas.length, 'respuesta', 'respuestas')}</span>` : ''}<span class="etq ${rv ? 'ok' : 'warn'}">${rv ? 'Revisado' : 'Sin revisar'}</span><span class="ayuda">${esc(fecha(a.fecha))}</span></span></summary>
    <div class="cuerpo"><div class="tx">${esc(a.texto)}</div>${a.archivos?.length ? `<div class="archivos">${a.archivos.map(x => chipArchivo(x, true)).join('')}</div>` : ''}${notas.map(notaEq).join('')}
      <div class="responder"><label for="rp_${esc(a.key)}" style="margin:8px 0 0">Responder al grupo</label><textarea id="rp_${esc(a.key)}" maxlength="1500" placeholder="El grupo verá esta respuesta debajo del aporte."></textarea>
      <div class="fila"><button class="btn chico" data-resp="${esc(a.key)}">Enviar respuesta</button><button class="btn sec chico" data-rev="${esc(a.key)}">${rv ? 'Quitar marca de revisado' : 'Marcar como revisado'}</button></div></div></div></details>`;
}
function enlazarRev(P, items) {
  const por = Object.fromEntries(items.map(a => [a.key, a]));
  $$('details.rev-item', P).forEach(d => d.ontoggle = () => { d.open ? abiertos.add(d.dataset.k) : abiertos.delete(d.dataset.k); });
  $$('[data-rev]', P).forEach(b => b.onclick = () => marcarRevisado(por[b.dataset.rev], !revisado(por[b.dataset.rev])));
  $$('[data-resp]', P).forEach(b => b.onclick = async () => { const a = por[b.dataset.resp]; const t = $('#rp_' + CSS.escape(a.key)); const tx = t.value.trim(); if (!tx) { t.focus(); return; }
    b.disabled = true; await store.set('retro/' + rid(), { grupo: a.grupo, ref: a.key, mov: a.giro, para: a.uid, texto: tx.slice(0, 1500), por: quienSoy(), fecha: hoy(), ts: Date.now() }); t.value = ''; if (!revisado(a)) await marcarRevisado(a, true, true); toast('Respuesta enviada al grupo'); });
}
async function marcarRevisado(a, v, quieto) {
  const doc = JSON.parse(JSON.stringify(S.revisados[a.grupo] || { items: {} })); delete doc.id; doc.items = doc.items || {};
  if (v) doc.items[a.key] = { por: quienSoy(), fecha: hoy() }; else delete doc.items[a.key];
  S.revisados[a.grupo] = { id: a.grupo, ...doc }; await store.set('revisados/' + a.grupo, doc); if (!quieto) toast(v ? 'Marcado como revisado' : 'Marca quitada');
}
function tarjetaCierre(s) {
  const g = grupoDe(s.grupo); const G = GIROS[s.giro]; const k = s.grupo + '_' + s.giro;
  return `<div class="caja" style="margin-bottom:12px;border-left:4px solid var(--ocre)"><div class="fila" style="justify-content:space-between"><div><span class="sobre">${esc(g?.nombre || '')} · ${esc(etapa(s.giro, s.grupo))}</span><h3 style="margin-top:2px">Solicitud de cierre</h3></div><span class="ayuda">Enviada el ${esc(fecha(s.fecha))} por ${esc(nombreDe(s.por))}</span></div>
    <ul class="req" style="margin-top:10px">${G.criterio.map((c, i) => `<li class="${s.criterios?.[i] ? 'si' : ''}">${esc(c)}</li>`).join('')}</ul>
    ${s.evidencias ? `<p style="white-space:pre-wrap"><b>Comentarios del grupo:</b> ${esc(s.evidencias)}</p>` : ''}
    <label for="nt_${k}">Nota para el grupo</label><input type="text" id="nt_${k}" maxlength="400" placeholder="Lo que el grupo debe saber de esta revisión">
    <div class="fila" style="margin-top:12px"><button class="btn ok chico" data-ap="${k}">Aprobar cierre${s.giro < 4 ? ' y abrir el siguiente movimiento' : ''}</button><button class="btn peligro chico" data-rf="${k}">Pedir reforzar</button><button class="btn sec chico" data-gr="${esc(s.grupo)}">Ver el grupo</button></div></div>`;
}
function enlazarCierres(P) {
  $$('[data-ap]', P).forEach(b => b.onclick = () => resolverCierre(S.solicitudes[b.dataset.ap], 'aprobada', $('#nt_' + CSS.escape(b.dataset.ap)).value.trim()));
  $$('[data-rf]', P).forEach(b => b.onclick = () => { const nota = $('#nt_' + CSS.escape(b.dataset.rf)).value.trim(); if (!nota) { toast('Escriba en la nota qué deben reforzar.'); $('#nt_' + CSS.escape(b.dataset.rf)).focus(); return; } resolverCierre(S.solicitudes[b.dataset.rf], 'reforzar', nota); });
}
async function resolverCierre(s, estado, nota) {
  const { id, ...resto } = s; const gid = s.grupo, n = s.giro;
  await store.set('solicitudes/' + gid + '_' + n, { ...resto, estado, nota: nota || '', fechaRev: hoy(), revisadoPor: quienSoy() });
  if (estado === 'aprobada') { const ruta = rutaObj(gid); ruta[n].e = 'completo'; const o = ordenDe(gid); const sig = o.slice(o.indexOf(n) + 1).find(m => ruta[m].e === 'cerrado'); if (sig != null) ruta[sig].e = 'abierto'; await guardarRuta(gid, ruta); }
  if (nota) await store.set('retro/' + rid(), { grupo: gid, ref: 'cierre:' + n, mov: n, texto: nota, por: quienSoy(), fecha: hoy(), ts: Date.now() });
  toast(estado === 'aprobada' ? 'Cierre aprobado' : 'Se pidió reforzar el movimiento');
}
function filtrar(items) {
  const q = sinTildes(fil.q).toLowerCase();
  return items.filter(a => (!fil.grupo || a.grupo === fil.grupo) && (fil.mov === '' || a.giro === +fil.mov) && (!fil.tipo || a.tipo === fil.tipo) && (fil.estado === 'todos' || (fil.estado === 'sin') !== revisado(a)) && (!q || sinTildes(a.texto + ' ' + nombreDe(a.uid)).toLowerCase().includes(q)));
}
function panRevision(P) {
  const todos = aportesTodos().filter(a => grupoDe(a.grupo)); const items = filtrar(todos).sort((a, b) => (a.grupo === b.grupo ? 0 : (grupoDe(a.grupo)?.nombre || '').localeCompare(grupoDe(b.grupo)?.nombre || '')) || a.giro - b.giro || (b.ts || 0) - (a.ts || 0));
  const cp = cierresPend().filter(s => (!fil.grupo || s.grupo === fil.grupo) && (fil.mov === '' || s.giro === +fil.mov));
  let html = '', gAnt = null, mAnt = null;
  for (const a of items) {
    if (a.grupo !== gAnt) { html += `<h3 style="margin:22px 0 8px">${esc(grupoDe(a.grupo).nombre)}</h3>`; gAnt = a.grupo; mAnt = null; }
    if (a.giro !== mAnt) { html += `<h4 style="margin:12px 0 8px;color:var(--ink2)">${esc(etapa(a.giro, a.grupo))} · ${plural(items.filter(x => x.grupo === a.grupo && x.giro === a.giro).length, 'aporte', 'aportes')}</h4>`; mAnt = a.giro; }
    html += itemRev(a, false);
  }
  P.innerHTML = `<div class="filtros">
    <div><label for="fG">Grupo</label><select id="fG"><option value="">Todos</option>${S.grupos.map(g => `<option value="${esc(g.id)}" ${fil.grupo === g.id ? 'selected' : ''}>${esc(g.nombre)}</option>`).join('')}</select></div>
    <div><label for="fM">Movimiento</label><select id="fM"><option value="">Todos</option>${GIROS.map(G => `<option value="${G.n}" ${fil.mov === String(G.n) ? 'selected' : ''}>${esc(corto(G.n))}</option>`).join('')}</select></div>
    <div><label for="fT">Tipo</label><select id="fT"><option value="">Todos</option>${TIPOS_REV.map(t => `<option ${fil.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    <div><label for="fE">Estado</label><select id="fE">${[['sin', 'Sin revisar'], ['rev', 'Revisados'], ['todos', 'Todos']].map(([k, l]) => `<option value="${k}" ${fil.estado === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div><label for="fQ">Buscar</label><input type="search" id="fQ" value="${esc(fil.q)}" placeholder="Texto o persona" data-fijo="1"></div>
    <div><button class="btn sec chico" id="fLimpiar">Limpiar</button></div></div>
    ${cp.length ? `<h2 style="margin:6px 0 12px">Cierres por revisar</h2>${cp.map(tarjetaCierre).join('')}` : ''}
    <div class="fila" style="justify-content:space-between;margin-top:18px"><h2>Aportes y evidencias</h2><div class="fila"><span class="ayuda">${plural(items.length, 'aporte', 'aportes')}</span>${items.some(a => !revisado(a)) ? '<button class="btn sec chico" id="todosRev">Marcar todos los visibles como revisados</button>' : ''}</div></div>
    <div class="rev">${html || '<div class="vacio" style="margin-top:12px">No hay aportes con estos filtros.</div>'}</div>`;
  const set = (id, k) => $(id).onchange = e => { fil[k] = e.target.value; pintarYa(); };
  set('#fG', 'grupo'); set('#fM', 'mov'); set('#fT', 'tipo'); set('#fE', 'estado');
  let tq; $('#fQ').oninput = e => { clearTimeout(tq); tq = setTimeout(() => { fil.q = e.target.value; pintarYa(); $('#fQ').focus(); }, 300); };
  $('#fLimpiar').onclick = () => { Object.assign(fil, { grupo: '', mov: '', tipo: '', estado: 'sin', q: '' }); pintarYa(); };
  $('#todosRev') && ($('#todosRev').onclick = async () => { const pend = items.filter(a => !revisado(a)); const ok = await confirmar('Marcar como revisados', `Se marcarán ${plural(pend.length, 'aporte', 'aportes')} como revisados.`, 'Marcar', ''); if (!ok) return; const porG = {}; pend.forEach(a => (porG[a.grupo] ||= []).push(a)); for (const [gid, l] of Object.entries(porG)) { const doc = JSON.parse(JSON.stringify(S.revisados[gid] || { items: {} })); delete doc.id; doc.items ||= {}; l.forEach(a => doc.items[a.key] = { por: quienSoy(), fecha: hoy() }); await store.set('revisados/' + gid, doc); } toast('Aportes marcados como revisados'); });
  enlazarRev(P, items); enlazarCierres(P);
}

// --- Grupos ---
const camposGrupo = (p, g = {}) => `<div class="g-form">
  <div><label for="${p}N">Nombre del grupo promotor</label><input type="text" id="${p}N" maxlength="80" value="${esc(g.nombre || '')}" placeholder="Grupo promotor de …"></div>
  <div><label for="${p}T">Territorio</label><input type="text" id="${p}T" maxlength="80" value="${esc(g.territorio || '')}" placeholder="Municipio, subregión o biorregión"></div>
  <div><label for="${p}C">Código del grupo</label><div class="cod-campo"><input type="text" id="${p}C" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(g.codigo || '')}" placeholder="Ej.: CHOCO-2026" aria-describedby="${p}Cm"><button type="button" class="btn sec" id="${p}Sug">Sugerir uno</button></div><p class="cod-msg" id="${p}Cm" aria-live="polite"></p></div>
  <div><label for="${p}R">Acompañante de TerritoriA</label><select id="${p}R"><option value="">Elija a la persona del equipo</option>${QUIENES.map(q => `<option value="${q}" ${g.referente && q === qn(g.referente) ? 'selected' : ''}>${esc(EQUIPO[q][0])}</option>`).join('')}</select><p class="cod-msg">Su nombre aparece en la invitación y en la ruta del grupo.</p></div>
  <div><label for="${p}V">Nivel de partida</label><select id="${p}V">${ORDEN_NIV.map(k => `<option value="${k}" ${(g.nivelBase || 'inicial') === k ? 'selected' : ''}>${esc(NIVELES[k].nombre)}</option>`).join('')}</select><p class="cod-msg">Se puede ajustar después por movimiento y por actividad.</p></div>
</div>`;
function enlazarCamposGrupo(root, p, err, excepto) {
  const q = s => root.querySelector(s); const c = q('#' + p + 'C'), m = q('#' + p + 'Cm');
  const ver = () => { const r = revisarCod(c.value, excepto); m.textContent = r.msg; m.className = 'cod-msg' + (r.ok ? ' si' : r.vacio ? '' : ' no'); return r; };
  c.oninput = ver; c.onblur = () => { c.value = formatoCod(c.value); ver(); };
  q('#' + p + 'Sug').onclick = () => { c.value = nuevoCodigo(q('#' + p + 'T').value || 'GRUPO'); ver(); c.focus(); };
  ver();
  return () => {
    const nombre = q('#' + p + 'N').value.trim(), territorio = q('#' + p + 'T').value.trim(), referente = q('#' + p + 'R').value, nivelBase = q('#' + p + 'V').value; c.value = formatoCod(c.value); const r = ver();
    const falta = !nombre ? ['N', 'Falta el nombre del grupo.'] : !territorio ? ['T', 'Falta el territorio.'] : r.vacio ? ['C', 'Falta el código. Escríbanlo o usen «Sugerir uno». Sin código no se puede crear el grupo.'] : !r.ok ? ['C', r.msg] : !referente ? ['R', 'Elijan quién de TerritoriA acompaña al grupo.'] : null;
    err.textContent = falta ? falta[1] : '';
    if (falta) { q('#' + p + falta[0]).focus(); return null; }
    return { nombre, territorio, referente, codigo: c.value, nivelBase };
  };
}
async function crearGrupo(d) {
  const id = 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e3).toString(36);
  await store.set('grupos/' + id, { nombre: d.nombre, territorio: d.territorio, codigo: formatoCod(d.codigo), referente: d.referente, nivelBase: d.nivelBase || 'inicial', fecha: hoy(), ts: Date.now() });
  await store.set('estado/' + id, { nivel: 0, nivelBase: d.nivelBase || 'inicial', ruta: { 0: { e: 'abierto' }, 1: { e: 'cerrado' }, 2: { e: 'cerrado' }, 3: { e: 'cerrado' }, 4: { e: 'cerrado' } }, orden: [0, 1, 2, 3, 4] });
  return id;
}
function panGrupos(P) {
  P.innerHTML = `<form class="caja" id="fNG" novalidate><h2>Crear un grupo promotor</h2><p class="ayuda" style="margin-top:6px">El equipo crea el código y lo comparte solo con las personas del grupo. Sin código no se puede crear el grupo.</p>${camposGrupo('ng')}
    <p style="margin-top:16px"><button class="btn" type="submit">Crear grupo</button></p><p class="ent-err" id="ngErr" role="alert"></p></form>
    <h2 style="margin:28px 0 12px">Todos los grupos</h2>
    ${S.grupos.length ? `<div class="tabla-wrap"><table class="t"><thead><tr><th>Grupo</th><th>Código</th><th>Acompaña</th><th>Ruta</th><th class="num">Personas</th><th></th></tr></thead><tbody>
      ${S.grupos.map(g => `<tr class="clic" data-gr="${esc(g.id)}"><td class="nm"><b>${esc(g.nombre)}</b><span>${esc(g.territorio || '')}</span></td><td class="cod">${esc(g.codigo || 'Sin código')}</td><td>${esc(EQUIPO[qn(g.referente)]?.[0] || '—')}</td><td>${celdas(g.id)}</td><td class="num">${miembrosDe(g.id).length}</td><td><span class="fila" style="justify-content:flex-end"><button class="btn sec chico" data-edg="${esc(g.id)}">Editar</button><button class="btn peligro chico" data-borg="${esc(g.id)}">Borrar</button></span></td></tr>`).join('')}
    </tbody></table></div>` : '<div class="vacio">Aún no hay grupos.</div>'}`;
  const validar = enlazarCamposGrupo($('#fNG'), 'ng', $('#ngErr'), null);
  $('#fNG').onsubmit = async e => { e.preventDefault(); const d = validar(); if (!d) return; const id = await crearGrupo(d); eqGrupo = id; eqTab = 'grupo'; eqSub = 'ruta'; toast('Grupo creado. Ya pueden compartir el código'); pintarYa(); scrollTo({ top: 0 }); };
}
function editarGrupo(g) {
  if (!g) return;
  $('#dlgBox').innerHTML = `<form class="ed-g" id="fEG" novalidate><h2>Editar el grupo</h2>${camposGrupo('eg', { ...g, nivelBase: S.estados[g.id]?.nivelBase || g.nivelBase })}<p class="ayuda" style="margin-top:12px">Si cambian el código, el anterior deja de servir. Quienes ya entraron siguen en el grupo.</p><div class="fila" style="margin-top:12px"><button class="btn" type="submit">Guardar cambios</button><button class="btn sec" type="button" id="egNo">Cancelar</button></div><p class="ent-err" id="egErr" role="alert"></p></form>`;
  const f = $('#fEG'); const validar = enlazarCamposGrupo(f, 'eg', $('#egErr'), g.id);
  $('#egNo').onclick = () => $('#dlg').close();
  f.onsubmit = async e => { e.preventDefault(); const d = validar(); if (!d) return; const { id, ...r } = g; await store.set('grupos/' + g.id, { ...r, ...d });
    const E = S.estados[g.id]; if ((E?.nivelBase || 'inicial') !== d.nivelBase) { const { id: _i, ...re } = E || {}; await store.set('estado/' + g.id, { ...re, nivelBase: d.nivelBase }); }
    $('#dlg').close(); toast(d.codigo !== g.codigo ? 'Grupo actualizado. Compartan el código nuevo' : 'Grupo actualizado'); };
  $('#dlg').showModal(); $('#egN').focus();
}
async function borrarGrupo(g) {
  if (!g) return;
  const ms = miembrosDe(g.id); const n = ms.length;
  const r = await confirmar('¿Borrar este grupo?', `Se borra «${esc(g.nombre)}» con su código <b style="white-space:nowrap">${esc(g.codigo || '')}</b>, su ruta, sus cierres y los mensajes del equipo. No se puede deshacer.${n ? (n === 1 ? ' Si no marca la casilla, la persona que ya entró queda sin grupo y conserva lo que escribió.' : ` Si no marca la casilla, las ${n} personas que ya entraron quedan sin grupo y conservan lo que escribieron.`) : ''}`, 'Sí, borrar el grupo', 'peligro lleno', n ? `Borrar también ${n === 1 ? 'a la persona' : 'a las ' + n + ' personas'} del grupo con su avance, aportes y autodiagnóstico` : null);
  if (!r) return;
  const rutas = ['grupos/' + g.id, 'estado/' + g.id, 'revisados/' + g.id, ...Object.keys(S.solicitudes).filter(k => S.solicitudes[k].grupo === g.id).map(k => 'solicitudes/' + k), ...Object.keys(S.retro).filter(k => S.retro[k].grupo === g.id).map(k => 'retro/' + k)];
  if (r === 2) for (const [uid] of ms) rutas.push('miembros/' + uid, 'aportes/' + uid, 'diagnostico/' + uid);
  let mal = 0; for (const x of rutas) { try { await store.del(x); } catch (e) { mal++; console.warn('borrar', x, e); } }
  if (eqGrupo === g.id) eqTab = 'grupos';
  toast(mal ? `Grupo borrado, pero ${mal} registros no se pudieron borrar` : 'Grupo borrado'); pintar();
}

// --- Ruta personalizada de un grupo ---
// El equipo define el orden de los movimientos, su estado, su nivel y, si quiere, el nivel y la obligatoriedad de cada actividad.
function rutaObj(gid) { return Object.fromEntries(rutaDe(gid).map(r => [r.n, { e: r.e, niv: r.niv, acts: { ...r.acts }, opc: [...(r.opc || [])] }])); }
async function guardarRuta(gid, ruta, extra = {}) {
  const E = S.estados[gid] || {}; const { id, ...resto } = E;
  const orden = extra.orden || ordenDe(gid);
  const abierto = orden.find(n => ruta[n].e === 'abierto');
  const todo = Object.values(ruta).every(r => r.e !== 'abierto' && r.e !== 'cerrado');
  const doc = { ...resto, ...extra, ruta, orden, nivel: abierto ?? (todo ? 5 : 0) };
  S.estados[gid] = { id: gid, ...doc }; await store.set('estado/' + gid, doc);
}
// Qué cambia el nivel en cada actividad, dicho para quien arma la ruta
const AJUSTES = [
  ['lectura', 'Documento', 'Cambia los objetivos de aprendizaje que ve el grupo y el énfasis de las lecturas.'],
  ['caso', 'Casos y simulación', 'Cambia qué casos se proponen y cuántas complicaciones trae la simulación.'],
  ['comprobacion', 'Comprobación', 'Cambia el banco de preguntas, cuántas hay por ronda y cuántas hacen falta para aprobar.'],
];
const ACTS_OPC = n => REQ_BASE(n).map(k => [k, ACTS(n).find(a => a[0] === k)[1]]);
const segNivel = (attr, val, extra = '') => `<div class="seg" role="group">${ORDEN_NIV.map(k => `<button type="button" ${attr}="${k}" ${extra} aria-pressed="${val === k}">${esc(NIVELES[k].nombre)}</button>`).join('')}</div>`;
function panRuta(P, g) {
  const E = S.estados[g.id] || {}; const base = E.nivelBase || g.nivelBase || 'inicial';
  const orden = ordenDe(g.id); const R = rutaDe(g.id); const ms = miembrosDe(g.id); const D = resDiag(g.id);
  const enCurso = orden.find(n => R[n].e === 'abierto');
  P.innerHTML = `
    <details class="caja ayuda-niveles"><summary>Qué significa cada nivel y qué cambia</summary><div class="niveles">${ORDEN_NIV.map(k => { const L = NIVELES[k]; return `<article class="nivel"><h3>${esc(L.nombre)}</h3><p class="para">${esc(L.para)}</p><dl><dt>Documento</dt><dd>${esc(L.lectura)}</dd><dt>Casos y simulación</dt><dd>${esc(L.caso)}</dd><dt>Comprobación</dt><dd>${esc(L.comprobacion)}</dd></dl></article>`; }).join('')}</div>
      <p class="ayuda" style="margin-top:12px">El tema de cada movimiento es el mismo en los tres niveles; cambia la profundidad. Primero se elige el nivel de partida del grupo; luego se puede ajustar cada movimiento y, si hace falta, cada actividad.</p></details>
    <div class="ruta-ctrl">
      <div class="ctrl"><span class="lbl">Nivel de partida del grupo</span>${segNivel('data-base', base)}<p class="ayuda">${esc(NIVELES[base].para)}</p><button class="enlace" id="nivTodos">Aplicar este nivel a todos los movimientos</button></div>
      <div class="ctrl"><label class="lbl" for="ubMov">Ubicar al grupo en</label><div class="fila"><select id="ubMov">${orden.map(n => `<option value="${n}" ${enCurso === n ? 'selected' : ''}>${esc(etapa(n, g.id))}</option>`).join('')}</select><button class="btn chico" id="ubicar">Ubicar aquí</button></div><p class="ayuda">Abre ese movimiento, marca como completados los anteriores y cierra los siguientes, según el orden de abajo. Sirve para adelantar o devolver al grupo; lo convalidado y lo que no aplica se mantiene.</p></div>
      ${D.n ? `<div class="ctrl"><span class="lbl">Diagnóstico del grupo (${plural(D.n, 'respuesta', 'respuestas')})</span><p class="ayuda">Nivel sugerido por movimiento: ${orden.map(n => `${esc(corto(n))}: <b>${D.porMov[n] ? esc(NIVELES[D.porMov[n]].nombre.toLowerCase()) : 'sin datos'}</b>`).join(' · ')}</p><button class="btn sec chico" id="aplicarDiag">Aplicar los niveles sugeridos</button></div>` : `<div class="ctrl"><span class="lbl">Diagnóstico del grupo</span><p class="ayuda">Cuando el grupo responda el diagnóstico en El Centro, aquí aparecerá un nivel sugerido para cada movimiento.</p></div>`}
    </div>
    <h3 style="margin:22px 0 4px">Orden y ajustes de cada movimiento</h3><p class="ayuda" style="margin:0 0 12px">Use las flechas para cambiar el orden. El movimiento conserva su nombre; solo cambia el número que ve el grupo.</p>
    <ol class="ruta-ed">${orden.map((n, i) => { const r = R[n]; const G = GIROS[n]; const av = r.e === 'completo' || r.e === 'convalidado' ? 1 : ms.length ? ms.reduce((a, [u]) => a + avanceMov(n, u), 0) / ms.length : 0; const abierto = subRuta.has(g.id + n);
      const ajustes = Object.keys(r.acts || {}).length + (r.opc || []).length;
      return `<li class="re-mov ${r.e}" style="--c:${G.color}">
        <div class="re-orden"><button type="button" data-arr="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Subir ${esc(corto(n))}">↑</button><span>${i + 1}</span><button type="button" data-abj="${i}" ${i === orden.length - 1 ? 'disabled' : ''} aria-label="Bajar ${esc(corto(n))}">↓</button></div>
        <div class="re-cuerpo"><div class="re-cab"><div><span class="sobre">${esc(etapa(n, g.id))}</span><h4>${esc(G.nombre)}</h4></div>
          <div class="re-av"><div class="barra-av"><i style="width:${pct(av)}"></i></div><span class="ayuda">${pct(av)} de avance</span></div></div>
          <div class="re-ctrl"><div><label class="lbl" for="re_${n}">Estado</label><select id="re_${n}" data-re="${n}">${Object.entries(ESTADOS).map(([k, l]) => `<option value="${k}" ${r.e === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
            <div><span class="lbl">Nivel del movimiento</span>${segNivel('data-rn', r.niv, `data-n="${n}"`)}</div>
            <div><button type="button" class="btn sec chico" data-sub="${n}" aria-expanded="${abierto}">${abierto ? 'Cerrar ajustes' : 'Ajustar actividades'}${ajustes ? ` (${ajustes})` : ''}</button></div></div>
          ${abierto ? `<div class="re-acts"><p class="ayuda" style="margin:0 0 10px">Por defecto, cada actividad usa el nivel del movimiento (${esc(NIVELES[r.niv].nombre.toLowerCase())}). Cambie una solo si el grupo necesita más o menos profundidad en ella.</p>
            <table class="t t-ajustes"><thead><tr><th>Actividad</th><th>Qué cambia el nivel</th><th>Nivel</th></tr></thead><tbody>${AJUSTES.map(([k, t, d]) => `<tr><td><b>${t}</b></td><td class="ayuda">${d}</td><td><select data-ra="${n}:${k}" aria-label="Nivel de ${t}"><option value="">Como el movimiento: ${esc(NIVELES[r.niv].nombre)}</option>${ORDEN_NIV.map(x => `<option value="${x}" ${r.acts?.[k] === x ? 'selected' : ''}>${esc(NIVELES[x].nombre)}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>
            <p class="lbl" style="margin:16px 0 6px">Actividades obligatorias para cerrar el movimiento</p><div class="chk-fila">${ACTS_OPC(n).map(([k, t]) => `<label class="check"><input type="checkbox" data-ob="${n}:${k}" ${(r.opc || []).includes(k) ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div>
            <p class="ayuda">Las que desmarque quedan como opcionales: el grupo las ve, pero no cuentan para el avance ni para el cierre.</p></div>` : ''}
        </div></li>`; }).join('')}</ol>
    <p class="ayuda" style="margin-top:10px"><b>Abierto:</b> el grupo trabaja en él. <b>Completado:</b> se cerró con revisión. <b>Convalidado:</b> el grupo ya lo traía recorrido. <b>Cerrado:</b> todavía no le corresponde. <b>No aplica:</b> no hace parte de su ruta.</p>`;
  const guardar = async (fn, msg, extra) => { const ruta = rutaObj(g.id); fn(ruta); await guardarRuta(g.id, ruta, extra); toast(msg || 'Ruta actualizada'); };
  const mover = async (i, d) => { const o = [...orden]; [o[i], o[i + d]] = [o[i + d], o[i]]; await guardar(() => { }, 'Orden actualizado', { orden: o }); };
  $$('[data-arr]', P).forEach(b => b.onclick = () => mover(+b.dataset.arr, -1));
  $$('[data-abj]', P).forEach(b => b.onclick = () => mover(+b.dataset.abj, 1));
  $$('[data-re]', P).forEach(s => s.onchange = () => guardar(ru => { ru[s.dataset.re].e = s.value; }));
  $$('[data-rn]', P).forEach(b => b.onclick = () => guardar(ru => { ru[b.dataset.n].niv = b.dataset.rn; }, `Nivel ${NIVELES[b.dataset.rn].nombre.toLowerCase()} para ${corto(+b.dataset.n)}`));
  $$('[data-ra]', P).forEach(s => s.onchange = () => { const [n, k] = s.dataset.ra.split(':'); guardar(ru => { ru[n].acts ||= {}; if (s.value) ru[n].acts[k] = s.value; else delete ru[n].acts[k]; }); });
  $$('[data-ob]', P).forEach(c => c.onchange = () => { const [n, k] = c.dataset.ob.split(':'); guardar(ru => { const o = new Set(ru[n].opc || []); c.checked ? o.delete(k) : o.add(k); if (REQ_BASE(+n).every(x => o.has(x))) o.delete('lectura'); ru[n].opc = [...o]; }, c.checked ? 'Actividad obligatoria' : 'Actividad opcional'); });
  $$('[data-sub]', P).forEach(b => b.onclick = () => { const k = g.id + b.dataset.sub; subRuta.has(k) ? subRuta.delete(k) : subRuta.add(k); pintarYa(); });
  $('#ubicar').onclick = async () => { const n = +$('#ubMov').value; const pos = orden.indexOf(n); const ok = await confirmar('Ubicar al grupo', `«${esc(g.nombre)}» quedará en ${esc(etapa(n, g.id))}. Los movimientos anteriores en su orden quedan completados y los siguientes, cerrados. Su avance y sus aportes se conservan.`, 'Ubicar', ''); if (!ok) return;
    await guardar(ru => { orden.forEach((m, i) => { if (ru[m].e === 'convalidado' || ru[m].e === 'omitido') return; ru[m].e = i < pos ? 'completo' : i === pos ? 'abierto' : 'cerrado'; }); }, 'Grupo ubicado en ' + corto(n)); };
  $$('[data-base]', P).forEach(b => b.onclick = async () => { const E2 = S.estados[g.id] || {}; const { id, ...re } = E2; await store.set('estado/' + g.id, { ...re, nivelBase: b.dataset.base }); toast('Nivel de partida actualizado'); });
  $('#nivTodos').onclick = () => guardar(ru => { for (const m of Object.keys(ru)) ru[m].niv = base; }, 'Nivel aplicado a todos los movimientos');
  $('#aplicarDiag') && ($('#aplicarDiag').onclick = async () => { if (!await confirmar('Aplicar niveles sugeridos', 'Cada movimiento tomará el nivel que sugiere el diagnóstico del grupo. Los ajustes por actividad se mantienen.', 'Aplicar', '')) return; await guardar(ru => { GIROS.forEach(G => { if (D.porMov[G.n]) ru[G.n].niv = D.porMov[G.n]; }); }, 'Niveles sugeridos aplicados'); });
}
function panGrupo(P) {
  const g = grupoDe(eqGrupo); const ms = miembrosDe(g.id); const ref = EQUIPO[qn(g.referente)]; const D = resDiag(g.id);
  const SUB = [['ruta', 'Ruta del grupo'], ['personas', `Personas (${ms.length})`], ['diagnostico', `Diagnóstico (${D.n})`], ['respuestas', `Aportes y evidencias (${aportesTodos().filter(a => a.grupo === g.id).length})`], ['cierres', 'Cierres']];
  P.innerHTML = `<button class="btn sec chico volver" id="gVolver">Todos los grupos</button>
    <div class="g-cab"><div><span class="sobre">Grupo promotor</span><h2 style="font-size:28px;margin:2px 0 4px">${esc(g.nombre)}</h2><p class="lead" style="margin:0">${esc(g.territorio || '')}${ref ? ' · Acompaña ' + esc(ref[0]) : ''}</p></div>
      <div><span class="ayuda" style="display:block">Código del grupo</span><span class="cod-g">${esc(g.codigo || 'Sin código')}</span></div></div>
    <div class="fila" style="margin-bottom:6px"><button class="btn sec chico" id="cpCod">Copiar código</button><button class="btn sec chico" id="cpInv">Copiar invitación</button><button class="btn sec chico" data-edg="${esc(g.id)}">Editar datos</button><button class="btn peligro chico" data-borg="${esc(g.id)}">Borrar grupo</button></div>
    <div class="tabs" role="tablist">${SUB.map(([k, l]) => `<button role="tab" data-sub2="${k}" aria-selected="${eqSub === k}">${l}</button>`).join('')}</div><div id="gCuerpo"></div>`;
  $('#gVolver').onclick = () => { eqTab = 'grupos'; pintarYa(); };
  $('#cpCod').onclick = () => copiar(g.codigo || '', 'Código copiado');
  $('#cpInv').onclick = () => copiar(invitacion(g), 'Invitación copiada. Péguenla en el chat del grupo');
  $$('[data-sub2]', P).forEach(b => b.onclick = () => { eqSub = b.dataset.sub2; pintarYa(); });
  const C = $('#gCuerpo');
  if (eqSub === 'ruta') return panRuta(C, g);
  if (eqSub === 'diagnostico') { C.innerHTML = D.n ? diagResultados(g.id) + `<h3 style="margin:22px 0 8px">Nivel sugerido por movimiento</h3><div class="tabla-wrap"><table class="t"><thead><tr><th>Movimiento</th><th>Nivel actual</th><th>Sugerido por el diagnóstico</th></tr></thead><tbody>${rutaOrd(g.id).map(r => `<tr><td>${esc(etapa(r.n, g.id))}</td><td>${esc(NIVELES[r.niv].nombre)}</td><td>${D.porMov[r.n] ? `<span class="etq ${D.porMov[r.n] === r.niv ? 'ok' : 'warn'}">${esc(NIVELES[D.porMov[r.n]].nombre)}</span>` : '—'}</td></tr>`).join('')}</tbody></table></div><p class="ayuda" style="margin-top:8px">Puede aplicar los niveles sugeridos desde la pestaña «Ruta del grupo».</p>` : '<div class="vacio">El grupo todavía no ha respondido el diagnóstico. Está en El Centro, como actividad «Diagnóstico del grupo».</div>'; return; }
  if (eqSub === 'personas') {
    const R = rutaOrd(g.id);
    C.innerHTML = ms.length ? `<div class="tabla-wrap"><table class="t"><thead><tr><th>Persona</th><th>Sector</th>${R.map(r => `<th>${esc(corto(r.n))}</th>`).join('')}<th>Autodiagnóstico</th><th>Última actividad</th></tr></thead><tbody>
      ${ms.map(([uid, m]) => { const d = S.diag[uid]; return `<tr><td class="nm"><b>${esc(m.nombre || 'Sin nombre')}</b><span>${esc(m.org || '')}</span></td><td>${esc(m.sector || '')}</td>
        ${R.map(r => { if (r.e === 'omitido') return '<td class="ayuda">—</td>'; if (r.e === 'convalidado') return '<td><span class="etq info">Convalidado</span></td>'; const req = REQ(r.n, g.id); const h = req.filter(k => hecho(r.n, k, uid)).length; const q = m.progreso?.[r.n]?.quiz; return `<td title="${req.map(k => (hecho(r.n, k, uid) ? 'Hecho: ' : 'Pendiente: ') + ACTS(r.n).find(a => a[0] === k)[1]).join('\n')}"><span class="etq ${h === req.length ? 'ok' : h ? 'info' : ''}">${h} de ${req.length}</span>${q && typeof q === 'object' ? `<span class="ayuda" style="display:block">Comprob. ${q.mejor}/${q.de || 5}</span>` : ''}</td>`; }).join('')}
        <td>${d ? `<span class="etq ${bajo(d) ? 'bad' : 'ok'}">${bajo(d) ? 'Conversar' : 'Hecho'}</span>` : '<span class="ayuda">Pendiente</span>'}</td><td>${haceCuanto(m.act)}</td></tr>`; }).join('')}
    </tbody></table></div><p class="ayuda" style="margin-top:10px">Cada celda muestra cuántas actividades obligatorias del movimiento completó la persona. Pase el cursor para ver el detalle.</p>` : '<div class="vacio">Todavía nadie ha entrado con el código de este grupo.</div>';
    return;
  }
  if (eqSub === 'respuestas') {
    const ord = ordenDe(g.id); const items = aportesTodos().filter(a => a.grupo === g.id).sort((a, b) => ord.indexOf(a.giro) - ord.indexOf(b.giro) || (b.ts || 0) - (a.ts || 0));
    let html = '', mAnt = null; for (const a of items) { if (a.giro !== mAnt) { html += `<h3 style="margin:18px 0 8px">${esc(etapa(a.giro, g.id))}</h3>`; mAnt = a.giro; } html += itemRev(a, false); }
    C.innerHTML = `<div class="rev">${html || '<div class="vacio">El grupo todavía no ha publicado aportes.</div>'}</div>`; enlazarRev(C, items); return;
  }
  const ord = ordenDe(g.id); const ss = Object.values(S.solicitudes).filter(s => s.grupo === g.id).sort((a, b) => ord.indexOf(a.giro) - ord.indexOf(b.giro));
  C.innerHTML = ss.length ? ss.map(s => s.estado === 'pendiente' ? tarjetaCierre(s) : `<div class="caja" style="margin-bottom:12px"><div class="fila" style="justify-content:space-between"><h3>${esc(etapa(s.giro, g.id))}</h3><span class="etq ${s.estado === 'aprobada' ? 'ok' : 'bad'}">${s.estado === 'aprobada' ? 'Aprobado' : 'Reforzar'} · ${esc(fecha(s.fechaRev))}</span></div>${s.nota ? `<p style="margin-top:8px">Nota: ${esc(s.nota)}</p>` : ''}${s.evidencias ? `<p class="ayuda" style="white-space:pre-wrap">Comentarios del grupo: ${esc(s.evidencias)}</p>` : ''}</div>`).join('') : '<div class="vacio">El grupo no ha enviado cierres todavía.</div>';
  enlazarCierres(C); $$('[data-gr]', C).forEach(b => b.remove());
}

// --- Contenidos: cápsulas y textos de cada movimiento ---
function panContenidos(P) {
  const lista = S.capsulas; const G = GIROS[edMov]; const e = S.ediciones['giro' + edMov] || {};
  P.innerHTML = `<section class="caja"><h2>Cápsulas de video</h2><p class="ayuda" style="margin-top:6px">Videos cortos grabados por el equipo o por las Fundaciones Territoriales. Súbanlos a YouTube (como «no listado»), Vimeo o Google Drive (compartido con «cualquier persona con el enlace») y peguen aquí el enlace.</p>
    <form id="fCap" novalidate><div class="g-form">
      <div><label for="cpMov">Movimiento</label><select id="cpMov">${GIROS.map(x => `<option value="${x.n}">${esc(etapa(x.n))}</option>`).join('')}</select></div>
      <div><label for="cpTit">Título</label><input type="text" id="cpTit" maxlength="120" placeholder="Por ejemplo: Cómo armamos nuestro comité de asignación"></div>
      <div><label for="cpUrl">Enlace del video</label><input type="url" id="cpUrl" maxlength="400" placeholder="https://…"></div>
      <div><label for="cpQuien">Quién habla</label><input type="text" id="cpQuien" maxlength="80" placeholder="Nombre de la persona"></div>
      <div><label for="cpRol">Rol u organización</label><input type="text" id="cpRol" maxlength="120" placeholder="Por ejemplo: Fundación Territorial Paisano"></div>
      <div><label for="cpDur">Duración</label><input type="text" id="cpDur" maxlength="20" placeholder="Por ejemplo: 4 min"></div>
    </div><label for="cpDesc">Descripción breve (opcional)</label><textarea id="cpDesc" maxlength="500" style="min-height:70px"></textarea>
    <p style="margin-top:14px"><button class="btn" type="submit">Publicar cápsula</button></p><p class="ent-err" id="cpErr" role="alert"></p></form>
    ${lista.length ? `<div class="tabla-wrap" style="margin-top:18px"><table class="t"><thead><tr><th>Movimiento</th><th>Cápsula</th><th>Quién</th><th></th></tr></thead><tbody>${lista.map(c => `<tr><td>${esc(corto(c.giro))}</td><td class="nm"><b>${esc(c.titulo)}</b><span><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.url.slice(0, 60))}</a></span></td><td>${esc([c.quien, c.rol].filter(Boolean).join(' · '))}</td><td><button class="btn peligro chico" data-qcap="${esc(c.id)}">Quitar</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="vacio" style="margin-top:16px">Todavía no hay cápsulas publicadas.</div>'}</section>
    <section class="caja" style="margin-top:20px"><h2>Textos de cada movimiento</h2><p class="ayuda" style="margin-top:6px">Lo que el grupo ve en la apertura, en la ruta y en el cierre. Los documentos, casos y preguntas vienen definidos en la plataforma.</p>
      <label for="edMov">Movimiento</label><select id="edMov">${GIROS.map(x => `<option value="${x.n}" ${x.n === edMov ? 'selected' : ''}>${esc(etapa(x.n))}</option>`).join('')}</select>
      <form id="fTx" novalidate><label for="txPreg">Pregunta del movimiento</label><input type="text" id="txPreg" data-fijo="1" maxlength="200" value="${esc(G.pregunta)}">
      <label for="txMet">Mensaje de apertura</label><textarea id="txMet" data-fijo="1" maxlength="600" style="min-height:80px">${esc(G.metafora)}</textarea>
      <label for="txProm">Al terminar el movimiento</label><textarea id="txProm" data-fijo="1" maxlength="400" style="min-height:70px">${esc(G.promesa)}</textarea>
      <label for="txCrit">Criterios del cierre (uno por línea)</label><textarea id="txCrit" data-fijo="1" maxlength="1200">${esc(G.criterio.join('\n'))}</textarea>
      <label for="txDice">Consejos del acompañante (uno por línea)</label><textarea id="txDice" data-fijo="1" maxlength="2000">${esc(G.dice.join('\n'))}</textarea>
      <p class="fila" style="margin-top:14px"><button class="btn" type="submit">Guardar textos</button>${e && Object.keys(e).length > 1 ? '<button class="btn sec" type="button" id="txOrig">Volver al texto original</button>' : ''}</p></form></section>`;
  $('#fCap').onsubmit = async ev => { ev.preventDefault(); const err = $('#cpErr'); const t = $('#cpTit').value.trim(), u = $('#cpUrl').value.trim();
    if (!t) { err.textContent = 'Escriba el título.'; $('#cpTit').focus(); return; } if (!/^https:\/\//i.test(u)) { err.textContent = 'Pegue un enlace que empiece por https://'; $('#cpUrl').focus(); return; }
    const c = { id: 'c' + Date.now().toString(36), giro: +$('#cpMov').value, titulo: t, url: u, quien: $('#cpQuien').value.trim(), rol: $('#cpRol').value.trim(), dur: $('#cpDur').value.trim(), desc: $('#cpDesc').value.trim(), ts: Date.now() };
    await store.set('contenido/capsulas', { lista: [...lista, c] }); ['#cpTit', '#cpUrl', '#cpQuien', '#cpRol', '#cpDur', '#cpDesc'].forEach(s => $(s).value = ''); err.textContent = ''; toast(embed(u, t) ? 'Cápsula publicada' : 'Cápsula publicada. Ese enlace se abrirá en otra pestaña'); };
  $$('[data-qcap]', P).forEach(b => b.onclick = async () => { const c = lista.find(x => x.id === b.dataset.qcap); if (!await confirmar('Quitar la cápsula', `Se quita «${esc(c.titulo)}» de la plataforma. El video sigue en su sitio original.`, 'Quitar')) return; await store.set('contenido/capsulas', { lista: lista.filter(x => x.id !== c.id) }); toast('Cápsula quitada'); });
  $('#edMov').onchange = e2 => { edMov = +e2.target.value; pintarYa(); };
  $('#fTx').onsubmit = async ev => { ev.preventDefault(); const lineas = s => $(s).value.split('\n').map(x => x.trim()).filter(Boolean);
    await store.set('contenido/giro' + edMov, { pregunta: $('#txPreg').value.trim(), metafora: $('#txMet').value.trim(), promesa: $('#txProm').value.trim(), criterio: lineas('#txCrit'), dice: lineas('#txDice') }); toast('Textos guardados'); };
  $('#txOrig') && ($('#txOrig').onclick = async () => { if (!await confirmar('Volver al texto original', 'Se descartan los cambios guardados para este movimiento.', 'Volver al original')) return; await store.del('contenido/giro' + edMov); toast('Se restauró el texto original'); });
}

// --- Autodiagnósticos (privados) ---
function panDiag(P) {
  const filas = Object.entries(S.diag).map(([uid, d]) => ({ uid, d, g: grupoDe(d.grupo || S.miembros[uid]?.grupo) })).filter(x => x.g).sort((a, b) => a.g.nombre.localeCompare(b.g.nombre) || (bajo(b.d) - bajo(a.d)));
  P.innerHTML = `<p class="estado pend">Información privada: solo la ve el equipo de TerritoriA. Úsenla para orientar conversaciones con el grupo, sin señalar a nadie.</p>
    ${filas.length ? `<div class="tabla-wrap"><table class="t"><thead><tr><th>Persona</th><th>Grupo</th><th class="num">Confianza</th><th class="num">Esperanza</th><th>Fecha</th><th></th></tr></thead><tbody>${filas.map(({ uid, d, g }) => `<tr><td class="nm"><b>${esc(d.nombre || nombreDe(uid))}</b></td><td>${esc(g.nombre)}</td><td class="num">${d.confianza ?? '—'}</td><td class="num">${d.esperanza ?? '—'}</td><td>${esc(fecha(d.fecha))}${bajo(d) ? ' <span class="etq bad">Conversar</span>' : ''}</td><td><button class="btn sec chico" data-vd="${esc(uid)}">Ver respuestas</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="vacio">Todavía no hay autodiagnósticos.</div>'}`;
  $$('[data-vd]', P).forEach(b => b.onclick = () => { const d = S.diag[b.dataset.vd]; $('#dlgBox').innerHTML = `<h2>${esc(d.nombre || nombreDe(b.dataset.vd))}</h2><p class="ayuda">Confianza ${d.confianza}/10 · Esperanza ${d.esperanza}/10 · ${esc(fecha(d.fecha))}</p>${PREGUNTAS_SEMILLA.map(([k, p]) => `<h3 style="margin-top:16px">${esc(p)}</h3><p style="white-space:pre-wrap">${esc(d[k] || '—')}</p>`).join('')}<p><button class="btn sec" id="cerrar">Cerrar</button></p>`; $('#cerrar').onclick = () => $('#dlg').close(); $('#dlg').showModal(); });
}

// --- Herramientas: exportar y modo de prueba ---
function panHerr(P) {
  P.innerHTML = `<section class="caja"><h2>Exportar</h2><p class="ayuda" style="margin-top:6px">Archivos CSV que se abren en Excel o Google Sheets.</p>
    <p class="fila" style="margin-top:12px"><button class="btn sec" id="xAp">Aportes y evidencias</button><button class="btn sec" id="xAv">Avance por persona</button></p></section>
    <section class="caja" style="margin-top:20px"><h2>Pruebas</h2><p class="ayuda" style="margin-top:6px">${S.sb ? 'Atención: esta es la base de datos real. Úsenlo solo para limpiar pruebas.' : 'Para probar la plataforma y volver a empezar.'}</p>
    <p class="fila" style="margin-top:12px"><button class="btn sec" id="hPrueba">Crear un grupo de prueba</button><button class="btn peligro" id="hReini">Reiniciar el avance de todos los grupos</button><button class="btn peligro lleno" id="hTodo">Borrar todo</button></p></section>`;
  $('#xAp').onclick = () => descargar(`aportes-espiral-${hoy()}.csv`, csv([['Grupo', 'Movimiento', 'Persona', 'Tipo', 'Fecha', 'Texto', 'Archivos', 'Revisado', 'Respuestas del equipo'], ...aportesTodos().filter(a => grupoDe(a.grupo)).map(a => [grupoDe(a.grupo).nombre, corto(a.giro), nombreDe(a.uid), a.tipo, a.fecha, a.texto, (a.archivos || []).map(x => x.nombre).join(' | '), revisado(a) ? 'Sí' : 'No', retroDe(a.key).map(r => r.texto).join(' | ')])]));
  $('#xAv').onclick = () => descargar(`avance-espiral-${hoy()}.csv`, csv([['Grupo', 'Persona', 'Sector', 'Organización', ...GIROS.map(G => corto(G.n)), 'Avance de la ruta', 'Autodiagnóstico'], ...Object.entries(S.miembros).filter(([, m]) => grupoDe(m.grupo)).map(([uid, m]) => { const R = rutaDe(m.grupo); return [grupoDe(m.grupo).nombre, m.nombre, m.sector, m.org, ...R.map(r => r.e === 'omitido' ? 'No aplica' : r.e === 'convalidado' ? 'Convalidado' : `${REQ(r.n, m.grupo).filter(k => hecho(r.n, k, uid)).length}/${REQ(r.n, m.grupo).length}`), pct(avancePersona(uid, m.grupo)), S.diag[uid] ? 'Sí' : 'No']; })]));
  $('#hPrueba').onclick = async () => { const id = await crearGrupo({ nombre: 'Grupo de prueba TerritoriA', territorio: 'Territorio de prueba', referente: 'sebastian', codigo: nuevoCodigo('PRUEBA'), nivelBase: 'inicial' }); eqGrupo = id; eqTab = 'grupo'; eqSub = 'ruta'; toast('Grupo de prueba creado'); pintarYa(); };
  $('#hReini').onclick = () => reiniciar(false); $('#hTodo').onclick = () => reiniciar(true);
}
async function reiniciar(todo) {
  const ok = await confirmar(todo ? 'Borrar todo' : 'Reiniciar el avance', todo ? 'Se borran todos los grupos, personas, aportes, cierres, mensajes y autodiagnósticos. Los contenidos y cápsulas se conservan. No se puede deshacer.' : 'Se borran las personas, su avance, aportes, cierres, mensajes y autodiagnósticos. Los grupos con sus códigos se conservan y vuelven al Centro.', todo ? 'Sí, borrar todo' : 'Sí, reiniciar', 'peligro lleno', S.sb ? 'Entiendo que esta es la base de datos real' : null);
  if (!ok || (S.sb && ok !== 2)) { if (ok) toast('Marque la casilla para confirmar.'); return; }
  const rutas = [...Object.keys(S.miembros).map(k => 'miembros/' + k), ...Object.keys(S.aportes).map(k => 'aportes/' + k), ...Object.keys(S.diag).map(k => 'diagnostico/' + k), ...Object.keys(S.solicitudes).map(k => 'solicitudes/' + k), ...Object.keys(S.retro).map(k => 'retro/' + k), ...Object.keys(S.revisados).map(k => 'revisados/' + k), ...Object.keys(S.estados).map(k => 'estado/' + k), ...(todo ? S.grupos.map(g => 'grupos/' + g.id) : [])];
  for (const r of rutas) { try { await store.del(r); } catch (e) { console.warn(r, e); } }
  if (!todo) for (const g of S.grupos) await store.set('estado/' + g.id, { nivel: 0, nivelBase: g.nivelBase || 'inicial', ruta: { 0: { e: 'abierto' }, 1: { e: 'cerrado' }, 2: { e: 'cerrado' }, 3: { e: 'cerrado' }, 4: { e: 'cerrado' } } });
  S.diag = {}; casoS = null; quizS = null; eqTab = 'resumen'; toast(todo ? 'Se borró todo' : 'Avance reiniciado'); pintar();
}

conectar();
}
