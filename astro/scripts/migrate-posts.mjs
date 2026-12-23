/**
 * One-shot migration: Jekyll posts (app/_posts/*.md) -> Astro content collection
 * (src/content/posts/*.md), plus their postfile assets (app/_postfiles/<id>/ ->
 * src/content/posts/<id>/).
 *
 * Run from the `astro/` directory:  node scripts/migrate-posts.mjs
 *
 * URL preservation: Jekyll used `permalink: pretty`, so a post lives at
 * /YYYY/MM/DD/slug/. Astro derives the same path from the post file name
 * (`YYYY-MM-DD-slug.md`) via src/pages/[year]/[month]/[day]/[slug].astro, and
 * the postfiles integration copies each `<id>/` folder to that same directory.
 */
import { readFile, writeFile, mkdir, cp, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const astroRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const repoRoot = path.resolve(astroRoot, '..');
const srcPosts = path.join(repoRoot, 'app', '_posts');
const srcPostfiles = path.join(repoRoot, 'app', '_postfiles');
const outPosts = path.join(astroRoot, 'src', 'content', 'posts');

const NAME_RE = /^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/;

function parseValue(raw) {
  const value = raw.trim();
  if (value.startsWith('[') && value.endsWith(']')) {
    return value
      .slice(1, -1)
      .split(',')
      .map((item) => item.trim().replace(/^["']|["']$/g, ''))
      .filter((item) => item.length > 0);
  }
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) throw new Error('missing frontmatter');
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const sep = line.indexOf(':');
    if (sep === -1) continue;
    const key = line.slice(0, sep).trim();
    data[key] = parseValue(line.slice(sep + 1));
  }
  return { data, body: source.slice(match[0].length) };
}

function yamlString(value) {
  return JSON.stringify(value);
}

function transformBody(body, baseUrl) {
  return body
    // {{ site.cdnurl }}{% postfile NAME %} -> /YYYY/MM/DD/slug/NAME
    .replace(/\{\{\s*site\.cdnurl\s*\}\}\{%\s*postfile\s+([^\s%]+)\s*%\}/g, `${baseUrl}$1`)
    // Liquid escape used to print a literal `{{`
    .replace(/\{\{"\{\{"\}\}/g, '{{');
}

async function main() {
  await mkdir(outPosts, { recursive: true });
  const files = (await readdir(srcPosts)).filter((name) => NAME_RE.test(name)).sort();

  for (const file of files) {
    const match = file.match(NAME_RE);
    const [, year, month, day, slug] = match;
    const id = `${year}-${month}-${day}-${slug}`;
    const baseUrl = `/${year}/${month}/${day}/${slug}/`;

    const source = await readFile(path.join(srcPosts, file), 'utf8');
    const { data, body } = parseFrontmatter(source);

    const lines = [
      '---',
      `title: ${yamlString(data.title ?? slug)}`,
      `date: ${year}-${month}-${day}`,
      `tags: ${JSON.stringify(data.tags ?? [])}`,
    ];
    if (data.description) lines.push(`description: ${yamlString(data.description)}`);
    lines.push('draft: false');
    lines.push(`comments: ${data.comments === 'yes' ? 'true' : 'false'}`);
    if (data.photo_url) lines.push(`photo_url: ${yamlString(data.photo_url)}`);
    if (data.photo_title) lines.push(`photo_title: ${yamlString(data.photo_title)}`);
    if (data.wide_layout === 'yes') lines.push('wide_layout: true');
    lines.push('---', '');

    const output = `${lines.join('\n')}${transformBody(body, baseUrl)}`;
    await writeFile(path.join(outPosts, `${id}.md`), output, 'utf8');

    const postfileDir = path.join(srcPostfiles, id);
    const destDir = path.join(outPosts, id);
    let copied = 0;
    try {
      const assets = await readdir(postfileDir);
      await rm(destDir, { recursive: true, force: true });
      await mkdir(destDir, { recursive: true });
      for (const asset of assets) {
        await cp(path.join(postfileDir, asset), path.join(destDir, asset));
        copied += 1;
      }
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    console.log(`${id}: ${copied} postfile(s)`);
  }
  console.log(`migrated ${files.length} posts`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
