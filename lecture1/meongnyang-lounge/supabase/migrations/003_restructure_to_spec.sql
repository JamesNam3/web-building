-- DB 구조 정리 문서에 맞춰 재구성: users(INT id) / posts / comments
-- (001, 002의 테이블을 대체한다. 적용 시점에 데이터 0건 확인 완료)
--
-- 설계 메모
-- * 비밀번호는 Supabase Auth(auth.users)가 bcrypt로 암호화해 보관한다.
--   users 테이블에 비밀번호를 중복 저장하지 않고 auth_id 로 로그인 계정과 연결한다.
-- * 좋아요는 "누가 눌렀는지" 기록(post_likes, comment_likes)이 있어야 중복 방지·취소가 가능하므로
--   기록 테이블을 두고, posts.like_count 는 트리거로 자동 동기화한다.
-- * email / phone 은 다른 사람에게 보이지 않도록 컬럼 권한에서 제외한다.

-- 0. 기존 구조 제거 ---------------------------------------------------------
drop view if exists public.posts_with_stats;
drop view if exists public.comments_with_stats;
drop table if exists public.comment_likes, public.post_likes, public.comments, public.posts, public.profiles cascade;
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

-- 1. users ---------------------------------------------------------------
create table public.users (
  id int generated always as identity primary key,
  auth_id uuid not null unique references auth.users (id) on delete cascade,
  name varchar(50) not null check (char_length(trim(name)) >= 1),
  email varchar(100) not null unique,
  phone varchar(20),
  created_at timestamptz not null default now(),
  pet_name varchar(50),
  pet_type varchar(30),
  pet_age int check (pet_age between 0 and 40)
);

-- 로그인한 사람의 users.id
create or replace function public.current_user_id()
returns int
language sql
stable
set search_path = ''
as $$
  select id from public.users where auth_id = (select auth.uid())
$$;

-- 회원가입 시 users 행 자동 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (auth_id, name, email, phone, pet_name, pet_type, pet_age)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'pet_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'pet_type'), ''),
    nullif(new.raw_user_meta_data ->> 'pet_age', '')::int
  );
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. posts ---------------------------------------------------------------
create table public.posts (
  id int generated always as identity primary key,
  title varchar(200) not null check (char_length(trim(title)) >= 1),
  content text not null check (char_length(trim(content)) >= 1),
  user_id int not null default public.current_user_id() references public.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  image_url varchar(500),
  category varchar(20) not null default '자랑' check (category in ('자랑', '질문', '산책', '간식후기', '입양')),
  like_count int not null default 0
);
create index posts_user_id_idx on public.posts (user_id);
create index posts_created_at_idx on public.posts (created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- 내용이 바뀔 때만 updated_at 갱신 (좋아요 수 변경은 수정으로 치지 않음)
create trigger posts_set_updated_at
  before update of title, content, image_url, category on public.posts
  for each row execute function public.set_updated_at();

-- 3. comments ------------------------------------------------------------
create table public.comments (
  id int generated always as identity primary key,
  content text not null check (char_length(trim(content)) >= 1),
  user_id int not null default public.current_user_id() references public.users (id) on delete cascade,
  post_id int not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index comments_post_id_idx on public.comments (post_id);
create index comments_user_id_idx on public.comments (user_id);

-- 4. 좋아요 기록 ------------------------------------------------------------
create table public.post_likes (
  post_id int not null references public.posts (id) on delete cascade,
  user_id int not null default public.current_user_id() references public.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index post_likes_user_id_idx on public.post_likes (user_id);

create table public.comment_likes (
  comment_id int not null references public.comments (id) on delete cascade,
  user_id int not null default public.current_user_id() references public.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);
create index comment_likes_user_id_idx on public.comment_likes (user_id);

-- posts.like_count 자동 동기화 (좋아요 누른 사람은 남의 글을 수정할 권한이 없으므로 definer)
create or replace function public.sync_post_like_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set like_count = like_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update public.posts set like_count = greatest(like_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end;
$$;
revoke execute on function public.sync_post_like_count() from public, anon, authenticated;

create trigger post_likes_sync_count
  after insert or delete on public.post_likes
  for each row execute function public.sync_post_like_count();

-- 5. 화면용 뷰 (호출자 권한) --------------------------------------------------
create view public.posts_with_stats
with (security_invoker = on) as
select
  p.id, p.title, p.content, p.user_id, p.created_at, p.updated_at,
  p.image_url, p.category, p.like_count,
  u.name as author_name, u.pet_name, u.pet_type, u.pet_age,
  (select count(*) from public.post_likes l
     where l.post_id = p.id and l.created_at > now() - interval '7 days')::int as week_like_count,
  (select count(*) from public.comments c where c.post_id = p.id)::int as comment_count
from public.posts p
join public.users u on u.id = p.user_id;

create view public.comments_with_stats
with (security_invoker = on) as
select
  c.id, c.content, c.user_id, c.post_id, c.created_at,
  u.name as author_name, u.pet_name, u.pet_type,
  (select count(*) from public.comment_likes l where l.comment_id = c.id)::int as like_count
from public.comments c
join public.users u on u.id = c.user_id;

-- 6. RLS -----------------------------------------------------------------
alter table public.users enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.post_likes enable row level security;
alter table public.comment_likes enable row level security;

create policy "회원 조회" on public.users for select to anon, authenticated using (true);
create policy "본인 정보 수정" on public.users for update to authenticated
  using (auth_id = (select auth.uid())) with check (auth_id = (select auth.uid()));

create policy "게시물 조회" on public.posts for select to anon, authenticated using (true);
create policy "게시물 작성" on public.posts for insert to authenticated
  with check (user_id = (select public.current_user_id()));
create policy "본인 게시물 수정" on public.posts for update to authenticated
  using (user_id = (select public.current_user_id())) with check (user_id = (select public.current_user_id()));
create policy "본인 게시물 삭제" on public.posts for delete to authenticated
  using (user_id = (select public.current_user_id()));

create policy "댓글 조회" on public.comments for select to anon, authenticated using (true);
create policy "댓글 작성" on public.comments for insert to authenticated
  with check (user_id = (select public.current_user_id()));
create policy "본인 댓글 삭제" on public.comments for delete to authenticated
  using (user_id = (select public.current_user_id()));

create policy "좋아요 조회" on public.post_likes for select to anon, authenticated using (true);
create policy "좋아요 누르기" on public.post_likes for insert to authenticated
  with check (user_id = (select public.current_user_id()));
create policy "좋아요 취소" on public.post_likes for delete to authenticated
  using (user_id = (select public.current_user_id()));

create policy "댓글 좋아요 조회" on public.comment_likes for select to anon, authenticated using (true);
create policy "댓글 좋아요 누르기" on public.comment_likes for insert to authenticated
  with check (user_id = (select public.current_user_id()));
create policy "댓글 좋아요 취소" on public.comment_likes for delete to authenticated
  using (user_id = (select public.current_user_id()));

-- 7. 권한 (email, phone 은 공개 조회 대상에서 제외) ----------------------------
grant select (id, auth_id, name, created_at, pet_name, pet_type, pet_age) on public.users to anon, authenticated;
grant update (name, phone, pet_name, pet_type, pet_age) on public.users to authenticated;

grant select on public.posts, public.comments, public.post_likes, public.comment_likes,
  public.posts_with_stats, public.comments_with_stats to anon, authenticated;
grant insert (title, content, image_url, category) on public.posts to authenticated;
grant update (title, content, image_url, category) on public.posts to authenticated;
grant insert (content, post_id) on public.comments to authenticated;
grant insert (post_id) on public.post_likes to authenticated;
grant insert (comment_id) on public.comment_likes to authenticated;
grant delete on public.posts, public.comments, public.post_likes, public.comment_likes to authenticated;
grant execute on function public.current_user_id() to anon, authenticated;
