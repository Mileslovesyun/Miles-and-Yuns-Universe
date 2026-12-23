import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5174,
    strictPort: true,
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local-data*/**'] },
    watch: { ignored: ['**/.local-data/**'] },
    proxy: {
      '/api': 'http://127.0.0.1:4174',
      '/socket.io': { target: 'http://127.0.0.1:4174', ws: true },
    },
  },
  build: { outDir: 'dist', emptyOutDir: true, sourcemap: false },
})
