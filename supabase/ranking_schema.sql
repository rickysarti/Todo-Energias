-- Ranking Solar de TodoEnergías (todoenergias.com.ar/ranking)
-- Ya aplicado como migración "ranking_solar_todoenergias" en el proyecto Supabase "SolarPower".
create table if not exists public.ranking_empresas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  nombre text not null,
  web text,
  dominio text,
  logo_url text,
  logo_fondo text not null default 'claro' check (logo_fondo in ('claro','oscuro')),
  provincia text,
  actividad text not null default 'instalador',
  descripcion text,
  enlace_activo boolean not null default false,   -- muestra link a su web (backlink recíproco o acuerdo)
  contador_activo boolean not null default false, -- se recibió al menos una visita desde su sitio con el contador
  patrocinador boolean not null default false,
  destacado boolean not null default false,
  posicion_fija int,                              -- 1 = SolarPower siempre primero
  visitas_base_dia int not null default 0,        -- piso estimado de visitas diarias
  visitas_base_mes int not null default 0,        -- piso estimado de visitas mensuales
  estado text not null default 'publicado' check (estado in ('publicado','pendiente','oculto')),
  ultimo_ping timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ranking_visitas (
  empresa_slug text not null references public.ranking_empresas(slug) on update cascade on delete cascade,
  fecha date not null default ((now() at time zone 'America/Argentina/Buenos_Aires')::date),
  visitas int not null default 0,
  primary key (empresa_slug, fecha)
);

create table if not exists public.ranking_solicitudes (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('alta','enlace','patrocinio','contacto')),
  empresa text not null,
  web text,
  email text not null,
  telefono text,
  provincia text,
  actividad text,
  plan text,
  mensaje text,
  estado text not null default 'nueva' check (estado in ('nueva','contactada','aprobada','rechazada')),
  created_at timestamptz not null default now()
);

alter table public.ranking_empresas enable row level security;
alter table public.ranking_visitas enable row level security;
alter table public.ranking_solicitudes enable row level security;

create policy "ranking_empresas lectura publica" on public.ranking_empresas
  for select to anon, authenticated using (estado = 'publicado');
create policy "ranking_solicitudes alta publica" on public.ranking_solicitudes
  for insert to anon, authenticated
  with check (char_length(empresa) between 2 and 120 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and estado = 'nueva');

-- ranking_listado(): visitas = piso estimado (proporcional al momento del día/mes) + visitas reales del contador
-- ranking_registrar_visita(slug): +1 visita del día; marca contador_activo
-- (ver definición completa en la migración aplicada; ambas SECURITY DEFINER con execute para anon)
