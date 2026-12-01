// 게시물 이미지: Unsplash API 랜덤 이미지
// VITE_UNSPLASH_ACCESS_KEY 가 없으면 무료 공개 API(dog.ceo / thecatapi)로 대체한다.

const UNSPLASH_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY

export const hasUnsplash = Boolean(UNSPLASH_KEY)

export const SEARCH_PRESETS = [
  { query: 'dog', label: '🐶 dog' },
  { query: 'puppy', label: '🐕 puppy' },
  { query: 'cat', label: '🐱 cat' },
  { query: 'kitten', label: '🐈 kitten' },
  { query: 'pet', label: '🐾 pet' },
]

const CAT_WORDS = ['cat', 'kitten', 'kitty', '고양이', '냥']

function isCatQuery(query) {
  const q = query.toLowerCase()
  return CAT_WORDS.some((w) => q.includes(w))
}

/**
 * 랜덤 이미지 목록
 * @returns {Promise<Array<{id, thumb, url, author, authorLink, downloadLocation, alt, source}>>}
 */
export async function fetchRandomImages(query, count = 9) {
  if (hasUnsplash) return fetchUnsplash(query, count)
  return isCatQuery(query) ? fetchCats(count) : fetchDogs(count)
}

async function fetchUnsplash(query, count) {
  const params = new URLSearchParams({
    query: query || 'pet',
    count: String(count),
    orientation: 'squarish',
    content_filter: 'high',
  })
  const res = await fetch(`https://api.unsplash.com/photos/random?${params}`, {
    headers: { Authorization: `Client-ID ${UNSPLASH_KEY}`, 'Accept-Version': 'v1' },
  })
  if (res.status === 404) throw new Error(`'${query}' 검색 결과가 없어요. 다른 검색어를 써 보세요.`)
  if (res.status === 403) throw new Error('Unsplash 요청 한도(시간당 50회)를 넘었어요. 잠시 후 다시 시도해 주세요.')
  if (!res.ok) throw new Error(`Unsplash 이미지를 불러오지 못했어요. (${res.status})`)
  const data = await res.json()
  return data.map((p) => ({
    id: p.id,
    thumb: p.urls.small,
    url: p.urls.regular,
    author: p.user?.name ?? 'Unsplash',
    authorLink: `${p.user?.links?.html ?? 'https://unsplash.com'}?utm_source=mini_sns&utm_medium=referral`,
    downloadLocation: p.links?.download_location,
    alt: p.alt_description ?? '',
    source: 'unsplash',
  }))
}

async function fetchDogs(count) {
  const res = await fetch(`https://dog.ceo/api/breeds/image/random/${count}`)
  if (!res.ok) throw new Error('강아지 이미지를 불러오지 못했어요.')
  const { message } = await res.json()
  return message.map((url) => ({
    id: url,
    thumb: url,
    url,
    author: 'Dog CEO',
    authorLink: 'https://dog.ceo/dog-api/',
    alt: '강아지 사진',
    source: 'dog.ceo',
  }))
}

async function fetchCats(count) {
  // gif 를 빼고 고르기 위해 넉넉히 요청
  const res = await fetch(`https://api.thecatapi.com/v1/images/search?limit=${Math.min(count + 6, 10)}`)
  if (!res.ok) throw new Error('고양이 이미지를 불러오지 못했어요.')
  const data = await res.json()
  return data
    .filter((c) => !c.url.endsWith('.gif'))
    .slice(0, count)
    .map((c) => ({
      id: c.id,
      thumb: c.url,
      url: c.url,
      author: 'The Cat API',
      authorLink: 'https://thecatapi.com/',
      alt: '고양이 사진',
      source: 'thecatapi',
    }))
}

// Unsplash API 가이드라인: 사진을 실제로 사용할 때 download 엔드포인트 호출
export function trackDownload(image) {
  if (!hasUnsplash || image?.source !== 'unsplash' || !image.downloadLocation) return
  fetch(image.downloadLocation, { headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` } }).catch(() => {})
}

export function isUnsplashUrl(url) {
  return typeof url === 'string' && url.startsWith('https://images.unsplash.com/')
}
