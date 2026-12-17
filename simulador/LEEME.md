# Simulador · Fundación Territorial en Movimiento

Juego de simulación de TerritoriA para grupos promotores y Fundaciones Territoriales. Durante cinco años, el grupo coordina una Fundación que empieza con el apoyo de un cooperante cuyo aporte baja cada año. Cada año escoge hasta cuatro iniciativas en tres etapas (Grupo y gobernanza, Territorio y comunidad, Recursos y alianzas). También decide cuánto invertir en formar al equipo y en conocer el territorio. Además, cada año resuelve dos dilemas internos del grupo, que no tienen respuesta correcta (quién entra al grupo, si pagarle a quien más trabaja, qué hacer con una denuncia contra un compañero, entre otros), y registra cómo los decidió: por consenso, por votación o porque lo decidió la coordinación. Después revisa los resultados en un tablero.

## Una partida por persona

Es una aplicación independiente: no se conecta a la Espiral ni al CRM. Al abrirla, cada persona escribe su nombre y, si quiere, su grupo. Su partida en curso y su historial quedan separados de los de las demás, aunque usen el mismo computador. Si juegan en grupo con una sola pantalla, entran con el nombre del grupo.

- **Descargar mi partida** baja un archivo `.json` con la persona, la partida en curso y el historial. Con **Abrir una partida guardada** se sigue en otro computador.
- En «Partidas anteriores» se ven las propias o las de todas las personas de ese navegador.

## Qué mide

- **Índice de Filantropía Comunitaria** (de 0,1 a 1; la meta es 0,65). Combina cuatro cosas:
  - la parte de los costos que cubren recursos del territorio;
  - la recurrencia de quienes donan;
  - la decisión comunitaria sobre los recursos;
  - la confianza de la comunidad.

  El índice parte de una base de 0,10 y cada componente aporta hasta su peso según qué tan cerca está de su meta. El tablero muestra el aporte de cada uno.
- **Capital natural** e iniciativas comunitarias apoyadas.
- **Desempeño financiero:**
  - ingresos por fuente, costos y resultado del año;
  - reservas al empezar el año + ingresos − costos ± movimientos (fondo de emergencia, fondo patrimonial, recursos negociados) = reservas al cierre;
  - meses de operación que cubren las reservas;
  - dependencia del mayor aportante.

## Cómo publicarlo

Son archivos estáticos: `index.html` y `modelo.js`. Se pueden subir a un repositorio de GitHub y activar GitHub Pages (Settings → Pages → rama main, carpeta raíz). No necesita base de datos. Cada navegador guarda las partidas de las personas que juegan en él (claves `simft-personas`, `simft-actual`, `simft-partida:<persona>` y `simft-partidas:<persona>`).

## Para ajustar el juego

Toda la lógica está en `modelo.js`:

- `INICIATIVAS`: nombres, costos, carga de trabajo, año desde el que aparecen, requisitos y el impacto que se muestra en el resumen.
- `paso()`: el efecto de cada iniciativa y de cada evento.
- `PERFILES`: los tres territorios y su punto de partida.
- `COOP_BASE`: cómo baja el aporte del cooperante.
- `META`: las metas del juego.
- `DILEMAS`: los dilemas de cada año, sus voces, opciones y efectos; `MODOS`: las formas de decidir.
- `MUESTRA`: lo que gana y arriesga cada iniciativa, tal como se muestra al escoger.
- `COMPONENTES` y `desglose()`: cómo se explica el índice.
