import { useState } from 'react';
import Stack from '@mui/material/Stack';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormHelperText from '@mui/material/FormHelperText';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

const OPTIONS = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'angular', label: 'Angular' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'solid', label: 'Solid' },
  { value: 'next', label: 'Next.js' },
];

// Dropdown 섹션 — Select로 옵션 하나 선택, 선택값 실시간 표시
export default function DropdownSection() {
  const [selected, setSelected] = useState('');
  const selectedLabel = OPTIONS.find((option) => option.value === selected)?.label;

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      alignItems={{ xs: 'stretch', sm: 'flex-start' }}
    >
      <FormControl sx={{ flex: 1 }}>
        <InputLabel id="dropdown-framework-label">프레임워크</InputLabel>
        <Select
          labelId="dropdown-framework-label"
          id="dropdown-framework"
          value={selected}
          label="프레임워크"
          onChange={(event) => setSelected(event.target.value)}
        >
          <MenuItem value="">
            <em>선택 안 함</em>
          </MenuItem>
          {OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
        <FormHelperText>사용할 프레임워크를 하나 선택하세요.</FormHelperText>
      </FormControl>

      <Paper
        variant="outlined"
        sx={{ flex: 1, px: 2, py: 1.5, bgcolor: 'background.default', minHeight: 56 }}
      >
        <Typography variant="caption" color="text.secondary" component="div">
          선택된 값
        </Typography>
        <Typography variant="body1" color={selectedLabel ? 'text.primary' : 'text.disabled'}>
          {selectedLabel ? `${selectedLabel} (value: "${selected}")` : '아직 선택된 값이 없습니다.'}
        </Typography>
      </Paper>
    </Stack>
  );
}
