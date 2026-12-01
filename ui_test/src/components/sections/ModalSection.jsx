import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';

const RESULT_TEXT = {
  confirm: '확인 버튼으로 닫았습니다.',
  cancel: '취소 버튼으로 닫았습니다.',
  close: '닫기(X) 버튼으로 닫았습니다.',
  backdropClick: '배경을 클릭해서 닫았습니다.',
  escapeKeyDown: 'ESC 키로 닫았습니다.',
};

// Modal 섹션 — Dialog 열기/닫기, 확인·취소·닫기 버튼, 배경 클릭으로 닫기
export default function ModalSection() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState(null);

  const handleClose = (reason) => {
    setOpen(false);
    setResult(reason);
  };

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      alignItems={{ xs: 'stretch', sm: 'center' }}
    >
      <Button variant="contained" onClick={() => setOpen(true)} sx={{ flexShrink: 0 }}>
        모달 열기
      </Button>

      <Paper
        variant="outlined"
        sx={{ flex: 1, px: 2, py: 1.5, bgcolor: 'background.default', minHeight: 56 }}
      >
        <Typography variant="caption" color="text.secondary" component="div">
          마지막 동작
        </Typography>
        <Typography variant="body2" color={result ? 'text.primary' : 'text.disabled'}>
          {result ? RESULT_TEXT[result] : '아직 모달을 열지 않았습니다.'}
        </Typography>
      </Paper>

      <Dialog
        open={open}
        // 배경 클릭(backdropClick)과 ESC 키(escapeKeyDown) 모두 onClose로 전달됩니다.
        onClose={(_event, reason) => handleClose(reason)}
        aria-labelledby="modal-dialog-title"
        aria-describedby="modal-dialog-description"
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle id="modal-dialog-title" sx={{ pr: 6 }}>
          변경 사항 저장
        </DialogTitle>
        <IconButton
          aria-label="닫기"
          onClick={() => handleClose('close')}
          sx={{ position: 'absolute', right: 8, top: 8, color: 'text.secondary' }}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent>
          <DialogContentText id="modal-dialog-description">
            작성 중인 내용을 저장하시겠습니까? 저장하지 않으면 변경 사항이 사라집니다.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => handleClose('cancel')}>취소</Button>
          <Button variant="contained" onClick={() => handleClose('confirm')} autoFocus>
            확인
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
