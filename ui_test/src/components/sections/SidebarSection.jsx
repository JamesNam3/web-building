import { useRef, useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import IconButton from '@mui/material/IconButton';
import Divider from '@mui/material/Divider';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';

const DRAWER_WIDTH = 280;

// 페이지에 렌더링된 섹션(SectionWrapper의 <section id>)을 읽어 네비게이션 링크를 만듭니다.
const readPageSections = () =>
  Array.from(document.querySelectorAll('section.section[id]')).map((el, i) => ({
    id: el.id,
    title: el.querySelector('h2')?.textContent ?? el.id,
    index: i + 1,
  }));

// Sidebar 섹션 — Drawer 토글, 왼쪽/오른쪽 위치 선택, 섹션 네비게이션 링크
export default function SidebarSection() {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState('left');
  const [links, setLinks] = useState([]);
  const pendingTarget = useRef(null);

  const handleOpen = () => {
    setLinks(readPageSections());
    setOpen(true);
  };

  const handleLinkClick = (id) => (event) => {
    // 사이드바가 열려 있는 동안은 페이지 스크롤이 잠겨 있으므로,
    // 닫힌 뒤(onExited)에 해당 섹션으로 이동합니다.
    event.preventDefault();
    pendingTarget.current = id;
    setOpen(false);
  };

  const handleExited = () => {
    const id = pendingTarget.current;
    pendingTarget.current = null;
    if (!id) return;
    // 닫힐 때 토글 버튼으로 포커스가 돌아간 뒤에 스크롤해야 위치가 유지됩니다.
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', `#${id}`);
    });
  };

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      alignItems={{ xs: 'stretch', sm: 'center' }}
    >
      <Button
        variant="contained"
        startIcon={<MenuIcon />}
        onClick={handleOpen}
        aria-controls={open ? 'sidebar-demo' : undefined}
        aria-expanded={open}
      >
        사이드바 열기
      </Button>

      <Stack direction="row" spacing={1} alignItems="center">
        <Typography variant="body2" color="text.secondary">
          위치
        </Typography>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={anchor}
          onChange={(_event, value) => value && setAnchor(value)}
          aria-label="사이드바 위치"
        >
          <ToggleButton value="left">왼쪽</ToggleButton>
          <ToggleButton value="right">오른쪽</ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Drawer
        id="sidebar-demo"
        anchor={anchor}
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{
          paper: { sx: { width: DRAWER_WIDTH, maxWidth: '85vw' } },
          transition: { onExited: handleExited },
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1.5 }}>
          <Typography variant="h6" fontWeight={700}>
            UI Test
          </Typography>
          <IconButton aria-label="사이드바 닫기" onClick={() => setOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <Divider />

        <Box component="nav" aria-label="페이지 섹션" sx={{ overflowY: 'auto' }}>
          <List
            subheader={
              <ListSubheader component="div" sx={{ lineHeight: '40px' }}>
                페이지 섹션 ({links.length})
              </ListSubheader>
            }
          >
            {links.map((link) => (
              <ListItem key={link.id} disablePadding>
                <ListItemButton component="a" href={`#${link.id}`} onClick={handleLinkClick(link.id)}>
                  <Typography
                    variant="caption"
                    color="primary"
                    fontWeight={600}
                    sx={{ width: 28, flexShrink: 0 }}
                  >
                    {String(link.index).padStart(2, '0')}
                  </Typography>
                  <ListItemText primary={link.title} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </Stack>
  );
}
