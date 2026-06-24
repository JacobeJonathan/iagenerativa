create extension if not exists pgcrypto;

create type public.app_role as enum ('administrador', 'abogado', 'consultor');
create type public.query_kind as enum (
  'chat', 'proyecto_ley', 'mejora_redaccion', 'comparacion_normas',
  'exposicion_motivos', 'matriz_consistencia', 'resumen_ejecutivo'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  role public.app_role not null default 'consultor',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_access_at timestamptz
);

create table public.document_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.document_categories(id) on delete set null,
  title text not null,
  description text,
  file_path text,
  mime_type text,
  content text not null default '',
  is_public boolean not null default false,
  uploaded_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.document_permissions (
  document_id uuid references public.documents(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  granted_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  primary key (document_id, user_id)
);

create table public.system_prompts (
  id uuid primary key default gen_random_uuid(),
  kind public.query_kind not null unique,
  name text not null,
  content text not null,
  active boolean not null default true,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

create table public.queries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  kind public.query_kind not null default 'chat',
  title text not null,
  status text not null default 'completed' check (status in ('pending','completed','failed')),
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  query_id uuid not null references public.queries(id) on delete cascade,
  role text not null check (role in ('user','assistant','system')),
  content text not null,
  created_at timestamptz not null default now()
);

create table public.citations (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  document_id uuid references public.documents(id) on delete set null,
  label text not null,
  excerpt text,
  created_at timestamptz not null default now()
);

create table public.api_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  query_id uuid references public.queries(id) on delete set null,
  model text not null,
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  estimated_cost numeric(12,6) not null default 0,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index documents_content_fts_idx on public.documents
using gin (to_tsvector('spanish', coalesce(title,'') || ' ' || coalesce(content,'')));
create index queries_user_created_idx on public.queries(user_id, created_at desc);
create index api_usage_created_idx on public.api_usage(created_at desc);

create or replace function public.current_role()
returns public.app_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() and active = true $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select coalesce(public.current_role() = 'administrador', false) $$;

create or replace function public.can_access_document(doc public.documents)
returns boolean language sql stable security definer set search_path = public
as $$
  select public.is_admin() or doc.is_public or exists (
    select 1 from public.document_permissions p
    where p.document_id = doc.id and p.user_id = auth.uid()
  )
$$;

create or replace function public.search_authorized_documents(search_text text, result_limit int default 5)
returns table(id uuid, title text, content text, rank real)
language sql stable security invoker
as $$
  select d.id, d.title, left(d.content, 4000),
    ts_rank(to_tsvector('spanish', d.title || ' ' || d.content),
      websearch_to_tsquery('spanish', search_text)) rank
  from public.documents d
  where public.can_access_document(d)
    and to_tsvector('spanish', d.title || ' ' || d.content)
      @@ websearch_to_tsquery('spanish', search_text)
  order by rank desc
  limit result_limit
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, name, email)
  values(new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)), new.email);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger profiles_updated before update on public.profiles
for each row execute procedure public.touch_updated_at();
create trigger documents_updated before update on public.documents
for each row execute procedure public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.document_categories enable row level security;
alter table public.documents enable row level security;
alter table public.document_permissions enable row level security;
alter table public.system_prompts enable row level security;
alter table public.queries enable row level security;
alter table public.messages enable row level security;
alter table public.citations enable row level security;
alter table public.api_usage enable row level security;
alter table public.audit_logs enable row level security;

create policy "profile own or admin read" on public.profiles for select
using (id = auth.uid() or public.is_admin());
create policy "admin manages profiles" on public.profiles for update
using (public.is_admin()) with check (public.is_admin());
create policy "categories readable" on public.document_categories for select
using (auth.uid() is not null);
create policy "admin manages categories" on public.document_categories for all
using (public.is_admin()) with check (public.is_admin());
create policy "authorized documents read" on public.documents for select
using (public.can_access_document(documents));
create policy "admin manages documents" on public.documents for all
using (public.is_admin()) with check (public.is_admin());
create policy "permissions own or admin read" on public.document_permissions for select
using (user_id = auth.uid() or public.is_admin());
create policy "admin manages permissions" on public.document_permissions for all
using (public.is_admin()) with check (public.is_admin());
create policy "active prompts read" on public.system_prompts for select
using (auth.uid() is not null and active);
create policy "admin manages prompts" on public.system_prompts for all
using (public.is_admin()) with check (public.is_admin());
create policy "queries own or admin read" on public.queries for select
using (user_id = auth.uid() or public.is_admin());
create policy "queries own insert" on public.queries for insert
with check (user_id = auth.uid());
create policy "messages through query read" on public.messages for select
using (exists(select 1 from public.queries q where q.id=query_id and (q.user_id=auth.uid() or public.is_admin())));
create policy "messages own query insert" on public.messages for insert
with check (exists(select 1 from public.queries q where q.id=query_id and q.user_id=auth.uid()));
create policy "citations through message read" on public.citations for select
using (exists(select 1 from public.messages m join public.queries q on q.id=m.query_id
  where m.id=message_id and (q.user_id=auth.uid() or public.is_admin())));
create policy "citations own message insert" on public.citations for insert
with check (exists(select 1 from public.messages m join public.queries q on q.id=m.query_id
  where m.id=message_id and q.user_id=auth.uid()));
create policy "usage own or admin read" on public.api_usage for select
using (user_id=auth.uid() or public.is_admin());
create policy "usage own insert" on public.api_usage for insert
with check (user_id=auth.uid());
create policy "audit admin read" on public.audit_logs for select using (public.is_admin());
create policy "authenticated audit insert" on public.audit_logs for insert
with check (actor_id=auth.uid());

insert into public.system_prompts(kind, name, content) values
('chat','Consulta legal','Responde con precisión jurídica usando solo el contexto proporcionado. Indica cuando la información no sea suficiente y cita fuentes como [1], [2].'),
('proyecto_ley','Proyecto de ley','Redacta un proyecto de ley con título, fórmula legal, articulado, disposiciones complementarias y lenguaje normativo peruano.'),
('mejora_redaccion','Mejora de redacción','Mejora claridad, técnica legislativa, coherencia y corrección sin alterar el sentido jurídico.'),
('comparacion_normas','Comparación de normas','Compara objeto, alcance, sujetos, obligaciones, diferencias, conflictos y recomendaciones en una tabla.'),
('exposicion_motivos','Exposición de motivos','Desarrolla problema público, fundamento jurídico, análisis de necesidad, impacto y viabilidad.'),
('matriz_consistencia','Matriz de consistencia','Genera una matriz con problema, objetivos, medidas, indicadores, fuentes y supuestos.'),
('resumen_ejecutivo','Resumen ejecutivo','Resume antecedentes, hallazgos, riesgos, conclusiones y recomendaciones accionables.');
