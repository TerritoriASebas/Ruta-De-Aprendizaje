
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
