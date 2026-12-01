import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages(https://<user>.github.io/web-building/)에서 서비스되므로 빌드 시 base 경로 지정
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/web-building/' : '/',
  plugins: [react()],
}))
