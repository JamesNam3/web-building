import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Fab from '@mui/material/Fab';
import Zoom from '@mui/material/Zoom';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

const SHOW_TOP_BUTTON_AFTER = 100; // 이 거리(px) 이상 스크롤하면 Top 버튼 표시

const CONTENTS = Array.from({ length: 40 }, (_, i) => ({
  id: i + 1,
  title: `콘텐츠 항목 ${i + 1}`,
  description: `스크롤 동작을 확인하기 위한 ${i + 1}번째 항목입니다.`,
}));

// Scroll 섹션 — 고정 높이 스크롤 컨테이너, 스크롤 위치에 따라 Top 버튼 표시
export default function ScrollSection() {
  const containerRef = useRef(null);
  const [scroll, setScroll] = useState({ top: 0, progress: 0 });

  const handleScroll = (event) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    const maxScroll = scrollHeight - clientHeight;
    setScroll({
      top: Math.round(scrollTop),
      progress: maxScroll > 0 ? Math.round((scrollTop / maxScroll) * 100) : 0,
    });
  };

  const handleScrollTop = () => {
    containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="body2" color="text.secondary">
          스크롤 위치: {scroll.top}px
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {scroll.progress}%
        </Typography>
      </Stack>
      <LinearProgress variant="determinate" value={scroll.progress} sx={{ borderRadius: 1 }} />

      {/* Top 버튼을 컨테이너 위에 띄우기 위한 relative 래퍼 */}
      <Box sx={{ position: 'relative' }}>
        <Paper
          ref={containerRef}
          variant="outlined"
          onScroll={handleScroll}
          tabIndex={0}
          aria-label="스크롤 가능한 콘텐츠 목록"
          sx={{ height: 300, overflowY: 'auto', bgcolor: 'background.default' }}
        >
          <List disablePadding>
            {CONTENTS.map((item, index) => (
              <Box key={item.id}>
                {index > 0 && <Divider component="li" />}
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'primary.main', fontSize: 14 }}>{item.id}</Avatar>
                  </ListItemAvatar>
                  <ListItemText primary={item.title} secondary={item.description} />
                </ListItem>
              </Box>
            ))}
          </List>
        </Paper>

        <Zoom in={scroll.top > SHOW_TOP_BUTTON_AFTER}>
          <Fab
            color="primary"
            size="small"
            aria-label="맨 위로 이동"
            onClick={handleScrollTop}
            sx={{ position: 'absolute', right: 16, bottom: 16 }}
          >
            <KeyboardArrowUpIcon />
          </Fab>
        </Zoom>
      </Box>
    </Stack>
  );
}
