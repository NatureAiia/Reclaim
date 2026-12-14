import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Local dev fallback when VITE_API_BASE_URL is not set: forward API calls.
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
})
