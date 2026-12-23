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
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): a push to **`yo`**
(or a manual `workflow_dispatch`) builds `astro/` and publishes `astro/dist/`.

What is live right now: `https://huntout.github.io/` still serves the **2019
`master` build** (HTTP 200, `last-modified: 2019-01-15`). Pages is configured as
**`build_type: legacy`** with source **`yo` / `/`**, and `yo` has no `index.html`
at its root.

> ⚠️ **Switch Pages before you push `yo`.** While Pages is on the legacy `yo`
> source, pushing `yo` makes Pages run its own legacy Jekyll build of that branch
> and replace the live site with a broken one. So first set
> **Settings → Pages → Source** to **GitHub Actions**, then push `yo` (or run the
> workflow manually) to publish `astro/dist/`.

Rollback: set the Pages source back to **Deploy from a branch → `master` / `/`**
(the legacy build that is live today). `master` is left untouched as the rollback
path. Details: [`astro/README.md`](astro/README.md#deployment-github-actions) and
[`astro/MIGRATION.md`](astro/MIGRATION.md).

## Manual configuration the owner still has to do

1. **Comments (Giscus)** — `astro/src/site.config.ts` → `giscus`.
   - Enable **Discussions** on the `huntout/huntout.github.io` repository.
   - Install the [giscus app](https://github.com/apps/giscus) on the repository.
   - Create a discussion category (e.g. `Announcements`) and copy the
     `data-repo-id` / `data-category-id` from https://giscus.app into the config.
   - Set `giscus.enabled: true`.
2. **Analytics (GA4)** — create a GA4 property, put the `G-XXXXXXX` measurement
   ID into `astro/src/site.config.ts` → `ga4.measurementId`, set
   `ga4.enabled: true`. The old Universal Analytics tag (`UA-47439417-1`) is dead
   and has been removed.
3. **GitHub Pages** — set **Settings → Pages → Source** to **GitHub Actions** so
   `.github/workflows/deploy.yml` can publish `astro/dist/`.

## Legacy Jekyll toolchain (kept for reference / rollback)

```bash
# nvm -> node 6.13
npm i -g bower grunt-cli
npm i && bower install
# rvm -> ruby 1.9
gem install bundle && bundle install
grunt serve | grunt build | grunt && ./deploy.sh
```

* branch `yo` is the old work branch, `master` the old release branch
* Theme based on [Rasmus](http://rsms.me); Powered by [Jekyll](https://jekyllrb.com)
