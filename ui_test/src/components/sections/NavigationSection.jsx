import { useState } from 'react';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import MenuIcon from '@mui/icons-material/Menu';

const MENUS = ['홈', '소개', '서비스', '연락처'];

// Navigation 섹션 — AppBar + Toolbar, 데스크톱 메뉴 / 모바일 햄버거 메뉴
export default function NavigationSection() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '' });

  const handleMenuClick = (menu) => {
    setAnchorEl(null);
    setToast({ open: true, message: `'${menu}' 메뉴를 클릭했습니다.` });
  };

  const handleToastClose = (_event, reason) => {
    if (reason === 'clickaway') return;
    setToast((prev) => ({ ...prev, open: false }));
  };

  return (
    <Box>
      <AppBar position="static" sx={{ borderRadius: 1 }}>
        <Toolbar>
          <Typography variant="h6" component="div" fontWeight={700} sx={{ flexGrow: 1 }}>
            MySite
          </Typography>

          {/* 데스크톱(md 이상): 가로 메뉴 */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            {MENUS.map((menu) => (
              <Button key={menu} color="inherit" onClick={() => handleMenuClick(menu)}>
                {menu}
              </Button>
            ))}
          </Box>

          {/* 모바일(md 미만): 햄버거 메뉴 */}
          <IconButton
            color="inherit"
            edge="end"
            aria-label="메뉴 열기"
            aria-controls={anchorEl ? 'nav-mobile-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={anchorEl ? 'true' : undefined}
            onClick={(event) => setAnchorEl(event.currentTarget)}
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Menu
            id="nav-mobile-menu"
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            {MENUS.map((menu) => (
              <MenuItem key={menu} onClick={() => handleMenuClick(menu)} sx={{ minWidth: 160 }}>
                {menu}
              </MenuItem>
            ))}
          </Menu>
        </Toolbar>
      </AppBar>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        화면 너비를 900px 미만으로 줄이면 메뉴가 햄버거 아이콘으로 바뀝니다.
      </Typography>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={handleToastClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleToastClose} severity="info" variant="filled" sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
