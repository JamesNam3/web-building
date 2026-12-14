import { motion, useMotionValue, useReducedMotion, useSpring, AnimatePresence } from 'motion/react'
import { useEffect, useState } from 'react'
import { tokens } from '../../theme'

/**
 * 행동 안내 커서 — 기본 마우스 커서는 절대 숨기지 않는다.
 * data-cursor="확대" 처럼 할 수 있는 행동이 정해진 곳 위에서만, 포인터 오른쪽 아래에
 * 작은 라벨(확대·드래그·탐색 등)을 띄워 안내한다. 콘텐츠를 가리지 않게 포인터와 겹치지 않는다.
 * 터치 기기·동작 줄이기 설정에서는 그리지 않는다.
 */
export default function CustomCursor() {
  const reduce = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [label, setLabel] = useState('')
  const [dark, setDark] = useState(false)
  const x = useMotionValue(-200)
  const y = useMotionValue(-200)
  const sx = useSpring(x, { stiffness: 600, damping: 42, mass: 0.35 })
  const sy = useSpring(y, { stiffness: 600, damping: 42, mass: 0.35 })

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setEnabled(mq.matches && !reduce)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [reduce])

  useEffect(() => {
    if (!enabled) return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x.set(e.clientX + 18)
      y.set(e.clientY + 20)
      const el = e.target instanceof Element ? e.target : null
      const host = el?.closest<HTMLElement>('[data-cursor]')
      const next = host?.dataset.cursor ?? ''
      setLabel((l) => (l === next ? l : next))
      const d = !!el?.closest('[data-theme="dark"]')
      setDark((v) => (v === d ? v : d))
    }
    const onLeave = () => setLabel('')
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled, x, y])

  if (!enabled) return null
  return (
    <motion.div aria-hidden style={{ position: 'fixed', left: 0, top: 0, x: sx, y: sy, zIndex: 2000, pointerEvents: 'none' }}>
      <AnimatePresence>
        {label && (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.6, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            style={{
              transformOrigin: 'top left',
              padding: '5px 10px',
              borderRadius: 6,
              background: dark ? '#FFFFFF' : tokens.navy,
              color: dark ? tokens.navy : '#FFFFFF',
              fontSize: 12,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              boxShadow: '0 6px 20px rgba(10,20,50,0.18)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: 999, background: tokens.accent, display: 'inline-block' }} />
            {label}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
