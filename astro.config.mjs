import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://svadhyaya-plum.vercel.app',
  trailingSlash: 'never',
  build: { format: 'file' },
});
