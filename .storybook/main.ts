import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/react-vite';
import { templateApiPlugin } from './template-api.js';
import { referenceApiPlugin } from './reference-api.js';

const templatesDir = fileURLToPath(new URL('../templates', import.meta.url));
const referencesDir = fileURLToPath(new URL('../references', import.meta.url));

const config: StorybookConfig = {
  framework: { name: '@storybook/react-vite', options: {} },
  stories: ['../components/**/*.stories.tsx', '../src/**/*.stories.tsx'],
  core: { disableTelemetry: true },
  // в режиме разработки Storybook сохраняет шаблоны в templates/ и референсы в references/
  // Button.tsx раньше button.js (скрипт нативного варианта): на Windows регистр в именах файлов не различается.
  viteFinal: (config) => ({
    ...config,
    resolve: { ...config.resolve, extensions: ['.tsx', '.ts', '.mjs', '.js', '.jsx', '.json'] },
    plugins: [...(config.plugins || []), templateApiPlugin(templatesDir), referenceApiPlugin(referencesDir)],
  }),
};
export default config;
