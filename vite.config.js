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
    // Keep a stable origin for Google OAuth (avoid silent fallback to 5174+).
    strictPort: true,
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

