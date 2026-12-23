/**
 * Regression check: every Jekyll post (app/_posts/YYYY-MM-DD-slug.md) must still
 * be published at the same URL (/YYYY/MM/DD/slug/) after the Astro build.
 *
 * Usage: pnpm build && pnpm check:urls
 */
import { readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const astroRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const repoRoot = path.resolve(astroRoot, '..');
const srcPosts = path.join(repoRoot, 'app', '_posts');
const dist = path.join(astroRoot, 'dist');

const NAME_RE = /^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/;

const files = (await readdir(srcPosts)).filter((name) => NAME_RE.test(name)).sort();
const missing = [];
const urls = [];

for (const file of files) {
  const [, year, month, day, slug] = file.match(NAME_RE);
  const url = `/${year}/${month}/${day}/${slug}/`;
  urls.push(url);
  try {
    await access(path.join(dist, year, month, day, slug, 'index.html'));
  } catch {
    missing.push(url);
  }
}

if (missing.length > 0) {
  console.error(`MISSING ${missing.length} of ${files.length} post URL(s):`);
  for (const url of missing) console.error(`  ${url}`);
  process.exit(1);
}

console.log(`OK: all ${files.length} post URLs present in dist/`);
for (const url of urls) console.log(`  ${url}`);
