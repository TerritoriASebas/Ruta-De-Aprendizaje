// Contenidos de los movimientos: documento, comprobaciones y casos por nivel.
import m0 from './m0.js';
import m1 from './m1.js';
import m2 from './m2.js';
import m3 from './m3.js';
import m4 from './m4.js';
import EXTRA from './preguntas.js';
export { SIM, INDICADORES } from './simulaciones.js';
export { DIMENSIONES, ESCALA, nivelSugerido } from './diagnostico.js';
export { RED } from './red.js';

export const MOV = [m0, m1, m2, m3, m4];

// Qué significa cada nivel y qué cambia en cada actividad. El equipo lo elige por grupo, por movimiento y por actividad.
export const NIVELES = {
  inicial: { nombre: 'Inicial', para: 'Grupos que se están formando o que se acercan por primera vez a la filantropía comunitaria.',
    desc: 'Para grupos que se acercan por primera vez a la filantropía comunitaria.',
    lectura: 'Objetivos centrados en entender los conceptos y usar las primeras herramientas.',
    caso: 'Casos con una tensión principal y una simulación con las decisiones esenciales del movimiento.',
    comprobacion: 'Rondas de 8 preguntas; se aprueba con 6.', nQ: 8, minQ: 6 },
  intermedio: { nombre: 'Intermedio', para: 'Grupos con experiencia comunitaria que ya manejan lo básico y quieren aplicarlo.',
    desc: 'Para grupos con experiencia comunitaria que ya manejan los conceptos básicos.',
    lectura: 'Objetivos centrados en aplicar los conceptos a decisiones del grupo.',
    caso: 'Casos con varios actores e intereses cruzados, y una simulación con una complicación adicional.',
    comprobacion: 'Rondas de 10 preguntas; se aprueba con 7.', nQ: 10, minQ: 7 },
  avanzado: { nombre: 'Avanzado', para: 'Organizaciones con trayectoria que necesitan resolver dilemas complejos y enseñar a otras.',
    desc: 'Para organizaciones con trayectoria que necesitan profundizar y resolver dilemas complejos.',
    lectura: 'Objetivos centrados en analizar dilemas, diseñar reglas y anticipar riesgos.',
    caso: 'Casos con dilemas sin respuesta única y una simulación con dos complicaciones adicionales.',
    comprobacion: 'Rondas de 12 preguntas; se aprueba con 9.', nQ: 12, minQ: 9 },
};
export const ORDEN_NIV = ['inicial', 'intermedio', 'avanzado'];

// Identificadores estables para recordar qué preguntas y casos ya vio cada persona
MOV.forEach((M, n) => {
  for (const nv of ORDEN_NIV) {
    M.quiz[nv] = [...(M.quiz[nv] || []), ...((EXTRA[n] || {})[nv] || [])];
    (M.quiz[nv] || []).forEach((q, i) => { q.id = `m${n}${nv[0]}q${i + 1}`; });
    (M.casos[nv] || []).forEach((c, i) => { c.id = `m${n}${nv[0]}c${i + 1}`; });
  }
});

