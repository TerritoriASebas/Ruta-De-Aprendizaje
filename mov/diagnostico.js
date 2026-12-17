// Diagnóstico del grupo: seis dimensiones, cuatro afirmaciones por dimensión.
// Cada persona responde; el grupo y el equipo ven el promedio, las diferencias y un nivel sugerido por movimiento.
export const ESCALA = [
  [1, 'Todavía no'],
  [2, 'Estamos empezando'],
  [3, 'En buena parte'],
  [4, 'Sí, y lo podemos mostrar'],
];
export const DIMENSIONES = [
  { k: 'proposito', nombre: 'Propósito y confianza', movs: [0, 1], items: [
    'Podemos explicar en una frase para qué queremos una Fundación Territorial.',
    'Cada integrante conoce por qué los demás están en el grupo.',
    'Hemos resuelto al menos un desacuerdo sin que nadie se retire.',
    'Hablamos abiertamente de dinero y de experiencias pasadas que salieron mal.',
  ] },
  { k: 'grupo', nombre: 'Composición y funcionamiento del grupo', movs: [1], items: [
    'En el grupo hay personas de distintos sectores, edades y lugares del territorio.',
    'Tenemos acuerdos escritos sobre cómo nos reunimos y cómo decidimos.',
    'Tenemos una política de conflicto de interés que ya aplicamos.',
    'Las tareas están repartidas y no dependen de una sola persona.',
  ] },
  { k: 'territorio', nombre: 'Conocimiento del territorio', movs: [2], items: [
    'Hemos mapeado los activos del territorio: lo que ya existe y funciona.',
    'Tenemos un mapa de actores con su capacidad y su relación con el grupo.',
    'Hemos delimitado dónde actuaremos primero y qué zona nos influye.',
    'Conocemos los umbrales y los ritmos que marcan la vida del territorio.',
  ] },
  { k: 'dar', nombre: 'Práctica de dar y participación', movs: [2, 3], items: [
    'Hemos reunido recursos de la comunidad, aunque sean modestos.',
    'Un comité de la comunidad, distinto al grupo, ha decidido una asignación.',
    'Publicamos los criterios antes de convocar y el resultado después.',
    'Personas externas al grupo participan en nuestras decisiones o asambleas.',
  ] },
  { k: 'gobierno', nombre: 'Gobernanza, recursos y alianzas', movs: [3], items: [
    'Hemos definido qué decide la junta, la dirección y los comités.',
    'Tenemos más de una fuente de recursos y una parte es de libre destinación.',
    'Tenemos un mapa de aliados con responsables y un mensaje común.',
    'Hemos presentado la iniciativa a un aliado con un pitch claro.',
  ] },
  { k: 'formal', nombre: 'Formalización y planeación', movs: [4], items: [
    'Conocemos los pasos para constituir la Fundación y solicitar el RTE.',
    'Guardamos soportes de todo lo que recibimos y gastamos.',
    'Tenemos una teoría de cambio que incluye el capital natural.',
    'Tenemos metas medibles para el próximo año con fechas de revisión.',
  ] },
];
DIMENSIONES.forEach((d, i) => d.ids = d.items.map((_, j) => `${d.k}${j + 1}`));

// Nivel sugerido a partir del promedio (1 a 4)
export const nivelSugerido = x => x == null ? null : x < 2.2 ? 'inicial' : x < 3.1 ? 'intermedio' : 'avanzado';
