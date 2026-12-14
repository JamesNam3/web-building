import Box from '@mui/material/Box'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { Fragment, useRef, type ElementType, type PointerEvent as RPointerEvent } from 'react'
import { tokens } from '../../theme'

/**
 * 관리자 입력 규칙 (Home 헤드라인 등)
 *  - [[키워드]] : 핵심 키워드 — 단어가 올라온 뒤 오렌지 밑줄이 그려진다 (글자색은 바꾸지 않는다: 디자인 규칙)
 *  - 줄바꿈     : 입력한 줄바꿈 위치에서 줄을 나눈다
 */
const MARK = /\[\[(.+?)\]\]/g

/** 강조 표시([[ ]])를 뺀 순수 문장 — 스크린리더, About 페이지 등 연출이 없는 곳에서 쓴다 */
export function plainText(text: string): string {
  return text.replace(MARK, '$1')
}

/** hl: [[ ]] 안의 단어, key: 그 단어가 속한 키워드 전체 (여러 단어 키워드도 하나로) */
type Word = { w: string; hl: boolean; key?: string }

/** 한 줄을 단어 단위로 나누고, [[ ]] 안의 단어에는 강조 표시를 붙인다 */
function tokenize(line: string): (Word | ' ')[] {
  const out: (Word | ' ')[] = []
  let last = 0
  const push = (seg: string, hl: boolean, key?: string) =>
    seg.split(/(\s+)/).forEach((p) => {
      if (!p) return
      if (/^\s+$/.test(p)) out.push(' ')
      else out.push({ w: p, hl, key })
    })
  for (const m of line.matchAll(MARK)) {
    push(line.slice(last, m.index), false)
    push(m[1], true, m[1].trim())
    last = m.index! + m[0].length
  }
  push(line.slice(last), false)
  return out
}

/**
 * 단어가 아래에서 위로 올라오며 드러나는 제목 (단어마다 overflow:hidden 마스크).
 * 화면에 들어올 때 한 번만. 스크린리더에는 원문 한 덩어리로 읽힌다.
 */
export default function RiseText({
  text,
  as = 'span',
  delay = 0,
  stagger = 0.05,
  onKeyword,
}: {
  text: string
  as?: ElementType
  delay?: number
  stagger?: number
  /** 키워드([[ ]]) 위에 마우스를 올리면 그 키워드, 벗어나면 null — Hero 네트워크 노드 강조 등에 쓴다 */
  onKeyword?: (keyword: string | null) => void
}) {
  const reduce = useReducedMotion()
  // 밑줄은 크기 0에서 시작해 자체 화면 감지가 불안정하므로, 제목 전체가 보이는지로 판단한다
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true })
  const lines = text.split(/\r?\n/)
  let n = 0

  const underline = (wordDelay: number) =>
    reduce ? (
      <Box component="span" aria-hidden sx={{ position: 'absolute', left: 0, right: 0, bottom: '0.04em', height: '0.075em', bgcolor: tokens.accent, borderRadius: 999 }} />
    ) : (
      <motion.span
        aria-hidden
        style={{ position: 'absolute', left: 0, right: 0, bottom: '0.04em', height: '0.075em', background: tokens.accent, borderRadius: 999, transformOrigin: 'left center' }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: inView ? 1 : 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: wordDelay + 0.55 }}
      />
    )

  return (
    <Box component={as} ref={ref}>
      <Box component="span" sx={{ position: 'absolute', width: '1px', height: '1px', p: 0, m: '-1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }}>
        {plainText(text).replace(/\s*\r?\n\s*/g, ' ')}
      </Box>
      {lines.map((line, li) => (
        <Fragment key={li}>
          {li > 0 && <br aria-hidden />}
          {tokenize(line).map((t, i) => {
            if (t === ' ') return <span key={i}> </span>
            const d = delay + stagger * n++
            return (
              <Box
                key={i}
                component="span"
                aria-hidden
                onPointerEnter={t.hl && onKeyword ? (e: RPointerEvent) => e.pointerType === 'mouse' && onKeyword(t.key ?? t.w) : undefined}
                onPointerLeave={t.hl && onKeyword ? () => onKeyword(null) : undefined}
                sx={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', pb: '0.1em', mb: '-0.1em', position: 'relative', cursor: t.hl && onKeyword ? 'default' : undefined }}
              >
                {reduce ? (
                  <span style={{ display: 'inline-block' }}>{t.w}</span>
                ) : (
                  <motion.span
                    style={{ display: 'inline-block' }}
                    initial={{ y: '105%' }}
                    whileInView={{ y: '0%' }}
                    viewport={{ once: true, margin: '0px 0px -5% 0px' }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: d }}
                  >
                    {t.w}
                  </motion.span>
                )}
                {t.hl && underline(d)}
              </Box>
            )
          })}
        </Fragment>
      ))}
    </Box>
  )
}
