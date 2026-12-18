import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' so the production build also opens from the file system / any subfolder
export default defineConfig({
  base: './',
  plugins: [react()],
})
