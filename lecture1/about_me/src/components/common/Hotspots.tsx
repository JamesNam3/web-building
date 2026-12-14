import Box from '@mui/material/Box'
import { useReducedMotion } from 'motion/react'
import type { Hotspot } from '../../data/types'
import { tokens } from '../../theme'

/** 관리자가 찍은 위치만 그린다 (값을 지어내지 않는다). 0~100 밖은 잘라 낸다 */
export const validHotspots = (list: Hotspot[] | undefined) =>
  (list ?? []).filter((h) => Number.isFinite(h.x) && Number.isFinite(h.y) && h.label.trim()).map((h) => ({ ...h, x: Math.min(100, Math.max(0, h.x)), y: Math.min(100, Math.max(0, h.y)) }))

interface Props {
  hotspots: Hotspot[]
  /** 밖에서 고른(목록 hover 등) 점 */
  active: string | null
  onActive: (id: string | null) => void
}

/**
 * 이미지 위 번호 점. 부모는 position: relative 여야 한다.
 * 점에 마우스·포커스가 가면 설명이 뜨고, 바깥 목록과 같은 active 를 공유한다.
 */
export default function Hotspots({ hotspots, active, onActive }: Props) {
  const reduce = useReducedMotion()
  return (
    <>
      {hotspots.map((h, i) => {
        const on = active === h.id
        const right = h.x > 62
        const below = h.y < 18
        return (
          <Box
            key={h.id}
            component="span"
            tabIndex={0}
            role="img"
            aria-label={`${i + 1}. ${h.label}`}
            onPointerEnter={() => onActive(h.id)}
            onPointerLeave={() => onActive(null)}
            onFocus={() => onActive(h.id)}
            onBlur={() => onActive(null)}
            onClick={(e) => {
              // 이미지 확대 버튼 안에 있을 수 있으므로 점 클릭은 위로 올리지 않는다 (터치에서 설명 열기)
              e.stopPropagation()
              e.preventDefault()
              onActive(on ? null : h.id)
            }}
            sx={{
              position: 'absolute',
              left: `${h.x}%`,
              top: `${h.y}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: on ? 3 : 2,
              width: 28,
              height: 28,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              outline: 'none',
              bgcolor: on ? tokens.accent : tokens.navy,
              color: '#fff',
              fontFamily: tokens.mono,
              fontSize: 12,
              fontWeight: 700,
              border: '2px solid #fff',
              boxShadow: '0 4px 14px rgba(10,16,36,0.35)',
              transition: 'background-color .2s, transform .2s',
              '&:focus-visible': { boxShadow: `0 0 0 3px ${tokens.accent}` },
              // 은은한 맥동 — 동작 줄이기면 끈다
              '&::before': reduce
                ? undefined
                : {
                    content: '""',
                    position: 'absolute',
                    inset: -6,
                    borderRadius: '50%',
                    border: `2px solid ${tokens.accent}`,
                    opacity: 0,
                    animation: `hs-pulse 2.4s ${i * 0.3}s infinite`,
                  },
              '@keyframes hs-pulse': { '0%': { opacity: 0.7, transform: 'scale(0.7)' }, '100%': { opacity: 0, transform: 'scale(1.5)' } },
            }}
          >
            {i + 1}
            <Box
              component="span"
              aria-hidden
              sx={{
                position: 'absolute',
                [below ? 'top' : 'bottom']: 'calc(100% + 8px)',
                [right ? 'right' : 'left']: -4,
                width: 'max-content',
                maxWidth: 240,
                px: 1.25,
                py: 0.75,
                borderRadius: '8px',
                bgcolor: '#fff',
                color: tokens.navy,
                fontFamily: tokens.sans,
                fontSize: 13,
                fontWeight: 600,
                lineHeight: 1.4,
                textAlign: 'left',
                boxShadow: '0 10px 30px -10px rgba(10,16,36,0.45)',
                opacity: on ? 1 : 0,
                transform: on ? 'none' : `translateY(${below ? -4 : 4}px)`,
                pointerEvents: 'none',
                transition: 'opacity .18s, transform .18s',
              }}
            >
              {h.label}
            </Box>
          </Box>
        )
      })}
    </>
  )
}
