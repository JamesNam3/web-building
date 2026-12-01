import { useState } from 'react';
import Stack from '@mui/material/Stack';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import RadioGroup from '@mui/material/RadioGroup';
import Radio from '@mui/material/Radio';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

const OPTIONS = [
  { value: 'basic', label: 'Basic', description: '개인 사용자용 기본 플랜' },
  { value: 'standard', label: 'Standard', description: '소규모 팀을 위한 표준 플랜' },
  { value: 'premium', label: 'Premium', description: '모든 기능이 포함된 프리미엄 플랜' },
  { value: 'enterprise', label: 'Enterprise', description: '대규모 조직을 위한 맞춤 플랜' },
];

// Radio 섹션 — RadioGroup으로 단일 선택, 선택 옵션 표시
export default function RadioSection() {
  const [selected, setSelected] = useState('basic');
  const selectedOption = OPTIONS.find((option) => option.value === selected);

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      alignItems={{ xs: 'stretch', sm: 'flex-start' }}
    >
      <FormControl sx={{ flex: 1 }}>
        <FormLabel id="radio-plan-label">요금제</FormLabel>
        <RadioGroup
          aria-labelledby="radio-plan-label"
          name="radio-plan"
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
        >
          {OPTIONS.map((option) => (
            <FormControlLabel
              key={option.value}
              value={option.value}
              control={<Radio />}
              label={option.label}
            />
          ))}
        </RadioGroup>
      </FormControl>

      <Paper
        variant="outlined"
        sx={{ flex: 1, px: 2, py: 1.5, bgcolor: 'background.default', minHeight: 56 }}
      >
        <Typography variant="caption" color="text.secondary" component="div">
          선택된 옵션
        </Typography>
        <Typography variant="h6" component="div">
          {selectedOption.label}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {selectedOption.description} (value: "{selectedOption.value}")
        </Typography>
      </Paper>
    </Stack>
  );
}
