import { defineConfig } from 'astro/config';
import { cp, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const POSTS_DIR = fileURLToPath(new URL('./src/content/posts', import.meta.url));

/**
 * Postfile assets live next to each post as `<post-id>/`, mirroring the old
 * Jekyll `app/_postfiles/<post-id>/` convention. This integration copies each
 * of those folders to the post's own URL directory (`/YYYY/MM/DD/slug/`) in the
 * build output, so every existing asset URL keeps working.
 */
function postfiles() {
  return {
    name: 'postfiles',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const entries = await readdir(POSTS_DIR, { withFileTypes: true });
        for (const entry of entries) {
          if (!entry.isDirectory()) continue;
          const match = entry.name.match(/^(\d{4})-(\d{2})-(\d{2})-(.+)$/);
          if (!match) continue;
          const [, year, month, day, slug] = match;
          const dest = path.join(outDir, year, month, day, slug);
          await mkdir(dest, { recursive: true });
          await cp(path.join(POSTS_DIR, entry.name), dest, { recursive: true });
          logger.info(`postfiles: ${entry.name} -> /${year}/${month}/${day}/${slug}/`);
        }
      },
    },
  };
}

export default defineConfig({
  site: 'https://huntout.github.io',
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    // The old Jekyll site did not enable redcarpet's `smart` extension, so keep
    // straight quotes/dashes instead of Astro's default smartypants output.
    smartypants: false,
    shikiConfig: { theme: 'solarized-dark' },
  },
  vite: {
    css: {
      preprocessorOptions: {
        // The theme is written with legacy `@import`; keep it working on modern dart-sass.
        scss: { silenceDeprecations: ['import'] },
      },
    },
  },
  integrations: [postfiles()],
});
