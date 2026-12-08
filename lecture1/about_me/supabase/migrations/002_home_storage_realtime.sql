-- About Me × Home 연동 — 이미지 저장소(Storage) + 실시간 반영(Realtime)
-- 001_about_me.sql 다음에 Supabase 대시보드 → SQL Editor 에서 한 번 실행하세요. (여러 번 실행해도 안전)
--
-- 기존 테이블·데이터·관리자(about_me_admins)·RLS 는 바꾸지 않습니다.
-- 새 테이블도 만들지 않습니다. Home 설정은 기존 about_me_documents 의 JSON 안에 함께 저장됩니다.

-- 1) 이미지 버킷: 프로필 사진·프로젝트 화면 (공개 읽기, 5MB 이하 이미지만)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('about-me', 'about-me', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 공개 버킷은 공개 URL 로 누구나 이미지를 볼 수 있습니다.
-- 파일 목록 조회(select) 정책은 일부러 만들지 않습니다 → 방문자가 버킷 목록을 훑어볼 수 없음.
-- 올리기·바꾸기·지우기는 about_me_admins 에 등록된 관리자만 (기존 about_me_is_admin() 재사용).
drop policy if exists "about_me images admin insert" on storage.objects;
create policy "about_me images admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'about-me' and public.about_me_is_admin());

drop policy if exists "about_me images admin update" on storage.objects;
create policy "about_me images admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'about-me' and public.about_me_is_admin())
  with check (bucket_id = 'about-me' and public.about_me_is_admin());

drop policy if exists "about_me images admin delete" on storage.objects;
create policy "about_me images admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'about-me' and public.about_me_is_admin());

-- 2) Realtime: 관리자가 저장하면 열려 있는 다른 브라우저·기기의 Home/About Me 도 자동 갱신
--    (읽기 RLS 는 기존 "about_me_documents read" 정책 그대로 적용됩니다)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'about_me_documents'
  ) then
    alter publication supabase_realtime add table public.about_me_documents;
  end if;
end $$;

-- 확인용
-- select id, public, file_size_limit from storage.buckets where id = 'about-me';
-- select tablename from pg_publication_tables where pubname = 'supabase_realtime';
