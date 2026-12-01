import { useState } from 'react';
import { useSwipeable } from 'react-swipeable';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

// 외부 이미지 없이 쓰기 위한 그라디언트 SVG 슬라이드 이미지
const slideImage = (from, to, text) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600" viewBox="0 0 1200 600">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
      </linearGradient></defs>
      <rect width="1200" height="600" fill="url(#g)"/>
      <text x="600" y="320" font-family="Roboto, sans-serif" font-size="88" font-weight="700"
        fill="#ffffff" text-anchor="middle">${text}</text>
    </svg>`,
  )}`;

const SLIDES = [
  { id: 1, title: 'Sunrise', image: slideImage('#ff9800', '#f44336', 'Sunrise') },
  { id: 2, title: 'Ocean', image: slideImage('#1976d2', '#00bcd4', 'Ocean') },
  { id: 3, title: 'Forest', image: slideImage('#2e7d32', '#8bc34a', 'Forest') },
  { id: 4, title: 'Twilight', image: slideImage('#673ab7', '#e91e63', 'Twilight') },
  { id: 5, title: 'Night', image: slideImage('#263238', '#3f51b5', 'Night') },
];

const SWIPE_THRESHOLD = 60; // 이 거리(px) 이상 밀어야 슬라이드가 넘어갑니다.
const FLICK_VELOCITY = 0.5; // 짧아도 이 속도 이상으로 튕기면 넘어갑니다.

const GESTURE_TEXT = {
  left: '← 왼쪽 스와이프 감지 (다음 슬라이드)',
  right: '→ 오른쪽 스와이프 감지 (이전 슬라이드)',
  edge: '더 이상 넘길 슬라이드가 없습니다.',
  short: '스와이프 거리가 짧아 제자리로 돌아왔습니다.',
};

// Swipe 섹션 — react-swipeable로 터치/마우스 스와이프 이미지 슬라이더
export default function SwipeSection() {
  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [gesture, setGesture] = useState(null);

  const isFirst = index === 0;
  const isLast = index === SLIDES.length - 1;

  const goTo = (next) => setIndex(Math.max(0, Math.min(SLIDES.length - 1, next)));

  const isRealSwipe = ({ absX, velocity }) => absX > SWIPE_THRESHOLD || velocity > FLICK_VELOCITY;

  const handlers = useSwipeable({
    onSwiping: ({ dir, deltaX }) => {
      if (dir !== 'Left' && dir !== 'Right') return;
      setDragging(true);
      // 첫/마지막 슬라이드에서 바깥으로 끌면 저항감을 줍니다.
      const atEdge = (deltaX > 0 && isFirst) || (deltaX < 0 && isLast);
      setDragX(atEdge ? deltaX * 0.3 : deltaX);
    },
    onSwipedLeft: (event) => {
      if (!isRealSwipe(event)) return setGesture('short');
      if (isLast) return setGesture('edge');
      setGesture('left');
      goTo(index + 1);
    },
    onSwipedRight: (event) => {
      if (!isRealSwipe(event)) return setGesture('short');
      if (isFirst) return setGesture('edge');
      setGesture('right');
      goTo(index - 1);
    },
    onSwiped: () => {
      setDragging(false);
      setDragX(0);
    },
    trackMouse: true, // 마우스 드래그도 스와이프로 인식
    preventScrollOnSwipe: true, // 가로 스와이프 중에는 페이지 스크롤 방지
  });

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') goTo(index - 1);
    if (event.key === 'ArrowRight') goTo(index + 1);
  };

  return (
    <Stack spacing={2}>
      <Box sx={{ position: 'relative' }}>
        {/* 스와이프 영역 */}
        <Box
          {...handlers}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="이미지 슬라이더 (좌우 방향키로도 이동 가능)"
          onKeyDown={handleKeyDown}
          sx={{
            overflow: 'hidden',
            borderRadius: 2,
            cursor: dragging ? 'grabbing' : 'grab',
            userSelect: 'none',
            touchAction: 'pan-y', // 세로 스크롤은 브라우저에 맡깁니다.
            '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              transform: `translateX(calc(${-index * 100}% + ${dragX}px))`,
              transition: dragging ? 'none' : 'transform 0.35s ease',
              '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
            }}
          >
            {SLIDES.map((slide, i) => (
              <Box
                key={slide.id}
                component="img"
                src={slide.image}
                alt={slide.title}
                draggable={false}
                aria-hidden={i !== index}
                sx={{ flex: '0 0 100%', width: '100%', aspectRatio: '2 / 1', display: 'block' }}
              />
            ))}
          </Box>
        </Box>

        {/* 이전/다음 버튼 */}
        {[
          { label: '이전 슬라이드', icon: ChevronLeftIcon, side: 'left', disabled: isFirst, step: -1 },
          { label: '다음 슬라이드', icon: ChevronRightIcon, side: 'right', disabled: isLast, step: 1 },
        ].map(({ label, icon: Icon, side, disabled, step }) => (
          <IconButton
            key={side}
            aria-label={label}
            disabled={disabled}
            onClick={() => goTo(index + step)}
            sx={{
              position: 'absolute',
              top: '50%',
              [side]: 8,
              transform: 'translateY(-50%)',
              bgcolor: 'rgba(255, 255, 255, 0.85)',
              boxShadow: 2,
              '&:hover': { bgcolor: '#fff' },
              '&.Mui-disabled': { bgcolor: 'rgba(255, 255, 255, 0.4)' },
            }}
          >
            <Icon />
          </IconButton>
        ))}

        {/* 현재 인덱스 */}
        <Chip
          label={`${index + 1} / ${SLIDES.length}`}
          size="small"
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            bgcolor: 'rgba(0, 0, 0, 0.55)',
            color: '#fff',
            fontWeight: 600,
          }}
        />
      </Box>

      {/* 점 인디케이터 + 정보 */}
      <Stack direction="row" justifyContent="center" spacing={1}>
        {SLIDES.map((slide, i) => (
          <ButtonBase
            key={slide.id}
            aria-label={`${i + 1}번 슬라이드로 이동`}
            aria-current={i === index}
            onClick={() => goTo(i)}
            sx={{
              width: i === index ? 24 : 10,
              height: 10,
              borderRadius: 5,
              bgcolor: i === index ? 'primary.main' : 'action.disabled',
              transition: 'width 0.3s, background-color 0.3s',
            }}
          />
        ))}
      </Stack>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={0.5}
      >
        <Typography variant="body2">
          현재 슬라이드: <strong>{index + 1}번 · {SLIDES[index].title}</strong> (index: {index})
        </Typography>
        <Typography variant="body2" color={gesture ? 'text.secondary' : 'text.disabled'}>
          {gesture ? GESTURE_TEXT[gesture] : '이미지를 좌우로 밀어 보세요.'}
        </Typography>
      </Stack>
    </Stack>
  );
}
