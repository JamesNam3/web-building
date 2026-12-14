import { createTheme } from '@mui/material/styles'

/** 디자인 토큰 — 기획서 5장 팔레트 (4색) + 파생 톤 */
export const tokens = {
  // Cuberto 컨셉: 흰 바탕 + 순흑 잉크의 모노크롬, 포인트 색은 아주 작게만
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceSunken: '#EEF0F5', // 접힌 카드·칩 바탕 (옅은 청회색 면)
  ink: '#0B0B0C',
  ink2: '#2E3035',
  muted: '#5E6066', // 흰 바탕 대비 6.3:1
  line: 'rgba(0, 0, 0, 0.1)',
  lineStrong: 'rgba(0, 0, 0, 0.26)',
  accent: '#FF6B35', // 시그널 오렌지 — 점·선·인디케이터에만 (글자색으로 쓰지 않음)
  accentSoft: 'rgba(255, 107, 53, 0.12)',
  sage: '#6FA58F', // 성과·상태
  sageInk: '#3B6B58',
  sageSoft: 'rgba(111, 165, 143, 0.16)',
  dark: '#0A1024', // 어두운 밴드 섹션 — 순흑 대신 딥 네이비
  darkSurface: '#121A33',
  // Intelligence in Motion 보조색 — 오렌지(시그널) + 딥 네이비(신뢰) + 인디고(AI·데이터) + 세이지(성과)
  navy: '#0F1A3A',
  navySoft: 'rgba(15, 26, 58, 0.06)',
  indigo: '#5B5BD6',
  indigoInk: '#3F3FB0',
  indigoSoft: 'rgba(91, 91, 214, 0.12)',
  mist: '#F3F5FA', // 밝은 교차 면 (회색 대신 아주 옅은 청회색)
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  sans: "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, system-ui, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Segoe UI', sans-serif",
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
} as const

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: tokens.ink, contrastText: tokens.bg },
    secondary: { main: tokens.sage, dark: tokens.sageInk, contrastText: tokens.ink },
    warning: { main: tokens.accent, contrastText: tokens.ink },
    background: { default: tokens.bg, paper: tokens.surface },
    text: { primary: tokens.ink, secondary: tokens.muted },
    divider: tokens.line,
  },
  typography: {
    fontFamily: tokens.sans,
    h1: { fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1.04 },
    h2: { fontWeight: 600, letterSpacing: '-0.035em', lineHeight: 1.08 },
    h3: { fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.15 },
    h4: { fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.25 },
    h5: { fontWeight: 700, letterSpacing: '-0.015em' },
    h6: { fontWeight: 700, letterSpacing: '-0.01em' },
    body1: { fontSize: 17, lineHeight: 1.75 },
    body2: { fontSize: 15, lineHeight: 1.65 },
    caption: { fontSize: 13, lineHeight: 1.5 },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: 0 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: tokens.bg, color: tokens.ink },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: tokens.surface,
          border: `1px solid ${tokens.line}`,
          borderRadius: 14,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        // 캡슐 대신 살짝 각진 버튼 — 채움은 딥 네이비, 외곽선은 얇은 회색
        root: { borderRadius: 10, paddingInline: 20, '&.MuiButton-containedPrimary': { backgroundColor: tokens.navy }, '&.MuiButton-containedPrimary:hover': { backgroundColor: '#1B2A57' } },
        sizeLarge: { paddingInline: 28, paddingBlock: 12, fontSize: 16 },
        outlined: { borderColor: tokens.lineStrong, '&:hover': { borderColor: tokens.ink, backgroundColor: 'rgba(0,0,0,0.04)' } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500 },
        sizeSmall: { fontSize: 12.5 },
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: true, enterTouchDelay: 0, leaveTouchDelay: 4000 },
      styleOverrides: {
        tooltip: { backgroundColor: tokens.ink, fontSize: 13, lineHeight: 1.55, padding: '8px 12px', maxWidth: 280 },
        arrow: { color: tokens.ink },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { backgroundColor: tokens.accent, height: 2 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 52,
          fontSize: 15,
          fontWeight: 600,
          color: tokens.muted,
          '&.Mui-selected': { color: tokens.ink },
          '&:hover': { color: tokens.ink },
        },
      },
    },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: 'transparent',
          borderTop: `1px solid ${tokens.line}`,
          '&::before': { display: 'none' },
          '&:last-of-type': { borderBottom: `1px solid ${tokens.line}` },
        },
      },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 16, backgroundColor: tokens.surface } },
    },
  },
})

export default theme
