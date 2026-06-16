import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Local-first app: no backend, relative base so it can be opened from any path.
export default defineConfig({
  plugins: [react()],
  base: './',
})
