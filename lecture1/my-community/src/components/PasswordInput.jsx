import { useState } from 'react'

// 비밀번호 입력칸 + 표시/숨기기 버튼
export default function PasswordInput({ value, onChange, autoComplete = 'current-password', ...rest }) {
  const [visible, setVisible] = useState(false)
  return (
    <span className="password-field">
      <input
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        autoCapitalize="none"
        spellCheck={false}
        {...rest}
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? '비밀번호 숨기기' : '비밀번호 표시'}
        aria-pressed={visible}
        tabIndex={-1}
      >
        {visible ? '숨기기' : '표시'}
      </button>
    </span>
  )
}
