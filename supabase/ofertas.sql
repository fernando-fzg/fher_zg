-- =====================================================================
-- Buscador de prácticas: tabla de ofertas
-- Ejecuta este archivo en: Supabase → SQL Editor → New query → Run
-- (Puedes volver a ejecutarlo sin perder datos.)
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- Ofertas ----------
create table if not exists public.ofertas (
  id           text        primary key,          -- huella del aviso (evita repetidos entre plataformas)
  fuente       text        not null,             -- LinkedIn, Computrabajo, Bumeran, Indeed, manual…
  titulo       text        not null,
  empresa      text,
  ubicacion    text,
  url          text        not null,
  tipo         text        not null default 'otro'
               check (tipo in ('clinica', 'farma', 'equipos', 'publico', 'proyectos', 'otro')),
  puntaje      int,
  motivos      text[]      not null default '{}', -- palabras que sumaron o restaron puntos
  fecha_aviso  timestamptz not null default now(),
  fecha_limite date,
  estado       text        not null default 'nueva'
               check (estado in ('nueva', 'guardada', 'postule', 'entrevista', 'descartada')),
  notas        text,
  vista        boolean     not null default false, -- false = aún no la viste en la página
  creada       timestamptz not null default now(),
  actualizada  timestamptz not null default now()
);
create index if not exists ofertas_creada_idx on public.ofertas (creada desc);

-- Categoría: practicante preprofesional · practicante profesional · ingeniero biomédico
alter table public.ofertas add column if not exists categoria text not null default 'preprofesional';
alter table public.ofertas drop constraint if exists ofertas_categoria_check;
alter table public.ofertas add constraint ofertas_categoria_check check (categoria in ('preprofesional', 'profesional', 'ingeniero'));

alter table public.ofertas enable row level security;
drop policy if exists "owner_only" on public.ofertas;
create policy "owner_only" on public.ofertas
  for all to authenticated
  using      (lower(auth.jwt() ->> 'email') = lower('fernando.zela@pucp.edu.pe'))
  with check (lower(auth.jwt() ->> 'email') = lower('fernando.zela@pucp.edu.pe'));
revoke all on public.ofertas from anon;

-- ---------- Estado del lector (última revisión) ----------
create table if not exists public.ofertas_meta (
  clave text primary key,
  valor jsonb,
  actualizada timestamptz not null default now()
);
alter table public.ofertas_meta enable row level security;
drop policy if exists "owner_read" on public.ofertas_meta;
create policy "owner_read" on public.ofertas_meta
  for select to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('fernando.zela@pucp.edu.pe'));
revoke all on public.ofertas_meta from anon;

-- ---------- Tokens del lector de correos ----------
-- Se guarda solo la huella SHA-256; el token real vive en el Apps Script.
create table if not exists public.ingest_tokens (
  token_hash text primary key,
  nombre     text,
  creado     timestamptz not null default now()
);
alter table public.ingest_tokens enable row level security;  -- sin políticas: nadie la lee desde la web
revoke all on public.ingest_tokens from anon, authenticated;

-- ---------- Ingreso de ofertas desde el lector ----------
-- Solo puede AGREGAR ofertas nuevas (no leer, editar ni borrar) y exige el token.
-- Respeta el interruptor del panel (tabla modules, clave 'practicas'):
--   { "activo": false } → no guarda nada
--   { "categorias": { "ingeniero": false } } → no guarda esa categoría
create or replace function public.ingest_ofertas(p_token text, p_ofertas jsonb)
returns int
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  n   int := 0;
  cfg jsonb;
begin
  if p_token is null or not exists (
    select 1 from public.ingest_tokens where token_hash = encode(digest(p_token, 'sha256'), 'hex')
  ) then
    raise exception 'token inválido';
  end if;
  if jsonb_typeof(p_ofertas) <> 'array' or jsonb_array_length(p_ofertas) > 300 then
    raise exception 'lista de ofertas inválida';
  end if;

  select m.data into cfg from public.modules m
  where m.key = 'practicas' order by m.updated_at desc limit 1;

  if coalesce((cfg ->> 'activo')::boolean, true) is false then
    insert into public.ofertas_meta (clave, valor, actualizada)
    values ('ultima_revision', jsonb_build_object('recibidas', jsonb_array_length(p_ofertas), 'nuevas', 0, 'pausado', true), now())
    on conflict (clave) do update set valor = excluded.valor, actualizada = now();
    return 0;
  end if;

  insert into public.ofertas (id, fuente, titulo, empresa, ubicacion, url, tipo, categoria, puntaje, motivos, fecha_aviso)
  select left(o ->> 'id', 80),
         left(coalesce(o ->> 'fuente', 'correo'), 40),
         left(o ->> 'titulo', 300),
         left(o ->> 'empresa', 200),
         left(o ->> 'ubicacion', 200),
         left(o ->> 'url', 2000),
         case when o ->> 'tipo' in ('clinica', 'farma', 'equipos', 'publico', 'proyectos') then o ->> 'tipo' else 'otro' end,
         case when o ->> 'categoria' in ('profesional', 'ingeniero') then o ->> 'categoria' else 'preprofesional' end,
         (o ->> 'puntaje')::int,
         coalesce(array(select left(x, 60) from jsonb_array_elements_text(coalesce(o -> 'motivos', '[]'::jsonb)) x limit 20), '{}'),
         coalesce((o ->> 'fecha_aviso')::timestamptz, now())
  from jsonb_array_elements(p_ofertas) o
  where coalesce(o ->> 'id', '') <> ''
    and coalesce(o ->> 'titulo', '') <> ''
    and o ->> 'url' ~ '^https://'
    and coalesce((cfg -> 'categorias' ->> coalesce(o ->> 'categoria', 'preprofesional'))::boolean, true)
  on conflict (id) do nothing;
  get diagnostics n = row_count;

  insert into public.ofertas_meta (clave, valor, actualizada)
  values ('ultima_revision', jsonb_build_object('recibidas', jsonb_array_length(p_ofertas), 'nuevas', n), now())
  on conflict (clave) do update set valor = excluded.valor, actualizada = now();

  return n;
end;
$$;

revoke all on function public.ingest_ofertas(text, jsonb) from public, anon, authenticated;
grant execute on function public.ingest_ofertas(text, jsonb) to anon;

-- =====================================================================
-- PASO SIGUIENTE (ejecútalo UNA sola vez, aparte):
-- crea el token del lector y cópialo; solo se muestra esta vez.
--
--   with t as (select encode(extensions.gen_random_bytes(24), 'hex') as token),
--        ins as (insert into public.ingest_tokens (token_hash, nombre)
--                select encode(extensions.digest(token, 'sha256'), 'hex'), 'apps-script' from t)
--   select token from t;
--
-- Para revocarlo:  delete from public.ingest_tokens;
-- =====================================================================
