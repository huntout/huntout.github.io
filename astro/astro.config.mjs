import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { createReadStream } from 'node:fs';
import { access, cp, mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const POSTS_DIR = fileURLToPath(new URL('./src/content/posts', import.meta.url));

const MIME_TYPES = {
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

async function resolvePostFile(pathname) {
  const match = pathname.match(/^\/(\d{4})\/(\d{2})\/(\d{2})\/([^/]+)\/(.+)$/);
  if (!match) return null;

  const [, year, month, day, slug, assetPath] = match;
  const entries = await readdir(POSTS_DIR, { withFileTypes: true });
  const postId = entries.find(
    (entry) => entry.isDirectory() && entry.name.startsWith(`${year}-${month}-${day}-${slug}`),
  );
  if (!postId) return null;

  const postDir = path.resolve(POSTS_DIR, postId.name);
  const filePath = path.resolve(postDir, assetPath);
  if (!filePath.startsWith(`${postDir}${path.sep}`)) return null;

  try {
    const stats = await stat(filePath);
    return stats.isFile() ? filePath : null;
  } catch {
    return null;
  }
}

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
      'astro:server:setup': ({ server }) => {
        server.middlewares.use(async (req, res, next) => {
          if (!req.url) return next();

          let pathname;
          try {
            pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
          } catch {
            return next();
          }

          const filePath = await resolvePostFile(pathname);
          if (!filePath) return next();

          const fileStream = createReadStream(filePath);
          fileStream.on('error', () => {
            res.statusCode = 500;
            res.end();
          });
          res.setHeader('Content-Type', MIME_TYPES[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream');
          fileStream.pipe(res);
        });
      },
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

/**
 * `@astrojs/sitemap` always emits `sitemap-index.xml` plus one
 * `sitemap-<n>.xml` chunk. The old Jekyll site served a single `/sitemap.xml`,
 * so mirror the only chunk to that name as well (a no-op once the site grows
 * past one chunk, which is warned about instead).
 */
function sitemapAlias() {
  return {
    name: 'sitemap-alias',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const chunk = path.join(outDir, 'sitemap-0.xml');
        try {
          await access(chunk);
        } catch {
          logger.warn('sitemap-alias: sitemap-0.xml not found, skipping /sitemap.xml');
          return;
        }
        try {
          await access(path.join(outDir, 'sitemap-1.xml'));
          logger.warn('sitemap-alias: more than one sitemap chunk, skipping /sitemap.xml');
          return;
        } catch {
          // Exactly one chunk — safe to mirror it.
        }
        await cp(chunk, path.join(outDir, 'sitemap.xml'));
        logger.info('sitemap-alias: /sitemap.xml -> sitemap-0.xml');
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
  integrations: [
    postfiles(),
    sitemap({
      // The old Jekyll sitemap excluded these two non-page URLs.
      filter: (page) => !page.endsWith('/404.html') && !page.endsWith('/atom.xml'),
    }),
    sitemapAlias(),
  ],
});
