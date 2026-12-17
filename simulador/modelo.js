// Modelo del simulador «Fundación Territorial en Movimiento».
// Cinco años de decisiones. Cada año se escogen hasta cuatro iniciativas y se decide cuánto invertir en
// formación del equipo y en conocer el territorio. Montos en millones de pesos (COP).

export const ANIOS = 5;
export const MAX_INI = 4;
export const META = { ifc: 0.65, meses: 3, dependencia: 40, deficit: 10 };

export const ETAPAS = {
  gob: { nombre: 'Grupo y gobernanza', color: '#1C2F4E' },
  ter: { nombre: 'Territorio y comunidad', color: '#3E672F' },
  rec: { nombre: 'Recursos y alianzas', color: '#B8862B' },
};

export const PERFILES = {
  montana: { nombre: 'Municipio cafetero de montaña', desc: 'Tradición de convites y cooperativas. Hay confianza entre vecinos, pero los ingresos dependen del precio del café y el agua escasea en verano.',
    base: { donantes: 45, rec: 25, conf: 35, capNat: 50, empresas: 6, prom: 0.28 }, evento: 'sequia' },
  costa: { nombre: 'Municipio costero', desc: 'Economía de turismo y pesca, población joven y desigualdad alta. Las crecientes y los temporales golpean a las comunidades ribereñas.',
    base: { donantes: 35, rec: 18, conf: 28, capNat: 40, empresas: 10, prom: 0.3 }, evento: 'creciente' },
  borde: { nombre: 'Borde urbano en crecimiento', desc: 'Barrios nuevos con mucha población que llegó hace poco. Hay más empresas y comercio, pero la gente se conoce menos.',
    base: { donantes: 30, rec: 15, conf: 22, capNat: 35, empresas: 14, prom: 0.35 }, evento: 'llegada' },
};

// Aporte del cooperante actual por año: disminuye hasta desaparecer.
const COOP_BASE = [60, 60, 50, 35, 20, 10];

// Catálogo de iniciativas. imp: impacto esperado en [Índice de Filantropía Comunitaria, Territorio, Finanzas].
// Los efectos se calculan en paso(); aquí van costo (una vez), carga de trabajo, año desde el que aparece y requisitos.
export const INICIATIVAS = [
  // --- Grupo y gobernanza ---
  { id: 'conflicto', et: 'gob', nom: 'Política de conflicto de interés', costo: 1, carga: 4, desde: 1,
    desc: 'Reglas escritas para declarar conflictos y apartarse de las decisiones. Protege la confianza cuando lleguen recursos y presiones.', imp: ['Medio', 'Bajo', 'Neutral'] },
  { id: 'comite', et: 'gob', nom: 'Comité comunitario de asignación', costo: 2, carga: 6, desde: 1,
    desc: 'Entre tres y siete personas de la comunidad, distintas al grupo, deciden a qué iniciativas van los recursos con criterios públicos.', imp: ['Alto', 'Medio', 'Neutral'] },
  { id: 'rotacion', et: 'gob', nom: 'Rotación de cargos y periodos', costo: 0, carga: 4, desde: 1,
    desc: 'Periodos definidos, renovación escalonada y tareas repartidas. El grupo deja de depender de una o dos personas.', imp: ['Bajo', 'Bajo', 'Neutral'] },
  { id: 'contable', et: 'gob', nom: 'Sistema contable y control dual', costo: 6, carga: 8, desde: 1,
    desc: 'Contabilidad ordenada, soportes de todo y firma conjunta de pagos. Es requisito para formalizarse y para recibir cooperación grande.', imp: ['Medio', 'Bajo', 'Negativo'] },
  { id: 'plan', et: 'gob', nom: 'Teoría de cambio y metas medibles', costo: 4, carga: 6, desde: 1,
    desc: 'Explicar qué cambio busca la Fundación y medirlo con pocas metas. Mejora el efecto de las demás iniciativas y la confianza de aliados.', imp: ['Bajo', 'Medio', 'Depende'] },
  { id: 'rte', et: 'gob', nom: 'Constituir la Fundación y solicitar el RTE', costo: 8, carga: 12, desde: 2, req: ['contable'],
    desc: 'Estatutos, registro, NIT, cuenta y solicitud del Régimen Tributario Especial. Desde el año siguiente, quien dona puede acceder a un descuento tributario.', imp: ['Medio', 'Bajo', 'Positivo'] },
  { id: 'direccion', et: 'gob', nom: 'Contratar una dirección ejecutiva', costo: 3, carga: 4, desde: 2,
    desc: 'Una persona dedicada a la operación. Aumenta mucho la capacidad del equipo, pero es un costo fijo de cada año.', imp: ['Bajo', 'Bajo', 'Negativo'] },
  { id: 'adhesion', et: 'gob', nom: 'Adhesión plena al Movimiento', costo: 2, carga: 4, desde: 3, req: ['rte'],
    desc: 'La Fundación constituida entra a la comunidad de práctica: intercambios, herramientas y acceso progresivo al Fondo Biorregional.', imp: ['Medio', 'Medio', 'Depende'] },
  // --- Territorio y comunidad ---
  { id: 'mapeo', et: 'ter', nom: 'Mapeo de activos y actores', costo: 3, carga: 8, desde: 1,
    desc: 'Lo que el territorio ya tiene y sabe hacer, quiénes son los actores y cómo se relacionan. Hace más efectivas las iniciativas del territorio.', imp: ['Bajo', 'Medio', 'Neutral'] },
  { id: 'circulo', et: 'ter', nom: 'Círculo de Dar', costo: 3, carga: 8, desde: 1,
    desc: 'Un grupo de personas reúne recursos y decide en conjunto a qué iniciativa apoyar. Trae donantes nuevos y crea el hábito de dar.', imp: ['Alto', 'Medio', 'Positivo'] },
  { id: 'convocatoria', et: 'ter', nom: 'Convocatoria anual de iniciativas', costo: 4, carga: 10, desde: 1,
    desc: 'Recursos para iniciativas comunitarias con criterios públicos. Funciona mejor si ya existe un comité comunitario que decida.', imp: ['Medio', 'Alto', 'Negativo'] },
  { id: 'rendicion', et: 'ter', nom: 'Rendición de cuentas pública', costo: 3, carga: 6, desde: 1,
    desc: 'Informe anual y asamblea abierta: qué se recibió, cómo se decidió y qué pasó. Sube la confianza y la recurrencia de quienes donan.', imp: ['Alto', 'Bajo', 'Neutral'] },
  { id: 'agua', et: 'ter', nom: 'Monitoreo comunitario del agua', costo: 6, carga: 8, desde: 1,
    desc: 'Vecinas y vecinos miden el caudal y la calidad del agua en fechas acordadas. Prepara al territorio para la temporada seca.', imp: ['Bajo', 'Alto', 'Negativo'] },
  { id: 'dia', et: 'ter', nom: 'Día de Dar', costo: 5, carga: 8, desde: 1,
    desc: 'Una jornada anual en la plaza para invitar a donar, mostrar iniciativas y celebrar lo logrado. Atrae muchas personas nuevas.', imp: ['Medio', 'Bajo', 'Positivo'] },
  { id: 'jovenes', et: 'ter', nom: 'Fondo para iniciativas de jóvenes', costo: 4, carga: 8, desde: 2,
    desc: 'Una línea de recursos que deciden y ejecutan jóvenes del territorio. Amplía la participación y trae nuevas personas.', imp: ['Medio', 'Medio', 'Negativo'] },
  { id: 'restauracion', et: 'ter', nom: 'Restauración de la microcuenca', costo: 18, carga: 12, desde: 3, req: ['agua'],
    desc: 'Aislamiento de nacimientos, cercas vivas y acuerdos con familias de la parte alta. Mejora el capital natural de forma duradera.', imp: ['Bajo', 'Alto', 'Negativo'] },
  // --- Recursos y alianzas ---
  { id: 'recurrentes', et: 'rec', nom: 'Campaña de donantes recurrentes', costo: 4, carga: 6, desde: 1,
    desc: 'Invitar a quienes ya donaron a hacerlo cada mes o cada año, con un agradecimiento y un informe sencillo.', imp: ['Alto', 'Bajo', 'Positivo'] },
  { id: 'alianza', et: 'rec', nom: 'Alianza con empresas locales', costo: 2, carga: 6, desde: 1,
    desc: 'Aportes de comercio y empresas del territorio. Más recursos locales; sin reglas de conflicto de interés puede generar desconfianza.', imp: ['Medio', 'Bajo', 'Positivo'] },
  { id: 'libre', et: 'rec', nom: 'Negociar recursos de libre destinación', costo: 0, carga: 4, desde: 1,
    desc: 'Pedir a cada aliado una parte flexible para la operación. Fortalece las reservas.', imp: ['Bajo', 'Bajo', 'Positivo'] },
  { id: 'plataforma', et: 'rec', nom: 'Plataforma digital de donación', costo: 8, carga: 6, desde: 1,
    desc: 'Donar desde el celular, con pagos recurrentes y noticias de las iniciativas. Tiene un costo fijo de mantenimiento.', imp: ['Medio', 'Bajo', 'Depende'] },
  { id: 'coop', et: 'rec', nom: 'Postular a cooperación internacional', costo: 3, carga: 10, desde: 2, req: ['contable'],
    desc: 'Una convocatoria grande por dos años. Trae muchos recursos y también informes, plazos y dependencia. Un plan con metas medibles mejora el resultado.', imp: ['Bajo', 'Medio', 'Positivo'] },
  { id: 'contrato', et: 'rec', nom: 'Ejecutar un programa de la alcaldía', costo: 0, carga: 14, desde: 2,
    desc: 'Un contrato por dos años para operar un programa municipal. Ingresos y costos altos, mucha carga de trabajo y riesgo para la independencia.', imp: ['Bajo', 'Medio', 'Depende'] },
  { id: 'patrimonial', et: 'rec', nom: 'Crear un fondo patrimonial', costo: 2, carga: 6, desde: 3, minReservas: 30,
    desc: 'Se trasladan reservas a un fondo cuyos rendimientos sostienen la operación año tras año. Requiere tener reservas suficientes.', imp: ['Medio', 'Bajo', 'Depende'] },
  { id: 'bio', et: 'rec', nom: 'Acceder al Fondo Biorregional', costo: 2, carga: 6, desde: 3, req: ['adhesion', 'rendicion'], reqAlguna: ['circulo', 'convocatoria'],
    desc: 'Recursos de un fondo común del Movimiento para la regeneración del territorio. Exige práctica de dar probada y rendición de cuentas.', imp: ['Medio', 'Alto', 'Positivo'] },
];
export const POR_ID = Object.fromEntries(INICIATIVAS.map(i => [i.id, i]));
// Carga de trabajo que dejan cada año las iniciativas ya adoptadas
const CARGA_CONT = { comite: 3, convocatoria: 6, rendicion: 3, agua: 3, coop: 8, contrato: 12, plataforma: 2, circulo: 3, jovenes: 4, dia: 3, alianza: 2, bio: 3, contable: 2 };

// Eventos entre un año y otro: la decisión se toma antes de escoger las iniciativas del año indicado.
export function eventoDe(anio, perfil) {
  if (anio === 2) return { id: 'empresa', titulo: 'Una empresa ofrece un aporte grande', texto: 'Una empresa agroindustrial ofrece 40 millones al año durante dos años, pero quiere escoger a qué veredas va el recurso.', ops: [
    ['Aceptar si el comité comunitario decide y la empresa participa solo en definir las líneas', 'a'],
    ['Aceptar tal como viene', 'b'],
    ['Agradecer y no aceptar por ahora', 'c']] };
  if (anio === 3) {
    const E = { sequia: ['La quebrada se secó en verano', 'Varias veredas se quedaron sin agua durante seis semanas. Las familias piden ayuda.'], creciente: ['Una creciente afectó a los barrios ribereños', 'Cuarenta familias perdieron enseres y la escuela quedó sin clases dos semanas.'], llegada: ['Llegaron muchas familias nuevas al barrio', 'En un año llegaron cerca de tres mil personas. Hay tensiones con los vecinos antiguos por los servicios.'] }[PERFILES[perfil].evento];
    return { id: 'clima', titulo: E[0], texto: E[1], ops: [
      ['Abrir un fondo de emergencia con recursos propios y un comité de vecinos', 'a'],
      ['Gestionar la respuesta con la alcaldía y acompañar a las familias', 'b'],
      ['No intervenir: no es el propósito de la Fundación', 'c']] };
  }
  if (anio === 4) return { id: 'elecciones', titulo: 'Elecciones locales', texto: 'Dos candidaturas a la alcaldía piden el respaldo público de la Fundación. Una de ellas promete un contrato si gana.', ops: [
    ['Declarar la independencia política y ofrecer a todas las candidaturas los mismos datos del territorio', 'a'],
    ['Respaldar a la candidatura con más opciones', 'b'],
    ['Guardar silencio', 'c']] };
  if (anio === 5) return { id: 'sucesion', titulo: 'La persona que impulsó el grupo se va', texto: 'Quien coordinó la Fundación desde el comienzo se muda a otra ciudad por razones familiares.', ops: [
    ['Activar la sucesión que el grupo había acordado', 'a'],
    ['Contratar rápidamente a alguien de afuera', 'b'],
    ['Repartir sus tareas entre las personas del grupo', 'c']] };
  return null;
}

const cl = (x, a, b) => Math.max(a, Math.min(b, x));
const r1 = x => Math.round(x * 10) / 10;

export function estadoInicial(perfil, nombre) {
  const B = PERFILES[perfil].base;
  const s = { perfil, nombre: nombre || 'Fundación Territorial del Río Claro', anio: 0, f: {}, hist: [], dec: [], ev: {}, fb: [], fbPrev: [], fbExtra: [],
    donantes: B.donantes, rec: B.rec, conf: B.conf, capNat: B.capNat, empBase: B.empresas, prom: B.prom,
    conoc: 20, capac: 45, part: 25, decCom: 0, ini: 0, iniAcum: 0, reservas: 25, fondoPat: 0, pend: {} };
  s.fin = { personas: r1(B.donantes * B.prom), empresas: B.empresas, coop: COOP_BASE[0], bio: 0, rend: 0, contrato: 0, operacion: 38, formacion: 5, conocimiento: 3, programas: 0, asignado: 12, ejecucion: 0 };
  totales(s); s.hist.push(foto(s));
  return s;
}
function totales(s) {
  const F = s.fin;
  F.ingresos = r1(F.personas + F.empresas + F.coop + F.bio + F.rend + F.contrato);
  F.costos = r1(F.operacion + F.formacion + F.conocimiento + F.programas + F.asignado + F.ejecucion);
  F.resultado = r1(F.ingresos - F.costos);
  s.local = F.costos ? (F.personas + F.empresas) / F.costos * 100 : 0;
  const mayor = Math.max(F.coop, F.bio, F.contrato, s.empGrande || 0);
  s.depend = F.ingresos ? mayor / F.ingresos * 100 : 0;
  s.meses = F.costos ? s.reservas / (F.costos / 12) : 0;
  s.ifc = ifc(s);
}
// Índice de Filantropía Comunitaria: de 0,1 a 1. Combina la parte de los costos que cubre el territorio, la recurrencia de donantes, la decisión comunitaria y la confianza.
export function ifc(s) {
  const c = (x, m) => cl(x / m, 0, 1);
  const v = 0.3 * c(s.local, 80) + 0.2 * c(s.rec, 90) + 0.25 * c(s.decCom, 100) + 0.25 * c(s.conf, 100);
  return Math.round((0.1 + 0.9 * v) * 100) / 100;
}
function foto(s) {
  return { anio: s.anio, reservasIni: s.reservasIni ?? s.reservas, movs: s.movs || [], ifc: s.ifc, local: r1(s.local), rec: Math.round(s.rec), decCom: Math.round(s.decCom), conf: Math.round(s.conf), donantes: Math.round(s.donantes), part: Math.round(s.part),
    capNat: Math.round(s.capNat), ini: s.ini, iniAcum: s.iniAcum, capac: Math.round(s.capac), conoc: Math.round(s.conoc), reservas: r1(s.reservas), fondoPat: r1(s.fondoPat), depend: Math.round(s.depend), meses: r1(s.meses), fin: { ...s.fin } };
}

// Qué iniciativas puede escoger el grupo este año (la lista cambia de un año a otro)
export function disponibles(s) {
  const a = s.anio + 1;
  return INICIATIVAS.filter(i => !s.f[i.id] && a >= i.desde).map(i => {
    const falta = (i.req || []).filter(r => !s.f[r]).map(r => POR_ID[r].nom);
    if (i.reqAlguna && !i.reqAlguna.some(r => s.f[r])) falta.push(i.reqAlguna.map(r => POR_ID[r].nom).join(' o '));
    if (i.minReservas && s.reservas < i.minReservas) falta.push(`reservas de al menos ${i.minReservas} millones`);
    return { ...i, falta };
  });
}
export function cargaDilemas(s, dec) {
  let c = 0; for (const D of dilemasDe(s.anio + 1)) { const r = dec.dilemas?.[D.id]; if (!r?.op) continue; c += D.ops.find(x => x.k === r.op).ef.carga || 0; if (r.modo === 'consenso') c += 2; }
  for (const t of s.temp || []) if (t.anios > 0) c += t.carga || 0; return c;
}
export function cargaDe(s, sel) { return 10 + sel.reduce((a, id) => a + POR_ID[id].carga, 0) + Object.keys(s.f).reduce((a, id) => a + (CARGA_CONT[id] || 0), 0); }

// Simula un año. dec = { sel: [ids], formacion, conocimiento, evento }
export function paso(s0, dec) {
  const s = JSON.parse(JSON.stringify(s0)); const a = s.anio + 1; s.anio = a; s.fbPrev = s.fb.filter(x => x.prox).map(x => x.prox); s.fb = []; s.fbExtra = [];
  const F = s.fin; const nuevoF = { personas: 0, empresas: 0, coop: 0, bio: 0, rend: 0, contrato: 0, operacion: 38, formacion: dec.formacion, conocimiento: dec.conocimiento, programas: 0, asignado: 12, ejecucion: 0 };
  const carga = cargaDe(s0, dec.sel) + cargaDilemas(s0, dec); const fc = cl(s.capac / carga, 0.4, 1); const fk = 0.75 + s.conoc / 200;
  const ev = dec.evento; const sel = new Set(dec.sel); const has = id => !!s.f[id] || sel.has(id);
  let nuevos = 8 + s.conf / 10; let dConf = 0, dRec = 0, dCap = 0, dCapNat = 0, reservasMov = 0, dDec = 0, cargaExtra = 0;
  s.movs = []; s.reservasIni = s0.reservas; s.fbDil = [];
  const mov = (txt, v) => { v = r1(v); if (!v) return; reservasMov += v; s.movs.push({ txt, v }); };
  // --- Evento del año ---
  const E = eventoDe(a, s.perfil);
  if (E && ev) {
    s.ev[E.id] = ev;
    if (E.id === 'empresa') {
      if (ev === 'a') { if (has('comite')) { dConf += 4; s.pend.empresa = 2; s.fbExtra.push('La empresa aceptó que el comité comunitario decida. El aporte llega este año y el próximo.'); } else { dConf -= 3; s.pend.empresa = 2; s.fbExtra.push('La empresa aceptó, pero sin un comité comunitario la decisión quedó en manos del grupo y hubo comentarios en el pueblo.'); } }
      if (ev === 'b') { dConf -= 9; s.pend.empresa = 2; s.decEmpresa = true; s.fbExtra.push('El aporte llegó, pero la empresa escoge las veredas. En la comunidad se dice que la Fundación «trabaja para la empresa».'); }
      if (ev === 'c') { dConf += has('rendicion') ? 3 : 1; s.fbExtra.push('La Fundación no aceptó el aporte condicionado. Algunas personas lo valoraron; otras preguntan de dónde saldrán los recursos.'); }
    }
    if (E.id === 'clima') {
      const prep = has('agua') || (has('mapeo') && s.perfil === 'borde');
      dCapNat -= s.perfil === 'borde' ? 0 : prep ? 4 : 10;
      if (ev === 'a') { mov('Fondo de emergencia', -20); dConf += 9; s.part += 30; s.fbExtra.push(prep ? 'El fondo de emergencia respondió rápido: el monitoreo y el mapeo mostraron dónde actuar primero.' : 'El fondo de emergencia ayudó a muchas familias, aunque sin información previa fue difícil priorizar.'); }
      if (ev === 'b') { dConf += 3; s.fbExtra.push('La gestión con la alcaldía funcionó a medias. La Fundación ganó presencia, pero no protagonismo.'); }
      if (ev === 'c') { dConf -= 8; s.fbExtra.push('Muchas familias esperaban que la Fundación hiciera algo. La confianza cayó.'); }
    }
    if (E.id === 'elecciones') {
      if (ev === 'a') { dConf += has('conflicto') ? 8 : 5; s.fbExtra.push('La declaración de independencia fue bien recibida por gente de todas las orillas.'); }
      if (ev === 'b') { dConf -= 14; s.pend.contratoPolitico = 1; s.fbExtra.push('La candidatura ganó y ofreció un contrato, pero la mitad del territorio ahora ve a la Fundación como parte de un grupo político.'); }
      if (ev === 'c') { if (has('conflicto')) { s.fbExtra.push('El silencio no causó problemas: la política de conflicto de interés ya dejaba clara la independencia.'); } else { dConf -= 6; s.fbExtra.push('Un integrante usó el nombre de la Fundación en campaña. Sin reglas escritas, nadie pudo impedirlo.'); } }
    }
    if (E.id === 'sucesion') {
      if (ev === 'a') { if (has('rotacion')) { dCap -= 3; s.fbExtra.push('La sucesión acordada funcionó: otra persona asumió la coordinación sin traumatismos.'); } else { dCap -= 14; dConf -= 3; s.fbExtra.push('No había una sucesión acordada. El grupo improvisó y se perdieron contactos clave.'); } }
      if (ev === 'b') { mov('Contratación de reemplazo', -10); dCap -= 6; dConf -= 3; s.fbExtra.push('La persona contratada tardó meses en conocer el territorio y a los aliados.'); }
      if (ev === 'c') { dCap -= has('rotacion') ? 5 : 15; s.fbExtra.push(has('rotacion') ? 'Como las tareas ya estaban repartidas, el grupo absorbió el cambio.' : 'Las tareas se repartieron, pero varias personas quedaron sobrecargadas.'); }
    }
  }
  // --- Dilemas internos del grupo ---
  s.modos = s.modos || []; s.recurr = s.recurr || []; s.temp = s.temp || []; s.d = s.d || {};
  for (const D of dilemasDe(a)) {
    const r = dec.dilemas?.[D.id]; if (!r?.op) continue; const o = D.ops.find(x => x.k === r.op); const e = o.ef; s.d[D.id] = r.op;
    dConf += e.conf || 0; dRec += e.rec || 0; dCap += e.capac || 0; s.part += e.part || 0; nuevos += e.nuevos || 0; dCapNat += e.nat || 0; dDec += e.dec || 0; cargaExtra += e.carga || 0;
    if (e.reservas) mov(`Dilema: ${D.titulo}`, e.reservas);
    if (e.asignado) s.asigExtra = (s.asigExtra || 0) + e.asignado;
    if (e.empAnual) s.recurr.push({ tipo: 'empresas', v: e.empAnual, txt: D.titulo });
    if (e.opAnual) s.recurr.push({ tipo: 'operacion', v: e.opAnual, txt: D.titulo });
    if (e.temp) s.temp.push({ ...e.temp, txt: D.titulo });
    if (e.decPerm) s.decPerm = (s.decPerm || 0) + e.decPerm;
    const modo = r.modo || 'votacion'; s.modos.push({ id: D.id, anio: a, modo });
    if (modo === 'consenso') { dCap += 1.5; cargaExtra += 2; } if (modo === 'coordinacion') dCap -= 2;
    s.fbDil.push({ id: D.id, titulo: D.titulo, op: o.t, modo, txt: o.fb });
  }
  if (s.modos.filter(m => m.modo === 'coordinacion').length >= 3 && !s.alertaCoord) { s.alertaCoord = 1; dCap -= 5; s.fbExtra.push('Varias decisiones difíciles las tomó solo la coordinación. Parte del grupo dejó de sentir que la Fundación es de todos: la capacidad bajó.'); }
  if (a === 4 && s.d.quien === 'a' && dec.evento !== 'a') { dConf -= 5; s.fbExtra.push('En plena campaña, la gente recordó que Elvira es esposa de un exalcalde. Sin una declaración de independencia, la Fundación quedó asociada a un grupo político.'); }
  if (a === 5 && s.d.denuncia === 'b') { dConf -= 8; s.fbExtra.push('Se supo lo de Julián y que el grupo lo manejó en privado. La confianza cayó más que si lo hubieran contado a tiempo.'); }

  // --- Iniciativas nuevas de este año ---
  const fb = (id, txt, prox) => s.fb.push({ id, txt, prox });
  for (const id of dec.sel) {
    const I = POR_ID[id]; s.f[id] = a; s.dec.push({ id, anio: a }); nuevoF.programas += I.costo;
    switch (id) {
      case 'conflicto': dConf += 5 * fc; fb(id, 'La política se socializó en asamblea. Las personas del grupo firmaron su declaración de conflictos.'); break;
      case 'comite': dConf += 3 * fc; fb(id, 'El comité quedó conformado con personas de distintas veredas y sectores.'); break;
      case 'rotacion': dCap += 3; fb(id, 'Los periodos y la renovación escalonada quedaron escritos. Las tareas se repartieron.'); break;
      case 'contable': dConf += 3 * fc; fb(id, 'Los soportes están al día y los pagos llevan doble firma. Los aliados lo notan.'); break;
      case 'plan': fb(id, 'La teoría de cambio quedó escrita con tres metas medibles. Ahora es más claro qué priorizar.'); break;
      case 'rte': s.pend.rte = 1; fb(id, 'La Fundación quedó constituida y la solicitud del RTE está en trámite.', 'La DIAN calificó a la Fundación en el Régimen Tributario Especial. Las donaciones ahora pueden dar descuento tributario y aumentaron.'); break;
      case 'direccion': dCap += 22; fb(id, 'La dirección ejecutiva empezó a trabajar. El equipo tiene más capacidad, pero el costo fijo subió.'); break;
      case 'adhesion': dCap += 8; dConf += 3; fb(id, 'La Fundación participó en su primer intercambio con otras Fundaciones Territoriales.'); break;
      case 'mapeo': s.conoc += 20 * fc; s.part += 10; fb(id, 'El mapa de activos reveló organizaciones y saberes que el grupo no conocía.'); break;
      case 'circulo': dRec += 6 * fc * fk; nuevos += 15 * fc * fk; fb(id, 'El primer Círculo de Dar reunió a vecinos que nunca habían donado y apoyó una iniciativa local.'); break;
      case 'convocatoria': fb(id, has('comite') ? 'La convocatoria recibió muchas propuestas y el comité decidió con criterios públicos.' : 'La convocatoria recibió propuestas, pero sin comité comunitario el grupo decidió solo y hubo reclamos.'); if (!has('comite')) dConf -= 5; break;
      case 'rendicion': dConf += 6 * fc; dRec += 4 * fc; fb(id, 'La asamblea de rendición de cuentas se llenó. La gente preguntó y opinó.'); break;
      case 'agua': fb(id, 'Veinte familias miden el agua cada mes. Ya se sabe qué nacimientos están en riesgo.'); break;
      case 'dia': nuevos += 25 * fc * fk; fb(id, 'El Día de Dar llenó la plaza. Muchas personas donaron por primera vez.'); break;
      case 'jovenes': nuevos += 10; fb(id, 'Los jóvenes conformaron su propio comité y lanzaron la primera ronda de iniciativas.'); break;
      case 'restauracion': dCapNat += 12 * fc * fk; fb(id, 'Se aislaron nacimientos y se firmaron acuerdos con familias de la parte alta.'); break;
      case 'recurrentes': dRec += 12 * fc; fb(id, 'Una parte de quienes donaron se comprometió a hacerlo cada mes.'); break;
      case 'alianza': if (!has('conflicto')) dConf -= 4; fb(id, has('conflicto') ? 'Cinco empresas locales firmaron aportes con reglas claras.' : 'Las empresas aportaron, pero algunas personas sospechan que compran influencia.'); break;
      case 'libre': mov('Recursos flexibles negociados con aliados', 12 * fc); fb(id, 'Los aliados aceptaron que una parte de sus aportes sea flexible.'); break;
      case 'plataforma': nuevos += 12 * fc; dRec += 4; fb(id, 'La plataforma ya recibe donaciones desde el celular.'); break;
      case 'coop': s.pend.coop = 2; s.coopMonto = has('plan') ? 70 : 40; fb(id, 'La propuesta fue enviada.', has('plan') ? 'La cooperación aprobó la propuesta completa: la teoría de cambio y las metas medibles convencieron.' : 'La cooperación aprobó una parte de la propuesta. Pidieron metas más claras.'); break;
      case 'contrato': s.pend.contrato = 2; dConf -= 6; fb(id, 'El contrato con la alcaldía se firmó. Trae recursos y mucha carga de trabajo.'); break;
      case 'patrimonial': { const m = Math.min(s.reservas * 0.6, 60); mov('Traslado al fondo patrimonial', -m); s.fondoPat += m; fb(id, `Se trasladaron ${Math.round(m)} millones al fondo patrimonial.`, 'El fondo patrimonial dio sus primeros rendimientos.'); break; }
      case 'bio': s.pend.bio = 9; fb(id, 'La Fundación fue aceptada en el Fondo Biorregional.'); break;
    }
  }
  if (sel.has('alianza') || sel.has('comite')) { /* efectos continuos abajo */ }
  // --- Efectos que siguen de iniciativas anteriores y de este año ---
  const fRTE = s.f.rte && s.f.rte < a ? 1.15 : 1; const fRTEe = s.f.rte && s.f.rte < a ? 1.2 : 1;
  if (s.f.rte && s.f.rte < a && s.pend.rte) { delete s.pend.rte; }
  if (s.f.direccion) { nuevoF.operacion += 35; if (s.f.direccion < a) dCap += 4; }
  if (s.f.contable) nuevoF.operacion += 5;
  if (s.f.plataforma) { nuevoF.operacion += 5; if (s.f.plataforma < a) nuevos += 10; }
  if (s.f.circulo) { nuevoF.personas += 8 * fRTE; nuevoF.asignado += 8; if (s.f.circulo < a) nuevos += 8; s.part += 10; }
  if (s.f.convocatoria) s.part += 15;
  if (s.f.jovenes) s.part += 10;
  if (s.f.rendicion) { if (s.f.rendicion < a) { dConf += 1.5; dRec += 1.5; } s.part += 20; }
  if (s.f.agua) { dCapNat += 3 * fk; s.part += 8; }
  if (s.f.restauracion && s.f.restauracion < a) dCapNat += 4;
  if (s.f.dia && s.f.dia < a) nuevos += 10;
  if (s.f.mapeo) s.part += 4;
  if (s.f.alianza) nuevoF.empresas += 12;
  if (s.f.comite) s.part += 6;
  if (s.f.adhesion && s.f.adhesion < a) dCap += 2;
  s.empGrande = 0; if (s.pend.empresa) { s.empGrande = s.ev.empresa === 'b' ? 35 : 25; nuevoF.empresas += s.empGrande; s.pend.empresa--; if (!s.pend.empresa) delete s.pend.empresa; }
  if (s.pend.coop && s.f.coop < a) { nuevoF.coop += s.coopMonto; nuevoF.operacion += 8; nuevoF.ejecucion += Math.round(s.coopMonto * 0.5); s.pend.coop--; if (!s.pend.coop) delete s.pend.coop; }
  if (s.pend.contrato) { nuevoF.contrato += 50; nuevoF.ejecucion += 42; s.pend.contrato--; if (!s.pend.contrato) delete s.pend.contrato; }
  if (s.pend.contratoPolitico) { nuevoF.contrato += 30; nuevoF.ejecucion += 24; delete s.pend.contratoPolitico; }
  if (s.pend.bio) { nuevoF.bio += 40; nuevoF.asignado += 22; dCapNat += 3; }
  // --- Dinámica de base ---
  nuevoF.coop += COOP_BASE[a];
  for (const x of s.recurr) { if (x.tipo === 'empresas') nuevoF.empresas += x.v; if (x.tipo === 'operacion') nuevoF.operacion += x.v; }
  s.temp = s.temp.filter(t => t.anios > 0); for (const t of s.temp) { nuevoF.coop += t.ingreso; nuevoF.ejecucion += t.ejec; cargaExtra += t.carga || 0; t.anios--; }
  if (s.asigExtra) { nuevoF.asignado += s.asigExtra; s.asigExtra = 0; }
  s.conf = cl(s.conf + dConf - (s.f.rendicion ? 0 : 1) + (s.meses < 1 ? -4 : 0), 0, 100);
  s.rec = cl(s.rec + dRec + (s.conf - 45) / 15 - (s.f.rendicion || s.f.recurrentes ? 0 : 2), 5, 90);
  s.donantes = Math.round(s.donantes * s.rec / 100 + nuevos * (0.8 + s.conf / 250));
  s.prom = s.prom * (s.f.recurrentes ? 1.04 : 1.0);
  nuevoF.personas = r1(nuevoF.personas + s.donantes * s.prom * fRTE);
  nuevoF.empresas = r1((nuevoF.empresas + s.empBase) * fRTEe + (s.f.patrimonial && s.f.patrimonial < a ? 10 : 0));
  const movLocal = nuevoF.personas + nuevoF.empresas;
  if (s.f.convocatoria) nuevoF.asignado += Math.max(8, Math.round(movLocal * 0.25));
  if (s.f.jovenes) nuevoF.asignado += Math.max(5, Math.round(movLocal * 0.08));
  nuevoF.rend = r1(s.fondoPat * 0.07); s.fondoPat = r1(s.fondoPat + (s.f.patrimonial && s.f.patrimonial < a ? 10 : 0));
  s.capac = cl(s.capac - (s.f.rotacion ? 3 : 6) + dec.formacion * 1.3 + dCap - (fc < 0.85 ? 4 : 0), 5, 100);
  s.conoc = cl(s.conoc - 3 + dec.conocimiento * 2, 0, 100);
  s.capNat = cl(s.capNat + dCapNat - (s.f.agua || s.f.restauracion ? 0 : 1), 0, 100);
  // Decisión comunitaria: parte de los recursos asignados que decide la comunidad
  let dc = 0; if (s.f.comite) dc = 45 + (s.f.convocatoria ? 25 : 0) + (s.f.jovenes ? 8 : 0); if (s.f.circulo) dc += s.f.comite ? 10 : 30; if (s.ev.empresa === 'b' && s.pend.empresa != null) dc -= 20; if (s.f.contrato && s.pend.contrato != null) dc -= 10;
  dc += (s.decPerm || 0); s.decCom = cl(s.decCom + (cl(dc, 0, 100) - s.decCom) * 0.5 + dDec, 0, 100);
  s.part = Math.round(cl(s.part * 0.8 + s.conf / 3, 0, 2000));
  s.fin = nuevoF; s.reservas = r1(s.reservas + reservasMov); totales(s); s.reservas = r1(s.reservas + s.fin.resultado); totales(s);
  s.ini = Math.round(s.fin.asignado / 5); s.iniAcum += s.ini;
  // --- Retroalimentación adicional, como en un tablero de gestión ---
  if (dec.formacion < 5) s.fbExtra.push(`Invirtieron ${dec.formacion} millones en formación del equipo este año. Sin formación, la capacidad del equipo baja y las iniciativas rinden menos.`);
  if (fc < 0.85) s.fbExtra.push(`La carga de trabajo (${carga}) superó la capacidad del equipo (${Math.round(s0.capac)}). Las iniciativas rindieron menos de lo esperado y hubo cansancio.`);
  if (s.reservas < 0) { s.fbExtra.push('Las reservas quedaron en negativo: la Fundación tuvo que aplazar pagos. Eso afecta la confianza.'); }
  else if (s.meses < 2) s.fbExtra.push(`Las reservas cubren ${r1(s.meses)} meses de operación. Lo recomendable son al menos ${META.meses}.`);
  if (s.depend > 50) s.fbExtra.push(`El mayor aportante representa el ${Math.round(s.depend)} % de los ingresos. Si se retira, la Fundación queda en riesgo.`);
  if (a === 3) s.fbExtra.push('El aporte del cooperante que acompañó el arranque se reduce a la mitad este año y termina el próximo.');
  s.hist.push(foto(s));
  return s;
}

export function evaluar(s) {
  const ok = { ifc: s.ifc >= META.ifc, meses: s.meses >= META.meses && s.fin.resultado >= -s.fin.costos * META.deficit / 100, depend: s.depend <= META.dependencia };
  const n = Object.values(ok).filter(Boolean).length;
  const texto = n === 3 ? 'La Fundación llegó a un Índice de Filantropía Comunitaria alto y es sostenible: tiene reservas y no depende de un solo aportante.'
    : ok.ifc ? 'La filantropía comunitaria avanzó mucho, pero la sostenibilidad financiera todavía es frágil.'
    : ok.meses && ok.depend ? 'Las finanzas están ordenadas, pero la comunidad todavía no se apropia de la Fundación: el índice no llegó a 0,65.'
    : 'La Fundación avanzó, pero no logró un índice alto ni una base financiera sólida. Revisen el resumen para ver qué decisiones pesaron más.';
  return { ok, n, texto };
}

// ---------------- Dilemas internos del grupo ----------------
// Dos por año. No tienen respuesta correcta: cada opción gana algo y pierde algo.
// ef: conf, rec, capac, part, nuevos, nat, dec (este año), decPerm (permanente), reservas (una vez), asignado (este año),
//     empAnual / opAnual (cada año desde ahora), temp {ingreso, ejec, anios, carga}, carga (este año).
export const DILEMAS = [
  { id: 'quien', anio: 1, titulo: '¿Quién ocupa el último cupo del grupo?',
    contexto: 'El grupo tiene siete personas y acordó llegar a ocho. Hay dos solicitudes: Elvira, esposa de un exalcalde, con contactos en empresas y en la gobernación; y Camilo, líder juvenil de una vereda alejada, que trabaja de jornalero y no tiene horario fijo.',
    voces: [['Rosa', 'lideresa comunal', 'Si entra Elvira, la gente va a decir que esto es la misma política de siempre con otro nombre.'], ['Andrés', 'comerciante', 'Sin contactos no vamos a conseguir ni un peso. Elvira abre puertas que nosotros ni sabemos dónde están.']],
    ops: [
      { k: 'a', t: 'Que entre Elvira', ef: { empAnual: 8, conf: -5 }, fb: 'Elvira trajo dos empresas aliadas. En las veredas se comenta que la Fundación «ya tiene dueña».' },
      { k: 'b', t: 'Que entre Camilo', ef: { part: 20, nuevos: 8, conf: 2, capac: -3 }, fb: 'Camilo movió a los jóvenes de las veredas, aunque falta a muchas reuniones por el trabajo.' },
      { k: 'c', t: 'Que entren los dos, aunque el grupo quede de nueve', ef: { empAnual: 5, part: 12, conf: -2, carga: 4 }, fb: 'Con nueve personas hay más redes, pero las reuniones se alargan y cuesta decidir.' }] },
  { id: 'hija', anio: 1, titulo: 'La hija de la coordinadora se postula',
    contexto: 'En la primera práctica de dar, la propuesta mejor calificada es la de la hija de Marta, la coordinadora del grupo. Es una buena propuesta: una biblioteca comunitaria en la vereda.',
    voces: [['Julián', 'docente', 'Es la mejor propuesta. Excluirla sería castigarla por ser hija de quien es.'], ['Doña Carmen', 'sabedora', 'Aunque gane limpio, nadie va a creer que fue limpio. Aquí todos nos conocemos.']],
    ops: [
      { k: 'a', t: 'Que compita; Marta declara el conflicto y no participa en la decisión', ef: { conf: -3, dec: 4 }, fb: 'La propuesta ganó. Unos lo vieron como una prueba de buenas reglas; otros siguen diciendo que «todo queda en familia».' },
      { k: 'b', t: 'Excluir la propuesta para evitar sospechas', ef: { conf: 2, part: -6, capac: -2 }, fb: 'Nadie habló de favoritismo, pero Marta se sintió castigada y varios jóvenes dejaron de presentar propuestas.' },
      { k: 'c', t: 'Que Marta deje la coordinación para que su hija pueda competir', ef: { capac: -8, conf: 4 }, fb: 'El gesto fue valorado en el pueblo, pero el grupo perdió a su mejor organizadora durante meses.' }] },
  { id: 'pago', anio: 2, titulo: '¿Pagarle a quienes más trabajan?',
    contexto: 'Dos personas sostienen casi toda la operación sin recibir pago y están agotadas. Una dice que si nada cambia, se retira.',
    voces: [['Marta', 'coordinadora', 'Si no le pagamos a nadie, esto se cae en seis meses. El voluntariado no alcanza para todo.'], ['Don Hernando', 'tesorero', 'Nacimos como voluntarios. Si nos pagamos entre nosotros, la gente va a decir que hicimos la Fundación para tener empleo.']],
    ops: [
      { k: 'a', t: 'Pagar un apoyo mensual a esas dos personas', ef: { opAnual: 12, capac: 12, conf: -4 }, fb: 'La operación se estabilizó. En el pueblo hubo comentarios sobre «los sueldos de la Fundación».' },
      { k: 'b', t: 'Seguir como voluntarios y repartir mejor las tareas', ef: { capac: -4, conf: 1 }, fb: 'El grupo se reorganizó, pero una de las dos personas se retiró a mitad de año.' },
      { k: 'c', t: 'Pagar solo por productos concretos, como informes o eventos', ef: { opAnual: 6, capac: 5, conf: -1 }, fb: 'El pago por productos alivió la carga sin crear sueldos fijos, aunque genera discusiones sobre qué se paga y qué no.' }] },
  { id: 'nombre', anio: 2, titulo: 'El apellido en el fondo',
    contexto: 'Una familia empresaria del municipio ofrece el aporte individual más grande que ha recibido la Fundación: 30 millones, si el fondo de iniciativas lleva su apellido.',
    voces: [['Andrés', 'comerciante', 'Es plata de una familia de aquí. ¿Qué tiene de malo reconocerla? Así otras familias se animan.'], ['Rosa', 'lideresa comunal', 'Si el fondo lleva un apellido, la gente va a sentir que es de esa familia y no de todos.']],
    ops: [
      { k: 'a', t: 'Aceptar con el apellido en el fondo', ef: { reservas: 30, conf: -4, decPerm: -5 }, fb: 'Llegaron los 30 millones. En las asambleas ya se habla del «fondo de los Restrepo».' },
      { k: 'b', t: 'Proponer otro reconocimiento: placa, informe y agradecimiento público', ef: { reservas: 12, conf: 1 }, fb: 'La familia aceptó, pero aportó menos: 12 millones.' },
      { k: 'c', t: 'Agradecer y no aceptar con esa condición', ef: { conf: 2, empAnual: -2 }, fb: 'La decisión fue coherente, pero la relación con esa familia y sus conocidos se enfrió.' }] },
  { id: 'tema', anio: 3, titulo: 'Plata para otro tema',
    contexto: 'Una agencia ofrece 50 millones al año, por dos años, para un programa de emprendimiento digital. No está entre las prioridades que definió la comunidad: agua y jóvenes rurales.',
    voces: [['Don Hernando', 'tesorero', 'Con el cooperante saliendo, decir que no a 100 millones es irresponsable.'], ['Doña Carmen', 'sabedora', 'La comunidad pidió agua y jóvenes, no aplicaciones. Si cambiamos de tema por la plata, ¿para qué le preguntamos?']],
    ops: [
      { k: 'a', t: 'Aceptar el programa completo', ef: { temp: { ingreso: 50, ejec: 34, anios: 2, carga: 8 }, conf: -5, decPerm: -10 }, fb: 'Los recursos llegaron y alivian la caja, pero el equipo dedica media semana a un tema que la comunidad no pidió.' },
      { k: 'b', t: 'Negociar que se adapte a las prioridades, aunque sea por menos dinero', ef: { temp: { ingreso: 25, ejec: 15, anios: 2, carga: 5 }, conf: 1 }, fb: 'La agencia aceptó un programa más pequeño con jóvenes rurales. Menos plata, más coherencia.' },
      { k: 'c', t: 'Rechazar la oferta', ef: { conf: 3 }, fb: 'La comunidad valoró la coherencia. La caja sigue igual de ajustada.' }] },
  { id: 'denuncia', anio: 3, titulo: 'Una denuncia interna',
    contexto: 'Un aliado cuenta que Julián, del grupo, usó contactos de la Fundación para venderle insumos a una empresa aliada. Julián es de los que más trabaja y niega haber hecho algo malo.',
    voces: [['Marta', 'coordinadora', 'Julián ha sostenido esto. Hablemos con él, que no se repita, y no hagamos un escándalo.'], ['Rosa', 'lideresa comunal', 'Si lo tapamos y se sabe, perdemos todo lo que hemos construido.']],
    ops: [
      { k: 'a', t: 'Revisarlo con un comité, aplicar las reglas y contarlo en la rendición de cuentas', ef: { conf: 3, capac: -6, empAnual: -2 }, fb: 'Julián se apartó del grupo. Fue doloroso, pero la comunidad vio que las reglas se aplican.' },
      { k: 'b', t: 'Hablar en privado con él y pedirle que no se repita', ef: { conf: -1 }, fb: 'El asunto quedó entre pocas personas. Julián sigue en el grupo.' },
      { k: 'c', t: 'Pedirle la renuncia sin dar explicaciones', ef: { capac: -6, conf: -3, part: -5 }, fb: 'Julián salió molesto y empezaron los rumores sobre por qué.' }] },
  { id: 'gastar', anio: 4, titulo: '¿Ahorrar o asignar más?',
    contexto: 'La comunidad pide duplicar lo que se asigna a iniciativas este año: hay propuestas buenas esperando. La tesorería quiere guardar porque el aporte del cooperante casi se acaba.',
    voces: [['Camilo', 'líder juvenil', 'Tenemos plata quieta mientras hay iniciativas esperando. Eso no es una Fundación, es un banco.'], ['Don Hernando', 'tesorero', 'Si gastamos ahora, el próximo año no podemos ni pagar la operación.']],
    ops: [
      { k: 'a', t: 'Duplicar lo que se asigna este año', ef: { asignado: 20, part: 25, conf: 5, rec: 3 }, fb: 'Se apoyaron muchas más iniciativas y la gente lo celebró. La caja quedó más apretada.' },
      { k: 'b', t: 'Guardar y mantener lo previsto', ef: { conf: -3, part: -10 }, fb: 'Las reservas quedaron protegidas. En la asamblea hubo reclamos: «¿para qué guardan la plata?».' },
      { k: 'c', t: 'Aumentar a la mitad de lo pedido', ef: { asignado: 10, part: 10, conf: 1 }, fb: 'Nadie quedó del todo contento, pero nadie se fue.' }] },
  { id: 'sueldo', anio: 4, titulo: 'Una candidata excelente, un salario alto',
    contexto: 'Para coordinar la Fundación, la mejor candidata pide un salario que duplica lo que gana un docente del municipio. Tiene experiencia con cooperación y con empresas.',
    voces: [['Andrés', 'comerciante', 'Si queremos profesionales, hay que pagar como profesionales.'], ['Doña Carmen', 'sabedora', 'En un pueblo donde todos se conocen, ese salario va a ser el tema de conversación en la plaza.']],
    ops: [
      { k: 'a', t: 'Contratarla con el salario que pide', ef: { opAnual: 30, capac: 15, conf: -4 }, fb: 'La capacidad del equipo dio un salto. Algunas personas que donan preguntaron a dónde va su aporte.' },
      { k: 'b', t: 'Ofrecer menos y contratar a alguien con menos experiencia', ef: { opAnual: 18, capac: 7 }, fb: 'La persona contratada aprende rápido, pero todavía depende mucho del grupo.' },
      { k: 'c', t: 'No contratar y seguir con el grupo', ef: { capac: -3 }, fb: 'El costo fijo no subió, pero el grupo sigue cargando con todo.' }] },
  { id: 'comite', anio: 5, titulo: 'Presión sobre el comité de asignación',
    contexto: 'Un grupo de líderes con mucha influencia critica al comité porque sus organizaciones no ganaron. Exigen dos puestos en el comité y amenazan con hablar mal de la Fundación en la emisora.',
    voces: [['Andrés', 'comerciante', 'Si no los incluimos, nos van a hacer la guerra en todo el municipio.'], ['Rosa', 'lideresa comunal', 'Si cedemos, el comité deja de ser de la comunidad y pasa a ser de los que gritan más duro.']],
    ops: [
      { k: 'a', t: 'Darles dos puestos en el comité', ef: { decPerm: -15, conf: -2, part: 5 }, fb: 'La crítica se calmó, pero el comité ahora tiene dos votos que responden a sus organizaciones.' },
      { k: 'b', t: 'Mantener el comité y hacer una audiencia pública que explique cada decisión', ef: { conf: 5, carga: 4 }, fb: 'La audiencia fue tensa, pero la mayoría entendió cómo se decidió.' },
      { k: 'c', t: 'Elegir el comité por votación abierta de la comunidad', ef: { decPerm: 8, part: 30, conf: -1, carga: 6 }, fb: 'Votaron cientos de personas. Algunos ganaron por popularidad más que por criterio.' }] },
  { id: 'crecer', anio: 5, titulo: '¿Crecer a otros municipios?',
    contexto: 'Dos municipios vecinos de la misma cuenca piden ser parte de la Fundación. Traen donantes y aliados, pero el equipo ya está al límite.',
    voces: [['Camilo', 'líder juvenil', 'La cuenca no termina en nuestro municipio. Crecer es coherente con lo que decimos.'], ['Marta', 'coordinadora', 'Apenas estamos aprendiendo a hacerlo bien aquí. Si crecemos ahora, lo hacemos mal en tres lugares.']],
    ops: [
      { k: 'a', t: 'Crecer a los dos municipios', ef: { nuevos: 35, empAnual: 8, capac: -10, conf: -2, nat: 3, carga: 6 }, fb: 'Llegaron donantes y aliados nuevos. El equipo no da abasto y en el municipio de origen sienten que los dejaron de lado.' },
      { k: 'b', t: 'Acompañarlos a crear su propio grupo promotor con TerritoriA', ef: { conf: 3, part: 10, capac: -2 }, fb: 'Los vecinos empezaron su propio camino con apoyo del Movimiento. La cuenca gana una aliada.' },
      { k: 'c', t: 'Decir que no por ahora', ef: { conf: -1 }, fb: 'El equipo se concentró en lo suyo. Algunos vecinos lo tomaron como un desaire.' }] },
];
export const dilemasDe = anio => DILEMAS.filter(d => d.anio === anio);
export const MODOS = { consenso: 'Por consenso', votacion: 'Por votación', coordinacion: 'Lo decidió la coordinación' };

// ---------------- Lo que mueve cada iniciativa (para mostrar antes de decidir) ----------------
// Dirección esperada: 2 sube mucho, 1 sube, 0 no cambia, -1 baja, -2 baja mucho.
// Claves: local (recursos del territorio), rec (recurrencia), dec (decisión comunitaria), conf (confianza), nat (capital natural), caja (reservas).
export const MUESTRA = {
  conflicto: { ef: { conf: 1 }, gana: 'Confianza y protección frente a presiones', arriesga: 'Poco: obliga a algunas personas a apartarse de decisiones' },
  comite: { ef: { dec: 2, conf: 1 }, gana: 'La comunidad decide; el grupo se protege de sospechas', arriesga: 'Más carga de trabajo cada año y menos control del grupo' },
  rotacion: { ef: {}, gana: 'El grupo depende menos de una o dos personas', arriesga: 'Pierde por un tiempo la experiencia de quien sale' },
  contable: { ef: { conf: 1, caja: -1 }, gana: 'Requisito para formalizarse y para cooperación grande', arriesga: 'Cuesta 5 M al año en operación', anual: 5 },
  plan: { ef: {}, gana: 'Mejores resultados en cooperación y metas claras', arriesga: 'Tiempo del equipo sin resultados visibles de inmediato' },
  rte: { ef: { local: 1, caja: 1 }, gana: 'Desde el año siguiente, más aportes de personas y empresas', arriesga: 'Mucha carga de trabajo el año en que se hace' },
  direccion: { ef: { caja: -2 }, gana: 'La capacidad del equipo sube mucho', arriesga: 'Cuesta 35 M al año, para siempre', anual: 35 },
  adhesion: { ef: { conf: 1 }, gana: 'Intercambios y acceso al Fondo Biorregional', arriesga: 'Compromisos con el Movimiento' },
  mapeo: { ef: { nat: 1 }, gana: 'Las iniciativas del territorio rinden más', arriesga: 'Tiempo del equipo; no trae recursos por sí solo' },
  circulo: { ef: { local: 1, rec: 1, dec: 1 }, gana: 'Donantes nuevos y el hábito de dar en la comunidad', arriesga: 'Carga cada año para sostenerlo' },
  convocatoria: { ef: { dec: 1, caja: -1 }, gana: 'Muchas iniciativas apoyadas', arriesga: 'Asigna cada año una parte de lo que se moviliza; sin comité trae reclamos' },
  rendicion: { ef: { conf: 2, rec: 1 }, gana: 'Confianza y más personas que vuelven a donar', arriesga: 'Exponerse a preguntas incómodas' },
  agua: { ef: { nat: 2, caja: -1 }, gana: 'Capital natural y preparación para la temporada seca', arriesga: 'Cuesta y no trae recursos' },
  dia: { ef: { local: 1 }, gana: 'Muchas personas donan por primera vez', arriesga: 'Una jornada intensa de organizar' },
  jovenes: { ef: { dec: 1, caja: -1 }, gana: 'Participación y personas nuevas', arriesga: 'Asigna cada año una parte de lo que se moviliza' },
  restauracion: { ef: { nat: 2, caja: -2 }, gana: 'Mejora duradera del capital natural', arriesga: 'Cuesta 18 M y mucha carga' },
  recurrentes: { ef: { rec: 2, local: 1 }, gana: 'Quienes donan vuelven a hacerlo', arriesga: 'Poco: exige agradecer e informar' },
  alianza: { ef: { local: 1, caja: 1 }, gana: '12 M al año de empresas locales', arriesga: 'Sin política de conflicto de interés, la gente desconfía' },
  libre: { ef: { caja: 1 }, gana: 'Unos 12 M para reservas', arriesga: 'Algunos aliados se incomodan' },
  plataforma: { ef: { local: 1, rec: 1 }, gana: 'Donaciones desde el celular, cada año', arriesga: 'Cuesta 5 M al año de mantenimiento', anual: 5 },
  coop: { ef: { local: -1, caja: 1 }, gana: 'Hasta 70 M al año durante dos años', arriesga: 'Dependencia, informes y la mitad se va en ejecutar el proyecto' },
  contrato: { ef: { conf: -1, dec: -1 }, gana: '50 M al año durante dos años', arriesga: 'Casi todo se va en ejecutar; carga muy alta e independencia en riesgo' },
  patrimonial: { ef: { caja: -1 }, gana: 'Rendimientos de 7 % al año que sostienen la operación', arriesga: 'Saca de la caja hasta el 60 % de las reservas' },
  bio: { ef: { nat: 1, caja: 1 }, gana: '40 M al año; una parte va a iniciativas de regeneración', arriesga: 'Exige rendir cuentas al Movimiento' },
};

// Desglose del índice: cuánto aporta cada componente de los 0,9 puntos posibles, sobre una base de 0,1.
export const COMPONENTES = [
  { k: 'local', nombre: 'Recursos del territorio', que: 'Parte de los costos de la Fundación que se cubre con aportes de personas y empresas del territorio.', meta: 80, peso: 0.3, unidad: '% de los costos' },
  { k: 'rec', nombre: 'Recurrencia de donantes', que: 'Porcentaje de las personas que donaron y vuelven a donar al año siguiente.', meta: 90, peso: 0.2, unidad: '%' },
  { k: 'decCom', nombre: 'Decisión comunitaria', que: 'Parte de los recursos asignados que decide la comunidad, no el grupo ni los aliados.', meta: 100, peso: 0.25, unidad: '%' },
  { k: 'conf', nombre: 'Confianza comunitaria', que: 'Cómo ve la comunidad a la Fundación: independencia, transparencia y coherencia.', meta: 100, peso: 0.25, unidad: 'de 100' },
];
export function desglose(h) {
  return COMPONENTES.map(c => { const v = h[c.k]; const avance = Math.max(0, Math.min(1, v / c.meta)); return { ...c, valor: v, avance, aporte: 0.9 * c.peso * avance, max: 0.9 * c.peso }; });
}
