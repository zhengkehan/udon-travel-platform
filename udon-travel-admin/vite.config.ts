import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    proxy: {
      // 将所有 /admin 请求转发到后端 7001 端口
      '/admin': {
        target: 'http://127.0.0.1:7001',
        changeOrigin: true,
      },
    },
  },
})
