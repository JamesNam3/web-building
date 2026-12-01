import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const VARIANTS = ['contained', 'outlined', 'text'];
const COLORS = ['primary', 'secondary', 'error'];

// Button 섹션 — variant 3종 × color 3종 조합, 클릭 시 알림창 표시
export default function ButtonSection() {
  const [toast, setToast] = useState({ open: false, message: '', color: 'primary' });

  const handleClick = (variant, color) => {
    setToast({ open: true, message: `${variant} / ${color} 버튼을 클릭했습니다.`, color });
  };

  const handleClose = (_event, reason) => {
    if (reason === 'clickaway') return;
    setToast((prev) => ({ ...prev, open: false }));
  };

  return (
    <Stack spacing={3}>
      {VARIANTS.map((variant) => (
        <Stack key={variant} spacing={1}>
          <Typography variant="subtitle2" color="text.secondary">
            variant="{variant}"
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {COLORS.map((color) => (
              <Button
                key={color}
                variant={variant}
                color={color}
                onClick={() => handleClick(variant, color)}
              >
                {color}
              </Button>
            ))}
          </Stack>
        </Stack>
      ))}

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleClose}
          severity={toast.color === 'error' ? 'error' : 'info'}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
