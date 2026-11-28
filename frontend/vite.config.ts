import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  if (mode === 'development' && !env.API_KEY) {
    throw new Error('Start the dev server with API_KEY set, e.g. API_KEY=devkey npm run dev')
  }

  return {
    plugins: [react()],
    server: {
      proxy: {
        // The dev server adds the API key, so it never reaches the browser bundle.
        '/api': {
          target: 'http://127.0.0.1:3000',
          rewrite: (path) => path.replace(/^\/api/, ''),
          headers: { 'x-api-key': env.API_KEY },
        },
      },
    },
  }
})
