-- =====================================================================
-- Supabase 대시보드(Authentication → Add user)로 만든 계정도 프로필이 생기도록
--   대시보드 생성 시엔 user_metadata 에 username 이 없어서
--   001 의 트리거가 username NOT NULL 위반으로 실패 → 계정 생성 자체가 500 에러였음
--   - username 없으면 이메일 @ 앞부분 사용 (중복이면 auth id 앞 6자리를 붙임)
--   - display_name 도 같은 값으로 대체
--   - 프로필 생성이 실패해도 계정 생성은 막지 않음 (앱은 프로필 없는 사용자를 따로 안내)
-- =====================================================================

create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_username text;
begin
  v_username := lower(coalesce(nullif(trim(m ->> 'username'), ''),
                               split_part(new.email, '@', 1)));

  if exists (select 1 from public.users where username = v_username) then
    v_username := v_username || '_' || substr(new.id::text, 1, 6);
  end if;

  begin
    insert into public.users
      (auth_id, username, email, password, display_name, bio, phone, pet_name, pet_type, pet_age)
    values (
      new.id,
      v_username,
      new.email,
      coalesce(new.encrypted_password, ''),
      coalesce(nullif(trim(m ->> 'display_name'), ''), split_part(new.email, '@', 1)),
      nullif(trim(m ->> 'bio'), ''),
      nullif(trim(m ->> 'phone'), ''),
      nullif(trim(m ->> 'pet_name'), ''),
      nullif(trim(m ->> 'pet_type'), ''),
      case when (m ->> 'pet_age') ~ '^\d+$' then (m ->> 'pet_age')::int end
    );
  exception when others then
    raise warning '프로필 생성 실패 (%): %', new.email, sqlerrm;
  end;

  return new;
end $$;

revoke execute on function public.handle_new_auth_user() from public, anon, authenticated;
