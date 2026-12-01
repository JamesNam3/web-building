-- current_user_id() 는 로그인 사용자용 RLS 헬퍼이므로 비로그인(anon) 실행 권한 제거
revoke execute on function public.current_user_id() from anon;
