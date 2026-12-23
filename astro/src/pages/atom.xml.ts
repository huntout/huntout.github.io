import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../site.config';
import { postPath, sortPosts } from '../utils/posts';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const posts = sortPosts(await getCollection('posts', ({ data }) => !data.draft)).slice(0, 10);
  const updated = (posts[0]?.data.date ?? new Date()).toISOString();

  const entries = posts
    .map((post) => {
      const url = new URL(postPath(post), site.url).href;
      const html = post.rendered?.html ?? post.body ?? '';
      return [
        '  <entry>',
        `    <title>${escapeXml(post.data.title)}</title>`,
        `    <link href="${url}"/>`,
        `    <updated>${post.data.date.toISOString()}</updated>`,
        `    <id>${url}</id>`,
        `    <content type="html">${escapeXml(html)}</content>`,
        `    <author><name>${escapeXml(site.author.name)}</name><uri>${site.url}/about/</uri></author>`,
        '  </entry>',
      ].join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(site.name)}</title>
  <link href="${site.url}/atom.xml" rel="self"/>
  <link href="${site.url}"/>
  <updated>${updated}</updated>
  <id>${site.url}</id>
  <author><name>${escapeXml(site.author.name)}</name><email>${site.author.email}</email></author>
${entries}
</feed>
`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
