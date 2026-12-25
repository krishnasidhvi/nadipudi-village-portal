import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.js.org/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // GitHub Pages serves the site from a subfolder; the Android app serves its
  // own copy from the root, so it is built separately (npm run build:android).
  base: mode === 'android' ? '/' : '/nadipudi-village-portal/',
  build: {
    outDir: mode === 'android' ? 'dist-android' : 'dist',
    // The 3D map library is one large chunk by design; it is only downloaded
    // when someone opens the 3D view.
    chunkSizeWarningLimit: 1200,
  },
}))
