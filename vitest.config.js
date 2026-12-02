import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
// Как в vite.config.ts: Button.tsx раньше button.js (на Windows регистр в именах файлов не различается).
export default defineConfig({
  plugins: [react()],
  resolve: { extensions: ['.tsx', '.ts', '.mjs', '.js', '.jsx', '.json'] },
  test: { environment: 'happy-dom', include: ['tests/unit/**/*.test.{js,ts,tsx}'], globalSetup: ['tests/unit/global-setup.js'] },
});
