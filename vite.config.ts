import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/__cursor_debug': {
        target: 'http://127.0.0.1:7691',
        changeOrigin: true,
        rewrite: () =>
          '/ingest/cc0f5a87-2225-4339-80c0-aad4142de361',
      },
    },
  },
})
