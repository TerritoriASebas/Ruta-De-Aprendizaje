// Avatares animados del equipo de TerritoriA: rig de recorte (cuerpo + cabeza) dibujado en canvas 2D.
// Mismo motor que la biblioteca de clips: aplastar y estirar, anticipación, rebote amortiguado,
// cabeza que gira en el cuello (±6°) y pelo o cordón que se doblan en una franja.
// Uso:  const av = await cargarAvatar('av', 'felipe'); const an = new Animador(av);
//       cada cuadro: av.dibujar(ctx, an.estado(t, { pose: 'explica', habla: true }), x, y, escala)

const cl = x => Math.max(0, Math.min(1, x));
const suave = x => { x = cl(x); return x * x * (3 - 2 * x); };
const resorte = (t, f = 2.2, d = 6) => (t >= 0 ? Math.exp(-d * t) * Math.cos(2 * Math.PI * f * t) : 1);
const REF = 1171;   // altura del personaje en las unidades de los clips (los desplazamientos se expresan así)

export const EQUIPO_AV = ['felipe', 'paulaj', 'leidy', 'simon', 'sebastian'];

export async function cargarAvatar(base, id) {
  const meta = await (await fetch(`${base}/${id}/meta.json`)).json();
  const imgs = {};
  await Promise.all(Object.entries(meta.vistas).flatMap(([V, m]) => m.capas.map(async c => {
    const im = new Image(); im.decoding = 'async'; im.src = `${base}/${id}/${V}_${c}.webp`;
    await im.decode(); (imgs[V] ||= {})[c] = im;
  })));
  return new Avatar(meta, imgs);
}

// matriz afín [a, c, e, b, d, f]: traslada (-ox,-oy), escala (sx,sy), rota ang grados, traslada (tx,ty)
function afin(tx, ty, ang, sx, sy, ox, oy) {
  const a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return [c * sx, -s * sy, tx - (c * sx * ox - s * sy * oy), s * sx, c * sy, ty - (s * sx * ox + c * sy * oy)];
}
const aplicar = (M, x, y) => [M[0] * x + M[1] * y + M[2], M[3] * x + M[4] * y + M[5]];
const poner = (ctx, M) => ctx.transform(M[0], M[3], M[1], M[4], M[2], M[5]);

export class Avatar {
  constructor(meta, imgs) { this.meta = meta; this.imgs = imgs; this.u = meta.ref / REF; }
  tiene(V) { return !!this.meta.vistas[V]; }
  get id() { return this.meta.id; }
  // altura del personaje en píxeles de capa (para calcular la escala en pantalla)
  get ref() { return this.meta.ref; }

  // X, Y: punto de los pies en el lienzo; k: píxeles de pantalla por píxel de capa
  dibujar(ctx, st, X, Y, k, { sombra = true } = {}) {
    if (!st || !st.vis) return;
    const V = this.tiene(st.v) ? st.v : 'F';
    const m = this.meta.vistas[V], im = this.imgs[V];
    const fl = st.esp ? -1 : 1, e = k * (st.s ?? 1), u = this.u * k;
    const [ax, ay] = m.ancla, [px, py] = m.piv;
    const bx = X + (st.x || 0) * u, by = Y + (st.y || 0) * u;
    if (sombra && st.sombra !== false) {
      const alt = cl(-(st.y || 0) / 380), rx = 143 * u * (1 - 0.45 * alt) * (0.85 + 0.15 * st.sx) * (st.s ?? 1), ry = rx * 0.17;
      const al = 0.30 * (1 - 0.55 * alt) * cl((st.s ?? 1) * 1.2);
      if (al > 0.003 && rx > 0.5) {
        ctx.save(); ctx.translate(X + (st.x || 0) * u, Y + 6 * u); ctx.scale(rx, ry);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.25); g.addColorStop(0, `rgba(20,24,40,${al})`); g.addColorStop(0.55, `rgba(20,24,40,${al * 0.55})`); g.addColorStop(1, 'rgba(20,24,40,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1.25, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    const Mb = afin(bx, by, -(st.lean || 0) * fl, e * st.sx * fl, e * st.sy, ax, ay);
    const pc = aplicar(Mb, px, py);
    const hr = Math.max(-6, Math.min(6, st.hr || 0));
    const hsx = e * (1 + (st.sx - 1) * 0.35) * fl, hsy = e * (1 + (st.sy - 1) * 0.35) * (st.hsy ?? 1);
    const Mh = afin(pc[0] + (st.hdx || 0) * u * fl, pc[1] + (st.hdy || 0) * u, -(hr + (st.lean || 0)) * fl, hsx, hsy, px, py);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    for (const c of this.meta.orden) {
      const img = im[c]; if (!img) continue;
      if (c !== 'cab' || m.L == null) { ctx.save(); poner(ctx, c === 'cab' ? Mh : Mb); ctx.drawImage(img, 0, 0); ctx.restore(); continue; }
      // cabeza rígida hasta L; en la franja L..bajo, tiras con la transformación mezclada (el pelo se dobla)
      const W = img.width, L = Math.max(1, Math.min(m.L, img.height)), fin = Math.min(m.bajo, img.height);
      ctx.save(); poner(ctx, Mh); ctx.drawImage(img, 0, 0, W, L + 1, 0, 0, W, L + 1); ctx.restore();
      const paso = Math.max(2, Math.round(m.B / 36));
      for (let y0 = L; y0 < fin; y0 += paso) {
        const h = Math.min(paso, fin - y0); const kk = cl((y0 + h / 2 - m.L) / m.B); const w = 1 - kk * kk * (3 - 2 * kk);
        const M = Mh.map((v, i) => w * v + (1 - w) * Mb[i]);
        ctx.save(); poner(ctx, M); ctx.drawImage(img, 0, y0, W, Math.min(h + 1, img.height - y0), 0, y0, W, Math.min(h + 1, img.height - y0)); ctx.restore();
      }
    }
  }
}

// Convierte poses con nombre en movimiento: cambia de imagen con un aplastamiento (pop o giro),
// respira, se balancea, asiente al hablar, salta al celebrar. Guarda memoria entre cuadros.
export class Animador {
  constructor(av, { fase = 0 } = {}) {
    this.av = av; this.fase = fase; this.v = 'F'; this.esp = false; this.cambio = null;
    this.b = { lean: 0, hr: 0, hdx: 0, hdy: 0 }; this.tAnt = null; this.pose = null; this.t0 = 0;
  }
  vistaPara(pose, mira) {
    const av = this.av, P = av.meta.gestos?.P, mx = mira?.[0] ?? 0;
    // Sebastián señala hacia un lado (su derecha en pantalla); los demás señalan a cámara
    const lado = av.id === 'sebastian' ? mx < -0.15 : mx > 0.15;
    switch (pose) {
      case 'senala': return av.tiene('S') ? ['S', lado] : ['F', false];
      case 'saludo': return av.tiene('P') ? ['P', false] : ['F', false];
      case 'celebra': return P === 'pulgar' ? ['P', false] : ['F', false];
      case 'abiertos': case 'relajado': return av.tiene('P') ? ['P', false] : ['F', false];
      case 'lado': return av.tiene('T') ? ['T', mx < 0] : ['F', false];
      default: return ['F', false];
    }
  }
  estado(t, o = {}) {
    const primero = this.tAnt == null;
    const dt = primero ? 1 / 30 : Math.max(0, Math.min(0.25, t - this.tAnt)); this.tAnt = t;
    const pose = o.pose || 'normal', habla = !!o.habla, mira = o.mira || [0, 0];
    if (pose !== this.pose) { this.pose = pose; this.t0 = t; }
    const tp = t - this.t0, tf = t + this.fase;
    // cambio de imagen
    let [V, E] = this.vistaPara(pose, mira); if (o.espejo) E = !E;
    if (primero) { this.v = V; this.esp = E; }
    if (!this.cambio && (V !== this.v || E !== this.esp)) {
      this.cambio = { t0: t, a: [V, E], giro: V === 'T' || this.v === 'T' || E !== this.esp, d: V === 'T' || this.v === 'T' ? 0.34 : 0.26 };
    }
    // posturas base (se acercan suave)
    const dir = this.esp ? 1 : -1;
    const obj = { lean: 0, hr: 0, hdx: 0, hdy: 0 };
    if (pose === 'piensa') { obj.hr = -4.5; obj.lean = -1.2; obj.hdx = -6; obj.hdy = 2; }
    if (pose === 'senala') { obj.lean = 1.6 * dir; obj.hr = 1.5 * dir; }
    if (pose === 'saludo') { obj.hr = 2; }
    obj.hr += 3 * Math.max(-1, Math.min(1, mira[0])); obj.hdx += 5 * Math.max(-1, Math.min(1, mira[0]));
    const kk = primero ? 1 : 1 - Math.exp(-dt * 7);
    for (const c in obj) this.b[c] += (obj[c] - this.b[c]) * kk;
    // estado
    const st = { v: this.v, esp: this.esp, x: o.x || 0, y: 0, sx: 1, sy: 1, s: o.s ?? 1, lean: this.b.lean, hr: this.b.hr, hdx: this.b.hdx, hdy: this.b.hdy, hsy: 1, vis: o.vis ?? true, sombra: o.sombra };
    // respiración y balanceo de reposo
    const r = Math.sin(2 * Math.PI * tf / 2.2);
    st.sy *= 1 + 0.010 * r; st.sx *= 1 - 0.005 * r; st.hdy += -2 * r;
    st.lean += 0.6 * Math.sin(2 * Math.PI * tf / 4); st.hr += 1.3 * Math.sin(2 * Math.PI * tf / 4 + 1);
    if (habla || pose === 'explica') {
      const a = habla ? 1 : 0.55, w = 2 * Math.PI * 2.3 * tf;
      st.sy *= 1 + 0.016 * a * Math.sin(w); st.hr += 2.2 * a * Math.sin(2 * Math.PI * 1.15 * tf); st.hdy += 2.4 * a * Math.max(0, Math.sin(w));
      st.lean += 0.8 * a * Math.sin(2 * Math.PI * 0.6 * tf);
    }
    if (pose === 'saludo' && tp < 0.9) {   // saltito y asentir al aparecer
      const k = cl(tp / 0.42); st.y -= 38 * Math.sin(Math.PI * k);
      if (k < 1) { st.sy *= 1 + 0.05 * Math.cos(Math.PI * k); } else st.sy *= 1 - 0.05 * Math.sin(Math.PI * cl((tp - 0.42) / 0.16));
      st.hdy += 6 * Math.sin(Math.PI * cl((tp - 0.35) / 0.45));
    }
    if (pose === 'celebra') {   // dos saltitos y queda quieto con el pulgar arriba
      const n = o.saltos ?? 2, amp = o.salto ?? 1;
      if (tp < n * 0.62) {
        const f = (tp % 0.62) / 0.62;
        if (f < 0.16) { const k = f / 0.16; st.sy *= 1 - 0.09 * amp * Math.sin(Math.PI * k * 0.5); st.sx *= 1 + 0.05 * amp * Math.sin(Math.PI * k * 0.5); }
        else if (f < 0.84) { const k = (f - 0.16) / 0.68; st.y -= 60 * amp * Math.sin(Math.PI * k); st.sy *= 1 + 0.06 * amp * Math.cos(Math.PI * k); st.sx *= 1 - 0.04 * amp * Math.cos(Math.PI * k); }
        else { const k = (f - 0.84) / 0.16; st.sy *= 1 - 0.09 * amp * Math.sin(Math.PI * k); st.sx *= 1 + 0.05 * amp * Math.sin(Math.PI * k); }
        st.hr += 3 * Math.sin(2 * Math.PI * tp / 1.24);
      } else st.sy *= 1 + 0.02 * resorte(tp - n * 0.62, 2.5, 6);   // asienta y vuelve a la respiración normal
    }
    if (pose === 'senala' && tp < 1.2) st.hdy += 4 * resorte(tp - 0.2, 2.2, 4) * (tp > 0.2);
    // aplastamiento del cambio de imagen
    if (this.cambio) {
      const c = this.cambio, k = cl((t - c.t0) / c.d);
      if (c.giro) { st.sx *= 1 - 0.88 * Math.sin(Math.PI * k); st.sy *= 1 + 0.04 * Math.sin(Math.PI * k); }
      else { st.sy *= 1 - 0.09 * Math.sin(Math.PI * k); st.sx *= 1 + 0.06 * Math.sin(Math.PI * k); }
      if (k >= 0.5) { st.v = c.a[0]; st.esp = c.a[1]; }
      if (k >= 1) { this.v = c.a[0]; this.esp = c.a[1]; this.cambio = null; this.asiento = t; }
    }
    if (this.asiento != null) { const ta = t - this.asiento; if (ta < 1) st.sy *= 1 + 0.035 * resorte(ta, 2.5, 6); }
    return st;
  }
}
