import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' để bản build chạy được ở bất kỳ đâu (Vercel, Netlify, GitHub Pages...)
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
