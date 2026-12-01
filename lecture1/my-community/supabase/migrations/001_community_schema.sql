-- 멍냥라운지 커뮤니티 스키마
-- 프로필(반려동물 정보 포함) / 게시물 / 댓글 / 발바닥 좋아요 / 사진 저장소

-- 1. 프로필 ------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null check (char_length(username) between 2 and 20),
  pet_name text check (char_length(pet_name) <= 20),
  pet_type text check (char_length(pet_type) <= 20),
  pet_age int check (pet_age between 0 and 40),
  created_at timestamptz not null default now()
);

-- 회원가입 시 metadata로 넘긴 정보로 프로필 자동 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, pet_name, pet_type, pet_age)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data ->> 'pet_name', ''),
    nullif(new.raw_user_meta_data ->> 'pet_type', ''),
    nullif(new.raw_user_meta_data ->> 'pet_age', '')::int
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. 게시물 ------------------------------------------------------------
create table public.posts (
  id bigint generated always as identity primary key,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  content text not null check (char_length(content) between 1 and 5000),
  category text not null check (category in ('자랑', '질문', '산책', '간식후기', '입양')),
  image_url text,
  created_at timestamptz not null default now()
);
create index posts_author_id_idx on public.posts (author_id);
create index posts_created_at_idx on public.posts (created_at desc);

-- 3. 댓글 --------------------------------------------------------------
create table public.comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts (id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index comments_post_id_idx on public.comments (post_id);
create index comments_author_id_idx on public.comments (author_id);

-- 4. 발바닥 좋아요 -------------------------------------------------------
create table public.post_likes (
  post_id bigint not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index post_likes_user_id_idx on public.post_likes (user_id);

create table public.comment_likes (
  comment_id bigint not null references public.comments (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);
create index comment_likes_user_id_idx on public.comment_likes (user_id);

-- 5. 집계 뷰 (호출자 권한으로 실행) ---------------------------------------
create view public.posts_with_stats
with (security_invoker = on) as
select
  p.id, p.author_id, p.title, p.content, p.category, p.image_url, p.created_at,
  pr.username as author_username,
  pr.pet_name, pr.pet_type, pr.pet_age,
  (select count(*) from public.post_likes l where l.post_id = p.id)::int as like_count,
  (select count(*) from public.post_likes l
     where l.post_id = p.id and l.created_at > now() - interval '7 days')::int as week_like_count,
  (select count(*) from public.comments c where c.post_id = p.id)::int as comment_count
from public.posts p
join public.profiles pr on pr.id = p.author_id;

create view public.comments_with_stats
with (security_invoker = on) as
select
  c.id, c.post_id, c.author_id, c.content, c.created_at,
  pr.username as author_username,
  pr.pet_name, pr.pet_type,
  (select count(*) from public.comment_likes l where l.comment_id = c.id)::int as like_count
from public.comments c
join public.profiles pr on pr.id = c.author_id;

-- 6. RLS ---------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.post_likes enable row level security;
alter table public.comment_likes enable row level security;

create policy "프로필 조회" on public.profiles for select to anon, authenticated using (true);
create policy "본인 프로필 수정" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "게시물 조회" on public.posts for select to anon, authenticated using (true);
create policy "게시물 작성" on public.posts for insert to authenticated
  with check ((select auth.uid()) = author_id);
create policy "본인 게시물 수정" on public.posts for update to authenticated
  using ((select auth.uid()) = author_id) with check ((select auth.uid()) = author_id);
create policy "본인 게시물 삭제" on public.posts for delete to authenticated
  using ((select auth.uid()) = author_id);

create policy "댓글 조회" on public.comments for select to anon, authenticated using (true);
create policy "댓글 작성" on public.comments for insert to authenticated
  with check ((select auth.uid()) = author_id);
create policy "본인 댓글 삭제" on public.comments for delete to authenticated
  using ((select auth.uid()) = author_id);

create policy "좋아요 조회" on public.post_likes for select to anon, authenticated using (true);
create policy "좋아요 누르기" on public.post_likes for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "좋아요 취소" on public.post_likes for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "댓글 좋아요 조회" on public.comment_likes for select to anon, authenticated using (true);
create policy "댓글 좋아요 누르기" on public.comment_likes for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "댓글 좋아요 취소" on public.comment_likes for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 7. 사진 저장소 ---------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-images', 'post-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

-- 경로 규칙: {user_id}/{파일명}
create policy "본인 폴더에 사진 업로드" on storage.objects for insert to authenticated
  with check (bucket_id = 'post-images'
              and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "본인 사진 삭제" on storage.objects for delete to authenticated
  using (bucket_id = 'post-images'
         and (storage.foldername(name))[1] = (select auth.uid())::text);
