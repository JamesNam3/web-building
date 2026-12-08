import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme'

/** 빈 줄로 구분된 본문을 문단으로 나눠 그린다. 첫 문단은 리드 문장으로 조금 크게 */
export default function Paragraphs({ text, lead = false, limit }: { text: string; lead?: boolean; limit?: number }) {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, limit)
  if (!paragraphs.length) return null
  return (
    <Box sx={{ maxWidth: 720, display: 'grid', gap: 2.25 }}>
      {paragraphs.map((p, i) => (
        <Typography
          key={i}
          sx={{
            color: lead && i === 0 ? tokens.ink : tokens.ink2,
            fontSize: lead && i === 0 ? { xs: 18, md: 19 } : 17,
            fontWeight: lead && i === 0 ? 500 : 400,
            lineHeight: 1.8,
            whiteSpace: 'pre-line',
          }}
        >
          {p}
        </Typography>
      ))}
    </Box>
  )
}
