import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  build: {
    // The isolated Three.js bundle is 533 KiB minified and 132 KiB gzipped.
    chunkSizeWarningLimit: 550,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@supabase')) return 'supabase';
          if (id.includes('node_modules/leaflet')) return 'leaflet';
          if (id.includes('node_modules/qrcode.react')) return 'qrcode';
          if (id.includes('node_modules/gsap')) return 'gsap';
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('node_modules/swiper')) return 'swiper';
          if (id.includes('node_modules/framer-motion')) return 'motion';
          if (id.includes('node_modules')) return 'vendor';
        },
      },
    },
  },
})
