import { createTheme } from '@mui/material/styles'

/** 디자인 토큰 — 기획서 5장 팔레트 (4색) + 파생 톤 */
export const tokens = {
  bg: '#F7F5F0', // 웜 오프화이트
  surface: '#FCFBF8',
  surfaceSunken: '#EFECE4',
  ink: '#1B2433', // 잉크 네이비
  ink2: '#3C4655',
  muted: '#5F6876', // 오프화이트 위 대비 5.3:1
  line: 'rgba(27, 36, 51, 0.12)',
  lineStrong: 'rgba(27, 36, 51, 0.28)',
  accent: '#FF6B35', // 시그널 오렌지 — 면·선·인디케이터용 (글자색으로는 쓰지 않음)
  accentSoft: 'rgba(255, 107, 53, 0.12)',
  sage: '#6FA58F', // 세이지 그린 — 성과·상태
  sageInk: '#3B6B58', // 세이지 계열 글자색 (대비 5.6:1)
  sageSoft: 'rgba(111, 165, 143, 0.16)',
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  sans: "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, system-ui, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Segoe UI', sans-serif",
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
    h1: { fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.1 },
    h2: { fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15 },
    h3: { fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.2 },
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
          borderRadius: 10,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8, paddingInline: 16, '&.MuiButton-containedPrimary:hover': { backgroundColor: tokens.ink2 } },
        outlined: { borderColor: tokens.lineStrong, '&:hover': { borderColor: tokens.ink, backgroundColor: 'rgba(27,36,51,0.04)' } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6, fontWeight: 500 },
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
      styleOverrides: { paper: { borderRadius: 12, backgroundColor: tokens.surface } },
    },
  },
})

export default theme
