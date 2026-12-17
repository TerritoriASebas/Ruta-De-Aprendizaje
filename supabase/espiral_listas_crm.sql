-- ============================================================================
-- OPCIONAL · Listas de la Espiral para el CRM
-- ============================================================================
-- Qué hace: crea una sola función, public.espiral_listas(), que devuelve en un
-- JSON las listas de la Espiral (grupos, personas, cierres y aportes) para que
-- el CRM pueda mostrarlas o cruzarlas con sus propias tablas.
--
-- Qué NO hace: no cambia ninguna tabla del CRM ni de la Espiral, no crea
-- vistas públicas y no expone los autodiagnósticos (son privados).
--
-- Quién puede llamarla:
--   - el equipo del CRM con sesión válida (public.es_equipo_territoria()), o
--   - el equipo de la Espiral (cuenta de Google @territoriacolombia.org).
-- Cualquier otra persona recibe el error «Sin permiso».
--
-- Requisitos: correr antes supabase/espiral.sql (crea el esquema espiral).
-- Se puede correr varias veces: reemplaza la función sin borrar datos.
--
-- Uso desde el CRM (supabase-js):
--   const { data, error } = await supabase.rpc('espiral_listas');
--   data.grupos, data.personas, data.cierres, data.aportes
-- ============================================================================

create or replace function public.espiral_listas()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  permitido boolean := false;
begin
  -- El CRM tiene su propia regla de equipo; si no existe en esta base, se usa la de la Espiral.
  begin
    execute 'select public.es_equipo_territoria()' into permitido;
  exception when undefined_function then
    permitido := false;
  end;
  permitido := coalesce(permitido, false) or espiral.es_equipo();
  if not permitido then
    raise exception 'Sin permiso' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'generado', now(),

    -- Un registro por grupo, con su ruta (estado y nivel de cada movimiento) y su orden.
    'grupos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id,
        'nombre', g.data->>'nombre',
        'territorio', g.data->>'territorio',
        'codigo', g.data->>'codigo',
        'referente', g.data->>'referente',
        'nivel_base', g.data->>'nivelBase',
        'creado', g.data->>'fecha',
        'personas', (select count(*) from espiral.docs m
                      where m.col = 'miembros' and not m.borrado and m.data->>'grupo' = g.id),
        'movimientos_completados', (select count(*) from jsonb_each(coalesce(e.data->'ruta', '{}'::jsonb)) r
                      where r.value->>'e' in ('completo', 'convalidado')),
        'movimiento_en_curso', (select string_agg(r.key, ',' order by r.key) from jsonb_each(coalesce(e.data->'ruta', '{}'::jsonb)) r
                      where r.value->>'e' = 'abierto'),
        'ruta', e.data->'ruta',
        'orden', e.data->'orden',
        'actualizado', greatest(g.actualizado, e.actualizado)
      ) order by g.data->>'nombre')
      from espiral.docs g
      left join espiral.docs e on e.col = 'estado' and e.id = g.id and not e.borrado
      where g.col = 'grupos' and not g.borrado
    ), '[]'::jsonb),

    -- Un registro por persona. El avance detallado queda en «progreso» (por movimiento).
    'personas', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', m.id,
        'nombre', m.data->>'nombre',
        'grupo', m.data->>'grupo',
        'sector', m.data->>'sector',
        'organizacion', m.data->>'org',
        'progreso', m.data->'progreso',
        'ultima_actividad', case when m.data ? 'act'
                              then to_timestamp((m.data->>'act')::bigint / 1000.0) end
      ) order by m.data->>'grupo', m.data->>'nombre')
      from espiral.docs m
      where m.col = 'miembros' and not m.borrado
    ), '[]'::jsonb),

    -- Solicitudes de cierre de movimiento y su estado (pendiente, aprobada, reforzar).
    'cierres', coalesce((
      select jsonb_agg(jsonb_build_object(
        'grupo', s.data->>'grupo',
        'movimiento', (s.data->>'giro')::int,
        'estado', s.data->>'estado',
        'enviado', s.data->>'fecha',
        'revisado', s.data->>'fechaRev',
        'nota', s.data->>'nota'
      ) order by s.data->>'grupo', (s.data->>'giro')::int)
      from espiral.docs s
      where s.col = 'solicitudes' and not s.borrado
    ), '[]'::jsonb),

    -- Aportes y evidencias: uno por registro, sin el texto completo ni los archivos.
    'aportes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'persona', a.id,
        'grupo', i->>'grupo',
        'movimiento', (i->>'giro')::int,
        'tipo', i->>'tipo',
        'fecha', i->>'fecha',
        'archivos', coalesce(jsonb_array_length(i->'archivos'), 0)
      ) order by i->>'fecha' desc)
      from espiral.docs a, jsonb_array_elements(coalesce(a.data->'items', '[]'::jsonb)) i
      where a.col = 'aportes' and not a.borrado
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.espiral_listas() from public, anon;
grant execute on function public.espiral_listas() to authenticated;

comment on function public.espiral_listas() is
  'Listas de la Espiral Regenerativa del Territorio (grupos, personas, cierres, aportes) para el equipo de TerritoriA. Solo lectura.';
