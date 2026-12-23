-- Run once in a fresh Supabase project using its SQL editor.
create table if not exists public.research_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data->'items') = 'array'),
  revision integer not null default 0 check (revision >= 0)
);
alter table public.research_workspaces enable row level security;
revoke all on public.research_workspaces from anon;
grant select, insert, update on public.research_workspaces to authenticated;
drop policy if exists "research workspace read own" on public.research_workspaces;
create policy "research workspace read own" on public.research_workspaces for select to authenticated using (auth.uid() = user_id);
drop policy if exists "research workspace insert own" on public.research_workspaces;
create policy "research workspace insert own" on public.research_workspaces for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "research workspace update own" on public.research_workspaces;
create policy "research workspace update own" on public.research_workspaces for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('research-files','research-files',false,15728640,array['image/png','image/jpeg','image/webp','image/gif','application/pdf','text/plain','application/json','application/x-ipynb+json'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "research files read own" on storage.objects;
create policy "research files read own" on storage.objects for select to authenticated
using (bucket_id='research-files' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "research files upload own" on storage.objects;
create policy "research files upload own" on storage.objects for insert to authenticated
with check (bucket_id='research-files' and (storage.foldername(name))[1]=auth.uid()::text);
