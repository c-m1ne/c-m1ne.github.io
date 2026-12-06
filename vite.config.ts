import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages 프로젝트 주소(user.github.io/<repo>/)에서도 열리도록 상대 경로를 기본으로 쓴다
export default defineConfig({
  base: process.env.VITE_BASE ?? './',
  plugins: [react()],
})
