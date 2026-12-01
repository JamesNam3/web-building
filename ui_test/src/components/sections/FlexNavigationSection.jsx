import Box from '@mui/material/Box';

const MENU_ITEMS = ['홈', '소개', '상품', '연락처', '설정'];

// Flex Navigation 섹션 — MUI 컴포넌트 없이 flexbox만으로 만든 내비게이션 바
export default function FlexNavigationSection() {
  return (
    // 큰 네비게이션 박스: 가로 전체, 높이 60px
    <Box
      component="nav"
      aria-label="Flex 예시 내비게이션"
      sx={{
        display: 'flex',
        justifyContent: 'space-between', // 로고는 왼쪽, 메뉴는 오른쪽 끝으로
        alignItems: 'center', // 세로 가운데 정렬
        width: '100%',
        height: 60,
        px: 3,
        bgcolor: '#2d3748',
        borderRadius: 2,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        boxSizing: 'border-box',
      }}
    >
      {/* 1. 로고 박스 */}
      <Box
        sx={{
          flexShrink: 0,
          color: '#ffffff',
          fontWeight: 700,
          fontSize: 20,
          letterSpacing: '-0.02em',
          whiteSpace: 'nowrap',
        }}
      >
        MyWebsite
      </Box>

      {/* 2. 메뉴들 박스 */}
      <Box
        component="ul"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '15px', // 메뉴 항목 사이 간격
          m: 0,
          p: 0,
          pl: 2,
          listStyle: 'none',
          minWidth: 0,
          overflowX: 'auto', // 좁은 화면에서는 메뉴만 가로 스크롤
        }}
      >
        {MENU_ITEMS.map((item) => (
          <Box component="li" key={item} sx={{ flexShrink: 0 }}>
            <Box
              component="a"
              href="#flex-navigation"
              sx={{
                color: '#a0aec0', // 연한 회색
                fontSize: 16,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                transition: 'color 0.2s ease',
                '&:hover, &:focus-visible': { color: '#ffffff' },
                '&:focus-visible': { outline: '2px solid #ffffff', outlineOffset: 4, borderRadius: 0.5 },
              }}
            >
              {item}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
