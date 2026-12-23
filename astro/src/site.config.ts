/**
 * Central site configuration. Everything an owner may need to tweak by hand
 * (analytics, comments, search) lives here.
 *
 * ⚠️ OWNER ACTION REQUIRED — see README.md for the full go-live checklist:
 *  1. `ga4.measurementId` is still the `G-XXXXXXXXXX` placeholder. Replace it
 *     with the real GA4 measurement ID before the site goes live.
 *  2. `giscus.repoId` / `giscus.categoryId` are empty. Comments stay safely
 *     hidden until both are filled in (see Comments.astro).
 */
export const site = {
  name: 'huntout.github.io',
  description:
    'Ramblings by Huntout Zhang -- a Chinese senior software engineer with a passion for technology',
  author: {
    name: 'Huntout Zhang',
    email: 'huntout@gmail.com',
  },
  url: 'https://huntout.github.io',
  /**
   * Google Analytics 4. The old Universal Analytics tag (UA-47439417-1) is dead.
   * `measurementId` is a placeholder — the owner must replace it with the real
   * GA4 ID (`G-XXXXXXXXXX` is not a valid property).
   */
  ga4: {
    enabled: true,
    measurementId: 'G-XXXXXXXXXX',
  },
  /**
   * Giscus comments (GitHub Discussions). The old Disqus thread is replaced by
   * this. `repoId` / `categoryId` are empty placeholders: the component renders
   * nothing until the owner fills them in, so an unconfigured build is safe.
   * See README.md for how to obtain both IDs.
   */
  giscus: {
    enabled: true,
    repo: 'huntout/huntout.github.io',
    repoId: '',
    category: 'Announcements',
    categoryId: '',
    mapping: 'pathname',
    reactionsEnabled: '1',
    inputPosition: 'bottom',
    lang: 'zh-CN',
  },
  /** Google Programmable Search Engine, kept from the old site. */
  cse: {
    cx: '017391129284672411347:bmqjgqnrcng',
  },
} as const;
