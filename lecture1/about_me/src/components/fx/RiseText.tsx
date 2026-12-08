import Box from '@mui/material/Box'
import { motion, useReducedMotion } from 'motion/react'
import type { ElementType } from 'react'

/**
 * 단어가 아래에서 위로 올라오며 드러나는 제목 (단어마다 overflow:hidden 마스크).
 * 화면에 들어올 때 한 번만. 스크린리더에는 원문 한 덩어리로 읽힌다.
 */
export default function RiseText({ text, as = 'span', delay = 0, stagger = 0.05 }: { text: string; as?: ElementType; delay?: number; stagger?: number }) {
  const reduce = useReducedMotion()
  if (reduce) return <Box component={as}>{text}</Box>
  const words = text.split(/(\s+)/)
  let n = 0
  return (
    <Box component={as}>
      <Box component="span" sx={{ position: 'absolute', width: '1px', height: '1px', p: 0, m: '-1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }}>
        {text}
      </Box>
      {words.map((w, i) =>
        /^\s+$/.test(w) ? (
          <span key={i}> </span>
        ) : (
          <Box key={i} component="span" aria-hidden sx={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', pb: '0.08em', mb: '-0.08em' }}>
            <motion.span
              style={{ display: 'inline-block' }}
              initial={{ y: '105%' }}
              whileInView={{ y: '0%' }}
              viewport={{ once: true, margin: '0px 0px -5% 0px' }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: delay + stagger * n++ }}
            >
              {w}
            </motion.span>
          </Box>
        ),
      )}
    </Box>
  )
}
