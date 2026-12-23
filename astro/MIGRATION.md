# Jekyll + Grunt → Astro migration report

Owner decision (2026-12-23). Two rounds, both **local only** — nothing
was published, `master` was not touched, no push happened, no workflow ran.

- **Round 1** — migrate Jekyll + Grunt to Astro and reproduce every URL.
- **Round 2** — make the site go-live ready: enable GA4 + Giscus, replace Google
  CSE with Pagefind, add `@astrojs/sitemap`, and add the GitHub Actions Pages
  workflow. See [Round 2](#round-2--go-live-prep-2026-12-23) and
  [README.md](README.md) for the owner's manual steps.

## What was done

- New branch `feat/astro` cut from `yo`.
- Astro project in [`astro/`](.) (own `package.json` / `pnpm-lock.yaml`), so the
  legacy Jekyll tree (`app/`, `Gruntfile.js`, `Gemfile`, `_config.yml`,
  `bower.json`) was left untouched during the migration and stayed rollback-able.
  It has since been removed — see [Cleanup](#cleanup-2026-12-23).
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
  scripts/                check-urls.mjs
  public/                 static assets (img, fonts, res, js, .htaccess, robots.txt, ...)
```

## URL mapping (old → new)

Every post keeps its exact old URL. Verified by `pnpm check:urls`, which checks
the 18 legacy URLs (frozen in `scripts/check-urls.mjs`) plus every file in
`src/content/posts/` against the built `dist/` tree.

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
$ cd astro && pnpm build          # = astro build && pagefind --site dist
 generating static routes
   ▶ src/pages/404.astro              └─ /404.html
   ▶ src/pages/[year]/[month]/[day]/[slug].astro   └─ 18 post pages
   ▶ src/pages/about/index.astro      └─ /about/index.html
   ▶ src/pages/archive/index.astro    └─ /archive/index.html
   λ src/pages/atom.xml.ts            └─ /atom.xml
   ▶ src/pages/index.astro            └─ /index.html
   ▶ src/pages/tags/index.astro       └─ /tags/index.html
[postfiles] ... (9 folders copied into their post URL directories)
[@astrojs/sitemap] `sitemap-index.xml` created at `dist`
[sitemap-alias] /sitemap.xml -> sitemap-0.xml
[build] 23 page(s) built in 1.42s
[build] Complete!

Running Pagefind v1.6.0 (Extended)
Source:       "dist"
Output:       "dist/pagefind"
[Walking source directory]
Found 23 files matching **/*.{html}
[Building search indexes]
  Indexed 1 language
  Indexed 23 pages
  Indexed 1895 words
Finished in 0.019 seconds
```

- `pnpm check` → 0 errors, 0 warnings, 0 hints (28 files).
- `pnpm check:urls` → `OK: all 18 post URLs present in dist/`.
- Output: `astro/dist/` (includes `pagefind/`, `sitemap.xml`,
  `sitemap-index.xml`, `sitemap-0.xml`). `dist/` is git-ignored.

## External dependencies: kept / removed / pending

| dependency | old | decision |
| --- | --- | --- |
| Google Analytics | `UA-47439417-1` (Universal Analytics) | **Replaced by GA4** (Round 2). `site.config.ts` has `ga4.enabled: true` and the placeholder ID `G-XXXXXXXXXX`; the owner must swap in the real measurement ID. |
| Tencent Analytics | `tajs.qq.com/stats?sId=66159975` | **Removed.** Service effectively dead; script no longer emitted. |
| Feedburner RSS | `feeds.feedburner.com/huntout` | **Removed.** Feedburner is shut down. Replaced by a self-hosted Atom feed at `/atom.xml` (URL preserved). |
| Google CSE | `cse.google.com/cse.js?cx=017391129284672411347:bmqjgqnrcng` | **Removed** (Round 2). Replaced by **Pagefind**, a build-time static index with no third-party dependency. `/archive/` and `/404.html` keep their search entry points. |
| Disqus | `huntout.disqus.com/embed.js` | **Replaced by Giscus** (Round 2: `giscus.enabled: true`). `repoId`/`categoryId` are empty placeholders and the component renders nothing until the owner fills them in (see README). Old comments are not migrated. |
| Bower / `_bower_components` | normalize-css, jquery, modernizr, font-awesome | **Removed.** normalize.css + font-awesome come from npm; jQuery and modernizr were shipped by bower but never referenced by the site. |
| Compass | grunt-contrib-compass | **Removed.** The theme SCSS was already Compass-free (its own mixins). |
| Pygments | `pygments.rb` | **Removed.** Shiki (`solarized-dark`), matching the old theme. |
| Jekyll plugins | `postfiles.rb`, `sitemap_generator.rb` | **Removed.** postfiles → build integration; sitemap → `@astrojs/sitemap` + a `sitemap-alias` integration (Round 2). |

## Surprises / things worth knowing

- **Font Awesome used to be served from `/_bower_components/font-awesome/fonts/`**
  (the bower folder was published verbatim to `master`). The icons now come from
  the `font-awesome` npm package and the font files are content-hashed under
  `/_astro/`, so `/_bower_components/` is no longer needed.
- **The sitemap is back (Round 2).** `@astrojs/sitemap` writes
  `sitemap-index.xml` + `sitemap-0.xml`; the `sitemap-alias` integration mirrors
  the single chunk to `/sitemap.xml`, so the old URL works again.
- **Search moved to Pagefind (Round 2).** The index is generated at build time
  (`pagefind --site dist`) and the UI bundle is loaded from `/pagefind/`, so
  search only works against a built site — not in `pnpm dev`.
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

## Round 2 — go-live prep (2026-12-23)

| change | where |
| --- | --- |
| GA4 enabled, placeholder ID `G-XXXXXXXXXX` | `src/site.config.ts`, `src/components/Analytics.astro` |
| Giscus enabled, empty `repoId`/`categoryId` → component renders nothing | `src/site.config.ts`, `src/components/Comments.astro` |
| Google CSE removed, Pagefind search added | `src/components/SearchBox.astro`, `src/styles/_search.scss` (replaces `_google-cse.scss`), `package.json` build script |
| `@astrojs/sitemap` + `/sitemap.xml` alias + `robots.txt` sitemap line | `astro.config.mjs`, `public/robots.txt` |
| Pages deploy workflow | `.github/workflows/deploy.yml` (new) |
| `.github/` un-ignored (the root `.*/` rule hid it) | `.gitignore` |

Verified locally: `pnpm build` (23 pages + Pagefind index), `pnpm check`
(0 errors), `pnpm check:urls` (18/18), and a real browser run of the Pagefind UI
on `/archive/` and `/404.html` (query pre-filled from the missing path).

## Go-live steps (all done, 2026-12-23)

The deployment shape is **GitHub Actions → GitHub Pages**
(`.github/workflows/deploy.yml`, `ubuntu-latest`, triggered on push to `main`).
Every step below was an owner-only action, and all of them are done:

1. Replace `G-XXXXXXXXXX` with the real GA4 measurement ID. — **done**,
   `G-PCXXQ0239E`.
2. Enable Discussions + install the giscus app, then fill in `giscus.repoId` /
   `giscus.categoryId`. — **done**, both ids are in `src/site.config.ts`.
3. Repo → Settings → Pages → set **Source** to **GitHub Actions**. — **done**,
   `build_type: workflow`. The trap this avoided: the source used to be `legacy`
   with `yo` `/`, so a push would have made Pages run its own build of the branch
   and replace the live site. Rollback is now **Settings → Pages → Source** →
   **Deploy from a branch** with a branch restored from the tag `legacy-2019`
   (`master`, the 2019 build, has since been deleted — see
   [Cleanup](#cleanup-2026-12-23)).
4. Merge `feat/astro` into the source branch and push (or run the workflow
   manually) to trigger the first deploy. — **done**.
5. Verify the live URLs listed in
   [README.md](README.md#owner-verify-after-the-first-deploy). — **done**, the 18
   legacy URLs and the new post all return 200.
6. Keep `app/` + `master` as the rollback until the new site is verified live. —
   **done**: the site was verified live, so both were dropped; the rollback is the
   tag `legacy-2019` (see [Cleanup](#cleanup-2026-12-23)).

## Owner decisions (resolved 2026-12-23)

- GA4: **keep**, enabled with a placeholder ID — owner supplies the real ID.
- Comments: **Giscus**, enabled with empty IDs — owner supplies `repoId`/`categoryId`.
- Search: **Pagefind** replaces Google CSE.
- Sitemap: **yes**, `@astrojs/sitemap` (plus a `/sitemap.xml` alias).
- Deployment: **GitHub Actions** on a GitHub-hosted runner (this repo is owned by
  the personal account `huntout`).

## Cleanup (2026-12-23)

The Astro site was verified live (18/18 URLs, GA4 + Giscus on), so the legacy
Jekyll tree was removed from `main`:

- **Deleted** — `app/` (121 tracked files: `_posts/`, `_postfiles/`, `_scss/`,
  `img/`, `fonts/`, `res/`, … — the untracked `_bower_components/` went with the
  folder), `Gruntfile.js`, `deploy.sh`,
  `gitdist.sh`, `Gemfile`, `Gemfile.lock`, `bower.json`, `_config.yml`,
  `_config.build.yml`, `package.json`, `package-lock.json`, `.bowerrc`,
  `.csslintrc`, `.jshintrc`.
- **Kept** — `.gitignore`, `.gitattributes`, `.editorconfig`, `.github/`, `astro/`.
- `scripts/check-urls.mjs` used to build its list from `app/_posts/*.md`; the 18
  legacy URLs are now frozen inside that script, so the check no longer depends on
  the tree (and still fails if a post is renamed).
- `scripts/migrate-posts.mjs` (the one-shot migration) was deleted too: its input
  (`app/_posts`, `app/_postfiles`) is gone, and the old → new mapping it implemented
  is documented above.
- The legacy source is still in the history before that commit
  (`git log --diff-filter=D --oneline -- app`); the 2019 Jekyll *output* is the tag
  `legacy-2019` — that is the rollback.
