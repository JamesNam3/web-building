import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages: https://<user>.github.io/web-building/mini_sns/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/web-building/mini_sns/' : '/',
  plugins: [react()],
}))
