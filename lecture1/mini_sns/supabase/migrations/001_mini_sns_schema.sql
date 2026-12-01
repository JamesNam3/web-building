-- =====================================================================
-- mini_sns (멍냥라운지 커뮤니티 + SNS) 스키마
--   users 1:N posts, users 1:N comments, posts 1:N comments
--   게시물 삭제 → 댓글 삭제, 사용자 탈퇴 → 게시물·댓글 삭제 (ON DELETE CASCADE)
--   좋아요는 posts.likes_count 숫자로만 관리 (별도 테이블 없음)
-- =====================================================================

-- ---------- 테이블 ----------
create table public.users (
  id                serial primary key,
  -- Supabase Auth 계정과 연결 (로그인은 Supabase Auth가 처리)
  auth_id           uuid not null unique references auth.users (id) on delete cascade,
  username          varchar(30)  not null unique
                      check (username ~ '^[a-z0-9_.]{3,30}$'),
  email             varchar(100) not null unique,
  -- Supabase Auth가 bcrypt로 암호화한 해시를 트리거로 복사해 둔다 (클라이언트 조회 불가)
  password          varchar(255) not null,
  display_name      varchar(50)  not null check (length(trim(display_name)) > 0),
  bio               text,
  profile_image_url varchar(500),
  phone             varchar(20),
  pet_name          varchar(50),
  pet_type          varchar(30),
  pet_age           int check (pet_age between 0 and 50),
  created_at        timestamptz not null default now()
);

create table public.posts (
  id           serial primary key,
  user_id      int not null references public.users (id) on delete cascade,
  title        varchar(100),
  caption      text not null check (length(trim(caption)) > 0),
  category     varchar(20) not null default '자랑'
                 check (category in ('자랑', '질문', '산책', '간식후기', '입양')),
  image_url    varchar(500) not null,
  image_author varchar(100),
  likes_count  int not null default 0 check (likes_count >= 0),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.comments (
  id         serial primary key,
  content    text not null check (length(trim(content)) > 0),
  user_id    int not null references public.users (id) on delete cascade,
  post_id    int not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index posts_user_id_idx     on public.posts (user_id);
create index posts_created_at_idx  on public.posts (created_at desc);
create index posts_category_idx    on public.posts (category, created_at desc);
create index comments_post_id_idx  on public.comments (post_id, created_at);
create index comments_user_id_idx  on public.comments (user_id);

-- ---------- updated_at: 내용이 수정될 때만 갱신 (좋아요 수 변경은 수정 아님) ----------
create function public.touch_post_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  if (new.title, new.caption, new.category, new.image_url, new.image_author)
     is distinct from
     (old.title, old.caption, old.category, old.image_url, old.image_author) then
    new.updated_at := now();
  end if;
  return new;
end $$;

create trigger posts_touch_updated_at
  before update on public.posts
  for each row execute function public.touch_post_updated_at();

-- ---------- 회원가입 시 users 행 자동 생성 ----------
create function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.users
    (auth_id, username, email, password, display_name, bio, phone, pet_name, pet_type, pet_age)
  values (
    new.id,
    lower(m ->> 'username'),
    new.email,
    new.encrypted_password,
    m ->> 'display_name',
    nullif(trim(m ->> 'bio'), ''),
    nullif(trim(m ->> 'phone'), ''),
    nullif(trim(m ->> 'pet_name'), ''),
    nullif(trim(m ->> 'pet_type'), ''),
    nullif(m ->> 'pet_age', '')::int
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- 이메일·비밀번호 변경 시 users 테이블에도 반영
create function public.sync_auth_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.users
     set email = new.email, password = new.encrypted_password
   where auth_id = new.id;
  return new;
end $$;

create trigger on_auth_user_updated
  after update of email, encrypted_password on auth.users
  for each row execute function public.sync_auth_user();

-- ---------- 헬퍼 / RPC ----------
-- 로그인한 사용자의 users.id
create function public.current_user_id()
returns int language sql stable security definer set search_path = '' as $$
  select id from public.users where auth_id = auth.uid()
$$;

-- 아이디 중복 확인 (가입 전 호출)
create function public.is_username_available(p_username text)
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.users where username = lower(p_username))
$$;

-- 좋아요 +1 / -1 (likes_count 컬럼은 직접 수정 불가, 이 함수로만 변경)
create function public.change_likes(p_post_id int, p_delta int)
returns int language plpgsql security definer set search_path = '' as $$
declare
  v_count int;
begin
  if auth.uid() is null then
    raise exception '로그인이 필요합니다';
  end if;
  if p_delta not in (1, -1) then
    raise exception 'p_delta 는 1 또는 -1 이어야 합니다';
  end if;
  update public.posts
     set likes_count = greatest(likes_count + p_delta, 0)
   where id = p_post_id
  returning likes_count into v_count;
  if v_count is null then
    raise exception '게시물을 찾을 수 없습니다';
  end if;
  return v_count;
end $$;

-- 본인 이메일·전화번호 조회 (다른 사람은 볼 수 없음)
create function public.get_my_contact()
returns table (email varchar, phone varchar)
language sql stable security definer set search_path = '' as $$
  select email, phone from public.users where auth_id = auth.uid()
$$;

-- 회원 탈퇴: auth 계정 삭제 → users → posts·comments 연쇄 삭제
create function public.delete_my_account()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception '로그인이 필요합니다';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

-- ---------- 피드용 뷰 (작성자 정보 + 댓글 수) ----------
create view public.posts_feed with (security_invoker = true) as
select
  p.id, p.user_id, p.title, p.caption, p.category, p.image_url, p.image_author,
  p.likes_count, p.created_at, p.updated_at,
  u.username, u.display_name, u.profile_image_url, u.pet_name, u.pet_type,
  (select count(*) from public.comments c where c.post_id = p.id)::int as comments_count
from public.posts p
join public.users u on u.id = p.user_id;

-- ---------- RLS ----------
alter table public.users    enable row level security;
alter table public.posts    enable row level security;
alter table public.comments enable row level security;

create policy "누구나 프로필 조회"   on public.users for select using (true);
create policy "본인 프로필 수정"     on public.users for update to authenticated
  using (auth_id = auth.uid()) with check (auth_id = auth.uid());

create policy "누구나 게시물 조회"   on public.posts for select using (true);
create policy "본인 게시물 작성"     on public.posts for insert to authenticated
  with check (user_id = public.current_user_id());
create policy "본인 게시물 수정"     on public.posts for update to authenticated
  using (user_id = public.current_user_id()) with check (user_id = public.current_user_id());
create policy "본인 게시물 삭제"     on public.posts for delete to authenticated
  using (user_id = public.current_user_id());

create policy "누구나 댓글 조회"     on public.comments for select using (true);
create policy "본인 댓글 작성"       on public.comments for insert to authenticated
  with check (user_id = public.current_user_id());
create policy "본인 댓글 삭제"       on public.comments for delete to authenticated
  using (user_id = public.current_user_id());

-- ---------- 권한 (컬럼 단위) ----------
revoke all on public.users, public.posts, public.comments, public.posts_feed from anon, authenticated;

-- users: email / phone / password 는 공개 조회 불가
grant select (id, auth_id, username, display_name, bio, profile_image_url,
              pet_name, pet_type, pet_age, created_at)
  on public.users to anon, authenticated;
grant update (display_name, bio, profile_image_url, phone, pet_name, pet_type, pet_age)
  on public.users to authenticated;

-- posts: likes_count 는 change_likes() 로만 변경
grant select on public.posts to anon, authenticated;
grant insert (user_id, title, caption, category, image_url, image_author) on public.posts to authenticated;
grant update (title, caption, category, image_url, image_author) on public.posts to authenticated;
grant delete on public.posts to authenticated;

grant select on public.comments to anon, authenticated;
grant insert (content, user_id, post_id) on public.comments to authenticated;
grant delete on public.comments to authenticated;

grant select on public.posts_feed to anon, authenticated;

grant usage on sequence public.posts_id_seq, public.comments_id_seq to authenticated;

revoke execute on function public.touch_post_updated_at(), public.handle_new_auth_user(),
  public.sync_auth_user() from public, anon, authenticated;
revoke execute on function public.change_likes(int, int), public.get_my_contact(),
  public.delete_my_account() from public, anon;
grant execute on function public.change_likes(int, int), public.get_my_contact(),
  public.delete_my_account() to authenticated;
grant execute on function public.is_username_available(text), public.current_user_id()
  to anon, authenticated;
