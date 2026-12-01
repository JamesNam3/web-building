import Grid from '@mui/material/Grid';
import ButtonBase from '@mui/material/ButtonBase';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import PaletteIcon from '@mui/icons-material/Palette';
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap';
import LayersIcon from '@mui/icons-material/Layers';
import BorderOuterIcon from '@mui/icons-material/BorderOuter';
import FormatColorFillIcon from '@mui/icons-material/FormatColorFill';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

// 마우스 호버와 키보드 포커스(Tab) 모두에서 같은 효과가 나타나도록 합니다.
const ACTIVE = '&:hover, &.Mui-focusVisible';

const EFFECTS = [
  {
    id: 'color',
    title: '색상 변화',
    description: '배경과 글자 색이 바뀝니다.',
    icon: PaletteIcon,
    sx: () => ({
      [ACTIVE]: {
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        borderColor: 'primary.main',
        '& .hover-desc, & .hover-icon': { color: 'inherit' },
      },
    }),
  },
  {
    id: 'scale',
    title: '크기 변화',
    description: '카드가 살짝 커집니다.',
    icon: ZoomOutMapIcon,
    sx: () => ({
      [ACTIVE]: { transform: 'scale(1.06)', zIndex: 1 },
    }),
  },
  {
    id: 'shadow',
    title: '그림자 효과',
    description: '위로 떠오르며 그림자가 깊어집니다.',
    icon: LayersIcon,
    sx: (theme) => ({
      [ACTIVE]: { transform: 'translateY(-6px)', boxShadow: theme.shadows[10] },
    }),
  },
  {
    id: 'border',
    title: '테두리 강조',
    description: '테두리가 진해지고 빛나는 링이 생깁니다.',
    icon: BorderOuterIcon,
    sx: (theme) => ({
      [ACTIVE]: {
        borderColor: 'secondary.main',
        boxShadow: `0 0 0 4px ${alpha(theme.palette.secondary.main, 0.25)}`,
        '& .hover-icon': { color: 'secondary.main' },
      },
    }),
  },
  {
    id: 'fill',
    title: '배경 채우기',
    description: '왼쪽에서부터 배경색이 차오릅니다.',
    icon: FormatColorFillIcon,
    sx: (theme) => ({
      '&::before': {
        content: '""',
        position: 'absolute',
        inset: 0,
        bgcolor: 'success.main',
        transform: 'scaleX(0)',
        transformOrigin: 'left',
        transition: theme.transitions.create('transform', { duration: 350 }),
      },
      [ACTIVE]: {
        color: 'success.contrastText',
        borderColor: 'success.main',
        '&::before': { transform: 'scaleX(1)' },
        '& .hover-desc, & .hover-icon': { color: 'inherit' },
      },
    }),
  },
  {
    id: 'icon',
    title: '아이콘 움직임',
    description: '아이콘이 회전하고 화살표가 나타납니다.',
    icon: AutorenewIcon,
    sx: () => ({
      [ACTIVE]: {
        borderColor: 'warning.main',
        '& .hover-icon': { transform: 'rotate(180deg)', color: 'warning.main' },
        '& .hover-arrow': { opacity: 1, transform: 'translateX(0)' },
      },
    }),
  },
];

// Hover 섹션 — ButtonBase 카드 6개, 각기 다른 호버 효과
export default function HoverSection() {
  return (
    <Grid container spacing={2}>
      {EFFECTS.map(({ id, title, description, icon: Icon, sx }) => (
        <Grid key={id} size={{ xs: 12, sm: 6, md: 4 }}>
          <ButtonBase
            focusRipple
            sx={(theme) => ({
              position: 'relative',
              overflow: 'hidden',
              width: '100%',
              height: '100%',
              minHeight: 140,
              p: 2.5,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              textAlign: 'left',
              gap: 1,
              border: 1,
              borderColor: 'divider',
              borderRadius: 2,
              bgcolor: 'background.paper',
              color: 'text.primary',
              transition: theme.transitions.create(
                ['transform', 'box-shadow', 'background-color', 'color', 'border-color'],
                { duration: 250 },
              ),
              '& .hover-icon': {
                color: 'primary.main',
                transition: theme.transitions.create(['transform', 'color'], { duration: 400 }),
              },
              '& .hover-desc': { color: 'text.secondary', transition: theme.transitions.create('color') },
              '& .hover-arrow': {
                opacity: 0,
                transform: 'translateX(-8px)',
                transition: theme.transitions.create(['opacity', 'transform']),
              },
              // 사용자가 '동작 줄이기'를 설정한 경우 움직임(이동·크기·회전)을 없앱니다.
              '@media (prefers-reduced-motion: reduce)': {
                '&, & *, &::before': { transitionDuration: '0ms !important' },
              },
              ...sx(theme),
            })}
          >
            {/* ::before 배경 위에 내용이 오도록 relative로 쌓습니다. */}
            <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
              <Icon className="hover-icon" />
              <Typography variant="subtitle1" fontWeight={600} sx={{ flexGrow: 1 }}>
                {title}
              </Typography>
              <ArrowForwardIcon className="hover-arrow" fontSize="small" />
            </Box>
            <Typography className="hover-desc" variant="body2" sx={{ position: 'relative' }}>
              {description}
            </Typography>
          </ButtonBase>
        </Grid>
      ))}
    </Grid>
  );
}
