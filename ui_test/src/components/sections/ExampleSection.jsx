import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

// 섹션 템플릿 예시 — 새 섹션을 만들 때 이 파일을 복사해서 사용하세요.
export default function ExampleSection() {
  return (
    <Stack spacing={2}>
      <Typography variant="body1">
        프로젝트 설정이 완료되었습니다. 이 섹션은 예시이며, 실제 UI 섹션을 추가한 뒤 삭제하면 됩니다.
      </Typography>
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
        <Button variant="contained">Contained</Button>
        <Button variant="outlined">Outlined</Button>
        <Button variant="text">Text</Button>
      </Stack>
    </Stack>
  );
}
