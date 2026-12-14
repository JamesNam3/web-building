import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import ListItemText from '@mui/material/ListItemText'
import MenuItem from '@mui/material/MenuItem'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded'
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import UploadRoundedIcon from '@mui/icons-material/UploadRounded'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useAboutMe } from '../../context/AboutMeContext'
import { PROJECT_STATUSES, type Hotspot, type LinkItem, type ProjectImage, type Section, type SectionKind } from '../../data/types'
import { isHttpUrl } from '../../lib/image'
import { uploadImageFile } from '../../lib/upload'
import { tokens } from '../../theme'
import { createContentSummary } from '../../lib/portfolio'
import { cleanLines, LinesField, newId } from './fields'

type Item = Record<string, unknown> & { id: string }

const LABELS: Record<string, string> = {
  label: '구분 (영문)',
  title: '제목',
  subtitle: '부제',
  description: '설명',
  tags: '태그',
  domain: '영역',
  domains: '관련 영역',
  summary: '요약',
  skills: '세부 역량',
  projectIds: '관련 연구·개발 활동',
  english: '영문 원칙명',
  meaning: '의미',
  example: '실제 적용 사례',
  status: '진행 상태',
  purpose: '개발 목적',
  features: '주요 기능',
  role: '내 역할 (예: 기획 · 데이터 설계 · 전체 개발)',
  outcomes: '성과 — 한 줄에 하나, 수치가 있으면 좋아요',
  techStack: '기술 스택',
  links: '링크',
  images: '화면 이미지',
  stage: '단계',
}
const LONG = new Set(['description', 'summary', 'meaning', 'example', 'purpose', 'role'])

/** 예전에 저장된 프로젝트에도 새 칸(내 역할·성과)이 보이도록, 주요 기능 다음에 끼워 넣는다 */
const PROJECT_EXTRA = ['role', 'outcomes']
function fieldKeys(it: Record<string, unknown>, kind: string): string[] {
  const keys = Object.keys(it).filter((k) => !(kind === 'projects' && PROJECT_EXTRA.includes(k)))
  if (kind !== 'projects') return keys
  const at = keys.indexOf('features')
  return at < 0 ? [...keys, ...PROJECT_EXTRA] : [...keys.slice(0, at + 1), ...PROJECT_EXTRA, ...keys.slice(at + 1)]
}

function template(kind: SectionKind): Item | null {
  const id = newId('i')
  switch (kind) {
    case 'story':
      return { id, label: '', title: '', description: '', tags: [], domain: 'business', projectIds: [] }
    case 'expertise':
      return { id, title: '', summary: '', skills: [], projectIds: [], domain: 'ai' }
    case 'principles':
      return { id, title: '', english: '', meaning: '', example: '' }
    case 'projects':
      return { id, title: '', subtitle: '', status: '연구 중', summary: '', purpose: '', features: [], role: '', outcomes: [], techStack: [], links: [], images: [], domains: [], isPublished: true, showInHome: true, featured: false }
    case 'growth':
      return { id, stage: '', title: '', description: '' }
    default:
      return null
  }
}

function LinksField({ value, onChange }: { value: LinkItem[]; onChange: (v: LinkItem[]) => void }) {
  const set = (i: number, patch: Partial<LinkItem>) => onChange(value.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <Typography variant="caption" sx={{ color: tokens.muted }}>
        {LABELS.links}
      </Typography>
      {value.map((l, i) => (
        <Box key={i} sx={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 1 }}>
          <TextField size="small" label="이름" value={l.label} onChange={(e) => set(i, { label: e.target.value })} />
          <TextField
            size="small"
            label="URL"
            value={l.url}
            onChange={(e) => set(i, { url: e.target.value })}
            error={!!l.url && !isHttpUrl(l.url)}
          />
          <IconButton aria-label="링크 삭제" onClick={() => onChange(value.filter((_, j) => j !== i))}>
            <DeleteOutlineRoundedIcon />
          </IconButton>
        </Box>
      ))}
      <Button size="small" startIcon={<AddRoundedIcon />} sx={{ justifySelf: 'start' }} onClick={() => onChange([...value, { label: '', url: '' }])}>
        링크 추가
      </Button>
    </Box>
  )
}

const MAX_HOTSPOTS = 6

/** 이미지 위를 눌러 설명 점을 찍는다 — 위치는 이미지 기준 %, 설명이 빈 점은 방문자에게 보이지 않는다 */
function HotspotEditor({ image, onChange }: { image: ProjectImage; onChange: (hotspots: Hotspot[]) => void }) {
  const spots = image.hotspots ?? []
  const add = (e: React.MouseEvent<HTMLDivElement>) => {
    if (spots.length >= MAX_HOTSPOTS) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - r.left) / r.width) * 1000) / 10
    const y = Math.round(((e.clientY - r.top) / r.height) * 1000) / 10
    onChange([...spots, { id: newId('hs'), x, y, label: '' }])
  }
  return (
    <Box sx={{ display: 'grid', gap: 1, p: 1.5, borderRadius: '10px', bgcolor: tokens.mist, border: `1px solid ${tokens.line}` }}>
      <Typography variant="caption" sx={{ color: tokens.muted }}>
        이미지를 누르면 그 위치에 설명 점이 생겨요 (최대 {MAX_HOTSPOTS}개). 설명을 비워 두면 방문자에게는 보이지 않아요. Home 쇼케이스는 첫 장의 점만 써요.
      </Typography>
      <Box onClick={add} sx={{ position: 'relative', width: '100%', maxWidth: 560, mx: 'auto', cursor: spots.length >= MAX_HOTSPOTS ? 'not-allowed' : 'crosshair', borderRadius: '8px', overflow: 'hidden', userSelect: 'none' }}>
        {/* Home 쇼케이스와 같은 16:9 자르기로 보여 줘야 위치가 맞는다 */}
        <Box component="img" src={image.src} alt="" draggable={false} sx={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', objectPosition: 'top left' }} />
        {spots.map((h, i) => (
          <Box key={h.id} aria-hidden sx={{ position: 'absolute', left: `${h.x}%`, top: `${h.y}%`, transform: 'translate(-50%, -50%)', width: 24, height: 24, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: h.label.trim() ? tokens.navy : tokens.muted, color: '#fff', border: '2px solid #fff', fontSize: 11, fontWeight: 700, fontFamily: tokens.mono, pointerEvents: 'none' }}>
            {i + 1}
          </Box>
        ))}
      </Box>
      {spots.map((h, i) => (
        <Box key={h.id} sx={{ display: 'grid', gridTemplateColumns: '28px 1fr auto', gap: 1, alignItems: 'center' }}>
          <Typography className="mono" sx={{ fontSize: 12, fontWeight: 700, color: tokens.navy }}>
            {String(i + 1).padStart(2, '0')}
          </Typography>
          <TextField size="small" label={`설명 ${i + 1}`} placeholder="예: 평가 근거가 문서 원문과 연결돼요" value={h.label} onChange={(e) => onChange(spots.map((x) => (x.id === h.id ? { ...x, label: e.target.value } : x)))} />
          <IconButton aria-label={`설명 점 ${i + 1} 삭제`} onClick={() => onChange(spots.filter((x) => x.id !== h.id))}>
            <DeleteOutlineRoundedIcon />
          </IconButton>
        </Box>
      ))}
    </Box>
  )
}

function ImagesField({ value, onChange }: { value: ProjectImage[]; onChange: (v: ProjectImage[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const latest = useRef(value)
  latest.current = value
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [spotsFor, setSpotsFor] = useState<string | null>(null)

  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (!files.length) return
    setBusy(true)
    setError('')
    try {
      const added: ProjectImage[] = []
      const warnings = new Set<string>()
      for (const f of files) {
        const r = await uploadImageFile(f, 'projects', 1600)
        if (r.warning) warnings.add(r.warning)
        added.push({ id: newId('img'), src: r.src, caption: '' })
      }
      onChange([...latest.current, ...added])
      if (warnings.size) setError([...warnings].join(' '))
    } catch (err) {
      setError(err instanceof Error ? err.message : '이미지를 처리하지 못했어요.')
    } finally {
      setBusy(false)
    }
  }

  const addUrl = () => {
    if (!isHttpUrl(url)) return setError('http(s):// 로 시작하는 이미지 주소를 입력해 주세요.')
    onChange([...value, { id: newId('img'), src: url.trim(), caption: '' }])
    setUrl('')
    setError('')
  }

  return (
    <Box sx={{ display: 'grid', gap: 1.25 }}>
      <Typography variant="caption" sx={{ color: tokens.muted }}>
        {LABELS.images} — 첫 장이 Home 카드 표지가 돼요. 파일은 Supabase Storage 에 올라가고(브라우저 모드에선 이 브라우저에 저장), 캡션은 뷰어 설명으로 나와요.
      </Typography>
      {value.map((img, i) => (
        <Box key={img.id} sx={{ display: 'grid', gap: 1 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: '72px 1fr auto auto', gap: 1.25, alignItems: 'center' }}>
          <Box component="img" src={img.src} alt="" sx={{ width: 72, height: 48, objectFit: 'cover', borderRadius: 1, border: `1px solid ${tokens.line}` }} />
          <TextField
            size="small"
            label="캡션"
            value={img.caption}
            onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))}
          />
          <Button size="small" variant={spotsFor === img.id ? 'contained' : 'outlined'} onClick={() => setSpotsFor(spotsFor === img.id ? null : img.id)} sx={{ whiteSpace: 'nowrap' }}>
            설명 점 {img.hotspots?.length ? `(${img.hotspots.length})` : ''}
          </Button>
          <IconButton aria-label="이미지 삭제" onClick={() => onChange(value.filter((_, j) => j !== i))}>
            <DeleteOutlineRoundedIcon />
          </IconButton>
        </Box>
        {spotsFor === img.id && <HotspotEditor image={img} onChange={(hotspots) => onChange(value.map((x, j) => (j === i ? { ...x, hotspots } : x)))} />}
        </Box>
      ))}
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={onFiles} />
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button size="small" variant="outlined" startIcon={<UploadRoundedIcon />} disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? '처리 중…' : '이미지 올리기'}
        </Button>
        <TextField size="small" label="이미지 URL" value={url} onChange={(e) => setUrl(e.target.value)} sx={{ flex: 1, minWidth: 180 }} />
        <Button size="small" onClick={addUrl}>
          URL 추가
        </Button>
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
    </Box>
  )
}

export default function SectionEditor({ sectionId, onClose }: { sectionId: string | null; onClose: () => void }) {
  const { draft, update } = useAboutMe()
  const fullScreen = useMediaQuery('(max-width:600px)')
  const original = draft.sections.find((s) => s.id === sectionId) ?? null
  const [form, setForm] = useState<Section | null>(original)
  const [error, setError] = useState('')

  useEffect(() => {
    setForm(original)
    setError('')
    // 다이얼로그를 열 때만 draft 에서 복사한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionId])

  if (!form) return null
  const items: Item[] = 'items' in form ? (form.items as unknown as Item[]) : []
  const setItems = (next: Item[]) => setForm((f) => (f && 'items' in f ? ({ ...f, items: next } as unknown as Section) : f))
  const setItem = (id: string, key: string, value: unknown) =>
    setForm((f) => (f && 'items' in f ? ({ ...f, items: (f.items as unknown as Item[]).map((it) => (it.id === id ? { ...it, [key]: value } : it)) } as unknown as Section) : f))
  const move = (i: number, dir: -1 | 1) => {
    const next = [...items]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    setItems(next)
  }

  const projects = draft.sections.flatMap((s) => (s.kind === 'projects' ? s.items : []))

  const field = (it: Item, key: string) => {
    const value = it[key] ?? (key === 'outcomes' ? [] : key === 'role' ? '' : undefined)
    const label = LABELS[key] ?? key
    if (key === 'id' || key === 'displayOrder') return null
    if (key === 'isPublished' || key === 'showInHome' || key === 'featured')
      return (
        <FormControlLabel
          key={key}
          control={<Switch checked={value !== false && (key !== 'featured' || !!value)} onChange={(e) => setItem(it.id, key, e.target.checked)} />}
          label={key === 'isPublished' ? '공개 (끄면 방문자에게 숨김)' : key === 'showInHome' ? 'Home 대표 프로젝트 후보' : '대표 프로젝트 (Home 우선)'}
        />
      )
    if (key === 'status')
      return (
        <TextField key={key} select size="small" label={label} value={value} onChange={(e) => setItem(it.id, key, e.target.value)}>
          {PROJECT_STATUSES.map((s) => (
            <MenuItem key={s} value={s}>
              {s}
            </MenuItem>
          ))}
        </TextField>
      )
    if (key === 'domain' || key === 'domains' || key === 'projectIds') {
      const options = key === 'projectIds' ? projects.map((p) => ({ id: p.id, label: p.title })) : draft.domains.map((d) => ({ id: d.id, label: `${d.ko} · ${d.label}` }))
      const multiple = key !== 'domain'
      return (
        <TextField
          key={key}
          select
          size="small"
          label={label}
          value={value}
          onChange={(e) => setItem(it.id, key, e.target.value)}
          slotProps={{
            select: {
              multiple,
              renderValue: (v) => {
                const ids = (Array.isArray(v) ? v : [v]) as string[]
                return ids.map((id) => options.find((o) => o.id === id)?.label ?? id).join(', ')
              },
            },
          }}
        >
          {options.map((o) => (
            <MenuItem key={o.id} value={o.id}>
              {multiple && <Checkbox size="small" checked={(value as string[]).includes(o.id)} />}
              <ListItemText primary={o.label} />
            </MenuItem>
          ))}
        </TextField>
      )
    }
    if (key === 'links') return <LinksField key={key} value={value as LinkItem[]} onChange={(v) => setItem(it.id, key, v)} />
    if (key === 'images') return <ImagesField key={key} value={value as ProjectImage[]} onChange={(v) => setItem(it.id, key, v)} />
    if (Array.isArray(value)) return <LinesField key={key} size="small" label={label} value={value as string[]} onChange={(v) => setItem(it.id, key, v)} />
    return (
      <TextField
        key={key}
        size="small"
        label={label}
        value={value as string}
        multiline={LONG.has(key)}
        minRows={LONG.has(key) ? 2 : undefined}
        onChange={(e) => setItem(it.id, key, e.target.value)}
      />
    )
  }

  const apply = () => {
    if (!form.title.trim()) return setError('섹션 제목을 입력해 주세요.')
    const cleaned = items.map((it) => {
      const out: Item = { ...it }
      for (const [k, v] of Object.entries(out)) {
        if (Array.isArray(v) && v.every((x) => typeof x === 'string') && k !== 'domains' && k !== 'projectIds') out[k] = cleanLines(v as string[])
        if (k === 'links') out[k] = (v as LinkItem[]).filter((l) => l.label.trim() && isHttpUrl(l.url))
      }
      return out
    })
    const next = ('items' in form ? { ...form, items: cleaned } : form) as Section
    update((d) => ({ ...d, sections: d.sections.map((s) => (s.id === next.id ? next : s)) }))
    onClose()
  }

  const addTemplate = template(form.kind)
  const requestClose = () => {
    const changed = JSON.stringify(form) !== JSON.stringify(original)
    if (changed && !window.confirm('적용하지 않은 변경 내용이 있어요. 닫으면 이 창에서 고친 내용(캡션·이미지 등)이 사라져요. 닫을까요?\n\n저장하려면 [취소]를 누른 뒤 아래 [적용]을 눌러 주세요.')) return
    onClose()
  }

  return (
    <Dialog open={!!sectionId} onClose={requestClose} fullWidth maxWidth="md" fullScreen={fullScreen} scroll="paper" aria-labelledby="section-editor-title">
      <DialogTitle id="section-editor-title">섹션 편집 · {original?.title}</DialogTitle>
      <DialogContent dividers sx={{ display: 'grid', gap: 2.5, pt: 3 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <TextField label="섹션 제목" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <TextField label="영문 소제목" value={form.heading} onChange={(e) => setForm({ ...form, heading: e.target.value })} />
        </Box>
        <TextField
          label="본문"
          multiline
          minRows={4}
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          helperText="빈 줄로 문단을 나눠요"
        />
        <FormControlLabel
          control={<Switch checked={form.showInHome} onChange={(e) => setForm({ ...form, showInHome: e.target.checked })} />}
          label="홈 화면에도 보여 주기"
        />
        <TextField
          label="Home 요약 (2~3줄)"
          multiline
          minRows={2}
          value={form.summary ?? ''}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          placeholder={createContentSummary(form.content) || '비워 두면 본문에서 자동 요약'}
          helperText="비워 두면 본문에서 문장 단위로 자동 요약해 Home 에 보여 줘요"
          slotProps={{ inputLabel: { shrink: true } }}
        />

        {addTemplate && (
          <Box sx={{ display: 'grid', gap: 2 }}>
            <Typography className="mono" sx={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted }}>
              Items · {items.length}
            </Typography>
            {items.map((it, i) => (
              <Box key={it.id} sx={{ border: `1px solid ${tokens.line}`, borderRadius: 2, p: 2, display: 'grid', gap: 1.75, bgcolor: tokens.bg }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography sx={{ fontWeight: 700, flex: 1, minWidth: 0 }} noWrap>
                    {String(i + 1).padStart(2, '0')} · {(it.title as string) || '새 항목'}
                  </Typography>
                  <Tooltip title="위로">
                    <span>
                      <IconButton size="small" aria-label="위로 이동" disabled={i === 0} onClick={() => move(i, -1)}>
                        <ArrowUpwardRoundedIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title="아래로">
                    <span>
                      <IconButton size="small" aria-label="아래로 이동" disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                        <ArrowDownwardRoundedIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title="삭제">
                    <IconButton size="small" aria-label="항목 삭제" onClick={() => setItems(items.filter((x) => x.id !== it.id))}>
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
                {fieldKeys(it, form.kind).map((k) => field(it, k))}
              </Box>
            ))}
            <Button startIcon={<AddRoundedIcon />} variant="outlined" sx={{ justifySelf: 'start' }} onClick={() => setItems([...items, template(form.kind)!])}>
              항목 추가
            </Button>
          </Box>
        )}
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button color="inherit" onClick={requestClose}>
          취소
        </Button>
        <Button variant="contained" onClick={apply}>
          적용
        </Button>
      </DialogActions>
    </Dialog>
  )
}
