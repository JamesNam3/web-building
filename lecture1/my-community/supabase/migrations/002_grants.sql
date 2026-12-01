-- 이 프로젝트는 public 테이블 권한이 자동 부여되지 않으므로 명시적으로 GRANT
-- (실제 행 단위 접근은 RLS 정책이 제한한다)
grant select on public.profiles, public.posts, public.comments, public.post_likes, public.comment_likes,
  public.posts_with_stats, public.comments_with_stats to anon, authenticated;
grant update (username, pet_name, pet_type, pet_age) on public.profiles to authenticated;
grant insert, delete on public.posts, public.comments, public.post_likes, public.comment_likes to authenticated;
grant update (title, content, category, image_url) on public.posts to authenticated;
