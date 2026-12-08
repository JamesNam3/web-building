import type { DomainId } from '../../data/types'
import { tokens } from '../../theme'

/** 영역별 점 색 — 팔레트 4색 안에서 구분 (색만으로 구분하지 않도록 항상 라벨과 함께 쓴다) */
export const DOMAIN_COLOR: Record<DomainId, string> = {
  business: tokens.ink2,
  economics: tokens.muted,
  ai: tokens.accent,
  software: tokens.sage,
  consulting: tokens.ink,
  education: tokens.sageInk,
}
