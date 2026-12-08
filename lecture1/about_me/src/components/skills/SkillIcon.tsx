import Box from '@mui/material/Box'
import {
  Atom, BadgeCheck, Bot, Boxes, BookOpen, Brain, BriefcaseBusiness, ChartColumn, ChartLine, Cloud, Code, Cpu, Database, Dices, Eye,
  FileSearch, FileText, FlaskConical, Gauge, Globe, GraduationCap, Infinity as InfinityIcon, Landmark, Layers, Leaf, Lightbulb,
  ListChecks, MessagesSquare, Microscope, PenLine, Plug, Presentation, Route, Ruler, Scale, ScanSearch, Search, Server, Shapes,
  Shield, ShieldCheck, Sigma, SlidersHorizontal, Sparkles, Table, Target, Terminal, TrendingUp, UserCheck, Workflow,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { tokens } from '../../theme'

/** 편집 화면에서 고를 수 있는 일반 아이콘 (Lucide). 이름 → 컴포넌트 */
export const LUCIDE_ICONS: Record<string, LucideIcon> = {
  atom: Atom, 'badge-check': BadgeCheck, bot: Bot, boxes: Boxes, 'book-open': BookOpen, brain: Brain,
  'briefcase-business': BriefcaseBusiness, 'chart-column': ChartColumn, 'chart-line': ChartLine, cloud: Cloud, code: Code, cpu: Cpu,
  database: Database, dices: Dices, eye: Eye, 'file-search': FileSearch, 'file-text': FileText, 'flask-conical': FlaskConical,
  gauge: Gauge, globe: Globe, 'graduation-cap': GraduationCap, infinity: InfinityIcon, landmark: Landmark, layers: Layers, leaf: Leaf,
  lightbulb: Lightbulb, 'list-checks': ListChecks, 'messages-square': MessagesSquare, microscope: Microscope, 'pen-line': PenLine,
  plug: Plug, presentation: Presentation, route: Route, ruler: Ruler, scale: Scale, 'scan-search': ScanSearch, search: Search,
  server: Server, shapes: Shapes, shield: Shield, 'shield-check': ShieldCheck, sigma: Sigma, 'sliders-horizontal': SlidersHorizontal,
  sparkles: Sparkles, table: Table, target: Target, terminal: Terminal, 'trending-up': TrendingUp, 'user-check': UserCheck, workflow: Workflow,
}

/** Simple Icons 공식 로고 — 잉크색 단색으로 받아 절제된 톤을 유지 */
const simpleIconUrl = (slug: string) => `https://cdn.simpleicons.org/${encodeURIComponent(slug)}/1B2433`

export function resolveIcon(icon: string): { kind: 'lucide'; Icon: LucideIcon } | { kind: 'img'; src: string } | null {
  const v = icon.trim()
  if (v.startsWith('lucide:')) {
    const Icon = LUCIDE_ICONS[v.slice(7)] as LucideIcon | undefined
    return Icon ? { kind: 'lucide', Icon } : null
  }
  if (v.startsWith('si:')) return { kind: 'img', src: simpleIconUrl(v.slice(3)) }
  if (/^(https?:|data:image\/)/i.test(v)) return { kind: 'img', src: v }
  return null
}

interface Props {
  icon: string
  name: string
  color: string
  size?: number
}

/** 기술 로고(공식) 또는 일반 아이콘. 못 불러오면 이니셜로 대체 */
export default function SkillIcon({ icon, name, color, size = 40 }: Props) {
  const [failed, setFailed] = useState(false)
  const r = resolveIcon(icon)
  const inner = Math.round(size * 0.5)
  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: `${Math.round(size * 0.26)}px`,
        display: 'grid',
        placeItems: 'center',
        bgcolor: `${color}14`,
        border: `1px solid ${color}33`,
        color: tokens.ink,
      }}
    >
      {r && !failed ? (
        r.kind === 'lucide' ? (
          <r.Icon size={inner} strokeWidth={1.75} color={color} />
        ) : (
          <Box component="img" src={r.src} alt="" loading="lazy" onError={() => setFailed(true)} sx={{ width: inner, height: inner, objectFit: 'contain' }} />
        )
      ) : (
        <Box component="span" className="mono" sx={{ fontSize: Math.round(size * 0.34), fontWeight: 600, color }}>
          {name.replace(/[^A-Za-z0-9가-힣]/g, '').slice(0, 2)}
        </Box>
      )}
    </Box>
  )
}
