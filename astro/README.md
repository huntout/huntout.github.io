# huntout.github.io — Astro

Static site for <https://huntout.github.io>: an Astro rewrite of the original
Jekyll + Grunt build. The legacy tree was removed once the Astro site was verified
live; the 2019 Jekyll output is kept as the tag `legacy-2019` — that is the
rollback path.

See [MIGRATION.md](MIGRATION.md) for the old → new URL mapping and the full list
of what changed during the migration.

## Commands

| command | what it does |
| --- | --- |
| `pnpm install` | install dependencies (pnpm only; `pnpm-lock.yaml` is committed) |
| `pnpm dev` | dev server on <http://localhost:4321> — **no search index in dev** |
| `pnpm build` | `astro build` **and then** `pagefind --site dist` |
| `pnpm preview` | serve the built `dist/` — this is where search works |
| `pnpm check` | `astro check` (types + template diagnostics) |
| `pnpm check:urls` | asserts the 18 frozen legacy URLs **and** every post in `src/content/posts/` exist in `dist/` |

Build output is `astro/dist/` (git-ignored). `pnpm build` must be run before
`pnpm preview` / `pnpm check:urls`.

## Configuration

Everything an owner tweaks by hand lives in [`src/site.config.ts`](src/site.config.ts).

### Google Analytics 4

`ga4.enabled` is `true` and `ga4.measurementId` is the real ID
**`G-PCXXQ0239E`** (the `huntout.github.io - GA4` web stream). `Analytics.astro`
emits the `gtag.js` snippet only when the ID looks real (non-empty, `G-`-prefixed,
and not the placeholder), so an unconfigured build would load **no** `gtag.js` and
set no cookies. The old Universal Analytics tag (`UA-47439417-1`) is dead and has
been removed.

### Giscus comments

`giscus.enabled` is `true`, and `repoId` / `categoryId` are filled in for the
`Announcements` category (only maintainers can start discussions there, so the
giscus app creates them). `Comments.astro` renders the giscus `<script>` only when
**both** IDs are non-empty, so an unconfigured build stays safe: nothing is
rendered, nothing errors, the build stays green. In `pnpm dev` a short hint is
shown instead (never in the built site).

Comments are keyed by `mapping: 'pathname'`, so they follow the existing post
URLs. Old Disqus threads are **not** migrated.

### Search (Pagefind)

Google CSE is gone. Search is [Pagefind](https://pagefind.app):

- `pnpm build` runs `pagefind --site dist` after `astro build` and writes the
  index **and** the UI bundle to `dist/pagefind/`.
- `src/components/SearchBox.astro` loads `/pagefind/pagefind-ui.js` and
  `/pagefind/pagefind-ui.css` at runtime and mounts the default UI.
- Search therefore only works against a built site (`pnpm build && pnpm preview`).
  In `pnpm dev` the bundle does not exist yet and the component shows a hint
  instead of failing.
- The `pagefind` npm package ships the default UI and a prebuilt Linux x64
  binary (`@pagefind/linux-x64`), so CI needs no extra install step beyond
  `pnpm install`.
- The site header/footer and the search box itself are marked
  `data-pagefind-ignore`, so results are page content rather than site chrome.

Search entries keep their old URLs: **`/archive/`** and **`/404.html`**. On
`/404.html` the box is pre-filled from the missing path, exactly like the old
CSE box was.

### Sitemap

`@astrojs/sitemap` runs at build time with `site: 'https://huntout.github.io'`
and writes `dist/sitemap-index.xml` + `dist/sitemap-0.xml`. A small
`sitemap-alias` integration in `astro.config.mjs` mirrors the single chunk to
`dist/sitemap.xml` so the old `/sitemap.xml` URL keeps working (it warns and
skips once the site grows past one chunk). `public/robots.txt` advertises
`https://huntout.github.io/sitemap.xml`.

## Deployment (GitHub Actions)

[`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) builds and
deploys the site on every push to **`main`** (plus a manual `workflow_dispatch`).
It runs on a **GitHub-hosted `ubuntu-latest`** runner (this repo is owned by the
personal account `huntout`, so GitHub-hosted runners are available).

The job: `pnpm/action-setup` (7.33.7, matching `lockfileVersion: 5.4`) →
`actions/setup-node` (Node 22, pnpm cache) → `pnpm install --frozen-lockfile` →
`pnpm build` → `pnpm check:urls` → `actions/upload-pages-artifact` (`astro/dist`)
→ `actions/deploy-pages`. It uses the default `GITHUB_TOKEN`; no secrets needed.

⚠️ The `github-pages` **environment** has a branch policy that must list the
deploy branch (`main`). A deploy from any other branch fails before its first
step — the job shows up as failed with no steps at all. If the branch is ever
renamed again, update **Settings → Environments → github-pages → Deployment
branch rules** in the same change.

### Owner: Pages source (done)

**Settings → Pages → Source** is **GitHub Actions** (`build_type: workflow`), so
the workflow above publishes `astro/dist/`. It used to be **`build_type: legacy`**
with source **`yo` / `/`** — a trap, because `yo` had no `index.html` at its root,
so a push would have made Pages run its own legacy Jekyll build of the branch and
**replace the live site with a broken one**. The switch was made before the first
push.

**Rollback:** point **Settings → Pages → Source** at **Deploy from a branch** and
a branch restored from the tag **`legacy-2019`** (the 2019 Jekyll output that used
to live on `master`).

Nothing in this repo changes the Pages settings, pushes, or triggers a workflow;
those are owner actions by design.

### Owner: verify after the first deploy (done)

- `https://huntout.github.io/` — home page renders with the Astro theme.
- `https://huntout.github.io/2014/01/26/jekyll-github/` — spot-check a post.
- `https://huntout.github.io/archive/` — search box returns results.
- `https://huntout.github.io/404.html` — search box works.
- `https://huntout.github.io/sitemap.xml` and `/robots.txt`.
- `https://huntout.github.io/atom.xml` — feed is valid XML.
- The Actions run log ends with `OK: all N post URLs present in dist/` (N = the 18
  frozen legacy URLs plus every post in `src/content/posts/`).

## Notes

- Any `gh` command against this repo must be authenticated as the `huntout`
  account (the repo owner).
- `astro dev` needs `ASTRO_TELEMETRY_DISABLED=1` in sandboxed environments where
  `~/Library/Preferences` is not writable.
- `public/.htaccess` is carried over from the old site for parity; GitHub Pages
  ignores it.
