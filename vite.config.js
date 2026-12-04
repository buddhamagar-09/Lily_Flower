import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves project sites from /<repository>/, so the workflow
// passes that base path in through VITE_BASE_PATH.
const base = process.env.VITE_BASE_PATH
  ? `${process.env.VITE_BASE_PATH.replace(/\/$/, '')}/`
  : '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  build: {
    // Three.js + R3F make a sizeable (lazy-loaded) scene chunk.
    chunkSizeWarningLimit: 1100,
  },
})
