const MAX_INPUT_BYTES = 15 * 1024 * 1024

/**
 * 이미지 파일을 축소한 JPEG data URL 로 바꾼다.
 * localStorage 용량(보통 5MB)을 넘지 않도록 긴 변을 maxSize 로 줄인다.
 */
export async function fileToDataUrl(file: File, maxSize: number, quality = 0.85): Promise<string> {
  return (await resizeImage(file, maxSize)).toDataURL('image/jpeg', quality)
}

/** 축소한 JPEG Blob (Storage 업로드용) */
export async function fileToJpegBlob(file: File, maxSize: number, quality = 0.85): Promise<Blob> {
  const canvas = await resizeImage(file, maxSize)
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('이미지를 처리하지 못했어요.'))), 'image/jpeg', quality))
}

async function resizeImage(file: File, maxSize: number): Promise<HTMLCanvasElement> {
  if (!file.type.startsWith('image/')) throw new Error('이미지 파일만 올릴 수 있어요.')
  if (file.size > MAX_INPUT_BYTES) throw new Error('15MB 이하의 이미지를 올려 주세요.')

  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('이미지를 읽지 못했어요.'))
      el.src = url
    })
    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.max(1, Math.round(img.naturalWidth * scale))
    const h = Math.max(1, Math.round(img.naturalHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('이미지를 처리하지 못했어요.')
    ctx.fillStyle = '#ffffff' // 투명 PNG 가 검게 변하지 않도록
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(img, 0, 0, w, h)
    return canvas
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function isHttpUrl(value: string) {
  return /^https?:\/\/\S+$/i.test(value.trim())
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}
