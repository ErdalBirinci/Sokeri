import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves this project from /Sokeri/, so the built asset URLs need
// that prefix. The dev server stays at the root.
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/Sokeri/' : '/',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
}))
