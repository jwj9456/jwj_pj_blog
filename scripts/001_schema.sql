-- INTERFACE / LOG 블로그 스키마
-- posts        : 공개(발행) 버전. status = 'published' 인 행만 방문자에게 노출됩니다.
-- post_drafts  : 관리자가 편집 중인 작업본. 미리보기는 이 테이블을 읽으므로 공개 버전에 영향을 주지 않습니다.
-- slug_redirects : 발행 이후 슬러그가 바뀐 경우 이전 URL을 새 URL로 연결합니다.
-- admins       : 관리자 계정 목록. 서버(service role)에서만 추가할 수 있습니다.

begin;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null default '',
  excerpt text not null default '',
  content text not null default '',
  thumbnail_url text,
  category text not null default '',
  tags text[] not null default '{}',
  author text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  related_post_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists posts_status_published_at_idx on public.posts (status, published_at desc);

create table if not exists public.post_drafts (
  post_id uuid primary key references public.posts(id) on delete cascade,
  slug text not null,
  title text not null default '',
  excerpt text not null default '',
  content text not null default '',
  thumbnail_url text,
  category text not null default '',
  tags text[] not null default '{}',
  author text not null default '',
  related_post_ids uuid[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.slug_redirects (
  old_slug text primary key,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

alter table public.admins enable row level security;
alter table public.posts enable row level security;
alter table public.post_drafts enable row level security;
alter table public.slug_redirects enable row level security;

revoke all on public.admins, public.posts, public.post_drafts, public.slug_redirects from anon, authenticated;

grant select on public.admins to authenticated;
grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;
grant select, insert, update, delete on public.post_drafts to authenticated;
grant select on public.slug_redirects to anon, authenticated;
grant insert, update, delete on public.slug_redirects to authenticated;
grant all on public.admins, public.posts, public.post_drafts, public.slug_redirects to service_role;

drop policy if exists "admins_select_self" on public.admins;
create policy "admins_select_self" on public.admins
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "posts_select_published_or_admin" on public.posts;
create policy "posts_select_published_or_admin" on public.posts
  for select to anon, authenticated using (status = 'published' or public.is_admin());

drop policy if exists "posts_insert_admin" on public.posts;
create policy "posts_insert_admin" on public.posts
  for insert to authenticated with check (public.is_admin());

drop policy if exists "posts_update_admin" on public.posts;
create policy "posts_update_admin" on public.posts
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "posts_delete_admin" on public.posts;
create policy "posts_delete_admin" on public.posts
  for delete to authenticated using (public.is_admin());

drop policy if exists "drafts_admin_all" on public.post_drafts;
create policy "drafts_admin_all" on public.post_drafts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "redirects_select_public" on public.slug_redirects;
create policy "redirects_select_public" on public.slug_redirects
  for select to anon, authenticated using (
    public.is_admin()
    or exists (select 1 from public.posts p where p.id = slug_redirects.post_id and p.status = 'published')
  );

drop policy if exists "redirects_write_admin" on public.slug_redirects;
create policy "redirects_write_admin" on public.slug_redirects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

commit;
