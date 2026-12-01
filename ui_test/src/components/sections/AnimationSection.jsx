import { useState } from 'react';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Fade from '@mui/material/Fade';
import Grow from '@mui/material/Grow';
import Slide from '@mui/material/Slide';
import { keyframes } from '@mui/material/styles';

// ---- CSS 키프레임 애니메이션 ----
const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  30% { transform: translateY(-36px); }
  50% { transform: translateY(0); }
  70% { transform: translateY(-14px); }
`;
const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;
const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-10px); }
  40%, 80% { transform: translateX(10px); }
`;
const pulse = keyframes`
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(25, 118, 210, 0.5); }
  50% { transform: scale(1.08); box-shadow: 0 0 0 14px rgba(25, 118, 210, 0); }
`;

const CSS_ANIMATIONS = {
  bounce: { label: 'Bounce', value: `${bounce} 0.8s ease` },
  spin: { label: 'Spin', value: `${spin} 0.8s ease-in-out` },
  shake: { label: 'Shake', value: `${shake} 0.5s ease` },
};

// 사용자가 '동작 줄이기'를 설정한 경우 CSS 애니메이션을 끕니다.
const reducedMotion = { '@media (prefers-reduced-motion: reduce)': { animation: 'none' } };

// 애니메이션 대상이 되는 공통 도형
function Shape({ color = 'primary.main', sx }) {
  return (
    <Box
      sx={{
        width: 72,
        height: 72,
        borderRadius: 2,
        bgcolor: color,
        boxShadow: 3,
        ...sx,
      }}
    />
  );
}

// 데모 카드: 제목 · 설명 · 무대(stage) · 조작 버튼
function DemoCard({ title, description, stageRef, children, actions }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Typography variant="subtitle1" fontWeight={600}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {description}
      </Typography>
      <Box
        ref={stageRef}
        sx={{
          flexGrow: 1,
          minHeight: 150,
          borderRadius: 1,
          bgcolor: 'background.default',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          mb: 2,
        }}
      >
        {children}
      </Box>
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
        {actions}
      </Stack>
    </Paper>
  );
}

// Animation 섹션 — MUI Fade/Grow/Slide 트랜지션 + CSS 키프레임 애니메이션
export default function AnimationSection() {
  const [fadeIn, setFadeIn] = useState(true);
  const [growIn, setGrowIn] = useState(true);
  const [slideIn, setSlideIn] = useState(true);
  const [slideStage, setSlideStage] = useState(null);
  const [cssAnim, setCssAnim] = useState({ name: null, run: 0 });
  const [comboIn, setComboIn] = useState(false);

  const toggleLabel = (shown) => (shown ? '숨기기' : '보이기');

  // 같은 애니메이션을 다시 눌러도 재생되도록 key(run)를 바꿔 요소를 새로 마운트합니다.
  const playCss = (name) => setCssAnim((prev) => ({ name, run: prev.run + 1 }));

  return (
    <Grid container spacing={2}>
      {/* 1. MUI Fade */}
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <DemoCard
          title="Fade"
          description="투명도가 서서히 바뀌며 나타나고 사라집니다."
          actions={
            <Button variant="contained" onClick={() => setFadeIn((v) => !v)}>
              {toggleLabel(fadeIn)}
            </Button>
          }
        >
          <Fade in={fadeIn} timeout={600}>
            <Box>
              <Shape />
            </Box>
          </Fade>
        </DemoCard>
      </Grid>

      {/* 2. MUI Grow */}
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <DemoCard
          title="Grow"
          description="크기와 투명도가 함께 커지며 나타납니다."
          actions={
            <Button variant="contained" color="secondary" onClick={() => setGrowIn((v) => !v)}>
              {toggleLabel(growIn)}
            </Button>
          }
        >
          <Grow in={growIn} timeout={600}>
            <Box>
              <Shape color="secondary.main" />
            </Box>
          </Grow>
        </DemoCard>
      </Grid>

      {/* 3. MUI Slide (무대 영역 안에서 아래→위로 슬라이드) */}
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <DemoCard
          title="Slide"
          description="무대 바깥에서 미끄러지듯 들어오고 나갑니다."
          stageRef={setSlideStage}
          actions={
            <Button variant="contained" color="success" onClick={() => setSlideIn((v) => !v)}>
              {toggleLabel(slideIn)}
            </Button>
          }
        >
          <Slide in={slideIn} direction="up" container={slideStage} timeout={500}>
            <Box>
              <Shape color="success.main" />
            </Box>
          </Slide>
        </DemoCard>
      </Grid>

      {/* 4. CSS 키프레임 애니메이션 */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <DemoCard
          title="CSS 키프레임"
          description="버튼을 누를 때마다 CSS @keyframes 애니메이션이 한 번 재생됩니다."
          actions={Object.entries(CSS_ANIMATIONS).map(([name, { label }]) => (
            <Button
              key={name}
              variant={cssAnim.name === name ? 'contained' : 'outlined'}
              color="warning"
              onClick={() => playCss(name)}
            >
              {label}
            </Button>
          ))}
        >
          <Shape
            key={cssAnim.run}
            color="warning.main"
            sx={{
              animation: cssAnim.name ? CSS_ANIMATIONS[cssAnim.name].value : 'none',
              ...reducedMotion,
            }}
          />
        </DemoCard>
      </Grid>

      {/* 5. MUI 트랜지션 + CSS 애니메이션 조합 */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <DemoCard
          title="조합: Grow + CSS Pulse"
          description="MUI Grow로 등장한 뒤, CSS pulse 애니메이션이 계속 반복됩니다."
          actions={
            <Button variant="contained" onClick={() => setComboIn((v) => !v)}>
              {comboIn ? '숨기기' : '재생'}
            </Button>
          }
        >
          <Grow in={comboIn} timeout={700} style={{ transformOrigin: 'center' }}>
            {/* Grow는 바깥 Box의 transform을, pulse는 안쪽 도형의 transform을 제어해 서로 충돌하지 않습니다. */}
            <Box>
              <Shape
                sx={{
                  borderRadius: '50%',
                  animation: comboIn ? `${pulse} 1.4s ease-in-out 0.7s infinite` : 'none',
                  ...reducedMotion,
                }}
              />
            </Box>
          </Grow>
        </DemoCard>
      </Grid>
    </Grid>
  );
}
