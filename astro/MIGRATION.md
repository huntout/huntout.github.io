# Jekyll + Grunt → Astro migration report

Owner decision: Item 89 (2026-12-23). This round is **migration + local build
only** — nothing was published, `master` was not touched, no push happened.

## What was done

- New branch `feat/astro` cut from `yo`.
- Astro project in [`astro/`](.) (own `package.json` / `pnpm-lock.yaml`), so the
  legacy Jekyll tree (`app/`, `Gruntfile.js`, `Gemfile`, `_config.yml`,
  `bower.json`) is untouched and still rollback-able.
- 18 posts migrated to `src/content/posts/`, each with its postfile assets in a
  sibling `<post-id>/` folder.
- Pages: home, `/archive/`, `/tags/`, `/about/`, `/404.html`, `/atom.xml`, and the
  post route `/[year]/[month]/[day]/[slug]/`.
- SCSS theme ported as-is (dart-sass, no Compass); code highlighting moved from
  Pygments to Shiki (`solarized-dark`).

### Layout

```
astro/
  astro.config.mjs        site URL, trailing-slash, Shiki theme, postfiles integration
  src/content.config.ts   content collections + frontmatter schema
  src/content/posts/      one .md per post + <post-id>/ asset folder
  src/content/drafts/     AI draft inbox (never built)
  src/pages/              routes
  src/layouts/ src/components/ src/utils/ src/styles/
  scripts/                migrate-posts.mjs, check-urls.mjs
  public/                 static assets (img, fonts, res, js, .htaccess, robots.txt, ...)
```

## URL mapping (old → new)

Every post keeps its exact old URL. Verified by `pnpm check:urls`, which compares
`app/_posts/*.md` against the built `dist/` tree.

| post file | new URL | old URL | match |
| --- | --- | --- | --- |
| `2014-01-26-jekyll-github.md` | `/2014/01/26/jekyll-github/` | `https://huntout.github.io/2014/01/26/jekyll-github/` | ✓ |
| `2014-02-07-sublime-text-shell.md` | `/2014/02/07/sublime-text-shell/` | `https://huntout.github.io/2014/02/07/sublime-text-shell/` | ✓ |
| `2014-02-11-css-height-100.md` | `/2014/02/11/css-height-100/` | `https://huntout.github.io/2014/02/11/css-height-100/` | ✓ |
| `2014-02-13-gitosis.md` | `/2014/02/13/gitosis/` | `https://huntout.github.io/2014/02/13/gitosis/` | ✓ |
| `2014-03-24-beauty-code-font.md` | `/2014/03/24/beauty-code-font/` | `https://huntout.github.io/2014/03/24/beauty-code-font/` | ✓ |
| `2014-06-26-windows-update-error-80070020.md` | `/2014/06/26/windows-update-error-80070020/` | `https://huntout.github.io/2014/06/26/windows-update-error-80070020/` | ✓ |
| `2016-01-14-extending-android-build-files-in-cordova.md` | `/2016/01/14/extending-android-build-files-in-cordova/` | `https://huntout.github.io/2016/01/14/extending-android-build-files-in-cordova/` | ✓ |
| `2016-01-17-mocking-module-dependencies-of-webpack.md` | `/2016/01/17/mocking-module-dependencies-of-webpack/` | `https://huntout.github.io/2016/01/17/mocking-module-dependencies-of-webpack/` | ✓ |
| `2016-01-25-sublime-text-plugins.md` | `/2016/01/25/sublime-text-plugins/` | `https://huntout.github.io/2016/01/25/sublime-text-plugins/` | ✓ |
| `2016-05-04-westdata-my-passport-winxp.md` | `/2016/05/04/westdata-my-passport-winxp/` | `https://huntout.github.io/2016/05/04/westdata-my-passport-winxp/` | ✓ |
| `2016-05-06-android-adb-connect-without-root.md` | `/2016/05/06/android-adb-connect-without-root/` | `https://huntout.github.io/2016/05/06/android-adb-connect-without-root/` | ✓ |
| `2017-04-01-replace-duoshuo-to-disqus.md` | `/2017/04/01/replace-duoshuo-to-disqus/` | `https://huntout.github.io/2017/04/01/replace-duoshuo-to-disqus/` | ✓ |
| `2017-11-07-setup-opencv-python-dev-env-in-windows.md` | `/2017/11/07/setup-opencv-python-dev-env-in-windows/` | `https://huntout.github.io/2017/11/07/setup-opencv-python-dev-env-in-windows/` | ✓ |
| `2018-01-09-setup-centos-network-and-superuser.md` | `/2018/01/09/setup-centos-network-and-superuser/` | `https://huntout.github.io/2018/01/09/setup-centos-network-and-superuser/` | ✓ |
| `2018-01-16-extend-centos-root-logic-volume.md` | `/2018/01/16/extend-centos-root-logic-volume/` | `https://huntout.github.io/2018/01/16/extend-centos-root-logic-volume/` | ✓ |
| `2018-03-21-iterm2-oh-my-zsh.md` | `/2018/03/21/iterm2-oh-my-zsh/` | `https://huntout.github.io/2018/03/21/iterm2-oh-my-zsh/` | ✓ |
| `2018-03-21-rvm.md` | `/2018/03/21/rvm/` | `https://huntout.github.io/2018/03/21/rvm/` | ✓ |
| `2018-03-30-brew-cask-mas.md` | `/2018/03/30/brew-cask-mas/` | `https://huntout.github.io/2018/03/30/brew-cask-mas/` | ✓ |

Postfile assets (`/YYYY/MM/DD/slug/<file>`) keep their old URLs too — including
the ones nothing links to (`octojekyll-topleft.png`, `gbk.txt`, `utf8.txt`,
`centos.png`).

Non-post URLs that are also preserved: `/`, `/archive/`, `/tags/`, `/about/`,
`/404.html`, `/atom.xml`, `/robots.txt`, `/img/*`, `/fonts/*`, `/res/*`.

## Build

```
$ cd astro && pnpm build
11:59:42 [content] Synced content
11:59:43 [build] ✓ Completed in 979ms.
 generating static routes
   ▶ src/pages/404.astro              └─ /404.html
   ▶ src/pages/[year]/[month]/[day]/[slug].astro   └─ 18 post pages
   ▶ src/pages/about/index.astro      └─ /about/index.html
   ▶ src/pages/archive/index.astro    └─ /archive/index.html
   λ src/pages/atom.xml.ts            └─ /atom.xml
   ▶ src/pages/index.astro            └─ /index.html
   ▶ src/pages/tags/index.astro       └─ /tags/index.html
[postfiles] ... (9 folders copied into their post URL directories)
[build] 23 page(s) built in 828ms
[build] Complete!
```

- `pnpm check` → 0 errors, 0 warnings, 0 hints (27 files).
- `pnpm check:urls` → `OK: all 18 post URLs present in dist/`.
- Output: `astro/dist/` (4.9 MB, 89 files). `dist/` is git-ignored.

## External dependencies: kept / removed / pending

| dependency | old | decision |
| --- | --- | --- |
| Google Analytics | `UA-47439417-1` (Universal Analytics) | **Removed.** UA is dead. GA4 slot added in `site.config.ts` (`ga4.enabled: false`, placeholder ID) — owner creates the property. |
| Tencent Analytics | `tajs.qq.com/stats?sId=66159975` | **Removed.** Service effectively dead; script no longer emitted. |
| Feedburner RSS | `feeds.feedburner.com/huntout` | **Removed.** Feedburner is shut down. Replaced by a self-hosted Atom feed at `/atom.xml` (URL preserved). |
| Google CSE | `cse.google.com/cse.js?cx=017391129284672411347:bmqjgqnrcng` | **Kept** on `/archive/` and `/404.html`. Programmable Search Engine still works and needs no repo config. |
| Disqus | `huntout.disqus.com/embed.js` | **Replaced by Giscus** (`src/components/Comments.astro`), currently `enabled: false` until the owner configures it (see README). Old comments are not migrated. |
| Bower / `_bower_components` | normalize-css, jquery, modernizr, font-awesome | **Removed.** normalize.css + font-awesome come from npm; jQuery and modernizr were shipped by bower but never referenced by the site. |
| Compass | grunt-contrib-compass | **Removed.** The theme SCSS was already Compass-free (its own mixins). |
| Pygments | `pygments.rb` | **Removed.** Shiki (`solarized-dark`), matching the old theme. |
| Jekyll plugins | `postfiles.rb`, `sitemap_generator.rb` | **Removed.** postfiles → build integration; sitemap → not yet reimplemented (see pending). |

## Surprises / things worth knowing

- **Font Awesome used to be served from `/_bower_components/font-awesome/fonts/`**
  (the bower folder was published verbatim to `master`). The icons now come from
  the `font-awesome` npm package and the font files are content-hashed under
  `/_astro/`, so `/_bower_components/` is no longer needed.
- **The old `sitemap.xml` is gone.** It was generated by a Jekyll plugin. Astro
  has no sitemap integration installed yet, so `dist/sitemap.xml` does not exist.
  Add `@astrojs/sitemap` before go-live if the sitemap matters for SEO.
- **Post ordering** is newest-first, with same-day ties broken reverse
  alphabetically by file name — that is what Jekyll did (`rvm` before
  `iterm2-oh-my-zsh`). Reproduced in `src/utils/posts.ts`.
- **Tag anchors** keep Ruby's `CGI.escape` form (`#sublime+text`), so old
  `/tags/#...` links still resolve.
- **`2018-03-21-iterm2-oh-my-zsh`** had two hot-linked images; both are now local
  (`iterm2-logo.jpg`, `oh-my-zsh-logo.png`). The GitHub `camo` URL 403s, so the
  original `s3.amazonaws.com/ohmyzsh/...` source was used.
- **`.htaccess`** was carried over from `app/` for parity, but GitHub Pages
  ignores it (it is an Apache file). Harmless; delete it if you prefer.
- **`align="right"`** on two icon images is obsolete HTML but still honoured by
  browsers and styled by the theme (`img[align=right]`), so it was kept and the
  Astro JSX type widened in `src/env.d.ts`.
- **Markdown rendering** is pinned to match the old output: Astro enables
  `smartypants` by default (curly quotes, en-dashes) but the old redcarpet config
  did not, so it is disabled in `astro.config.mjs`. Astro also *fixes* one old
  bug — Jekyll/Liquid used to swallow `{{#foo}}` / `{{/foo}}` inside a code block
  in the Sublime Text post; the Astro build renders them.
- The legacy IE8 `browsehappy` conditional comment is kept in `BaseLayout.astro`
  for markup parity even though no modern browser evaluates it.
- The theme SCSS still uses legacy `@import` and was modernised only where Dart
  Sass 2.0 would break (`math.div`, `color.adjust`); the `@import` deprecation is
  silenced in `astro.config.mjs`.

## Estimated go-live steps (not executed)

1. Decide the deployment shape: GitHub Pages from `astro/dist/` via an Actions
   workflow, or publish `astro/dist/` to `master` (the current model). Note the
   owner's constraint: **no GitHub-hosted runners**, so an Actions workflow would
   need a self-hosted runner.
2. Add `@astrojs/sitemap` (and decide on `robots.txt`/`sitemap.xml` contents).
3. Configure Giscus + GA4 (see README) and re-enable them.
4. Build, run `pnpm check:urls`, and diff `astro/dist/` against the live `master`
   output for the 18 posts before switching traffic.
5. Keep `app/` + `master` as the rollback until the new site is verified live.

## Pending owner decisions

- GA4 measurement ID (or drop analytics entirely).
- Giscus `repoId` / `categoryId` (or keep Disqus).
- Whether to keep Google CSE or switch to an offline search (e.g. Pagefind).
- Whether `sitemap.xml` matters enough to add `@astrojs/sitemap`.
- Deployment mechanism (self-hosted runner vs. publishing `dist/` to `master`).
