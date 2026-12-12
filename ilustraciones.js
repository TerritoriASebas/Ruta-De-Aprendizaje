// Ilustraciones de la Espiral Regenerativa del Territorio
// Cinco escenas (Centro y cuatro movimientos) y los íconos de cada estación, en la paleta de TerritoriA.
// Todo es SVG en texto: se puede poner en cualquier tamaño. Cada escena lleva ids propios para que
// varias copias en la misma página no choquen.

const C = { navy: '#1C2F4E', ocre: '#EBB145', rojo: '#E84360', azul: '#4D78B5', verde: '#3E672F', oliva: '#7E9459', teal: '#3F8F8C', azulH: '#2F5D8C', oro: '#E3A126', arena: '#B59E63', crema: '#F5F2EC', terra: '#994423' };
const PIEL = ['#F1C7A1', '#D79D74', '#B5774F', '#8A5637', '#E6B088', '#C98C62'];
const PELO = ['#2A1C13', '#4A2E1C', '#151515', '#6B4226', '#3B2A22', '#7A5A3F'];
let serie = 0;
const f = n => (+n).toFixed(1);

// Una persona de pie, vista de frente. x,y = punto entre los pies; s = escala (1 ≈ 44 px de alto).
function persona(x, y, s, o = {}) {
  const piel = o.piel || PIEL[0], pelo = o.pelo || PELO[0], ropa = o.ropa || C.azul, pant = o.pant || '#2B3A55';
  const g = (d) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${d}</g>`;
  const brazos = o.brazos === 'arriba'
    ? `<path d="M-8 -28 Q-15 -38 -14 -46" stroke="${ropa}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M8 -28 Q15 -38 14 -46" stroke="${ropa}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="-14" cy="-47" r="2.6" fill="${piel}"/><circle cx="14" cy="-47" r="2.6" fill="${piel}"/>`
    : o.brazos === 'abiertos'
      ? `<path d="M-8 -27 Q-16 -22 -19 -16" stroke="${ropa}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M8 -27 Q16 -22 19 -16" stroke="${ropa}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="-19.5" cy="-15" r="2.6" fill="${piel}"/><circle cx="19.5" cy="-15" r="2.6" fill="${piel}"/>`
      : o.brazos === 'hilo'
        ? `<path d="M-8 -27 Q-15 -26 -18 -30" stroke="${ropa}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M8 -27 Q15 -26 18 -30" stroke="${ropa}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="-18.5" cy="-31" r="2.6" fill="${piel}"/><circle cx="18.5" cy="-31" r="2.6" fill="${piel}"/>`
        : `<path d="M-8.5 -27 Q-11 -18 -10 -11" stroke="${ropa}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M8.5 -27 Q11 -18 10 -11" stroke="${ropa}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="-10" cy="-10" r="2.5" fill="${piel}"/><circle cx="10" cy="-10" r="2.5" fill="${piel}"/>`;
  const pein = {
    corto: `<path d="M-6.6 -36 Q-6 -44.5 0 -44.6 Q6.4 -44.5 6.6 -36 Q4 -40 0 -40.2 Q-4 -40 -6.6 -36z" fill="${pelo}"/>`,
    largo: `<path d="M-7 -36 Q-7.5 -45 0 -45 Q7.5 -45 7 -36 L7.6 -27 Q5 -28 5.4 -33 Q4 -40 0 -40.4 Q-4 -40 -5.4 -33 Q-5 -28 -7.6 -27z" fill="${pelo}"/>`,
    rizo: `<g fill="${pelo}"><circle cx="-5" cy="-41" r="3.4"/><circle cx="0" cy="-43.4" r="3.6"/><circle cx="5" cy="-41" r="3.4"/><circle cx="-6.6" cy="-37" r="2.6"/><circle cx="6.6" cy="-37" r="2.6"/></g>`,
    mono: `<path d="M-6.6 -36 Q-6 -44.5 0 -44.6 Q6.4 -44.5 6.6 -36 Q4 -40 0 -40.2 Q-4 -40 -6.6 -36z" fill="${pelo}"/><circle cx="0" cy="-46.6" r="3.2" fill="${pelo}"/>`,
    sombrero: `<path d="M-6.6 -37 Q-6 -44 0 -44 Q6.4 -44 6.6 -37z" fill="${pelo}"/><ellipse cx="0" cy="-40.5" rx="11" ry="2.4" fill="#E9D9B4"/><path d="M-6 -41 Q-5.4 -49 0 -49 Q5.4 -49 6 -41z" fill="#E9D9B4"/><path d="M-6 -42.4 H6" stroke="${C.terra}" stroke-width="1.6"/>`,
    gorra: `<path d="M-6.8 -37 Q-6.4 -45 0 -45 Q6.6 -45 6.8 -37z" fill="${o.gorra || C.rojo}"/><path d="M0 -38 Q9 -38.4 11 -36.6 Q6 -36 0 -36.6z" fill="${o.gorra || C.rojo}"/>`,
  }[o.peinado || 'corto'];
  return g(`<ellipse cx="0" cy="0.5" rx="12" ry="2.6" fill="#000" opacity=".16"/>
    <rect x="-6.4" y="-12" width="5.2" height="12" rx="2.2" fill="${pant}"/><rect x="1.2" y="-12" width="5.2" height="12" rx="2.2" fill="${pant}"/>
    <path d="M-9.5 -27.5 Q0 -31.5 9.5 -27.5 L10.4 -10.5 Q0 -8.4 -10.4 -10.5z" fill="${ropa}"/>
    ${o.chal ? `<path d="M-9 -27 Q0 -22 9 -27 L9.4 -24 Q0 -18.5 -9.4 -24z" fill="${o.chal}"/>` : ''}
    ${brazos}
    <rect x="-2.2" y="-31.5" width="4.4" height="3.6" rx="1.4" fill="${piel}"/>
    <circle cx="0" cy="-36.6" r="6.6" fill="${piel}"/>
    <circle cx="-2.3" cy="-36.4" r=".85" fill="#1A1A1A"/><circle cx="2.3" cy="-36.4" r=".85" fill="#1A1A1A"/>
    <path d="M-2 -33.2 Q0 -31.9 2 -33.2" stroke="#7A3B2A" stroke-width=".9" fill="none" stroke-linecap="round"/>
    <circle cx="-4" cy="-34.4" r="1.2" fill="#E87A6A" opacity=".35"/><circle cx="4" cy="-34.4" r="1.2" fill="#E87A6A" opacity=".35"/>
    ${pein}`);
}
// Una persona sentada en una silla, vista desde un poco arriba
function sentada(x, y, s, o = {}) {
  const piel = o.piel || PIEL[0], pelo = o.pelo || PELO[0], ropa = o.ropa || C.azul;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">
    <ellipse cx="0" cy="2" rx="13" ry="3.4" fill="#000" opacity=".14"/>
    <rect x="-10" y="-12" width="20" height="13" rx="3" fill="${o.silla || '#8A6240'}"/><rect x="-11" y="-14" width="22" height="4" rx="2" fill="${o.silla2 || '#A77A52'}"/>
    <rect x="-7" y="-8" width="5" height="10" rx="2" fill="#2B3A55"/><rect x="2" y="-8" width="5" height="10" rx="2" fill="#2B3A55"/>
    <path d="M-9 -26 Q0 -30 9 -26 L9.6 -10 Q0 -8 -9.6 -10z" fill="${ropa}"/>
    <path d="M-8.5 -24 Q-12 -16 -6 -11" stroke="${ropa}" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M8.5 -24 Q12 -16 6 -11" stroke="${ropa}" stroke-width="4.6" fill="none" stroke-linecap="round"/>
    <circle cx="0" cy="-34" r="6.4" fill="${piel}"/>
    <circle cx="-2.2" cy="-33.8" r=".8" fill="#1A1A1A"/><circle cx="2.2" cy="-33.8" r=".8" fill="#1A1A1A"/><path d="M-1.8 -30.8 Q0 -29.7 1.8 -30.8" stroke="#7A3B2A" stroke-width=".85" fill="none" stroke-linecap="round"/>
    ${o.peinado === 'largo' ? `<path d="M-6.8 -33 Q-7.2 -42 0 -42 Q7.2 -42 6.8 -33 L7.2 -25 Q5 -26 5.2 -31 Q4 -37.6 0 -37.8 Q-4 -37.6 -5.2 -31 Q-5 -26 -7.2 -25z" fill="${pelo}"/>` : o.peinado === 'rizo' ? `<g fill="${pelo}"><circle cx="-4.8" cy="-38.6" r="3.3"/><circle cx="0" cy="-40.8" r="3.5"/><circle cx="4.8" cy="-38.6" r="3.3"/><circle cx="-6.3" cy="-34.6" r="2.4"/><circle cx="6.3" cy="-34.6" r="2.4"/></g>` : `<path d="M-6.4 -33.6 Q-5.8 -42 0 -42 Q6.2 -42 6.4 -33.6 Q4 -37.6 0 -37.8 Q-4 -37.6 -6.4 -33.6z" fill="${pelo}"/>`}
  </g>`;
}
const casa = (x, y, w, h, pared, techo = C.terra, puerta = '#5A3B28') => `<g transform="translate(${f(x)} ${f(y)})">
  <rect x="0" y="${-h}" width="${w}" height="${h}" fill="${pared}"/><path d="M-3 ${-h + 1} L${w / 2} ${-h - w * 0.42} L${w + 3} ${-h + 1}z" fill="${techo}"/>
  <path d="M-3 ${-h + 1} L${w + 3} ${-h + 1}" stroke="#000" stroke-opacity=".18" stroke-width="1.4"/>
  <rect x="${w * 0.38}" y="${-h * 0.55}" width="${w * 0.24}" height="${h * 0.55}" rx="1" fill="${puerta}"/>
  ${w > 18 ? `<rect x="${w * 0.08}" y="${-h * 0.72}" width="${w * 0.2}" height="${h * 0.26}" fill="#FFE3A3" stroke="${puerta}" stroke-width=".8"/><rect x="${w * 0.72}" y="${-h * 0.72}" width="${w * 0.2}" height="${h * 0.26}" fill="#FFE3A3" stroke="${puerta}" stroke-width=".8"/>` : ''}
</g>`;
const espiral = (cx, cy, r0, paso, vueltas, sy = 1, t0 = 0) => { let d = ''; for (let t = t0; t <= vueltas * 6.2832; t += 0.14) { const r = r0 + paso * t; d += (d ? 'L' : 'M') + f(cx + r * Math.cos(t)) + ' ' + f(cy + r * Math.sin(t) * sy); } return d; };
const marco = (id, inner, fondo) => `<svg viewBox="0 0 240 180" xmlns="http://www.w3.org/2000/svg" class="ilus" aria-hidden="true"><defs><clipPath id="m${id}"><rect width="240" height="180" rx="26"/></clipPath>${fondo}</defs><g clip-path="url(#m${id})">${inner}</g></svg>`;

// ---------- 0 · El Centro: nace la intención colectiva ----------
function centro() {
  const id = 'c' + (++serie);
  const fondo = `<linearGradient id="cielo${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B4470"/><stop offset=".55" stop-color="#9C6B6E"/><stop offset="1" stop-color="#F0A85A"/></linearGradient>
    <radialGradient id="luz${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE29A" stop-opacity=".95"/><stop offset=".45" stop-color="#F7C25E" stop-opacity=".45"/><stop offset="1" stop-color="#F7C25E" stop-opacity="0"/></radialGradient>
    <linearGradient id="suelo${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C89B5C"/><stop offset="1" stop-color="#A87A45"/></linearGradient>`;
  const estrellas = [[22, 18], [48, 34], [80, 12], [166, 16], [198, 30], [222, 12], [130, 8]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.1 : 1.6}" fill="#FFF4D6" opacity=".85"/>`).join('');
  const rayos = [-60, -35, -12, 12, 35, 60].map(a => { const r = a * Math.PI / 180; return `<path d="M120 128 L${f(120 + Math.sin(r - .05) * 110)} ${f(128 - Math.cos(r - .05) * 110)} L${f(120 + Math.sin(r + .05) * 110)} ${f(128 - Math.cos(r + .05) * 110)}z" fill="#FFE29A" opacity=".14"/>`; }).join('');
  const chispas = [[104, 92, 1.8], [132, 84, 1.4], [118, 70, 2], [142, 100, 1.2], [96, 104, 1.3], [126, 56, 1.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFE7A6"/>`).join('');
  const gente = [
    persona(46, 166, 1.15, { ropa: C.rojo, piel: PIEL[2], pelo: PELO[0], peinado: 'largo', brazos: 'abiertos' }),
    persona(78, 140, 0.88, { ropa: C.verde, piel: PIEL[0], pelo: PELO[3], peinado: 'sombrero' }),
    persona(104, 132, 0.78, { ropa: C.azul, piel: PIEL[3], pelo: PELO[2], peinado: 'rizo' }),
    persona(138, 132, 0.78, { ropa: C.ocre, piel: PIEL[1], pelo: PELO[1], peinado: 'mono' }),
    persona(164, 140, 0.88, { ropa: C.teal, piel: PIEL[4], pelo: PELO[0], peinado: 'corto' }),
    persona(196, 166, 1.15, { ropa: C.navy, piel: PIEL[5], pelo: PELO[5], peinado: 'gorra', gorra: C.ocre, brazos: 'abiertos' }),
  ].join('');
  return marco(id, `<rect width="240" height="180" fill="url(#cielo${id})"/>${estrellas}
    <path d="M0 96 Q40 70 82 86 T160 78 T240 88 V180 H0z" fill="#3B557C" opacity=".85"/>
    <path d="M0 108 Q50 92 100 104 T200 98 T240 104 V180 H0z" fill="#4E6A86"/>
    ${casa(14, 116, 22, 16, '#F3E2C7', C.terra)}${casa(40, 114, 16, 12, '#E8C9D2', '#8C3B2C')}${casa(184, 116, 24, 17, '#D6E4EF', C.terra)}${casa(212, 114, 16, 12, '#F5E6A8', '#8C3B2C')}
    <path d="M0 118 Q120 108 240 118 V180 H0z" fill="url(#suelo${id})"/>
    ${rayos}
    <ellipse cx="120" cy="146" rx="92" ry="22" fill="#B5884F" stroke="#8E6638" stroke-width="2"/>
    <ellipse cx="120" cy="146" rx="70" ry="15" fill="none" stroke="#D8B27A" stroke-width="1.5" stroke-dasharray="4 5"/>
    <ellipse cx="120" cy="132" rx="64" ry="52" fill="url(#luz${id})"/>
    ${gente}
    <ellipse cx="120" cy="150" rx="17" ry="4" fill="#000" opacity=".2"/>
    <path d="M102 146 Q103 132 118 130 Q136 129 139 140 Q141 149 128 151 Q110 153 102 146z" fill="#8C8273"/>
    <path d="M106 141 Q110 133 120 132.6 Q131 132.6 135 139" fill="none" stroke="#A9A08F" stroke-width="2" stroke-linecap="round"/>
    <path d="${espiral(120, 142, .6, .62, 2.2, .62)}" fill="none" stroke="#FFD27A" stroke-width="1.8" stroke-linecap="round"/>
    ${chispas}`, fondo);
}

// ---------- 1 · Encuentro: comprendemos y decidimos ----------
function encuentro() {
  const id = 'e' + (++serie);
  const fondo = `<linearGradient id="cielo${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE0B8"/><stop offset="1" stop-color="#F4EEDD"/></linearGradient>`;
  const sillas = []; const N = 7;
  for (let j = 0; j < N; j++) { const a = Math.PI / 2 + j * 2 * Math.PI / N; sillas.push({ x: 120 + Math.cos(a) * 84, y: 138 + Math.sin(a) * 27, s: 0.76 + (Math.sin(a) + 1) * 0.15, j }); }
  sillas.sort((a, b) => a.y - b.y);
  const ropas = [C.rojo, C.azul, C.ocre, C.verde, C.teal, C.terra, C.azulH];
  const peins = ['largo', 'corto', 'rizo', 'corto', 'largo', 'rizo', 'corto'];
  const uno = p => p.j === 4
    ? `<g transform="translate(${f(p.x)} ${f(p.y)}) scale(${p.s})"><rect x="-11" y="-14" width="22" height="16" rx="3" fill="none" stroke="${C.oliva}" stroke-width="2" stroke-dasharray="3 2.4"/><circle cx="0" cy="-30" r="8.5" fill="#fff" stroke="${C.oliva}" stroke-width="2" stroke-dasharray="3 2.4"/><path d="M0 -34.5v9M-4.5 -30h9" stroke="${C.oliva}" stroke-width="2.4" stroke-linecap="round"/></g>`
    : sentada(p.x, p.y, p.s, { ropa: ropas[p.j], piel: PIEL[p.j % PIEL.length], pelo: PELO[(p.j + 2) % PELO.length], peinado: peins[p.j] });
  const atras = sillas.filter(p => p.y <= 140).map(uno).join(''), adelante = sillas.filter(p => p.y > 140).map(uno).join('');
  const globo = (x, y, c, icono) => `<g transform="translate(${x} ${y})"><path d="M-15 -12 h30 a6 6 0 0 1 6 6 v12 a6 6 0 0 1 -6 6 h-18 l-7 6 v-6 h-5 a6 6 0 0 1 -6 -6 v-12 a6 6 0 0 1 6 -6z" fill="#fff" stroke="${c}" stroke-width="2"/>${icono}</g>`;
  return marco(id, `<rect width="240" height="180" fill="url(#cielo${id})"/>
    <path d="M0 104 Q60 80 120 96 T240 88 V180 H0z" fill="#B9CB95"/>
    <path d="M0 116 Q70 102 140 112 T240 108 V180 H0z" fill="#9DB47A"/>
    <rect x="34" y="42" width="5" height="82" fill="#7A5A3A"/><rect x="201" y="42" width="5" height="82" fill="#7A5A3A"/>
    <path d="M14 50 Q120 -6 226 50 Q120 30 14 50z" fill="#C9A86A"/>
    <path d="M14 50 Q120 30 226 50 L220 58 Q120 40 20 58z" fill="#A9864B"/>
    ${[30, 54, 78, 102, 126, 150, 174, 198].map(x => `<path d="M${x} 46 Q${x + 4} 34 ${x + 10} 24" stroke="#A9864B" stroke-width="1.4" fill="none" opacity=".7"/>`).join('')}
    <ellipse cx="120" cy="140" rx="106" ry="36" fill="#E9DDBF"/>
    <ellipse cx="120" cy="140" rx="106" ry="36" fill="none" stroke="#D2C29C" stroke-width="2"/>
    ${atras}
    <ellipse cx="120" cy="143" rx="22" ry="7" fill="#8A6240"/><rect x="116" y="143" width="8" height="10" fill="#6E4C30"/>
    <rect x="109" y="134" width="22" height="12" rx="1.5" fill="#fff" transform="rotate(-6 120 140)"/>
    <path d="M112 137.5 h14 M112 140.5 h12 M112 143.5 h9" stroke="${C.azul}" stroke-width="1.1" transform="rotate(-6 120 140)"/>
    <path d="M128 135 l7 -6" stroke="${C.navy}" stroke-width="2.4" stroke-linecap="round"/>
    ${adelante}
    ${globo(48, 72, C.azul, `<text x="0" y="5" text-anchor="middle" font-size="15" font-weight="900" fill="${C.azul}" font-family="Nunito,sans-serif">?</text>`)}
    ${globo(120, 70, C.ocre, `<circle cx="0" cy="-2" r="5" fill="${C.ocre}"/><rect x="-2.6" y="3" width="5.2" height="4" rx="1" fill="${C.navy}"/><path d="M-9 -4 h-3 M9 -4 h3 M0 -12 v-2 M-6.5 -10 l-2 -2 M6.5 -10 l2 -2" stroke="${C.ocre}" stroke-width="1.6" stroke-linecap="round"/>`)}
    ${globo(192, 72, C.rojo, `<path d="M0 6 C-10 -1 -7 -9 0 -4 C7 -9 10 -1 0 6z" fill="${C.rojo}"/>`)}`, fondo);
}

// ---------- 2 · Territorio: leemos y activamos el territorio ----------
function territorio() {
  const id = 't' + (++serie);
  const fondo = `<linearGradient id="tierra${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D7E8D2"/><stop offset="1" stop-color="#BFDACF"/></linearGradient>
    <clipPath id="lupa${id}"><circle cx="186" cy="116" r="29"/></clipPath>`;
  const curvas = [[60, 52, 70, 34], [60, 52, 52, 24], [60, 52, 34, 15], [60, 52, 16, 7], [198, 40, 58, 26], [198, 40, 40, 17], [198, 40, 22, 9]].map(([cx, cy, rx, ry], i) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${i < 4 ? -12 : 10} ${cx} ${cy})" fill="${['#A9CDB5', '#93C0A5', '#7EB096', '#6BA088', '#A9CDB5', '#93C0A5', '#7EB096'][i]}" stroke="#5F9A80" stroke-width=".8" opacity=".95"/>`).join('');
  const arbustos = [[22, 120], [30, 126], [86, 26], [96, 32], [150, 18], [226, 96], [214, 150], [20, 160], [140, 160]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#4F8A5B"/><circle cx="${x + 3}" cy="${y - 2}" r="3.6" fill="#6BA770"/>`).join('');
  const pueblo = [[98, 100, '#F3E2C7'], [112, 96, '#DCE8F2'], [124, 102, '#F5E6A8'], [104, 112, '#EBD0D6'], [120, 114, '#F3E2C7'], [134, 110, '#DCE8F2']].map(([x, y, c]) => casa(x, y, 11, 8, c)).join('');
  const pin = (x, y, c) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="1" rx="4" ry="1.4" fill="#000" opacity=".2"/><path d="M0 0 C-7 -9 -8 -14 -8 -17 a8 8 0 0 1 16 0 c0 3 -1 8 -8 17z" fill="${c}"/><circle cx="0" cy="-17" r="3.2" fill="#fff"/></g>`;
  return marco(id, `<rect width="240" height="180" fill="url(#tierra${id})"/>${curvas}
    <path d="M-10 150 C40 140 60 96 100 84 S170 70 190 30 S226 -6 250 -10" stroke="#5DA9D6" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M-10 150 C40 140 60 96 100 84 S170 70 190 30 S226 -6 250 -10" stroke="#9FD3F0" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="10 14"/>
    <path d="M0 132 C50 126 80 118 116 106 S180 120 240 128" stroke="#F3E8D2" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M0 132 C50 126 80 118 116 106 S180 120 240 128" stroke="#C9B48A" stroke-width="1.2" fill="none" stroke-dasharray="4 4"/>
    ${arbustos}
    <ellipse cx="116" cy="104" rx="58" ry="34" fill="none" stroke="${C.azulH}" stroke-width="2" stroke-dasharray="6 5"/>
    <ellipse cx="116" cy="104" rx="38" ry="22" fill="none" stroke="${C.teal}" stroke-width="2" stroke-dasharray="5 4"/>
    <ellipse cx="116" cy="104" rx="20" ry="11" fill="${C.ocre}" opacity=".35"/>
    ${pueblo}
    ${pin(60, 46, C.rojo)}${pin(156, 88, C.ocre)}${pin(84, 140, C.azul)}
    <g transform="translate(26 30)"><circle r="14" fill="#fff" opacity=".9"/><path d="M0 -12 L3 0 L0 12 L-3 0z" fill="${C.rojo}"/><path d="M-12 0 L0 3 L12 0 L0 -3z" fill="${C.navy}" opacity=".5"/><circle r="2" fill="${C.navy}"/></g>
    <g clip-path="url(#lupa${id})"><rect x="150" y="80" width="80" height="80" fill="#F6EFD9"/>
      ${persona(176, 140, 0.95, { ropa: C.rojo, piel: PIEL[1], peinado: 'largo', pelo: PELO[1], brazos: 'abiertos' })}${persona(198, 142, 0.95, { ropa: C.verde, piel: PIEL[3], peinado: 'sombrero' })}
      <rect x="160" y="96" width="22" height="13" rx="2" fill="#fff" stroke="${C.teal}" stroke-width="1.4"/><path d="M163 100h14M163 103h10M163 106h12" stroke="${C.teal}" stroke-width="1"/></g>
    <circle cx="186" cy="116" r="29" fill="none" stroke="${C.navy}" stroke-width="5"/><circle cx="186" cy="116" r="29" fill="#fff" opacity=".08"/>
    <path d="M206 137 L224 156" stroke="${C.navy}" stroke-width="8" stroke-linecap="round"/><path d="M175 98 Q180 93 187 93" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`, fondo);
}

// ---------- 3 · Tejido: tejemos capacidades colectivas ----------
function tejido() {
  const id = 'j' + (++serie);
  const fondo = `<linearGradient id="fon${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCE7F4"/><stop offset="1" stop-color="#C5D6EB"/></linearGradient>
    <clipPath id="tel${id}"><rect x="44" y="36" width="152" height="104" rx="14"/></clipPath>`;
  const H = [C.rojo, C.ocre, C.verde, C.azul, C.teal, C.terra];
  const V = [C.navy, C.oliva, C.azulH, C.rojo, C.ocre, C.navy, C.teal, C.verde, C.azul];
  const y0 = 46, dy = 17, x0 = 54, dx = 17;
  let urdimbre = V.map((c, i) => `<rect x="${x0 + i * dx - 5}" y="30" width="10" height="116" rx="5" fill="${c}"/>`).join('');
  let trama = '';
  H.forEach((c, j) => { for (let i = 0; i < V.length; i++) { if ((i + j) % 2 === 0) trama += `<rect x="${x0 + i * dx - 9}" y="${y0 + j * dy - 5}" width="18" height="10" rx="4" fill="${c}"/>`; } trama += `<rect x="40" y="${y0 + j * dy - 1.2}" width="160" height="2.4" fill="${c}" opacity=".0"/>`; });
  // hilos que sobresalen del telar hacia las manos
  const hilos = H.map((c, j) => `<path d="M44 ${y0 + j * dy} C30 ${y0 + j * dy} 26 ${f(96 + (j - 2.5) * 6)} 14 ${f(100 + (j - 2.5) * 4)}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M196 ${y0 + j * dy} C210 ${y0 + j * dy} 214 ${f(96 + (j - 2.5) * 6)} 226 ${f(100 + (j - 2.5) * 4)}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('');
  const rombos = [[120, 88, 16], [120, 88, 9]].map(([x, y, r], i) => `<path d="M${x} ${y - r} L${x + r} ${y} L${x} ${y + r} L${x - r} ${y}z" fill="${i ? C.ocre : '#fff'}" stroke="${C.navy}" stroke-width="2"/>`).join('');
  return marco(id, `<rect width="240" height="180" fill="url(#fon${id})"/>
    ${[30, 60, 90, 120, 150].map((y, i) => `<path d="M0 ${y + 40} Q60 ${y + 20} 120 ${y + 40} T240 ${y + 40}" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" fill="none"/>`).join('')}
    <rect x="36" y="22" width="168" height="8" rx="4" fill="#8A6240"/><rect x="36" y="146" width="168" height="8" rx="4" fill="#8A6240"/>
    <g clip-path="url(#tel${id})"><rect x="44" y="36" width="152" height="104" fill="#F7F1E4"/>${urdimbre}${trama}</g>
    <rect x="44" y="36" width="152" height="104" rx="14" fill="none" stroke="${C.navy}" stroke-opacity=".25" stroke-width="2"/>
    ${rombos}
    ${hilos}
    ${persona(24, 172, 1.14, { ropa: C.azul, piel: PIEL[2], peinado: 'largo', pelo: PELO[0], brazos: 'hilo' })}
    ${persona(216, 172, 1.14, { ropa: C.verde, piel: PIEL[4], peinado: 'corto', pelo: PELO[3], brazos: 'hilo' })}
    ${persona(84, 176, .9, { ropa: C.ocre, piel: PIEL[3], peinado: 'rizo', pelo: PELO[2], brazos: 'arriba' })}
    ${persona(156, 176, .9, { ropa: C.rojo, piel: PIEL[0], peinado: 'mono', pelo: PELO[1], brazos: 'arriba' })}`, fondo);
}

// ---------- 4 · Regeneración: empezamos a regenerar el territorio ----------
function regeneracion() {
  const id = 'r' + (++serie);
  const fondo = `<linearGradient id="cielo${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6C76B"/><stop offset=".7" stop-color="#FBE4B4"/><stop offset="1" stop-color="#FBEFD3"/></linearGradient>
    <radialGradient id="sol${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".5" stop-color="#FFE08A"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>
    <radialGradient id="brillo${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE7A0" stop-opacity=".9"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/></radialGradient>`;
  const casas = [[8, 112, 24, 18, '#F3E2C7'], [34, 110, 18, 14, '#DCE8F2'], [56, 113, 22, 17, '#EBD0D6'], [160, 113, 22, 17, '#E6F0D2'], [184, 110, 18, 14, '#F5E6A8'], [204, 112, 26, 19, '#DCE8F2']].map(([x, y, w, h, c]) => casa(x, y, w, h, c)).join('');
  const caminos = [[120, 142, 20, 106], [120, 142, 66, 108], [120, 142, 172, 108], [120, 142, 216, 106]].map(([x1, y1, x2, y2], i) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${y1 - 34} ${x2} ${y2}" stroke="#FFD56E" stroke-width="2.2" fill="none" stroke-dasharray="2 6" stroke-linecap="round"/>`).join('');
  const monedas = [[58, 116], [92, 106], [150, 104], [184, 114]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${C.oro}" stroke="#B87A12" stroke-width="1"/><path d="M${x - 1.6} ${y - 1} q1.6 -2 3.2 0" stroke="#FFF2C4" stroke-width="1" fill="none"/>`).join('');
  const mariposa = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 C-6 -8 -11 -3 -7 2 C-10 6 -4 8 0 2z" fill="${c}"/><path d="M0 0 C6 -8 11 -3 7 2 C10 6 4 8 0 2z" fill="${c}" opacity=".85"/><path d="M0 -3 V4" stroke="${C.navy}" stroke-width="1.2"/></g>`;
  return marco(id, `<rect width="240" height="180" fill="url(#cielo${id})"/>
    <circle cx="186" cy="38" r="34" fill="url(#sol${id})"/><circle cx="186" cy="38" r="13" fill="#FFF1C2"/>
    <path d="M20 30 q4 -4 8 0 q4 -4 8 0" stroke="${C.navy}" stroke-width="1.6" fill="none"/><path d="M48 18 q3 -3 6 0 q3 -3 6 0" stroke="${C.navy}" stroke-width="1.4" fill="none"/>
    ${mariposa(96, 28, C.rojo)}${mariposa(132, 44, C.azul, .8)}${mariposa(64, 52, C.teal, .7)}
    <path d="M0 92 Q50 64 110 84 T240 76 V180 H0z" fill="#8DBA7E"/>
    <path d="M0 102 Q70 86 140 98 T240 96 V180 H0z" fill="#6FA466"/>
    ${casas}
    <rect x="94" y="80" width="52" height="34" fill="#F5F2EC"/><path d="M90 81 L120 62 L150 81z" fill="${C.terra}"/><rect x="113" y="94" width="14" height="20" rx="7" fill="${C.navy}"/>
    <path d="M120 62 V48" stroke="${C.navy}" stroke-width="1.6"/><path d="M120 48 h12 l-3 4 l3 4 h-12z" fill="${C.ocre}"/>
    <text x="120" y="91" text-anchor="middle" font-size="7.5" font-weight="900" fill="${C.navy}" font-family="Nunito,sans-serif">FT</text>
    <path d="M0 114 Q120 104 240 114 V180 H0z" fill="#E6CD98"/>
    <path d="M196 180 C200 150 226 140 250 138 V180z" fill="#6FC0E8"/><path d="M206 172 C212 156 228 150 246 148" stroke="#BDE5F7" stroke-width="2" fill="none" stroke-dasharray="6 8"/>
    ${caminos}
    <ellipse cx="120" cy="142" rx="78" ry="30" fill="url(#brillo${id})"/>
    <path d="${espiral(120, 142, 1, 2.05, 4, .38)}" fill="none" stroke="${C.oro}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="${espiral(120, 142, 1, 2.05, 4, .38)}" fill="none" stroke="#FFF1C2" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="3 7"/>
    <circle cx="120" cy="142" r="5" fill="#FFF1C2"/>
    ${monedas}
    ${persona(34, 168, 1.08, { ropa: C.rojo, piel: PIEL[1], peinado: 'largo', pelo: PELO[0], brazos: 'arriba' })}
    ${persona(206, 170, 1.08, { ropa: C.azul, piel: PIEL[3], peinado: 'rizo', pelo: PELO[2], brazos: 'arriba' })}
    ${persona(62, 178, 1.2, { ropa: C.verde, piel: PIEL[0], peinado: 'sombrero', brazos: 'abiertos' })}`, fondo);
}

export const ESCENAS = [centro, encuentro, territorio, tejido, regeneracion];
export const dibujo = n => ESCENAS[Math.max(0, Math.min(4, n))]();
// Las cinco escenas ilustradas por el equipo. chica = miniatura para medallones y tarjetas.
const FOTOS = ['centro', 'encuentro', 'territorio', 'tejido', 'regeneracion'];
export const escena = (n, chica) => { const i = Math.max(0, Math.min(4, n)); return `<img class="esc-foto" src="img/escenas/${FOTOS[i]}${chica ? '-s' : ''}.webp" alt="" width="${chica ? 480 : 1600}" height="${chica ? 360 : 1200}" ${chica ? '' : 'loading="lazy" '}decoding="async">`; };

// ---------- Íconos de las estaciones ----------
// Blancos con detalles translúcidos: funcionan sobre cualquier círculo de color.
const W = '#fff', W2 = 'rgba(255,255,255,.55)', W3 = 'rgba(255,255,255,.28)';
export const ICONOS = {
  ver: `<rect x="5" y="9" width="30" height="22" rx="5" fill="${W}"/><rect x="5" y="9" width="30" height="5" rx="2.5" fill="${W2}"/>${[9, 15, 21, 27].map(x => `<rect x="${x}" y="10.4" width="3" height="2.2" rx=".8" fill="${W3}"/>`).join('')}<path d="M17 17.5 L25 22 L17 26.5z" fill="currentColor"/><rect x="14" y="32" width="12" height="3" rx="1.5" fill="${W2}"/>`,
  fichas: `<path d="M10 5 h14 l7 7 v22 a3 3 0 0 1 -3 3 h-18 a3 3 0 0 1 -3 -3 v-26 a3 3 0 0 1 3 -3z" fill="${W}"/><path d="M24 5 v7 h7" fill="${W2}"/><path d="M12 17 h14 M12 22 h14 M12 27 h9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".65"/>`,
  jugar: `<rect x="5" y="12" width="17" height="17" rx="4" transform="rotate(-12 13.5 20.5)" fill="${W}"/><circle cx="10" cy="18" r="1.8" fill="currentColor"/><circle cx="16.5" cy="23" r="1.8" fill="currentColor"/><circle cx="13.2" cy="20.5" r="1.8" fill="currentColor"/><path d="M26 32 a6 6 0 1 1 8 0 l2 3 h-12z" fill="${W}"/><circle cx="30" cy="27" r="2.4" fill="${W2}"/><circle cx="30" cy="10" r="3.4" fill="${W2}"/><path d="M30 13.4 v6" stroke="${W2}" stroke-width="2"/>`,
  quiz: `<rect x="6" y="6" width="24" height="28" rx="5" fill="${W}"/><text x="18" y="27" text-anchor="middle" font-size="19" font-weight="900" fill="currentColor" font-family="Nunito,sans-serif">?</text><circle cx="31" cy="29" r="7" fill="${W2}"/><path d="M27.6 29.2 l2.4 2.4 l4.4 -4.8" stroke="${W}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  aportar: `<path d="M5 9 h20 a4 4 0 0 1 4 4 v9 a4 4 0 0 1 -4 4 h-11 l-6 5 v-5 h-3 a4 4 0 0 1 -4 -4 v-9 a4 4 0 0 1 4 -4z" fill="${W}"/><circle cx="11" cy="17.5" r="1.9" fill="currentColor"/><circle cx="16.5" cy="17.5" r="1.9" fill="currentColor"/><circle cx="22" cy="17.5" r="1.9" fill="currentColor"/><path d="M31 16 h1 a3 3 0 0 1 3 3 v7 a3 3 0 0 1 -3 3 h-1 v4 l-5 -4 h-6" fill="none" stroke="${W2}" stroke-width="2.4" stroke-linejoin="round"/>`,
  compuerta: `<path d="M6 35 V18 a14 14 0 0 1 28 0 V35z" fill="${W2}"/><path d="M9.5 35 V19 a10.5 10.5 0 0 1 10 -10.4 V35z" fill="${W}"/><path d="M30.5 35 V19 a10.5 10.5 0 0 0 -10 -10.4 V35z" fill="${W}" opacity=".85"/><circle cx="17" cy="24" r="1.3" fill="currentColor"/><circle cx="23" cy="24" r="1.3" fill="currentColor"/><rect x="17.5" y="3.4" width="5" height="5" rx="1" fill="${W}" transform="rotate(45 20 6)"/>`,
  ok: `<circle cx="20" cy="20" r="14" fill="${W3}"/><path d="M12 20.5 l5.5 5.5 l11 -12" fill="none" stroke="${W}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  lock: `<rect x="10" y="18" width="20" height="16" rx="4" fill="${W}"/><path d="M14 18 v-4 a6 6 0 0 1 12 0 v4" fill="none" stroke="${W}" stroke-width="3.4"/><circle cx="20" cy="25" r="2.2" fill="currentColor"/><rect x="19" y="26" width="2" height="4" rx="1" fill="currentColor"/>`,
};
export const icono = (k, px = 30) => `<svg viewBox="0 0 40 40" width="${px}" height="${px}" aria-hidden="true">${ICONOS[k] || ''}</svg>`;
