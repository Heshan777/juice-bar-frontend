import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  server: {
    port: 5173,
    proxy: {
      // Forward /api and /frames requests to Express backend
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/frames': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})

