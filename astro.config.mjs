import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // 公開先のURL。独自ドメインにするときはここを変える
  site: 'https://uokunokuu.github.io',
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
