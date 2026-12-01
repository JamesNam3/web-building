import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';

// 모든 섹션이 공통으로 사용하는 카드형 래퍼
export default function SectionWrapper({ id, index, title, description, children }) {
  return (
    <Paper
      component="section"
      id={id}
      className="section"
      variant="outlined"
      sx={{ p: { xs: 2.5, md: 4 } }}
    >
      <Typography variant="overline" color="primary">
        Section {String(index).padStart(2, '0')}
      </Typography>
      <Typography variant="h5" component="h2" fontWeight={600}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {description}
        </Typography>
      )}
      <Divider sx={{ my: 3 }} />
      <Box>{children}</Box>
    </Paper>
  );
}
