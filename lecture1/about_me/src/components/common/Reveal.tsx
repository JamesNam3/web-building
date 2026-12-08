import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

interface RevealProps {
  children: ReactNode
  delay?: number
  y?: number
  as?: 'div' | 'section' | 'li'
}

/** 화면에 들어올 때 한 번만 살짝 떠오르는 등장 효과. 동작 줄이기 설정이면 그대로 표시 */
export default function Reveal({ children, delay = 0, y = 14, as = 'div' }: RevealProps) {
  const reduce = useReducedMotion()
  const Comp = motion[as]
  if (reduce) return <Comp>{children}</Comp>
  return (
    <Comp
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </Comp>
  )
}
