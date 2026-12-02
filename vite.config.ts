import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import preserveDirectives from 'rollup-preserve-directives';

export default defineConfig(({ command }) => {
  // Пакет всегда собирается как production: иначе JSX компилируется в jsxDEV
  // (react/jsx-dev-runtime), и боевая сборка Next.js падает на пререндере.
  if (command === 'build') process.env.NODE_ENV = 'production';
  return config;
});

const config = {
  plugins: [react(), preserveDirectives()],
  // В папке компонента рядом лежат Button.tsx и button.js (скрипт нативного варианта). На Windows регистр в именах
  // не различается, поэтому импорт без расширения сначала ищет .tsx/.ts.
  resolve: { extensions: ['.tsx', '.ts', '.mjs', '.js', '.jsx', '.json'] },
  build: {
    emptyOutDir: false,
    lib: { entry: 'index.ts', formats: ['es'] },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
      // Модули лежат в components/<имя>/ и src/: в dist те же пути (dist/components/…, dist/src/core/…).
      output: { preserveModules: true, preserveModulesRoot: '.', entryFileNames: '[name].js' },
    },
  },
};
