import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Skeleton from '@mui/material/Skeleton'

/** 서버에서 처음 불러오는 동안 (캐시가 없을 때만) */
export default function HomeSkeleton() {
  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 6, md: 11 } }} aria-busy="true" aria-label={tr('불러오는 중', 'Loading')}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0,1fr) 360px' }, gap: 7 }}>
        <Box>
          <Skeleton width={260} height={22} />
          <Skeleton variant="text" sx={{ fontSize: 52, mt: 2 }} />
          <Skeleton variant="text" sx={{ fontSize: 52, width: '70%' }} />
          <Skeleton variant="text" sx={{ fontSize: 18, mt: 2 }} />
          <Skeleton variant="text" sx={{ fontSize: 18, width: '80%' }} />
          <Box sx={{ display: 'flex', gap: 1, mt: 3 }}>
            {[120, 140, 110, 160].map((w) => (
              <Skeleton key={w} variant="rounded" width={w} height={32} />
            ))}
          </Box>
        </Box>
        <Skeleton variant="rounded" height={340} sx={{ borderRadius: 4 }} />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2, mt: 9 }}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} variant="rounded" height={96} />
        ))}
      </Box>
    </Container>
  )
}
