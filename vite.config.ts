import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' gjør at appen fungerer på GitHub Pages (under /reponavn/)
export default defineConfig({
  plugins: [react()],
  base: './',
})
