import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  base: '/ai-100-days-day025/', // ← これが「参照エラー」を防ぐ鍵です！
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  }
})