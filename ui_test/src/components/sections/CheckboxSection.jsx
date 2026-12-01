import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

const ITEMS = [
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'react', label: 'React' },
  { value: 'mui', label: 'MUI' },
];

// Checkbox 섹션 — 다중 선택, 전체 선택/해제, 선택 개수 실시간 표시
export default function CheckboxSection() {
  const [checked, setChecked] = useState([]);

  const allChecked = checked.length === ITEMS.length;
  const someChecked = checked.length > 0 && !allChecked;

  const handleToggleAll = () => {
    setChecked(allChecked ? [] : ITEMS.map((item) => item.value));
  };

  const handleToggle = (value) => () => {
    setChecked((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    );
  };

  const selectedLabels = ITEMS.filter((item) => checked.includes(item.value)).map(
    (item) => item.label,
  );

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      alignItems={{ xs: 'stretch', sm: 'flex-start' }}
    >
      <Box sx={{ flex: 1 }}>
        <FormControlLabel
          label={allChecked ? '전체 해제' : '전체 선택'}
          control={
            <Checkbox
              checked={allChecked}
              indeterminate={someChecked}
              onChange={handleToggleAll}
            />
          }
        />
        <Divider sx={{ my: 1 }} />
        <FormGroup sx={{ pl: 3 }}>
          {ITEMS.map((item) => (
            <FormControlLabel
              key={item.value}
              label={item.label}
              control={
                <Checkbox
                  checked={checked.includes(item.value)}
                  onChange={handleToggle(item.value)}
                />
              }
            />
          ))}
        </FormGroup>
      </Box>

      <Paper
        variant="outlined"
        sx={{ flex: 1, px: 2, py: 1.5, bgcolor: 'background.default', minHeight: 56 }}
      >
        <Typography variant="caption" color="text.secondary" component="div">
          선택된 항목
        </Typography>
        <Typography variant="h6" component="div">
          {checked.length} / {ITEMS.length}개
        </Typography>
        <Typography
          variant="body2"
          color={selectedLabels.length ? 'text.primary' : 'text.disabled'}
        >
          {selectedLabels.length ? selectedLabels.join(', ') : '아직 선택된 항목이 없습니다.'}
        </Typography>
      </Paper>
    </Stack>
  );
}
