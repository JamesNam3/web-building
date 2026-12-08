import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Snackbar from '@mui/material/Snackbar'
import Tooltip from '@mui/material/Tooltip'
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded'
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded'
import LinkedInIcon from '@mui/icons-material/LinkedIn'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import { useState } from 'react'
import type { BasicInfo } from '../../data/types'
import { isHttpUrl, isValidEmail } from '../../lib/image'
import { tokens } from '../../theme'

/** 이메일(바로 쓰기 + 복사)과 LinkedIn 링크. 이메일 도메인이 없으면 비활성 안내 */
export default function ContactActions({ info, size = 'medium' }: { info: BasicInfo; size?: 'small' | 'medium' }) {
  const [toast, setToast] = useState('')
  const email = info.email.trim()
  const hasEmail = isValidEmail(email)
  const hasLinkedIn = isHttpUrl(info.linkedin)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setToast('이메일 주소를 복사했어요')
    } catch {
      setToast('복사하지 못했어요. 주소를 직접 선택해 주세요')
    }
  }

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
      {hasEmail ? (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', border: `1px solid ${tokens.lineStrong}`, borderRadius: 999 }}>
          <Button
            href={`mailto:${email}`}
            size={size}
            startIcon={<MailOutlineRoundedIcon />}
            sx={{ color: tokens.ink, fontFamily: tokens.mono, fontWeight: 500, fontSize: 14, borderRadius: '999px 0 0 999px', pl: 2 }}
          >
            {email}
          </Button>
          <Tooltip title="주소 복사">
            <IconButton aria-label="이메일 주소 복사" onClick={copy} size="small" sx={{ borderLeft: `1px solid ${tokens.line}`, borderRadius: '0 999px 999px 0', pl: 1.25, pr: 1.75, alignSelf: 'stretch' }}>
              <ContentCopyRoundedIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        </Box>
      ) : (
        <Tooltip title="이메일 도메인은 곧 공개됩니다. 지금은 LinkedIn으로 연락해 주세요.">
          {/* 비활성 버튼에도 Tooltip 이 뜨도록 span 으로 감싼다 */}
          <span tabIndex={0} aria-label="이메일 주소 준비 중">
            <Button
              disabled
              size={size}
              variant="outlined"
              startIcon={<MailOutlineRoundedIcon />}
              sx={{ fontFamily: tokens.mono, fontWeight: 500, fontSize: 14 }}
            >
              {info.emailUser}@ · 준비 중
            </Button>
          </span>
        </Tooltip>
      )}
      {hasLinkedIn && (
        <Button
          href={info.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          size={size}
          variant="contained"
          startIcon={<LinkedInIcon />}
          endIcon={<NorthEastRoundedIcon sx={{ fontSize: '16px !important' }} />}
        >
          LinkedIn
        </Button>
      )}
      <Snackbar
        open={!!toast}
        autoHideDuration={2400}
        onClose={() => setToast('')}
        message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  )
}
