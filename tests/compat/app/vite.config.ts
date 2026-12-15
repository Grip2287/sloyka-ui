// Сборка как в документации Sloyka: версии браузеров берутся из пакета (sloyka/browsers).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { esbuildTargets } from 'sloyka/browsers';

export default defineConfig({
  plugins: [react()],
  build: { target: esbuildTargets(), cssTarget: esbuildTargets() },
});
