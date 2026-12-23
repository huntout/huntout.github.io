# huntout.github.io — Astro

Static site for <https://huntout.github.io>: an Astro rewrite of the original
Jekyll + Grunt build. The legacy tree (`app/`, `Gruntfile.js`, `_config.yml`,
`bower.json`, …) is kept untouched as the rollback, and `master` still holds its
published output.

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
| `pnpm check:urls` | asserts all 18 legacy post URLs still exist in `dist/` |

Build output is `astro/dist/` (git-ignored). `pnpm build` must be run before
`pnpm preview` / `pnpm check:urls`.

## Configuration

Everything an owner tweaks by hand lives in [`src/site.config.ts`](src/site.config.ts).

### Google Analytics 4

`ga4.enabled` is `true`; `ga4.measurementId` is still the placeholder
**`G-XXXXXXXXXX`**. `Analytics.astro` emits the `gtag.js` snippet only when the
ID looks real (non-empty, `G-`-prefixed, and not the placeholder), so the
placeholder ships a build that loads **no** `gtag.js` and sets no cookies —
exactly like the unconfigured Giscus component.

> ⚠️ **Owner action:** replace `G-XXXXXXXXXX` with the real GA4 measurement ID.
> Until then the site sends no analytics hits at all.

### Giscus comments

`giscus.enabled` is `true`; `repoId` and `categoryId` are empty. `Comments.astro`
renders the giscus `<script>` only when **both** IDs are non-empty, so an
unconfigured build is safe: nothing is rendered, nothing errors, the build stays
green. In `pnpm dev` a short hint is shown instead (never in the built site).

> ⚠️ **Owner action — obtain the two IDs:**
>
> 1. Enable **Discussions** on `huntout/huntout.github.io` (Settings → General →
>    Features → Discussions).
> 2. Install the **giscus app** for the repo: <https://github.com/apps/giscus>.
> 3. Open <https://giscus.app>, enter `huntout/huntout.github.io`, pick the
>    `Announcements` category (or create one), and copy the generated
>    `data-repo-id` and `data-category-id`.
> 4. Paste them into `giscus.repoId` / `giscus.categoryId` in
>    `src/site.config.ts` and rebuild.
>
> Comments are keyed by `mapping: 'pathname'`, so they follow the existing post
> URLs. Old Disqus threads are **not** migrated.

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
deploys the site on every push to **`yo`** (plus a manual `workflow_dispatch`).
It runs on a **GitHub-hosted `ubuntu-latest`** runner (this repo is owned by the
personal account `huntout`, so GitHub-hosted runners are available).

The job: `pnpm/action-setup` (7.33.7, matching `lockfileVersion: 5.4`) →
`actions/setup-node` (Node 22, pnpm cache) → `pnpm install --frozen-lockfile` →
`pnpm build` → `pnpm check:urls` → `actions/upload-pages-artifact` (`astro/dist`)
→ `actions/deploy-pages`. It uses the default `GITHUB_TOKEN`; no secrets needed.

### Owner: one-time Pages switch (do this *before* pushing `yo`)

What is live today: `https://huntout.github.io/` returns HTTP 200 and serves the
**2019 `master` build** (`last-modified: 2019-01-15`). Pages is configured as
**`build_type: legacy`** with source **`yo` / `/`** — and `yo` has no
`index.html` at its root.

That combination is a trap: while Pages is on the legacy `yo` source, pushing
`yo` makes Pages run its own legacy Jekyll build of that branch and **replace the
live site with a broken one**. So switch the source first:

1. Repo → **Settings → Pages**.
2. Under **Build and deployment → Source**, change **Deploy from a branch** to
   **GitHub Actions**.
3. Confirm no custom domain / CNAME is configured (the site is served from
   `https://huntout.github.io`).
4. Only then merge `feat/astro` into `yo` (the workflow file must exist on `yo`)
   and push — or run the workflow manually from the Actions tab.

**Rollback:** set the Pages source back to **Deploy from a branch → `master` /
`/`** (the legacy build that is live today).

Nothing in this repo changes the Pages settings, pushes, or triggers a workflow;
those are owner actions by design.

### Owner: verify after the first deploy

- `https://huntout.github.io/` — home page renders with the Astro theme.
- `https://huntout.github.io/2014/01/26/jekyll-github/` — spot-check a post.
- `https://huntout.github.io/archive/` — search box returns results.
- `https://huntout.github.io/404.html` — search box works.
- `https://huntout.github.io/sitemap.xml` and `/robots.txt`.
- `https://huntout.github.io/atom.xml` — feed is valid XML.
- The Actions run log shows `OK: all 18 post URLs present in dist/`.

## Notes

- Any `gh` command against this repo must be authenticated as the `huntout`
  account (the repo owner).
- `astro dev` needs `ASTRO_TELEMETRY_DISABLED=1` in sandboxed environments where
  `~/Library/Preferences` is not writable.
- `public/.htaccess` is carried over from the old site for parity; GitHub Pages
  ignores it.
