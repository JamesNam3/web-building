-- About Me 데이터 + 관리자 권한
-- Supabase 대시보드 → SQL Editor 에 붙여 넣고 한 번 실행하세요. (여러 번 실행해도 안전)
--
-- 구조
--   about_me_documents : 페이지 전체 데이터(JSON) 한 행. 누구나 읽기, 관리자만 쓰기
--   about_me_admins    : 관리자 사용자 id 목록
--   about_me_revisions : 저장할 때마다 이전 내용을 남기는 백업 (최근 50개)

create table if not exists public.about_me_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.about_me_documents (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

create table if not exists public.about_me_revisions (
  id bigint generated always as identity primary key,
  doc_id text not null,
  data jsonb not null,
  saved_at timestamptz not null,
  saved_by uuid
);

-- 관리자 여부 (RLS 정책과 앱에서 함께 사용)
create or replace function public.about_me_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.about_me_admins where user_id = auth.uid());
$$;

revoke all on function public.about_me_is_admin() from public;
grant execute on function public.about_me_is_admin() to anon, authenticated;

-- 저장 시각·저장한 사람 자동 기록 + 이전 내용 백업
create or replace function public.about_me_touch()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  if tg_op = 'UPDATE' then
    insert into public.about_me_revisions (doc_id, data, saved_at, saved_by)
    values (old.id, old.data, old.updated_at, old.updated_by);
    delete from public.about_me_revisions
    where doc_id = old.id
      and id not in (
        select id from public.about_me_revisions where doc_id = old.id order by id desc limit 50
      );
  end if;
  return new;
end;
$$;

drop trigger if exists about_me_touch on public.about_me_documents;
create trigger about_me_touch
before insert or update on public.about_me_documents
for each row execute function public.about_me_touch();

-- RLS
alter table public.about_me_documents enable row level security;
alter table public.about_me_admins enable row level security;
alter table public.about_me_revisions enable row level security;

drop policy if exists "about_me_documents read" on public.about_me_documents;
create policy "about_me_documents read" on public.about_me_documents
  for select to anon, authenticated using (true);

drop policy if exists "about_me_documents insert" on public.about_me_documents;
create policy "about_me_documents insert" on public.about_me_documents
  for insert to authenticated with check ((select public.about_me_is_admin()));

drop policy if exists "about_me_documents update" on public.about_me_documents;
create policy "about_me_documents update" on public.about_me_documents
  for update to authenticated
  using ((select public.about_me_is_admin()))
  with check ((select public.about_me_is_admin()));

-- 삭제 정책은 만들지 않는다 → 앱에서 문서 삭제 불가

drop policy if exists "about_me_admins self" on public.about_me_admins;
create policy "about_me_admins self" on public.about_me_admins
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "about_me_revisions admin read" on public.about_me_revisions;
create policy "about_me_revisions admin read" on public.about_me_revisions
  for select to authenticated using ((select public.about_me_is_admin()));

grant select on public.about_me_documents to anon, authenticated;
grant insert, update on public.about_me_documents to authenticated;
grant select on public.about_me_admins to authenticated;
grant select on public.about_me_revisions to authenticated;

-- ─────────────────────────────────────────────────────────────
-- 관리자 등록 (Authentication → Users 에서 계정을 만든 뒤, 이메일을 바꿔서 실행)
--
-- insert into public.about_me_admins (user_id)
-- select id from auth.users where email = '관리자-이메일@example.com'
-- on conflict do nothing;
