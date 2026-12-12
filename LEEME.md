# Espiral Regenerativa del Territorio · TerritoriA

Plataforma de aprendizaje y acompañamiento para grupos promotores de Fundaciones Territoriales.

- **Grupos promotores:** entran desde el inicio con el código de su grupo. No necesitan cuenta.
- **Equipo de TerritoriA:** entra al panel en `…/#equipo` con su cuenta de Google `@territoriacolombia.org`.
- **Datos:** quedan en el Supabase de TerritoriA, en un esquema aparte llamado `espiral`. No se toca ninguna tabla del CRM.

Mientras `config.js` no tenga la dirección y la clave de Supabase, la página funciona en **modo demostración**: todo se guarda solo en el navegador de cada persona y se entra con el código DEMO-2026.

---

## 1. Preparar Supabase (proyecto del CRM)

1. **Crear la base de la Espiral.** Abran **SQL Editor → New query**, peguen todo el archivo `supabase/espiral.sql` y den **Run**. Debe responder *Success*. Si más adelante les llega una versión nueva de ese archivo, se corre igual: no borra datos.
2. **Google.** Revisen que en **Authentication → Sign In / Providers → Google** el proveedor esté activo. Si el CRM ya entra con Google, no hay que cambiar nada.
3. **Permitir volver a la página.** En **Authentication → URL Configuration → Redirect URLs**, agreguen
   `https://NOMBRE-DE-LA-CUENTA.github.io/espiral-territoria/**`
   (y su dominio propio, si lo usan). **No cambien el Site URL**, porque es el del CRM.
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

1. Abran `…/espiral-territoria/#equipo` y den **Entrar con Google** con una cuenta `@territoriacolombia.org`.
2. En **Grupos**, creen un grupo con su código y su acompañante.
3. En otro celular, abran la página, escriban el código, su nombre y entren.
4. Respondan algo en **Tu voz**. En unos segundos debe aparecer en **Respuestas** del panel.

## Cómo funciona por dentro

- Las personas de los grupos no tienen cuenta. Su navegador guarda una **llave** personal. Si cambian de celular, en **Mis datos** está el enlace para seguir en el otro dispositivo. Si borran los datos del navegador sin guardar ese enlace, entran como persona nueva.
- Cada persona solo recibe su grupo, sus compañeros y lo suyo. Los demás grupos y sus códigos no le llegan. El autodiagnóstico solo lo ve el equipo.
- Nadie de los grupos puede abrir compuertas, crear o editar grupos, ni escribir a nombre de otra persona. Eso lo revisa la base, no la página.
- Para que alguien de fuera del dominio sea equipo (por ejemplo, una consultora con Gmail), en el SQL Editor corran:
  `insert into espiral.equipo_extra (email) values ('correo@gmail.com');`
- La página revisa cambios cada 12 segundos en el panel y cada 20 segundos para los grupos, y también cuando alguien vuelve a la pestaña.

## Antes de abrirla a los grupos: una revisión del CRM

El botón "Entrar con Google" de la Espiral usa el mismo proyecto que el CRM, así que cualquier cuenta de Google que lo intente queda registrada en ese proyecto (sin acceso a la Espiral si no es del equipo). Pidan a quien administra el CRM que confirme **una** de estas dos cosas:

- que la app de Google (Google Cloud → OAuth consent screen) está en modo **Internal**, de modo que solo entran cuentas `@territoriacolombia.org`; o
- que las políticas de las tablas del CRM no dan acceso a cualquier usuario con sesión iniciada, sino solo a las cuentas del equipo.
