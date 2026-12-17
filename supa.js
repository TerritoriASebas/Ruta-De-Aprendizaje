// Conexión con Supabase.
// El equipo entra con su cuenta de Google @territoriacolombia.org; las personas de los grupos, con el código
// de su grupo y una llave que queda guardada en su navegador. Todo pasa por las funciones espiral_* de la base,
// que revisan quién puede leer y escribir cada cosa (ver supabase/espiral.sql).

const CLAVE_LLAVE = 'espiral-llave';
const CLAVE_IR_EQUIPO = 'espiral-ir-equipo';

function cargarScript(src) {
  return new Promise((ok, mal) => {
    if (window.supabase?.createClient) return ok();
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => mal(new Error('No se pudo cargar ' + src));
    document.head.appendChild(s);
  });
}
const nuevaLlave = () => {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};
const leerLS = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const ponerLS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };

// Traduce los errores de la base a frases que se entiendan.
const DEPOSITO = 'espiral-evidencias';
const TIPOS_EXT = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', txt: 'text/plain', mp3: 'audio/mpeg', m4a: 'audio/mp4',
  aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', opus: 'audio/ogg', webm: 'audio/webm', mp4: 'video/mp4', mov: 'video/quicktime' };
export const TIPOS_PERMITIDOS = new Set(Object.values(TIPOS_EXT).concat(['audio/x-m4a', 'audio/x-wav']));
export const tipoDe = f => f.type || TIPOS_EXT[(String(f.name).match(/\.([a-z0-9]{1,5})$/i)?.[1] || '').toLowerCase()] || '';

export function mensajeError(e) {
  const m = String(e?.message || e || '');
  if (/código del grupo no es válido/i.test(m)) return 'Ese código no corresponde a ningún grupo. Revísenlo con quien los acompaña desde TerritoriA.';
  if (/permiso/i.test(m)) return 'No tiene permiso para hacer eso.';
  if (/demasiado grande/i.test(m)) return 'El texto es demasiado largo para guardarlo de una vez.';
  if (/Failed to fetch|NetworkError|network|timeout/i.test(m)) return 'Sin conexión. Revise internet e intente de nuevo.';
  return 'No se pudo guardar. Intente de nuevo en un momento.';
}

export async function conectarSupabase(cfg, { alError } = {}) {
  await cargarScript('vendor/supabase.js');
  const sb = window.supabase.createClient(cfg.url, cfg.clave, {
    auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, storageKey: 'espiral-sesion' },
  });

  // Llave del navegador. Si llega en el enlace (#llave=...), se adopta: así una persona sigue en otro dispositivo.
  let llave = leerLS(CLAVE_LLAVE);
  const enEnlace = location.hash.match(/llave=([0-9a-f-]{36})/i);
  if (enEnlace) { llave = enEnlace[1].toLowerCase(); ponerLS(CLAVE_LLAVE, llave); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }
  if (!llave) { llave = nuevaLlave(); ponerLS(CLAVE_LLAVE, llave); }

  // Si volvemos de Google, la librería cambia el ?code= por la sesión. Esperamos a que termine y limpiamos la dirección.
  await sb.auth.getSession();
  if (/[?&](code|error)=/.test(location.search)) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { } }

  const rpc = async (fn, args) => { const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data; };
  const ses = await rpc('espiral_sesion', { p_token: llave });

  // ---------- copia local de lo que esta persona puede ver ----------
  const cache = new Map();             // 'col/id' -> datos
  const firmas = new Map();            // 'col/id' -> JSON, para avisar solo si algo cambió
  const oyCol = new Map(), oyDoc = new Map();
  const lista = col => { const p = col + '/'; const r = []; for (const [k, v] of cache) if (k.startsWith(p)) r.push({ id: k.slice(p.length), ...v }); return r; };
  const avisar = cols => {
    for (const c of cols) (oyCol.get(c) || []).forEach(f => { try { f(); } catch (e) { console.warn(e); } });
    for (const [p, fs] of oyDoc) if (cols.has(p.split('/')[0])) fs.forEach(f => { try { f(); } catch (e) { console.warn(e); } });
  };
  const poner = (k, v, cols) => {
    const col = k.split('/')[0];
    if (v == null) { if (cache.has(k)) { cache.delete(k); firmas.delete(k); cols.add(col); } return; }
    const f = JSON.stringify(v); if (firmas.get(k) === f) return;
    cache.set(k, v); firmas.set(k, f); cols.add(col);
  };

  const cola = []; let escribiendo = false;
  let desde = null, ocupado = false, otra = false, vueltas = 0, grupo, ultimoError = 0;
  // Mientras haya algo por guardar no se lee: así lo recién escrito no parpadea en la pantalla.
  async function sincronizar(completo) {
    if (ocupado || escribiendo) { otra = otra === 'completo' || completo ? 'completo' : true; return; }
    ocupado = true;
    try {
      const todo = completo || !desde || (++vueltas % 30 === 0);
      const r = await rpc('espiral_leer', { p_token: llave, p_desde: todo ? null : desde });
      const cols = new Set();
      if (todo) {
        const nuevos = new Set(r.docs.map(x => x.c + '/' + x.i));
        for (const k of [...cache.keys()]) if (!nuevos.has(k)) poner(k, null, cols);
      }
      for (const x of r.docs) poner(x.c + '/' + x.i, x.b ? null : x.d, cols);
      // 30 s de margen: lo que se guardó justo mientras leíamos llega en la próxima vuelta.
      desde = new Date(new Date(r.ahora).getTime() - 30000).toISOString();
      const cambioGrupo = grupo !== undefined && r.grupo !== grupo; grupo = r.grupo;
      if (cols.size) avisar(cols);
      ultimoError = 0; estadoRed(true);
      if (cambioGrupo && !todo) otra = 'completo';
    } catch (e) {
      console.warn('sincronizar', e);
      if (Date.now() - ultimoError > 60000) { ultimoError = Date.now(); estadoRed(false); }
    } finally {
      ocupado = false;
      if (otra) { const c = otra === 'completo'; otra = false; sincronizar(c); }
    }
  }
  let redOk = true;
  const estadoRed = ok => { if (ok === redOk) return; redOk = ok; document.body.classList.toggle('sin-red', !ok); if (!ok) alError?.('Sin conexión con la base de datos. Lo que hagas se guardará cuando vuelva el internet.'); };

  await sincronizar(true);
  // Vueltas periódicas: más seguidas para el equipo, que revisa el panel.
  const cada = Math.max(5, +(cfg.sondeo || (ses.equipo ? 12 : 20))) * 1000;
  let reloj = setInterval(() => { if (!document.hidden) sincronizar(); }, cada);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizar(); });
  addEventListener('focus', () => sincronizar());
  addEventListener('online', () => sincronizar());

  const partir = path => { const i = path.indexOf('/'); return [path.slice(0, i), path.slice(i + 1)]; };
  // Escrituras: se ven al instante en la pantalla y luego se confirman con la base.
  async function vaciar() {
    if (escribiendo) return; escribiendo = true;
    try {
      while (cola.length) {
        const t = cola[0];
        try { await t.hacer(); cola.shift(); t.ok(); }
        catch (e) {
          const red = /Failed to fetch|NetworkError|network|timeout/i.test(String(e?.message || e));
          if (red) { estadoRed(false); await new Promise(r => setTimeout(r, 5000)); continue; }
          cola.shift(); t.mal(e); alError?.(mensajeError(e)); sincronizar(true);
        }
      }
    } finally { escribiendo = false; const c = otra === 'completo'; otra = false; sincronizar(c); }
  }
  const encolar = hacer => new Promise((ok, mal) => { cola.push({ hacer, ok, mal }); vaciar(); });

  return {
    me: ses.uid, equipo: !!ses.equipo, email: ses.email || null, llave, cliente: sb,
    set(path, data) {
      const cols = new Set(); poner(path, JSON.parse(JSON.stringify(data)), cols); if (cols.size) avisar(cols);
      const [c, i] = partir(path);
      return encolar(() => rpc('espiral_guardar', { p_token: llave, p_col: c, p_id: i, p_data: data }));
    },
    del(path) {
      const cols = new Set(); poner(path, null, cols); if (cols.size) avisar(cols);
      const [c, i] = partir(path);
      return encolar(() => rpc('espiral_borrar', { p_token: llave, p_col: c, p_id: i }));
    },
    listen(col, cb) { const f = () => cb(lista(col)); if (!oyCol.has(col)) oyCol.set(col, []); oyCol.get(col).push(f); f(); },
    listenDoc(path, cb) { const f = () => { const v = cache.get(path); cb(v ? { id: partir(path)[1], ...v } : null); }; if (!oyDoc.has(path)) oyDoc.set(path, []); oyDoc.get(path).push(f); f(); },
    // Pone un dato conocido en la copia local sin guardarlo (por ejemplo, el grupo recién encontrado por su código).
    precargar(path, data) { const cols = new Set(); poner(path, data, cols); if (cols.size) avisar(cols); },
    buscarCodigo: codigo => rpc('espiral_buscar_codigo', { p_codigo: codigo }),
    // Evidencias: el grupo pide un ticket (vale 3 horas) y sube el archivo a la carpeta del ticket.
    // Solo el equipo puede abrir los archivos, con enlaces firmados que vencen en una hora.
    async subir(file) {
      const ticket = await rpc('espiral_ticket', { p_token: llave });
      const nombre = String(file.name || 'archivo').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const ext = (nombre.match(/\.([a-z0-9]{1,5})$/i)?.[1] || '').toLowerCase();
      const base = nombre.replace(/\.[^.]*$/, '').replace(/[^\w-]+/g, '-').replace(/-{2,}/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'archivo';
      const ruta = `${ticket}/${Date.now().toString(36)}-${base}${ext ? '.' + ext : ''}`;
      const tipo = file.type || TIPOS_EXT[ext] || 'application/octet-stream';
      // Con un Blob, supabase-js manda el tipo del propio archivo; se rehace con el tipo correcto por si el navegador no lo trae.
      const cuerpo = file.type === tipo ? file : new Blob([file], { type: tipo });
      const { error } = await sb.storage.from(DEPOSITO).upload(ruta, cuerpo, { contentType: tipo, upsert: false, cacheControl: '3600' });
      if (error) throw error;
      return { ruta, nombre: String(file.name || 'archivo').slice(0, 120), tipo, tam: file.size };
    },
    async urlArchivo(ruta) {
      const { data, error } = await sb.storage.from(DEPOSITO).createSignedUrl(ruta, 3600);
      if (error) throw error; return data.signedUrl;
    },
    sincronizar,
    async entrarEquipo() {
      try { sessionStorage.setItem(CLAVE_IR_EQUIPO, '1'); } catch (e) { }
      const { error } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: location.origin + location.pathname, queryParams: { hd: cfg.dominio || 'territoriacolombia.org', prompt: 'select_account' } },
      });
      if (error) throw error;
    },
    async salir() { clearInterval(reloj); await sb.auth.signOut(); location.replace(location.pathname); },
    volverAlPanel() { let v = false; try { v = sessionStorage.getItem(CLAVE_IR_EQUIPO) === '1'; sessionStorage.removeItem(CLAVE_IR_EQUIPO); } catch (e) { } return v; },
  };
}
