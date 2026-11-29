-- =====================================================================
-- MedVault 0001_core.sql
-- Additive only: everything lives in schema "medvault", uses IF NOT EXISTS,
-- has NO DROP / TRUNCATE / destructive ALTER, and NO delete policies (soft delete only).
-- Supabase: add "medvault" to Settings > API > Exposed schemas.
-- STATUS: written, not yet executed or tested. Run in a staging project first.
-- =====================================================================
create extension if not exists pgcrypto;
create extension if not exists pg_trgm;
create extension if not exists unaccent;
create schema if not exists medvault;

-- ---------- identity & tenancy ----------
create table if not exists medvault.profiles (
  id uuid primary key,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists medvault.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  deleted_at timestamptz
);

create table if not exists medvault.workspace_members (
  workspace_id uuid not null references medvault.workspaces(id),
  user_id uuid not null,
  role text not null default 'viewer' check (role in ('viewer','editor','admin','owner')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);


-- Vendor-neutral identity. Works on Supabase (PostgREST sets request.jwt.claims) and on any
-- standard PostgreSQL where the app/proxy sets the same GUC. No dependency on the auth schema.
create or replace function medvault.current_user_id() returns uuid
language sql stable as $$
  select nullif(coalesce(
    current_setting('request.jwt.claim.sub', true),
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'), '')::uuid
$$;

create or replace function medvault.is_member(ws uuid, min_role text default 'viewer')
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from medvault.workspace_members m
    where m.workspace_id = ws and m.user_id = medvault.current_user_id()
      and array_position(array['viewer','editor','admin','owner'], m.role)
       >= array_position(array['viewer','editor','admin','owner'], min_role));
$$;

-- ---------- taxonomy ----------
create table if not exists medvault.record_types (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  key text not null,                       -- disease, drug, investigation, ...
  label text not null,
  label_ar text,
  section text not null check (section in ('library','practice','algorithms','drugs','inbox')),
  detail_kind text not null default 'generic'
    check (detail_kind in ('disease','drug','investigation','algorithm','template','generic')),
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  deleted_at timestamptz,
  unique (workspace_id, key)
);

create table if not exists medvault.specialties (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  parent_id uuid references medvault.specialties(id),
  name text not null,
  name_ar text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  deleted_at timestamptz
);
create unique index if not exists specialties_ws_name_uq
  on medvault.specialties (workspace_id, lower(name)) where deleted_at is null;

create table if not exists medvault.tags (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  name text not null,
  color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  deleted_at timestamptz
);
create unique index if not exists tags_ws_name_uq
  on medvault.tags (workspace_id, lower(name)) where deleted_at is null;

-- ---------- central records registry ----------
create table if not exists medvault.field_templates (   -- reusable structured-field layouts
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  record_type_id uuid references medvault.record_types(id),
  name text not null,
  fields jsonb not null default '[]',    -- [{key,label,type,options,group,advanced}]
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid,
  row_version bigint not null default 1,
  deleted_at timestamptz
);

create table if not exists medvault.records (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  record_type_id uuid not null references medvault.record_types(id),
  title text not null,
  summary text,
  status text not null default 'draft' check (status in ('draft','published')),
  data jsonb not null default '{}',      -- structured fields for generic/custom types
  template_id uuid references medvault.field_templates(id),
  duplicated_from uuid references medvault.records(id),
  archived_at timestamptz,
  deleted_at timestamptz,
  search_text text not null default '',  -- denormalised by app: aliases, tags, block text
  search_tsv tsvector generated always as
    (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(search_text,''))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid,
  row_version bigint not null default 1
);
create index if not exists records_ws_type_idx on medvault.records (workspace_id, record_type_id) where deleted_at is null;
create index if not exists records_ws_updated_idx on medvault.records (workspace_id, updated_at);
create index if not exists records_tsv_idx on medvault.records using gin (search_tsv);
create index if not exists records_title_trgm_idx on medvault.records using gin (title gin_trgm_ops);

create table if not exists medvault.record_tags (
  record_id uuid not null references medvault.records(id),
  tag_id uuid not null references medvault.tags(id),
  workspace_id uuid not null references medvault.workspaces(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  deleted_at timestamptz,
  primary key (record_id, tag_id)
);
create table if not exists medvault.record_specialties (
  record_id uuid not null references medvault.records(id),
  specialty_id uuid not null references medvault.specialties(id),
  workspace_id uuid not null references medvault.workspaces(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  deleted_at timestamptz,
  primary key (record_id, specialty_id)
);

create table if not exists medvault.aliases (          -- synonyms, abbreviations, translations
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  record_id uuid not null references medvault.records(id),
  alias text not null,
  kind text not null default 'synonym' check (kind in ('synonym','abbreviation','translation')),
  lang text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  deleted_at timestamptz
);
create index if not exists aliases_trgm_idx on medvault.aliases using gin (alias gin_trgm_ops);
create index if not exists aliases_record_idx on medvault.aliases (record_id);

create table if not exists medvault.record_relationships (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  source_id uuid not null references medvault.records(id),
  target_id uuid not null references medvault.records(id),
  relation_type text not null default 'related',   -- user-defined label
  note text,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid,
  row_version bigint not null default 1,
  deleted_at timestamptz,
  check (source_id <> target_id),
  unique (source_id, target_id, relation_type)
);
create index if not exists rel_target_idx on medvault.record_relationships (target_id);

-- ---------- typed detail tables (1:1 with records) ----------
create table if not exists medvault.disease_details (
  record_id uuid primary key references medvault.records(id),
  workspace_id uuid not null references medvault.workspaces(id),
  fields jsonb not null default '{}',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  row_version bigint not null default 1, deleted_at timestamptz
);
create table if not exists medvault.drug_details (like medvault.disease_details including all);
create table if not exists medvault.investigation_details (like medvault.disease_details including all);
-- LIKE copies columns/defaults only; FKs are re-added here:
do $$ begin
  alter table medvault.drug_details add constraint drug_details_record_fk foreign key (record_id) references medvault.records(id);
  alter table medvault.drug_details add constraint drug_details_ws_fk foreign key (workspace_id) references medvault.workspaces(id);
  alter table medvault.investigation_details add constraint inv_details_record_fk foreign key (record_id) references medvault.records(id);
  alter table medvault.investigation_details add constraint inv_details_ws_fk foreign key (workspace_id) references medvault.workspaces(id);
exception when duplicate_object then null; end $$;

create table if not exists medvault.algorithm_details (
  record_id uuid primary key references medvault.records(id),
  workspace_id uuid not null references medvault.workspaces(id),
  graph jsonb not null default '{"nodes":[],"edges":[]}',  -- structured, never an image
  graph_schema_version int not null default 1,
  viewport jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  row_version bigint not null default 1, deleted_at timestamptz
);

-- ---------- clinical templates (history / examination) ----------
create table if not exists medvault.clinical_templates (
  record_id uuid primary key references medvault.records(id),
  workspace_id uuid not null references medvault.workspaces(id),
  kind text not null check (kind in ('history','examination')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  row_version bigint not null default 1, deleted_at timestamptz
);
create table if not exists medvault.template_sections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  template_id uuid not null references medvault.clinical_templates(record_id),
  title text not null,
  position numeric not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  row_version bigint not null default 1, deleted_at timestamptz
);
create table if not exists medvault.question_library (  -- reusable questions
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  prompt text not null,
  question_type text not null check (question_type in
    ('text','number','boolean','single_choice','multi_choice','checklist')),
  options jsonb not null default '[]',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  row_version bigint not null default 1, deleted_at timestamptz
);
create table if not exists medvault.template_questions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  section_id uuid not null references medvault.template_sections(id),
  library_question_id uuid references medvault.question_library(id),
  prompt text not null,
  question_type text not null check (question_type in
    ('text','number','boolean','single_choice','multi_choice','checklist')),
  options jsonb not null default '[]',
  is_red_flag boolean not null default false,
  red_flag_note text,
  linked_record_id uuid references medvault.records(id),
  position numeric not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  row_version bigint not null default 1, deleted_at timestamptz
);

-- ---------- content, references, attachments ----------
create table if not exists medvault.content_blocks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  record_id uuid not null references medvault.records(id),
  block_type text not null,                 -- heading, paragraph, table, list, image, math, ...
  content jsonb not null default '{}',
  position numeric not null default 0,      -- fractional ordering: cheap offline reorder
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  row_version bigint not null default 1, deleted_at timestamptz
);
create index if not exists blocks_record_idx on medvault.content_blocks (record_id, position);

create table if not exists medvault.references (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  citation text not null,
  url text, doi text, pmid text, notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  row_version bigint not null default 1, deleted_at timestamptz
);
create table if not exists medvault.record_references (
  record_id uuid not null references medvault.records(id),
  reference_id uuid not null references medvault.references(id),
  workspace_id uuid not null references medvault.workspaces(id),
  locator text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  row_version bigint not null default 1, deleted_at timestamptz,
  primary key (record_id, reference_id)
);
create table if not exists medvault.attachments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  record_id uuid references medvault.records(id),
  storage_bucket text not null default 'medvault',
  storage_path text not null,
  file_name text not null,
  mime_type text,
  size_bytes bigint,
  sha256 text,                               -- integrity check on export/restore
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  created_by uuid,
  row_version bigint not null default 1, deleted_at timestamptz
);

-- ---------- versions, audit, review ----------
create table if not exists medvault.record_versions (   -- immutable
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  record_id uuid not null references medvault.records(id),
  version_no int not null,
  snapshot jsonb not null,
  change_note text,
  created_by uuid,
  created_at timestamptz not null default now(),
  unique (record_id, version_no)
);
create table if not exists medvault.audit_logs (        -- append-only, trigger-written
  id bigint generated always as identity primary key,
  workspace_id uuid,
  table_name text not null,
  row_id text,
  action text not null,
  old_data jsonb, new_data jsonb,
  actor_id uuid,
  at timestamptz not null default now()
);
create index if not exists audit_ws_at_idx on medvault.audit_logs (workspace_id, at desc);

create table if not exists medvault.review_logs (       -- "when did I last review this"
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  record_id uuid not null references medvault.records(id),
  reviewer_id uuid,
  reviewed_at timestamptz not null default now(),
  outcome text, note text, next_review_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  row_version bigint not null default 1, deleted_at timestamptz
);

-- ---------- sync ----------
create table if not exists medvault.devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  label text, last_seen_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists medvault.sync_mutations (    -- server-side idempotency ledger
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  device_id uuid references medvault.devices(id),
  client_mutation_id uuid not null,
  table_name text not null, row_id uuid not null,
  op text not null check (op in ('insert','update','soft_delete','restore')),
  base_version bigint, payload jsonb not null,
  status text not null default 'applied' check (status in ('applied','conflict','rejected')),
  applied_at timestamptz not null default now(),
  unique (device_id, client_mutation_id)
);
create table if not exists medvault.sync_conflicts (    -- BOTH versions kept until resolved
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  table_name text not null, row_id uuid not null,
  base_version bigint,
  local_payload jsonb not null,
  server_payload jsonb not null,
  status text not null default 'open' check (status in ('open','resolved')),
  resolution text check (resolution in ('keep_local','keep_server','merged')),
  resolved_payload jsonb,
  resolved_by uuid, resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- per-user ----------
create table if not exists medvault.favorites (
  user_id uuid not null,
  record_id uuid not null references medvault.records(id),
  created_at timestamptz not null default now(),
  primary key (user_id, record_id)
);
create table if not exists medvault.recent_items (
  user_id uuid not null,
  record_id uuid not null references medvault.records(id),
  last_opened_at timestamptz not null default now(),
  primary key (user_id, record_id)
);
create table if not exists medvault.inbox_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references medvault.workspaces(id),
  user_id uuid not null,
  body text not null,
  source text,
  status text not null default 'new' check (status in ('new','processed','archived')),
  promoted_record_id uuid references medvault.records(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  row_version bigint not null default 1, deleted_at timestamptz
);
create table if not exists medvault.user_preferences (
  user_id uuid primary key,
  theme text not null default 'system' check (theme in ('light','dark','system')),
  locale text not null default 'en',
  direction text not null default 'auto' check (direction in ('auto','ltr','rtl')),
  settings jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

-- ---------- triggers ----------
create or replace function medvault.touch() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  new.row_version := coalesce(old.row_version, 0) + 1;
  return new;
end $$;

create or replace function medvault.audit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare ws uuid; rid text;
begin
  ws  := (to_jsonb(new) ->> 'workspace_id')::uuid;
  rid := coalesce(to_jsonb(new) ->> 'id', to_jsonb(new) ->> 'record_id');
  insert into medvault.audit_logs(workspace_id, table_name, row_id, action, old_data, new_data, actor_id)
  values (ws, tg_table_name, rid, lower(tg_op),
          case when tg_op = 'UPDATE' then to_jsonb(old) end, to_jsonb(new), medvault.current_user_id());
  return new;
end $$;

-- Hard-delete / truncate guards. Triggers fire for EVERY role (owner, service_role, postgres),
-- unlike RLS, which privileged roles bypass. Only session_replication_role = replica skips them.
create or replace function medvault.block_hard_delete() returns trigger language plpgsql as $$
begin
  raise exception 'MedVault: hard DELETE on %.% is blocked. Use soft delete (deleted_at).', tg_table_schema, tg_table_name
    using errcode = 'P0001';
end $$;
create or replace function medvault.block_truncate() returns trigger language plpgsql as $$
begin
  raise exception 'MedVault: TRUNCATE on %.% is blocked.', tg_table_schema, tg_table_name using errcode = 'P0001';
end $$;
create or replace function medvault.block_mutation() returns trigger language plpgsql as $$
begin   -- for append-only tables
  raise exception 'MedVault: %.% is append-only.', tg_table_schema, tg_table_name using errcode = 'P0001';
end $$;

do $$
declare t text;
begin
  for t in select table_name from information_schema.columns
           where table_schema = 'medvault' and column_name = 'row_version' loop
    execute format('drop trigger if exists %I on medvault.%I', t || '_touch', t);
    execute format('create trigger %I before update on medvault.%I for each row execute function medvault.touch()', t || '_touch', t);
  end loop;
  foreach t in array array['records','content_blocks','record_relationships','attachments',
                           'disease_details','drug_details','investigation_details','algorithm_details',
                           'clinical_templates','template_sections','template_questions'] loop
    execute format('drop trigger if exists %I on medvault.%I', t || '_audit', t);
    execute format('create trigger %I after insert or update on medvault.%I for each row execute function medvault.audit()', t || '_audit', t);
  end loop;
  -- delete + truncate guards on every table except per-user convenience tables
  for t in select tablename from pg_tables where schemaname = 'medvault'
           and tablename not in ('favorites','recent_items','devices') loop
    execute format('drop trigger if exists %I on medvault.%I', t || '_nodelete', t);
    execute format('create trigger %I before delete on medvault.%I for each row execute function medvault.block_hard_delete()', t || '_nodelete', t);
    execute format('drop trigger if exists %I on medvault.%I', t || '_notruncate', t);
    execute format('create trigger %I before truncate on medvault.%I for each statement execute function medvault.block_truncate()', t || '_notruncate', t);
  end loop;
  -- append-only: no UPDATE either
  foreach t in array array['record_versions','audit_logs'] loop
    execute format('drop trigger if exists %I on medvault.%I', t || '_noupdate', t);
    execute format('create trigger %I before update on medvault.%I for each row execute function medvault.block_mutation()', t || '_noupdate', t);
  end loop;
end $$;

-- ---------- version snapshot (call from app after each save/publish) ----------
create or replace function medvault.snapshot_record(p_record uuid, p_note text default null)
returns int language plpgsql as $$   -- SECURITY INVOKER: RLS applies
declare v int; ws uuid; snap jsonb;
begin
  select workspace_id into ws from medvault.records where id = p_record;
  if ws is null then raise exception 'record not found or not visible'; end if;
  select coalesce(max(version_no), 0) + 1 into v from medvault.record_versions where record_id = p_record;
  select jsonb_build_object(
    'record',        to_jsonb(r),
    'disease',       (select to_jsonb(d) from medvault.disease_details d where d.record_id = r.id),
    'drug',          (select to_jsonb(d) from medvault.drug_details d where d.record_id = r.id),
    'investigation', (select to_jsonb(d) from medvault.investigation_details d where d.record_id = r.id),
    'algorithm',     (select to_jsonb(d) from medvault.algorithm_details d where d.record_id = r.id),
    'blocks',        coalesce((select jsonb_agg(to_jsonb(b) order by b.position) from medvault.content_blocks b
                               where b.record_id = r.id and b.deleted_at is null), '[]'),
    'aliases',       coalesce((select jsonb_agg(to_jsonb(a)) from medvault.aliases a
                               where a.record_id = r.id and a.deleted_at is null), '[]'),
    'relationships', coalesce((select jsonb_agg(to_jsonb(x)) from medvault.record_relationships x
                               where x.source_id = r.id and x.deleted_at is null), '[]')
  ) into snap from medvault.records r where r.id = p_record;
  insert into medvault.record_versions(workspace_id, record_id, version_no, snapshot, change_note, created_by)
  values (ws, p_record, v, snap, p_note, medvault.current_user_id());
  return v;
end $$;

-- ---------- workspace bootstrap (structure only, no medical content) ----------
create or replace function medvault.create_workspace(p_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare ws uuid; uid uuid := medvault.current_user_id();
begin
  if uid is null then raise exception 'not authenticated'; end if;
  insert into medvault.profiles(id) values (uid) on conflict do nothing;
  insert into medvault.workspaces(name, owner_id) values (p_name, uid) returning id into ws;
  insert into medvault.workspace_members(workspace_id, user_id, role) values (ws, uid, 'owner');
  insert into medvault.user_preferences(user_id) values (uid) on conflict do nothing;
  insert into medvault.record_types(workspace_id, key, label, section, detail_kind, is_system) values
    (ws,'disease','Disease','library','disease',true),
    (ws,'general_topic','General Topic','library','generic',true),
    (ws,'investigation','Investigation','practice','investigation',true),
    (ws,'history_template','History Template','practice','template',true),
    (ws,'exam_template','Examination Template','practice','template',true),
    (ws,'algorithm','Clinical Algorithm','algorithms','algorithm',true),
    (ws,'drug','Drug','drugs','drug',true),
    (ws,'clinical_note','Clinical Note','inbox','generic',true),
    (ws,'reference','Reference','library','generic',true);
  return ws;
end $$;

-- ---------- Row Level Security ----------
alter table medvault.profiles enable row level security;
alter table medvault.workspaces enable row level security;
alter table medvault.workspace_members enable row level security;
alter table medvault.devices enable row level security;
alter table medvault.audit_logs enable row level security;
alter table medvault.favorites enable row level security;
alter table medvault.recent_items enable row level security;
alter table medvault.user_preferences enable row level security;
alter table medvault.record_versions enable row level security;

create policy profiles_self on medvault.profiles for all
  using (id = medvault.current_user_id()) with check (id = medvault.current_user_id());
create policy ws_select on medvault.workspaces for select using (medvault.is_member(id));
create policy ws_update on medvault.workspaces for update
  using (medvault.is_member(id,'admin')) with check (medvault.is_member(id,'admin'));
create policy members_select on medvault.workspace_members for select using (medvault.is_member(workspace_id));
-- membership writes happen only through security-definer functions (create_workspace, future invite flow)
create policy devices_self on medvault.devices for all
  using (user_id = medvault.current_user_id()) with check (user_id = medvault.current_user_id());
create policy fav_self on medvault.favorites for all
  using (user_id = medvault.current_user_id()) with check (user_id = medvault.current_user_id());
create policy recent_self on medvault.recent_items for all
  using (user_id = medvault.current_user_id()) with check (user_id = medvault.current_user_id());
create policy prefs_self on medvault.user_preferences for all
  using (user_id = medvault.current_user_id()) with check (user_id = medvault.current_user_id());
create policy audit_admin_read on medvault.audit_logs for select using (medvault.is_member(workspace_id,'admin'));
create policy versions_read on medvault.record_versions for select using (medvault.is_member(workspace_id));
create policy versions_insert on medvault.record_versions for insert with check (medvault.is_member(workspace_id,'editor'));
-- no update/delete policies on record_versions or audit_logs: immutable from the client

do $$
declare t text;
begin
  foreach t in array array['record_types','specialties','tags','field_templates','records','record_tags',
    'record_specialties','aliases','record_relationships','disease_details','drug_details',
    'investigation_details','algorithm_details','clinical_templates','template_sections',
    'question_library','template_questions','content_blocks','references','record_references',
    'attachments','review_logs','sync_mutations','sync_conflicts','inbox_items'] loop
    execute format('alter table medvault.%I enable row level security', t);
    execute format('create policy %I on medvault.%I for select using (medvault.is_member(workspace_id))', t||'_sel', t);
    execute format('create policy %I on medvault.%I for insert with check (medvault.is_member(workspace_id,''editor''))', t||'_ins', t);
    execute format('create policy %I on medvault.%I for update using (medvault.is_member(workspace_id,''editor'')) with check (medvault.is_member(workspace_id,''editor''))', t||'_upd', t);
    -- intentionally NO delete policy: soft delete via deleted_at
  end loop;
end $$;

grant usage on schema medvault to authenticated;
grant select, insert, update on all tables in schema medvault to authenticated;
grant delete on medvault.favorites, medvault.recent_items, medvault.devices to authenticated;
-- (no DELETE or TRUNCATE is granted on any other table)
grant execute on function medvault.create_workspace(text), medvault.snapshot_record(uuid, text) to authenticated;
