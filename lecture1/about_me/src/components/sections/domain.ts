import type { DomainId } from '../../data/types'
import { tokens } from '../../theme'

/**
 * 영역별 색 — 네이비·인디고·세이지 계열 + 중심(컨설팅)만 짙은 오렌지.
 * 노드 위에 흰 글자를 얹으므로 모두 흰색 대비 4.5:1 이상. 색만으로 구분하지 않도록 항상 라벨과 함께 쓴다.
 */
export const DOMAIN_COLOR: Record<DomainId, string> = {
  business: tokens.navy, // 경영 — 신뢰의 딥 네이비
  economics: '#4F5D7E', // 경제 — 슬레이트 블루
  ai: tokens.indigo, // AI — 인디고
  software: tokens.sageInk, // 소프트웨어 — 세이지
  consulting: '#C2491D', // 컨설팅 — 모든 영역이 모이는 중심, 시그널 오렌지의 짙은 톤
  education: '#7A6234', // 교육 — 따뜻한 황토
}
