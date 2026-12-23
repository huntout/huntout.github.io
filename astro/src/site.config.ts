/**
 * Central site configuration. Everything an owner may need to tweak by hand
 * (analytics, comments, search) lives here.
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
  /** Google Analytics 4. The old Universal Analytics tag (UA-47439417-1) is dead. */
  ga4: {
    enabled: false,
    measurementId: 'G-XXXXXXXXXX',
  },
  /**
   * Giscus comments (GitHub Discussions). The old Disqus thread is replaced by
   * this. See README.md for the manual steps the owner has to do before it works.
   */
  giscus: {
    enabled: false,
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
