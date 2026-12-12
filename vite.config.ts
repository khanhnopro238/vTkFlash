import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' để bản build chạy được ở bất kỳ đâu (Vercel, Netlify, GitHub Pages...)
export default defineConfig({
  base: './',
  // NEXT_PUBLIC_ để dùng được biến do tích hợp Supabase trên Vercel tự tạo (chỉ chứa URL và publishable key)
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  plugins: [react(), tailwindcss()],
})
