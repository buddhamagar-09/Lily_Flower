import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Three.js + R3F make a sizeable (lazy-loaded) scene chunk.
    chunkSizeWarningLimit: 1100,
  },
})
