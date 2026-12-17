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
