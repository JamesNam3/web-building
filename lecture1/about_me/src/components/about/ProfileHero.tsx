import { plainText } from '../fx/RiseText'
import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { useState } from 'react'
import { useAboutMe } from '../../context/AboutMeContext'
import { tokens } from '../../theme'
import BasicInfoEditor from '../edit/BasicInfoEditor'
import PhotoDialog from '../edit/PhotoDialog'
import Reveal from '../common/Reveal'
import ContactActions from './ContactActions'
import MetricStrip from './MetricStrip'
import TiltAvatar from './TiltAvatar'

export function initialsOf(englishName: string, name: string) {
  const parts = englishName.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return name.slice(0, 1)
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '96px minmax(0, 1fr)' },
        gap: { xs: 0.5, sm: 2 },
        py: 1.5,
        borderTop: `1px solid ${tokens.line}`,
      }}
    >
      <Typography component="dt" className="mono" sx={{ fontSize: 12, letterSpacing: '0.06em', textTransform: 'uppercase', color: tokens.muted, pt: 0.4 }}>
        {label}
      </Typography>
      <Box component="dd" sx={{ m: 0, minWidth: 0, color: tokens.ink, fontSize: 15.5, lineHeight: 1.65 }}>
        {children}
      </Box>
    </Box>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: 0.25 }}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </Box>
  )
}

/** About Me 상단 프로필 카드 */
export default function ProfileHero() {
  const { data, editMode } = useAboutMe()
  const info = data.basicInfo
  const [photoOpen, setPhotoOpen] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)

  return (
    <Box component="section" aria-labelledby="profile-name" sx={{ position: 'relative' }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '232px minmax(0, 1fr)' },
          gap: { xs: 4, md: 7 },
          alignItems: 'start',
        }}
      >
        <Reveal>
          <TiltAvatar
            src={info.photo}
            name={info.name}
            initials={initialsOf(info.englishName, info.name)}
            overlay={
              editMode && (
                <Tooltip title="프로필 사진 변경">
                  <IconButton
                    aria-label="프로필 사진 변경"
                    onClick={() => setPhotoOpen(true)}
                    sx={{
                      position: 'absolute',
                      right: -6,
                      bottom: -6,
                      bgcolor: tokens.accent,
                      color: tokens.ink,
                      border: `3px solid ${tokens.bg}`,
                      '&:hover': { bgcolor: '#ff8457' },
                    }}
                  >
                    <PhotoCameraOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )
            }
          />
        </Reveal>

        <Box sx={{ minWidth: 0 }}>
          <Reveal delay={0.05}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
              <Typography className="mono" sx={{ fontSize: 12.5, letterSpacing: '0.08em', color: tokens.muted, textTransform: 'uppercase' }}>
                About Me · {info.experience}
              </Typography>
              {editMode && (
                <Button size="small" variant="outlined" startIcon={<EditOutlinedIcon />} onClick={() => setInfoOpen(true)}>
                  기본 정보 편집
                </Button>
              )}
            </Box>
            <Typography id="profile-name" component="h1" sx={{ fontSize: { xs: 40, md: 56 }, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.05, mt: 1.5 }}>
              {info.name}
              <Box component="span" className="mono" sx={{ fontSize: { xs: 18, md: 22 }, fontWeight: 500, color: tokens.muted, ml: 1.5, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
                {info.englishName}
              </Box>
            </Typography>
            <Typography sx={{ fontSize: { xs: 21, md: 26 }, fontWeight: 600, letterSpacing: '-0.025em', lineHeight: 1.45, mt: 2, maxWidth: 680, color: tokens.navy }}>
              {plainText(info.tagline)}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 2.5 }} aria-label={tr('직무', 'Roles')}>
              {info.roles.map((r, i) => (
                <Chip
                  key={r}
                  label={r}
                  size="small"
                  variant="outlined"
                  sx={{
                    fontFamily: tokens.mono,
                    fontSize: 12.5,
                    borderColor: i === 0 ? tokens.navy : tokens.lineStrong,
                    bgcolor: i === 0 ? tokens.navy : 'transparent',
                    color: i === 0 ? '#fff' : tokens.navy,
                  }}
                />
              ))}
            </Box>
          </Reveal>

          <Reveal delay={0.1}>
            <Box component="dl" sx={{ m: 0, mt: 4 }}>
              <InfoRow label={tr('학력', 'Education')}>
                <Bullets items={info.education} />
              </InfoRow>
              <InfoRow label={tr('연구 분야', 'Research areas')}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                  {info.researchAreas.map((a) => (
                    <Chip key={a} label={a} size="small" sx={{ bgcolor: tokens.surfaceSunken, fontFamily: tokens.mono, fontSize: 12 }} />
                  ))}
                </Box>
              </InfoRow>
              <InfoRow label={tr('전문 자격', 'Credentials')}>
                <Bullets items={info.qualifications} />
              </InfoRow>
              <InfoRow label={tr('소속·활동', 'Affiliations')}>
                <Bullets items={info.affiliations} />
              </InfoRow>
              <InfoRow label={tr('연락처', 'Contact')}>
                <ContactActions info={info} size="small" />
              </InfoRow>
            </Box>
          </Reveal>
        </Box>
      </Box>

      <Box sx={{ mt: { xs: 5, md: 7 } }}>
        <Reveal delay={0.1}>
          <MetricStrip metrics={info.metrics} />
        </Reveal>
      </Box>

      {editMode && (
        <>
          <PhotoDialog open={photoOpen} onClose={() => setPhotoOpen(false)} />
          <BasicInfoEditor open={infoOpen} onClose={() => setInfoOpen(false)} />
        </>
      )}
    </Box>
  )
}
