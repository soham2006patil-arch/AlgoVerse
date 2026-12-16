import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/generated/foundations.json')) return 'foundations'
          if (id.includes('/generated/advanced.json')) return 'advanced'
          if (id.includes('/generated/runners.js')) return 'algorithms'
          if (id.includes('/node_modules/')) return 'vendor'
        },
      },
    },
  },
  plugins: [react(), tailwind()],
})
