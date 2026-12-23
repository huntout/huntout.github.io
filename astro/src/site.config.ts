/**
 * The placeholder GA4 measurement ID shipped in the repo. It is shaped like a
 * real ID but points at no property, so `Analytics.astro` treats it (like an
 * empty value) as "not configured" and renders nothing — no `gtag.js`, no
 * cookies. Replace it with the real ID to turn analytics on.
 */
export const GA4_PLACEHOLDER = 'G-XXXXXXXXXX';

/**
 * Central site configuration. Everything an owner may need to tweak by hand
 * (analytics, comments, search) lives here.
 *
 * ⚠️ OWNER ACTION REQUIRED — see README.md for the full go-live checklist:
 *  1. `ga4.measurementId` is still the `G-XXXXXXXXXX` placeholder. Analytics
 *     stays off until it holds the real GA4 measurement ID.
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
   * While `measurementId` is the `G-XXXXXXXXXX` placeholder (or empty)
   * `Analytics.astro` emits nothing at all; replace it with the real GA4 ID to
   * enable tracking.
   */
  ga4: {
    enabled: true,
    measurementId: GA4_PLACEHOLDER,
  },
  /**
   * Giscus comments (GitHub Discussions). The old Disqus thread is replaced by
   * this. `repoId` is the repository node id and `categoryId` the node id of its
   * `Announcements` discussion category (only maintainers can start discussions
   * there, so the giscus app is the one that creates them). The component
   * renders nothing while either value is empty, so an unconfigured build is
   * safe.
   */
  giscus: {
    enabled: true,
    repo: 'huntout/huntout.github.io',
    repoId: 'MDEwOlJlcG9zaXRvcnkxNzIzODQ4Ng==',
    category: 'Announcements',
    categoryId: 'DIC_kwDOAQcJ1s4DOKYf',
    mapping: 'pathname',
    reactionsEnabled: '1',
    inputPosition: 'bottom',
    lang: 'zh-CN',
  },
} as const;
