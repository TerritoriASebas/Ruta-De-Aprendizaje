// Conexión con la base de datos (Supabase).
// Si "url" y "clave" quedan vacíos, la página funciona en modo demostración.
//
//   url:   la "Project URL" del proyecto (Supabase → Project Settings → API / Data API).
//   clave: la clave PÚBLICA: "anon" (empieza por eyJ...) o "publishable" (empieza por sb_publishable_...).
//          NUNCA pongan aquí la "service_role" ni la "secret": esas dan acceso total a toda la base.
//
// dominio: las cuentas de Google con este dominio pueden entrar al Panel del equipo.
window.ESPIRAL_CONFIG = {
  url: 'https://rizflxnedafzdhhatdal.supabase.co',
  clave: 'sb_publishable_Dsar0oGpOfaEe3FZQFwCIw_fTI7jy1Q',
  dominio: 'territoriacolombia.org',
};
