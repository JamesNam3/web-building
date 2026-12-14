import Box from '@mui/material/Box'
import GlobalStyles from '@mui/material/GlobalStyles'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import Typography from '@mui/material/Typography'
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded'
import { useRef, useState, type ChangeEvent } from 'react'
import { useAboutMe } from '../../context/AboutMeContext'
import { tokens } from '../../theme'
import HomeSettingsDialog, { OPEN_HOME_SETTINGS } from './HomeSettingsDialog'

type Confirm = 'discard' | 'reset' | 'exit' | null

function formatTime(iso: string | null) {
  if (!iso) return '아직 저장한 적 없음'
  const d = new Date(iso)
  return `마지막 저장 ${d.toLocaleDateString('ko-KR')} ${d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`
}

/** 편집 모드 하단 고정 바 — 저장·되돌리기·JSON 내보내기/가져오기·편집 종료 */
export default function EditBar() {
  const { dirty, savedAt, save, discard, resetToDefaults, importJson, exportJson, exitEditMode, backend, signOut, needsInitialSave, needsMigrationSave } = useAboutMe()
  const canSave = dirty || needsInitialSave || needsMigrationSave
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  /** 저장 실패 메시지 — 변경 내용은 그대로 두고 다시 시도할 수 있게 */
  const [saveError, setSaveError] = useState('')
  const [confirm, setConfirm] = useState<Confirm>(null)
  const [menu, setMenu] = useState<HTMLElement | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const doSave = async () => {
    setSaving(true)
    setSaveError('')
    try {
      await save()
      setToast(backend === 'supabase' ? '저장했어요. 모든 방문자의 Home과 About Me에 반영돼요.' : '저장했어요. 이 브라우저에서 Home과 About Me에 반영돼요.')
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : '저장하지 못했어요.')
    } finally {
      setSaving(false)
    }
  }

  const doExport = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `about-me-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    setMenu(null)
  }

  const onImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      importJson(await file.text())
      setToast('불러왔어요. 확인 후 저장을 눌러 주세요.')
    } catch (err) {
      setToast(err instanceof Error ? `불러오지 못했어요: ${err.message}` : '불러오지 못했어요.')
    }
  }

  const runConfirm = () => {
    if (confirm === 'discard') discard()
    if (confirm === 'reset') resetToDefaults()
    if (confirm === 'exit') exitEditMode()
    setConfirm(null)
  }

  const confirmText: Record<Exclude<Confirm, null>, [string, string]> = {
    discard: ['변경 취소', '마지막으로 저장한 상태로 되돌릴까요? 저장하지 않은 변경은 사라져요.'],
    reset: ['기본값으로 초기화', '처음 제공된 내용으로 바꿀까요? 저장을 눌러야 실제로 반영돼요.'],
    exit: ['편집 종료', '저장하지 않은 변경이 있어요. 버리고 편집을 끝낼까요?'],
  }

  return (
    <>
      {/* 바가 가리지 않게: 바닥글 아래 여백 + 아래쪽 알림(Snackbar)을 바 위로 올린다 */}
      <GlobalStyles
        styles={{
          'footer': { paddingBottom: 'calc(84px + env(safe-area-inset-bottom))' },
          '.MuiSnackbar-anchorOriginBottomCenter, .MuiSnackbar-anchorOriginBottomLeft, .MuiSnackbar-anchorOriginBottomRight': { bottom: 'calc(84px + env(safe-area-inset-bottom)) !important' },
        }}
      />
      <Box
        role="region"
        aria-label="편집 도구"
        sx={{
          position: 'fixed',
          left: '50%',
          bottom: { xs: 'calc(10px + env(safe-area-inset-bottom))', md: 18 },
          transform: 'translateX(-50%)',
          zIndex: 1200,
          width: 'min(760px, calc(100% - 24px))',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 0.75,
          pl: 1.75,
          borderRadius: '14px',
          // 가볍게: 반투명 흰 유리 + 얇은 테두리 (내용을 덮는 검은 덩어리 대신)
          bgcolor: 'rgba(255,255,255,0.86)',
          backdropFilter: 'blur(14px) saturate(1.4)',
          WebkitBackdropFilter: 'blur(14px) saturate(1.4)',
          border: `1px solid ${tokens.line}`,
          color: tokens.navy,
          boxShadow: '0 10px 30px -12px rgba(15,26,58,0.35)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0, flex: 1 }}>
          <Box
            aria-hidden
            sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, bgcolor: canSave ? tokens.accent : tokens.sage }}
          />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 14, fontWeight: 600, lineHeight: 1.3 }} noWrap>
              {dirty ? '저장하지 않은 변경 있음' : needsInitialSave ? '서버에 아직 저장된 내용이 없어요' : needsMigrationSave ? '새 형식(헤드라인 등)을 서버에 저장해 주세요' : '편집 모드'}
            </Typography>
            <Typography className="mono" sx={{ fontSize: 11.5, opacity: 0.7, display: { xs: 'none', sm: 'block' } }} noWrap>
              {backend === 'supabase' ? 'Supabase · ' : '이 브라우저 · '}
              {formatTime(savedAt)}
            </Typography>
          </Box>
        </Box>
        <Button
          size="small"
          onClick={() => window.dispatchEvent(new Event(OPEN_HOME_SETTINGS))}
          sx={{ color: tokens.navy, display: { xs: 'none', md: 'inline-flex' } }}
        >
          Home 구성
        </Button>
        <Button
          size="small"
          onClick={() => setConfirm('discard')}
          disabled={!dirty}
          sx={{ color: tokens.navy, '&.Mui-disabled': { color: 'rgba(15,26,58,0.3)' }, display: { xs: 'none', sm: 'inline-flex' } }}
        >
          변경 취소
        </Button>
        <Button
          size="small"
          variant="contained"
          onClick={doSave}
          disabled={!canSave || saving}
          sx={{ bgcolor: tokens.accent, color: tokens.navy, boxShadow: 'none', '&:hover': { bgcolor: '#ff8457', boxShadow: 'none' }, '&.Mui-disabled': { bgcolor: tokens.navySoft, color: 'rgba(15,26,58,0.35)' } }}
        >
          {saving ? '저장 중…' : needsInitialSave && !dirty ? '서버에 처음 저장' : needsMigrationSave && !dirty ? '새 형식으로 저장' : '저장'}
        </Button>
        <IconButton aria-label="편집 메뉴 더 보기" onClick={(e) => setMenu(e.currentTarget)} sx={{ color: tokens.navy }}>
          <MoreHorizRoundedIcon />
        </IconButton>
      </Box>

      <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <MenuItem
          sx={{ display: { sm: 'none' } }}
          disabled={!dirty}
          onClick={() => {
            setMenu(null)
            setConfirm('discard')
          }}
        >
          변경 취소
        </MenuItem>
        <MenuItem
          sx={{ display: { md: 'none' } }}
          onClick={() => {
            setMenu(null)
            window.dispatchEvent(new Event(OPEN_HOME_SETTINGS))
          }}
        >
          Home 구성
        </MenuItem>
        <MenuItem onClick={doExport}>JSON 내보내기</MenuItem>
        <MenuItem
          onClick={() => {
            setMenu(null)
            fileRef.current?.click()
          }}
        >
          JSON 가져오기
        </MenuItem>
        <MenuItem
          onClick={() => {
            setMenu(null)
            setConfirm('reset')
          }}
        >
          기본값으로 초기화
        </MenuItem>
        <MenuItem
          onClick={() => {
            setMenu(null)
            if (dirty) setConfirm('exit')
            else exitEditMode()
          }}
        >
          편집 종료
        </MenuItem>
        {backend === 'supabase' && (
          <MenuItem
            onClick={() => {
              setMenu(null)
              if (dirty) setConfirm('exit')
              else void signOut()
            }}
          >
            로그아웃
          </MenuItem>
        )}
      </Menu>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImport} />

      <Dialog open={!!confirm} onClose={() => setConfirm(null)} maxWidth="xs">
        {confirm && (
          <>
            <DialogTitle>{confirmText[confirm][0]}</DialogTitle>
            <DialogContent>
              <DialogContentText>{confirmText[confirm][1]}</DialogContentText>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button color="inherit" onClick={() => setConfirm(null)}>
                아니요
              </Button>
              <Button variant="contained" onClick={runConfirm}>
                {confirmText[confirm][0]}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
      <HomeSettingsDialog />
      <Snackbar open={!!saveError} onClose={(_, reason) => reason !== 'clickaway' && setSaveError('')} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert
          severity="error"
          variant="filled"
          onClose={() => setSaveError('')}
          action={
            <Button color="inherit" size="small" onClick={() => void doSave()} disabled={saving}>
              다시 시도
            </Button>
          }
          sx={{ maxWidth: 560 }}
        >
          {saveError} 수정한 내용은 그대로 남아 있어요.
        </Alert>
      </Snackbar>
      <Snackbar open={!!toast} autoHideDuration={5000} onClose={() => setToast('')} message={toast} anchorOrigin={{ vertical: 'top', horizontal: 'center' }} />
    </>
  )
}
