# Espiral Regenerativa del Territorio · TerritoriA

Plataforma de aprendizaje y acompañamiento para grupos promotores de Fundaciones Territoriales.

- **Grupos promotores:** entran desde el inicio con el código de su grupo. No necesitan cuenta.
- **Equipo de TerritoriA:** entra al **Panel del equipo**, que es una página aparte (`equipo.html`), con su cuenta de Google `@territoriacolombia.org`. La Espiral de los grupos ya no muestra el panel.
- **Datos:** quedan en el Supabase de TerritoriA, en un esquema aparte llamado `espiral`. No se toca ninguna tabla del CRM.

## Versión 2.2 (17 de diciembre de 2026)

- **Panel del equipo independiente:** vive en `equipo.html`, con su propia dirección, su entrada con Google y su propio encabezado. La Espiral de los grupos (`index.html`) ya no lo muestra; quien abra un enlace viejo `…/#equipo` llega al panel. Ambas páginas usan la misma base.
- Si se quiere publicar el panel en otra dirección (otro repositorio o un subdominio), se copia la misma carpeta y en `config.js` se llenan `espiral` y `panel` con las dos direcciones.
- Más claridad para los grupos: los movimientos dicen «Todavía no abre», «En curso», «Completado» o «Convalidado», con la explicación al pasar el cursor; cada movimiento muestra cuántas actividades lleva («3 de 6 actividades hechas»); las actividades de consulta (cápsulas y fichas) se marcan aparte porque no cuentan para el avance; el cierre muestra con ✓ lo hecho y «Falta» en lo pendiente.
- Los estilos quedaron en `estilo.css`, compartido por las dos páginas. El código del programa está en `src/`; `app.js` es la unión de esos tres archivos (ver `armar.sh`).
- Opcional para el CRM: `supabase/espiral_listas_crm.sql` crea la función `espiral_listas()` con las listas de grupos, personas, cierres y aportes. Ver `LISTA_DE_ARCHIVOS.md`.

## Versión 2 (diciembre de 2026)

- Diseño sobrio e institucional. Los avatares del equipo aparecen solo en la apertura de cada movimiento, en el inicio y en los consejos de las actividades.
- **Ruta modular por grupo:** el equipo abre, cierra, convalida o deja por fuera cada movimiento, y puede ubicar al grupo en cualquier punto (adelante o atrás) sin perder lo que ya hizo.
- **Tres niveles** (inicial, intermedio, avanzado) por grupo, por movimiento y por actividad, elegidos por el equipo.
- Cada movimiento tiene su **documento** (conceptos, objetivos por nivel, relatos, glosario, lecturas), **casos prácticos** y una **comprobación** con banco de preguntas que no repite las mismas.
- **Cápsulas de video** grabadas por el equipo o las Fundaciones: se suben a YouTube, Vimeo o Drive y se pegan en **Panel → Contenidos**.
- **Aportes con archivos** (fotos, actas, audios, videos cortos) en un depósito privado de Supabase llamado `espiral-evidencias`. Solo el equipo puede abrirlos.
- **Panel → Revisión:** bandeja con filtros, respuesta al grupo y marca de revisado. Los cierres pendientes quedan arriba.

**Para actualizar desde la versión 1:** corran otra vez todo `supabase/espiral.sql` en el SQL Editor **antes** de subir los archivos nuevos. No borra datos: agrega las tablas y el depósito de archivos.

Mientras `config.js` no tenga la dirección y la clave de Supabase, la página funciona en **modo demostración**: todo se guarda solo en el navegador de cada persona y se entra con el código DEMO-2026.

---

## 1. Preparar Supabase (proyecto del CRM)

1. **Crear la base de la Espiral.** Abran **SQL Editor → New query**, peguen todo el archivo `supabase/espiral.sql` y den **Run**. Debe responder *Success*. Si más adelante les llega una versión nueva de ese archivo, se corre igual: no borra datos.
2. **Google.** Revisen que en **Authentication → Sign In / Providers → Google** el proveedor esté activo. Si el CRM ya entra con Google, no hay que cambiar nada.
3. **Permitir volver a la página.** En **Authentication → URL Configuration → Redirect URLs**, agreguen
   `https://NOMBRE-DE-LA-CUENTA.github.io/espiral-territoria/**`
   (y su dominio propio, si lo usan). Esa línea cubre también el panel (`…/equipo.html`). Si el panel queda en otra dirección, agreguen también esa. **No cambien el Site URL**, porque es el del CRM.
4. **Copiar la dirección y la clave pública.** En **Project Settings → API Keys** (o **Data API**) copien:
   - la **Project URL** (`https://xxxx.supabase.co`), y
   - la clave **anon** o **publishable**, que es la pública.

   La **service_role** o **secret** nunca va en la página: esa clave da acceso total a toda la base, CRM incluido.

## 2. Poner la conexión en la página

Abran `config.js` y llenen los dos campos:

```js
window.ESPIRAL_CONFIG = {
  url: 'https://xxxx.supabase.co',
  clave: 'la clave anon o publishable',
  dominio: 'territoriacolombia.org',
  espiral: '',   // solo si el panel queda en otra dirección: la dirección de la Espiral de los grupos
  panel: '',     // y la del panel
};
```

Se puede hacer antes de subir los archivos, o después desde GitHub: abran el archivo, usen el lápiz (**Edit**) y guarden con **Commit changes**.

## 3. Publicar en GitHub Pages

1. En la cuenta u organización de GitHub de TerritoriA, creen un repositorio **público** llamado `espiral-territoria`.
2. Entren a **Add file → Upload files**, arrastren todo lo de esta carpeta **menos** la carpeta `fichas` y confirmen con **Commit changes**.
3. Repitan con la carpeta `fichas`. Va en dos tandas porque GitHub recibe máximo 100 archivos por vez desde el navegador.
4. En **Settings → Pages → Build and deployment**, elijan **Deploy from a branch**, rama **main**, carpeta **/ (root)**, y guarden.
5. En uno o dos minutos la página queda en `https://NOMBRE-DE-LA-CUENTA.github.io/espiral-territoria/`.
6. Opcional: para una dirección propia como `espiral.territoria.org`, escríbanla en **Settings → Pages → Custom domain** y pidan a quien maneja el dominio un registro CNAME hacia `NOMBRE-DE-LA-CUENTA.github.io`. Esa dirección también va en el paso 1.3.

## 4. Probar

1. Abran `…/espiral-territoria/equipo.html` y den **Entrar con Google** con una cuenta `@territoriacolombia.org`.
2. En **Grupos**, creen un grupo con su código y su acompañante.
3. En otro celular, abran la página, escriban el código, su nombre y entren.
4. Abran el Centro y publiquen algo en **Aportes y evidencias**, con una foto. En unos segundos debe aparecer en el panel, en **Revisión**.

Sin base de datos (modo demostración) las dos páginas comparten los datos del navegador: abran `index.html` para ver lo que ve un grupo y `equipo.html` para el panel.

## Cómo funciona por dentro

- Las personas de los grupos no tienen cuenta. Su navegador guarda una **llave** personal. Si cambian de celular, en **Mis datos** está el enlace para seguir en el otro dispositivo. Si borran los datos del navegador sin guardar ese enlace, entran como persona nueva.
- Cada persona solo recibe su grupo, sus compañeros y lo suyo. Los demás grupos y sus códigos no le llegan. El autodiagnóstico solo lo ve el equipo.
- Nadie de los grupos puede aprobar cierres, mover la ruta, crear o editar grupos, responder a nombre del equipo ni escribir a nombre de otra persona. Eso lo revisa la base, no la página.
- Para subir archivos, la página pide a la base un permiso de corta duración (3 horas) que solo se entrega a quien ya está en un grupo. Máximo 15 MB por archivo y 60 archivos por persona al día.
- Para que alguien de fuera del dominio sea equipo (por ejemplo, una consultora con Gmail), en el SQL Editor corran:
  `insert into espiral.equipo_extra (email) values ('correo@gmail.com');`
- La página revisa cambios cada 12 segundos en el panel y cada 20 segundos para los grupos, y también cuando alguien vuelve a la pestaña.

## Antes de abrirla a los grupos: una revisión del CRM

El botón "Entrar con Google" de la Espiral usa el mismo proyecto que el CRM, así que cualquier cuenta de Google que lo intente queda registrada en ese proyecto (sin acceso a la Espiral si no es del equipo). Pidan a quien administra el CRM que confirme **una** de estas dos cosas:

- que la app de Google (Google Cloud → OAuth consent screen) está en modo **Internal**, de modo que solo entran cuentas `@territoriacolombia.org`; o
- que las políticas de las tablas del CRM no dan acceso a cualquier usuario con sesión iniciada, sino solo a las cuentas del equipo.
