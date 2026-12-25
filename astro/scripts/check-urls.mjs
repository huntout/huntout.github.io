/**
 * Regression check: the 18 legacy Jekyll post URLs (/YYYY/MM/DD/slug/) must still
 * be published after the Astro build, and so must every post in the content
 * collection.
 *
 * The legacy list is frozen in this file on purpose: it was the acceptance
 * criterion for the migration, and the Jekyll tree it used to be read from has
 * been removed. Keeping it is what catches a post being renamed.
 *
 * Usage: pnpm build && pnpm check:urls
 */
import { readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const astroRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const postsDir = path.join(astroRoot, 'src', 'content', 'posts');
const dist = path.join(astroRoot, 'dist');

const LEGACY_URLS = [
  '/2014/01/26/jekyll-github/',
  '/2014/02/07/sublime-text-shell/',
  '/2014/02/11/css-height-100/',
  '/2014/02/13/gitosis/',
  '/2014/03/24/beauty-code-font/',
  '/2014/06/26/windows-update-error-80070020/',
  '/2016/01/14/extending-android-build-files-in-cordova/',
  '/2016/01/17/mocking-module-dependencies-of-webpack/',
  '/2016/01/25/sublime-text-plugins/',
  '/2016/05/04/westdata-my-passport-winxp/',
  '/2016/05/06/android-adb-connect-without-root/',
  '/2017/04/01/replace-duoshuo-to-disqus/',
  '/2017/11/07/setup-opencv-python-dev-env-in-windows/',
  '/2018/01/09/setup-centos-network-and-superuser/',
  '/2018/01/16/extend-centos-root-logic-volume/',
  '/2018/03/21/iterm2-oh-my-zsh/',
  '/2018/03/21/rvm/',
  '/2018/03/30/brew-cask-mas/',
];

const NAME_RE = /^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/;

const posts = (await readdir(postsDir)).filter((name) => NAME_RE.test(name)).sort();
const postUrls = posts.map((file) => {
  const [, year, month, day, slug] = file.match(NAME_RE);
  return `/${year}/${month}/${day}/${slug}/`;
});

const targets = [...new Set([...LEGACY_URLS, ...postUrls])];
const missing = [];

for (const url of targets) {
  try {
    await access(path.join(dist, url, 'index.html'));
  } catch {
    missing.push(url);
  }
}

if (missing.length > 0) {
  console.error(`MISSING ${missing.length} of ${targets.length} post URL(s):`);
  for (const url of missing) console.error(`  ${url}`);
  process.exit(1);
}

console.log(
  `OK: all ${targets.length} post URLs present in dist/ ` +
    `(${LEGACY_URLS.length} frozen legacy URLs and ${postUrls.length} content posts, ${targets.length} unique)`
);
for (const url of targets) console.log(`  ${url}`);
