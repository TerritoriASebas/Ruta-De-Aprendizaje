-- =====================================================================
-- Espiral Regenerativa del Territorio · TerritoriA
-- Base de datos en Supabase.
--
-- Qué hace:
--   * Crea el esquema "espiral" con sus propias tablas. No toca ninguna
--     tabla del CRM ni cambia sus permisos.
--   * Crea funciones públicas con el prefijo espiral_ que son la única
--     puerta de entrada. Cada función revisa quién llama:
--       - Equipo: cuenta de Google @territoriacolombia.org (o un correo
--         de la tabla espiral.equipo_extra). Ve y edita todo.
--       - Personas de los grupos: entran con el código del grupo y una
--         llave guardada en su navegador. Solo leen su grupo y solo
--         escriben lo suyo.
--   * No necesita activar el inicio de sesión anónimo.
--
-- Versión 2: ruta personalizada, retroalimentación del equipo y archivos de evidencia.
--
-- Cómo usarlo: Supabase → SQL Editor → pegar todo este archivo → Run.
-- Se puede correr de nuevo sin perder datos (por ejemplo, al actualizar).
-- =====================================================================

create schema if not exists espiral;
revoke all on schema espiral from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then execute 'revoke all on schema espiral from anon'; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then execute 'revoke all on schema espiral from authenticated'; end if;
end $$;

-- Cada registro de la plataforma es un "documento" (col/id) con sus datos en JSON.
create table if not exists espiral.docs (
  col text not null check (col in ('grupos', 'estado', 'solicitudes', 'miembros', 'aportes', 'diagnostico', 'destacados', 'contenido')),
  id text not null check (id ~ '^[A-Za-z0-9_-]{1,80}$'),
  data jsonb,
  grupo text,                -- grupo al que pertenece, para filtrar lo que ve cada persona
  borrado boolean not null default false,
  actualizado timestamptz not null default clock_timestamp(),
  autor text,
  primary key (col, id)
);
-- Versión 2: retroalimentación del equipo al grupo (retro) y marcas de revisión (revisados, solo equipo).
alter table espiral.docs drop constraint if exists docs_col_check;
alter table espiral.docs add constraint docs_col_check check (col in ('grupos', 'estado', 'solicitudes', 'miembros', 'aportes', 'diagnostico', 'destacados', 'contenido', 'retro', 'revisados'));
create index if not exists docs_actualizado_idx on espiral.docs (actualizado);
create index if not exists docs_grupo_idx on espiral.docs (grupo);

-- Llave de cada navegador de las personas de los grupos (no es una cuenta).
create table if not exists espiral.dispositivos (
  token uuid primary key,
  uid text not null unique,
  creado timestamptz not null default now()
);

-- Correos que también son equipo aunque no sean @territoriacolombia.org (opcional).
-- Ejemplo: insert into espiral.equipo_extra (email) values ('consultora@gmail.com');
create table if not exists espiral.equipo_extra (email text primary key);

-- Permisos de subida de archivos: cada subida usa un "ticket" de corta duración
-- que solo se entrega a personas que ya están en un grupo (o al equipo).
create table if not exists espiral.tickets (
  ticket uuid primary key default gen_random_uuid(),
  uid text not null,
  grupo text,
  creado timestamptz not null default now()
);
create index if not exists tickets_uid_idx on espiral.tickets (uid, creado);

-- Sin políticas: nadie entra a las tablas directamente, solo por las funciones.
alter table espiral.docs enable row level security;
alter table espiral.dispositivos enable row level security;
alter table espiral.equipo_extra enable row level security;
alter table espiral.tickets enable row level security;

-- ---------------------------------------------------------------------
-- Funciones internas
-- ---------------------------------------------------------------------

-- Código de grupo normalizado: mayúsculas, sin tildes, solo letras y números.
create or replace function espiral.norm_cod(t text) returns text
language sql immutable set search_path = '' as $$
  select regexp_replace(upper(translate(coalesce(t, ''), 'áéíóúüñÁÉÍÓÚÜÑàèìòùÀÈÌÒÙ', 'aeiouunAEIOUUNaeiouAEIOU')), '[^A-Z0-9]', '', 'g')
$$;

-- ¿Quien llama es del equipo? Cuenta de Google del dominio, o correo de equipo_extra que entró con Google.
create or replace function espiral.es_equipo() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (auth.jwt() ->> 'email') is not null
    and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
    and (
      (auth.jwt() -> 'app_metadata' -> 'providers') ? 'google'
      or (auth.jwt() -> 'app_metadata' ->> 'provider') = 'google'
    )
    and (
      lower(auth.jwt() ->> 'email') like '%@territoriacolombia.org'
      or exists (select 1 from espiral.equipo_extra e where lower(e.email) = lower(auth.jwt() ->> 'email'))
    ),
  false)
$$;

-- Identidad de quien llama: equipo por su cuenta; personas de los grupos por la llave del navegador.
create or replace function espiral.yo(p_token uuid, out uid text, out equipo boolean)
language plpgsql security definer set search_path = '' as $$
begin
  if espiral.es_equipo() then
    uid := 'u_' || replace(auth.uid()::text, '-', '');
    equipo := true;
    return;
  end if;
  equipo := false;
  if p_token is null then
    raise exception 'Falta la llave del navegador' using errcode = '22023';
  end if;
  select d.uid into uid from espiral.dispositivos d where d.token = p_token;
  if uid is null then
    insert into espiral.dispositivos (token, uid)
    values (p_token, 'p_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 16))
    on conflict (token) do nothing;
    select d.uid into uid from espiral.dispositivos d where d.token = p_token;
  end if;
end $$;

create or replace function espiral.grupo_de(p_uid text) returns text
language sql stable security definer set search_path = '' as $$
  select d.data ->> 'grupo' from espiral.docs d
  where d.col = 'miembros' and d.id = p_uid and not d.borrado
$$;

-- ---------------------------------------------------------------------
-- Funciones públicas (las que llama la página)
-- ---------------------------------------------------------------------

-- Quién soy: identificador, si soy equipo y con qué correo entré.
create or replace function public.espiral_sesion(p_token uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare y record;
begin
  select * into y from espiral.yo(p_token);
  return jsonb_build_object('uid', y.uid, 'equipo', y.equipo, 'email', auth.jwt() ->> 'email',
                            'grupo', espiral.grupo_de(y.uid), 'ahora', clock_timestamp());
end $$;

-- Lectura: todo para el equipo; para una persona, solo su grupo, sus compañeros y lo suyo.
-- p_desde = null trae todo; con fecha, trae solo lo que cambió (incluidos los borrados).
create or replace function public.espiral_leer(p_token uuid default null, p_desde timestamptz default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare y record; g text; res jsonb; t timestamptz := clock_timestamp();
begin
  select * into y from espiral.yo(p_token);
  if y.equipo then
    select coalesce(jsonb_agg(jsonb_build_object('c', d.col, 'i', d.id, 'd', d.data, 'b', d.borrado)), '[]'::jsonb) into res
    from espiral.docs d
    where (p_desde is null and not d.borrado) or (p_desde is not null and d.actualizado > p_desde);
  else
    g := espiral.grupo_de(y.uid);
    select coalesce(jsonb_agg(jsonb_build_object('c', d.col, 'i', d.id, 'd', d.data, 'b', d.borrado)), '[]'::jsonb) into res
    from espiral.docs d
    where ((p_desde is null and not d.borrado) or (p_desde is not null and d.actualizado > p_desde))
      and (
        d.col = 'contenido'
        or (d.col in ('grupos', 'estado') and d.id = g)
        or (d.col in ('solicitudes', 'miembros', 'aportes', 'retro') and d.grupo = g)
        or (d.col in ('miembros', 'aportes', 'diagnostico') and d.id = y.uid)
      );
  end if;
  return jsonb_build_object('ahora', t, 'uid', y.uid, 'equipo', y.equipo, 'grupo', g, 'docs', res);
end $$;

-- Escritura con permisos.
create or replace function public.espiral_guardar(p_token uuid, p_col text, p_id text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare y record; g text; g_nuevo text; cod text; grp text;
begin
  select * into y from espiral.yo(p_token);
  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'Datos no válidos' using errcode = '22023';
  end if;
  if pg_column_size(p_data) > 300000 then
    raise exception 'El registro es demasiado grande' using errcode = '22023';
  end if;

  if y.equipo then
    grp := case p_col
      when 'grupos' then p_id
      when 'estado' then p_id
      when 'solicitudes' then p_data ->> 'grupo'
      when 'miembros' then p_data ->> 'grupo'
      when 'diagnostico' then p_data ->> 'grupo'
      when 'retro' then p_data ->> 'grupo'
      when 'revisados' then p_id
      when 'aportes' then coalesce((select x.grupo from espiral.docs x where x.col = 'aportes' and x.id = p_id), espiral.grupo_de(p_id))
      else null end;
  else
    g := espiral.grupo_de(y.uid);
    if p_col = 'miembros' and p_id = y.uid then
      g_nuevo := p_data ->> 'grupo';
      -- Para entrar a un grupo (o cambiarse) hay que traer su código.
      if g_nuevo is distinct from g then
        select x.data ->> 'codigo' into cod from espiral.docs x
        where x.col = 'grupos' and x.id = g_nuevo and not x.borrado;
        if cod is null or espiral.norm_cod(cod) = '' or espiral.norm_cod(cod) <> espiral.norm_cod(p_data ->> 'codigo') then
          raise exception 'El código del grupo no es válido' using errcode = '42501';
        end if;
      end if;
      grp := g_nuevo;
    elsif p_col in ('aportes', 'diagnostico') and p_id = y.uid then
      grp := g;
    elsif p_col = 'solicitudes' and g is not null and p_data ->> 'grupo' = g and left(p_id, length(g) + 1) = g || '_' then
      grp := g;
    else
      raise exception 'No tiene permiso para guardar esto' using errcode = '42501';
    end if;
  end if;

  insert into espiral.docs (col, id, data, grupo, borrado, actualizado, autor)
  values (p_col, p_id, p_data, grp, false, clock_timestamp(), y.uid)
  on conflict (col, id) do update
    set data = excluded.data, grupo = excluded.grupo, borrado = false,
        actualizado = excluded.actualizado, autor = excluded.autor;
  return jsonb_build_object('ok', true);
end $$;

-- Borrado (queda marcado para que los demás navegadores se enteren).
create or replace function public.espiral_borrar(p_token uuid, p_col text, p_id text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare y record;
begin
  select * into y from espiral.yo(p_token);
  if not y.equipo and not (p_col in ('miembros', 'aportes', 'diagnostico') and p_id = y.uid) then
    raise exception 'No tiene permiso para borrar esto' using errcode = '42501';
  end if;
  update espiral.docs set data = null, borrado = true, actualizado = clock_timestamp(), autor = y.uid
  where col = p_col and id = p_id and not borrado;
  return jsonb_build_object('ok', true);
end $$;

-- Busca un grupo por su código (para la entrada). Solo responde si el código es exacto.
create or replace function public.espiral_buscar_codigo(p_codigo text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', d.id, 'nombre', d.data ->> 'nombre', 'territorio', d.data ->> 'territorio', 'codigo', d.data ->> 'codigo')
  from espiral.docs d
  where d.col = 'grupos' and not d.borrado
    and length(espiral.norm_cod(p_codigo)) >= 4
    and espiral.norm_cod(d.data ->> 'codigo') = espiral.norm_cod(p_codigo)
  limit 1
$$;

-- ---------------------------------------------------------------------
-- Archivos de evidencia (Supabase Storage, depósito privado "espiral-evidencias")
-- ---------------------------------------------------------------------

-- Entrega un ticket para subir archivos durante las próximas 3 horas.
create or replace function public.espiral_ticket(p_token uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare y record; g text; t uuid; n int;
begin
  select * into y from espiral.yo(p_token);
  if not y.equipo then
    g := espiral.grupo_de(y.uid);
    if g is null then raise exception 'Primero entre a su grupo' using errcode = '42501'; end if;
  end if;
  select count(*) into n from espiral.tickets where uid = y.uid and creado > now() - interval '1 day';
  if n >= 60 then raise exception 'Se alcanzó el límite de archivos de hoy. Intente mañana' using errcode = '54000'; end if;
  insert into espiral.tickets (uid, grupo) values (y.uid, g) returning ticket into t;
  return t;
end $$;

-- La usa la política del depósito: la carpeta del archivo debe ser un ticket vigente.
create or replace function public.espiral_ticket_ok(p_ticket text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from espiral.tickets t where t.ticket::text = p_ticket and t.creado > now() - interval '3 hours')
$$;

-- La usa la política del depósito: solo el equipo puede abrir los archivos.
create or replace function public.espiral_soy_equipo() returns boolean
language sql stable security definer set search_path = '' as $$
  select espiral.es_equipo()
$$;

do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('espiral-evidencias', 'espiral-evidencias', false, 15728640, array[
      'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf',
      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain', 'audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/webm',
      'video/mp4', 'video/quicktime'])
    on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
    execute 'drop policy if exists espiral_subir on storage.objects';
    execute $p$create policy espiral_subir on storage.objects for insert to anon, authenticated
      with check (bucket_id = 'espiral-evidencias' and public.espiral_ticket_ok((storage.foldername(name))[1]))$p$;
    execute 'drop policy if exists espiral_ver_equipo on storage.objects';
    execute $p$create policy espiral_ver_equipo on storage.objects for select to authenticated
      using (bucket_id = 'espiral-evidencias' and public.espiral_soy_equipo())$p$;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- Permisos: las funciones internas no se pueden llamar desde afuera;
-- las públicas sí (rol anon = sin cuenta; authenticated = con Google).
-- ---------------------------------------------------------------------
revoke all on all functions in schema espiral from public;
revoke all on function public.espiral_sesion(uuid) from public;
revoke all on function public.espiral_leer(uuid, timestamptz) from public;
revoke all on function public.espiral_guardar(uuid, text, text, jsonb) from public;
revoke all on function public.espiral_borrar(uuid, text, text) from public;
revoke all on function public.espiral_buscar_codigo(text) from public;
revoke all on function public.espiral_ticket(uuid) from public;
revoke all on function public.espiral_ticket_ok(text) from public;
revoke all on function public.espiral_soy_equipo() from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.espiral_sesion(uuid) to %I', r);
      execute format('grant execute on function public.espiral_leer(uuid, timestamptz) to %I', r);
      execute format('grant execute on function public.espiral_guardar(uuid, text, text, jsonb) to %I', r);
      execute format('grant execute on function public.espiral_borrar(uuid, text, text) to %I', r);
      execute format('grant execute on function public.espiral_buscar_codigo(text) to %I', r);
      execute format('grant execute on function public.espiral_ticket(uuid) to %I', r);
      execute format('grant execute on function public.espiral_ticket_ok(text) to %I', r);
      execute format('grant execute on function public.espiral_soy_equipo() to %I', r);
    end if;
  end loop;
end $$;
