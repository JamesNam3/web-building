import { useState } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// 외부 이미지 없이 쓰기 위한 그라디언트 SVG 썸네일
const thumbnail = (from, to, text) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300" viewBox="0 0 600 300">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
      </linearGradient></defs>
      <rect width="600" height="300" fill="url(#g)"/>
      <text x="300" y="165" font-family="Roboto, sans-serif" font-size="44" font-weight="700"
        fill="#ffffff" text-anchor="middle">${text}</text>
    </svg>`,
  )}`;

const CARDS = [
  {
    id: 'design',
    title: 'UI 디자인',
    description: '사용자 경험을 고려한 직관적인 인터페이스를 설계합니다.',
    image: thumbnail('#1976d2', '#42a5f5', 'Design'),
  },
  {
    id: 'develop',
    title: '웹 개발',
    description: 'React와 MUI로 반응형 웹 애플리케이션을 개발합니다.',
    image: thumbnail('#9c27b0', '#ce93d8', 'Develop'),
  },
  {
    id: 'deploy',
    title: '배포 및 운영',
    description: '안정적인 배포 파이프라인과 모니터링 환경을 구축합니다.',
    image: thumbnail('#2e7d32', '#81c784', 'Deploy'),
  },
];

// Card 섹션 — CardMedia/CardContent/CardActions, Grid 배치, 호버 시 elevation 효과
export default function CardSection() {
  const [toast, setToast] = useState({ open: false, message: '' });

  const handleToastClose = (_event, reason) => {
    if (reason === 'clickaway') return;
    setToast((prev) => ({ ...prev, open: false }));
  };

  return (
    <>
      <Grid container spacing={3}>
        {CARDS.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card
              elevation={1}
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: (theme) =>
                  theme.transitions.create(['box-shadow', 'transform'], {
                    duration: theme.transitions.duration.short,
                  }),
                '&:hover': { boxShadow: 8, transform: 'translateY(-4px)' },
              }}
            >
              <CardMedia component="img" height="160" image={card.image} alt={card.title} />
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" component="h3" gutterBottom>
                  {card.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {card.description}
                </Typography>
              </CardContent>
              <CardActions sx={{ px: 2, pb: 2 }}>
                <Button
                  size="small"
                  onClick={() => setToast({ open: true, message: `'${card.title}' 자세히 보기` })}
                >
                  자세히 보기
                </Button>
                <Button
                  size="small"
                  color="secondary"
                  onClick={() => setToast({ open: true, message: `'${card.title}' 공유하기` })}
                >
                  공유
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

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
    </>
  );
}
