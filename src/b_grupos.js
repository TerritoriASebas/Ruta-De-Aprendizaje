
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
