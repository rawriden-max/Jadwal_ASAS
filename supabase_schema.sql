-- Schema Supabase untuk Community Bank Soal - ASAS Hub MAN 19 Jakarta
create table if not exists public.community_items (
  id uuid primary key default gen_random_uuid(),
  subject_slug text not null,
  type text not null check (type in ('quiz', 'chapter', 'kisi')),
  title text not null,
  author_name text not null,
  payload_json jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_community_items_subject
  on public.community_items (subject_slug, created_at desc);

alter table public.community_items enable row level security;

create policy "Public read community items"
  on public.community_items for select
  using (true);

create policy "Public insert community items"
  on public.community_items for insert
  with check (true);

create policy "Public delete community items"
  on public.community_items for delete
  using (true);

grant usage on schema public to anon, authenticated;
grant select, insert, delete on table public.community_items to anon, authenticated;

-- Schema Supabase untuk Ruang Diskusi (Live Chat & Reply) - ASAS Hub MAN 19 Jakarta
create table if not exists public.discussion_messages (
  id uuid primary key default gen_random_uuid(),
  room_id text not null,
  author_name text not null,
  class_id text not null,
  content text not null,
  reply_to_id uuid null,
  reply_to_author text null,
  reply_to_excerpt text null,
  created_at timestamptz not null default now()
);

create index if not exists idx_discussion_messages_room
  on public.discussion_messages (room_id, created_at desc);

alter table public.discussion_messages enable row level security;

create policy "Public read discussion messages"
  on public.discussion_messages for select
  using (true);

create policy "Public insert discussion messages"
  on public.discussion_messages for insert
  with check (true);

create policy "Public delete discussion messages"
  on public.discussion_messages for delete
  using (true);

grant select, insert, delete on table public.discussion_messages to anon, authenticated;

do $$
begin
  alter publication supabase_realtime add table public.discussion_messages;
exception
  when duplicate_object then null;
end $$;

-- Schema Supabase untuk Lencana & Timeout Ruang Diskusi - ASAS Hub MAN 19 Jakarta
create table if not exists public.discussion_user_roles (
  normalized_name text primary key,
  display_name text not null,
  badge_label text null,
  badge_tone text not null default 'cream',
  muted_until timestamptz null,
  updated_at timestamptz not null default now()
);

alter table public.discussion_user_roles enable row level security;

drop policy if exists "Public read discussion roles" on public.discussion_user_roles;
create policy "Public read discussion roles"
  on public.discussion_user_roles for select
  using (true);

drop policy if exists "Public insert discussion roles" on public.discussion_user_roles;
create policy "Public insert discussion roles"
  on public.discussion_user_roles for insert
  with check (true);

drop policy if exists "Public update discussion roles" on public.discussion_user_roles;
create policy "Public update discussion roles"
  on public.discussion_user_roles for update
  using (true)
  with check (true);

drop policy if exists "Public delete discussion roles" on public.discussion_user_roles;
create policy "Public delete discussion roles"
  on public.discussion_user_roles for delete
  using (true);

grant select, insert, update, delete on table public.discussion_user_roles to anon, authenticated;

do $$
begin
  alter publication supabase_realtime add table public.discussion_user_roles;
exception
  when duplicate_object then null;
end $$;
