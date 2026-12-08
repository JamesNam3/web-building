import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 상대 경로 base: GitHub Pages 하위 경로나 로컬 파일 어디에 올려도 동작 (라우팅은 HashRouter)
export default defineConfig({
  plugins: [react()],
  base: './',
})
