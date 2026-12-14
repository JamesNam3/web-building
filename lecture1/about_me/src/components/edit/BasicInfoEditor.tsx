import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import { useEffect, useState } from 'react'
import { useAboutMe } from '../../context/AboutMeContext'
import type { BasicInfo, Metric } from '../../data/types'
import { isHttpUrl, isValidEmail } from '../../lib/image'
import { tokens } from '../../theme'
import { cleanLines, LinesField, newId } from './fields'

type ListKey = 'roles' | 'education' | 'researchAreas' | 'qualifications' | 'affiliations' | 'specialties'
const LISTS: { key: ListKey; label: string }[] = [
  { key: 'roles', label: '직무 (첫 줄이 대표 직무)' },
  { key: 'education', label: '학력' },
  { key: 'researchAreas', label: '현재 주요 연구 분야 (Home 연구 섹션)' },
  { key: 'specialties', label: 'Home 전문 분야' },
  { key: 'qualifications', label: '전문 자격' },
  { key: 'affiliations', label: '소속·활동' },
]

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box component="fieldset" sx={{ border: 0, p: 0, m: 0, display: 'grid', gap: 2 }}>
      <Typography component="legend" className="mono" sx={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted, mb: 1.5 }}>
        {title}
      </Typography>
      {children}
    </Box>
  )
}

export default function BasicInfoEditor({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { draft, update } = useAboutMe()
  const fullScreen = useMediaQuery('(max-width:600px)')
  const [form, setForm] = useState<BasicInfo>(draft.basicInfo)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setForm(draft.basicInfo)
      setError('')
    }
  }, [open, draft.basicInfo])

  const set = <K extends keyof BasicInfo>(key: K, value: BasicInfo[K]) => setForm((f) => ({ ...f, [key]: value }))
  const setMetric = (id: string, patch: Partial<Metric>) =>
    setForm((f) => ({ ...f, metrics: f.metrics.map((m) => (m.id === id ? { ...m, ...patch } : m)) }))

  const apply = () => {
    if (!form.name.trim()) return setError('이름을 입력해 주세요.')
    if (form.email.trim() && !isValidEmail(form.email)) return setError('이메일 형식이 올바르지 않아요. 도메인이 정해지지 않았다면 비워 두세요.')
    if (form.linkedin.trim() && !isHttpUrl(form.linkedin)) return setError('LinkedIn 주소는 https:// 로 시작해야 해요.')
    if (form.github?.trim() && !isHttpUrl(form.github)) return setError('GitHub 주소는 https:// 로 시작해야 해요.')
    if (form.resumeUrl?.trim() && !isHttpUrl(form.resumeUrl)) return setError('이력서 주소는 https:// 로 시작해야 해요.')
    const next: BasicInfo = {
      ...form,
      email: form.email.trim(),
      linkedin: form.linkedin.trim(),
      github: form.github?.trim() ?? '',
      resumeUrl: form.resumeUrl?.trim() ?? '',
      roles: cleanLines(form.roles),
      education: cleanLines(form.education),
      researchAreas: cleanLines(form.researchAreas),
      qualifications: cleanLines(form.qualifications),
      affiliations: cleanLines(form.affiliations),
      specialties: cleanLines(form.specialties),
      headline: form.headline.trim(),
      intro: form.intro.trim(),
      metrics: form.metrics.filter((m) => m.label.trim() && m.value.trim()),
    }
    update((d) => ({ ...d, basicInfo: next }))
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" fullScreen={fullScreen} aria-labelledby="basic-info-title" scroll="paper">
      <DialogTitle id="basic-info-title">기본 정보 편집</DialogTitle>
      <DialogContent dividers sx={{ display: 'grid', gap: 4, pt: 3 }}>
        <Group title="Profile">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField label="이름" value={form.name} onChange={(e) => set('name', e.target.value)} required />
            <TextField label="영문 이름" value={form.englishName} onChange={(e) => set('englishName', e.target.value)} />
          </Box>
          <TextField label="Home 헤드라인 (영문)" value={form.headline} onChange={(e) => set('headline', e.target.value)} placeholder="From Business to Artificial Intelligence" />
          <TextField label="한 줄 소개 (Home 메인 메시지)" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} multiline helperText="[[키워드]] 처럼 감싸면 Home 에서 오렌지 밑줄로 강조돼요. 줄바꿈(Enter)한 곳에서 줄이 나뉘어요." />
          <TextField label="Home 소개 문단" value={form.intro} onChange={(e) => set('intro', e.target.value)} multiline minRows={2} />
          <TextField label="경력 요약" value={form.experience} onChange={(e) => set('experience', e.target.value)} />
          <TextField label="전공" value={form.major} onChange={(e) => set('major', e.target.value)} />
        </Group>

        <Group title="Lists">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            {LISTS.map(({ key, label }) => (
              <LinesField key={key} label={label} value={form[key]} onChange={(v) => set(key, v)} />
            ))}
          </Box>
        </Group>

        <Group title="Contact">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField
              label="이메일 (전체 주소)"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              helperText="도메인이 정해지기 전에는 비워 두면 '준비 중'으로 보여요"
            />
            <TextField label="이메일 아이디 (표시용)" value={form.emailUser} onChange={(e) => set('emailUser', e.target.value)} />
          </Box>
          <TextField label="LinkedIn URL" value={form.linkedin} onChange={(e) => set('linkedin', e.target.value)} />
          <TextField label="GitHub URL" placeholder="https://github.com/아이디" value={form.github ?? ''} onChange={(e) => set('github', e.target.value)} helperText="비워 두면 Home 첫 화면에 GitHub 아이콘이 나오지 않아요." />
          <TextField label="이력서 PDF 주소" placeholder="https://drive.google.com/…" value={form.resumeUrl ?? ''} onChange={(e) => set('resumeUrl', e.target.value)} helperText="누구나 볼 수 있게 공유한 PDF 링크. 비워 두면 '이력서' 버튼이 나오지 않아요. (이미지 저장소는 PDF를 받지 않아 링크로 넣어요)" />
        </Group>

        <Group title="Metrics">
          <Typography variant="caption" sx={{ color: tokens.muted, mt: -1 }}>
            확인된 수치만 넣어 주세요. 설명(Tooltip)에 측정 기준을 적으면 방문자가 오해하지 않아요.
          </Typography>
          {form.metrics.map((m) => (
            <Box key={m.id} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: '1.2fr 0.6fr 1fr 2fr auto' }, gap: 1.25, alignItems: 'start' }}>
              <TextField size="small" label="항목" value={m.label} onChange={(e) => setMetric(m.id, { label: e.target.value })} />
              <TextField size="small" label="값" value={m.value} onChange={(e) => setMetric(m.id, { value: e.target.value })} placeholder="15+" />
              <TextField size="small" label="보조 문구" value={m.caption ?? ''} onChange={(e) => setMetric(m.id, { caption: e.target.value })} />
              <TextField size="small" label="측정 기준 (Tooltip)" value={m.note} onChange={(e) => setMetric(m.id, { note: e.target.value })} multiline />
              <IconButton aria-label={`${m.label} 지표 삭제`} onClick={() => setForm((f) => ({ ...f, metrics: f.metrics.filter((x) => x.id !== m.id) }))}>
                <DeleteOutlineRoundedIcon />
              </IconButton>
            </Box>
          ))}
          <Button
            startIcon={<AddRoundedIcon />}
            sx={{ justifySelf: 'start' }}
            onClick={() => setForm((f) => ({ ...f, metrics: [...f.metrics, { id: newId('m'), label: '', value: '', note: '' }] }))}
          >
            지표 추가
          </Button>
        </Group>
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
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
