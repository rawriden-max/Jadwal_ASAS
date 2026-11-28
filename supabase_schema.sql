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
