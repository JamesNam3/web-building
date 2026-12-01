import { createTheme } from '@mui/material/styles';

// 전역 MUI 테마. 색상·타이포그래피·컴포넌트 기본값을 이곳에서 관리합니다.
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976d2' },
    secondary: { main: '#9c27b0' },
    background: { default: '#f7f8fa', paper: '#ffffff' },
  },
  typography: {
    fontFamily: ['Roboto', '"Noto Sans KR"', 'system-ui', 'sans-serif'].join(','),
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: 'none' } },
    },
  },
});

export default theme;
