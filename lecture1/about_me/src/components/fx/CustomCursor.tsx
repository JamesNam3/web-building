import Box from '@mui/material/Box'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useState } from 'react'

const INTERACTIVE = 'a, button, [role="button"], [role="tab"], [role="switch"], input, textarea, select, label, summary'

/**
 * 마우스 기기에서만 보이는 작은 점 커서. 링크·버튼 위에서는 부드럽게 커지고,
 * data-cursor="..." 가 붙은 곳에서는 안에 짧은 글자(예: 보기)를 띄운다.
 * 터치 기기·동작 줄이기 설정에서는 그리지 않는다 (기본 커서는 항상 그대로 둔다).
 */
export default function CustomCursor() {
  const reduce = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [state, setState] = useState<{ hover: boolean; label: string; dark: boolean; down: boolean; visible: boolean }>({ hover: false, label: '', dark: false, down: false, visible: false })
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 520, damping: 40, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 520, damping: 40, mass: 0.4 })

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setEnabled(mq.matches && !reduce)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [reduce])

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-cursor')
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x.set(e.clientX)
      y.set(e.clientY)
      const el = e.target instanceof Element ? e.target : null
      const labelEl = el?.closest<HTMLElement>('[data-cursor]')
      const hover = !!el?.closest(INTERACTIVE)
      const dark = !!el?.closest('[data-theme="dark"]')
      const label = labelEl?.dataset.cursor ?? ''
      setState((s) => (s.hover === hover && s.label === label && s.dark === dark && s.visible ? s : { ...s, hover, label, dark, visible: true }))
    }
    const onLeave = () => setState((s) => ({ ...s, visible: false }))
    const onDown = () => setState((s) => ({ ...s, down: true }))
    const onUp = () => setState((s) => ({ ...s, down: false }))
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [enabled, x, y])

  if (!enabled) return null
  const size = state.label ? 84 : state.hover ? 44 : 10
  const fill = state.dark ? '#FFFFFF' : '#0B0B0C'
  return (
    <motion.div aria-hidden style={{ position: 'fixed', left: 0, top: 0, x: sx, y: sy, zIndex: 2000, pointerEvents: 'none' }}>
      <Box
        component={motion.div}
        animate={{ width: size, height: size, opacity: state.visible ? 1 : 0, scale: state.down ? 0.85 : 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        sx={{
          translate: '-50% -50%',
          borderRadius: '50%',
          bgcolor: state.label ? fill : state.hover ? 'transparent' : fill,
          border: state.hover && !state.label ? `1.5px solid ${fill}` : 'none',
          mixBlendMode: state.hover && !state.label ? 'normal' : 'normal',
          display: 'grid',
          placeItems: 'center',
          color: state.dark ? '#0B0B0C' : '#FFFFFF',
          fontSize: 13,
          fontWeight: 600,
          whiteSpace: 'nowrap',
        }}
      >
        {state.label}
      </Box>
    </motion.div>
  )
}
