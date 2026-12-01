import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import NotificationsIcon from '@mui/icons-material/Notifications';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlineOutlined';
import LogoutIcon from '@mui/icons-material/Logout';

const MENU_ITEMS = [
  { id: 'profile', label: '프로필', icon: PersonIcon },
  { id: 'settings', label: '설정', icon: SettingsIcon },
  { id: 'notifications', label: '알림', icon: NotificationsIcon },
  { id: 'bookmarks', label: '북마크', icon: BookmarkIcon },
  { id: 'help', label: '도움말', icon: HelpOutlineIcon },
  { id: 'logout', label: '로그아웃', icon: LogoutIcon, danger: true, divider: true },
];

// Menu 섹션 — 버튼 클릭 시 아이콘 메뉴 열기, 선택된 메뉴 표시
export default function MenuSection() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const open = Boolean(anchorEl);
  const selected = MENU_ITEMS.find((item) => item.id === selectedId);

  const handleSelect = (id) => {
    setSelectedId(id);
    setAnchorEl(null);
  };

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      alignItems={{ xs: 'stretch', sm: 'center' }}
    >
      <Button
        id="menu-demo-button"
        variant="contained"
        endIcon={<KeyboardArrowDownIcon />}
        aria-controls={open ? 'menu-demo' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{ flexShrink: 0 }}
      >
        메뉴 열기
      </Button>

      <Menu
        id="menu-demo"
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        slotProps={{ list: { 'aria-labelledby': 'menu-demo-button' }, paper: { sx: { minWidth: 200 } } }}
      >
        {MENU_ITEMS.flatMap(({ id, label, icon: Icon, danger, divider }) => [
          divider && <Divider key={`${id}-divider`} />,
          <MenuItem
            key={id}
            selected={id === selectedId}
            onClick={() => handleSelect(id)}
            sx={danger ? { color: 'error.main' } : undefined}
          >
            <ListItemIcon sx={danger ? { color: 'error.main' } : undefined}>
              <Icon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{label}</ListItemText>
          </MenuItem>,
        ]).filter(Boolean)}
      </Menu>

      <Paper
        variant="outlined"
        sx={{
          flex: 1,
          px: 2,
          py: 1.5,
          bgcolor: 'background.default',
          minHeight: 56,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        {selected && <selected.icon color={selected.danger ? 'error' : 'primary'} />}
        <div>
          <Typography variant="caption" color="text.secondary" component="div">
            선택된 메뉴
          </Typography>
          <Typography variant="body1" color={selected ? 'text.primary' : 'text.disabled'}>
            {selected ? selected.label : '아직 선택한 메뉴가 없습니다.'}
          </Typography>
        </div>
      </Paper>
    </Stack>
  );
}
