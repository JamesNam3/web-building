import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

const MARKS = [0, 25, 50, 75, 100].map((value) => ({ value, label: `${value}` }));

// Slider 섹션 — 0~100 범위, marks 구간 표시, 현재 값 실시간 표시
export default function SliderSection() {
  const [value, setValue] = useState(50);

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={{ xs: 2, sm: 4 }}
      alignItems={{ xs: 'stretch', sm: 'center' }}
    >
      <Box sx={{ flex: 2, px: 1 }}>
        <Typography id="slider-volume-label" variant="body2" color="text.secondary" gutterBottom>
          볼륨
        </Typography>
        <Slider
          aria-labelledby="slider-volume-label"
          value={value}
          onChange={(_event, newValue) => setValue(newValue)}
          min={0}
          max={100}
          step={1}
          marks={MARKS}
          valueLabelDisplay="auto"
        />
      </Box>

      <Paper
        variant="outlined"
        sx={{ flex: 1, px: 2, py: 1.5, bgcolor: 'background.default', minHeight: 56 }}
      >
        <Typography variant="caption" color="text.secondary" component="div">
          현재 값
        </Typography>
        <Typography variant="h6" component="div">
          {value} / 100
        </Typography>
      </Paper>
    </Stack>
  );
}
