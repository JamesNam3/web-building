import { useState } from 'react';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import { alpha } from '@mui/material/styles';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

const ZONES = [
  { id: 'todo', title: '할 일', color: 'primary' },
  { id: 'doing', title: '진행 중', color: 'secondary' },
  { id: 'done', title: '완료', color: 'success' },
];

const INITIAL_ITEMS = [
  { id: 'item-1', label: '기획서 작성', zone: 'todo' },
  { id: 'item-2', label: '와이어프레임 제작', zone: 'todo' },
  { id: 'item-3', label: '컴포넌트 개발', zone: 'todo' },
  { id: 'item-4', label: '디자인 리뷰', zone: 'doing' },
  { id: 'item-5', label: '프로젝트 세팅', zone: 'done' },
];

// Drag & Drop 섹션 — HTML5 Drag and Drop API로 아이템을 영역 간 이동
export default function DragDropSection() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [draggingId, setDraggingId] = useState(null);
  const [overZone, setOverZone] = useState(null);

  const handleDragStart = (id) => (event) => {
    event.dataTransfer.setData('text/plain', id);
    event.dataTransfer.effectAllowed = 'move';
    setDraggingId(id);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setOverZone(null);
  };

  const handleDragOver = (zoneId) => (event) => {
    event.preventDefault(); // 기본 동작을 막아야 drop 이벤트가 발생합니다.
    event.dataTransfer.dropEffect = 'move';
    if (overZone !== zoneId) setOverZone(zoneId);
  };

  const handleDragLeave = (zoneId) => (event) => {
    // 영역 안의 자식 요소로 이동할 때는 하이라이트를 유지합니다.
    if (event.currentTarget.contains(event.relatedTarget)) return;
    if (overZone === zoneId) setOverZone(null);
  };

  const handleDrop = (zoneId) => (event) => {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain');
    // 이동한 아이템을 대상 영역의 맨 아래로 보냅니다.
    setItems((prev) => {
      const moved = prev.find((item) => item.id === id);
      if (!moved) return prev;
      return [...prev.filter((item) => item.id !== id), { ...moved, zone: zoneId }];
    });
    setDraggingId(null);
    setOverZone(null);
  };

  return (
    <Grid container spacing={2}>
      {ZONES.map((zone) => {
        const zoneItems = items.filter((item) => item.zone === zone.id);
        const isOver = overZone === zone.id;

        return (
          <Grid key={zone.id} size={{ xs: 12, md: 4 }}>
            <Paper
              variant="outlined"
              onDragOver={handleDragOver(zone.id)}
              onDragLeave={handleDragLeave(zone.id)}
              onDrop={handleDrop(zone.id)}
              sx={(theme) => ({
                p: 2,
                height: '100%',
                minHeight: 220,
                borderWidth: 2,
                borderStyle: isOver ? 'dashed' : 'solid',
                borderColor: isOver ? theme.palette[zone.color].main : theme.palette.divider,
                bgcolor: isOver
                  ? alpha(theme.palette[zone.color].main, 0.08)
                  : theme.palette.background.default,
                transition: theme.transitions.create(['background-color', 'border-color']),
              })}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Typography variant="subtitle1" fontWeight={600}>
                  {zone.title}
                </Typography>
                <Chip label={zoneItems.length} color={zone.color} size="small" />
              </Stack>

              <Stack spacing={1}>
                {zoneItems.map((item) => {
                  const isDragging = draggingId === item.id;
                  return (
                    <Paper
                      key={item.id}
                      draggable
                      onDragStart={handleDragStart(item.id)}
                      onDragEnd={handleDragEnd}
                      elevation={isDragging ? 0 : 1}
                      sx={(theme) => ({
                        px: 1.5,
                        py: 1.25,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'grab',
                        userSelect: 'none',
                        opacity: isDragging ? 0.4 : 1,
                        outline: isDragging ? `2px dashed ${theme.palette.text.disabled}` : 'none',
                        transition: theme.transitions.create(['opacity', 'box-shadow', 'transform']),
                        '&:hover': { boxShadow: isDragging ? 0 : 4, transform: 'translateY(-1px)' },
                        '&:active': { cursor: 'grabbing' },
                      })}
                    >
                      <DragIndicatorIcon fontSize="small" color="action" />
                      <Typography variant="body2">{item.label}</Typography>
                    </Paper>
                  );
                })}

                {zoneItems.length === 0 && (
                  <Typography
                    variant="body2"
                    color="text.disabled"
                    sx={{ textAlign: 'center', py: 4 }}
                  >
                    여기로 아이템을 끌어다 놓으세요
                  </Typography>
                )}
              </Stack>
            </Paper>
          </Grid>
        );
      })}
    </Grid>
  );
}
