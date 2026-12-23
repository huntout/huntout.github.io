# huntout.github.io

> Blog of Huntout

This site is being migrated from **Jekyll + Grunt** to **Astro**.

- The new site lives in [`astro/`](astro/) and builds to `astro/dist/`.
- The legacy Jekyll site (`app/`, `Gruntfile.js`, `Gemfile`, `_config.yml`,
  `bower.json`) is kept in the repo untouched. It is the source of truth for the
  migrated content and the rollback path until the Astro site goes live.
- Migration report, URL mapping table and pending owner decisions:
  [`astro/MIGRATION.md`](astro/MIGRATION.md).

## Requirements

- Node.js >= 18.17 (developed on Node 24)
- [pnpm](https://pnpm.io) (the lockfile is `astro/pnpm-lock.yaml` and is committed)

## Commands

```bash
cd astro
pnpm install       # install dependencies
pnpm dev           # dev server with HMR
pnpm build         # static build -> astro/dist/
pnpm preview       # serve astro/dist/ locally
pnpm check         # astro check (types + a11y hints)
pnpm check:urls    # assert every post keeps its old URL (run after build)
```

## Content model

- **Posts**: `astro/src/content/posts/YYYY-MM-DD-slug.md`. The file name *is* the
  URL: `/YYYY/MM/DD/slug/`. This is what keeps the old permalinks working.
- **Post assets**: `astro/src/content/posts/<YYYY-MM-DD-slug>/` next to the post
  (the old `app/_postfiles/<post-id>/` convention). At build time the
  `postfiles` integration in `astro.config.mjs` copies each folder to the post's
  own URL directory, so `/YYYY/MM/DD/slug/<file>` keeps working.
- **Drafts (AI inbox)**: `astro/src/content/drafts/`. See
  [`astro/src/content/drafts/_template.md`](astro/src/content/drafts/_template.md).

### Frontmatter schema

Defined in `astro/src/content.config.ts`:

| field | type | notes |
| --- | --- | --- |
| `title` | string | required |
| `date` | date (`YYYY-MM-DD`) | required, drives ordering |
| `tags` | string[] | default `[]` |
| `description` | string | optional, used for meta/OG and the home page teaser |
| `draft` | boolean | default `false`; `true` is never built and never listed |
| `comments` | boolean | default `false`; enables the comment widget |
| `photo_url` / `photo_title` | string | optional; big home-page tile |

### Publishing a draft (one move = one revertible commit)

```bash
git mv astro/src/content/drafts/<draft>.md astro/src/content/posts/YYYY-MM-DD-slug.md
# set `draft: false` in the frontmatter
git commit -m "feat(posts): publish <slug>"
```

## Deploying

The Astro build is wired to GitHub Pages through
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): a push to **`main`**
(or a manual `workflow_dispatch`) builds `astro/` and publishes `astro/dist/`.

Pages is configured as **`build_type: workflow`** — **Settings → Pages → Source**
is **GitHub Actions** — so what the workflow publishes is what is live. Keep it
that way: on the legacy source, a push would make Pages run its own build of the
branch and replace the live site.

Rollback: `git revert` the bad commit and push `main`, or point
**Settings → Pages → Source** back at **Deploy from a branch** and a branch
restored from the tag **`legacy-2019`** (the 2019 Jekyll output that used to live
on `master`). Details: [`astro/README.md`](astro/README.md#deployment-github-actions)
and [`astro/MIGRATION.md`](astro/MIGRATION.md).

## Configuration

All of it lives in `astro/src/site.config.ts`:

1. **Comments (Giscus)** — Discussions are enabled on the repository, the
   category is `Announcements`, the [giscus app](https://github.com/apps/giscus)
   is installed, and `repoId` / `categoryId` are filled in. Empty ids make the
   component render nothing, so the config fails safe.
2. **Analytics (GA4)** — `ga4.measurementId` is the `G-PCXXQ0239E` web stream of
   the GA4 property `huntout.github.io - GA4`. The old Universal Analytics tag
   (`UA-47439417-1`) is dead and has been removed; while the id is empty or the
   `G-XXXXXXXXXX` placeholder, `Analytics.astro` emits no `gtag.js` at all.
3. **GitHub Pages** — **Settings → Pages → Source** is **GitHub Actions**, so
   `.github/workflows/deploy.yml` publishes `astro/dist/`.

## Legacy Jekyll toolchain (kept for reference / rollback)

```bash
# nvm -> node 6.13
npm i -g bower grunt-cli
npm i && bower install
# rvm -> ruby 1.9
gem install bundle && bundle install
grunt serve | grunt build | grunt && ./deploy.sh
```

* branch `main` is the source branch; the 2019 Jekyll output is kept as the tag `legacy-2019`
* Theme based on [Rasmus](http://rsms.me); Powered by [Jekyll](https://jekyllrb.com)
