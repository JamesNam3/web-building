import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAboutMe } from '../context/AboutMeContext'
import { tokens } from '../theme'
import { useLang } from '../i18n'

/** 관리자 로그인 (#/admin). 메뉴에는 노출하지 않는다 */
export default function AdminPage() {
  const { backend, session, isAdmin, authReady, signIn, signOut, enterEditMode } = useAboutMe()
  const navigate = useNavigate()
  const lang = useLang()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const goEdit = () => {
    enterEditMode()
    navigate('/about?edit=1')
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const admin = await signIn(email, password)
      if (admin) goEdit()
      else setError('로그인은 됐지만 관리자로 등록된 계정이 아니에요.')
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인하지 못했어요.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Container maxWidth="xs" sx={{ pt: { xs: 8, md: 14 } }}>
      <Typography className="mono" sx={{ fontSize: 12.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted }}>
        Admin
      </Typography>
      <Typography component="h1" sx={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.03em', mt: 1 }}>
        관리자 로그인{lang === 'en' ? ' · 영문' : ''}
      </Typography>
      <Alert severity={lang === 'en' ? 'warning' : 'info'} sx={{ mt: 2 }}>
        {lang === 'en' ? (
          <>
            <b>영문 버전(#/en)</b> 데이터를 편집합니다. 한국어 버전과 따로 저장돼요. 한국어 버전은 <a href="#/admin">#/admin</a> 에서 편집하세요.
          </>
        ) : (
          <>
            <b>한국어 버전</b> 데이터를 편집합니다. 영문 버전은 <a href="#/en/admin">#/en/admin</a> 에서 따로 편집해요.
          </>
        )}
      </Alert>

      {backend === 'local' ? (
        <Alert severity="info" sx={{ mt: 3 }}>
          Supabase가 아직 연결되지 않아 이 브라우저 저장 모드로 동작해요. 주소에 <b>?edit=1</b>을 붙이면 편집할 수 있어요.
          <Button size="small" onClick={goEdit} sx={{ mt: 1, display: 'block' }}>
            편집 모드로 가기
          </Button>
        </Alert>
      ) : !authReady ? (
        <Typography sx={{ mt: 3, color: tokens.muted }}>확인 중…</Typography>
      ) : session && isAdmin ? (
        <Box sx={{ mt: 3, display: 'grid', gap: 1.5 }}>
          <Alert severity="success">{session.user.email} 계정으로 로그인되어 있어요.</Alert>
          <Button variant="contained" onClick={goEdit}>
            {lang === 'en' ? '영문 About Me 편집하기' : 'About Me 편집하기'}
          </Button>
          <Button color="inherit" onClick={() => void signOut()}>
            로그아웃
          </Button>
        </Box>
      ) : (
        <Box component="form" onSubmit={submit} sx={{ mt: 3, display: 'grid', gap: 2 }}>
          {session && !isAdmin && <Alert severity="warning">{session.user.email} 계정은 관리자로 등록되어 있지 않아요.</Alert>}
          <TextField label="이메일" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <TextField label="비밀번호" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <Alert severity="error">{error}</Alert>}
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {busy ? '로그인 중…' : '로그인'}
          </Button>
          <Typography variant="caption" sx={{ color: tokens.muted }}>
            관리자 계정은 Supabase 대시보드에서 만들고 about_me_admins 표에 등록해야 해요.
          </Typography>
        </Box>
      )}
    </Container>
  )
}
