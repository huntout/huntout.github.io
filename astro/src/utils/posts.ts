import type { CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

const NAME_RE = /^(\d{4})-(\d{2})-(\d{2})-(.+)$/;

/** Parses the `YYYY-MM-DD-slug.md` file name that encodes the post URL. */
export function postParts(post: Post): { year: string; month: string; day: string; slug: string } {
  const match = post.id.match(NAME_RE);
  if (!match) throw new Error(`Post file name must be YYYY-MM-DD-slug.md, got: ${post.id}`);
  const [, year, month, day, slug] = match;
  return { year, month, day, slug };
}

/** The canonical URL of a post, e.g. `/2014/01/26/jekyll-github/`. */
export function postPath(post: Post): string {
  const { year, month, day, slug } = postParts(post);
  return `/${year}/${month}/${day}/${slug}/`;
}

/** Newest first, ties broken the way Jekyll did it (reverse file name order). */
export function sortPosts(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => {
    const byDate = b.data.date.getTime() - a.data.date.getTime();
    if (byDate !== 0) return byDate;
    return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
  });
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function stripMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/!\[([^\]]*)\]\[[^\]]*\]/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\[[^\]]*\]/g, '$1')
    .replace(/\[([^\]]*)\]/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^\s*[>#-]+\s*/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** First paragraph of the body, markdown stripped — mirrors Jekyll's `post.excerpt`. */
export function excerpt(post: Post): string {
  const firstBlock = (post.body ?? '').trim().split(/\n\s*\n/)[0] ?? '';
  return stripMarkdown(firstBlock);
}

/** Ruby's `CGI.escape`, used by the old tag anchors (`sublime text` -> `sublime+text`). */
export function cgiEscape(value: string): string {
  return encodeURIComponent(value)
    .replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, '+');
}
