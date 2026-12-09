import { tr } from '../../i18n'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { PointerEvent, ReactNode } from 'react'
import { tokens } from '../../theme'

interface TiltAvatarProps {
  src: string
  name: string
  initials: string
  size?: number | { xs: number; md: number }
  /** 편집 모드의 사진 변경 버튼 등 */
  overlay?: ReactNode
}

/** 마우스(펜·터치 포함) 위치를 따라 살짝 기울고, 빛이 따라오는 프로필 이미지 */
export default function TiltAvatar({ src, name, initials, size = { xs: 168, md: 232 }, overlay }: TiltAvatarProps) {
  const reduce = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const spring = { stiffness: 180, damping: 18, mass: 0.6 }
  const rotateX = useSpring(useTransform(py, [0, 1], [7, -7]), spring)
  const rotateY = useSpring(useTransform(px, [0, 1], [-9, 9]), spring)
  const glowX = useTransform(px, (v) => `${v * 100}%`)
  const glowY = useTransform(py, (v) => `${v * 100}%`)
  const sheen = useMotionTemplate`radial-gradient(220px circle at ${glowX} ${glowY}, rgba(255,255,255,0.28), transparent 60%)`

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  const onLeave = () => {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <Box sx={{ perspective: 900, width: size, height: size, flexShrink: 0, position: 'relative' }}>
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onPointerCancel={onLeave}
        style={{ rotateX: reduce ? 0 : rotateX, rotateY: reduce ? 0 : rotateY, width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d' }}
      >
        {/* 뒤에 깔리는 오프셋 프레임 — 깊이감 */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            transform: 'translate(10px, 10px)',
            borderRadius: '14px',
            border: `1px solid ${tokens.lineStrong}`,
          }}
        />
        <Avatar
          src={src || undefined}
          alt={tr(`${name} 프로필 사진`, `Profile photo of ${name}`)}
          variant="rounded"
          sx={{
            width: '100%',
            height: '100%',
            borderRadius: '14px',
            bgcolor: tokens.ink,
            color: tokens.bg,
            fontFamily: tokens.mono,
            fontWeight: 600,
            fontSize: { xs: 48, md: 64 },
            letterSpacing: '-0.04em',
            position: 'relative',
            '& img': { objectFit: 'cover' },
          }}
        >
          {initials}
        </Avatar>
        {/* 이니셜 아바타 하단의 작은 시그널 */}
        {!src && (
          <Box
            aria-hidden
            sx={{ position: 'absolute', right: 18, top: 18, width: 10, height: 10, borderRadius: '50%', bgcolor: tokens.accent }}
          />
        )}
        {!reduce && (
          <motion.div
            aria-hidden
            style={{ position: 'absolute', inset: 0, borderRadius: 14, background: sheen, pointerEvents: 'none', mixBlendMode: 'soft-light' }}
          />
        )}
      </motion.div>
      {overlay}
    </Box>
  )
}
