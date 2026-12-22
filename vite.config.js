import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  esbuild:
    mode === 'production'
      ? {
          pure: ['console.log'],
          drop: ['debugger'],
        }
      : undefined,
}));
