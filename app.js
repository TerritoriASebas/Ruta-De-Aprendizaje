import { cargarAvatar, Animador } from './avatar.js';
import { escena, icono } from './ilustraciones.js';
import { CONSEJOS, TIPOS } from './consejos.js';
import { FICHA_INFO } from './fichas_contenido.js';
import { conectarSupabase } from './supa.js';
import { GIROS, BANCO, ESCENARIOS, DATOS, ARBOL, PREGUNTAS_SEMILLA, SECTORES, CLASIFICA, PRACTICAS, ORGANOS, FUNCIONES, PASOS, FICHAS } from './contenido.js';
{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const del = G => G.n === 0 ? 'del Centro' : 'del ' + G.corto;
const azar = a => [...a].sort(() => Math.random() - 0.5);
const toast = txt => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = txt; document.body.append(t); setTimeout(() => t.remove(), 2600); };
const KINDS = [['ver', 'Video'], ['jugar', 'Juego'], ['quiz', 'Quiz'], ['aportar', 'Tu voz'], ['compuerta', 'Compuerta']];
const EQUIPO = { felipe: ['Felipe Bogotá', 'Director Ejecutivo'], paulaj: ['Paula A. Jaime', 'Enlace Territorial, Aprendizaje y Acompañamiento'], leidy: ['Leidy V. Moreno', 'Coordinadora Administrativa y Financiera'], simon: ['Simón Luna', 'Investigación, Acompañamiento y Aprendizaje'], sebastian: ['Sebastián D. Cera', 'Gestor de Movilización de Recursos'] };
const ALIAS = { paulau: 'paulaj' };   // contenido guardado antes del cambio de equipo
const qn = id => ALIAS[id] || id;
// Avatar animado del equipo: un lienzo que el bucle de animación dibuja (ver «Avatares animados»)
const foto = (id, cls = 'cara', pose = 'normal', encuadre = 'busto') => { id = qn(id); const W = encuadre === 'busto' ? 240 : encuadre === 'alto' ? 210 : 360; const H = encuadre === 'busto' ? 280 : 400;
  return `<canvas class="${cls} av" data-av="${id}" data-pose="${pose}" data-encuadre="${encuadre}" width="${W}" height="${H}" role="img" aria-label="${esc(EQUIPO[id]?.[0] || '')}"></canvas>`; };
const primer = id => EQUIPO[qn(id)]?.[0].split(' ')[0] || 'El alebrije';
// El alebrije: cuatro capas (alas, cola, cuerpo, cabeza) que se animan con CSS según el momento (data-forma)
const PIEDRA = '<svg class="piedra" viewBox="0 0 70 50" aria-hidden="true"><ellipse cx="35" cy="44" rx="30" ry="5" fill="#000" opacity=".18"/><path d="M6 32q2-20 26-24q26-2 32 16q4 14-16 18q-24 4-38-2q-6-3-4-8z" fill="#8C8273"/><path d="M10 31q4-15 24-19q22-1 27 13" fill="none" stroke="#A59B8A" stroke-width="3" stroke-linecap="round"/><path d="M35 26c0-2 3-2 3 0s-4 4-6 0s5-7 9-2s-3 11-10 7s-2-16 9-13s9 16-1 20" fill="none" stroke="#FFD27A" stroke-width="2.4" stroke-linecap="round"/></svg>';
const alebrije = (forma = 'normal', cls = '') => `<span class="alj ${cls}" data-forma="${forma}" aria-hidden="true"><img class="l-alas" src="img/ale/alas.webp" alt=""><img class="l-cola" src="img/ale/cola.webp" alt=""><img class="l-cuerpo" src="img/ale/cuerpo.webp" alt=""><img class="l-cabeza" src="img/ale/cabeza.webp" alt="">${forma === 'centro' ? PIEDRA : ''}</span>`;
// Copias base, para poder volver al contenido original si el equipo borra una edición
const BASE = { giros: JSON.parse(JSON.stringify(GIROS)), banco: JSON.parse(JSON.stringify(BANCO)), esc: JSON.parse(JSON.stringify(ESCENARIOS)) };

// ---------------- Datos: base compartida o memoria (vista de prueba) ----------------
const S = { db: null, user: null, dl: null, me: null, demo: false, equipo: false, grupos: [], estados: {}, solicitudes: {}, miembros: {}, aportes: {}, diag: {}, dest: {}, yo: null, giro: 0, tab: 'ver', clave: null, ediciones: {} };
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
// En línea (GitHub Pages + Supabase): config.js trae la dirección y la clave pública de la base.
const CFG = window.ESPIRAL_CONFIG || {};
const DOMINIO = CFG.dominio || 'territoriacolombia.org';
async function conectarEnLinea() {
  try {
    const b = await conectarSupabase(CFG, { alError: m => toast(m) });
    S.sb = b; S.me = b.me; S.equipo = b.equipo; S.email = b.email;
    document.body.classList.add('en-linea');
    arrancar();
    if (b.volverAlPanel()) ir('equipo');
  } catch (e) {
    console.warn(e);
    const a = $('#avisoDemo'); a.hidden = false; a.classList.add('aviso-error');
    a.textContent = 'No pudimos conectar con la base de datos. Revisa el internet y recarga la página.';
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
// Sin base de datos (por ejemplo, publicada en GitHub Pages): modo demostración que guarda en este navegador
// y trae un grupo con el código DEMO-2026 para poder entrar de una.
const CLAVE_DEMO = 'espiral-demo', COD_DEMO = 'DEMO-2026';
let tDemo; function guardarDemo() { if (S.db) return; clearTimeout(tDemo); tDemo = setTimeout(() => { try { localStorage.setItem(CLAVE_DEMO, JSON.stringify(mem)); } catch (e) { } }, 300); }
function prueba() {
  if (S.me) return; S.demo = true; S.me = 'prueba'; S.equipo = true;
  try { Object.assign(mem, JSON.parse(localStorage.getItem(CLAVE_DEMO) || '{}')); } catch (e) { }
  if (!Object.keys(mem).some(k => k.startsWith('grupos/'))) mem['grupos/gdemo'] = { nombre: 'Grupo de demostración', territorio: 'Territorio de prueba', codigo: COD_DEMO, referente: 'sebastian', fecha: hoy(), ts: 1 };
  document.body.classList.add('demo'); $('#avisoDemo').hidden = false;
  arrancar();
}
function arrancar() {
  const tic = () => { S.ver = (S.ver || 0) + 1; };
  store.listen('contenido', l => { const firma = JSON.stringify(l); if (firma === S.firmaEd) return; S.firmaEd = firma; S.ediciones = Object.fromEntries(l.map(x => [x.id, x])); aplicarEdiciones(); S.clave = null; S.claveGuia = null; tic(); pintar(); });
  store.listen('grupos', l => { S.grupos = l.sort((a, b) => (a.ts || 0) - (b.ts || 0)); tic(); pintar(); });
  store.listen('estado', l => { S.estados = Object.fromEntries(l.map(x => [x.id, x])); tic(); pintar(); revisarFiesta(); });
  store.listen('solicitudes', l => { S.solicitudes = Object.fromEntries(l.map(x => [x.id, x])); tic(); pintar(); });
  store.listen('miembros', l => { S.miembros = Object.fromEntries(l.map(x => [x.id, x])); S.yo = S.miembros[S.me] || null; tic(); pintar(); });
  store.listen('aportes', l => { S.aportes = Object.fromEntries(l.map(x => [x.id, x])); tic(); pintar(); });
  if (S.equipo) { store.listen('diagnostico', l => { S.diag = Object.fromEntries(l.map(x => [x.id, x])); tic(); pintar(); }); store.listen('destacados', l => { S.dest = Object.fromEntries(l.map(x => [x.id, x])); tic(); pintar(); }); }
  else store.listenDoc('diagnostico/' + S.me, d => { if (d) S.diag[S.me] = d; else delete S.diag[S.me]; pintar(); });
  $('#btnEquipo').hidden = !S.equipo;
  const v0 = HASH0 || location.hash.slice(1); ir(v0 === 'equipo' && (S.equipo || S.sb) ? 'equipo' : S.vista || 'inicio', true);
}
// Ediciones del equipo: reemplazan textos, preguntas y juegos de cada giro
function aplicarEdiciones() {
  GIROS.forEach((G, n) => {
    const e = S.ediciones['giro' + n]; const b = BASE.giros[n];
    for (const k of ['nombre', 'pregunta', 'metafora', 'promesa', 'dice', 'criterio']) G[k] = e?.[k]?.length ? e[k] : b[k];
    BANCO[n] = e?.banco?.length ? e.banco.map(x => [x.q, x.ops, x.ok, x.exp, x.quien || G.guia]) : BASE.banco[n];
    ESCENARIOS[n] = e?.escenario?.pasos?.length ? { ...BASE.esc[n], ...e.escenario, pasos: e.escenario.pasos.map(p => ({ quien: p.quien, sit: p.sit, ops: p.ops.map(o => [o.t, o.ef, o.r]) })) } : BASE.esc[n];
  });
}

// ---------------- Derivados ----------------
const miGrupo = () => S.yo?.grupo ? S.grupos.find(g => g.id === S.yo.grupo) : null;
const nivel = gid => S.estados[gid]?.nivel ?? 0;
const abierto = n => { const g = miGrupo(); return g ? n <= nivel(g.id) : n === 0; };
const sol = (gid, n) => S.solicitudes[gid + '_' + n];
const prog = n => S.yo?.progreso?.[n] || {};
const nombreDe = id => S.miembros[id]?.nombre || (id === 'prueba' ? 'Tú' : 'Participante');
const aportesDe = (uid, n) => (S.aportes[uid]?.items || []).filter(i => n == null || i.giro === n).length;
const misAportes = n => aportesDe(S.me, n);
const minQuiz = n => n === 0 ? 4 : 5; const nQuiz = n => n === 0 ? 5 : 6;
function estacion(n, k) {
  const P = prog(n); const g = miGrupo(); const ap = sol(g?.id, n);
  switch (k) {
    case 'ver': return { hecho: !!P.visto, est: P.visto ? 1 : 0 };
    case 'jugar': { const h = n === 0 ? !!S.diag[S.me] || !!P.juego : !!P.juego; return { hecho: h, est: h ? Math.max(1, P.estJuego ?? 3 - (P.errores || 0)) : 0 }; }
    case 'quiz': { const q = P.quiz ?? 0; return { hecho: q >= minQuiz(n), est: q >= nQuiz(n) ? 3 : q >= minQuiz(n) ? 2 : q > 0 ? 1 : 0 }; }
    case 'aportar': { const c = misAportes(n); return { hecho: c > 0, est: Math.min(3, c) }; }
    case 'compuerta': return { hecho: ap?.estado === 'aprobada', est: ap?.estado === 'aprobada' ? 3 : 0, pend: ap?.estado === 'pendiente' };
  }
}
const semillasDe = (m, uid) => { let s = 0; for (const G of GIROS) { const P = m?.progreso?.[G.n] || {}; s += (P.visto ? 10 : 0) + (P.juego ? 20 : 0) + (P.escenario ? 15 : 0) + (P.quiz || 0) * 5; } return s + aportesDe(uid) * 15; };
function puntos() {
  let est = 0; for (const G of GIROS) for (const [k] of KINDS) est += estacion(G.n, k).est;
  return { sem: semillasDe(S.yo, S.me) + (S.diag[S.me] ? 30 : 0), est };
}
const semillasGrupo = gid => Object.entries(S.miembros).filter(([, m]) => m.grupo === gid).reduce((a, [uid, m]) => a + semillasDe(m, uid), 0);
async function guardarYo(patch) { const b = S.yo ? JSON.parse(JSON.stringify(S.yo)) : {}; delete b.id; const n = { ...b, ...patch, act: Date.now() }; S.yo = { id: S.me, ...n }; await store.set('miembros/' + S.me, n); }
async function guardarProg(n, patch) { const p = JSON.parse(JSON.stringify(S.yo?.progreso || {})); p[n] = { ...(p[n] || {}), ...patch }; await guardarYo({ progreso: p }); }

// ---------------- Entrada con el código del grupo ----------------
// El equipo crea cada grupo promotor en su panel y le da un código. Las personas entran con ese código.
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const normCod = s => sinTildes(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
const sinTildes = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
function nuevoCodigo(terr) {
  const base = (normCod(sinTildes(terr)).replace(/[0-9]/g, '') + 'XXX').slice(0, 3);
  for (;;) { const c = base + '-' + Array.from({ length: 4 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join(''); if (!S.grupos.some(g => normCod(g.codigo) === normCod(c))) return c; }
}
// El equipo escribe el código de cada grupo: de 4 a 12 letras o números, con guion si quiere.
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
// En línea cada persona solo recibe su propio grupo: los demás se buscan en la base, solo con el código exacto.
S.codigos = {}; S.noHay = new Set();
async function buscarCodigo(c) {
  const n = normCod(c); if (!S.sb || n.length < MIN_COD) return null; if (S.codigos[n]) return S.codigos[n];
  try { const g = await S.sb.buscarCodigo(c); if (g) S.codigos[n] = g; else S.noHay.add(n); return g || null; }
  catch (e) { console.warn(e); S.noHay.add(n); return null; }
}
const COLORES_G = ['#E84360', '#4D78B5', '#3E672F', '#E3A126', '#3F8F8C', '#994423', '#7E9459', '#2F5D8C'];
const colorG = g => g?.color || COLORES_G[Math.abs([...String(g?.id || '')].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7)) % COLORES_G.length];

function formEntrada(modo) {
  const y = S.yo || {}; const g = miGrupo(); const dlg = modo === 'dialogo';
  return `<form class="entrada" id="fEnt" novalidate>
    <h2>${dlg ? 'Tus datos' : 'Entren con el código de su grupo'}</h2>
    ${dlg ? `<p class="ent-lead">Puedes cambiar tu nombre o pasarte a otro grupo con su código.</p>` : '<p class="ent-lead">La persona de TerritoriA que acompaña a su grupo les da un código. Con él, todo lo que hagan queda junto.</p>'}
    <label for="eCod">Código del grupo</label>
    <input type="text" id="eCod" class="cod" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Por ejemplo: CHOCO-2026" value="${esc(dlg && g ? g.codigo || '' : '')}">
    <p class="cod-ok" id="eCodOk" aria-live="polite"></p>
    <div class="ent-dos"><div><label for="eNom">Nombre y apellido</label><input type="text" id="eNom" maxlength="80" autocomplete="name" value="${esc(y.nombre || '')}"></div>
    <div><label for="eSec">¿Desde dónde llegas al grupo?</label><select id="eSec"><option value="">Elige una opción</option>${SECTORES.map(s => `<option ${y.sector === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div>
    <label for="eOrg">Organización o rol en tu territorio (opcional)</label><input type="text" id="eOrg" maxlength="100" value="${esc(y.org || '')}" placeholder="Por ejemplo: JAC vereda El Salitre, docente, comerciante">
    <p class="ent-acc"><button class="btn oc" type="submit">${dlg ? 'Guardar' : 'Entrar a la espiral'}</button>${dlg ? '<button class="btn li" type="button" id="cerrar">Cerrar</button>' : ''}</p>
    <p class="ent-err" id="eErr" role="alert"></p>
    <p class="ayuda">¿No tienen código? Pídanselo a la persona de TerritoriA que los acompaña. Tu autodiagnóstico del Centro solo lo ve el equipo.</p>
    ${S.demo && !dlg ? `<p class="ent-demo">Para probar, usen el código <button type="button" class="cod-demo" id="codDemo">${COD_DEMO}</button></p>` : ''}
  </form>`;
}
function enlazarEntrada(alEntrar) {
  const cod = $('#eCod'), ok = $('#eCodOk'); if (!cod) return;
  let tBus;
  const revisar = () => {
    const n = normCod(cod.value), g = grupoPorCodigo(cod.value), largo = n.length >= 5;
    const buscando = !!S.sb && !g && n.length >= MIN_COD && !S.noHay.has(n);
    ok.className = 'cod-ok' + (g ? ' si' : largo && !buscando ? ' no' : '');
    ok.textContent = g ? `${g.nombre} · ${g.territorio}` : buscando ? 'Buscando el grupo…' : largo ? (S.grupos.length || S.sb ? 'No encontramos ese código. Revísenlo con quien los acompaña desde TerritoriA.' : 'Cargando los grupos…') : '';
    if (buscando) { clearTimeout(tBus); tBus = setTimeout(async () => { await buscarCodigo(cod.value); if (normCod(cod.value) === n) revisar(); }, 350); }
  };
  cod.oninput = () => { const p = cod.selectionStart; cod.value = cod.value.toUpperCase(); try { cod.setSelectionRange(p, p); } catch (e) { } revisar(); };
  $('#codDemo') && ($('#codDemo').onclick = () => { cod.value = COD_DEMO; revisar(); $('#eNom').focus(); });
  revisar();
  $('#fEnt').onsubmit = async e => {
    e.preventDefault(); const err = $('#eErr'); err.textContent = '';
    if (!S.me) { err.textContent = 'Todavía estamos conectando. Intenta de nuevo en unos segundos.'; return; }
    let g = grupoPorCodigo(cod.value); const nom = $('#eNom').value.trim(), sec = $('#eSec').value;
    if (!g && S.sb) { S.noHay.delete(normCod(cod.value)); g = await buscarCodigo(cod.value); }
    if (!g) { err.textContent = 'Escribe el código de tu grupo. Si no lo tienes, pídeselo a la persona de TerritoriA que acompaña a tu grupo.'; cod.focus(); return; }
    if (!nom) { err.textContent = 'Escribe tu nombre y apellido.'; $('#eNom').focus(); return; }
    if (!sec) { err.textContent = 'Elige desde dónde llegas al grupo.'; $('#eSec').focus(); return; }
    const nuevo = S.yo?.grupo !== g.id;
    if (S.sb && nuevo) S.sb.precargar('grupos/' + g.id, { nombre: g.nombre, territorio: g.territorio, codigo: g.codigo });
    try { await guardarYo({ nombre: nom, sector: sec, org: $('#eOrg').value.trim(), grupo: g.id, codigo: g.codigo || formatoCod(cod.value) }); }
    catch (x) { err.textContent = 'No se pudo entrar al grupo. Revisen el código e inténtenlo de nuevo.'; return; }
    S.mapaUbicado = false; S.clave = null; S.claveIni = null;
    toast(nuevo ? 'Bienvenida a la espiral, ' + nom.split(' ')[0] : 'Datos guardados');
    alEntrar?.(g, nuevo);
  };
}
function perfil() {
  if (!S.me) return;
  if (!miGrupo()) { ir('inicio'); setTimeout(() => $('#eCod')?.focus(), 80); return; }
  $('#dlgBox').innerHTML = formEntrada('dialogo') + (S.sb && !S.equipo ? `<div class="llave"><h3>Seguir en otro celular o computador</h3><p class="ayuda">Abre este enlace en el otro dispositivo y entrarás como tú, con todo tu avance. Es personal: no lo compartas.</p><div class="cod-campo"><input type="text" id="llaveUrl" readonly value="${esc(location.origin + location.pathname + '#llave=' + S.sb.llave)}" aria-label="Enlace personal"><button type="button" class="btn li" id="cpLlave">Copiar enlace</button></div></div>` : '');
  $('#cerrar').onclick = () => $('#dlg').close();
  $('#cpLlave') && ($('#cpLlave').onclick = () => copiar($('#llaveUrl').value, 'Enlace copiado. Ábrelo en el otro dispositivo'));
  enlazarEntrada(() => $('#dlg').close());
  $('#dlg').showModal();
}
$('#btnYo').onclick = perfil;

// Guarda lo que alguien está escribiendo cuando la vista se vuelve a pintar porque llegaron datos nuevos
function conservar(root, fn, limpiar) {
  const vals = {}; if (!limpiar) root.querySelectorAll('input[id],textarea[id],select[id]').forEach(e => { vals[e.id] = e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value; });
  const a = document.activeElement; const act = a && root.contains(a) && a.id ? a.id : null; let sel = null; try { sel = act && a.setSelectionRange ? [a.selectionStart, a.selectionEnd] : null; } catch (e) { }
  const y = scrollY; fn();
  for (const [id, v] of Object.entries(vals)) { const e = root.querySelector('#' + CSS.escape(id)); if (!e) continue; if (e.type === 'checkbox' || e.type === 'radio') e.checked = v; else if (v !== '' && e.value !== v) e.value = v; }
  if (act) { const e = root.querySelector('#' + CSS.escape(act)); if (e) { e.focus({ preventScroll: true }); try { if (sel) e.setSelectionRange(sel[0], sel[1]); } catch (x) { } } }
  if (Math.abs(scrollY - y) > 2) scrollTo({ top: y });
}
// Diálogo de confirmación propio (los avisos del navegador pueden estar bloqueados dentro de la página)
function confirmar(titulo, texto, boton, clase = 'ro', opcion = null) {
  return new Promise(res => {
    let listo = false; const fin = v => { if (listo) return; listo = true; $('#dlg').onclose = null; if ($('#dlg').open) $('#dlg').close(); res(v); };
    $('#dlgBox').innerHTML = `<div class="conf"><h2>${esc(titulo)}</h2><p class="lead">${texto}</p>${opcion ? `<label class="cf-op"><input type="checkbox" id="cfOp"><span>${esc(opcion)}</span></label>` : ''}<div class="fila"><button class="btn ${clase}" id="cfSi">${esc(boton)}</button><button class="btn li" id="cfNo">Cancelar</button></div></div>`;
    $('#cfSi').onclick = () => fin(opcion && $('#cfOp').checked ? 2 : true); $('#cfNo').onclick = () => fin(false); $('#dlg').onclose = () => fin(false);
    $('#dlg').showModal(); $('#cfNo').focus();
  });
}

// ---------------- Mapa: cinco tramos, cinco estaciones cada uno ----------------
function mapa() {
  let actual = null;
  const zonas = GIROS.map(G => {
    const lock = !abierto(G.n); const hechas = KINDS.filter(([k]) => estacion(G.n, k).hecho).length;
    const ests = KINDS.map(([k, lab], i) => {
      const e = estacion(G.n, k); const num = G.n * 5 + i + 1;
      const soy = !lock && !e.hecho && !actual; if (soy) actual = { n: G.n, k };
      const stars = lock ? '' : `<span class="st" aria-hidden="true">${[0, 1, 2].map(j => `<i class="${j < e.est ? 'on' : ''}"></i>`).join('')}</span>`;
      const estado = lock ? 'lock' : e.hecho ? 'hecho' : e.pend ? 'pend' : soy ? 'aqui' : '';
      return `<li class="e ${k} ${estado}"><button data-g="${G.n}" data-k="${k}" aria-label="Estación ${num}: ${lab} ${esc(del(G))}${lock ? ', cerrada' : e.hecho ? ', completada' : e.pend ? ', en revisión' : ''}">
        <span class="bola">${icono(lock ? 'lock' : e.hecho && k !== 'compuerta' ? 'ok' : k, 34)}</span>${soy ? '<span class="tetoca">' + alebrije('vuela', 'ficha-ale') + 'Te toca</span>' : ''}
        <span class="lab">${lab}</span>${stars}</button></li>`;
    }).join('');
    const prev = G.n ? GIROS[G.n - 1] : null;
    return `<section class="tramo ${lock ? 'cerrado' : ''}" style="--c:${G.color}" aria-label="${esc(G.etapa)}">
      <header><span class="dib" aria-hidden="true">${recorte(G.n)}</span><div><span class="eta">${G.n === 0 ? 'Punto de partida · El Centro' : 'Movimiento ' + G.n + ' · ' + esc(G.etapa)}</span><h3>${esc(G.nombre)}</h3>
      <span class="av">${lock ? 'Se abre cuando el equipo apruebe la compuerta ' + esc(del(prev)) : hechas + ' de 5 estaciones'}</span></div></header>
      <ol class="ruta">${ests}</ol></section>`;
  }).join('<div class="puente" aria-hidden="true"></div>');
  $('#mapa').innerHTML = zonas;
  $('#mapa').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const n = +b.dataset.g; if (!abierto(n)) { toast('Este tramo se abre cuando TerritoriA apruebe la compuerta anterior.'); return; } S.giro = n; S.tab = b.dataset.k; S.clave = null; pintar(); $('#main').scrollIntoView({ behavior: 'smooth' }); });
  $('#mapaNav').innerHTML = GIROS.map(G => `<button data-z="${G.n}" aria-current="${G.n === S.giro}"><i style="background:${G.color}"></i>${esc(G.etapa)}</button>`).join('');
  $('#mapaNav').querySelectorAll('[data-z]').forEach(b => b.onclick = () => { $('#mapa').children[+b.dataset.z * 2]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' }); irA(+b.dataset.z); });
  if (!S.mapaUbicado && actual) { S.mapaUbicado = true; requestAnimationFrame(() => $('#mapa').children[actual.n * 2]?.scrollIntoView({ inline: 'start', block: 'nearest' })); }
  const p = puntos(); $('#pSem').textContent = p.sem; $('#pEst').textContent = p.est;
  heroMapa(actual);
}
// Banner del mapa: qué sigue, datos del grupo y la espiral que se enciende
function heroEspiral(i) {
  const vuelta = (v, on) => { let d = ''; for (let t = v * 6.2832; t <= (v + 1) * 6.2832 + 0.01; t += 0.12) { const r = 5 + 3.05 * t; d += (d ? 'L' : 'M') + (100 + r * Math.cos(t)).toFixed(1) + ' ' + (88 + r * Math.sin(t) * 0.92).toFixed(1); } return `<path d="${d}" fill="none" stroke="${COLORES_ESPIRAL[v + 1]}" stroke-linecap="round" ${on ? `class="on" pathLength="1" style="--v:${v}" stroke-width="8"` : 'stroke-width="5" stroke-dasharray="0.1 11" opacity=".6"'}/>`; };
  const fin = Math.min(4, i) * 6.2832, r = 5 + 3.05 * fin, hx = 100 + r * Math.cos(fin), hy = 88 + r * Math.sin(fin) * 0.92;
  const huella = i > 0 ? `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})" fill="#F5F2EC"><ellipse cx="0" cy="3" rx="5" ry="4"/><circle cx="-5" cy="-3" r="2"/><circle cx="-1.6" cy="-5.6" r="2"/><circle cx="2" cy="-5.6" r="2"/><circle cx="5.4" cy="-3" r="2"/></g>` : '';
  return `<svg viewBox="0 0 200 180" class="esp-h" aria-hidden="true">${[0, 1, 2, 3].map(v => vuelta(v, v < i)).join('')}<circle class="brillo" cx="100" cy="88" r="17" fill="#EBB145" opacity=".3"/><circle cx="100" cy="88" r="10" fill="#EBB145"/>${huella}</svg>`;
}
function heroMapa(actual) {
  const g = miGrupo(); const p = puntos();
  const sg = g ? semillasGrupo(g.id) : p.sem; const i = etapaArbol(sg); const sig = ARBOL[i + 1];
  const hechas = GIROS.reduce((a, G) => a + KINDS.filter(([k]) => estacion(G.n, k).hecho).length, 0);
  const gente = g ? Object.values(S.miembros).filter(m => m.grupo === g.id).length : 0;
  $('#heroGrupo').textContent = g ? `${g.nombre}, ${g.territorio}` : 'Entren con el código de su grupo para encender su espiral.';
  const sub = $('#mapaSub');
  if (actual && g) { sub.className = 'sigue'; sub.innerHTML = `<span>Les toca:</span> ${esc(KINDS.find(k => k[0] === actual.k)[1].toLowerCase())} ${esc(del(GIROS[actual.n]))} <button class="btn" id="irYa">Ir ahora</button>`; $('#irYa').onclick = () => { S.giro = actual.n; S.tab = actual.k; S.clave = null; pintar(); $('#main').scrollIntoView({ behavior: 'smooth' }); }; }
  else if (g) { sub.className = 'sigue quieto'; sub.textContent = 'Completaron todo lo abierto. Esperen la revisión de la compuerta.'; }
  else { sub.className = 'sigue'; sub.innerHTML = '<span>Para empezar:</span> entren con el código de su grupo <button class="btn" id="irYa">Entrar</button>'; $('#irYa').onclick = () => ir('inicio'); }
  const datos = [['#3E672F', sg, g ? 'huellas del grupo' : 'huellas tuyas'], ['#4D78B5', `${hechas}/25`, 'estaciones hechas por ti'], ['#E84360', gente || 1, gente === 1 || !g ? 'persona en el grupo' : 'personas en el grupo']];
  $('#heroDatos').innerHTML = datos.map(([c, n, l]) => `<li class="cifra" style="--c:${c}"><b>${esc(String(n))}</b><span>${l}</span></li>`).join('');
  const clave = [i, g?.id].join('|'); const b = $('#heroEsp');
  if (S.claveHero !== clave) { S.claveHero = clave; b.innerHTML = heroEspiral(i) + alebrije('vuela', 'hero-ale') + '<span class="cap"></span>'; b.onclick = ayudaPuntos; }
  b.querySelector('.cap').innerHTML = `<b>${esc(ARBOL[i][1])}</b>${sig ? `faltan ${sig[0] - sg} huellas para «${esc(sig[1].toLowerCase())}»` : 'la espiral llegó a su forma más grande'}`;
}
function irA(n) { if (!abierto(n)) { toast('Ese movimiento todavía está cerrado.'); return; } S.giro = n; S.tab = 'ver'; S.clave = null; tipI = 0; pintar(); }

// ---------------- Huellas, estrellas y espiral del grupo ----------------
function etapaArbol(s) { let i = 0; ARBOL.forEach(([min], j) => { if (s >= min) i = j; }); return i; }
// La espiral del grupo: cada nivel enciende una vuelta más, con el color de su movimiento
const COLORES_ESPIRAL = ['#B59E63', '#7E9459', '#3F8F8C', '#2F5D8C', '#E3A126'];
function arbolSVG(i) {
  const vuelta = (v, on) => { let d = ''; for (let t = v * 6.2832; t <= (v + 1) * 6.2832 + 0.01; t += 0.12) { const r = 5 + 3.05 * t; d += (d ? 'L' : 'M') + (100 + r * Math.cos(t)).toFixed(1) + ' ' + (88 + r * Math.sin(t) * 0.92).toFixed(1); } return `<path d="${d}" fill="none" stroke="${COLORES_ESPIRAL[v + 1]}" stroke-width="${on ? 7 : 5}" stroke-linecap="round" opacity="${on ? 1 : 0.16}"/>`; };
  const fin = Math.min(4, i) * 6.2832, r = 5 + 3.05 * fin, hx = 100 + r * Math.cos(fin), hy = 88 + r * Math.sin(fin) * 0.92;
  const huella = i > 0 ? `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})" fill="#1C2F4E"><ellipse cx="0" cy="3" rx="5" ry="4"/><circle cx="-5" cy="-3" r="2"/><circle cx="-1.6" cy="-5.6" r="2"/><circle cx="2" cy="-5.6" r="2"/><circle cx="5.4" cy="-3" r="2"/></g>` : '';
  return `<svg viewBox="0 0 200 180" class="arbol" aria-hidden="true">${[0, 1, 2, 3].map(v => vuelta(v, v < i)).join('')}<circle cx="100" cy="88" r="${i ? 9 : 11}" fill="#EBB145"/><circle cx="100" cy="88" r="16" fill="#EBB145" opacity=".25"/>${huella}</svg>`;
}
function ayudaPuntos() {
  const p = puntos(); const g = miGrupo(); const sg = g ? semillasGrupo(g.id) : p.sem; const i = etapaArbol(sg); const sig = ARBOL[i + 1];
  const nDatos = Math.min(DATOS.length, Math.floor(p.sem / 60));
  $('#dlgBox').innerHTML = `<header><h2 class="mas">Huellas y estrellas</h2><button class="btn li" id="cerrar">Cerrar</button></header>
  ${alebrije('centro', 'ale-centro')}
  <div class="puntos-ayuda">
    <div class="pa"><h3><span class="pill-mini ve">✦ ${p.sem}</span> Huellas: lo que haces</h3><p>Cada actividad deja una huella en la espiral. Ver el video da 10, el juego 20, el juego de decisiones 15, cada respuesta correcta del quiz 5, cada aporte 15 y tu autodiagnóstico 30.</p>
      <p>Tus huellas se suman a las de tu grupo y encienden <b>la espiral del grupo</b>. Cada 60 huellas tuyas, el alebrije te cuenta un dato nuevo.</p></div>
    <div class="pa"><h3><span class="pill-mini oc">★ ${p.est}</span> Estrellas: qué tan bien te fue</h3><p>Cada estación da hasta 3 estrellas. En el quiz, 3 estrellas son todas buenas. En el juego, depende de las decisiones que tomaste.</p>
      <p>Cuando el grupo pide abrir una compuerta, el equipo de TerritoriA ve las estrellas de cada persona. No abren la compuerta solas, pero muestran qué tan sólido está el grupo.</p></div>
  </div>
  <div class="arbol-grupo"><div>${arbolSVG(i)}</div><div><h3>${g ? 'La espiral de ' + esc(g.nombre) : 'La espiral de tu grupo'}</h3><p class="grande">${sg} <small>huellas</small></p><p><b>${ARBOL[i][1]}</b>${sig ? ` · faltan ${sig[0] - sg} para «${sig[1].toLowerCase()}»` : ' · ¡llegó a su forma más grande!'}</p>
    <div class="barra-arbol"><i style="width:${sig ? Math.round((sg - ARBOL[i][0]) / (sig[0] - ARBOL[i][0]) * 100) : 100}%"></i></div></div></div>
  <h3 class="mas" style="margin-top:18px">Datos que te contó el alebrije (${nDatos} de ${DATOS.length})</h3>
  <div class="datos-ale">${DATOS.map((d, j) => j < nDatos ? `<p class="dato-ale"><img src="img/alebrije_s.webp" alt="" width="56" height="56">${esc(d)}</p>` : `<p class="dato-ale cerrado">Se abre con ${(j + 1) * 60} huellas</p>`).join('')}</div>`;
  $('#cerrar').onclick = () => $('#dlg').close(); $('#dlg').showModal();
}
$('#pillSem').onclick = ayudaPuntos; $('#pillEst').onclick = ayudaPuntos;

// ---------------- Avatares animados ----------------
// Cada <canvas data-av> se dibuja en un solo bucle. data-pose cambia el gesto (normal, saludo, explica, senala,
// piensa, celebra, lado) y el animador hace la transición. Sin voz: solo cuerpo y cabeza.
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const AVS = {}; const avatar = id => AVS[id] || (AVS[id] = cargarAvatar('av', id));
const VIVOS = new WeakMap();
const backOut = x => { x = Math.max(0, Math.min(1, x)); const s = 1.7; return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2; };
function pintarAv(c, t) {
  let v = VIVOS.get(c);
  if (!v) { v = { fase: Math.random() * 9 }; VIVOS.set(c, v); avatar(c.dataset.av).then(av => { v.av = av; v.an = new Animador(av, { fase: v.fase }); v.t0 = performance.now() / 1000; }).catch(e => console.warn('avatar', e)); }
  if (!v.an) return;
  const pose = c.dataset.pose || 'normal';
  if (QUIETO && v.listo === pose + c.dataset.mira) return;
  const r = c.getBoundingClientRect(); if (!QUIETO && (r.bottom < -40 || r.top > innerHeight + 40 || !r.width)) return;
  const ctx = c.getContext('2d'); const W = c.width, H = c.height;
  const enc = c.dataset.encuadre, busto = enc === 'busto';
  const alto = busto ? H * 1.42 : enc === 'guia' ? H * 0.77 : H * 0.86, k = alto / v.av.ref, pies = busto ? H * 0.11 + alto : enc === 'guia' ? H * 0.82 : H * 0.95;
  const ent = QUIETO ? 1 : backOut((t - v.t0) / 0.5);
  const mira = (c.dataset.mira || '0,0').split(',').map(Number);
  const st = v.an.estado(QUIETO ? 30 : t, { pose, mira, s: ent, sombra: !busto, salto: busto ? 0.45 : 1 });
  ctx.clearRect(0, 0, W, H); v.av.dibujar(ctx, st, W / 2, pies, k);
  v.listo = pose + c.dataset.mira;
}
(function vivir() { const t = performance.now() / 1000; document.querySelectorAll('canvas[data-av]').forEach(c => pintarAv(c, t)); requestAnimationFrame(vivir); })();

// ---------------- Guía del movimiento ----------------
// Cada momento tiene su banco: los consejos del guía (editables en Contenidos), los de ese momento y los generales.
// Quien da el consejo aparece animado: saluda, «explica» mientras se escribe el texto y luego queda en reposo.
let tipI = 0, tipTipo = '', guiaTimers = [];
const ordenTips = {};
function bancoDe(n) {
  const G = GIROS[n];
  const base = G.dice.map((x, i) => ({ m: n, t: 'consejo', q: qn((i % 2 && G.guia2) ? G.guia2 : G.guia), x }));
  const resto = CONSEJOS.filter(c => c.m === n || c.m === -1);
  if (!ordenTips[n] || ordenTips[n].length !== resto.length) {
    // mezcla estable, sin dos generales seguidos al principio
    const delMov = azar(resto.map((c, i) => i).filter(i => resto[i].m === n)), gen = azar(resto.map((c, i) => i).filter(i => resto[i].m === -1));
    const orden = []; while (delMov.length || gen.length) { orden.push(...delMov.splice(0, 3)); if (gen.length) orden.push(gen.shift()); }
    ordenTips[n] = orden;
  }
  const todo = [...base, ...ordenTips[n].map(i => resto[i])];
  return tipTipo ? todo.filter(c => c.t === tipTipo) : todo;
}
const VERBO = { consejo: 'les aconseja', sugerencia: 'les sugiere', advertencia: 'les advierte', pregunta: 'les pregunta' };
function guia() {
  const G = GIROS[S.giro]; const banco = bancoDe(S.giro); const k = banco.length ? tipI % banco.length : 0; const tip = banco[k] || { t: 'consejo', q: qn(G.guia), x: G.dice[0] || '' };
  const id = qn(tip.q); const frase = tip.x; const [nom, rol] = EQUIPO[id]; const T = TIPOS[tip.t];
  const g = $('#guia'); document.documentElement.style.setProperty('--gc', G.color);
  const grupo = miGrupo(); const sg = grupo ? semillasGrupo(grupo.id) : 0; const ia = etapaArbol(sg);
  const mismo = g.querySelector('canvas.lienzo')?.dataset.av === id ? g.querySelector('canvas.lienzo') : null;
  const guias = [G.guia, G.guia2].filter(Boolean).map(q => EQUIPO[qn(q)][0].split(' ')[0]).join(' y ');
  g.innerHTML = `<div class="num">${G.n === 0 ? 'Punto de partida · El Centro de la espiral' : 'Movimiento ' + G.n + ' de 4 · ' + esc(G.etapa)}</div><h2>${esc(G.nombre)}</h2>
  <p class="acomp">Los acompaña ${esc(guias)}</p>
  <div class="fig" id="fig"><span class="quien"><b>${esc(nom)}</b>${esc(rol)}</span></div>
  <div class="bocadillo" style="--tc:${T.color}"><span class="tchip">${esc(T.nombre)}</span><b>${esc(primer(id))} ${VERBO[tip.t]}</b><span class="sr">${esc(frase)}</span><span id="frase" aria-hidden="true"></span></div>
  <div class="acc"><button class="btn li" id="otra">Otro</button><span class="cont">${banco.length ? k + 1 : 0} de ${banco.length}</span></div>
  <div class="tfil" role="group" aria-label="Qué quieren ver">${[['', 'Todo'], ...Object.entries(TIPOS).map(([kk, v]) => [kk, v.plural])].map(([kk, l]) => `<button data-tt="${kk}" aria-pressed="${tipTipo === kk}">${esc(l)}</button>`).join('')}</div>
  ${grupo ? `<button class="mini-arbol" id="miniArbol">${arbolSVG(ia)}<span><b>Espiral del grupo</b>${ARBOL[ia][1]} · ${sg} huellas</span></button>` : ''}`;
  // el mismo lienzo sigue vivo si la persona no cambia (así no vuelve a entrar de cero)
  const fig = $('#fig'); const c = mismo || document.createElement('canvas');
  if (!mismo) { c.className = 'lienzo av'; c.width = 600; c.height = 680; c.dataset.av = id; c.dataset.encuadre = 'guia'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', nom); c.title = 'Tócame'; }
  fig.prepend(c);
  $('#otra').onclick = () => { tipI++; guia(); };
  g.querySelectorAll('[data-tt]').forEach(b => b.onclick = () => { tipTipo = b.dataset.tt; tipI = 0; guia(); });
  $('#miniArbol') && ($('#miniArbol').onclick = ayudaPuntos);
  guiaTimers.forEach(clearTimeout); guiaTimers = [];
  const luego = (ms, f) => guiaTimers.push(setTimeout(f, ms));
  const fr = $('#frase');
  if (QUIETO) { fr.textContent = frase; c.dataset.pose = 'normal'; return; }
  c.dataset.pose = mismo ? (tip.t === 'pregunta' ? 'piensa' : 'normal') : 'saludo'; c.dataset.mira = '0,0';
  const empieza = mismo ? 500 : 1100, dur = Math.min(4200, 260 + frase.length * 30);
  luego(empieza, () => {
    c.dataset.pose = tip.t === 'advertencia' ? 'senala' : 'explica'; const t0 = performance.now();
    const escribe = () => { const kk = Math.min(1, (performance.now() - t0) / dur); fr.textContent = frase.slice(0, Math.round(frase.length * kk)); if (kk < 1 && document.contains(fr)) requestAnimationFrame(escribe); };
    escribe();
  });
  luego(empieza + dur + 300, () => { c.dataset.pose = tip.t === 'pregunta' ? 'piensa' : 'senala'; c.dataset.mira = '0,-0.6'; });
  luego(empieza + dur + 1700, () => { c.dataset.pose = 'normal'; c.dataset.mira = '0,0'; ocioso(); });
  c.onclick = () => { const antes = c.dataset.pose; c.dataset.pose = 'celebra'; luego(1900, () => { if (c.dataset.pose === 'celebra') c.dataset.pose = antes === 'celebra' ? 'normal' : antes; }); };
  function ocioso() {
    const gestos = ['piensa', 'lado', 'normal', 'senala', 'saludo'];
    luego(5000 + Math.random() * 5000, () => { if (!document.contains(c)) return; const g2 = gestos[Math.floor(Math.random() * gestos.length)]; c.dataset.pose = g2; c.dataset.mira = g2 === 'lado' ? (Math.random() < 0.5 ? '-1,0' : '1,0') : '0,0'; luego(1800, () => { c.dataset.pose = 'normal'; c.dataset.mira = '0,0'; ocioso(); }); });
  }
}

// ---------------- Cuaderno del movimiento ----------------
const TABS = [['ver', 'Video'], ['fichas', 'Fichas'], ['jugar', 'Juego'], ['quiz', 'Quiz'], ['aportar', 'Tu voz'], ['compuerta', 'Compuerta']];
function cuaderno() {
  const G = GIROS[S.giro]; const app = $('#app');
  const aviso = '';
  if (!miGrupo()) { app.innerHTML = aviso + `<div class="hoja"><h2 class="mas">Entren con el código de su grupo</h2><p class="lead">La persona de TerritoriA que acompaña a su grupo les da un código. Con él guardamos lo que hagan y lo ve todo el grupo.</p><button class="btn oc" id="idb">Escribir el código</button></div>`; $('#idb').onclick = () => { ir('inicio'); setTimeout(() => $('#eCod')?.focus(), 80); }; return; }
  const marca = k => k === 'fichas' ? '' : estacion(S.giro, k)?.hecho ? ' <span class="ok">★</span>' : '';
  app.innerHTML = aviso + `<div class="tabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${S.tab === k}" data-t="${k}">${l}${marca(k)}</button>`).join('')}</div><div class="hoja" id="hoja"></div>`;
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.tab = b.dataset.t; S.clave = null; pintar(); });
  ({ ver, fichas, jugar, quiz, aportar, compuerta })[S.tab]($('#hoja'), G);
}

function ver(el, G) {
  const pantalla = G.video ? `<video controls playsinline preload="metadata" src="${G.video}" id="vid"></video>`
    : `<div class="prod"><span class="prod-et">Video en producción</span><div class="prod-esc" data-n="${Math.min(2, G.enVideo.filter(q => q !== 'alebrije').length)}">${G.enVideo.filter(q => q !== 'alebrije').slice(0, 2).map(q => foto(q, 'cara', 'explica', 'alto')).join('')}${G.enVideo.includes('alebrije') ? alebrije('normal', 'prod-ale') : ''}</div>
      <p class="prod-trama">${esc(G.trama)}</p><p class="prod-quien">Salen: ${G.enVideo.map(q => q === 'alebrije' ? 'el alebrije' : esc(EQUIPO[q][0])).join(', ')}</p></div>`;
  el.innerHTML = `<div class="dos">${pantalla}<div>
  <h2>${esc(G.metafora)}</h2>
  <div class="datos"><div class="dato"><b style="background:var(--rojo)">La pregunta</b><p>${esc(G.pregunta)}</p></div><div class="dato"><b style="background:var(--verde)">Al terminar</b><p>${esc(G.promesa)}</p></div><div class="dato"><b style="background:var(--azul)">El cambio</b><p>De «${esc(G.cambio[0])}» a «${esc(G.cambio[1])}».</p></div></div>
  <h3 class="mas">${G.n === 0 ? 'Momentos' : 'Sesiones'}</h3><ul class="ses">${G.sesiones.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ul>
  ${prog(G.n).visto ? `<p class="estado ok">${G.video ? 'Ya viste este video' : 'Ya leyeron de qué trata este movimiento'}. +10 huellas</p>` : `<button class="btn ve" id="visto">${G.video ? 'Ya lo vi' : 'Ya lo leímos'}</button>`}</div></div>`;
  const marcar = async () => { if (prog(G.n).visto) return; await guardarProg(G.n, { visto: true }); toast('+10 huellas · estación completada'); };
  $('#vid') && ($('#vid').onended = marcar); $('#visto') && ($('#visto').onclick = marcar);
}

function fichas(el, G) {
  const lista = FICHAS[G.n];
  el.innerHTML = `<div class="fi-intro" style="--c:${G.color}"><div class="fi-ilus">${escena(G.n)}</div><div class="fi-txt"><span class="fi-eta">${G.n === 0 ? 'El Centro' : 'Movimiento ' + G.n + ' · ' + esc(G.etapa)}</span><h2>La espiral ${G.n === 0 ? 'en el Centro' : 'en este movimiento'}</h2><p>${esc(G.metafora)}</p>
      <h3>Lo que van a aprender</h3><ul class="fi-apr">${lista.flatMap(f => (FICHA_INFO[f.id]?.aprender || []).slice(0, 2)).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
  <h2 class="mas" style="margin-top:24px">Fichas ${esc(del(G))}</h2><p class="lead">Cada ficha trae lo que necesitan saber, la espiral en ese paso, un ejemplo, preguntas para conversar y la actividad. Léanla aquí o descárguenla para imprimir y trabajar en las reuniones.</p>
  <div class="fichas">${lista.map(f => `<button class="ficha" data-f="${f.id}" style="--c:${G.color}"><img src="${f.portada}" alt="" width="298" height="421" loading="lazy"><span class="tp">${esc(f.tipo)} · ${f.min} min</span><strong>${esc(f.titulo)}</strong><span class="fi-para">${esc(FICHA_INFO[f.id]?.para || '')}</span><span class="fi-leer">Leer la ficha</span></button>`).join('')}</div>`;
  el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => abrirFicha(lista.find(f => f.id === b.dataset.f), G));
}
function abrirFicha(f, G) {
  const I = FICHA_INFO[f.id] || {}; const L = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
  $('#dlgBox').innerHTML = `<div class="fa" style="--c:${G.color}">
    <header class="fa-cab"><div><span class="fa-eta">${esc(f.tipo)} · ${esc(G.n === 0 ? 'El Centro' : G.corto + ' · ' + G.etapa)} · unos ${f.min} minutos</span><h2>${esc(f.titulo)}</h2>${I.para ? `<p class="fa-para"><b>Para qué:</b> ${esc(I.para)}</p>` : ''}</div><button class="btn li" id="cerrar">Cerrar</button></header>
    <div class="fa-cuerpo"><aside class="fa-lat"><img src="${f.portada}" alt="Primera página de la ficha ${esc(f.titulo)}" width="298" height="421">
        <div class="fila"><a class="btn oc" href="${f.pdf}" target="_blank" rel="noopener">Abrir el PDF</a>${S.dl ? '<button class="btn" id="bajar">Descargar</button>' : `<a class="btn" href="${f.pdf}" download>Descargar</a>`}</div>
        ${I.aprender ? `<div class="fa-box"><h3>Lo que van a aprender</h3><ul>${L(I.aprender)}</ul></div>` : ''}</aside>
      <article class="fa-art">
        ${I.entender ? `<section><h3>Para entender</h3>${I.entender.map(x => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
        ${I.espiral ? `<section class="fa-espiral"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 30m-2 0a2 2 0 1 1 4 0a6 6 0 1 1 -12 0a10 10 0 1 1 20 0a14 14 0 1 1 -28 0a18 18 0 1 1 36 0a22 22 0 1 1 -44 0" fill="none" stroke="#EBB145" stroke-width="3" stroke-linecap="round"/></svg><div><h3>La espiral en este paso</h3><p>${esc(I.espiral)}</p></div></section>` : ''}
        ${I.claves ? `<section><h3>Ideas clave</h3><ul class="fa-claves">${L(I.claves)}</ul></section>` : ''}
        ${I.ejemplo ? `<section class="fa-ej"><h3>Un ejemplo para imaginar</h3><p>${esc(I.ejemplo)}</p></section>` : ''}
        <section><h3>Cómo hacerlo</h3><div class="fa-pasos">${f.cuerpo.map(([a, b]) => `<div class="fa-paso"><b>${esc(a)}</b><p>${esc(b)}</p></div>`).join('')}</div></section>
        ${I.reflexion ? `<section class="fa-ref"><h3>Para conversar en grupo</h3><ol>${L(I.reflexion)}</ol></section>` : ''}
        ${I.sigue ? `<section class="fa-sig">${alebrije('normal', 'fa-ale')}<div><h3>Lo que sigue</h3><ol>${L(I.sigue)}</ol></div></section>` : ''}
      </article></div></div>`;
  $('#cerrar').onclick = () => $('#dlg').close();
  if ($('#bajar')) $('#bajar').onclick = async () => { try { const blob = await (await fetch(f.pdf)).blob(); await S.dl.save({ filename: f.titulo.replace(/[^A-Za-zÁÉÍÓÚáéíóúñÑ0-9 ]/g, '') + '.pdf', data: blob }); } catch (e) { window.open(f.pdf, '_blank'); } };
  $('#dlg').showModal(); $('#dlgBox').scrollTop = 0;
}

// --- Juegos ---
function jugar(el, G) {
  const P = prog(G.n);
  const tarjetas = [
    ...(G.n === 0 ? [['diag', 'Qué traigo a este equipo', 'Privado. Solo lo ve el equipo de TerritoriA. Es lo que abre esta estación.', !!S.diag[S.me]]] : []),
    ['esc', ESCENARIOS[G.n].titulo, `Juego de decisiones · ${ESCENARIOS[G.n].lugar}. Cada elección tiene consecuencias.`, !!P.escenario],
    ...(G.n ? [['reto', ['', '¿Tradicional o comunitaria?', 'Encuentra el dar que ya existe', 'Arma la gobernanza', 'Ordena la formalización'][G.n], 'Reto rápido para repasar.', !!P.reto]] : []),
  ];
  el.innerHTML = `<h2 class="mas">Juegos ${esc(del(G))}</h2><p class="lead">${G.n === 0 ? 'Empieza por tu autodiagnóstico. Después prueba el juego de decisiones.' : 'El juego de decisiones abre la estación. El reto rápido suma estrellas.'}</p>
  <div class="juegos">${tarjetas.map(([k, t, d, h]) => `<button class="juego-t ${k}" data-j="${k}"><span class="jt-ico">${k === 'diag' ? '🔒︎' : k === 'esc' ? '⑂' : '⚡︎'}</span><strong>${esc(t)}</strong><span>${esc(d)}</span>${h ? '<em>Hecho ★</em>' : ''}</button>`).join('')}</div>`;
  el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => ({ diag: () => autodiagnostico(el, G), esc: () => escenario(el, G), reto: () => reto(el, G) })[b.dataset.j]());
}
const volver = (el, G) => `<button class="btn li volver" id="volver">← Juegos</button>`;
function escenario(el, G) {
  const E = ESCENARIOS[G.n]; let i = 0; const m = [0, 0]; const huella = [];
  const barra = (lab, v, j) => `<div class="med"><span>${esc(lab)}</span><div class="mb"><i style="width:${Math.max(4, Math.min(100, 50 + v * 12.5))}%;background:${j ? 'var(--azul)' : 'var(--verde)'}"></i></div></div>`;
  const pintarPaso = () => {
    if (i >= E.pasos.length) return final();
    const p = E.pasos[i]; const ops = azar(p.ops.map((o, j) => ({ o, j })));
    el.innerHTML = `${volver(el, G)}<div class="esc-top"><span class="lugar">${esc(E.lugar)}</span><span>Decisión ${i + 1} de ${E.pasos.length}</span></div>
    <div class="meds">${E.medidores.map((l, j) => barra(l, m[j], j)).join('')}</div>
    <div class="escena">${foto(p.quien)}<div class="globo"><b>${esc(EQUIPO[qn(p.quien)]?.[0] || 'Alebrije')}</b><p>${esc(p.sit)}</p></div></div>
    <p class="q-preg" style="margin-top:14px">¿Qué hace el grupo?</p><div class="ops">${ops.map(({ o, j }) => `<button data-o="${j}">${esc(o[0])}</button>`).join('')}</div><div id="fb"></div>`;
    $('#volver').onclick = () => jugar(el, G);
    el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const o = p.ops[+b.dataset.o]; const [a, c] = o[1]; m[0] += a; m[1] += c; huella.push(a + c);
      el.querySelectorAll('[data-o]').forEach(z => z.disabled = true); b.classList.add(a + c > 0 ? 'bien' : a + c < 0 ? 'mal' : 'neutro');
      el.querySelector('.meds').innerHTML = E.medidores.map((l, j) => barra(l, m[j], j)).join('');
      $('#fb').innerHTML = `<div class="escena respuesta">${foto(p.quien, 'cara', a + c > 0 ? 'celebra' : a + c < 0 ? 'piensa' : 'explica')}<div class="globo ${a + c > 0 ? 'b' : a + c < 0 ? 'm' : ''}"><b>${esc(primer(p.quien))}</b><p>${esc(o[2])}</p><span class="efe">${E.medidores.map((l, j) => { const d = o[1][j]; return d ? `<em class="${d > 0 ? 'up' : 'dn'}">${l} ${d > 0 ? '+' : ''}${d}</em>` : ''; }).join('')}</span></div></div><p><button class="btn" id="sig">${i < E.pasos.length - 1 ? 'Siguiente decisión' : 'Ver cómo quedó'}</button></p>`;
      $('#sig').onclick = () => { i++; pintarPaso(); }; $('#sig').focus();
    });
  };
  const final = async () => {
    const tot = m[0] + m[1]; const txt = E.cierre.find(([min]) => tot >= min)[1]; const est = tot >= 6 ? 3 : tot >= 3 ? 2 : 1;
    el.innerHTML = `${volver(el, G)}<h2>${esc(E.titulo)}</h2><div class="meds grande-m">${E.medidores.map((l, j) => barra(l, m[j], j)).join('')}</div>
    <p class="estrellas-fin" aria-label="${est} de 3 estrellas">${'★'.repeat(est)}<span>${'★'.repeat(3 - est)}</span></p><p class="lead">${esc(txt)}</p>
    <div class="fila"><button class="btn oc" id="otra">Jugar otra vez</button><button class="btn li" id="vj">Volver a juegos</button></div>`;
    $('#otra').onclick = () => escenario(el, G); $('#vj').onclick = () => jugar(el, G); $('#volver').onclick = () => jugar(el, G);
    const P = prog(G.n); const patch = { escenario: true, estEsc: Math.max(est, P.estEsc || 0) };
    if (G.n > 0) Object.assign(patch, { juego: true, estJuego: Math.max(est, P.estJuego || 0) });
    await guardarProg(G.n, patch); if (est >= 2) confetiMini(); toast(P.escenario ? 'Partida guardada' : '+15 huellas · juego de decisiones');
  };
  pintarPaso();
}
function reto(el, G) {
  const ganar = async (err, msg) => { const P = prog(G.n); await guardarProg(G.n, { reto: true }); confetiMini(); toast(msg + (P.reto ? '' : ' +20 huellas')); };
  if (G.n === 1) {
    let i = 0, err = 0; const orden = azar(CLASIFICA);
    const paso = () => {
      if (i >= orden.length) { el.innerHTML = `${volver()}<h2>¿Tradicional o comunitaria?</h2><p class="grande">${orden.length}/${orden.length}</p><p class="lead">${err ? `Con ${err} tropiezo${err > 1 ? 's' : ''}.` : 'Sin un solo error.'}</p><button class="btn li" id="otra">Jugar otra vez</button>`; $('#otra').onclick = () => reto(el, G); $('#volver').onclick = () => jugar(el, G); ganar(err, 'Reto completado.'); return; }
      el.innerHTML = `${volver()}<h2>¿Tradicional o comunitaria?</h2><div class="q-top">${orden.map((_, j) => `<i class="${j < i ? 'b' : j === i ? 'a' : ''}"></i>`).join('')}</div><div class="tarjeta">${esc(orden[i][0])}</div>
      <div class="fila"><button class="btn ro" data-v="0">Tradicional</button><button class="btn ve" data-v="1">Comunitaria</button></div><p class="fb m" id="fb" hidden></p>`;
      $('#volver').onclick = () => jugar(el, G);
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (+b.dataset.v === orden[i][1]) { i++; paso(); } else { err++; const f = $('#fb'); f.hidden = false; f.textContent = 'Mira quién decide en esa frase.'; } });
    }; return paso();
  }
  if (G.n === 2) {
    let sel = null, err = 0; const ok = new Set(); const desc = azar(PRACTICAS.map((p, i) => [p[1], i]));
    const draw = (msg = '') => {
      el.innerHTML = `${volver()}<h2>Encuentra el dar que ya existe</h2><p class="lead">Toca una práctica y después su descripción.</p><div class="match">
      <div class="ops">${PRACTICAS.map((p, i) => `<button class="chip ${sel === i ? 'sel' : ''} ${ok.has(i) ? 'ok' : ''}" data-p="${i}" ${ok.has(i) ? 'disabled' : ''}>${esc(p[0])}</button>`).join('')}</div>
      <div class="ops">${desc.map(([d, i]) => `<button class="chip ${ok.has(i) ? 'ok' : ''}" data-d="${i}" ${ok.has(i) ? 'disabled' : ''}>${esc(d)}</button>`).join('')}</div></div><p class="ayuda" aria-live="polite">${esc(msg)}</p>`;
      $('#volver').onclick = () => jugar(el, G);
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { sel = +b.dataset.p; draw(); });
      el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { if (sel == null) return draw('Primero toca una práctica de la izquierda.'); if (+b.dataset.d === sel) { ok.add(sel); sel = null; draw(); if (ok.size === PRACTICAS.length) ganar(err, '¡Las encontraste todas!'); } else { err++; draw('Esa descripción es de otra práctica.'); } });
    }; return draw();
  }
  if (G.n === 3) {
    el.innerHTML = `${volver()}<h2>Arma la gobernanza</h2><p class="lead">¿Qué órgano se encarga de cada función?</p>${FUNCIONES.map((f, i) => `<label for="fu${i}">${esc(f[0])}</label><select id="fu${i}"><option value="">Elige</option>${ORGANOS.map((o, j) => `<option value="${j}">${esc(o)}</option>`).join('')}</select>`).join('')}<p style="margin-top:16px"><button class="btn" id="rev">Revisar</button></p><p class="fb" id="fb" hidden></p>`;
    $('#volver').onclick = () => jugar(el, G);
    $('#rev').onclick = () => { let b = 0; FUNCIONES.forEach((f, i) => { const s = $('#fu' + i); const ok = s.value !== '' && +s.value === f[1]; s.style.borderColor = ok ? 'var(--verde)' : 'var(--rojo)'; b += ok; }); const fb = $('#fb'); fb.hidden = false; if (b === FUNCIONES.length) { fb.className = 'fb b'; fb.textContent = 'Todo en su lugar.'; ganar(0, 'Gobernanza armada.'); } else { fb.className = 'fb m'; fb.textContent = `${b} de ${FUNCIONES.length}. Las rojas tienen otro dueño.`; } };
    return;
  }
  let lista = azar(PASOS);
  const draw = (msg = '', bien = false) => {
    el.innerHTML = `${volver()}<h2>Ordena la formalización</h2><p class="lead">Ponlos en el orden en que se hacen.</p><ol class="orden">${lista.map((p, i) => `<li><span>${i + 1}. ${esc(p)}</span><button data-u="${i}" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button><button data-d="${i}" aria-label="Bajar" ${i < lista.length - 1 ? '' : 'disabled'}>↓</button></li>`).join('')}</ol><button class="btn" id="rev">Revisar orden</button>${msg ? `<p class="fb ${bien ? 'b' : 'm'}">${esc(msg)}</p>` : ''}`;
    $('#volver').onclick = () => jugar(el, G);
    const sw = (a, b) => { [lista[a], lista[b]] = [lista[b], lista[a]]; draw(); };
    el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => sw(+b.dataset.u, +b.dataset.u - 1)); el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => sw(+b.dataset.d, +b.dataset.d + 1));
    $('#rev').onclick = () => { const b = lista.filter((p, i) => p === PASOS[i]).length; if (b === PASOS.length) { draw('Orden correcto.', true); ganar(0, 'Formalización ordenada.'); } else draw(`${b} de ${PASOS.length} en su lugar.`); };
  }; draw();
}

function autodiagnostico(el, G) {
  const r = S.diag[S.me] || {};
  el.innerHTML = `${volver()}<h2>Qué traigo a este equipo</h2><p class="priv">🔒︎ Privado: lo que escribas aquí solo lo ven tú y el equipo de TerritoriA. Tu grupo no lo ve.</p>
  <form id="fs">${PREGUNTAS_SEMILLA.map(([k, p, a]) => `<label for="d_${k}">${esc(p)}</label><p class="ayuda">${esc(a)}</p><textarea id="d_${k}" maxlength="1200">${esc(r[k] || '')}</textarea>`).join('')}
  <label for="conf">Mi confianza en este equipo: <output id="co">${r.confianza ?? 5}</output> de 10</label><input type="range" id="conf" min="1" max="10" value="${r.confianza ?? 5}">
  <label for="esp">Mi esperanza en este camino: <output id="eo">${r.esperanza ?? 5}</output> de 10</label><input type="range" id="esp" min="1" max="10" value="${r.esperanza ?? 5}">
  <p style="margin-top:16px"><button class="btn ve" type="submit">${S.diag[S.me] ? 'Actualizar mi autodiagnóstico' : 'Guardar mi autodiagnóstico'}</button></p></form>`;
  $('#volver').onclick = () => jugar(el, G);
  $('#conf').oninput = e => $('#co').textContent = e.target.value; $('#esp').oninput = e => $('#eo').textContent = e.target.value;
  $('#fs').onsubmit = async e => { e.preventDefault(); const d = { grupo: S.yo.grupo, nombre: S.yo.nombre, confianza: +$('#conf').value, esperanza: +$('#esp').value, fecha: hoy() }; PREGUNTAS_SEMILLA.forEach(([k]) => d[k] = $('#d_' + k).value.trim().slice(0, 1200)); await store.set('diagnostico/' + S.me, d); S.diag[S.me] = d; const yaEstaba = prog(0).juego; await guardarProg(0, { juego: true }); confetiMini(); toast(yaEstaba ? 'Autodiagnóstico actualizado' : 'Autodiagnóstico guardado · +30 huellas'); jugar(el, G); };
}

// --- Quiz por casos, con banco rotativo ---
function quiz(el, G) {
  const banco = BANCO[G.n].map((q, i) => ({ q, i })); const n = Math.min(nQuiz(G.n), banco.length), min = Math.min(minQuiz(G.n), n);
  const vistas = new Set(prog(G.n).vistas || []); let pool = banco.filter(x => !vistas.has(x.i)); if (pool.length < n) pool = banco;
  const ronda = azar(pool).slice(0, n).map(x => ({ ...x, ops: azar(x.q[1].map((o, j) => ({ o, ok: j === x.q[2] }))) }));
  let i = 0, bien = 0; const res = [];
  const paso = () => {
    if (i >= ronda.length) {
      const paso_ = bien >= min; const prev = prog(G.n).quiz ?? 0;
      guardarProg(G.n, { quiz: Math.max(prev, bien), vistas: ronda.map(x => x.i) });
      if (paso_) confetiMini();
      el.innerHTML = `<h2>${paso_ ? '¡Ronda superada!' : 'Casi. Vamos con otras preguntas'}</h2><p class="grande" style="color:${paso_ ? 'var(--verde)' : 'var(--rojo)'}">${bien}/${n}</p><p class="lead">${paso_ ? `Necesitabas ${min}.` : `Necesitas ${min} correctas. La próxima ronda trae casos que no has visto.`}</p><button class="btn ${paso_ ? 'li' : 'oc'}" id="otra">${paso_ ? 'Jugar otra ronda' : 'Nueva ronda'}</button>`;
      $('#otra').onclick = () => quiz(el, G); return;
    }
    const x = ronda[i]; const quien = x.q[4] || G.guia;
    el.innerHTML = `<h2 class="mas">Quiz ${esc(del(G))}</h2><div class="q-top">${ronda.map((_, j) => `<i class="${j < i ? (res[j] ? 'b' : 'm') : j === i ? 'a' : ''}"></i>`).join('')}</div>
    <p class="caso">Caso ${i + 1}</p><p class="q-preg">${esc(x.q[0])}</p><div class="ops">${x.ops.map((o, j) => `<button data-o="${j}"><span class="letra">${'ABC'[j]}</span>${esc(o.o)}</button>`).join('')}</div><div id="fb"></div>`;
    el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const o = x.ops[+b.dataset.o]; el.querySelectorAll('[data-o]').forEach(z => { z.disabled = true; if (x.ops[+z.dataset.o].ok) z.classList.add('bien'); }); if (!o.ok) b.classList.add('mal');
      res[i] = o.ok; if (o.ok) bien++;
      $('#fb').innerHTML = `<div class="escena respuesta">${foto(quien, 'cara', o.ok ? 'celebra' : 'piensa')}<div class="globo ${o.ok ? 'b' : 'm'}"><b>${esc(primer(quien))}</b><p>${o.ok ? '' : 'No era esa. '}${esc(x.q[3])}</p></div></div><p><button class="btn" id="sig">${i < ronda.length - 1 ? 'Siguiente caso' : 'Ver resultado'}</button></p>`;
      $('#sig').onclick = () => { i++; paso(); }; $('#sig').focus();
    });
  }; paso();
}

function aportar(el, G) {
  const g = miGrupo(); const lista = [];
  for (const [uid, a] of Object.entries(S.aportes)) (a.items || []).forEach(it => { if (it.grupo === g?.id && it.giro === G.n) lista.push({ ...it, uid }); });
  lista.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  el.innerHTML = `<h2>Tu voz en este movimiento</h2><p class="lead">Lo que escribas aquí lo leen tu grupo y el equipo de TerritoriA. Con esto ajustamos el acompañamiento.</p>
  <form id="fa"><label for="tipo">¿Qué quieres compartir?</label><select id="tipo"><option>Opinión</option><option>Pregunta</option><option>Aprendizaje</option><option>Idea para el territorio</option><option>Algo que no funcionó</option></select>
  <label for="txt">Tu aporte</label><textarea id="txt" maxlength="1500" required placeholder="Por ejemplo: en la vereda la minga se organiza por WhatsApp y siempre la convoca la misma señora."></textarea><p><button class="btn oc" type="submit">Publicar · +15 huellas</button></p></form>
  <div class="feed">${lista.length ? lista.map(a => `<div class="ap"><div class="m">${esc(a.tipo)} · ${esc(nombreDe(a.uid))} · ${esc(a.fecha)}</div><div>${esc(a.texto)}</div></div>`).join('') : '<p class="ayuda">Todavía nadie de tu grupo ha escrito en este movimiento.</p>'}</div>`;
  $('#fa').onsubmit = async e => { e.preventDefault(); const texto = $('#txt').value.trim(); if (!texto) return; const mine = JSON.parse(JSON.stringify(S.aportes[S.me]?.items || [])); mine.push({ giro: G.n, grupo: g.id, tipo: $('#tipo').value, texto: texto.slice(0, 1500), fecha: hoy(), ts: Date.now() }); $('#txt').value = ''; await store.set('aportes/' + S.me, { items: mine.slice(-200) }); toast('Aporte publicado · +15 huellas'); };
}

function estadoSol(s) {
  if (s.estado === 'aprobada') return `<p class="estado ok">Aprobado por el equipo de TerritoriA el ${esc(s.fechaRev || '')}.${s.nota ? ' «' + esc(s.nota) + '»' : ''}</p>`;
  if (s.estado === 'reforzar') return `<p class="estado ref">El equipo pidió reforzar este movimiento${s.nota ? ': «' + esc(s.nota) + '»' : '.'} Ajusten y vuelvan a enviar.</p>`;
  return `<p class="estado pend">Solicitud enviada el ${esc(s.fecha)}. El equipo la está revisando.</p>`;
}
function compuerta(el, G) {
  const g = miGrupo(); const s = sol(g.id, G.n); const P = prog(G.n);
  const reqs = [['Viste el video', !!P.visto], [G.n === 0 ? 'Llenaste tu autodiagnóstico' : 'Jugaste el juego de decisiones', G.n === 0 ? !!S.diag[S.me] || !!P.juego : !!P.juego], [`Pasaste el quiz (${minQuiz(G.n)} o más)`, (P.quiz ?? 0) >= minQuiz(G.n)]];
  const listo = reqs.every(r => r[1]); const sig = G.n < 4 ? 'el ' + GIROS[G.n + 1].corto : 'la consolidación';
  el.innerHTML = `<div class="compu"><div class="puerta ${s?.estado === 'aprobada' ? 'abierta' : ''}"><i></i><i></i></div><div><h2>Compuerta hacia ${esc(sig)}</h2><p class="lead" style="margin:0">El paso no es automático. El equipo de TerritoriA revisa lo que hizo el grupo y aprueba o pide reforzar.</p></div></div>
  ${s ? estadoSol(s) : ''}<h3 class="mas">Tu parte</h3><ul class="req">${reqs.map(r => `<li class="${r[1] ? 'si' : ''}">${esc(r[0])}</li>`).join('')}</ul>
  <form id="fp"><h3 class="mas" style="margin-top:14px">Lo que el grupo debe tener</h3>${G.criterio.map((c, i) => `<label class="check"><input type="checkbox" id="cr${i}" ${s?.criterios?.[i] ? 'checked' : ''}> ${esc(c)}</label>`).join('')}
  <label for="ev">Evidencias: enlaces, documentos o lo que el equipo debe revisar</label><textarea id="ev" maxlength="2000">${esc(s?.evidencias || '')}</textarea>
  <p style="margin-top:14px"><button class="btn ve" type="submit" ${listo && s?.estado !== 'aprobada' ? '' : 'disabled'}>${s && s.estado !== 'aprobada' ? 'Actualizar solicitud' : 'Pedir que abran la compuerta'}</button></p>${listo ? '' : '<p class="ayuda">Completa tu parte para poder enviar la solicitud.</p>'}</form>`;
  $('#fp').onsubmit = async e => { e.preventDefault(); await store.set(`solicitudes/${g.id}_${G.n}`, { grupo: g.id, giro: G.n, criterios: G.criterio.map((_, i) => $('#cr' + i).checked), evidencias: $('#ev').value.trim().slice(0, 2000), por: S.me, fecha: hoy(), ts: Date.now(), estado: 'pendiente' }); toast('Solicitud enviada al equipo'); };
}

// ---------------- Panel del equipo ----------------
// Resumen, grupos con su código, respuestas agrupadas por grupo y por movimiento, compuertas,
// autodiagnósticos, contenidos y modo prueba para reiniciar el juego.
let eqTab = 'resumen', eqGrupo = null, fil = { grupo: '', persona: '', tema: '', solo: false, mov: '', tipo: '', q: '' }, edG = 0, edSec = 'textos';
const abiertos = new Set(); let limpiarPan = false;
const gn = id => S.grupos.find(g => g.id === id)?.nombre || 'Sin grupo';
const grupoDe = id => S.grupos.find(g => g.id === id);
const miembrosDe = gid => Object.entries(S.miembros).filter(([, m]) => m.grupo === gid);
const aportesTodos = () => { const all = []; for (const [uid, a] of Object.entries(S.aportes)) (a.items || []).forEach((it, ix) => all.push({ ...it, uid, key: uid + '_a' + (it.ts || ix) })); return all; };
const nombreMov = n => n === 0 ? 'Centro' : GIROS[n].corto + ' · ' + GIROS[n].etapa;
function hechoDe(m, uid, gid, n, k) {
  const P = m?.progreso?.[n] || {};
  switch (k) {
    case 'ver': return !!P.visto;
    case 'jugar': return n === 0 ? !!S.diag[uid] || !!P.juego : !!P.juego;
    case 'quiz': return (P.quiz ?? 0) >= minQuiz(n);
    case 'aportar': return aportesDe(uid, n) > 0;
    case 'compuerta': return sol(gid, n)?.estado === 'aprobada';
  }
  return false;
}
function avanceGrupo(gid) { const ms = miembrosDe(gid); if (!ms.length) return 0; let t = 0; for (const [uid, m] of ms) for (const G of GIROS) for (const [k] of KINDS) if (hechoDe(m, uid, gid, G.n, k)) t++; return Math.round(t / (ms.length * 25) * 100); }
function ultimaAct(gid) { let t = 0; for (const [uid, m] of miembrosDe(gid)) { t = Math.max(t, m.act || 0); for (const i of S.aportes[uid]?.items || []) t = Math.max(t, i.ts || 0); } for (const s of Object.values(S.solicitudes)) if (s.grupo === gid) t = Math.max(t, s.ts || 0); return t; }
const haceCuanto = ts => { if (!ts) return 'Sin actividad todavía'; const d = Math.floor((Date.now() - ts) / 864e5); return d <= 0 ? 'Activo hoy' : d === 1 ? 'Activo ayer' : 'Activo hace ' + d + ' días'; };
const conversar = d => d && (d.confianza <= 4 || d.esperanza <= 4);
const alertasDe = gid => Object.entries(S.diag).filter(([uid, d]) => (d.grupo || S.miembros[uid]?.grupo) === gid && conversar(d)).length;
function espMini(nv, px = 56) {
  const vuelta = (v, on) => { let d = ''; for (let t = v * 6.2832; t <= (v + 1) * 6.2832 + 0.01; t += 0.2) { const r = 4 + 1.75 * t; d += (d ? 'L' : 'M') + (50 + r * Math.cos(t)).toFixed(1) + ' ' + (50 + r * Math.sin(t)).toFixed(1); } return `<path d="${d}" fill="none" stroke="${COLORES_ESPIRAL[v + 1]}" stroke-linecap="round" ${on ? 'stroke-width="6.5"' : 'stroke-width="4" stroke-dasharray="0.1 7" opacity=".6"'}/>`; };
  return `<svg viewBox="0 0 100 100" width="${px}" height="${px}" aria-hidden="true">${[0, 1, 2, 3].map(v => vuelta(v, v < nv)).join('')}<circle cx="50" cy="50" r="8" fill="#EBB145"/></svg>`;
}
const invitacion = g => `Hola, ${g.nombre}: ya pueden entrar a la ${NOMBRE}, el camino de aprendizaje y acompañamiento de TerritoriA.\n\n1. Abran este enlace: ${ENLACE}\n2. Escriban el código de su grupo: ${g.codigo}\n3. Pongan su nombre y empiecen por el Centro.\n\nCualquier duda, escríbanle a ${EQUIPO[qn(g.referente)]?.[0] || 'el equipo de TerritoriA'}.`;
async function copiar(txt, msg) {
  try { await navigator.clipboard.writeText(txt); toast(msg); return; } catch (e) { }
  const t = document.createElement('textarea'); t.value = txt; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } t.remove();
  toast(ok ? msg : 'Selecciona el texto y cópialo a mano');
}
const raizPan = () => $('#vEquipo');

function tarjetaGrupo(g) {
  const nv = nivel(g.id), ms = miembrosDe(g.id).length, av = avanceGrupo(g.id), pen = Object.values(S.solicitudes).some(s => s.grupo === g.id && s.estado === 'pendiente'), al = alertasDe(g.id), ap = aportesTodos().filter(a => a.grupo === g.id).length;
  return `<button class="gcard" data-gr="${esc(g.id)}" style="--gc:${colorG(g)}">
    <span class="gc-top">${espMini(Math.min(nv, 4), 58)}<span><b>${esc(g.nombre)}</b><span>${esc(g.territorio)}</span></span></span>
    <span class="gc-cod">${esc(g.codigo || 'Sin código')}</span>
    <span class="gc-mov">${nv >= 5 ? 'Terminó la espiral' : 'Abierto: ' + esc(nv === 0 ? 'el Centro' : GIROS[nv].corto + ' · ' + GIROS[nv].etapa)}</span>
    <span class="gc-bar" aria-hidden="true"><i style="width:${av}%"></i></span>
    <span class="gc-datos"><span>${ms} ${ms === 1 ? 'persona' : 'personas'}</span><span>${ap} ${ap === 1 ? 'aporte' : 'aportes'}</span><span>${av}% de avance</span></span>
    <span class="gc-alertas">${pen ? '<em class="b-oc">Compuerta por revisar</em>' : ''}${al ? `<em class="b-ro">${al} para conversar</em>` : ''}<em class="b-gr">${haceCuanto(ultimaAct(g.id))}</em></span>
  </button>`;
}
const tarjetaAcc = g => `<div class="gwrap">${tarjetaGrupo(g)}<div class="g-acc"><button class="btn li" data-edg="${esc(g.id)}" aria-label="Editar ${esc(g.nombre)}">Editar</button><button class="btn li borrar" data-borg="${esc(g.id)}" aria-label="Borrar ${esc(g.nombre)}">Borrar</button></div></div>`;
// Campos del grupo: los mismos para crear y para editar.
const camposGrupo = (p, g = {}) => `<div class="ng-campos g-form">
  <div><label for="${p}N">Nombre del grupo promotor</label><input type="text" id="${p}N" maxlength="80" value="${esc(g.nombre || '')}" placeholder="Grupo promotor de …"></div>
  <div><label for="${p}T">Territorio</label><input type="text" id="${p}T" maxlength="80" value="${esc(g.territorio || '')}" placeholder="Municipio, subregión o biorregión"></div>
  <div><label for="${p}C">Código del grupo</label><div class="cod-campo"><input type="text" id="${p}C" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(g.codigo || '')}" placeholder="Ej.: CHOCO-2026" aria-describedby="${p}Cm"><button type="button" class="btn li" id="${p}Sug">Sugerir uno</button></div><p class="cod-msg" id="${p}Cm" aria-live="polite"></p></div>
  <div><label for="${p}R">Acompañante de TerritoriA</label><select id="${p}R"><option value="">Elijan a la persona del equipo</option>${QUIENES.map(q => `<option value="${q}" ${g.referente && q === qn(g.referente) ? 'selected' : ''}>${esc(EQUIPO[q][0])}</option>`).join('')}</select><p class="cod-msg">La persona del equipo que sigue a este grupo. Su nombre sale en la invitación para que le escriban si tienen dudas.</p></div>
</div>`;
// Conecta los campos y devuelve una función que valida y entrega los datos (o null con el error a la vista).
function enlazarCamposGrupo(root, p, err, excepto) {
  const q = s => root.querySelector(s); const c = q('#' + p + 'C'), m = q('#' + p + 'Cm');
  const ver = () => { const r = revisarCod(c.value, excepto); m.textContent = r.msg; m.className = 'cod-msg' + (r.ok ? ' si' : r.vacio ? '' : ' no'); return r; };
  c.oninput = ver; c.onblur = () => { c.value = formatoCod(c.value); ver(); };
  q('#' + p + 'Sug').onclick = () => { c.value = nuevoCodigo(q('#' + p + 'T').value || 'GRUPO'); ver(); c.focus(); };
  ver();
  return () => {
    const nombre = q('#' + p + 'N').value.trim(), territorio = q('#' + p + 'T').value.trim(), referente = q('#' + p + 'R').value; c.value = formatoCod(c.value); const r = ver();
    const falta = !nombre ? ['N', 'Falta el nombre del grupo.'] : !territorio ? ['T', 'Falta el territorio.'] : r.vacio ? ['C', 'Falta el código. Escriban uno o usen «Sugerir uno». Sin código no se puede crear el grupo.'] : !r.ok ? ['C', r.msg] : !referente ? ['R', 'Elijan quién de TerritoriA acompaña al grupo.'] : null;
    err.textContent = falta ? falta[1] : '';
    if (falta) { q('#' + p + falta[0]).focus(); return null; }
    return { nombre, territorio, referente, codigo: c.value };
  };
}
function editarGrupo(g) {
  if (!g) return;
  $('#dlgBox').innerHTML = `<form class="conf ed-g" id="fEG" novalidate><h2>Editar el grupo</h2>${camposGrupo('eg', g)}<p class="ayuda">Si cambian el código, el anterior deja de servir. Quienes ya entraron siguen en el grupo; las personas nuevas entran con el código nuevo.</p><div class="fila"><button class="btn ve" type="submit">Guardar cambios</button><button class="btn li" type="button" id="egNo">Cancelar</button></div><p class="ent-err" id="egErr" role="alert"></p></form>`;
  const f = $('#fEG'); const validar = enlazarCamposGrupo(f, 'eg', $('#egErr'), g.id);
  $('#egNo').onclick = () => $('#dlg').close();
  f.onsubmit = async e => { e.preventDefault(); const d = validar(); if (!d) return; const { id, ...r } = g; await store.set('grupos/' + g.id, { ...r, ...d }); $('#dlg').close(); toast(d.codigo !== g.codigo ? 'Grupo actualizado. Compartan el código nuevo' : 'Grupo actualizado'); };
  $('#dlg').showModal(); $('#egN').focus();
}
async function borrarGrupo(g) {
  if (!g) return;
  const ms = miembrosDe(g.id); const n = ms.length;
  const r = await confirmar('¿Borrar este grupo?', `Se borra «${esc(g.nombre)}» con su código <b style="white-space:nowrap">${esc(g.codigo || '')}</b>, su avance en la espiral y sus compuertas. No se puede deshacer.${n ? (n === 1 ? ' Si no marcan la casilla, la persona que ya entró queda sin grupo y conserva lo que escribió.' : ` Si no marcan la casilla, las ${n} personas que ya entraron quedan sin grupo y conservan lo que escribieron.`) : ''}`, 'Sí, borrar el grupo', 'ro', n ? `Borrar también a ${n === 1 ? 'la persona' : 'las ' + n + ' personas'} del grupo con su avance y sus respuestas` : null);
  if (!r) return;
  const rutas = ['grupos/' + g.id, 'estado/' + g.id, ...Object.keys(S.solicitudes).filter(k => S.solicitudes[k].grupo === g.id).map(k => 'solicitudes/' + k)];
  if (r === 2) for (const [uid] of ms) rutas.push('miembros/' + uid, 'aportes/' + uid, 'diagnostico/' + uid);
  let mal = 0; for (const x of rutas) { try { await store.del(x); } catch (e) { mal++; console.warn('borrar', x, e); } }
  if (eqTab === 'grupo' && eqGrupo === g.id) eqTab = 'grupos';
  S.clavePan = null; toast(mal ? `Grupo borrado, pero ${mal} registros no se pudieron borrar` : 'Grupo borrado'); pintar();
}
const respuesta = (a, meta) => { const on = !!S.dest[a.key]; return `<div class="resp ${on ? 'dest' : ''}"><div class="m"><button class="estrella" data-dest="${esc(a.key)}" aria-pressed="${on}" aria-label="${on ? 'Quitar de destacados' : 'Destacar'}">${on ? '★' : '☆'}</button>${meta}</div><div>${esc(a.texto)}</div></div>`; };
function tarjetaSol(s) {
  const G = GIROS[s.giro]; const ms = miembrosDe(s.grupo).map(([, m]) => m);
  return `<div class="sol"><h3>${esc(gn(s.grupo))} · compuerta ${esc(del(G))}</h3><p class="ayuda">Enviada el ${esc(s.fecha)} por ${esc(nombreDe(s.por))}</p>
    <ul class="req">${G.criterio.map((c, i) => `<li class="${s.criterios?.[i] ? 'si' : ''}">${esc(c)}</li>`).join('')}</ul><p><b>Evidencias:</b> ${esc(s.evidencias || 'Sin evidencias escritas')}</p>
    <p>${ms.map(m => { const p = m.progreso?.[s.giro] || {}; return `<span class="score">${esc(m.nombre || 'Sin nombre')}: quiz ${p.quiz ?? '–'}/${nQuiz(s.giro)}${p.juego ? ' · juego ' + '★'.repeat(p.estJuego || 1) : ''}</span>`; }).join('') || 'Sin integrantes'}</p>
    <label for="n_${esc(s.id)}">Nota para el grupo</label><input type="text" id="n_${esc(s.id)}" maxlength="400"><div class="fila" style="margin-top:10px"><button class="btn ve" data-ap="${esc(s.id)}">Aprobar y abrir ${esc(s.giro < 4 ? GIROS[s.giro + 1].corto : 'consolidación')}</button><button class="btn li" data-rf="${esc(s.id)}">Pedir refuerzo</button></div></div>`;
}

function panResumen() {
  const per = Object.keys(S.miembros).filter(id => S.miembros[id].grupo).length; const aps = aportesTodos(); const pend = Object.values(S.solicitudes).filter(s => s.estado === 'pendiente').sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const alert = Object.values(S.diag).filter(conversar).length;
  const kpis = [['#4D78B5', S.grupos.length, S.grupos.length === 1 ? 'grupo promotor' : 'grupos promotores'], ['#3E672F', per, per === 1 ? 'persona adentro' : 'personas adentro'], ['#E84360', aps.length, 'aportes en Tu voz'], ['#E3A126', pend.length, 'compuertas por revisar'], ['#994423', alert, 'personas para conversar']];
  const ult = aps.sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 6);
  return `<ul class="kpis">${kpis.map(([c, n, l]) => `<li class="cifra" style="--c:${c}"><b>${n}</b><span>${l}</span></li>`).join('')}</ul>
  <div class="pan-dos">
    <div><div class="pan-tit"><h2>Grupos promotores</h2><button class="btn ve" data-ir="grupos" style="min-height:40px">Crear grupo</button></div>
      <div class="gcards">${S.grupos.map(tarjetaAcc).join('') || `<div class="vacio"><b>Todavía no hay grupos.</b><span>Creen el primero y compartan su código con las personas del grupo promotor.</span><button class="btn ve" data-ir="grupos">Crear el primer grupo</button></div>`}</div></div>
    <div class="col-lat">
      <div class="caja"><h2>Por revisar</h2>${pend.length ? `<ul class="lista-rev">${pend.map(s => `<li><button data-irsol="1"><b>${esc(gn(s.grupo))}</b><span>Compuerta ${esc(del(GIROS[s.giro]))} · ${esc(s.fecha)}</span></button></li>`).join('')}</ul>` : '<p class="ayuda">No hay compuertas esperando. Cuando un grupo pida pasar, aparece aquí.</p>'}</div>
      <div class="caja"><h2>Lo último que escribieron</h2>${ult.length ? ult.map(a => `<button class="ult" data-gr="${esc(a.grupo)}" style="--gc:${colorG(grupoDe(a.grupo))}"><span class="m">${esc(gn(a.grupo))} · ${esc(nombreMov(a.giro))} · ${esc(a.tipo)}</span><span class="t">${esc(a.texto.length > 140 ? a.texto.slice(0, 140) + '…' : a.texto)}</span><span class="m">${esc(nombreDe(a.uid))} · ${esc(a.fecha)}</span></button>`).join('') : '<p class="ayuda">Todavía no hay aportes.</p>'}</div>
    </div>
  </div>`;
}
function panGrupos() {
  return `<form class="nuevo-g caja" id="fNG" novalidate><h2>Crear un grupo promotor</h2><p class="ayuda">Ustedes le ponen el código al grupo y se lo comparten solo a sus integrantes. Con ese código entran y todo lo que hagan queda junto. Sin código no se puede crear.</p>
    ${camposGrupo('ng')}
    <p style="margin-top:14px"><button class="btn ve" type="submit">Crear grupo</button></p><p class="ent-err" id="ngErr" role="alert"></p></form>
    <div class="pan-tit" style="margin-top:22px"><h2>Todos los grupos</h2></div><div class="gcards">${S.grupos.map(tarjetaAcc).join('') || '<p class="ayuda">Aún no hay grupos.</p>'}</div>`;
}
function panGrupo(g) {
  const nv = nivel(g.id); const ms = miembrosDe(g.id); const aps = aportesTodos().filter(a => a.grupo === g.id); const c = colorG(g);
  const puntosDe = (uid, m) => `<span class="puntos" aria-label="Avance por movimiento">${GIROS.map(G => `<span title="${esc(nombreMov(G.n))}" style="--c:${G.color}">${KINDS.map(([k]) => `<i class="${hechoDe(m, uid, g.id, G.n, k) ? 'on' : ''}"></i>`).join('')}</span>`).join('')}</span>`;
  const porMov = GIROS.map(G => {
    const n = G.n; const ap = aps.filter(a => a.giro === n).sort((a, b) => (b.ts || 0) - (a.ts || 0)); const s = sol(g.id, n);
    const pasaron = ms.filter(([uid, m]) => hechoDe(m, uid, g.id, n, 'quiz')).length;
    const k = 'g' + g.id + '_' + n; const abierto = abiertos.has(k) || (!abiertos.has('x' + k) && n === Math.min(nv, 4));
    const tipos = [...new Set(ap.map(a => a.tipo))];
    const tabla = ms.length ? `<table class="gtab"><thead><tr><th>Persona</th><th>Video</th><th>Juego</th><th>Quiz</th><th>Aportes</th></tr></thead><tbody>${ms.map(([uid, m]) => { const P = m.progreso?.[n] || {}; return `<tr><td>${esc(m.nombre || 'Sin nombre')}</td><td>${P.visto ? '✓' : '–'}</td><td>${n === 0 ? (S.diag[uid] ? 'Autodiagnóstico ✓' : '–') : P.juego ? '★'.repeat(P.estJuego || 1) : '–'}</td><td>${P.quiz != null ? P.quiz + '/' + nQuiz(n) : '–'}</td><td>${aportesDe(uid, n)}</td></tr>`; }).join('')}</tbody></table>` : '<p class="ayuda">Nadie ha entrado todavía.</p>';
    let diag = '';
    if (n === 0) { const ds = ms.filter(([uid]) => S.diag[uid]); diag = ds.length ? `<h4>Autodiagnósticos</h4><p>${ds.map(([uid]) => { const d = S.diag[uid]; return `<span class="score">${esc(S.miembros[uid]?.nombre || '')}: confianza ${d.confianza}/10 · esperanza ${d.esperanza}/10${conversar(d) ? ' <span class="alerta">Conversar</span>' : ''}</span>`; }).join('')}</p>${PREGUNTAS_SEMILLA.map(([kk, p]) => { const it = ds.filter(([uid]) => S.diag[uid][kk]); return it.length ? `<h5>${esc(p)}</h5>` + it.map(([uid]) => respuesta({ key: uid + '_' + kk, texto: S.diag[uid][kk] }, esc(S.miembros[uid]?.nombre || ''))).join('') : ''; }).join('')}` : '<h4>Autodiagnósticos</h4><p class="ayuda">Nadie lo ha llenado todavía.</p>'; }
    const voz = ap.length ? tipos.map(t => `<h5>${esc(t)} (${ap.filter(a => a.tipo === t).length})</h5>` + ap.filter(a => a.tipo === t).map(a => respuesta(a, `${esc(nombreDe(a.uid))} · ${esc(a.fecha)}`)).join('')).join('') : '<p class="ayuda">Sin aportes en este momento.</p>';
    const comp = s ? (s.estado === 'pendiente' ? tarjetaSol({ ...s, id: g.id + '_' + n }) : `<p class="estado ${s.estado === 'aprobada' ? 'ok' : 'ref'}">${s.estado === 'aprobada' ? 'Aprobada' : 'Se pidió reforzar'} el ${esc(s.fechaRev || '')}${s.nota ? ': «' + esc(s.nota) + '»' : ''}</p><p><b>Evidencias:</b> ${esc(s.evidencias || 'Sin evidencias escritas')}</p>`) : '<p class="ayuda">El grupo no ha pedido abrir esta compuerta.</p>';
    return `<details class="mov" data-k="${esc(k)}" ${abierto ? 'open' : ''} style="--gc:${G.color}"><summary><span class="mv-n">${esc(nombreMov(n))}</span>${esc(G.nombre)}<span class="cuenta">${ap.length} ${ap.length === 1 ? 'aporte' : 'aportes'} · ${pasaron}/${ms.length} pasaron el quiz${s ? ' · compuerta ' + (s.estado === 'aprobada' ? 'abierta' : s.estado === 'pendiente' ? 'por revisar' : 'en refuerzo') : ''}</span></summary>
      <div class="mov-in"><h4>Quién hizo qué</h4>${tabla}${diag}<h4>Tu voz</h4>${voz}<h4>Compuerta</h4>${comp}</div></details>`;
  }).join('');
  return `<p><button class="btn li volver" data-ir="resumen">← Todos los grupos</button></p>
  <section class="g-cab" style="--gc:${c}"><div class="g-cab-t">${espMini(Math.min(nv, 4), 84)}<div><h2>${esc(g.nombre)}</h2><p>${esc(g.territorio)} · acompaña ${esc(EQUIPO[qn(g.referente)]?.[0] || 'el equipo')} · creado el ${esc(g.fecha || '')}</p></div></div>
    <div class="g-cod"><span>Código del grupo</span><b class="cod-grande">${esc(g.codigo || 'Sin código')}</b><div class="fila"><button class="btn oc" id="cpCod">Copiar código</button><button class="btn li" id="cpInv">Copiar invitación</button><button class="btn li" id="egEditar">Editar grupo</button><button class="btn li borrar" id="egBorrar">Borrar grupo</button></div></div></section>
  <details class="caja inv"><summary>Ver el mensaje de invitación</summary><textarea id="invTxt" readonly rows="8">${esc(invitacion(g))}</textarea></details>
  <ul class="kpis" style="margin-top:14px">${[['#3E672F', ms.length, ms.length === 1 ? 'persona' : 'personas'], ['#4D78B5', avanceGrupo(g.id) + '%', 'de avance promedio'], ['#E84360', aps.length, 'aportes'], ['#E3A126', semillasGrupo(g.id), 'huellas del grupo'], ['#994423', alertasDe(g.id), 'para conversar']].map(([cc, n2, l]) => `<li class="cifra" style="--c:${cc}"><b>${n2}</b><span>${l}</span></li>`).join('')}</ul>
  <div class="caja"><h2>Personas del grupo</h2>${ms.length ? `<table class="gtab"><thead><tr><th>Nombre</th><th>Sector</th><th>Organización</th><th>Avance (Centro y 4 movimientos)</th><th>Huellas</th><th>Última vez</th></tr></thead><tbody>${ms.map(([uid, m]) => `<tr><td><b>${esc(m.nombre || 'Sin nombre')}</b>${conversar(S.diag[uid]) ? ' <span class="alerta">Conversar</span>' : ''}</td><td>${esc(m.sector || '')}</td><td>${esc(m.org || '')}</td><td>${puntosDe(uid, m)}</td><td>${semillasDe(m, uid)}</td><td>${esc(haceCuanto(m.act).replace('Activo ', ''))}</td></tr>`).join('')}</tbody></table>` : '<p class="ayuda">Todavía nadie entró con este código. Compartan la invitación.</p>'}</div>
  <div class="pan-tit" style="margin-top:20px"><h2>Lo que respondieron, por momento de la espiral</h2></div>
  ${porMov}
  <div class="caja ajuste" style="margin-top:16px"><h2>Ajustar el recorrido</h2><p class="ayuda">Normalmente el grupo avanza cuando ustedes aprueban su compuerta. Úsenlo solo si necesitan abrir o cerrar un movimiento a mano.</p>
    <div class="fila"><label for="egNv" style="margin:0">Movimiento abierto</label><select id="egNv" style="width:auto">${[0, 1, 2, 3, 4, 5].map(x => `<option value="${x}" ${x === nv ? 'selected' : ''}>${x === 5 ? 'Espiral completa' : esc(nombreMov(x))}</option>`).join('')}</select></div></div>`;
}
function panRespuestas() {
  const items = [];
  for (const a of aportesTodos()) items.push({ ...a, clase: a.tipo });
  for (const [uid, d] of Object.entries(S.diag)) for (const [k, p] of PREGUNTAS_SEMILLA) if (d[k]) items.push({ key: uid + '_' + k, uid, grupo: d.grupo || S.miembros[uid]?.grupo, giro: 0, clase: 'Autodiagnóstico', tipo: p, texto: d[k], fecha: d.fecha || '', ts: d.ts || 0 });
  const tiposAll = [...new Set(items.map(i => i.clase))];
  const q = sinTildes(fil.q).toLowerCase();
  const lst = items.filter(i => (!fil.grupo || i.grupo === fil.grupo) && (fil.mov === '' || i.giro === +fil.mov) && (!fil.tipo || i.clase === fil.tipo) && (!fil.solo || S.dest[i.key]) && (!q || sinTildes(i.texto + ' ' + nombreDe(i.uid)).toLowerCase().includes(q)));
  const grupos = [...S.grupos, ...(lst.some(i => !grupoDe(i.grupo)) ? [{ id: '__sin', nombre: 'Sin grupo', territorio: '' }] : [])];
  const bloques = grupos.map(g => {
    const de = lst.filter(i => (g.id === '__sin' ? !grupoDe(i.grupo) : i.grupo === g.id)); if (!de.length) return '';
    const k = 'r' + g.id; const ab = !abiertos.has('x' + k);
    return `<details class="rg" data-k="${esc(k)}" ${ab ? 'open' : ''} style="--gc:${colorG(g)}"><summary><span class="rg-n">${esc(g.nombre)}</span><span class="cuenta">${de.length} ${de.length === 1 ? 'respuesta' : 'respuestas'}${g.territorio ? ' · ' + esc(g.territorio) : ''}</span></summary><div class="mov-in">
      ${GIROS.map(G => { const dm = de.filter(i => i.giro === G.n).sort((a, b) => (b.ts || 0) - (a.ts || 0)); return dm.length ? `<h4 class="rg-mov" style="--c:${G.color}">${esc(nombreMov(G.n))} · ${dm.length}</h4>` + dm.map(i => respuesta(i, `${esc(i.clase === 'Autodiagnóstico' ? 'Autodiagnóstico · ' + i.tipo : i.tipo)} · ${esc(nombreDe(i.uid))}${i.fecha ? ' · ' + esc(i.fecha) : ''}`)).join('') : ''; }).join('')}</div></details>`;
  }).join('');
  return `<div class="filtros"><select id="fG" aria-label="Grupo"><option value="">Todos los grupos</option>${S.grupos.map(g => `<option value="${esc(g.id)}" ${fil.grupo === g.id ? 'selected' : ''}>${esc(g.nombre)}</option>`).join('')}</select>
    <select id="fM" aria-label="Momento"><option value="">Todos los momentos</option>${GIROS.map(G => `<option value="${G.n}" ${fil.mov === String(G.n) ? 'selected' : ''}>${esc(nombreMov(G.n))}</option>`).join('')}</select>
    <select id="fTi" aria-label="Tipo"><option value="">Todo tipo de respuesta</option>${tiposAll.map(t => `<option ${fil.tipo === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
    <input type="text" id="fQ" placeholder="Buscar una palabra o una persona" value="${esc(fil.q)}" aria-label="Buscar">
    <label class="check" style="margin:0"><input type="checkbox" id="fD" ${fil.solo ? 'checked' : ''}> Solo destacados</label></div>
    <p class="ayuda">${lst.length} ${lst.length === 1 ? 'respuesta' : 'respuestas'}, agrupadas por grupo y por momento de la espiral. Marquen con ☆ las que quieran retomar.</p>
    ${bloques || '<p class="lead">No hay respuestas con estos filtros.</p>'}`;
}
function panSolicitudes() {
  const pend = Object.values(S.solicitudes).filter(s => s.estado === 'pendiente').sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const hechas = Object.values(S.solicitudes).filter(s => s.estado !== 'pendiente').sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 12);
  return (pend.length ? pend.map(tarjetaSol).join('') : '<p class="lead">No hay compuertas por revisar.</p>') +
    (hechas.length ? `<h2 style="margin-top:22px;font-size:22px">Revisadas hace poco</h2>${hechas.map(s => `<div class="resp"><div class="m">${esc(gn(s.grupo))} · ${esc(nombreMov(s.giro))} · ${s.estado === 'aprobada' ? 'aprobada' : 'refuerzo'} · ${esc(s.fechaRev || '')}</div>${s.nota ? `<div>«${esc(s.nota)}»</div>` : ''}</div>`).join('')}` : '');
}
function panDiag() {
  const per = Object.entries(S.diag).filter(([id, d]) => (!fil.grupo || (d.grupo || S.miembros[id]?.grupo) === fil.grupo) && (!fil.persona || id === fil.persona));
  const temas = fil.tema ? PREGUNTAS_SEMILLA.filter(p => p[0] === fil.tema) : PREGUNTAS_SEMILLA;
  const prom = k => per.length ? (per.reduce((a, [, d]) => a + (d[k] || 0), 0) / per.length).toFixed(1) : '–';
  return `<div class="filtros"><select id="fG" aria-label="Grupo"><option value="">Todos los grupos</option>${S.grupos.map(g => `<option value="${esc(g.id)}" ${fil.grupo === g.id ? 'selected' : ''}>${esc(g.nombre)}</option>`).join('')}</select>
    <select id="fP" aria-label="Persona"><option value="">Todas las personas</option>${Object.entries(S.diag).map(([id, d]) => `<option value="${esc(id)}" ${fil.persona === id ? 'selected' : ''}>${esc(d.nombre || nombreDe(id))}</option>`).join('')}</select>
    <select id="fT" aria-label="Tema"><option value="">Todos los temas</option>${PREGUNTAS_SEMILLA.map(p => `<option value="${p[0]}" ${fil.tema === p[0] ? 'selected' : ''}>${esc(p[1])}</option>`).join('')}</select>
    <label class="check" style="margin:0"><input type="checkbox" id="fD" ${fil.solo ? 'checked' : ''}> Solo destacados</label></div>
    <div class="fila" style="margin-bottom:10px"><span class="score">${per.length} personas</span><span class="score">Confianza promedio ${prom('confianza')}</span><span class="score">Esperanza promedio ${prom('esperanza')}</span>${S.dl ? '<button class="btn li" id="csv" style="min-height:40px">Descargar CSV</button>' : ''}</div>
    ${temas.map(([k, p]) => { const items = per.filter(([id, d]) => d[k] && (!fil.solo || S.dest[id + '_' + k])); if (!items.length) return ''; return `<h3 class="mas" style="margin-top:18px">${esc(p)}</h3>` + items.map(([id, d]) => respuesta({ key: id + '_' + k, texto: d[k] }, `${esc(d.nombre || nombreDe(id))} · ${esc(gn(d.grupo || S.miembros[id]?.grupo))} · confianza ${d.confianza}/10 · esperanza ${d.esperanza}/10 ${conversar(d) ? '<span class="alerta">Conversar</span>' : ''}`)).join(''); }).join('') || '<p class="lead">Todavía no hay autodiagnósticos con estos filtros.</p>'}`;
}
function panPrueba() {
  const n = { p: Object.keys(S.miembros).length, a: aportesTodos().length, g: S.grupos.length, s: Object.keys(S.solicitudes).length };
  return `<div class="prueba"><p class="lead">Mientras prueban la plataforma pueden volver a empezar cuantas veces quieran. Hoy hay ${n.g} ${n.g === 1 ? 'grupo' : 'grupos'}, ${n.p} ${n.p === 1 ? 'persona' : 'personas'}, ${n.a} ${n.a === 1 ? 'aporte' : 'aportes'} y ${n.s} ${n.s === 1 ? 'solicitud de compuerta' : 'solicitudes de compuerta'}.</p>
    <div class="pr-grid">
      <div class="pr-card" style="--c:#E84360"><h3>Reiniciar el juego</h3><p>Borra el avance de todas las personas: sus datos de entrada, huellas, estrellas, aportes, autodiagnósticos, destacados y compuertas. <b>Los grupos y sus códigos se quedan</b>, así pueden volver a entrar de una.</p><button class="btn ro" data-reset="avance">Reiniciar el juego</button></div>
      <div class="pr-card" style="--c:#1C2F4E"><h3>Empezar de cero</h3><p>Hace lo mismo y además borra los grupos y sus códigos. Úsenlo antes de abrir la plataforma a los grupos de verdad.</p><button class="btn li" data-reset="todo">Borrar todo</button></div>
      <div class="pr-card" style="--c:#3E672F"><h3>Grupo de prueba</h3><p>Crea un grupo con su código para probar de inmediato, como si fueran un grupo promotor.</p><button class="btn ve" id="grPrueba">Crear grupo de prueba</button></div>
    </div>
    <p class="ayuda" style="margin-top:12px">Lo que cambiaron en Contenidos no se borra. Reiniciar afecta a todas las personas que usan la plataforma.</p><p class="ent-err" id="prEstado" aria-live="polite"></p></div>`;
}
async function reiniciar(todo) {
  const rutas = [...Object.keys(S.aportes).map(i => 'aportes/' + i), ...Object.keys(S.diag).map(i => 'diagnostico/' + i), ...Object.keys(S.dest).map(i => 'destacados/' + i), ...Object.keys(S.solicitudes).map(i => 'solicitudes/' + i), ...Object.keys(S.estados).map(i => 'estado/' + i), ...Object.keys(S.miembros).map(i => 'miembros/' + i), ...(todo ? S.grupos.map(g => 'grupos/' + g.id) : [])];
  S.reiniciando = true; let n = 0, mal = 0;
  for (const r of rutas) { try { await store.del(r); } catch (e) { mal++; console.warn('reiniciar', r, e); } n++; const e = $('#prEstado'); if (e) e.textContent = `Borrando ${n} de ${rutas.length}…`; }
  S.reiniciando = false;
  try { Object.keys(localStorage).filter(k => k.startsWith('ruta-')).forEach(k => localStorage.removeItem(k)); } catch (e) { }
  S.mapaUbicado = false; S.giro = 0; S.tab = 'ver'; iniSel = null; tipI = 0; S.clavePan = null; S.claveIni = null;
  toast(mal ? `Listo, pero ${mal} registros no se pudieron borrar` : todo ? 'Todo borrado. La plataforma quedó en cero' : 'Juego reiniciado. Los grupos y sus códigos siguen ahí');
  pintar();
}
async function crearGrupo(nombre, territorio, referente, codigo) {
  const id = 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e3).toString(36); codigo = formatoCod(codigo || nuevoCodigo(territorio));
  await store.set('grupos/' + id, { nombre, territorio, referente, codigo, creadoPor: S.me, fecha: hoy(), ts: Date.now() });
  return id;
}
async function preguntarReinicio(todo) {
  const ok = await confirmar(todo ? '¿Borrar todo?' : '¿Reiniciar el juego?', todo ? 'Se borran el avance de todas las personas y también los grupos con sus códigos. No se puede deshacer.' : 'Se borra el avance de todas las personas. Los grupos y sus códigos se quedan. No se puede deshacer.', todo ? 'Sí, borrar todo' : 'Sí, reiniciar');
  if (ok) { eqTab = 'prueba'; S.clavePan = null; pintar(); await reiniciar(todo); }
}

function accesoEquipo() {
  const R = raizPan(); const otra = S.email && !S.equipo; S.clavePan = null;
  R.innerHTML = `<section class="acceso"><div class="acc-caja"><h1>Panel del equipo</h1>
    ${otra ? `<p class="lead">Entraste con <b>${esc(S.email)}</b>, que no es una cuenta del equipo de TerritoriA.</p><p>Usa tu cuenta de Google que termina en @${esc(DOMINIO)}.</p>`
      : `<p class="lead">Es solo para el equipo de TerritoriA. Entra con tu cuenta de Google que termina en @${esc(DOMINIO)}.</p><p class="ayuda">Los grupos promotores no necesitan cuenta: entran desde el inicio con el código de su grupo.</p>`}
    <div class="fila"><button class="btn oc" id="btnGoogle">${otra ? 'Entrar con otra cuenta' : 'Entrar con Google'}</button>${otra ? '<button class="btn li" id="btnSalirEq">Cerrar esa sesión</button>' : ''}<button class="btn li" id="btnVolverIni">Volver al inicio</button></div>
    <p class="ent-err" id="accErr" role="alert"></p></div></section>`;
  $('#btnGoogle').onclick = async () => { $('#btnGoogle').disabled = true; try { await S.sb.entrarEquipo(); } catch (e) { console.warn(e); $('#btnGoogle').disabled = false; $('#accErr').textContent = 'No se pudo abrir el inicio de sesión de Google. Inténtalo otra vez.'; } };
  $('#btnSalirEq') && ($('#btnSalirEq').onclick = () => S.sb.salir());
  $('#btnVolverIni').onclick = () => ir('inicio');
}
function panel() {
  if (!S.equipo) return S.sb ? accesoEquipo() : undefined;
  const R = raizPan(); if (eqTab === 'grupo' && !grupoDe(eqGrupo)) eqTab = 'resumen';
  const quieto = eqTab === 'contenido' || S.reiniciando;
  const key = [quieto ? 'q' : S.ver, eqTab, eqGrupo, JSON.stringify(fil), edG, edSec, S.firmaEd].join('|');
  if (key === S.clavePan) return; S.clavePan = key;
  const pend = Object.values(S.solicitudes).filter(s => s.estado === 'pendiente').length;
  const T = [['resumen', 'Resumen'], ['grupos', `Grupos (${S.grupos.length})`], ['respuestas', 'Respuestas'], ['solicitudes', `Compuertas${pend ? ' (' + pend + ')' : ''}`], ['diag', 'Autodiagnósticos'], ['contenido', 'Contenidos'], ['prueba', 'Modo prueba']];
  const body = eqTab === 'resumen' ? panResumen() : eqTab === 'grupos' ? panGrupos() : eqTab === 'grupo' ? panGrupo(grupoDe(eqGrupo)) : eqTab === 'respuestas' ? panRespuestas() : eqTab === 'solicitudes' ? panSolicitudes() : eqTab === 'diag' ? panDiag() : eqTab === 'contenido' ? editorContenidos() : panPrueba();
  const limpiar = limpiarPan; limpiarPan = false;
  conservar(R, () => {
    R.innerHTML = `<div class="pan"><header class="pan-top"><div class="deco" aria-hidden="true"><i class="petalo am"></i><i class="petalo ve"></i></div>
      <div class="pan-cab"><div><h1>Panel del equipo</h1><p>Grupos promotores, sus códigos y todo lo que van respondiendo en la espiral.</p></div>${S.sb ? `<div class="pan-quien"><span>${esc(S.email || '')}</span><button class="btn li" id="btnSalir">Salir</button></div>` : '<button class="btn ro" id="btnReini">Reiniciar el juego</button>'}</div>
      <nav class="pan-nav" aria-label="Secciones del panel">${T.map(([k, l]) => `<button data-et="${k}" aria-current="${eqTab === k || (eqTab === 'grupo' && k === 'grupos')}">${l}</button>`).join('')}</nav></header>
      <div class="pan-body">${body}</div></div>`;
    enlazarPanel();
  }, limpiar);
}
function enlazarPanel() {
  const R = raizPan(); const q = s => R.querySelector(s); const qa = s => R.querySelectorAll(s);
  const volver = () => { S.clavePan = null; panel(); };
  qa('[data-et]').forEach(b => b.onclick = () => { eqTab = b.dataset.et; volver(); scrollTo({ top: 0 }); });
  qa('[data-ir]').forEach(b => b.onclick = () => { eqTab = b.dataset.ir; volver(); scrollTo({ top: 0 }); });
  qa('[data-irsol]').forEach(b => b.onclick = () => { eqTab = 'solicitudes'; volver(); });
  qa('[data-gr]').forEach(b => b.onclick = () => { if (!grupoDe(b.dataset.gr)) return; eqTab = 'grupo'; eqGrupo = b.dataset.gr; volver(); scrollTo({ top: 0 }); });
  qa('details[data-k]').forEach(d => d.ontoggle = () => { const k = d.dataset.k; if (d.open) { abiertos.add(k); abiertos.delete('x' + k); } else { abiertos.delete(k); abiertos.add('x' + k); } });
  q('#btnReini') && (q('#btnReini').onclick = () => preguntarReinicio(false));
  q('#btnSalir') && (q('#btnSalir').onclick = () => S.sb.salir());
  const fg = q('#fG'), fp = q('#fP'), ft = q('#fT'), fd = q('#fD'), fm = q('#fM'), fti = q('#fTi'), fq = q('#fQ');
  fg && (fg.onchange = () => { fil.grupo = fg.value; volver(); }); fp && (fp.onchange = () => { fil.persona = fp.value; volver(); }); ft && (ft.onchange = () => { fil.tema = ft.value; volver(); }); fd && (fd.onchange = () => { fil.solo = fd.checked; volver(); });
  fm && (fm.onchange = () => { fil.mov = fm.value; volver(); }); fti && (fti.onchange = () => { fil.tipo = fti.value; volver(); });
  let tq; fq && (fq.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { fil.q = fq.value; volver(); }, 280); });
  qa('[data-dest]').forEach(b => b.onclick = async () => { const k = b.dataset.dest; if (S.dest[k]) { delete S.dest[k]; await store.del('destacados/' + k); } else { S.dest[k] = { por: S.me, fecha: hoy() }; await store.set('destacados/' + k, S.dest[k]); } volver(); });
  const nivelar = async (gid, n, nota) => { const e = S.estados[gid] || {}; await store.set('estado/' + gid, { nivel: n, historial: [...(e.historial || []), { nivel: n, fecha: hoy(), por: S.me, nota: nota || '' }].slice(-50) }); };
  qa('[data-ap]').forEach(b => b.onclick = async () => { const s = S.solicitudes[b.dataset.ap]; if (!s) return; const nota = q('#n_' + CSS.escape(s.id)).value.trim(); b.disabled = true; const { id, ...r } = s; await store.set('solicitudes/' + s.id, { ...r, estado: 'aprobada', nota, revisor: S.me, fechaRev: hoy() }); await nivelar(s.grupo, Math.max(nivel(s.grupo), s.giro + 1), nota); toast('Compuerta abierta'); });
  qa('[data-rf]').forEach(b => b.onclick = async () => { const s = S.solicitudes[b.dataset.rf]; if (!s) return; const nota = q('#n_' + CSS.escape(s.id)).value.trim(); const { id, ...r } = s; await store.set('solicitudes/' + s.id, { ...r, estado: 'reforzar', nota, revisor: S.me, fechaRev: hoy() }); toast('Se pidió reforzar'); });
  q('#csv') && (q('#csv').onclick = async () => { const cols = ['nombre', 'grupo', 'confianza', 'esperanza', 'fecha', ...PREGUNTAS_SEMILLA.map(p => p[0])]; const qq = v => '"' + String(v ?? '').replace(/"/g, '""') + '"'; const rows = Object.entries(S.diag).map(([uid, d]) => cols.map(c => qq(c === 'grupo' ? gn(d.grupo || S.miembros[uid]?.grupo) : d[c])).join(',')); try { await S.dl.save({ filename: 'autodiagnosticos_espiral.csv', data: '﻿' + cols.join(',') + '\n' + rows.join('\n') }); } catch (e) { } });
  // crear grupo
  if (q('#fNG')) { const validar = enlazarCamposGrupo(q('#fNG'), 'ng', q('#ngErr'), null); q('#fNG').onsubmit = async e => { e.preventDefault(); const d = validar(); if (!d) return; const id = await crearGrupo(d.nombre, d.territorio, d.referente, d.codigo); limpiarPan = true; eqTab = 'grupo'; eqGrupo = id; S.clavePan = null; toast('Grupo creado. Ya pueden compartir su código'); panel(); scrollTo({ top: 0 }); }; }
  qa('[data-edg]').forEach(b => b.onclick = () => editarGrupo(grupoDe(b.dataset.edg)));
  qa('[data-borg]').forEach(b => b.onclick = () => borrarGrupo(grupoDe(b.dataset.borg)));
  // detalle de un grupo
  const g = eqTab === 'grupo' ? grupoDe(eqGrupo) : null;
  if (g) {
    q('#cpCod').onclick = () => copiar(g.codigo, 'Código copiado'); q('#cpInv').onclick = () => copiar(invitacion(g), 'Invitación copiada');
    q('#egEditar').onclick = () => editarGrupo(g);
    q('#egNv').onchange = e => nivelar(g.id, +e.target.value, 'Ajuste manual');
    q('#egBorrar').onclick = () => borrarGrupo(g);
  }
  // modo prueba
  qa('[data-reset]').forEach(b => b.onclick = () => preguntarReinicio(b.dataset.reset === 'todo'));
  q('#grPrueba') && (q('#grPrueba').onclick = async () => { const id = await crearGrupo('Grupo de prueba TerritoriA', 'Territorio de prueba', 'sebastian', nuevoCodigo('PRUEBA')); eqTab = 'grupo'; eqGrupo = id; S.clavePan = null; toast('Grupo de prueba creado'); panel(); scrollTo({ top: 0 }); });
  if (eqTab === 'contenido') enlazarEditor();
}

// --- Editor de contenidos: el equipo cambia textos, preguntas y juegos sin tocar código ---
const QUIENES = ['felipe', 'paulaj', 'leidy', 'simon', 'sebastian'];
const selQuien = (v, id) => `<select id="${id}" aria-label="Quién habla">${QUIENES.map(q => `<option value="${q}" ${q === qn(v) ? 'selected' : ''}>${esc(EQUIPO[q][0])}</option>`).join('')}</select>`;
function editorContenidos() {
  const G = GIROS[edG]; const editado = !!S.ediciones['giro' + edG];
  const secs = [['textos', 'Textos y consejos'], ['quiz', `Quiz (${BANCO[edG].length})`], ['juego', 'Juego de decisiones']];
  let h = `<div class="fila" style="margin-bottom:10px"><label for="edG" style="margin:0">Movimiento</label><select id="edG" style="max-width:280px">${GIROS.map(x => `<option value="${x.n}" ${x.n === edG ? 'selected' : ''}>${esc(x.n === 0 ? 'Centro' : x.corto)} · ${esc(x.nombre)}</option>`).join('')}</select>
    ${editado ? '<span class="score">Con cambios del equipo</span><button class="btn li" id="edReset" style="min-height:40px">Volver al original</button>' : '<span class="score">Contenido original</span>'}</div>
    <div class="tabs">${secs.map(([k, l]) => `<button aria-selected="${edSec === k}" data-es="${k}">${l}</button>`).join('')}</div><p class="ayuda">Los cambios se guardan para todos los grupos en cuanto los guardas.</p>`;
  if (edSec === 'textos') h += `<label for="eNom">Nombre del movimiento</label><input type="text" id="eNom" maxlength="80" value="${esc(G.nombre)}">
    <label for="ePre">Pregunta del movimiento</label><input type="text" id="ePre" maxlength="200" value="${esc(G.pregunta)}">
    <label for="eMet">Metáfora</label><textarea id="eMet" maxlength="600">${esc(G.metafora)}</textarea>
    <label for="ePro">Al terminar el movimiento</label><textarea id="ePro" maxlength="400">${esc(G.promesa)}</textarea>
    <label for="eDic">Consejos del guía (uno por línea)</label><textarea id="eDic" maxlength="2000" style="min-height:140px">${esc(G.dice.join('\n'))}</textarea>
    <label for="eCri">Criterios de la compuerta (uno por línea)</label><textarea id="eCri" maxlength="1200">${esc(G.criterio.join('\n'))}</textarea>
    <p style="margin-top:14px"><button class="btn ve" id="edGuardar">Guardar textos</button></p>`;
  if (edSec === 'quiz') h += `<div id="edQ">${BANCO[edG].map((q, i) => filaPregunta(q, i)).join('')}</div><div class="fila" style="margin-top:12px"><button class="btn li" id="edAdd">Agregar pregunta</button><button class="btn ve" id="edGuardar">Guardar preguntas</button></div>`;
  if (edSec === 'juego') { const E = ESCENARIOS[edG]; h += `<label for="eJT">Título del juego</label><input type="text" id="eJT" maxlength="80" value="${esc(E.titulo)}"><label for="eJL">Lugar</label><input type="text" id="eJL" maxlength="80" value="${esc(E.lugar)}">
    ${E.pasos.map((p, i) => `<fieldset class="edp"><legend>Decisión ${i + 1}</legend><label for="pq${i}">Quién plantea la situación</label>${selQuien(p.quien, 'pq' + i)}<label for="ps${i}">Situación</label><textarea id="ps${i}" maxlength="400">${esc(p.sit)}</textarea>
      ${p.ops.map((o, j) => `<div class="edo"><label for="po${i}_${j}">Opción ${'ABC'[j]}</label><input type="text" id="po${i}_${j}" maxlength="160" value="${esc(o[0])}"><label for="pr${i}_${j}">Lo que responde el guía</label><input type="text" id="pr${i}_${j}" maxlength="300" value="${esc(o[2])}">
      <div class="fila"><label for="pa${i}_${j}" style="margin:0">${esc(E.medidores[0])}</label><select id="pa${i}_${j}">${[-1, 0, 1].map(v => `<option ${v === o[1][0] ? 'selected' : ''}>${v}</option>`).join('')}</select><label for="pb${i}_${j}" style="margin:0">${esc(E.medidores[1])}</label><select id="pb${i}_${j}">${[-1, 0, 1].map(v => `<option ${v === o[1][1] ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>`).join('')}</fieldset>`).join('')}
    <p style="margin-top:14px"><button class="btn ve" id="edGuardar">Guardar juego</button></p>`; }
  return h;
}
function filaPregunta(q, i) {
  return `<fieldset class="edp" data-q="${i}"><legend>Pregunta ${i + 1}</legend><label for="qq${i}">Caso o pregunta</label><textarea id="qq${i}" maxlength="400">${esc(q[0])}</textarea>
  ${[0, 1, 2].map(j => `<div class="fila"><input type="radio" name="qk${i}" id="qk${i}_${j}" value="${j}" ${q[2] === j ? 'checked' : ''} aria-label="Marcar opción ${'ABC'[j]} como correcta"><input type="text" id="qo${i}_${j}" maxlength="200" value="${esc(q[1][j] || '')}" aria-label="Opción ${'ABC'[j]}" style="flex:1"></div>`).join('')}
  <label for="qe${i}">Explicación</label><input type="text" id="qe${i}" maxlength="300" value="${esc(q[3] || '')}"><div class="fila" style="margin-top:8px"><label for="qw${i}" style="margin:0">Explica</label>${selQuien(q[4] || GIROS[edG].guia, 'qw' + i)}<button class="btn li" data-qdel="${i}" style="min-height:40px">Quitar</button></div></fieldset>`;
}
function enlazarEditor() {
  const doc = () => JSON.parse(JSON.stringify(S.ediciones['giro' + edG] || {})); delete doc().id;
  const guardar = async (patch, msg) => { const d = doc(); delete d.id; await store.set('contenido/giro' + edG, { ...d, ...patch, por: S.me, fecha: hoy() }); toast(msg); };
  $('#edG').onchange = e => { edG = +e.target.value; S.clavePan = null; panel(); };
  raizPan().querySelectorAll('[data-es]').forEach(b => b.onclick = () => { edSec = b.dataset.es; S.clavePan = null; panel(); });
  $('#edReset') && ($('#edReset').onclick = async () => { if (!await confirmar('¿Volver al contenido original?', 'Se pierden los cambios que el equipo hizo en este movimiento.', 'Volver al original', 'oc')) return; await store.del('contenido/giro' + edG); toast('Contenido original restaurado'); });
  const lineas = id => $(id).value.split('\n').map(x => x.trim()).filter(Boolean);
  if (edSec === 'textos') $('#edGuardar').onclick = () => guardar({ nombre: $('#eNom').value.trim(), pregunta: $('#ePre').value.trim(), metafora: $('#eMet').value.trim(), promesa: $('#ePro').value.trim(), dice: lineas('#eDic'), criterio: lineas('#eCri') }, 'Textos guardados');
  if (edSec === 'quiz') {
    const leer = () => [...$('#edQ').querySelectorAll('[data-q]')].map(f => { const i = f.dataset.q; return { q: $('#qq' + i).value.trim(), ops: [0, 1, 2].map(j => $(`#qo${i}_${j}`).value.trim()), ok: +(f.querySelector(`[name=qk${i}]:checked`)?.value ?? 0), exp: $('#qe' + i).value.trim(), quien: $('#qw' + i).value }; }).filter(x => x.q && x.ops.every(Boolean));
    $('#edAdd').onclick = () => { const i = $('#edQ').children.length; $('#edQ').insertAdjacentHTML('beforeend', filaPregunta(['', ['', '', ''], 0, '', GIROS[edG].guia], i)); };
    $('#edQ').onclick = e => { const b = e.target.closest('[data-qdel]'); if (b) b.closest('fieldset').remove(); };
    $('#edGuardar').onclick = () => { const banco = leer(); if (banco.length < nQuiz(edG)) { toast(`Deja al menos ${nQuiz(edG)} preguntas completas`); return; } guardar({ banco }, 'Preguntas guardadas'); };
  }
  if (edSec === 'juego') $('#edGuardar').onclick = () => { const E = ESCENARIOS[edG]; guardar({ escenario: { titulo: $('#eJT').value.trim() || E.titulo, lugar: $('#eJL').value.trim() || E.lugar, pasos: E.pasos.map((p, i) => ({ quien: $('#pq' + i).value, sit: $('#ps' + i).value.trim(), ops: p.ops.map((o, j) => ({ t: $(`#po${i}_${j}`).value.trim(), r: $(`#pr${i}_${j}`).value.trim(), ef: [+$(`#pa${i}_${j}`).value, +$(`#pb${i}_${j}`).value] })) })) } }, 'Juego guardado'); };
}

// ---------------- Celebraciones ----------------
function confeti(ms = 3200, canvas = $('#confeti')) {
  const c = canvas, x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight; const cols = ['#EBB145', '#E84360', '#4D78B5', '#3E672F', '#F5F2EC', '#994423'];
  const ps = Array.from({ length: 160 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.6, v: 2 + Math.random() * 4, r: Math.random() * 6, s: 6 + Math.random() * 8, c: cols[Math.floor(Math.random() * cols.length)], w: Math.random() * 0.2 }));
  const t0 = performance.now(); const f = t => { x.clearRect(0, 0, c.width, c.height); for (const p of ps) { p.y += p.v; p.x += Math.sin(t / 300 + p.r) * 1.5; x.save(); x.translate(p.x, p.y); x.rotate(t / 200 * p.w + p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); } if (t - t0 < ms) requestAnimationFrame(f); else x.clearRect(0, 0, c.width, c.height); }; requestAnimationFrame(f);
}
function confetiMini() { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:55'; document.body.append(c); confeti(1800, c); setTimeout(() => c.remove(), 1900); }
function revisarFiesta() {
  const g = miGrupo(); if (!g) return; const n = nivel(g.id); let visto = 0; try { visto = +localStorage.getItem('ruta-nivel-' + g.id) || 0; } catch (e) { }
  if (n > visto) { try { localStorage.setItem('ruta-nivel-' + g.id, n); } catch (e) { } if (visto || n > 0) fiesta(n); }
}
function fiesta(n) {
  const G = GIROS[Math.min(n, 4)];
  $('#premio').innerHTML = `<div class="ale">${alebrije('celebra')}</div>
  <span class="sello">COMPUERTA ABIERTA</span><h2>${n >= 5 ? 'FT en movimiento' : esc(G.corto + ': ' + G.nombre)}</h2><div class="quien-fiesta">${foto(G.guia, 'cara', 'celebra', 'alto')}<p>${n >= 5 ? 'Terminaron la Ruta. Ahora sigue la consolidación, con el Movimiento al lado.' : `El equipo de TerritoriA revisó lo que hicieron y abrió el camino. ${esc(primer(G.guia))} los acompaña en esta etapa.`}</p></div><p><button class="btn oc" id="seguir">Seguir el camino</button></p>`;
  if ($('#dlg').open) $('#dlg').close(); $('#fiesta').classList.add('on'); confeti(5200); $('#seguir').focus();
  $('#seguir').onclick = () => { $('#fiesta').classList.remove('on'); S.mapaUbicado = false; if (S.vista !== 'ruta') ir('ruta'); irA(Math.min(n, 4)); };
}

// ---------------- Vistas: inicio, mi espiral y panel del equipo ----------------
const NOMBRE = 'Espiral Regenerativa del Territorio';
const ENLACE = 'https://claude.ai/artifact/HSDNZLBjVbFsQNHtSSw2DY';
const VISTAS = { inicio: '#vInicio', ruta: '#vRuta', equipo: '#vEquipo' };
function ir(v, quieto) {
  if (!VISTAS[v] || (v === 'equipo' && !S.equipo && !S.sb)) v = 'inicio';
  S.vista = v;
  for (const [k, sel] of Object.entries(VISTAS)) $(sel).hidden = k !== v;
  document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-current', b.dataset.v === v ? 'page' : 'false'));
  try { history.replaceState(null, '', '#' + v); } catch (e) { }
  S.claveIni = null; S.clavePan = null; S.clave = null; S.claveGuia = null; S.claveHero = null;
  pintar(); if (!quieto) scrollTo({ top: 0 });
}
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => ir(b.dataset.v));

// Lo que hace cada persona del equipo en la espiral
const ACOMPANA = {
  felipe: 'Acompaña el Centro: la intención colectiva y el sentido de la filantropía comunitaria.',
  paulaj: 'Acompaña el Encuentro y el Tejido: las conversaciones del grupo, el aprendizaje y la gobernanza.',
  simon: 'Acompaña el Territorio: el mapeo, la cartografía social y la Matriz.',
  sebastian: 'Acompaña el Tejido y la Regeneración: el relato, los aliados y la movilización de recursos.',
  leidy: 'Acompaña la Regeneración: la formalización, la contabilidad y el Régimen Tributario Especial.',
};
const ESTACIONES = [
  ['ver', 'Video', 'Una historia animada de dos minutos con el equipo y el alebrije.'],
  ['fichas', 'Fichas', 'Hojas de trabajo para imprimir y usar en las reuniones del grupo.'],
  ['jugar', 'Juego', 'Decisiones de la vida real del grupo, con consecuencias.'],
  ['quiz', 'Quiz', 'Casos cortos para que todo el grupo use las mismas palabras.'],
  ['aportar', 'Tu voz', 'Opiniones, preguntas e ideas que lee el grupo y el equipo.'],
  ['compuerta', 'Compuerta', 'El grupo pide pasar y TerritoriA revisa con ustedes y la abre.'],
];
// Medallones de la espiral del inicio (en una caja de 400 × 400)
const MEDALLAS = [[200, 200, 58], [298, 86, 44], [334, 270, 44], [104, 318, 44], [72, 120, 44]];
function espiralInicio(nv) {
  const vuelta = (v, on) => { let d = ''; for (let t = v * 6.2832; t <= (v + 1) * 6.2832 + 0.01; t += 0.1) { const r = 62 + 4.3 * t; d += (d ? 'L' : 'M') + (200 + r * Math.cos(t - 1.2)).toFixed(1) + ' ' + (200 + r * Math.sin(t - 1.2)).toFixed(1); } return `<path d="${d}" fill="none" stroke="${COLORES_ESPIRAL[v + 1]}" stroke-linecap="round" ${on ? `stroke-width="11" class="on" pathLength="1" style="--v:${v}"` : 'stroke-width="7" stroke-dasharray="0.1 15" opacity=".75"'}/>`; };
  return `<svg viewBox="0 0 400 400" class="esp-ini" aria-hidden="true"><circle cx="200" cy="200" r="190" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="2"/><circle cx="200" cy="200" r="150" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="2"/>${[0, 1, 2, 3].map(v => vuelta(v, v < nv)).join('')}</svg>`;
}
const recorte = n => escena(n, true);
let iniSel = null;
function inicio() {
  const R = $('#vInicio'); const g = miGrupo(); const nv = g ? nivel(g.id) : 0;
  const key = [S.me ? 1 : 0, g?.id || '', nv, S.equipo ? 1 : 0, S.grupos.map(x => x.id + (x.codigo || '')).join(',')].join('|');
  if (iniSel == null) iniSel = Math.min(nv, 4);
  if (key === S.claveIni) { bienvenida(); return; }
  S.claveIni = key;
  conservar(R, () => {
    R.innerHTML = `<div class="ini">
    <section class="ini-hero" aria-labelledby="tIni">
      <div class="deco" aria-hidden="true">
        <svg class="curvas" viewBox="0 0 620 420" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1.6"><path d="M310 70c88-4 170 46 176 128s-62 150-158 156-196-36-206-126 100-154 188-158z"/><path d="M312 108c62-2 124 32 128 92s-46 108-114 112-140-26-148-90 72-112 134-114z"/><path d="M300 26c120-8 232 58 240 170s-84 206-216 212-268-48-282-172 138-202 258-210z"/><path d="M290-18c150-10 290 72 300 212s-104 258-270 266-336-60-352-216 172-252 322-262z"/></svg>
        <i class="petalo am"></i><i class="petalo az"></i><i class="petalo ro"></i><i class="petalo ve"></i>
      </div>
      <div class="ini-txt">
        <h1 id="tIni">${NOMBRE}</h1>
        <p class="ini-lead">El camino de aprendizaje y acompañamiento de TerritoriA para grupos promotores que quieren crear una Fundación Territorial: de la intención colectiva a una Fundación que regenera su territorio.</p>
        <div id="iniEntrada">${g ? '' : formEntrada('inicio')}</div>
        ${S.equipo && !g ? '<p class="ini-eq">Eres del equipo de TerritoriA: crea los grupos y sus códigos en el <button class="enlace" data-v="equipo">Panel del equipo</button>.</p>' : ''}
      </div>
      <div class="ini-esp">${espiralInicio(g ? Math.min(nv, 4) : 0)}
        ${MEDALLAS.map(([x, y, r], n) => { const G = GIROS[n]; return `<button class="med ${n === 0 ? 'centro' : ''}" data-med="${n}" style="left:${x / 4}%;top:${y / 4}%;width:${r / 2}%;--mc:${G.color}" aria-label="${esc(n === 0 ? 'El Centro' : 'Movimiento ' + n + ', ' + G.etapa)}: ${esc(G.nombre)}">${recorte(n)}<span class="med-lab">${n === 0 ? 'El Centro' : n + ' · ' + esc(G.etapa)}</span></button>`; }).join('')}
        ${alebrije('vuela', 'ini-ale')}
      </div>
    </section>

    <section class="ini-sec" id="explora" aria-labelledby="tExp">
      <h2 id="tExp">Recorran la espiral</h2>
      <p class="ini-sub">Un centro y cuatro movimientos. En cada uno el grupo llega más lejos sin perder su centro. Toquen cada momento para ver qué van a hacer.</p>
      <div class="exp-tabs" role="tablist">${GIROS.map(G => `<button role="tab" data-exp="${G.n}" aria-selected="${G.n === iniSel}" style="--c:${G.color}"><span class="mini">${recorte(G.n)}</span><small>${G.n === 0 ? 'Punto de partida' : 'Movimiento ' + G.n}</small>${esc(G.n === 0 ? 'El Centro' : G.etapa)}</button>`).join('')}</div>
      <div class="exp-panel" id="expPanel" role="tabpanel"></div>
    </section>

    <section class="ini-sec banda" style="--c:#3F8F8C" aria-labelledby="tEst">
      <h2 id="tEst">Cada movimiento tiene sus estaciones</h2>
      <p class="ini-sub">El grupo avanza estación por estación. Al final, la compuerta: no se abre sola, la abre el equipo de TerritoriA después de revisar con ustedes.</p>
      <ol class="est-lista">${ESTACIONES.map(([k, nom, txt], i) => `<li style="--c:${['#B59E63', '#7E9459', '#3F8F8C', '#2F5D8C', '#E3A126', '#1C2F4E'][i]}"><span class="bola-i">${icono(k, 40)}</span><b>${nom}</b><span>${txt}</span></li>`).join('')}</ol>
    </section>

    <section class="ini-sec banda" style="--c:#EBB145" aria-labelledby="tEq">
      <h2 id="tEq">Quiénes los acompañan</h2>
      <p class="ini-sub">El equipo de TerritoriA camina con cada grupo. Toquen a cualquiera para recibir un consejo.</p>
      <div class="eq-grid">${QUIENES.map(q => `<button class="eq-card" data-eq="${q}"><span class="eq-fig">${foto(q, 'cara', 'normal', 'busto')}</span><b>${esc(EQUIPO[q][0])}</b><span class="rol">${esc(EQUIPO[q][1])}</span><span class="eq-ac">${esc(ACOMPANA[q])}</span><span class="eq-tip" id="tip_${q}" aria-live="polite"></span></button>`).join('')}</div>
    </section>

    <section class="ini-sec ini-tres" aria-label="Cómo se mide el avance">
      <div class="tres"><span class="pill-mini ve">✦ Huellas</span><h3>Lo que hacen</h3><p>Cada video, juego, quiz y aporte deja huellas. Las huellas de todo el grupo encienden su espiral, vuelta por vuelta.</p></div>
      <div class="tres"><span class="pill-mini oc">★ Estrellas</span><h3>Qué tan bien les fue</h3><p>Cada estación da hasta tres estrellas. El equipo las mira cuando el grupo pide abrir una compuerta.</p></div>
      <div class="tres"><span class="pill-mini az">◎ Compuertas</span><h3>Paso a paso</h3><p>Entre un movimiento y otro hay una compuerta. El grupo muestra lo que hizo y TerritoriA la abre o pide reforzar.</p></div>
    </section>
    <footer class="ini-pie"><img src="logo.png" alt="TerritoriA" width="120" height="40"><p>Movimiento de Fundaciones Territoriales. En, para y con la comunidad.</p>${S.sb && !S.equipo ? '<p class="pie-eq"><button type="button" class="enlace" id="lnkEquipo">Equipo de TerritoriA: entrar al panel</button></p>' : ''}</footer>
  </div>`;
    enlazarEntrada((gg, nuevo) => { if (nuevo) { S.giro = Math.min(nivel(gg.id), 4); S.tab = 'ver'; ir('ruta'); } });
    R.querySelectorAll('[data-v]').forEach(b => b.onclick = () => ir(b.dataset.v));
    $('#lnkEquipo') && ($('#lnkEquipo').onclick = () => ir('equipo'));
    R.querySelectorAll('[data-med]').forEach(b => b.onclick = () => { iniSel = +b.dataset.med; explorar(); $('#explora').scrollIntoView({ behavior: 'smooth' }); });
    R.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => { iniSel = +b.dataset.exp; explorar(); });
    R.querySelectorAll('[data-eq]').forEach(b => {
      const c = b.querySelector('canvas');
      b.onmouseenter = () => { c.dataset.pose = 'saludo'; }; b.onmouseleave = () => { c.dataset.pose = 'normal'; };
      b.onclick = () => { const q = b.dataset.eq; const pool = CONSEJOS.filter(x => x.q === q); const t = pool[Math.floor(Math.random() * pool.length)]; const el = $('#tip_' + q); el.innerHTML = `<i style="--tc:${TIPOS[t.t].color}">${esc(TIPOS[t.t].nombre)}</i>${esc(t.x)}`; c.dataset.pose = 'explica'; setTimeout(() => { if (c.dataset.pose === 'explica') c.dataset.pose = 'normal'; }, 2600); };
    });
    explorar(); bienvenida();
  });
}
function bienvenida() {
  const box = $('#iniEntrada'); const g = miGrupo(); if (!box || !g) return;
  const p = puntos(); const nv = nivel(g.id); const sg = semillasGrupo(g.id);
  const hechas = GIROS.reduce((a, G) => a + KINDS.filter(([k]) => estacion(G.n, k).hecho).length, 0);
  const html = `<div class="bienv"><div class="bv-top"><i>${esc((S.yo.nombre || '?')[0].toUpperCase())}</i><div><b>Hola, ${esc(S.yo.nombre.split(' ')[0])}</b><span>${esc(g.nombre)} · ${esc(g.territorio)}</span></div></div>
    <ul class="bv-datos"><li style="--c:#3E672F"><b>${sg}</b><span>huellas del grupo</span></li><li style="--c:#4D78B5"><b>${hechas}/25</b><span>estaciones tuyas</span></li><li style="--c:${GIROS[Math.min(nv, 4)].color}"><b>${nv >= 5 ? '✓' : nv === 0 ? 'Centro' : nv}</b><span>${nv >= 5 ? 'espiral completa' : nv === 0 ? 'punto de partida' : 'movimiento abierto'}</span></li></ul>
    <p class="ent-acc"><button class="btn oc" id="bvSeguir">Seguir en la espiral</button><button class="btn li" id="bvPerfil">Mis datos</button></p></div>`;
  if (box.dataset.h === html) return; box.dataset.h = html; box.innerHTML = html;
  $('#bvSeguir').onclick = () => ir('ruta'); $('#bvPerfil').onclick = perfil;
}
function explorar() {
  const G = GIROS[iniSel]; const g = miGrupo(); const el = $('#expPanel'); if (!el) return;
  document.querySelectorAll('[data-exp]').forEach(b => b.setAttribute('aria-selected', +b.dataset.exp === iniSel));
  const guias = [G.guia, G.guia2].filter(Boolean).map(qn);
  const estado = g ? (iniSel < nivel(g.id) ? ['si', 'Ya lo pasaron'] : iniSel === Math.min(nivel(g.id), 4) && nivel(g.id) < 5 ? ['aqui', 'Están aquí'] : ['no', 'Se abre con la compuerta anterior']) : null;
  el.style.setProperty('--c', G.color);
  el.innerHTML = `<div class="exp-izq"><div class="big">${escena(iniSel)}</div>
      <div class="exp-guias">${guias.map(q => `<div class="exp-g">${foto(q, 'cara', 'saludo', 'busto')}<span><b>${esc(EQUIPO[q][0])}</b>${esc(EQUIPO[q][1])}</span></div>`).join('')}</div></div>
    <div class="exp-der"><span class="exp-eta">${iniSel === 0 ? 'Punto de partida · El Centro' : 'Movimiento ' + iniSel + ' de 4 · ' + esc(G.etapa)}</span>${estado ? `<span class="exp-est ${estado[0]}">${estado[1]}</span>` : ''}
      <h3>${esc(G.nombre)}</h3>
      <p class="exp-preg"><span>La pregunta</span>${esc(G.pregunta)}</p>
      <h4>Lo que van a hacer</h4><ol class="exp-ses">${G.sesiones.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ol>
      <h4>Al terminar</h4><p>${esc(G.promesa)}</p>
      <h4>Para abrir la compuerta</h4><ul class="req">${G.criterio.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      ${g && estado[0] !== 'no' ? `<p style="margin-top:14px"><button class="btn" id="expIr">Ir a este momento</button></p>` : ''}</div>`;
  $('#expIr') && ($('#expIr').onclick = () => { S.giro = iniSel; S.tab = 'ver'; ir('ruta'); });
}

// ---------------- Pintar ----------------
function barra() {
  const y = S.yo, g = miGrupo();
  if (y?.nombre && g) { $('#yoNom').textContent = y.nombre.split(' ')[0] + ' · ' + g.nombre; $('#yoIni').textContent = y.nombre[0].toUpperCase(); }
  else { $('#yoNom').textContent = 'Entrar'; $('#yoIni').textContent = '?'; }
  const p = puntos(); $('#pSem').textContent = p.sem; $('#pEst').textContent = p.est;
}
function pintar() {
  barra();
  if (S.vista === 'inicio') return inicio();
  if (S.vista === 'equipo') return panel();
  mapa();
  if (!S.me) return;
  const k = [S.giro, tipI, tipTipo, miGrupo()?.id, miGrupo() ? semillasGrupo(miGrupo().id) : 0, JSON.stringify(GIROS[S.giro].dice)].join('|'); if (k !== S.claveGuia) { S.claveGuia = k; guia(); }
  const gg = miGrupo(); let ck = [S.giro, S.tab, gg?.id, abierto(S.giro), S.demo, !!S.yo?.nombre].join('|');
  if (S.tab === 'aportar') ck += '|' + Object.values(S.aportes).reduce((a, x) => a + (x.items || []).length, 0);
  if (S.tab === 'compuerta' && gg) ck += '|' + JSON.stringify(sol(gg.id, S.giro) || {}) + JSON.stringify(prog(S.giro));
  if (S.tab === 'ver') ck += '|' + !!prog(S.giro).visto;
  if (ck !== S.clave) { const keep = {}; ['#txt', '#ev'].forEach(q => { const e = $(q); if (e) keep[q] = e.value; }); S.clave = ck; cuaderno(); Object.entries(keep).forEach(([q, v]) => { const e = $(q); if (e && v) e.value = v; }); }
  else document.querySelectorAll('.tabs [data-t]').forEach(b => { if (b.dataset.t !== 'fichas' && estacion(S.giro, b.dataset.t)?.hecho && !b.querySelector('.ok')) b.insertAdjacentHTML('beforeend', ' <span class="ok">★</span>'); });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#fiesta').classList.contains('on')) $('#seguir')?.click(); });
const HASH0 = location.hash.slice(1); S.vista = HASH0 === 'ruta' ? 'ruta' : 'inicio';
// Enlace personal para seguir en otro dispositivo (#llave=...): se guarda antes de que cambie la dirección.
{ const m = HASH0.match(/^llave=([0-9a-f-]{36})$/i); if (m) { try { localStorage.setItem('espiral-llave', m[1].toLowerCase()); } catch (e) { } } }
ir(S.vista, true); conectar();
}
