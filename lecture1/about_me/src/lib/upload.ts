import { fileToDataUrl, fileToJpegBlob } from './image'
import { supabase, uploadImage } from './supabase'

export interface UploadResult {
  src: string
  /** storage: Supabase Storage 공개 URL / inline: 문서 안에 data URL 로 저장 */
  storedIn: 'storage' | 'inline'
  warning?: string
}

/**
 * 이미지 올리기. Supabase 모드면 Storage 에 올리고 공개 URL 을 쓴다.
 * Storage 를 쓸 수 없으면(버킷 미생성 등) 축소한 data URL 로 대신 저장하고 이유를 알려 준다.
 */
export async function uploadImageFile(file: File, folder: 'profile' | 'projects', maxSize: number): Promise<UploadResult> {
  if (supabase) {
    try {
      return { src: await uploadImage(await fileToJpegBlob(file, maxSize, 0.85), folder), storedIn: 'storage' }
    } catch (e) {
      const src = await fileToDataUrl(file, Math.min(maxSize, 960), 0.8)
      return { src, storedIn: 'inline', warning: `${e instanceof Error ? e.message : 'Storage 업로드 실패'} 이번 이미지는 데이터에 직접 담았어요.` }
    }
  }
  return { src: await fileToDataUrl(file, maxSize, 0.85), storedIn: 'inline' }
}
