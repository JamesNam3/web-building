import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

/** "15+", "200+" 같은 값에서 숫자 부분만 카운트업하고 앞뒤 문자는 그대로 둔다 */
function splitValue(value: string) {
  const m = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/)
  if (!m) return null
  return { prefix: m[1], number: Number(m[2]), decimals: m[2].split('.')[1]?.length ?? 0, suffix: m[3] }
}

export default function CountUp({ value, duration = 1.4, delay = 0 }: { value: string; duration?: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduce = useReducedMotion()
  const parts = splitValue(value)
  const [current, setCurrent] = useState(() => (parts && !reduce ? 0 : (parts?.number ?? 0)))

  useEffect(() => {
    if (!parts) return
    if (reduce) {
      setCurrent(parts.number)
      return
    }
    if (!inView) return
    const controls = animate(0, parts.number, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setCurrent(v),
    })
    return () => controls.stop()
    // parts 는 value 로부터 매번 새로 만들어지므로 value 로 의존성을 잡는다
  }, [inView, reduce, value, duration, delay])

  if (!parts) return <span ref={ref}>{value}</span>
  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden>
        {parts.prefix}
        {current.toFixed(parts.decimals)}
        {parts.suffix}
      </span>
    </span>
  )
}
