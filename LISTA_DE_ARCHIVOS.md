# Lista completa de archivos · Espiral, Panel del equipo y Simulador

TerritoriA · 17 de diciembre de 2026

En este repositorio, lo que en el zip está en `espiral/` va en la raíz, y el simulador va en la carpeta `simulador/`.

Son dos cosas independientes:

| Carpeta | Qué es | Base de datos |
|---|---|---|
| `espiral/` | La **Espiral Regenerativa del Territorio** para los grupos (`index.html`) y el **Panel del equipo** (`equipo.html`): son dos páginas distintas que usan la misma base. | Supabase del CRM («Territoria CMR»), en un esquema aparte llamado `espiral`. |
| `simulador/` | El **Simulador: Fundación Territorial en Movimiento**. No está conectado ni a la Espiral ni al CRM. | Ninguna. Cada persona guarda su partida en su navegador y puede descargarla. |

---

## 1. `espiral/` · Espiral de los grupos y Panel del equipo

### Páginas

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La Espiral de los grupos: inicio, «Mi ruta», los movimientos y la biblioteca. Los grupos entran con el código de su grupo. No muestra el panel. |
| `equipo.html` | El Panel del equipo, como página aparte. El equipo entra con Google `@territoriacolombia.org`. Allí están el resumen, la revisión de aportes y cierres, los grupos (ruta, orden, niveles, personas, diagnóstico), los contenidos, los autodiagnósticos y las herramientas. |
| `estilo.css` | Los estilos de las dos páginas. |
| `config.js` | La conexión con Supabase: dirección, clave **pública** y dominio del equipo. Trae además `espiral` y `panel`, que se llenan solo si las dos páginas quedan en direcciones distintas. Con `url` y `clave` vacíos, todo funciona en modo demostración. |
| `logo.png` | El logo de TerritoriA. |

### Programa

| Archivo | Para qué sirve |
|---|---|
| `app.js` | El programa completo que cargan las dos páginas. Es la unión de los tres archivos de `src/`. |
| `src/a_base.js` | La base: conexión, datos, ruta y avance de cada grupo, estados de los movimientos y navegación. Aquí se decide si la página es la de los grupos o la del panel. |
| `src/b_grupos.js` | Lo que ven los grupos: «Mi ruta», cada movimiento y sus actividades (documento, cápsulas, fichas, diagnóstico, autodiagnóstico, casos y simulación, comprobación, aportes, cierre) y la biblioteca. |
| `src/c_panel.js` | El Panel del equipo. |
| `armar.sh` | Vuelve a armar `app.js` después de cambiar algo en `src/`. |
| `supa.js` | La conexión con Supabase: lectura y escritura por medio de las funciones `espiral_*`, la subida de archivos al depósito privado y la entrada del equipo con Google. |
| `vendor/supabase.js` | La librería oficial de Supabase, guardada aquí para no depender de otro sitio. |
| `avatar.js`, `av/` | Los avatares del equipo de TerritoriA, con sus imágenes. |
| `ilustraciones.js`, `img/` | Las escenas de cada movimiento y las demás imágenes. |
| `consejos.js` | Los consejos del equipo dentro de las actividades. |
| `contenido.js` | Los textos base de cada movimiento: nombre, pregunta, promesa y criterios de cierre. El equipo los puede editar desde el panel. |
| `fichas_contenido.js`, `fichas/` | Las fichas de trabajo: su descripción y los PDF con sus imágenes. |
| `banco.js` | Casos y escenarios de práctica que usa `contenido.js`. |

### Contenido de los movimientos (`mov/`)

| Archivo | Para qué sirve |
|---|---|
| `mov/index.js` | Reúne todo el contenido y define los tres niveles (inicial, intermedio y avanzado). |
| `mov/m0.js` a `mov/m4.js` | El documento de El Centro (`m0`), Encuentro (`m1`), Territorio (`m2`), Tejido (`m3`) y Regeneración (`m4`): conceptos, objetivos por nivel, relatos, casos y preguntas. |
| `mov/preguntas.js` | Las preguntas extra de las comprobaciones, incluidas las de varias respuestas y las de ordenar pasos. |
| `mov/simulaciones.js` | Las simulaciones cortas de cada movimiento, con sus cuatro indicadores. |
| `mov/diagnostico.js` | El diagnóstico del grupo: 6 dimensiones y el nivel que sugiere. |
| `mov/red.js` | La red de referentes y aliados de la biblioteca. |

### Base de datos (`supabase/`)

| Archivo | Para qué sirve |
|---|---|
| `supabase/espiral.sql` | Crea o actualiza el esquema `espiral`, sus funciones y el depósito de archivos. Se puede correr varias veces sin borrar datos. |
| `supabase/espiral_listas_crm.sql` | **Opcional.** Crea la función `espiral_listas()` para que el CRM lea las listas de la Espiral (sección 3). |
| `LEEME.md` | Los pasos para publicar en GitHub Pages y conectar con Supabase. |

---

## 2. Cómo queda anclada al CRM

La Espiral y el Panel del equipo usan el **mismo proyecto de Supabase del CRM** («Territoria CMR»), con la misma dirección y la misma clave pública en `config.js`. Del CRM solo comparten la **entrada con Google**: las mismas cuentas `@territoriacolombia.org`.

No leen ni escriben ninguna tabla del CRM (`perfiles`, `fts`, `contactos`, `convocatorias` y las demás). Todo lo de la Espiral queda en su propio esquema:

| Objeto en Supabase | Qué es |
|---|---|
| `espiral.docs` | La tabla con todas las listas de la Espiral (ver abajo). Nadie la lee directamente: todo pasa por las funciones. |
| `espiral.dispositivos` | La llave de cada navegador de las personas de los grupos, que no tienen cuenta. |
| `espiral.equipo_extra` | Correos de fuera del dominio que también son equipo, por ejemplo una consultora con Gmail. |
| `espiral.tickets` | Permisos de corta duración (3 horas) para subir archivos. Llega con `espiral.sql` v2. |
| `public.espiral_sesion`, `espiral_leer`, `espiral_guardar`, `espiral_borrar`, `espiral_buscar_codigo`, `espiral_ticket` | Las funciones que usa la página. Cada una revisa quién puede leer o escribir cada cosa. |
| Depósito `espiral-evidencias` | Las fotos, actas, audios y videos de los aportes. Es privado: solo el equipo lo abre, con enlaces que vencen en una hora. Llega con `espiral.sql` v2. |

**Estado hoy en la base del CRM:** la primera versión ya está instalada (tablas `docs`, `dispositivos`, `equipo_extra` y funciones). **Falta correr `espiral.sql` v2**, que agrega `tickets`, la función `espiral_ticket` y el depósito de archivos. Sin eso, los grupos no pueden adjuntar archivos.

### Las listas que guarda la Espiral (`espiral.docs`)

Cada fila tiene una colección (`col`), un identificador (`id`) y los datos (`data`, en JSON).

| Colección | Un registro por | Datos principales |
|---|---|---|
| `grupos` | grupo promotor | `nombre`, `territorio`, `codigo` (con el que entra el grupo), `referente` (quién lo acompaña), `nivelBase`, `fecha` |
| `estado` | grupo | `ruta`: estado y nivel de cada movimiento (`e`: cerrado, abierto, completo, convalidado u omitido; `niv`; `acts`: nivel por actividad; `opc`: actividades opcionales), y `orden`: el orden propio del grupo |
| `miembros` | persona de un grupo | `nombre`, `grupo`, `sector`, `org`, `progreso` por movimiento (lectura, cápsulas vistas, casos, comprobación y simulación), `dgrupo` (respuestas al diagnóstico del grupo), `act` (última actividad) |
| `aportes` | persona | `items`: cada aporte con `giro` (movimiento), `tipo`, `texto`, `fecha`, `grupo` y `archivos` |
| `solicitudes` | grupo y movimiento (`grupo_movimiento`) | cierre de movimiento: `estado` (pendiente, aprobada o reforzar), `criterios`, `evidencias`, `fecha`, `nota` del equipo |
| `diagnostico` | persona | autodiagnóstico personal. **Privado:** solo lo ve el equipo |
| `retro` | mensaje | respuestas del equipo a aportes y cierres |
| `revisados` | grupo | marcas de «revisado» del equipo |
| `contenido` | texto | textos de los movimientos editados por el equipo y la lista de cápsulas de video |

Los movimientos se identifican siempre igual, aunque el grupo tenga otro orden: **0** El Centro, **1** Encuentro, **2** Territorio, **3** Tejido y **4** Regeneración. El número que ve el grupo («Movimiento 1», «Movimiento 2»…) sale de `orden`.

---

## 3. Opcional: que el CRM lea las listas de la Espiral

Si más adelante el CRM quiere mostrar el avance de los grupos, se corre `supabase/espiral_listas_crm.sql` en el SQL Editor. Crea una sola función de solo lectura:

```js
const { data, error } = await supabase.rpc('espiral_listas');
// data.grupos   → id, nombre, territorio, codigo, referente, nivel_base, creado, personas,
//                 movimientos_completados, movimiento_en_curso, ruta, orden, actualizado
// data.personas → id, nombre, grupo, sector, organizacion, progreso, ultima_actividad
// data.cierres  → grupo, movimiento, estado, enviado, revisado, nota
// data.aportes  → persona, grupo, movimiento, tipo, fecha, archivos (cuántos)
```

- La pueden usar el equipo del CRM con sesión válida (`es_equipo_territoria()`) o el equipo de la Espiral. Cualquier otra persona recibe «Sin permiso».
- No devuelve autodiagnósticos, textos completos de los aportes ni archivos.
- No cambia nada del CRM ni de la Espiral. La probé con datos de ejemplo en una base local; **no está instalada en la base del CRM**.

Para unir un grupo de la Espiral con una Fundación del CRM (tabla `fts`), basta con usar el mismo nombre o territorio. Si quieren un enlace fijo, se puede agregar un campo «Fundación en el CRM» al grupo. Lo dejé por fuera para que la Espiral siga siendo independiente.

---

## 4. `simulador/` · Simulador: Fundación Territorial en Movimiento

| Archivo | Para qué sirve |
|---|---|
| `index.html` | El juego completo: quién juega, bienvenida, cómo se juega, decisiones del año (evento, dilemas del grupo, iniciativas e inversión en el equipo), tableros, resumen, partidas y glosario. |
| `modelo.js` | Las reglas del juego: territorios, 24 iniciativas, 10 dilemas, eventos, cálculo del Índice de Filantropía Comunitaria, reservas y metas. Para ajustar el juego se cambia aquí. |
| `LEEME.md` | Qué mide y cómo publicarlo. |

**Cada persona tiene su propia partida.** Al entrar, la persona escribe su nombre y, si quiere, su grupo. Su partida en curso y su historial quedan separados de los de las demás, aunque usen el mismo computador. Si juegan en grupo con una sola pantalla, entran con el nombre del grupo.

| Dónde se guarda (navegador) | Qué guarda |
|---|---|
| `simft-personas` | Las personas que han jugado en ese navegador (nombre y grupo) |
| `simft-actual` | Quién está jugando ahora |
| `simft-partida:<persona>` | La partida en curso de esa persona |
| `simft-partidas:<persona>` | Sus partidas terminadas (hasta 30) |

- **Descargar mi partida** (en «Quién juega» y en el resumen) baja un archivo `.json` con la persona, la partida en curso y el historial. Con **Abrir una partida guardada** se sigue en otro computador.
- **Descargar CSV** (en el resumen) incluye quién jugó, los indicadores año por año, las iniciativas y los dilemas con cómo se decidió cada uno.
- En «Partidas anteriores» se pueden ver solo las propias o las de todas las personas de ese navegador, para comparar en un taller.
- Las partidas de la versión anterior, sin personas, quedan con la primera persona que entre.
