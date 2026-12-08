import { useEffect, useState } from 'react'
import { AUTH_NOTICES, clearAuthNotice, peekAuthNotice } from '../lib/authRedirect'

// 다른 화면에서 넘겨준 안내(링크 만료 · 세션 만료 · 비밀번호 변경 완료 등)를 한 번 보여준다
export default function AuthNotice() {
  // StrictMode 에서 초기화 함수가 두 번 호출돼도 같은 값을 읽도록 읽기와 지우기를 분리
  const [key] = useState(peekAuthNotice)
  useEffect(() => clearAuthNotice(), [])
  const notice = key ? AUTH_NOTICES[key] : null
  if (!notice) return null
  return (
    <p className={notice.tone === 'ok' ? 'notice auth-notice-ok' : 'notice auth-notice-error'} role="status">
      {notice.text}
    </p>
  )
}
