import Alert from '@mui/material/Alert'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import UploadRoundedIcon from '@mui/icons-material/UploadRounded'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useAboutMe } from '../../context/AboutMeContext'
import { fileToDataUrl, isHttpUrl } from '../../lib/image'
import { tokens } from '../../theme'

/** 프로필 사진 변경: 파일 업로드(자동 축소) 또는 이미지 URL. 적용하면 draft 에만 반영된다 */
export default function PhotoDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { draft, update } = useAboutMe()
  const [value, setValue] = useState(draft.basicInfo.photo)
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setValue(draft.basicInfo.photo)
    setUrl(isHttpUrl(draft.basicInfo.photo) ? draft.basicInfo.photo : '')
    setError('')
  }, [open, draft.basicInfo.photo])

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      setValue(await fileToDataUrl(file, 640))
      setUrl('')
    } catch (err) {
      setError(err instanceof Error ? err.message : '이미지를 처리하지 못했어요.')
    } finally {
      setBusy(false)
    }
  }

  const applyUrl = () => {
    if (!isHttpUrl(url)) {
      setError('http:// 또는 https:// 로 시작하는 이미지 주소를 입력해 주세요.')
      return
    }
    setError('')
    setValue(url.trim())
  }

  const apply = () => {
    update((d) => ({ ...d, basicInfo: { ...d.basicInfo, photo: value } }))
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="photo-dialog-title">
      <DialogTitle id="photo-dialog-title">프로필 사진</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
          <Avatar
            src={value || undefined}
            variant="rounded"
            alt="미리보기"
            sx={{ width: 160, height: 160, borderRadius: '14px', bgcolor: tokens.ink, fontFamily: tokens.mono, fontSize: 40 }}
          >
            {draft.basicInfo.englishName.slice(0, 1) || draft.basicInfo.name.slice(0, 1)}
          </Avatar>
        </Box>
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={onFile} />
        <Button variant="outlined" startIcon={<UploadRoundedIcon />} onClick={() => inputRef.current?.click()} disabled={busy}>
          {busy ? '처리 중…' : '이미지 파일 올리기'}
        </Button>
        <Typography variant="caption" sx={{ color: tokens.muted, mt: -1.5 }}>
          올린 이미지는 긴 변 640px JPEG로 줄여서 이 브라우저에 저장해요.
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            fullWidth
            label="또는 이미지 URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyUrl()}
          />
          <Button onClick={applyUrl}>미리보기</Button>
        </Box>
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={() => setValue('')} disabled={!value} sx={{ mr: 'auto' }}>
          사진 지우기
        </Button>
        <Button color="inherit" onClick={onClose}>
          취소
        </Button>
        <Button variant="contained" onClick={apply}>
          적용
        </Button>
      </DialogActions>
    </Dialog>
  )
}
