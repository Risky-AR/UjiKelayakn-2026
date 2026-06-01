import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Tidak perlu plugin tailwind — Vite + PostCSS sudah cukup
})