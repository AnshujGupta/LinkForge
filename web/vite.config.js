import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const proxy = { '/api': `http://localhost:${process.env.PORT || 3000}` }

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { proxy },
})
