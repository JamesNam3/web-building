import { useState } from 'react';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';

const VARIANTS = ['standard', 'outlined', 'filled'];

// Input 섹션 — TextField variant 3종, 입력값 실시간 표시
export default function InputSection() {
  const [values, setValues] = useState({ standard: '', outlined: '', filled: '' });

  const handleChange = (variant) => (event) => {
    setValues((prev) => ({ ...prev, [variant]: event.target.value }));
  };

  return (
    <Stack spacing={3}>
      {VARIANTS.map((variant) => (
        <Stack
          key={variant}
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', sm: 'center' }}
        >
          <TextField
            variant={variant}
            label={`${variant[0].toUpperCase()}${variant.slice(1)}`}
            placeholder={`${variant} 입력란에 입력하세요`}
            value={values[variant]}
            onChange={handleChange(variant)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ flex: 1 }}
          />
          <Paper
            variant="outlined"
            sx={{ flex: 1, px: 2, py: 1.5, bgcolor: 'background.default', minHeight: 48 }}
          >
            <Typography variant="caption" color="text.secondary" component="div">
              입력값 ({values[variant].length}자)
            </Typography>
            <Typography
              variant="body2"
              color={values[variant] ? 'text.primary' : 'text.disabled'}
              sx={{ wordBreak: 'break-all' }}
            >
              {values[variant] || '아직 입력된 값이 없습니다.'}
            </Typography>
          </Paper>
        </Stack>
      ))}
    </Stack>
  );
}
