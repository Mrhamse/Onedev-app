import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Content Security Policy i det ferdige bygget (backlog #64289). Forklart i packages/shared/csp.ts.
import { cspPlugin } from '../../packages/shared/csp.ts'

// base './' gjør at appen fungerer på GitHub Pages (under /reponavn/)
export default defineConfig({
  plugins: [react(), cspPlugin()],
  base: './',
})
